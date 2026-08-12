'use strict';

const engine = require('../backend/result-engine');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const repo = engine.repository.createEmptyRepositoryState();
const policy = engine.sourcePolicy.createSourcePolicyState();
const stability = engine.stability.createStabilityState(2);

function capture(input) {
  const upsert = engine.repository.upsertResult(repo, input);
  engine.stability.recordCapture(stability, upsert.result, { capturedAt: input.updatedAt });
  return upsert.result;
}

capture({
  sourceId:'source-a', sourceType:'url', draw:'Quiniela Real',
  date:'2026-08-11', time:'1:00 PM', numbers:['15','27','03'],
  source:'a.com', sourceUrl:'https://a.com/', adapter:'html',
  updatedAt:'2026-08-11T17:00:00Z'
});
capture({
  sourceId:'source-b', sourceType:'url', draw:'Lotería Real',
  date:'2026-08-11', time:'1:00 PM', numbers:['15','27','03'],
  source:'b.com', sourceUrl:'https://b.com/', adapter:'json',
  updatedAt:'2026-08-11T17:01:00Z'
});

let comparisons = engine.comparison.compareAll(engine.repository.listResults(repo), { policy, stability });
let real = comparisons.find(x => x.canonicalDraw === 'real');
assert(real.state === 'approved', 'Real debe aprobar por coincidencia');

let feed = engine.publication.buildFinalFeed(comparisons, {
  date:'2026-08-11',
  generatedAt:'2026-08-11T17:02:00Z'
});
assert(feed.count === 1, 'Feed debe publicar Real');
assert(feed.results[0].numbers[0] === '15', 'Números deben seguir como strings');
assert(feed.results[0].state === 'approved', 'Salida pública solo approved');

capture({
  sourceId:'source-b', sourceType:'url', draw:'Real',
  date:'2026-08-11', time:'1:00 PM', numbers:['15','27','08'],
  source:'b.com', sourceUrl:'https://b.com/', adapter:'json',
  updatedAt:'2026-08-11T17:05:00Z'
});

comparisons = engine.comparison.compareAll(engine.repository.listResults(repo), { policy, stability });
real = comparisons.find(x => x.canonicalDraw === 'real');
assert(real.state === 'conflict', 'Corrección divergente debe crear conflicto');
feed = engine.publication.buildFinalFeed(comparisons, { date:'2026-08-11' });
assert(feed.count === 0, 'Conflicto debe retirarse de salida final');

capture({
  sourceId:'source-c', sourceType:'url', draw:'MegaLotto',
  date:'2026-08-11', time:'9:00 PM',
  numbers:['07','30','02','28','17','14','04','09'],
  source:'c.com', sourceUrl:'https://c.com/', adapter:'browser-dom',
  updatedAt:'2026-08-11T21:00:00Z'
});

comparisons = engine.comparison.compareAll(engine.repository.listResults(repo), { policy, stability });
let mega = comparisons.find(x => x.canonicalDraw === 'megalotto');
assert(mega.state === 'single_source_pending', 'Primera captura MegaLotto debe quedar pendiente');

capture({
  sourceId:'source-c', sourceType:'url', draw:'Mega Lotto',
  date:'2026-08-11', time:'9:00 PM',
  numbers:['07','30','02','28','17','14','04','09'],
  source:'c.com', sourceUrl:'https://c.com/', adapter:'browser-dom',
  updatedAt:'2026-08-11T21:01:00Z'
});

comparisons = engine.comparison.compareAll(engine.repository.listResults(repo), { policy, stability });
mega = comparisons.find(x => x.canonicalDraw === 'megalotto');
assert(mega.state === 'single_source_stable', 'Segunda captura idéntica debe estabilizar');

feed = engine.publication.buildFinalFeed(comparisons, { date:'2026-08-11' });
assert(feed.count === 1, 'Solo MegaLotto estable debe quedar publicado');
assert(feed.results[0].numbers.length === 8, 'Longitud variable debe preservarse');

capture({
  sourceId:'source-c', sourceType:'url', draw:'MegaLotto',
  date:'2026-08-11', time:'9:00 PM',
  numbers:['07','30','05','28','17','14','04','09'],
  source:'c.com', sourceUrl:'https://c.com/', adapter:'browser-dom',
  updatedAt:'2026-08-11T21:02:00Z'
});

comparisons = engine.comparison.compareAll(engine.repository.listResults(repo), { policy, stability });
mega = comparisons.find(x => x.canonicalDraw === 'megalotto');
assert(mega.state === 'single_source_pending', 'Corrección debe reiniciar estabilidad a 1/2');
assert(mega.stability.count === 1, 'Corrección debe quedar 1/2');

console.log('HF78_INTEGRATION_TEST=OK');
console.log('NORMALIZADOR=OK');
console.log('REPOSITORY=OK');
console.log('COMPARADOR=OK');
console.log('ESTABILIDAD=OK');
console.log('POLITICAS=OK');
console.log('PUBLICACION=OK');
console.log('CORRECCION_RETIRA_PUBLICACION=OK');
console.log('HF78_MOTOR_BASE_COMPLETO=OK');
