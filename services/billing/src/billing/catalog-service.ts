import {
  type BillingCatalogItem,
  type CreateBillingCatalogItemInput,
  type UpdateBillingCatalogItemInput,
} from '@odontocrm/contracts';
import { EVENT_TOPICS } from '@odontocrm/events';
import { ConflictError, NotFoundError, ValidationError } from '@odontocrm/kernel';
import { asc, eq } from 'drizzle-orm';

import type { BillingDb } from '../db/client.js';
import { treatmentCatalog } from '../db/schema.js';
import type { ActorContext } from '../shared/context.js';
import { auditPayload, publish } from '../shared/events.js';

/**
 * El **arancel** de la caja (Fase 11, §5.6 del plan): los productos y servicios que
 * se pueden facturar, con su precio en USD y su categoría fiscal.
 *
 * Los servicios nacen con precio 0 a propósito (la clínica pone sus aranceles) y son
 * **exentos** (Art. 19.6 de la Ley de IVA); los bienes pueden ser exentos o gravados.
 * El código y el tipo no se editan después: son la identidad que copiaron las
 * partidas ya emitidas. «Eliminar» es una **baja** (`isActive = false`): la fila y su
 * historia se conservan y deja de ofrecerse en la caja.
 *
 * Cada alta, cambio de precio o baja publica `billing.catalog.item_changed` con su
 * carga de auditoría en la **misma transacción** (si el sobre no valida, no se guarda
 * nada) y deja el antes y el después del arancel.
 */

type CatalogRow = {
  id: string;
  code: string;
  name: string;
  kind: string;
  priceCentsUsd: number;
  taxCategory: string;
  isActive: boolean;
};

const toItem = (fila: CatalogRow): BillingCatalogItem => ({
  id: fila.id,
  code: fila.code,
  name: fila.name,
  kind: fila.kind as BillingCatalogItem['kind'],
  priceCentsUsd: fila.priceCentsUsd,
  // El CHECK de la tabla garantiza una categoría del contrato.
  taxCategory: fila.taxCategory as BillingCatalogItem['taxCategory'],
  isActive: fila.isActive,
});

const SELECT_ITEM = {
  id: treatmentCatalog.id,
  code: treatmentCatalog.code,
  name: treatmentCatalog.name,
  kind: treatmentCatalog.kind,
  priceCentsUsd: treatmentCatalog.priceCentsUsd,
  taxCategory: treatmentCatalog.taxCategory,
  isActive: treatmentCatalog.isActive,
} as const;

/** Los servicios odontológicos son exentos; gravarlos desde la caja sería un error fiscal. */
const exigirCategoriaCoherente = (
  kind: BillingCatalogItem['kind'],
  taxCategory: BillingCatalogItem['taxCategory'],
): void => {
  if (kind === 'servicio' && taxCategory !== 'exento') {
    throw new ValidationError(
      'Los servicios odontológicos son exentos de IVA (Art. 19.6): no se pueden gravar',
    );
  }
};

const itemParaEvento = (item: BillingCatalogItem): Record<string, unknown> => ({
  code: item.code,
  priceCentsUsd: item.priceCentsUsd,
  taxCategory: item.taxCategory,
  isActive: item.isActive,
});

/**
 * El arancel completo. En la caja solo se ofrecen los activos; el panel de
 * administración pide también los dados de baja para poder reactivarlos.
 */
export const listCatalog = async (
  db: BillingDb,
  options: { includeInactive?: boolean } = {},
): Promise<BillingCatalogItem[]> => {
  const filas = await db
    .select(SELECT_ITEM)
    .from(treatmentCatalog)
    .where(options.includeInactive === true ? undefined : eq(treatmentCatalog.isActive, true))
    .orderBy(asc(treatmentCatalog.code));
  return filas.map((fila) => toItem(fila));
};

/** Los datos que necesita el panel para editar una fila: incluida la que ya está de baja. */
export const getCatalogItem = async (db: BillingDb, id: string): Promise<BillingCatalogItem> => {
  const [fila] = await db
    .select(SELECT_ITEM)
    .from(treatmentCatalog)
    .where(eq(treatmentCatalog.id, id))
    .limit(1);
  if (fila === undefined) throw new NotFoundError('Ese producto o servicio no existe');
  return toItem(fila);
};

