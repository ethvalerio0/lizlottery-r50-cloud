'use strict';

const engine = require('../backend/result-engine');
const {
  BUILTIN_HUB_ID,
  ensureResultCenterState,
  appendDiagnostic
} = require('../backend/result-center/store');

function assert(value, message) {
  if (!value) throw new Error(message);
}

const db = {};
const rc = ensureResultCenterState(db, engine);
assert(rc.origins.length === 1, 'Debe crear Hub integrado');
assert(rc.origins[0].id === BUILTIN_HUB_ID, 'ID Hub incorrecto');
assert(rc.origins[0].builtIn === true, 'Hub debe ser integrado');
assert(rc.settings.singleSourceCaptures === 2, 'Estabilidad por defecto debe ser 2');
assert(rc.stability.threshold === 2, 'Threshold debe ser 2');

rc.origins.push({ id:'src-x', type:'url', name:'X', url:'https://example.com', active:true });
const again = ensureResultCenterState(db, engine);
assert(again.origins.length === 2, 'No debe duplicar el Hub al migrar');

for (let i=0;i<320;i++) appendDiagnostic(rc,{sourceId:'x',source:'X',mode:'test'},new Date().toISOString());
assert(rc.diagnostics.length === 300, 'Diagnósticos deben limitarse a 300');

console.log('HF79_RESULT_CENTER_STORE_TEST=OK');
console.log('HUB_BUILTIN=OK');
console.log('PERSISTENCE_SHAPE=OK');
console.log('DIAGNOSTICS_LIMIT=OK');
