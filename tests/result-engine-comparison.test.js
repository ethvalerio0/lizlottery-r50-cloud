'use strict';

const { normalizeResult } = require('../backend/result-engine/normalizer');
const { createSourcePolicyState, setDrawEnabled, setSourceDrawEnabled } = require('../backend/result-engine/source-policy');
const { createStabilityState, recordCapture } = require('../backend/result-engine/stability-engine');
const { compareDraw } = require('../backend/result-engine/comparison-engine');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function r(sourceId, draw, numbers, updatedAt) {
  return normalizeResult({
    sourceId,
    sourceType: 'url',
    draw,
    date: '2026-08-11',
    time: '1:00 PM',
    numbers,
    source: sourceId + '.com',
    sourceUrl: 'https://' + sourceId + '.com/',
    adapter: 'html',
    updatedAt
  });
}

const policy = createSourcePolicyState();
const stability = createStabilityState(2);

const a = r('a','Real',['15','27','03'],'2026-08-11T17:00:00Z');
const b = r('b','Quiniela Real',['15','27','03'],'2026-08-11T17:01:00Z');

let c = compareDraw([a,b], { policy, stability });
assert(c.state === 'approved' && c.published === true, 'Dos fuentes iguales deben aprobar');
assert(c.matched === 2, 'Debe marcar 2 coincidencias');

const bConflict = r('b','Real',['15','27','08'],'2026-08-11T17:02:00Z');
c = compareDraw([a,bConflict], { policy, stability });
assert(c.state === 'conflict' && c.published === false, 'Diferencia debe ser conflicto');

setSourceDrawEnabled(policy,'b','real',false);
c = compareDraw([a,bConflict], { policy, stability });
assert(c.state === 'single_source_pending', 'Excluir B deja A como fuente única pendiente');

recordCapture(stability,a,{capturedAt:'2026-08-11T17:03:00Z'});
recordCapture(stability,a,{capturedAt:'2026-08-11T17:04:00Z'});
c = compareDraw([a,bConflict], { policy, stability });
assert(c.state === 'single_source_stable' && c.published === true, '2/2 debe aprobar fuente única');

setDrawEnabled(policy,'real',false);
c = compareDraw([a,bConflict], { policy, stability });
assert(c.state === 'disabled' && c.published === false, 'Sorteo deshabilitado no publica');

console.log('HF78_COMPARISON_TEST=OK');
console.log('MULTI_SOURCE_MATCH=OK');
console.log('CONFLICT_NO_PUBLICAR=OK');
console.log('FUENTE_SORTEO_EXCLUSION=OK');
console.log('ESTABILIDAD_2_DE_2=OK');
console.log('DRAW_DISABLED=OK');
