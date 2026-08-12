'use strict';
const fs=require('fs'),path=require('path');
function assert(v,m){if(!v)throw new Error(m)}
const R=path.join(__dirname,'..');
const ext=fs.readFileSync(path.join(R,'backend/result-center/scanner/extractors.js'),'utf8');
const scan=fs.readFileSync(path.join(R,'backend/result-center/scanner/url-scanner.js'),'utf8');
const idx=fs.readFileSync(path.join(R,'backend/result-center/index.js'),'utf8');
const ui=fs.readFileSync(path.join(R,'admin/result-center/result-center.js'),'utf8');
const css=fs.readFileSync(path.join(R,'admin/result-center/result-center.css'),'utf8');

assert(!ext.includes("context.date || ''"),'Extractores siguen inventando context.date');
assert(!idx.includes("date: item.date || date"),'Ingestión sigue usando fallback solicitado');
assert(!idx.includes("date: item.date || scanDate"),'Preview sigue usando fallback solicitado');
assert(idx.includes("item.dateConfirmed !== true"),'Ingestión debe exigir fecha confirmada');
assert(idx.includes("item.date !== date"),'Ingestión debe respetar fecha solicitada');
assert(scan.includes('discoverDateSearchUrls'),'Scanner no busca fecha en fuente');
assert(scan.includes('setRequestedDateOnUrl'),'Scanner no adapta API a fecha');
assert(scan.includes('unconfirmedDateCount'),'Scanner no reporta sin fecha');
assert(scan.includes('otherDateCount'),'Scanner no separa otras fechas');
assert(ui.includes('FECHA NO CONFIRMADA'),'UI no muestra alerta fecha');
assert(ui.includes('Coinciden con la fecha'),'UI no muestra resumen fecha');
assert(ui.includes('normalizeScanUrl'),'UI no normaliza URL fácil');
assert(ui.includes('friendlyScanError'),'UI no simplifica errores');
assert(ui.includes('Buscar resultados'),'Botón del escáner no es claro');
assert(css.includes('.liz-rc-controlbar'),'Falta barra independiente de fecha');
assert(css.includes('.vf189-filter-grid'),'Búsqueda histórica no está organizada');
assert(css.includes('.liz-rc-scan-form'),'Formulario URL no está organizado');
assert(fs.existsSync(path.join(R,'backend/result-center/scanner/date-discovery.js')),'Falta date-discovery');

console.log('HF81_STRUCTURAL_TEST=OK');
console.log('URL_FACIL_UI=OK');
console.log('LAYOUT_RESULTADOS_PRO=OK');
console.log('FECHA_SEPARADA_CABECERA=OK');
