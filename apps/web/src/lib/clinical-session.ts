import {
  CLINICAL_STATES,
  OCLUSAL_RELATION_STATES,
  ORAL_HYGIENE_LEVELS,
  REGION_EVALUATIONS,
  SESSION_MATERIALS,
  SESSION_PROCEDURES,
  clinicalSessionCanClose,
  clinicalSessionHasContent,
  emptyClinicalSessionContent,
  formatSessionNumber,
  isToothNumber,
  materialLabel,
  procedureLabel,
  sessionMaterialText,
  sessionProcedureText,
  toothKind,
  TOOTH_SURFACES_BY_KIND,
  type ClinicalSessionContent,
  type ClinicalSessionVitals,
  type SessionMaterial,
  type SessionProcedure,
  type ToothSurface,
} from '@odontocrm/contracts';

import { t, type TranslationKey } from './i18n';

/**
 * Metadatos del formulario de sesión clínica (Fase 7, sesión A).
 *
 * Igual que la historia clínica, el formulario es **dirigido por datos**: los
 * signos vitales y el examen declaran sus campos una vez y el mismo componente
 * los pinta y los valida con los mismos rangos que aplica el servidor.
 */

export interface SessionFieldSpec {
  /** Nombre del campo en el contrato de la sesión (se usa para indexar). */
  name: keyof ClinicalSessionVitals;
  /** Clave de traducción: el compilador comprueba que existe. */
  labelKey: TranslationKey;
  /** Unidad visible («mmHg», «°C»…), si la tiene. */
  unit?: string;
  decimals?: number;
  placeholder?: string;
}

/** Signos vitales: tensión (dos números), pulso, temperatura, SpO₂ y peso. */
export const SESSION_VITAL_FIELDS: readonly SessionFieldSpec[] = [
  {
    name: 'taSistolica',
    labelKey: 'clinica.sesion.vital.taSistolica',
    unit: 'mmHg',
    placeholder: '120',
  },
  {
    name: 'taDiastolica',
    labelKey: 'clinica.sesion.vital.taDiastolica',
    unit: 'mmHg',
    placeholder: '80',
  },
  { name: 'fc', labelKey: 'clinica.sesion.vital.fc', unit: 'lpm', placeholder: '72' },
  {
    name: 'temperatura',
    labelKey: 'clinica.sesion.vital.temperatura',
    unit: '°C',
    decimals: 1,
    placeholder: '36.5',
  },
  { name: 'spo2', labelKey: 'clinica.sesion.vital.spo2', unit: '%', placeholder: '98' },
  {
    name: 'peso',
    labelKey: 'clinica.sesion.vital.peso',
    unit: 'kg',
    decimals: 1,
    placeholder: '68',
  },
];

/** Examen de la sesión: intraoral y periodontal. */
export const SESSION_EXAM_FIELDS = {
  selects: [
    { name: 'tejidosBlandos', group: 'evaluacion', options: REGION_EVALUATIONS },
    { name: 'encias', group: 'evaluacion', options: REGION_EVALUATIONS },
    { name: 'relacionMolar', group: 'relacion', options: OCLUSAL_RELATION_STATES },
    { name: 'relacionCanina', group: 'relacion', options: OCLUSAL_RELATION_STATES },
    { name: 'higiene', group: 'higiene', options: ORAL_HYGIENE_LEVELS },
  ],
} as const;

export const SESSION_PROCEDURE_OPTIONS = SESSION_PROCEDURES;
export const SESSION_MATERIAL_OPTIONS = SESSION_MATERIALS;
export const SESSION_STATES = CLINICAL_STATES;

/** Una opción del selector de procedimientos: el catálogo clínico o un servicio del arancel. */
export interface SessionProcedureOption {
  code: string;
  label: string;
}

/**
 * Las opciones del selector de la sesión.
 *
 * Parte de los 28 procedimientos del catálogo clínico y les **superpone el nombre
 * que la clínica puso en el arancel** (si lo cambió), y añade los servicios que se
 * dieron de alta desde Caja. Los bienes no entran: en una sesión se marca lo que se
 * hizo, no lo que se vendió.
 */
export const sessionProcedureOptions = (
  servicios: readonly { code: string; name: string }[],
  options: { catalogoCompleto?: boolean } = {},
): SessionProcedureOption[] => {
  const nombres = new Map(servicios.map((servicio) => [servicio.code, servicio.name]));
  const activos = new Set(nombres.keys());
  const base = SESSION_PROCEDURES.filter(
    (procedimiento) => options.catalogoCompleto !== true || activos.has(procedimiento.code),
  ).map((procedimiento) => ({
    code: procedimiento.code as string,
    label: nombres.get(procedimiento.code) ?? procedimiento.label,
  }));
  const conocidos = new Set(base.map((opcion) => opcion.code));
  const propios = servicios
    .filter((servicio) => !conocidos.has(servicio.code))
    .map((servicio) => ({ code: servicio.code, label: servicio.name }));
  return [...base, ...propios];
};

/** Sesión recién abierta: el estado inicial del formulario. */
export const emptySessionDraft = (): ClinicalSessionContent => emptyClinicalSessionContent();

export const sessionStatusLabel = (status: string): string =>
  t(`clinica.sesion.estado.${status}` as TranslationKey);

export const sessionHasContent = clinicalSessionHasContent;
export const sessionCanClose = clinicalSessionCanClose;

export const sessionNumberLabel = (sessionNumber: number): string =>
  formatSessionNumber(sessionNumber);

export const sessionProcedureLabel = procedureLabel;
export const sessionMaterialLabel = materialLabel;
export const sessionProcedureLine = sessionProcedureText;
export const sessionMaterialLine = sessionMaterialText;

/** Un procedimiento vacío: catálogo, sin pieza y sin caras. */
export const emptyProcedure = (
  code: string = 'consulta_evaluacion',
  label: string | null = null,
): SessionProcedure => ({
  code,
  label,
  detalle: null,
  toothNumber: null,
  surfaces: [],
  notas: null,
});

/** Un material vacío, listo para elegir del catálogo. */
export const emptyMaterial = (): SessionMaterial => ({
  code: 'anestesia_lidocaina',
  detalle: null,
  cantidad: null,
});

/** Caras que admite una pieza en FDI (una temporal no tiene los mismos molares). */
export const surfacesForTooth = (toothNumber: number | null): readonly ToothSurface[] => {
  if (toothNumber === null || !isToothNumber(toothNumber)) return [];
  return TOOTH_SURFACES_BY_KIND[toothKind(toothNumber)];
};

/** Cómo va el guardado: es lo que mira el doctor mientras escribe. */
export type SessionSaveState = 'limpio' | 'pendiente' | 'guardando' | 'guardado' | 'error';

export const sessionSaveLabel = (state: SessionSaveState, hora: string | null): string => {
  if (state === 'guardando') return t('clinica.sesion.guardado.guardando');
  if (state === 'pendiente') return t('clinica.sesion.guardado.pendiente');
  if (state === 'error') return t('clinica.sesion.guardado.error');
  if (hora === null) return t('clinica.sesion.guardado.limpio');
  return t('clinica.sesion.guardado.hecho', { hora });
};
