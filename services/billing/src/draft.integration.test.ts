import { EVENT_TOPICS, domainEventSchema, type DomainEvent } from '@odontocrm/events';
import { MANUAL_LINE_CODE } from '@odontocrm/contracts';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { listCatalog } from './billing/catalog-service.js';
import { getDraft, listDrafts, replaceDraftItems } from './billing/invoice-service.js';
import { loadBillingConfig } from './config.js';
import { handleDomainEvents } from './consumer.js';
import { createBillingDatabase } from './db/client.js';
import {
  billingSettings,
  invoiceItems,
  invoiceSeries,
  invoiceSessions,
  invoices,
  processedEvents,
} from './db/schema.js';

/**
 * Pruebas de integración de la Fase 11 (sesión A) contra PostgreSQL real:
 *  1. la migración deja sembrada la **configuración cerrada** (no SPE, tasa del pago, formas libres,
 *     catálogo con los servicios exentos y bienes al 16 %);
 *  2. cerrar una sesión crea el **borrador** con sus partidas (código, pieza y caras);
 *  3. el **mismo evento** dos veces no crea dos facturas (idempotencia por `eventId`);
 *  4. un evento **nuevo** de la misma sesión tampoco (la segunda red: `uq_invoice_sessions_session`);
 *  5. editar las líneas recalcula los totales **sumando las partidas**, con el IVA solo del bien.
 *
 * El acervo de identidad no hace falta aquí: el consumidor de facturación no publica nada todavía.
 */
const billingUrl = process.env['TEST_BILLING_DATABASE_URL'];
const ready = billingUrl !== undefined;
const describeWithDatabase = ready ? describe : describe.skip;

const MARKER = `prueba-fase11-${String(Date.now()).slice(-7)}`;
const patientId = globalThis.crypto.randomUUID();
const sessionId = globalThis.crypto.randomUUID();
const eventId = globalThis.crypto.randomUUID();
const eventIdNuevo = globalThis.crypto.randomUUID();

const paciente = {
  patientId,
  fullName: 'Ana Pérez',
  docType: 'V',
  docNumber: '12345678',
  taxId: null,
  fiscalAddress: null,
};

/**
 * El sobre se arma con el esquema del contrato para **fijar el `eventId`**: es lo que permite probar
 * que el mismo evento repetido no crea dos facturas.
 */
const eventoDeCierre = (eventId: string): DomainEvent =>
  domainEventSchema.parse({
    eventId,
    eventType: EVENT_TOPICS.sessionClosed,
    version: 1,
    occurredAt: new Date().toISOString(),
    aggregateId: sessionId,
    producer: 'clinical',
    actorId: null,
    correlationId: `prueba-${MARKER}`,
    payload: {
      session: {
        sessionId,
        patientId,
        procedures: [
          {
            code: 'obturacion_resina',
            detail: null,
            toothNumber: 26,
            surfaces: ['occlusal', 'mesial'],
          },
          {
            code: 'profilaxis',
            label: 'Limpieza con ultrasonido',
            detail: null,
            toothNumber: null,
            surfaces: [],
          },
        ],
      },
    },
  });