export const createCatalogItem = async (
  db: BillingDb,
  input: CreateBillingCatalogItemInput,
  actor: ActorContext,
): Promise<BillingCatalogItem> => {
  const code = input.code.trim().toLowerCase();
  const name = input.name.trim();
  exigirCategoriaCoherente(input.kind, input.taxCategory);

  return db.transaction(async (tx) => {
    const [existente] = await tx
      .select({ id: treatmentCatalog.id })
      .from(treatmentCatalog)
      .where(eq(treatmentCatalog.code, code))
      .limit(1);
    if (existente !== undefined) {
      throw new ConflictError(`Ya existe un producto o servicio con el código «${code}»`, {
        extensions: { code },
      });
    }

    const [fila] = await tx
      .insert(treatmentCatalog)
      .values({
        code,
        name,
        kind: input.kind,
        priceCentsUsd: input.priceCentsUsd,
        taxCategory: input.taxCategory,
        updatedByUserId: actor.actorId ?? null,
      })
      .returning(SELECT_ITEM);
    if (fila === undefined) throw new Error('no se pudo crear el producto o servicio');

    const item = toItem(fila);
    await publish(tx, {
      topic: EVENT_TOPICS.catalogItemChanged,
      aggregateId: item.id,
      actor,
      payload: {
        ...auditPayload({
          entityId: item.id,
          entityType: 'catalog_item',
          action: 'catalog_item_changed',
          summary: `Alta de «${item.name}» en el arancel (${item.kind}, US$ ${(item.priceCentsUsd / 100).toFixed(2)})`,
          changedFields: ['code', 'name', 'kind', 'priceCentsUsd', 'taxCategory', 'isActive'],
          before: null,
          after: item,
          actor,
        }),
        item: itemParaEvento(item),
      },
    });
    return item;
  });
};

/**
 * Edición parcial del arancel. Si nada cambia, no se publica un evento vacío: se
 * devuelve la fila tal cual.
 */
export const updateCatalogItem = async (
  db: BillingDb,
  id: string,
  input: UpdateBillingCatalogItemInput,
  actor: ActorContext,
): Promise<BillingCatalogItem> => {
  const antes = await getCatalogItem(db, id);
  if (input.taxCategory !== undefined && input.taxCategory !== antes.taxCategory) {
    // El tipo no se edita: la coherencia se comprueba contra el que ya tiene la fila.
    exigirCategoriaCoherente(antes.kind, input.taxCategory);
  }

  const cambios: Partial<{
    name: string;
    priceCentsUsd: number;
    taxCategory: BillingCatalogItem['taxCategory'];
    isActive: boolean;
  }> = {};
  if (input.name !== undefined) cambios.name = input.name.trim();
  if (input.priceCentsUsd !== undefined) cambios.priceCentsUsd = input.priceCentsUsd;
  if (input.taxCategory !== undefined) cambios.taxCategory = input.taxCategory;
  if (input.isActive !== undefined) cambios.isActive = input.isActive;

  const changedFields = Object.entries(cambios)
    .filter(([campo, valor]) => antes[campo as keyof BillingCatalogItem] !== valor)
    .map(([campo]) => campo);
  if (changedFields.length === 0) return antes;

  return db.transaction(async (tx) => {
    const [fila] = await tx
      .update(treatmentCatalog)
      .set({
        ...cambios,
        updatedAt: new Date(),
        updatedByUserId: actor.actorId ?? null,
      })
      .where(eq(treatmentCatalog.id, id))
      .returning(SELECT_ITEM);
    if (fila === undefined) throw new NotFoundError('Ese producto o servicio no existe');

    const item = toItem(fila);
    const baja = antes.isActive && !item.isActive;
    await publish(tx, {
      topic: EVENT_TOPICS.catalogItemChanged,
      aggregateId: item.id,
      actor,
      payload: {
        ...auditPayload({
          entityId: item.id,
          entityType: 'catalog_item',
          action: 'catalog_item_changed',
          summary: baja
            ? `Baja de «${item.name}» del arancel`
            : `Cambio de «${item.name}» en el arancel (${changedFields.join(', ')})`,
          changedFields,
          before: antes,
          after: item,
          actor,
        }),
        item: itemParaEvento(item),
      },
    });
    return item;
  });
};

/** Dar de baja no borra: la partida emitida copió el arancel y la fila se conserva. */
export const deactivateCatalogItem = async (
  db: BillingDb,
  id: string,
  actor: ActorContext,
): Promise<BillingCatalogItem> => updateCatalogItem(db, id, { isActive: false }, actor);
