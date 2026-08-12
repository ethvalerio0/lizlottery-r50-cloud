'use strict';

const { normalizeLegacyClock } = require('../backend/result-center');
const engine = require('../backend/result-engine');
const {
  createResultCenterService
} = require('../backend/result-center');

function assert(value, message) {
  if (!value) throw new Error(message);
}

function makeDb(){
  return {
    meta:{dataRevision:1},
    lotteries:[
      {id:1,name:'Real',active:true},
      {id:2,name:'MegaLotto',active:true}
    ],
    results:[],
    resultConflicts:[]
  };
}

(async()=>{
  let writes=0;
  const legacy=[];
  const db=makeDb();

  const hubAdapter={
    async fetchHubResults(date){
      return {
        ok:true, requestedUrl:'https://hub/finales.json', finalUrl:'https://hub/finales.json',
        source:'LIZ Result Hub', mode:'hub-json-final', detectedCount:1, xhrResponses:0, apiUrlsFound:1,
        browserAvailable:false, stages:[{stage:'hub-json-final',found:1,ok:true}],
        results:[{
          draw:'Real',date,time:'1:00 PM',numbers:['15','27','03'],adapter:'hub-json-final',
          confidence:100,metadata:{hubApproved:true,matched:2,sourceCount:2},updatedAt:'2026-08-11T17:00:00Z'
        }]
      };
    }
  };

  const scanner={
    async scanUrl(url,{date}){
      return {
        ok:true,requestedUrl:url,finalUrl:url,source:'raw.test',mode:'json-api',
        detectedCount:1,xhrResponses:0,apiUrlsFound:1,browserAvailable:false,
        stages:[{stage:'json-api',found:1,ok:true}],
        results:[{draw:'Real',date,dateConfirmed:true,dateEvidence:'test-explicit-date',time:'1:00 PM',numbers:['15','27','03'],adapter:'json-api',confidence:95,updatedAt:'2026-08-11T17:01:00Z'}]
      };
    }
  };

  const deps={
    now:()=> '2026-08-11T17:02:00.000Z',
    readDb:()=>db,
    writeDb:()=>{writes++;return{}},
    readBody:async()=>({}),
    send:()=>{},
    upsertOfficialResult:(database,candidate)=>{
      legacy.push(candidate);
      database.results=[candidate];
      return {ok:true,action:'inserted',result:candidate,touched:0};
    }
  };

  const service=createResultCenterService(deps,{hubAdapter,scanner});
  let out=await service.syncDate(db,'2026-08-11','test');
  assert(out.comparisons.length===1,'Hub debe crear comparación');
  assert(out.comparisons[0].state==='approved','Hub final solo debe aprobarse');
  assert(out.finalFeed.count===1,'Feed debe incluir Hub final');
  assert(legacy.length===1,'Debe puentear aprobación a Resultados base');
  assert(legacy[0].numbers[2]==='03','Bridge debe conservar cero');

  const rc=db.resultCenter;
  rc.origins.push({
    id:'src-raw',type:'url',name:'Raw',url:'https://raw.test/',active:true,builtIn:false,
    lastStatus:'never'
  });

  out=await service.syncDate(db,'2026-08-11','test',['src-raw']);
  assert(out.comparisons[0].state==='approved','Hub + raw iguales deben seguir aprobados');

  scanner.scanUrl=async(url,{date})=>({
    ok:true,requestedUrl:url,finalUrl:url,source:'raw.test',mode:'json-api',
    detectedCount:1,xhrResponses:0,apiUrlsFound:1,browserAvailable:false,stages:[],
    results:[{draw:'Real',date,dateConfirmed:true,dateEvidence:'test-explicit-date',time:'1:00 PM',numbers:['15','27','08'],adapter:'json-api',confidence:95,updatedAt:'2026-08-11T17:03:00Z'}]
  });
  out=await service.syncDate(db,'2026-08-11','test',['src-raw']);
  assert(out.comparisons[0].state==='conflict','Corrección divergente debe ser conflicto');
  assert(out.finalFeed.count===0,'Conflicto debe salir inmediatamente del feed público');

  assert(writes>=3,'Sincronizaciones deben persistir');
  assert(normalizeLegacyClock('1:05 PM')==='13:05','Hora 12h debe normalizarse para Resultados base');
assert(normalizeLegacyClock('12:00 AM')==='00:00','Medianoche debe normalizarse');

console.log('HF79_RESULT_CENTER_SERVICE_TEST=OK');
  console.log('TRUSTED_HUB_FINAL=OK');
  console.log('RAW_AND_HUB_COMPARE=OK');
  console.log('CONFLICT_WITHDRAW_PUBLIC_FEED=OK');
  console.log('LEGACY_BRIDGE=OK');
console.log('LEGACY_TIME_NORMALIZED=OK');
  console.log('PERSISTENCE_WRITE=OK');
})().catch(error=>{console.error(error);process.exit(1)});