describeWithDatabase('la caja: del cierre de la sesión al borrador', () => {
  let handle: Awaited<ReturnType<typeof createBillingDatabase>>;
  let draftId = '';

  const deps = () => ({ db: handle.db, patientLookup: async () => paciente });

  const borradorDeLaPrueba = async () => {
    const filas = await handle.db
      .select({ id: invoices.id })
      .from(invoices)
      .where(eq(invoices.patientId, patientId));
    return filas;
  };

  beforeAll(async () => {
    if (!ready) throw new Error('falta TEST_BILLING_DATABASE_URL');
    handle = createBillingDatabase(
      loadBillingConfig({ DATABASE_URL: billingUrl, LOG_LEVEL: 'silent' }),
    );
  });

  afterAll(async () => {
    if (!ready) return;
    const filas = await borradorDeLaPrueba();
    const ids = filas.map((fila) => fila.id);
    if (ids.length > 0) {
      await handle.db.delete(invoiceItems).where(inArray(invoiceItems.invoiceId, ids));
      await handle.db.delete(invoiceSessions).where(inArray(invoiceSessions.invoiceId, ids));
      await handle.db.delete(invoices).where(inArray(invoices.id, ids));
    }
    await handle.db
      .delete(processedEvents)
      .where(inArray(processedEvents.eventId, [eventId, eventIdNuevo]));
    await handle.close();
  });

  it('la migración deja sembrada la configuración cerrada del 2026-10-05', async () => {
    const [ajustes] = await handle.db.select().from(billingSettings);
    expect(ajustes).toMatchObject({
      id: 1,
      isSpecialTaxpayer: false,
      imputationPolicy: 'tasa_del_pago',
      foreignCurrencyIvaBasisPoints: 0,
    });

    const series = await handle.db.select().from(invoiceSeries);
    // ADR 0049: la serie sembrada numera en modo `software` (sin número de control).
    expect(series.find((fila) => fila.series === 'A')?.numberingMode).toBe('software');

    const catalogo = await listCatalog(handle.db);
    const exentos = catalogo.filter((item) => item.taxCategory === 'exento');
    const gravados = catalogo.filter((item) => item.taxCategory === 'general');
    expect(exentos.length).toBeGreaterThanOrEqual(28);
    expect(gravados.length).toBeGreaterThanOrEqual(2);
    expect(catalogo.every((item) => item.priceCentsUsd >= 0)).toBe(true);
  });

  it('cerrar una sesión crea el borrador con sus partidas (una sola vez)', async () => {
    const resultado = await handleDomainEvents(deps(), [eventoDeCierre(eventId)]);
    expect(resultado).toMatchObject({ creados: 1, duplicados: 0, yaCobradas: 0 });

    const filas = await borradorDeLaPrueba();
    expect(filas).toHaveLength(1);
    expect(filas[0]?.id).toBeDefined();
    draftId = filas[0]?.id ?? '';

    const detalle = await getDraft(handle.db, draftId);
    expect(detalle.status).toBe('borrador');
    expect(detalle.patientName).toBe('Ana Pérez');
    expect(detalle.patientDocNumber).toBe('12345678');
    expect(detalle.clinicalSessionIds).toEqual([sessionId]);

    // Las partidas llevan código, pieza y caras: lo que el evento publica (B14).
    const obturacion = detalle.items.find((item) => item.code === 'obturacion_resina');
    expect(obturacion).toMatchObject({
      toothNumber: 26,
      surfaces: ['occlusal', 'mesial'],
      taxCategory: 'exento',
    });
    // El catálogo nace sin precios de servicio: la caja lo resuelve (M3) y no se bloquea.
    expect(obturacion?.needsPricing).toBe(true);
    expect(detalle.needsPricing).toBe(true);
    expect(detalle.totalCentsUsd).toBe(0);

    // El nombre que viajó con la sesión manda: la partida dice lo que se hizo, aunque
    // el arancel se renombre después o el servicio no esté en el catálogo.
    const profilaxis = detalle.items.find((item) => item.code === 'profilaxis');
    expect(profilaxis?.description).toBe('Limpieza con ultrasonido');

    // Y el borrador aparece en la cola de la caja.
    const pendientes = await listDrafts(handle.db);
    expect(pendientes.some((draft) => draft.id === draftId)).toBe(true);
  });

  it('el mismo evento dos veces no crea dos facturas (idempotencia por eventId)', async () => {
    const resultado = await handleDomainEvents(deps(), [eventoDeCierre(eventId)]);
    expect(resultado).toMatchObject({ creados: 0, duplicados: 1 });
    expect(await borradorDeLaPrueba()).toHaveLength(1);
  });

  it('un evento nuevo de la misma sesión tampoco duplica (la segunda red)', async () => {
    const resultado = await handleDomainEvents(deps(), [eventoDeCierre(eventIdNuevo)]);
    expect(resultado).toMatchObject({ creados: 0, yaCobradas: 1 });
    expect(await borradorDeLaPrueba()).toHaveLength(1);
  });

  it('editar las líneas recalcula los totales sumando las partidas', async () => {
    const totales = await replaceDraftItems(handle.db, draftId, [
      {
        code: 'obturacion_resina',
        quantity: 1,
        unitPriceCentsUsd: 5000,
        description: null,
        toothNumber: 26,
        surfaces: ['occlusal', 'mesial'],
        // La caja no puede recategorizar una partida del arancel: la categoría se **ignora**.
        taxCategory: 'general',
      },
      {
        code: 'gel_fluorado',
        quantity: 2,
        description: null,
        toothNumber: null,
        surfaces: [],
      },
      {
        code: 'profilaxis',
        quantity: 1,
        unitPriceCentsUsd: 3000,
        description: null,
        toothNumber: null,
        surfaces: [],
      },
      // Una partida escrita a mano (sin arancel): declara su descripción y su categoría.
      {
        code: MANUAL_LINE_CODE,
        quantity: 1,
        unitPriceCentsUsd: 2500,
        description: 'Retiro de brackets',
        toothNumber: null,
        surfaces: [],
        taxCategory: 'exento',
      },
      {
        code: MANUAL_LINE_CODE,
        quantity: 2,
        unitPriceCentsUsd: 500,
        description: 'Cepillo dental (mostrador)',
        toothNumber: null,
        surfaces: [],
        taxCategory: 'general',
      },
    ]);

    // Exento: 50,00 (obturación, pese al `general` que mandó la caja) + 30,00 (profilaxis) + 25,00
    // (manual exenta) = 105,00. Gravado: 24,00 (gel) + 10,00 (manual al 16 %) = 34,00 → 5,44 de IVA.
    expect(totales).toEqual({
      exemptAmountCentsUsd: 10500,
      taxableAmountCentsUsd: 3400,
      ivaAmountCentsUsd: 544,
      totalCentsUsd: 14444,
    });

    const detalle = await getDraft(handle.db, draftId);
    expect(detalle.itemCount).toBe(5);
    expect(detalle.needsPricing).toBe(false);
    expect(detalle.balanceCentsUsd).toBe(14444);
    const gel = detalle.items.find((item) => item.code === 'gel_fluorado');
    expect(gel).toMatchObject({ taxCategory: 'general', taxRateBasisPoints: 1600, quantity: 2 });
    // El arancel manda: la obturación sigue exenta pese al `taxCategory: 'general'` de la caja.
    const obturacion = detalle.items.find((item) => item.code === 'obturacion_resina');
    expect(obturacion).toMatchObject({ taxCategory: 'exento', taxRateBasisPoints: 0 });
    // Las manuales conservan descripción y categoría (no se pisan con «Procedimiento»).
    const manuales = detalle.items.filter((item) => item.code === MANUAL_LINE_CODE);
    expect(manuales).toHaveLength(2);
    expect(manuales.find((item) => item.description === 'Retiro de brackets')).toMatchObject({
      taxCategory: 'exento',
      taxRateBasisPoints: 0,
    });
    expect(
      manuales.find((item) => item.description === 'Cepillo dental (mostrador)'),
    ).toMatchObject({ taxCategory: 'general', taxRateBasisPoints: 1600, quantity: 2 });
  });

  it('solo los borradores se pueden editar (una factura emitida no)', async () => {
    // Se convierte el borrador en documento (con lo que exige `chk_invoices_issued`) y se comprueba
    // que el servicio lo rechaza **sin tocarlo**: una factura emitida se anula con nota de crédito.
    await handle.db
      .update(invoices)
      .set({
        status: 'emitida',
        invoiceNumber: 999_999,
        exchangeRateMicros: 36_542_000,
        issuedAt: new Date(),
        pdfPath: 'storage/billing/prueba.pdf',
      })
      .where(eq(invoices.id, draftId));

    await expect(
      replaceDraftItems(handle.db, draftId, [
        { code: 'profilaxis', quantity: 1, description: null, toothNumber: null, surfaces: [] },
      ]),
    ).rejects.toThrow(/no se edita/);
    await expect(getDraft(handle.db, draftId)).rejects.toThrow(/no existe/);

    const filas = await handle.db
      .select({ status: invoices.status, total: invoices.totalCentsUsd })
      .from(invoices)
      .where(eq(invoices.id, draftId));
    expect(filas[0]?.status).toBe('emitida');
    expect(filas[0]?.total).toBe(14444);
  });

  it('el catálogo conserva los dos bienes gravados para que el camino del 16 % no se muera', async () => {
    const catalogo = await listCatalog(handle.db);
    const gel = catalogo.find((item) => item.code === 'gel_fluorado');
    expect(gel).toMatchObject({ kind: 'bien', taxCategory: 'general' });
  });
});
