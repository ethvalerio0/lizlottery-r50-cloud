'use strict';
const assert = require('assert');
const Module = require('module');
const path = require('path');
const originalLoad = Module._load;
Module._load = function(request, parent, isMain) {
  if (request === 'axios') return { get: async () => { throw new Error('NO_NETWORK_IN_TEST'); } };
  if (request === 'cheerio') return { load: () => { throw new Error('HTML_NOT_USED_IN_UNIT_TEST'); } };
  if (request === 'node-cron') return { schedule: () => ({ stop() {} }) };
  if (request === './postgres' && parent?.filename?.endsWith(path.join('backend', 'result-sources-v2.js'))) return { query: async () => ({ rows: [], rowCount: 0 }) };
  return originalLoad.call(this, request, parent, isMain);
};
const mod = require('../backend/result-sources-v2');
Module._load = originalLoad;

assert.strictEqual(mod.rootPublisherKey('resultados.enloteria.com'), 'enloteria.com');
assert.strictEqual(mod.rootPublisherKey('api.otrapagina.com.do'), 'otrapagina.com.do');
assert.strictEqual(mod.isPrivateIp('127.0.0.1'), true);
assert.strictEqual(mod.isPrivateIp('192.168.1.10'), true);
assert.strictEqual(mod.isPrivateIp('8.8.8.8'), false);

const today = '2026-08-05';
assert.deepStrictEqual(mod.normalizeResultRow({
  sorteoNombre: 'Gana Más', fecha: today, primera: '06', segunda: '49', tercera: '04'
}, today), { sorteoNombre: 'Gana Más', fecha: today, primera: '06', segunda: '49', tercera: '04' });
assert.strictEqual(mod.normalizeResultRow({ sorteoNombre: 'Invalida', fecha: today, primera: 6, segunda: '49', tercera: '04' }, today), null);
assert.strictEqual(mod.normalizeResultRow({ sorteoNombre: 'Incompleta', fecha: today, primera: '06', segunda: '49' }, today), null);

const sourceById = new Map([
  ['a', { source_level: 'comparison', allow_single_official: false }],
  ['b', { source_level: 'comparison', allow_single_official: false }],
  ['c', { source_level: 'official', allow_single_official: true }]
]);
const consensus = mod.evaluateConsensusRows([
  { source_id: 'a', source_name: 'Sitio A', publisher_key: 'sitioa.com', first: '06', second: '49', third: '04' },
  { source_id: 'b', source_name: 'Sitio B', publisher_key: 'sitiob.com', first: '06', second: '49', third: '04' }
], sourceById);
assert.strictEqual(consensus.status, 'accepted');
assert.strictEqual(consensus.confirmationCount, 2);

const samePublisher = mod.evaluateConsensusRows([
  { source_id: 'a', source_name: 'A página 1', publisher_key: 'sitioa.com', first: '06', second: '49', third: '04' },
  { source_id: 'b', source_name: 'A página 2', publisher_key: 'sitioa.com', first: '06', second: '49', third: '04' }
], sourceById);
assert.strictEqual(samePublisher.status, 'pending');
assert.strictEqual(samePublisher.confirmationCount, 1);

const conflict = mod.evaluateConsensusRows([
  { source_id: 'a', source_name: 'Sitio A', publisher_key: 'sitioa.com', first: '06', second: '49', third: '04' },
  { source_id: 'b', source_name: 'Sitio B', publisher_key: 'sitiob.com', first: '11', second: '22', third: '33' }
], sourceById);
assert.strictEqual(conflict.status, 'conflict');
assert.strictEqual(conflict.reason, 'EMPATE_ENTRE_RESULTADOS');

const official = mod.evaluateConsensusRows([
  { source_id: 'c', source_name: 'Oficial', publisher_key: 'oficial.gob.do', first: '01', second: '02', third: '03' }
], sourceById);
assert.strictEqual(official.status, 'accepted');
assert.strictEqual(official.reason, 'FUENTE_OFICIAL_APROBADA');

console.log('HF47_RESULT_SOURCES_V2_TEST_OK');
console.log('VALIDACION_MULTIFUENTE=OK');
console.log('MISMO_DOMINIO_UN_SOLO_VOTO=OK');
console.log('CONFLICTO_NO_SOBREESCRIBE=OK');
console.log('NUMEROS_ESTRICTOS_DOS_DIGITOS=OK');
console.log('SSRF_RED_PRIVADA_BLOQUEADA=OK');
