'use strict';

const {
  DRAW_CATALOG,
  getCatalogEntries,
  getCatalogEntry
} = require('../backend/result-engine/draw-catalog');
const {
  DEFAULT_ALIASES,
  slugifyDrawName,
  buildCatalogAliasMap,
  canonicalizeDrawName,
  resolveDrawName
} = require('../backend/result-engine/canonical-draws');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function mustThrow(fn, contains, message) {
  let error = null;
  try { fn(); } catch (err) { error = err; }
  assert(error, `${message}: no lanzó error`);
  assert(String(error.message).includes(contains), `${message}: ${error.message}`);
}

function run() {
  const entries = getCatalogEntries();
  assert(entries.length === 9, 'HF78B debe iniciar con exactamente 9 sorteos canónicos derivados del contrato');

  for (const entry of entries) {
    assert(entry.id === slugifyDrawName(entry.id), `ID canónico inválido: ${entry.id}`);
    assert(canonicalizeDrawName(entry.id) === entry.id, `ID debe resolverse a sí mismo: ${entry.id}`);
    assert(getCatalogEntry(entry.id)?.id === entry.id, `Debe poder recuperar ${entry.id}`);

    for (const alias of entry.aliases) {
      assert(
        canonicalizeDrawName(alias) === entry.id,
        `Alias '${alias}' debe resolver a '${entry.id}'`
      );
    }
  }

  assert(canonicalizeDrawName('Quiniela Real') === 'real', 'Quiniela Real -> real');
  assert(canonicalizeDrawName('Lotería Real') === 'real', 'Lotería Real -> real');
  assert(canonicalizeDrawName('Florida Day') === 'florida-tarde', 'Florida Day -> florida-tarde');
  assert(canonicalizeDrawName('Florida Día') === 'florida-tarde', 'Florida Día -> florida-tarde');
  assert(canonicalizeDrawName('New York Day') === 'new-york-tarde', 'New York Day -> new-york-tarde');
  assert(canonicalizeDrawName('Súper Palé') === 'super-pale', 'Súper Palé -> super-pale');

  const resolved = resolveDrawName('Florida Día');
  assert(resolved.originalDraw === 'Florida Día', 'Debe conservar el nombre original');
  assert(resolved.canonicalDraw === 'florida-tarde', 'Debe exponer el nombre canónico');
  assert(resolved.known === true, 'Alias conocido debe marcarse conocido');
  assert(resolved.label === 'Florida Tarde', 'Debe devolver etiqueta canónica');

  const unknown = resolveDrawName('Sorteo Especial XYZ');
  assert(unknown.canonicalDraw === 'sorteo-especial-xyz', 'Desconocido conserva slug determinista');
  assert(unknown.known === false, 'Desconocido no debe fingir estar en catálogo');

  assert(
    canonicalizeDrawName('Nombre Personalizado', { 'Nombre Personalizado': 'real' }) === 'real',
    'Debe aceptar alias configurables externos'
  );

  mustThrow(
    () => buildCatalogAliasMap({
      a: { id: 'a', label: 'A', aliases: ['Mismo Alias'] },
      b: { id: 'b', label: 'B', aliases: ['Mismo Alias'] }
    }),
    'DRAW_ALIAS_COLLISION',
    'Dos sorteos no pueden reclamar el mismo alias'
  );

  assert(Object.isFrozen(DRAW_CATALOG), 'Catálogo base debe estar congelado');
  assert(Object.isFrozen(DEFAULT_ALIASES), 'Mapa de alias base debe estar congelado');

  console.log('HF78B_DRAW_CATALOG_TEST=OK');
  console.log('CATALOGO_CANONICO_9=OK');
  console.log('ALIAS_CONTRATO=OK');
  console.log('COLISION_ALIAS_BLOQUEADA=OK');
  console.log('ORIGINAL_Y_CANONICO=OK');
  console.log('DESCONOCIDO_DETERMINISTA=OK');
}

run();
