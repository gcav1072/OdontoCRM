import { describe, expect, it } from 'vitest';

import { normalizePageSize, paginateItems } from './pagination';

describe('paginateItems', () => {
  const lista = [1, 2, 3, 4, 5, 6, 7];

  it('trocea la página pedida y calcula el rango', () => {
    const pagina = paginateItems(lista, 2, 3);
    expect(pagina.items).toEqual([4, 5, 6]);
    expect(pagina.totalPages).toBe(3);
    expect(pagina.desde).toBe(4);
    expect(pagina.hasta).toBe(6);
  });

  it('acota la última página incompleta', () => {
    const pagina = paginateItems(lista, 3, 3);
    expect(pagina.items).toEqual([7]);
    expect(pagina.hasta).toBe(7);
  });

  it('acota la página cuando la lista se achica por un filtro', () => {
    const pagina = paginateItems([1, 2], 9, 3);
    expect(pagina.page).toBe(1);
    expect(pagina.items).toEqual([1, 2]);
  });

  it('vuelve a la primera página con valores fuera de rango', () => {
    expect(paginateItems(lista, 0, 3).page).toBe(1);
    expect(paginateItems(lista, -2, 3).items).toEqual([1, 2, 3]);
  });

  it('con la lista vacía no hay entradas ni rango', () => {
    const pagina = paginateItems([], 1, 5);
    expect(pagina.items).toEqual([]);
    expect(pagina.totalPages).toBe(1);
    expect(pagina.desde).toBe(0);
    expect(pagina.hasta).toBe(0);
  });
});

describe('normalizePageSize', () => {
  it('acepta las opciones vivas', () => {
    expect(normalizePageSize(5, 10)).toBe(5);
    expect(normalizePageSize(10, 5)).toBe(10);
    expect(normalizePageSize(25, 5)).toBe(25);
  });

  it('descarta tamaños ajenos a las opciones o corruptos', () => {
    expect(normalizePageSize(20, 10)).toBe(10);
    expect(normalizePageSize('10', 10)).toBe(10);
    expect(normalizePageSize(null, 5)).toBe(5);
    expect(normalizePageSize(Number.NaN, 5)).toBe(5);
  });
});
