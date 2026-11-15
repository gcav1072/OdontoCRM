import {
  CATALOG_CODE_PATTERN,
  catalogCodeFromName,
  type BillingCatalogItem,
  type CatalogKind,
  type CreateBillingCatalogItemInput,
  type TaxCategory,
  type UpdateBillingCatalogItemInput,
} from '@odontocrm/contracts';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  EmptyState,
  Field,
  Input,
  Select,
  Spinner,
  cn,
} from '@odontocrm/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { useListPage, usePaginatedItems } from '../../hooks/usePaginatedItems';
import { apiErrorMessage } from '../../lib/api';
import {
  catalogItemChanges,
  nuevoCatalogItem,
  parseUsdToCents,
  toEditableCatalogItem,
  type EditableCatalogItem,
} from '../../lib/caja';
import { billingApi } from '../../lib/endpoints';
import { t } from '../../lib/i18n';
import { DEFAULT_CARD_PAGE_SIZE } from '../../lib/pagination';
import { PaginationBar } from '../PaginationBar';

export interface CatalogoPanelProps {
  /** `billing:write`: solo quien cobra puede tocar el arancel. */
  puedeEscribir: boolean;
  onDone: (mensaje: string) => void;
  onError: (mensaje: string) => void;
}

const estadoDeItem = (item: EditableCatalogItem): string =>
  item.isActive ? t('caja.catalogo.activo') : t('caja.catalogo.inactivo');

/**
 * **Productos y servicios** de la caja: el arancel que usa el mostrador.
 *
 * Es la contraparte de la lista de procedimientos de la sesión clínica: los 28
 * servicios de `SESSION_PROCEDURES` nacen sembrados con precio 0 y aquí se les
 * pone su precio en dólares, se corrige el nombre, se agregan productos (cepillos,
 * geles…) o se dan de baja. El **código no se edita**: es lo que las partidas
 * emitidas y los eventos de la sesión copiaron. «Eliminar» es una baja lógica
 * (`isActive: false`), reversible con «Reactivar».
 */
