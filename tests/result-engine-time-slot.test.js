'use strict';

const engine = require('../backend/result-engine');

function assert(value, message){ if(!value) throw new Error(message); }

function make(sourceId,time,numbers=['15','27','03'],updatedAt='2026-08-12T17:00:00Z'){
  return engine.normalizer.normalizeResult({
    sourceId, sourceType:'url', draw:'Real', date:'2026-08-12', time,
    numbers, source:sourceId+'.test', sourceUrl:'https://'+sourceId+'.test/',
    adapter:'json', updatedAt
  });
}

assert(engine.normalizer.normalizeTimeKey('1:00 PM')==='13:00','1 PM -> 13:00');
assert(engine.normalizer.normalizeTimeKey('13:00')==='13:00','13:00 estable');
assert(engine.normalizer.normalizeTimeKey('12:00 AM')==='00:00','medianoche');
assert(engine.normalizer.normalizeTimeKey('1 PM')==='13:00','hora sin minutos');

const one=make('a','1:00 PM');
const six=make('a','6:00 PM');
assert(one.id!==six.id,'Misma fuente/fecha/sorteo en horas distintas debe coexistir');
assert(one.id==='a|2026-08-12|13:00|real','ID debe incluir hora');
assert(one.comparisonKey==='2026-08-12|13:00|real','Comparación debe incluir hora');

const repo=engine.repository.createEmptyRepositoryState();
engine.repository.upsertResult(repo,one);
engine.repository.upsertResult(repo,six);
assert(engine.repository.repositorySize(repo)===2,'Repositorio debe conservar dos turnos');

const one24=make('a','13:00',['15','27','08'],'2026-08-12T17:05:00Z');
const corrected=engine.repository.upsertResult(repo,one24);
assert(corrected.action==='corrected','Misma hora en otro formato debe corregir mismo turno');
assert(engine.repository.repositorySize(repo)===2,'Corrección no debe crear tercer turno');

const b1=make('b','13:00',['15','27','08'],'2026-08-12T17:06:00Z');
const b6=make('b','18:00',['44','55','66'],'2026-08-12T22:00:00Z');
engine.repository.upsertResult(repo,b1);
engine.repository.upsertResult(repo,b6);

const comparisons=engine.comparison.compareAll(engine.repository.listResults(repo),{
  policy:engine.sourcePolicy.createSourcePolicyState(),
  stability:engine.stability.createStabilityState(2)
});
assert(comparisons.length===2,'Debe haber dos comparaciones horarias');
const c13=comparisons.find(x=>x.timeKey==='13:00');
const c18=comparisons.find(x=>x.timeKey==='18:00');
assert(c13&&c13.state==='approved','13:00 debe aprobar por dos fuentes');
assert(c18&&c18.state==='conflict','18:00 debe ser conflicto independiente');

const feed=engine.publication.buildFinalFeed(comparisons,{date:'2026-08-12',generatedAt:'2026-08-12T23:00:00Z'});
assert(feed.count===1,'Conflicto de 18:00 no debe retirar aprobación de 13:00');
assert(feed.results[0].id==='2026-08-12|13:00|real','Feed final debe identificar fecha+hora+sorteo');
assert(feed.results[0].timeKey==='13:00','Feed debe exponer timeKey');

console.log('HF80_TIME_SLOT_ENGINE_TEST=OK');
console.log('IDENTIDAD_FECHA_HORA_SORTEO=OK');
console.log('TURNOS_INDEPENDIENTES=OK');
console.log('CORRECCION_MISMA_HORA=OK');
console.log('PUBLICACION_HORARIA=OK');
