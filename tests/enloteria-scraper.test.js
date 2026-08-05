'use strict';
const assert = require('assert');
const {
  NUMBER_RE,
  cleanDisplayText,
  parseSpanishDate,
  parseEnLoteriaHtml,
  isInsideExecutionWindow
} = require('../backend/enloteria-scraper');

const html = `<!doctype html><html><body>
<section><article class="card">
  <h5>Gana Más</h5><span>05 ago, 2026</span>
  <div><img alt="Icono de bola del resultado 1"><strong>66</strong></div>
  <div><img alt="Icono de bola del resultado 2"><strong>49</strong></div>
  <div><img alt="Icono de bola del resultado 3"><strong>04</strong></div>
</article></section>
<section><article class="card">
  <h5>Florida Tarde</h5><span>05 ago, 2026</span>
  <div><img alt="Icono de bola del resultado 1"><strong>76</strong></div>
  <div><img alt="Icono de bola del resultado 2"><strong>39</strong></div>
  <div><img alt="Icono de bola del resultado 3"><strong>07</strong></div>
</article></section>
<section><article class="card">
  <h5>Pendiente</h5><span>05 ago, 2026</span><span>Avísame cuando salga</span>
</article></section>
<section><article class="card">
  <h5>Inválida</h5><span>05 ago, 2026</span>
  <div><img alt="Icono de bola del resultado 1"><strong>7</strong></div>
  <div><img alt="Icono de bola del resultado 2"><strong>09</strong></div>
  <div><img alt="Icono de bola del resultado 3"><strong>10</strong></div>
</article></section>
<section><article class="card">
  <h5>Ayer</h5><span>04 ago, 2026</span>
  <div><img alt="Icono de bola del resultado 1"><strong>11</strong></div>
  <div><img alt="Icono de bola del resultado 2"><strong>22</strong></div>
  <div><img alt="Icono de bola del resultado 3"><strong>33</strong></div>
</article></section>
</body></html>`;

assert(NUMBER_RE.test('00'));
assert(NUMBER_RE.test('09'));
assert(!NUMBER_RE.test('9'));
assert(!NUMBER_RE.test('009'));
assert.strictEqual(parseSpanishDate('05 ago, 2026'), '2026-08-05');
assert.strictEqual(parseSpanishDate('Gana Mas05 ago, 2026'), '2026-08-05');
assert.strictEqual(parseSpanishDate('Gana Mas05 ago, 2026664904'), '2026-08-05');
assert.strictEqual(parseSpanishDate('Hoy miércoles 05 de agosto de 2026'), '2026-08-05');
assert.strictEqual(parseSpanishDate('2026-08-05'), '2026-08-05');
assert.strictEqual(parseSpanishDate('05/08/2026'), '2026-08-05');
const parsed = parseEnLoteriaHtml(html, { today: '2026-08-05' });
assert.strictEqual(parsed.rows.length, 2, JSON.stringify(parsed, null, 2));
assert.deepStrictEqual(parsed.rows[0], {
  sorteoNombre: 'Gana Más', fecha: '2026-08-05', primera: '66', segunda: '49', tercera: '04'
});
assert.strictEqual(parsed.rejected.some(row => row.sorteoNombre === 'Inválida' && row.motivo === 'NUMEROS_INVALIDOS'), true);
assert.strictEqual(parsed.rejected.some(row => row.sorteoNombre === 'Ayer' && row.motivo === 'NO_ES_HOY'), true);
assert.strictEqual(isInsideExecutionWindow(new Date('2026-08-05T15:30:00Z')), true); // 11:30 RD
assert.strictEqual(isInsideExecutionWindow(new Date('2026-08-06T02:00:00Z')), true); // 22:00 RD
assert.strictEqual(isInsideExecutionWindow(new Date('2026-08-06T02:05:00Z')), false);
console.log('HF46_ENLOTERIA_SCRAPER_TEST_OK');
console.log(`VALID_ROWS=${parsed.rows.length}`);
console.log(`REJECTED_ROWS=${parsed.rejected.length}`);
console.log('FECHA_CONCATENADA_HTML=OK');
console.log('FECHA_ES_ESPANOL_ISO_NUMERICA=OK');
console.log('VALIDACION_3_NUMEROS_2_DIGITOS=OK');
console.log('NOMBRE_OFICIAL_CON_TILDE_CONSERVADO=OK');
console.log('VENTANA_1130_A_2200_RD=OK');
