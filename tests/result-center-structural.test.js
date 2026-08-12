'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');

function assert(value, message) {
  if (!value) throw new Error(message);
}

function sha(rel) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(path.join(ROOT, rel)))
    .digest('hex')
    .toUpperCase();
}

const server = fs.readFileSync(path.join(ROOT, 'backend/server.js'), 'utf8');
const index = fs.readFileSync(path.join(ROOT, 'admin/index.html'), 'utf8');
const playwright = fs.readFileSync(
  path.join(ROOT, 'backend/result-center/scanner/playwright-adapter.js'),
  'utf8'
);

assert(
  server.includes('LIZLOTTERY_HF79_RESULT_CENTER_SERVICE'),
  'Falta hook servicio HF79'
);
assert(
  server.includes('hf79ResultCenter.handlePublic(req,res,url,db)'),
  'Falta hook público HF79'
);
assert(
  server.includes('hf79ResultCenter.handle(req,res,url,db)'),
  'Falta hook privado HF79'
);

/*
 * HF77A eliminó el módulo viejo de Fuentes. La garantía correcta no es
 * depender de un comentario/marcador textual específico, sino comprobar
 * que las rutas y requires antiguos no reaparezcan.
 */
const forbiddenLegacyMarkers = [
  '/api/result-sources',
  '/api/master/result-sources-v2',
  '/api/results/import-sources',
  '/api/results/auto-rd-status',
  '/api/results/import-rd',
  '/api/results/sync-dates',
  "require('./result-sources-v2')",
  "require('./enloteria-scraper')",
  'result-sources-v2.html'
];

for (const marker of forbiddenLegacyMarkers) {
  assert(
    !server.includes(marker),
    `Reapareció componente viejo eliminado por HF77A: ${marker}`
  );
}

assert(
  server.includes('/api/results/search'),
  'Se perdió búsqueda de Resultados'
);

assert(
  index.includes('/admin/result-center/result-center.css?v=hf79'),
  'Falta CSS Centro de Resultados'
);
assert(
  index.includes('/admin/result-center/result-center.js?v=hf79'),
  'Falta JS Centro de Resultados'
);

assert(
  playwright.includes("require('./url-safety')"),
  'Playwright debe reutilizar guardia SSRF'
);
assert(
  playwright.includes("page.route('**/*'"),
  'Playwright debe validar tráfico del navegador'
);

assert(
  sha('admin/app.js') ===
    '3D9E23A00C8B65119974D789D6DDBBDB718F26012180842B7A234C7ECC2A6AA3',
  'admin/app.js fue modificado'
);
assert(
  sha('package.json') ===
    '6AB9FDE39D70E8B2ECFD844132F44E99C31438395E809DCCF673E6C5F4A71A5E',
  'package.json fue modificado'
);

console.log('HF79_RESULT_CENTER_STRUCTURAL_TEST=OK');
console.log('SERVER_HOOKS=OK');
console.log('ADMIN_INDEX_HOOKS=OK');
console.log('ADMIN_APP_INTACTO=OK');
console.log('PACKAGE_JSON_INTACTO=OK');
console.log('HF77A_LEGACY_ROUTES_ABSENT=OK');
console.log('RESULTS_SEARCH_PRESERVED=OK');
