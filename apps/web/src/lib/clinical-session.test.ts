import { describe, expect, it } from 'vitest';

import {
  SESSION_PROCEDURE_OPTIONS,
  emptyProcedure,
  sessionProcedureOptions,
} from './clinical-session';

/**
 * El selector de procedimientos de la sesión: los 28 del catálogo clínico, con el
 * nombre que la clínica puso en el arancel, más los servicios que agregó en Caja.
 */
describe('opciones de procedimientos de la sesión', () => {
  it('sin arancel devuelve el catálogo clínico intacto', () => {
    expect(sessionProcedureOptions([])).toEqual(
      SESSION_PROCEDURE_OPTIONS.map((procedimiento) => ({
        code: procedimiento.code,
        label: procedimiento.label,
      })),
    );
  });

  it('el nombre del arancel reemplaza al de fábrica y los servicios nuevos se suman', () => {
    const opciones = sessionProcedureOptions([
      { code: 'profilaxis', name: 'Limpieza dental profunda' },
      { code: 'ortodoncia', name: 'Ortodoncia (brackets)' },
    ]);

    const profilaxis = opciones.find((opcion) => opcion.code === 'profilaxis');
    expect(profilaxis?.label).toBe('Limpieza dental profunda');
    expect(opciones.at(-1)).toEqual({ code: 'ortodoncia', label: 'Ortodoncia (brackets)' });
    // Los códigos no se duplican.
    expect(opciones.filter((opcion) => opcion.code === 'profilaxis')).toHaveLength(1);
  });

  it('con el catálogo completo, un servicio dado de baja tampoco se ofrece', () => {
    const opciones = sessionProcedureOptions(
      [{ code: 'profilaxis', name: 'Profilaxis (limpieza)' }],
      { catalogoCompleto: true },
    );
    expect(opciones).toEqual([{ code: 'profilaxis', label: 'Profilaxis (limpieza)' }]);
  });

  it('un procedimiento vacío puede nacer con el primer servicio disponible', () => {
    expect(emptyProcedure()).toMatchObject({ code: 'consulta_evaluacion', label: null });
    expect(emptyProcedure('ortodoncia', 'Ortodoncia')).toMatchObject({
      code: 'ortodoncia',
      label: 'Ortodoncia',
    });
  });
});
