import { describe, expect, it } from 'vitest';

import {
  FILTROS_VACIOS,
  aParametrosDeConsulta,
  catalogItemChanges,
  catalogItemIsValid,
  esLineaManual,
  faltaDescripcionManual,
  formatBs,
  formatUsd,
  hayFiltros,
  lineTotalCents,
  linesReady,
  liveInvoiceTotals,
  nuevaLineaManual,
  nuevoCatalogItem,
  parseUsdToCents,
  puedeAnularse,
  puedeCobrarse,
  puedeDescartarse,
  puedeReimprimirse,
  rangoInvalido,
  reimpresionesEnTexto,
  taxRateForCategory,
  toDraftItems,
  toEditableCatalogItem,
  toEditableLine,
  type EditableLine,
} from './caja';

/**
 * Piezas puras de la caja: lo que se teclea, lo que se muestra y lo que se manda. La prueba corre en
 * Node (sin DOM).
 */
describe('el dinero en la caja', () => {
  it('se escribe con dos decimales y coma', () => {
    expect(formatUsd(0)).toBe('0,00');
    expect(formatUsd(1234)).toBe('12,34');
    expect(formatUsd(100_000)).toBe('1.000,00');
  });

  it('lo que se teclea se convierte a céntimos, y lo que no es un importe se rechaza', () => {
    expect(parseUsdToCents('12,34')).toBe(1234);
    expect(parseUsdToCents('12.34')).toBe(1234);
    expect(parseUsdToCents('12')).toBe(1200);
    expect(parseUsdToCents('12,5')).toBe(1250);
    expect(parseUsdToCents(' 50,00 ')).toBe(5000);
    // Un cero escrito a mano es un precio legítimo; el vacío y la basura no.
    expect(parseUsdToCents('0')).toBe(0);
    expect(parseUsdToCents('')).toBeNull();
    expect(parseUsdToCents('12,345')).toBeNull();
    expect(parseUsdToCents('doce')).toBeNull();
    expect(parseUsdToCents('-5')).toBeNull();
  });

  it('acepta el separador de miles que escribe la propia pantalla', () => {
    // `formatBs`/`formatUsd` escriben en es-VE: esto es lo que se autocompleta al cobrar.
    expect(parseUsdToCents('1.234,56')).toBe(123_456);
    expect(parseUsdToCents('6.000,00')).toBe(600_000);
    expect(parseUsdToCents('1.234.567,89')).toBe(123_456_789);
    expect(parseUsdToCents('1,234.56')).toBe(123_456);
    // Un punto con tres dígitos detrás es un grupo de miles (no hay importes de 3 decimales).
    expect(parseUsdToCents('6.000')).toBe(600_000);
    // El agrupado se valida: ni grupos de dos cifras ni un primer grupo largo.
    expect(parseUsdToCents('1.23.4')).toBeNull();
    expect(parseUsdToCents('1234.567')).toBeNull();
    expect(parseUsdToCents('1,2345,67')).toBeNull();
  });

  it('lo que la pantalla autocompleta se vuelve a leer igual (ida y vuelta)', () => {
    // La causa de los «diferenciales fantasma»: el monto propuesto no se podía releer y
    // había que teclearlo a mano. Si el formateo y el parser no cuadran, vuelve el ruido.
    for (const cents of [0, 1, 5, 51, 1234, 303_8810, 461_6807, 100_000_000, 12_345_678_901]) {
      expect(parseUsdToCents(formatBs(cents))).toBe(cents);
      expect(parseUsdToCents(formatUsd(cents))).toBe(cents);
    }
  });

  it('una partida sin precio llega con el campo vacío y marcada', () => {
    const linea = toEditableLine({
      id: '11111111-1111-4111-8111-111111111111',
      code: 'profilaxis',
      description: 'Profilaxis (limpieza)',
      toothNumber: null,
      surfaces: null,
      quantity: 1,
      unitPriceCentsUsd: 0,
      totalPriceCentsUsd: 0,
      taxCategory: 'exento',
      taxRateBasisPoints: 0,
      ivaAmountCentsUsd: 0,
      needsPricing: true,
    });
    expect(linea.priceText).toBe('');
    expect(linea.needsPricing).toBe(true);
    expect(linea.surfaces).toEqual([]);
    expect(linesReady([linea])).toBe(false);

    expect(linesReady([{ ...linea, priceText: '30,00' }])).toBe(true);
  });

  it('el total de la línea es precio × cantidad, sin redondear nada', () => {
    const base: EditableLine = {
      code: 'gel_fluorado',
      description: 'Gel fluorado',
      toothNumber: null,
      surfaces: [],
      quantity: 3,
      priceText: '12,34',
      taxCategory: 'exento',
      taxRateBasisPoints: 0,
      needsPricing: false,
    };
    expect(lineTotalCents(base)).toBe(3702);
    // Media entrada: se cuenta como 0 mientras no sea un importe legible.
    expect(lineTotalCents({ ...base, priceText: '' })).toBe(0);
  });

  it('el total en vivo suma el IVA de un bien gravado, igual que el servicio', () => {
    const servicio: EditableLine = {
      code: 'profilaxis',
      description: 'Profilaxis (limpieza)',
      toothNumber: null,
      surfaces: [],
      quantity: 1,
      priceText: '20,00',
      taxCategory: 'exento',
      taxRateBasisPoints: 0,
      needsPricing: false,
    };
    const bien: EditableLine = {
      code: 'cepillo_dental',
      description: 'Cepillo dental',
      toothNumber: null,
      surfaces: [],
      quantity: 1,
      priceText: '3,00',
      taxCategory: 'general',
      taxRateBasisPoints: taxRateForCategory('general'),
      needsPricing: false,
    };

    expect(taxRateForCategory('general')).toBe(1600);
    expect(taxRateForCategory('exento')).toBe(0);
    // El servicio odontológico va exento; el bien suma 16 % de IVA sobre 3,00 (0,48).
    expect(liveInvoiceTotals([servicio, bien])).toEqual({
      exemptAmountCentsUsd: 2000,
      taxableAmountCentsUsd: 300,
      ivaAmountCentsUsd: 48,
      totalCentsUsd: 2348,
    });
  });

  it('la lista que se manda lleva la pieza y las caras de cada partida', () => {
    const items = toDraftItems([
      {
        code: 'obturacion_resina',
        description: 'Obturación con resina compuesta',
        toothNumber: 26,
        surfaces: ['occlusal', 'mesial'],
        quantity: 1,
        priceText: '50,00',
        taxCategory: 'exento',
        taxRateBasisPoints: 0,
        needsPricing: false,
      },
      {
        code: 'otros',
        description: '',
        toothNumber: null,
        surfaces: [],
        quantity: 2,
        priceText: '10',
        taxCategory: 'exento',
        taxRateBasisPoints: 0,
        needsPricing: false,
      },
    ]);

    expect(items).toEqual([
      {
        code: 'obturacion_resina',
        quantity: 1,
        unitPriceCentsUsd: 5000,
        description: 'Obturación con resina compuesta',
        toothNumber: 26,
        surfaces: ['occlusal', 'mesial'],
        taxCategory: 'exento',
      },
      {
        code: 'otros',
        quantity: 2,
        unitPriceCentsUsd: 1000,
        // Una descripción vacía se manda como `null` para que el servicio use la del arancel.
        description: null,
        toothNumber: null,
        surfaces: [],
        taxCategory: 'exento',
      },
    ]);
  });
});

