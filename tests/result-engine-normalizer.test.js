'use strict';

const {
  resultIdentityKey,
  comparisonKey,
  isNormalizedResult
} = require('../backend/result-engine/schema');
const {
  slugifyDrawName,
  canonicalizeDrawName
} = require('../backend/result-engine/canonical-draws');
const {
  normalizeDate,
  normalizeNumberToken,
  normalizeResult,
  normalizeResultBatch
} = require('../backend/result-engine/normalizer');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function same(actual, expected, message) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${message}\nEsperado: ${e}\nActual:   ${a}`);
}

function mustThrow(fn, contains, message) {
  let error = null;
  try { fn(); } catch (err) { error = err; }
  assert(error, `${message}: no lanzó error`);
  if (contains) assert(String(error.message).includes(contains), `${message}: error inesperado ${error.message}`);
}

function base(overrides = {}) {
  return {
    sourceId: 'source-a',
    sourceType: 'url',
    draw: 'Real',
    date: '2026-08-11',
    time: '1:00 PM',
    numbers: ['15', '27', '03'],
    source: 'ejemplo.com',
    sourceUrl: 'https://ejemplo.com/',
    adapter: 'json',
    confidence: 98,
    updatedAt: '2026-08-11T17:04:00.000Z',
    ...overrides
  };
}

function run() {
  assert(slugifyDrawName('Súper Palé') === 'super-pale', 'Debe quitar acentos y crear slug estable');
  assert(canonicalizeDrawName('Quiniela Real') === 'real', 'Quiniela Real -> real');
  assert(canonicalizeDrawName('Lotería Real') === 'real', 'Lotería Real -> real');
  assert(canonicalizeDrawName('Real') === 'real', 'Real -> real');
  assert(canonicalizeDrawName('Quiniela Loteka') === 'loteka', 'Quiniela Loteka -> loteka');
  assert(canonicalizeDrawName('Florida Day') === 'florida-tarde', 'Florida Day -> florida-tarde');
  assert(canonicalizeDrawName('Florida Día') === 'florida-tarde', 'Florida Día -> florida-tarde');
  assert(canonicalizeDrawName('New York Day') === 'new-york-tarde', 'New York Day -> new-york-tarde');
  assert(canonicalizeDrawName('Super Pale') === 'super-pale', 'Super Pale -> super-pale');
  assert(canonicalizeDrawName('Súper Palé') === 'super-pale', 'Súper Palé -> super-pale');
  assert(canonicalizeDrawName('Sorteo Especial XYZ') === 'sorteo-especial-xyz', 'Nombre desconocido conserva slug determinista');

  assert(normalizeDate('2026-08-11') === '2026-08-11', 'Fecha ISO se conserva');
  assert(normalizeDate('11/08/2026') === '2026-08-11', 'Fecha DD/MM/YYYY se convierte');
  mustThrow(() => normalizeDate('31/02/2026'), 'INVALID_RESULT_DATE', 'Fecha imposible debe rechazarse');

  assert(normalizeNumberToken(3) === '03', 'Número 3 debe ser 03');
  assert(normalizeNumberToken('7') === '07', 'Texto 7 debe ser 07');
  assert(normalizeNumberToken('00') === '00', '00 debe conservarse');
  mustThrow(() => normalizeNumberToken('100'), 'INVALID_RESULT_NUMBER', 'Números de más de dos dígitos deben rechazarse');
  mustThrow(() => normalizeNumberToken('A7'), 'INVALID_RESULT_NUMBER', 'Tokens no numéricos deben rechazarse');

  const real = normalizeResult(base({ numbers: [15, 27, 3] }));
  same(real.numbers, ['15', '27', '03'], 'Los números deben normalizarse como strings de dos dígitos');
  assert(real.id === 'source-a|2026-08-11|13:00|real', 'ID interno debe ser sourceId+fecha+hora+sorteo');
  assert(real.comparisonKey === '2026-08-11|13:00|real', 'Clave de comparación debe ser fecha+hora+sorteo');
  assert(real.originalDraw === 'Real', 'Debe conservar nombre original');
  assert(real.canonicalDraw === 'real', 'Debe conservar nombre canónico');
  assert(isNormalizedResult(real), 'Resultado normalizado debe cumplir esquema');

  same(normalizeResult(base({ draw: 'MegaLotto', numbers: ['83'] })).numbers, ['83'], 'Debe aceptar 1 número');
  same(normalizeResult(base({ draw: 'MegaLotto', numbers: ['35', '83'] })).numbers, ['35', '83'], 'Debe aceptar 2 números');
  same(normalizeResult(base({ numbers: ['15', '27', '03'] })).numbers, ['15', '27', '03'], 'Debe aceptar 3 números');
  same(
    normalizeResult(base({ draw: 'MegaLotto', numbers: ['07', '30', '02', '28', '17', '14', '04', '09'] })).numbers,
    ['07', '30', '02', '28', '17', '14', '04', '09'],
    'Debe aceptar longitud variable de 8 números'
  );

  const fromOrdinalFields = normalizeResult(base({ numbers: undefined, first: '03', second: '07', third: '15' }));
  same(fromOrdinalFields.numbers, ['03', '07', '15'], 'Debe aceptar first/second/third como entrada de adaptadores');

  const alias = normalizeResult(base({
    draw: 'Florida Día',
    numbers: ['04'],
    sourceId: 'source-b'
  }));
  assert(alias.id === 'source-b|2026-08-11|13:00|florida-tarde', 'Alias debe participar en identidad canónica y horaria');
  assert(alias.originalDraw === 'Florida Día', 'Alias no debe destruir el nombre original');

  const customAlias = normalizeResult(base({ draw: 'Mi Nombre Web', sourceId: 'source-c' }), {
    drawAliases: { 'Mi Nombre Web': 'real' }
  });
  assert(customAlias.canonicalDraw === 'real', 'Debe admitir mapa de alias configurable');

  assert(resultIdentityKey('A', '2026-08-11', 'real') === 'A|2026-08-11|real', 'Clave interna exacta');
  assert(comparisonKey('2026-08-11', 'real') === '2026-08-11|real', 'Clave comparación exacta');

  const batch = normalizeResultBatch([
    base({ numbers: ['15', '27', '03'], updatedAt: '2026-08-11T17:00:00Z' }),
    base({ numbers: ['15', '27', '08'], updatedAt: '2026-08-11T17:05:00Z' })
  ]);
  assert(batch.length === 1, 'Misma fuente+fecha+sorteo no debe duplicarse');
  same(batch[0].numbers, ['15', '27', '08'], 'En lote debe conservar lectura más reciente para la misma identidad');

  mustThrow(() => normalizeResult(base({ sourceId: '' })), 'RESULT_SOURCE_ID_REQUIRED', 'sourceId obligatorio');
  mustThrow(() => normalizeResult(base({ draw: '' })), 'RESULT_DRAW_REQUIRED', 'sorteo obligatorio');
  mustThrow(() => normalizeResult(base({ numbers: [] })), 'RESULT_NUMBERS_REQUIRED', 'números obligatorios');

  console.log('HF78A_RESULT_ENGINE_NORMALIZER_TEST=OK');
  console.log('CEROS_INICIALES=OK');
  console.log('LONGITUD_VARIABLE=OK');
  console.log('ALIAS_CANONICOS=OK');
  console.log('IDENTIDAD_SOURCE_DATE_DRAW=OK');
  console.log('DEDUP_BATCH=OK');
}

run();