export const CatalogoPanel = ({ puedeEscribir, onDone, onError }: CatalogoPanelProps) => {
  const cliente = useQueryClient();
  const catalogo = useQuery({
    queryKey: ['billing', 'catalog'],
    queryFn: ({ signal }) => billingApi.catalog(signal),
  });

  const [filas, setFilas] = useState<EditableCatalogItem[]>([]);
  const [mostrarInactivos, setMostrarInactivos] = useState(false);
  const [nuevoAbierto, setNuevoAbierto] = useState(false);
  const [porEliminar, setPorEliminar] = useState<BillingCatalogItem | null>(null);
  const [guardandoId, setGuardandoId] = useState<string | null>(null);

  // Cada sección (servicios y bienes) pagina por separado: son dos listas.
  const paginacionServicios = useListPage('caja-catalogo-servicios', DEFAULT_CARD_PAGE_SIZE);
  const paginacionBienes = useListPage('caja-catalogo-bienes', DEFAULT_CARD_PAGE_SIZE);

  useEffect(() => {
    setFilas((catalogo.data?.items ?? []).map(toEditableCatalogItem));
  }, [catalogo.data]);

  const originales = useMemo(
    () => new Map((catalogo.data?.items ?? []).map((item) => [item.id, item])),
    [catalogo.data],
  );

  const refrescar = async (mensaje: string): Promise<void> => {
    onDone(mensaje);
    await cliente.invalidateQueries({ queryKey: ['billing'] });
  };

  const guardar = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateBillingCatalogItemInput }) =>
      billingApi.updateCatalogItem(id, input),
    onSuccess: () => refrescar(t('caja.catalogo.guardado')),
    onError: (fallo: unknown) => onError(apiErrorMessage(fallo)),
    onSettled: () => setGuardandoId(null),
  });

  const eliminar = useMutation({
    mutationFn: (id: string) => billingApi.deleteCatalogItem(id),
    onSuccess: async () => {
      setPorEliminar(null);
      await refrescar(t('caja.catalogo.eliminado'));
    },
    onError: (fallo: unknown) => {
      setPorEliminar(null);
      onError(apiErrorMessage(fallo));
    },
  });

  const cambiar = (id: string, cambio: Partial<EditableCatalogItem>): void => {
    setFilas((actuales) =>
      actuales.map((fila) => (fila.id === id ? { ...fila, ...cambio } : fila)),
    );
  };

  const guardarFila = (fila: EditableCatalogItem): void => {
    const original = originales.get(fila.id);
    if (original === undefined) return;
    const input = catalogItemChanges(fila, original);
    if (input === null) {
      onError(t('caja.catalogo.invalido'));
      return;
    }
    setGuardandoId(fila.id);
    guardar.mutate({ id: fila.id, input });
  };

  const reactivar = (fila: EditableCatalogItem): void => {
    setGuardandoId(fila.id);
    guardar.mutate({ id: fila.id, input: { isActive: true } });
  };

  const visibles = filas.filter((fila) => mostrarInactivos || fila.isActive);
  const servicios = visibles
    .filter((fila) => fila.kind === 'servicio')
    .sort((left, right) => left.name.localeCompare(right.name, 'es'));
  const bienes = visibles
    .filter((fila) => fila.kind === 'bien')
    .sort((left, right) => left.name.localeCompare(right.name, 'es'));
  const serviciosPagina = usePaginatedItems(servicios, paginacionServicios);
  const bienesPagina = usePaginatedItems(bienes, paginacionBienes);

  const fila = (item: EditableCatalogItem) => {
    const original = originales.get(item.id);
    const cambios = original === undefined ? null : catalogItemChanges(item, original);
    const precioValido = parseUsdToCents(item.priceText) !== null;
    const nombreValido = item.name.trim().length >= 3;

    return (
      <li
        key={item.id}
        className={cn(
          'grid gap-2 rounded-control border border-border p-3 @3xl:grid-cols-[minmax(0,2.2fr)_8rem_9rem_7rem_auto] @3xl:items-end',
          !item.isActive && 'border-dashed opacity-70',
        )}
      >
        <div className="min-w-0">
          <span className="mb-1 block text-xs text-ink-muted">{t('caja.catalogo.nombre')}</span>
          <Input
            aria-label={t('caja.catalogo.nombre')}
            value={item.name}
            disabled={!puedeEscribir}
            onChange={(evento) => cambiar(item.id, { name: evento.target.value })}
          />
          <p className="mt-1 truncate text-xs text-ink-subtle">
            {item.code} ·{' '}
            {item.kind === 'servicio'
              ? t('caja.catalogo.tipo.servicio')
              : t('caja.catalogo.tipo.bien')}
          </p>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs text-ink-muted">{t('caja.catalogo.precio')}</span>
          <Input
            aria-label={t('caja.catalogo.precio')}
            inputMode="decimal"
            placeholder="0,00"
            value={item.priceText}
            disabled={!puedeEscribir}
            className={cn(!precioValido && 'border-danger')}
            onChange={(evento) => cambiar(item.id, { priceText: evento.target.value })}
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-ink-muted">{t('caja.catalogo.iva')}</span>
          {item.kind === 'servicio' ? (
            <p className="flex h-9 items-center gap-2 text-sm text-ink">
              <Badge variant="success">{t('caja.catalogo.iva.exento')}</Badge>
            </p>
          ) : (
            <Select
              aria-label={t('caja.catalogo.iva')}
              value={item.taxCategory}
              disabled={!puedeEscribir}
              onChange={(evento) =>
                cambiar(item.id, { taxCategory: evento.target.value as TaxCategory })
              }
            >
              <option value="general">{t('caja.catalogo.iva.general')}</option>
              <option value="exento">{t('caja.catalogo.iva.exento')}</option>
            </Select>
          )}
        </label>

        <div>
          <span className="mb-1 block text-xs text-ink-muted">{t('caja.catalogo.estado')}</span>
          <p className="flex h-9 items-center">
            <Badge variant={item.isActive ? 'neutral' : 'warning'} dot>
              {estadoDeItem(item)}
            </Badge>
          </p>
        </div>

        <div className="flex items-center justify-end gap-1">
          {puedeEscribir && cambios !== null && (
            <Button
              type="button"
              size="sm"
              disabled={!nombreValido || !precioValido}
              loading={guardandoId === item.id && guardar.isPending}
              onClick={() => guardarFila(item)}
            >
              {t('caja.catalogo.guardar')}
            </Button>
          )}
          {puedeEscribir && !item.isActive && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              loading={guardandoId === item.id && guardar.isPending}
              onClick={() => reactivar(item)}
            >
              {t('caja.catalogo.reactivar')}
            </Button>
          )}
          {puedeEscribir && item.isActive && original !== undefined && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-label={t('caja.catalogo.eliminar')}
              title={t('caja.catalogo.eliminar')}
              onClick={() => setPorEliminar(original)}
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </li>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle as="h2">{t('caja.catalogo.titulo')}</CardTitle>
            <p className="pt-1 text-sm text-ink-muted">{t('caja.catalogo.descripcion')}</p>
          </div>
          {puedeEscribir && (
            <Button type="button" onClick={() => setNuevoAbierto(true)}>
              <Plus className="size-4" aria-hidden />
              {t('caja.catalogo.agregar')}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {catalogo.isLoading && <Spinner />}
        {catalogo.isError && <Alert variant="danger">{apiErrorMessage(catalogo.error)}</Alert>}

        <Checkbox
          label={t('caja.catalogo.mostrarInactivos')}
          checked={mostrarInactivos}
          onChange={(evento) => setMostrarInactivos(evento.target.checked)}
        />

        {!catalogo.isLoading && visibles.length === 0 && (
          <EmptyState
            title={t('caja.catalogo.vacio')}
            description={t('caja.catalogo.vacioTexto')}
          />
        )}

        {servicios.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
              {t('caja.catalogo.servicios')}
            </h3>
            <ul className="space-y-2">{serviciosPagina.items.map(fila)}</ul>
            <PaginationBar
              page={serviciosPagina.page}
              totalPages={serviciosPagina.totalPages}
              total={serviciosPagina.total}
              pageSize={paginacionServicios.pageSize}
              onPageChange={paginacionServicios.setPage}
              onPageSizeChange={paginacionServicios.setPageSize}
            />
          </section>
        )}

        {bienes.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
              {t('caja.catalogo.bienes')}
            </h3>
            <ul className="space-y-2">{bienesPagina.items.map(fila)}</ul>
            <PaginationBar
              page={bienesPagina.page}
              totalPages={bienesPagina.totalPages}
              total={bienesPagina.total}
              pageSize={paginacionBienes.pageSize}
              onPageChange={paginacionBienes.setPage}
              onPageSizeChange={paginacionBienes.setPageSize}
            />
          </section>
        )}

        {!puedeEscribir && (
          <Alert variant="info">
            Solo quien tiene el permiso de escritura de caja puede cambiar el arancel.
          </Alert>
        )}
      </CardContent>

      {nuevoAbierto && (
        <NuevoItemDialog
          onClose={() => setNuevoAbierto(false)}
          onCreado={async () => {
            setNuevoAbierto(false);
            await refrescar(t('caja.catalogo.creado'));
          }}
          onError={onError}
        />
      )}

      {porEliminar !== null && (
        <Dialog
          open
          onClose={() => setPorEliminar(null)}
          title={t('caja.catalogo.eliminarTitulo', { nombre: porEliminar.name })}
          dismissOnBackdrop={false}
          closeLabel={t('comun.cerrar')}
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setPorEliminar(null)}
                disabled={eliminar.isPending}
              >
                {t('comun.cancelar')}
              </Button>
              <Button
                variant="danger"
                loading={eliminar.isPending}
                onClick={() => eliminar.mutate(porEliminar.id)}
              >
                {t('caja.catalogo.eliminar')}
              </Button>
            </>
          }
        >
          <p className="text-sm text-ink">{t('caja.catalogo.eliminarTexto')}</p>
        </Dialog>
      )}
    </Card>
  );
};