describe('la partida escrita a mano en la caja', () => {
  it('nace exenta, sin descripción y con el precio por escribir', () => {
    const linea = nuevaLineaManual();
    expect(esLineaManual(linea)).toBe(true);
    expect(linea.description).toBe('');
    expect(linea.taxCategory).toBe('exento');
    expect(linea.taxRateBasisPoints).toBe(0);
    expect(linea.quantity).toBe(1);
    // Sin precio legible todavía: la caja no puede guardar el borrador así.
    expect(linesReady([linea])).toBe(false);
  });

  it('exige descripción para poder guardar o emitir', () => {
    const linea: EditableLine = { ...nuevaLineaManual(), priceText: '25,00' };
    expect(linesReady([linea])).toBe(false);
    expect(faltaDescripcionManual([linea])).toBe(true);
    // Con precio y descripción, la partida está lista; el aviso de descripción desaparece.
    const completa: EditableLine = { ...linea, description: 'Retiro de brackets' };
    expect(linesReady([completa])).toBe(true);
    expect(faltaDescripcionManual([completa])).toBe(false);
    // Una partida del arancel **no** necesita descripción (ya trae la suya).
    expect(faltaDescripcionManual([{ ...completa, code: 'profilaxis' }])).toBe(false);
  });

  it('se manda con su categoría, y una manual gravada suma el 16 % igual que el servicio', () => {
    const exenta: EditableLine = {
      ...nuevaLineaManual(),
      description: 'Servicio suelto',
      priceText: '20,00',
    };
    const gravada: EditableLine = {
      ...nuevaLineaManual(),
      description: 'Cepillo dental',
      priceText: '3,00',
      taxCategory: 'general',
      taxRateBasisPoints: taxRateForCategory('general'),
    };

    expect(toDraftItems([exenta])[0]?.taxCategory).toBe('exento');
    expect(toDraftItems([gravada])[0]?.taxCategory).toBe('general');
    // 20,00 exento + 3,00 gravado al 16 % (0,48) = 23,48.
    expect(liveInvoiceTotals([exenta, gravada])).toEqual({
      exemptAmountCentsUsd: 2000,
      taxableAmountCentsUsd: 300,
      ivaAmountCentsUsd: 48,
      totalCentsUsd: 2348,
    });
  });
});

