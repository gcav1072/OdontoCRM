/**
 * Lógica pura de la paginación de listas.
 *
 * Las listas largas se muestran por páginas de 5–10 entradas (25 como respiro
 * para quien quiera ver más de una vez). Aquí solo vive el cálculo de página:
 * el estado de React está en `hooks/usePaginatedItems.ts` y los controles en
 * `components/PaginationBar.tsx`, para poder probar el troceado sin DOM.
 */

/** Opciones del selector de tamaño de página. */
export const PAGE_SIZE_OPTIONS = [5, 10, 25] as const;

/** Tamaño por defecto: tablas y listas de filas compactas. */
export const DEFAULT_LIST_PAGE_SIZE = 10;

/** Tamaño por defecto de las tarjetas y filas altas (catálogo, sesiones…). */
export const DEFAULT_CARD_PAGE_SIZE = 5;

/** Lo que una página muestra, con el rango para el indicador «Mostrando A–B de N». */
export interface PageSlice<T> {
  /** Página ya acotada al total de páginas disponible. */
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  /** Primera entrada mostrada (1-based); 0 con la lista vacía. */
  desde: number;
  /** Última entrada mostrada; 0 con la lista vacía. */
  hasta: number;
  items: T[];
}

/**
 * El tamaño recordado en el navegador puede ser de una versión anterior o estar
 * corrupto: solo valen las opciones vivas y en su defecto manda el defecto.
 */
export const normalizePageSize = (guardado: unknown, defecto: number): number =>
  typeof guardado === 'number' && (PAGE_SIZE_OPTIONS as readonly number[]).includes(guardado)
    ? guardado
    : defecto;

/**
 * Trocea `items` para la página pedida. La página se acota al rango válido:
 * si un filtro deja la lista más corta, la página pedida no puede quedar
 * apuntando al vacío.
 */
export const paginateItems = <T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): PageSlice<T> => {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const segura = Math.min(Math.max(1, page), totalPages);
  const desde = total === 0 ? 0 : (segura - 1) * pageSize + 1;
  const hasta = Math.min(segura * pageSize, total);
  return {
    page: segura,
    pageSize,
    total,
    totalPages,
    desde,
    hasta,
    items: items.slice((segura - 1) * pageSize, segura * pageSize),
  };
};
