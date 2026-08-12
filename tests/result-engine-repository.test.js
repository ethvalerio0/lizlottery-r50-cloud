'use strict';

const {
  createEmptyRepositoryState,
  upsertResult,
  getResultById,
  repositorySize
} = require('../backend/result-engine/repository');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const state = createEmptyRepositoryState();

const base = {
  sourceId: 'source-a',
  sourceType: 'url',
  draw: 'Real',
  date: '2026-08-11',
  time: '1:00 PM',
  numbers: ['15', '27', '03'],
  source: 'a.com',
  sourceUrl: 'https://a.com/',
  adapter: 'html',
  updatedAt: '2026-08-11T17:00:00.000Z'
};

const first = upsertResult(state, base);
assert(first.action === 'inserted', 'Debe insertar');
assert(repositorySize(state) === 1, 'Debe haber un registro');

const again = upsertResult(state, { ...base, updatedAt: '2026-08-11T17:01:00.000Z' });
assert(again.action === 'refreshed', 'Lectura igual debe refrescar');
assert(again.result.revisions.length === 0, 'Lectura igual no crea revisión');
assert(repositorySize(state) === 1, 'Lectura igual no duplica');

const corrected = upsertResult(state, {
  ...base,
  numbers: ['15', '27', '08'],
  updatedAt: '2026-08-11T17:05:00.000Z'
});
assert(corrected.action === 'corrected', 'Cambio debe marcar corrección');
assert(corrected.result.revisions.length === 1, 'Corrección debe guardar historial');
assert(corrected.result.revisions[0].numbers.join(',') === '15,27,03', 'Historial incorrecto');
assert(getResultById(state, base.sourceId + '|2026-08-11|13:00|real').numbers[2] === '08', 'Actual debe ser 08');

console.log('HF78_REPOSITORY_TEST=OK');
console.log('CORRECCIONES_SIN_DUPLICADOS=OK');
console.log('REVISIONES=OK');
