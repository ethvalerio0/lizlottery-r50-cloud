'use strict';

const fs=require('fs');
const path=require('path');
const vm=require('vm');

function assert(value,message){
  if(!value)throw new Error(message);
}

const root=path.join(__dirname,'..');
const server=fs.readFileSync(path.join(root,'backend','server.js'),'utf8')
  .replace(/\r\n/g,'\n').replace(/\r/g,'\n');

console.log('HF83_V3_TEST_STRUCTURE_START=OK');

assert(server.includes('/* LIZLOTTERY_HF83_DURABLE_RETRY_BEGIN */'),'Falta inicio helper HF83');
assert(server.includes('/* LIZLOTTERY_HF83_DURABLE_RETRY_END */'),'Falta fin helper HF83');
const parameterMatch=server.match(/const\s+parameter\s*=\s*`\$\$\{position\}`\s*;/);
if(!parameterMatch){
  const anchor=server.indexOf('const parameter');
  const excerpt=anchor>=0
    ? server.slice(Math.max(0,anchor-120),Math.min(server.length,anchor+320))
    : 'NO_SE_ENCONTRO_CONST_PARAMETER';
  console.error('HF83_ROLE_PARAMETER_EXCERPT='+JSON.stringify(excerpt));
}
assert(Boolean(parameterMatch),'Roles no construyen placeholders PostgreSQL parametrizados');
assert(/\?\s*`\$\{parameter\}::jsonb`/.test(server),'JSONB no usa parámetro PostgreSQL');
assert(/\(dataType==='json'\s*\?\s*`\$\{parameter\}::json`\s*:\s*parameter\)/.test(server),'JSON/normal no usa parámetro PostgreSQL');
assert(!/\?\s*`\$\{position\}::jsonb`/.test(server),'Persisten placeholders enteros antiguos');
assert(server.includes('const result=await h83DurableQueryWithRetry('),'durableDrain no usa retry HF83');
assert(server.includes("{maxAttempts:3,baseDelayMs:250,label:'durable-state-update'}"),'Configuración retry durable inesperada');
assert(server.includes("emitOperationalAlert('critical','DURABLE_POSTGRES_WRITE_FAILED'"),'Se eliminó alerta crítica durable');
assert(server.includes('[R50 H2][DURABLE][HANDOFF_OK]'),'Se perdió handoff seguro entre despliegues');

console.log('HF83_TEST_STRUCTURE=OK');

/* Ejecutar las funciones reales del helper extraídas de server.js. */
const begin=server.indexOf('/* LIZLOTTERY_HF83_DURABLE_RETRY_BEGIN */');
const endMarker='/* LIZLOTTERY_HF83_DURABLE_RETRY_END */';
const end=server.indexOf(endMarker,begin);
assert(begin>=0&&end>begin,'No se pudo extraer helper HF83');
const block=server.slice(begin,end+endMarker.length);

const warnings=[];
const sandbox={
  setTimeout,
  Promise,
  console:{
    warn:(...args)=>warnings.push(args.join(' ')),
    log:()=>{},
    error:()=>{}
  }
};
vm.createContext(sandbox);
vm.runInContext(
  block+"\nthis.__HF83={h83IsTransientPostgresError,h83DurableQueryWithRetry};",
  sandbox
);
const api=sandbox.__HF83;
assert(api&&typeof api.h83DurableQueryWithRetry==='function','Helper retry no evaluable');

(async()=>{
  assert(api.h83IsTransientPostgresError(new Error('Connection terminated unexpectedly'))===true,'Mensaje real de Render no se reconoce como transitorio');
  assert(api.h83IsTransientPostgresError(Object.assign(new Error('reset'),{code:'ECONNRESET'}))===true,'ECONNRESET no reconocido');
  assert(api.h83IsTransientPostgresError(Object.assign(new Error('unique'),{code:'23505'}))===false,'Error SQL permanente marcado transitorio');

  let transientAttempts=0;
  const transientQueryable={
    async query(){
      transientAttempts++;
      if(transientAttempts<3)throw new Error('Connection terminated unexpectedly');
      return {rowCount:1,ok:true};
    }
  };
  const recovered=await api.h83DurableQueryWithRetry(
    transientQueryable,'UPDATE x SET y=1',[],
    {maxAttempts:3,baseDelayMs:0,label:'test-transient'}
  );
  assert(recovered.rowCount===1,'Retry transitorio no recuperó');
  assert(transientAttempts===3,'Retry transitorio no hizo exactamente 3 intentos');

  let permanentAttempts=0;
  const permanentError=Object.assign(new Error('duplicate key'),{code:'23505'});
  const permanentQueryable={
    async query(){
      permanentAttempts++;
      throw permanentError;
    }
  };
  let permanentThrown=null;
  try{
    await api.h83DurableQueryWithRetry(
      permanentQueryable,'INSERT x',[],
      {maxAttempts:3,baseDelayMs:0,label:'test-permanent'}
    );
  }catch(error){
    permanentThrown=error;
  }
  assert(permanentThrown===permanentError,'Error permanente no fue propagado');
  assert(permanentAttempts===1,'Error permanente fue reintentado indebidamente');

  let exhaustedAttempts=0;
  const exhaustedQueryable={
    async query(){
      exhaustedAttempts++;
      throw Object.assign(new Error('connection reset'),{code:'ECONNRESET'});
    }
  };
  let exhaustedThrown=false;
  try{
    await api.h83DurableQueryWithRetry(
      exhaustedQueryable,'UPDATE x',[],
      {maxAttempts:3,baseDelayMs:0,label:'test-exhausted'}
    );
  }catch{
    exhaustedThrown=true;
  }
  assert(exhaustedThrown,'Retry agotado no propaga error');
  assert(exhaustedAttempts===3,'Retry agotado no respeta máximo de intentos');

  console.log('HF83_POSTGRES_RETRY_BEHAVIOR_TEST=OK');
  console.log('RENDER_CONNECTION_TERMINATED_RETRY=OK');
  console.log('NON_TRANSIENT_HARD_FAIL=OK');
  console.log('RETRY_EXHAUSTED_HARD_FAIL=OK');
  console.log('ROLE_BOOLEAN_PARAMETERIZATION=OK');
})().catch(error=>{
  console.error(error);
  process.exit(1);
});
