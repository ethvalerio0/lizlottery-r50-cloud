'use strict';

const fs=require('fs');
const path=require('path');
function assert(v,m){if(!v)throw new Error(m)}
const ROOT=path.join(__dirname,'..');
const css=fs.readFileSync(path.join(ROOT,'admin/result-center/result-center.css'),'utf8');
const ui=fs.readFileSync(path.join(ROOT,'admin/result-center/result-center.js'),'utf8');
const rc=fs.readFileSync(path.join(ROOT,'backend/result-center/index.js'),'utf8');
const store=fs.readFileSync(path.join(ROOT,'backend/result-center/store.js'),'utf8');
const server=fs.readFileSync(path.join(ROOT,'backend/server.js'),'utf8');

assert(css.includes('overflow-y:auto'),'Falta scroll vertical');
assert(css.includes('-webkit-overflow-scrolling:touch'),'Falta momentum touch');
assert(css.includes('touch-action:pan-y'),'Falta gesto pan-y');
assert(css.includes('.liz-rc-scan-preview'),'Falta contenedor scroll del escaneo');
assert(!ui.includes('observer.observe(document.documentElement'),'Observer global sigue activo');
assert(ui.includes("document.getElementById('app')"),'Observer debe limitarse a #app');
assert(ui.includes('requestAnimationFrame'),'Observer debe agrupar renders');
assert(ui.includes("scrollIntoView({block:'nearest'"),'Preview debe quedar visible');
assert(rc.includes('function ensureComparisonCache'),'Falta cache de comparaciones');
assert(rc.includes('recomputeComparisons(rc, date)'),'Sincronización debe recalcular solo fecha');
assert(store.includes("rc.schemaVersion = '1.1'"),'Centro debe migrar esquema');
assert(server.includes('linkedDrawTime'),'Ticket no guarda turno enlazado');
assert(server.includes("const findResult=(lid,expectedTime='')=>"),'Premios no buscan por turno');
assert(server.includes('RESULT_PUBLISHED'),'Debe conservar antifraude');
assert(server.includes("normalizeDrawTime(r.drawTime||r.time||'')===expectedDrawTime"),'Antifraude no distingue turno');
for(const old of ['/api/result-sources','/api/master/result-sources-v2','/api/results/import-sources','/api/results/auto-rd-status','/api/results/import-rd','/api/results/sync-dates']){
  assert(!server.includes(old),'Reapareció ruta vieja '+old);
}
assert(server.includes('/api/results/search'),'Se perdió búsqueda de resultados');

console.log('HF80_STRUCTURAL_TEST=OK');
console.log('SCROLL_TOUCH=OK');
console.log('OBSERVER_LIMITADO_APP=OK');
console.log('CACHE_COMPARACIONES=OK');
console.log('PREMIOS_POR_HORA=OK');
console.log('ANTIFRAUDE_POR_TURNO=OK');
console.log('HF77A_FIREWALL=OK');
