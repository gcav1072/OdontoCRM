import { domainAuditPayloadSchema } from '@odontocrm/contracts';
import { outboxEvents } from '@odontocrm/db';
import { domainEventSchema } from '@odontocrm/events';
import { ConflictError, ValidationError } from '@odontocrm/kernel';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  createCatalogItem,
  deactivateCatalogItem,
  listCatalog,
  updateCatalogItem,
} from './billing/catalog-service.js';
import { loadBillingConfig } from './config.js';
import { createBillingDatabase } from './db/client.js';
import { treatmentCatalog } from './db/schema.js';

/**
 * El arancel editable de la caja: alta, cambio de precio, baja y reactivación.
 *
 * Lo que se prueba no es la validación de campos —eso es del contrato— sino que
 * el cambio **se publica y se audita** dentro de la misma transacción, que la
 * baja no borra la fila y que un servicio no puede quedar gravado por accidente.
 */
const billingUrl = process.env['TEST_BILLING_DATABASE_URL'];
const ready = billingUrl !== undefined;
const describeWithDatabase = ready ? describe : describe.skip;

const MARKER = `prueba-catalogo-${String(Date.now()).slice(-7)}`;
const CODE = `prueba_catalogo_${String(Date.now()).slice(-7)}`;

const actor = {
  actorId: null,
  actorUsername: MARKER,
  ip: '127.0.0.1',
  userAgent: 'vitest',
  requestId: `req-${MARKER}`,
};

describeWithDatabase('el catálogo del arancel', () => {
  let handle: Awaited<ReturnType<typeof createBillingDatabase>>;

  beforeAll(async () => {
    if (!ready) throw new Error('falta TEST_BILLING_DATABASE_URL');
    handle = createBillingDatabase(
      loadBillingConfig({ DATABASE_URL: billingUrl, LOG_LEVEL: 'silent' }),
    );
  });

  afterAll(async () => {
    if (!ready) return;
    await handle.db.delete(treatmentCatalog).where(eq(treatmentCatalog.code, CODE));
    await handle.db
      .delete(outboxEvents)
      .where(sql`${outboxEvents.envelope}->'payload'->>'actorUsername' = ${MARKER}`);
    await handle.close();
  });

  it('da de alta un servicio con precio 0 y publica un evento y una auditoría válidos', async () => {
    const item = await createCatalogItem(
      handle.db,
      {
        code: CODE,
        name: 'Servicio de prueba del arancel',
        kind: 'servicio',
        priceCentsUsd: 0,
        taxCategory: 'exento',
      },
      actor,
    );

    expect(item).toMatchObject({
      code: CODE,
      kind: 'servicio',
      priceCentsUsd: 0,
      taxCategory: 'exento',
      isActive: true,
    });

    const filas = await handle.db
      .select()
      .from(outboxEvents)
      .where(eq(outboxEvents.eventType, 'billing.catalog.item_changed'))
      .orderBy(sql`${outboxEvents.occurredAt} desc`)
      .limit(1);
    const fila = filas[0];
    expect(fila).toBeDefined();
    if (fila === undefined) return;

    const sobre = domainEventSchema.parse(fila.envelope);
    expect(sobre.aggregateId).toBe(item.id);

    const carga = domainAuditPayloadSchema.parse(sobre.payload);
    expect(carga).toMatchObject({
      entityType: 'catalog_item',
      entityId: item.id,
      action: 'catalog_item_changed',
      actorUsername: MARKER,
    });
    expect(carga.before).toBeNull();
    expect(carga.after).toMatchObject({ code: CODE, priceCentsUsd: 0 });

    // El bloque limpio para el consumidor (ADR 0041) viaja en el sobre.
    expect(sobre.payload['item']).toMatchObject({
      code: CODE,
      priceCentsUsd: 0,
      taxCategory: 'exento',
      isActive: true,
    });
  });

  it('no permite dos productos con el mismo código', async () => {
    await expect(
      createCatalogItem(
        handle.db,
        {
          code: CODE,
          name: 'Otro nombre',
          kind: 'servicio',
          priceCentsUsd: 0,
          taxCategory: 'exento',
        },
        actor,
      ),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('un servicio no se puede gravar; la edición de precio sí se publica', async () => {
    const [item] = await listCatalog(handle.db, { includeInactive: true }).then((items) =>
      items.filter((candidato) => candidato.code === CODE),
    );
    expect(item).toBeDefined();
    if (item === undefined) return;

    await expect(
      updateCatalogItem(handle.db, item.id, { taxCategory: 'general' }, actor),
    ).rejects.toBeInstanceOf(ValidationError);

    const actualizado = await updateCatalogItem(
      handle.db,
      item.id,
      { priceCentsUsd: 1_550 },
      actor,
    );
    expect(actualizado.priceCentsUsd).toBe(1_550);

    const [evento] = await handle.db
      .select()
      .from(outboxEvents)
      .where(sql`${outboxEvents.aggregateId} = ${item.id}`)
      .orderBy(sql`${outboxEvents.occurredAt} desc`)
      .limit(1);
    expect(evento).toBeDefined();
    if (evento === undefined) return;
    const carga = domainAuditPayloadSchema.parse(domainEventSchema.parse(evento.envelope).payload);
    expect(carga.changedFields).toEqual(['priceCentsUsd']);
    expect(carga.before).toMatchObject({ priceCentsUsd: 0 });
    expect(carga.after).toMatchObject({ priceCentsUsd: 1_550 });
    expect(carga.summary).toContain('Cambio');
  });

  it('«eliminar» es una baja lógica: desaparece de la caja pero se conserva y se reactiva', async () => {
    const [item] = await listCatalog(handle.db, { includeInactive: true }).then((items) =>
      items.filter((candidato) => candidato.code === CODE),
    );
    expect(item).toBeDefined();
    if (item === undefined) return;

    const baja = await deactivateCatalogItem(handle.db, item.id, actor);
    expect(baja.isActive).toBe(false);

    // La caja ya no lo ofrece; el panel sí lo ve para poder reactivarlo.
    expect((await listCatalog(handle.db)).some((candidato) => candidato.id === item.id)).toBe(
      false,
    );
    expect(
      (await listCatalog(handle.db, { includeInactive: true })).some(
        (candidato) => candidato.id === item.id,
      ),
    ).toBe(true);

    const reactivado = await updateCatalogItem(handle.db, item.id, { isActive: true }, actor);
    expect(reactivado.isActive).toBe(true);
    expect((await listCatalog(handle.db)).some((candidato) => candidato.id === item.id)).toBe(true);
  });
});