describe('el historial de la caja', () => {
  const documento = (status: string, printCount = 0) => ({ status, printCount });

  it('lo que se puede hacer con cada documento sale del estado, no de un if en la pantalla', () => {
    // El borrador: se descarta (no es documento) y no tiene papel que reimprimir.
    expect(puedeDescartarse(documento('borrador'))).toBe(true);
    expect(puedeReimprimirse(documento('borrador'))).toBe(false);
    expect(puedeCobrarse(documento('borrador'))).toBe(false);
    expect(puedeAnularse(documento('borrador'))).toBe(false);

    // Lo emitido sin cobrar del todo: se cobra, se anula y se reimprime.
    for (const estado of ['emitida', 'parcial']) {
      expect(puedeCobrarse(documento(estado))).toBe(true);
      expect(puedeAnularse(documento(estado))).toBe(true);
      expect(puedeReimprimirse(documento(estado))).toBe(true);
      expect(puedeDescartarse(documento(estado))).toBe(false);
    }

    // La pagada: primero se devuelven los cobros; el papel, reimprimible igual.
    expect(puedeCobrarse(documento('pagada'))).toBe(false);
    expect(puedeAnularse(documento('pagada'))).toBe(false);
    expect(puedeReimprimirse(documento('pagada'))).toBe(true);

    // La anulada conserva su PDF: se puede reimprimir, no cobrar ni volver a anular.
    expect(puedeReimprimirse(documento('anulada'))).toBe(true);
    expect(puedeCobrarse(documento('anulada'))).toBe(false);
    expect(puedeAnularse(documento('anulada'))).toBe(false);
  });

  it('las reimpresiones se dicen como se dicen en el mostrador', () => {
    expect(reimpresionesEnTexto(0)).toBe('Sin reimprimir');
    expect(reimpresionesEnTexto(1)).toBe('Reimpresa 1 vez');
    expect(reimpresionesEnTexto(3)).toBe('Reimpresa 3 veces');
  });

  it('los bolívares se escriben con dos decimales y separador de miles', () => {
    expect(formatBs(73_084)).toBe('730,84');
    expect(formatBs(1_234_567)).toBe('12.345,67');
  });

  it('los filtros vacíos no viajan y el texto se recorta', () => {
    expect(aParametrosDeConsulta(FILTROS_VACIOS, 1, 25)).toEqual({ page: 1, pageSize: 25 });
    expect(
      aParametrosDeConsulta(
        { status: 'emitida', from: '2026-10-01', to: '', search: '  90.000.001  ' },
        2,
        10,
      ),
    ).toEqual({
      status: 'emitida',
      from: '2026-10-01',
      search: '90.000.001',
      page: 2,
      pageSize: 10,
    });

    expect(hayFiltros(FILTROS_VACIOS)).toBe(false);
    expect(hayFiltros({ ...FILTROS_VACIOS, search: '  ' })).toBe(false);
    expect(hayFiltros({ ...FILTROS_VACIOS, status: 'pagada' })).toBe(true);

    expect(rangoInvalido({ ...FILTROS_VACIOS, from: '2026-10-05', to: '2026-10-01' })).toBe(true);
    expect(rangoInvalido({ ...FILTROS_VACIOS, from: '2026-10-01', to: '2026-10-05' })).toBe(false);
    expect(rangoInvalido(FILTROS_VACIOS)).toBe(false);
  });
});