/* ── El alta ──────────────────────────────────────────────────────────────── */

const NuevoItemDialog = ({
  onClose,
  onCreado,
  onError,
}: {
  onClose: () => void;
  onCreado: () => Promise<void>;
  onError: (mensaje: string) => void;
}) => {
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [codigoTocado, setCodigoTocado] = useState(false);
  const [tipo, setTipo] = useState<CatalogKind>('servicio');
  const [precio, setPrecio] = useState('');
  const [iva, setIva] = useState<TaxCategory>('exento');

  useEffect(() => {
    if (!codigoTocado) setCodigo(catalogCodeFromName(nombre));
  }, [nombre, codigoTocado]);

  const crear = useMutation({
    mutationFn: (input: CreateBillingCatalogItemInput) => billingApi.createCatalogItem(input),
    onSuccess: onCreado,
    onError: (fallo: unknown) => onError(apiErrorMessage(fallo)),
  });

  const nombreValido = nombre.trim().length >= 3;
  const codigoValido = CATALOG_CODE_PATTERN.test(codigo.trim());
  const precioValido = precio.trim() === '' || parseUsdToCents(precio) !== null;
  const listo = nombreValido && codigoValido && precioValido && !crear.isPending;

  const enviar = (): void => {
    crear.mutate(nuevoCatalogItem(nombre, codigo, tipo, precio === '' ? '0' : precio, iva));
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={t('caja.catalogo.nuevoTitulo')}
      description={t('caja.catalogo.nuevoTexto')}
      dismissOnBackdrop={false}
      closeLabel={t('comun.cerrar')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={crear.isPending}>
            {t('comun.cancelar')}
          </Button>
          <Button
            onClick={enviar}
            disabled={!listo}
            loading={crear.isPending}
            loadingLabel={t('comun.guardando')}
          >
            {t('caja.catalogo.crear')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label={t('caja.catalogo.nombre')} required>
          <Input
            autoComplete="off"
            value={nombre}
            invalid={nombre !== '' && !nombreValido}
            onChange={(evento) => setNombre(evento.target.value)}
          />
        </Field>

        <Field label={t('caja.catalogo.codigo')} hint={t('caja.catalogo.codigoAyuda')} required>
          <Input
            autoComplete="off"
            value={codigo}
            invalid={codigo !== '' && !codigoValido}
            onChange={(evento) => {
              setCodigoTocado(true);
              setCodigo(evento.target.value);
            }}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('caja.catalogo.tipo')}>
            <Select
              value={tipo}
              onChange={(evento) => {
                const siguiente = evento.target.value as CatalogKind;
                setTipo(siguiente);
                setIva(siguiente === 'servicio' ? 'exento' : 'general');
              }}
            >
              <option value="servicio">{t('caja.catalogo.tipo.servicio')}</option>
              <option value="bien">{t('caja.catalogo.tipo.bien')}</option>
            </Select>
          </Field>
          <Field label={t('caja.catalogo.precio')} hint="0,00 = sin precio">
            <Input
              inputMode="decimal"
              autoComplete="off"
              placeholder="0,00"
              value={precio}
              invalid={!precioValido}
              onChange={(evento) => setPrecio(evento.target.value)}
            />
          </Field>
        </div>

        <Field label={t('caja.catalogo.iva')}>
          {tipo === 'servicio' ? (
            <p className="text-sm text-ink-muted">{t('caja.catalogo.soloServicioExento')}</p>
          ) : (
            <Select value={iva} onChange={(evento) => setIva(evento.target.value as TaxCategory)}>
              <option value="general">{t('caja.catalogo.iva.general')}</option>
              <option value="exento">{t('caja.catalogo.iva.exento')}</option>
            </Select>
          )}
        </Field>

        {crear.isError && <Alert variant="danger">{apiErrorMessage(crear.error)}</Alert>}
      </div>
    </Dialog>
  );
};
