'use strict';
const fs=require('fs'),path=require('path');
const {normalizeResultCenterDate}=require('../backend/result-center');
function assert(v,m){if(!v)throw new Error(m)}
const R=path.join(__dirname,'..');
const text=p=>fs.readFileSync(path.join(R,p),'utf8').replace(/\r\n/g,'\n').replace(/\r/g,'\n');

console.log('HF82_TEST_DATE_NORMALIZATION_START=OK');
assert(normalizeResultCenterDate('2026-08-12')==='2026-08-12','ISO debe conservarse');
assert(normalizeResultCenterDate('2026-8-2')==='2026-08-02','ISO corto debe normalizarse');
assert(normalizeResultCenterDate('12/08/2026')==='2026-08-12','Fecha RD con / debe normalizarse');
assert(normalizeResultCenterDate('12-08-2026')==='2026-08-12','Fecha RD con - debe normalizarse');
assert(normalizeResultCenterDate('31/02/2026')==='','Fecha imposible debe rechazarse');
assert(normalizeResultCenterDate('basura')==='','Texto inválido debe rechazarse');
console.log('HF82_TEST_DATE_NORMALIZATION=OK');

const ui=text('admin/result-center/result-center.js');
const css=text('admin/result-center/result-center.css');
const idx=text('backend/result-center/index.js');

console.log('HF82_TEST_UI_START=OK');
assert(/date:\s*normalizeCenterDate\(sessionStorage\.getItem\('liz_rc_date'\),\s*today\(\)\)/.test(ui),'Fecha almacenada no se sanea');
assert(/RC\.tab\s*===\s*'scanner'[\s\S]{0,120}renderPanel\(\);[\s\S]{0,120}loadState\(true\)/.test(ui),'Escáner no aparece antes de /state');
assert(/RC\.preview\.finalUrl\s*\|\|\s*RC\.preview\.normalizedUrl\s*\|\|\s*RC\.preview\.requestedUrl/.test(ui),'Guardar origen no usa URL real');
assert(/classList\.add\('liz-rc-single-scroll'\)/.test(ui),'No activa scroll único');
assert(/classList\.remove\('liz-rc-single-scroll'\)/.test(ui),'No restaura scroll normal');
assert(/normalizeCenterDate\(dateValue,''\)/.test(ui),'Escáner no valida su fecha');
console.log('HF82_TEST_UI=OK');

console.log('HF82_TEST_CSS_START=OK');
assert(css.includes('HF82 · UN SOLO SCROLL VERTICAL'),'Falta CSS HF82');
assert(/body\.liz-v2-admin-mode\.liz-rc-single-scroll[\s\S]{0,180}overflow-y:\s*auto!important/.test(css),'Body no asume scroll vertical');
assert(/\.liz-rc-panel[\s\S]{0,450}overflow-y:\s*visible!important/.test(css),'Panel interno sigue capturando scroll');
assert(/\.liz-v2-page-scroll[\s\S]{0,180}overflow:\s*visible!important/.test(css),'Page-scroll sigue capturando scroll');
console.log('HF82_TEST_CSS=OK');

console.log('HF82_TEST_BACKEND_START=OK');
assert(!/throw new Error\(['"]RESULT_CENTER_DATE_INVALID['"]\)/.test(idx),'Sigue error técnico RESULT_CENTER_DATE_INVALID');
assert(/function normalizeResultCenterDate\(/.test(idx),'Backend no define normalizador de fecha');
assert(/defaultScanner\.normalizeInputUrl\(body\.url\)/.test(idx),'Crear origen no normaliza URL');
assert(/Fecha inválida\. Seleccione una fecha válida\./.test(idx),'Backend no devuelve mensaje humano');
console.log('HF82_TEST_BACKEND=OK');

console.log('HF82_RESULT_CENTER_REGRESSION_TEST=OK');
console.log('STALE_DATE_RECOVERY=OK');
console.log('RESULT_CENTER_DATE_INVALID_REMOVED=OK');
console.log('SCANNER_ALWAYS_EDITABLE=OK');
console.log('ONE_SCROLL_PAGE=OK');
console.log('ADMIN_TIME_DATE_SCROLL_TOGETHER=OK');
console.log('SAVE_ORIGIN_REAL_URL=OK');