describe('el catálogo del arancel en la caja', () => {
  const original = {
    id: '00000000-0000-4000-8000-000000000001',
    code: 'profilaxis',
    name: 'Profilaxis (limpieza)',
    kind: 'servicio' as const,
    priceCentsUsd: 0,
    taxCategory: 'exento' as const,
    isActive: true,
  };

  it('una fila se edita con el precio en texto y el 0 se ve como 0,00', () => {
    const fila = toEditableCatalogItem(original);
    expect(fila).toMatchObject({
      code: 'profilaxis',
      name: 'Profilaxis (limpieza)',
      priceText: '0,00',
      isActive: true,
      kind: 'servicio',
    });
    expect(catalogItemIsValid(fila)).toBe(true);
  });

  it('solo manda lo que cambió: nombre, precio, IVA o estado', () => {
    const fila = toEditableCatalogItem(original);
    expect(catalogItemChanges(fila, original)).toBeNull();

    expect(catalogItemChanges({ ...fila, priceText: '15,50' }, original)).toEqual({
      priceCentsUsd: 1_550,
    });
    expect(catalogItemChanges({ ...fila, name: '  Profilaxis dental  ' }, original)).toEqual({
      name: 'Profilaxis dental',
    });
    expect(catalogItemChanges({ ...fila, isActive: false }, original)).toEqual({
      isActive: false,
    });
    // Un precio que no se entiende no se manda (y la fila queda inválida para guardar).
    expect(catalogItemChanges({ ...fila, priceText: 'quince' }, original)).toBeNull();
    expect(catalogItemIsValid({ ...fila, priceText: 'quince' })).toBe(false);
    expect(catalogItemChanges({ ...fila, name: 'ab' }, original)).toBeNull();
  });

  it('el alta nace sin precio y con la categoría del tipo', () => {
    expect(nuevoCatalogItem('Ortodoncia', 'ortodoncia', 'servicio', '')).toMatchObject({
      code: 'ortodoncia',
      kind: 'servicio',
      priceCentsUsd: 0,
      taxCategory: 'exento',
    });
    expect(nuevoCatalogItem('Cepillo', 'cepillo', 'bien', '3,00')).toMatchObject({
      kind: 'bien',
      priceCentsUsd: 300,
      taxCategory: 'general',
    });
    expect(nuevoCatalogItem('Gel', 'gel', 'bien', '12,00', 'exento').taxCategory).toBe('exento');
  });
});
