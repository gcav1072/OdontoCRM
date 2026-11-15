import { Button, Select } from '@odontocrm/ui';

import { formatNumber } from '../lib/format';
import { t } from '../lib/i18n';
import { PAGE_SIZE_OPTIONS } from '../lib/pagination';

export interface PaginationBarProps {
  /** Página actual (1-based). */
  page: number;
  totalPages: number;
  /** Entradas de la lista completa, no las de la página. */
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  /** Sin selector de tamaño en las listas que solo necesitan moverse de página. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Consulta o mutación en vuelo: bloquea los controles para no repetir pedidos. */
  busy?: boolean;
}

/**
 * Controles de paginación comunes: «Anterior / Página X de Y / Siguiente», el
 * indicador «Mostrando A–B de N» y el selector de tamaño (5/10/25). Con la
 * lista vacía no se dibuja nada: el estado vacío ya lo pinta cada pantalla.
 */
export const PaginationBar = ({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  onPageSizeChange,
  busy = false,
}: PaginationBarProps) => {
  if (total === 0) return null;

  const desde = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const hasta = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-ink-subtle">
        {t('paginacion.mostrando', {
          desde: formatNumber(desde),
          hasta: formatNumber(hasta),
          total: formatNumber(total),
        })}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {onPageSizeChange !== undefined && (
          <label className="flex items-center gap-2 text-xs text-ink-muted">
            {t('paginacion.porPagina')}
            <Select
              aria-label={t('paginacion.porPagina')}
              className="h-8 w-auto py-0"
              value={String(pageSize)}
              disabled={busy}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
            >
              {PAGE_SIZE_OPTIONS.map((tamano) => (
                <option key={tamano} value={tamano}>
                  {tamano}
                </option>
              ))}
            </Select>
          </label>
        )}
        <Button
          variant="secondary"
          size="sm"
          disabled={busy || page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          {t('paginacion.anterior')}
        </Button>
        <span className="text-xs text-ink-muted">
          {t('paginacion.pagina', {
            pagina: formatNumber(page),
            paginas: formatNumber(totalPages),
          })}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={busy || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          {t('paginacion.siguiente')}
        </Button>
      </div>
    </div>
  );
};
