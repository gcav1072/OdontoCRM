import { useCallback, useEffect, useMemo, useState } from 'react';

import { normalizePageSize, paginateItems, type PageSlice } from '../lib/pagination';

/** Estado de página compartido por las listas con paginación en cliente o en servidor. */
export interface ListPageState {
  /** Página actual (1-based). En las listas de servidor se manda tal cual a la API. */
  page: number;
  setPage: (page: number | ((actual: number) => number)) => void;
  /** Tamaño de página elegido por el usuario (5/10/25). */
  pageSize: number;
  setPageSize: (pageSize: number) => void;
  /** Vuelve a la primera página: filtros, búsquedas o recargas de la lista. */
  resetPage: () => void;
}

const CLAVE_TAMANO = (listKey: string): string => `odontocrm:porPagina:${listKey}`;

const leerTamano = (listKey: string, defecto: number): number => {
  try {
    const crudo = window.localStorage.getItem(CLAVE_TAMANO(listKey));
    return crudo === null ? defecto : normalizePageSize(Number(crudo), defecto);
  } catch {
    // Sin `localStorage` (o bloqueado) la lista usa el defecto sin más.
    return defecto;
  }
};

const guardarTamano = (listKey: string, tamano: number): void => {
  try {
    window.localStorage.setItem(CLAVE_TAMANO(listKey), String(tamano));
  } catch {
    // Lo mismo: si el navegador no guarda, el tamaño vive solo esta visita.
  }
};

/**
 * El estado de página de una lista.
 *
 * El tamaño elegido se recuerda **por lista** en `localStorage` (quien quiere
 * 5 en el catálogo y 10 en pacientes no tiene que volver a elegirlo). Cuando se
 * conoce `totalPages` (listas del servidor) la página se acota con
 * `useClampPage` para no quedar apuntando a una página vacía tras un filtro.
 */
export const useListPage = (listKey: string, defaultSize: number): ListPageState => {
  const [pageSize, setPageSizeState] = useState(() => leerTamano(listKey, defaultSize));
  const [page, setPage] = useState(1);

  const setPageSize = useCallback(
    (tamano: number) => {
      setPageSizeState(tamano);
      guardarTamano(listKey, tamano);
      setPage(1);
    },
    [listKey],
  );

  const resetPage = useCallback(() => setPage(1), []);

  return { page, setPage, pageSize, setPageSize, resetPage };
};

/**
 * Acota la página cuando la lista se achica y la página pedida ya no existe
 * (un filtro que devuelve menos páginas no puede dejar la tabla vacía).
 */
export const useClampPage = (state: ListPageState, totalPages: number | undefined): void => {
  const { page, setPage } = state;
  useEffect(() => {
    const paginas = totalPages === undefined ? 1 : Math.max(1, totalPages);
    if (page > paginas) setPage(paginas);
  }, [totalPages, page, setPage]);
};

/**
 * La página visible de una lista ya cargada (la jornada del día, el catálogo,
 * los borradores… se piden completos y se trocean aquí). La página también se
 * acota al cambiar de filtro o de tamaño de página.
 */
export const usePaginatedItems = <T>(items: readonly T[], state: ListPageState): PageSlice<T> => {
  const slice = useMemo(
    () => paginateItems(items, state.page, state.pageSize),
    [items, state.page, state.pageSize],
  );
  useClampPage(state, slice.totalPages);
  return slice;
};
