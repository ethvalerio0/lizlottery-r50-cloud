const http = require('http');
// LIZLOTTERY_SUBADMIN_TERRITORY_V1
// LIZLOTTERY_SUBADMIN_SECURITY_THEME_V2
// LIZLOTTERY_SOURCES_RESULTS_FIX_V3
// LIZLOTTERY_V5_MANTENIMIENTO_RESULTADOS_DISENOS_V185
// LIZLOTTERY_V5_RESULTADOS_POR_FECHA_SYNC_APK_V189
// LIZLOTTERY_V5_SYNC_APK_ESTABLE_SIN_PARPADEO_V190
// LIZLOTTERY_SECURITY_ROUNDS_1_2_R47_EXACT
// LIZLOTTERY_SECURITY_MODULE_3_R48
// LIZLOTTERY_R50_H1_POSTGRES_CONNECTION
// LIZLOTTERY_R50_H2_POSTGRES_DURABLE_STATE
// LIZLOTTERY_R50_H3_HORARIOS_RESULTADOS_TIEMPO_REAL
// LIZLOTTERY_R50_H4_PERSISTENCIA_DISPOSITIVOS_PIN_SERVIDOR_BLOQUEADO
// LIZLOTTERY_R50_H5_JUGADAS_UNICAS_SUMA_MONTOS_MULTILOTERIA
// LIZLOTTERY_R50_H8_SUBADMIN_ESPACIO_INDEPENDIENTE
// LIZLOTTERY_R50_H9_CONEXION_SILENCIOSA_ANTIFRAUDE
// LIZLOTTERY_R50_H11_REGEX_UUID_IMPRESION_CORREGIDO
// LIZLOTTERY_R50_H12_HORARIOS_SYNC_2S_LOGIN_FLEXIBLE
// LIZLOTTERY_R50_H13_RECONEXION_UI_VISIBLE_ANGUILLA_UNICA
// LIZLOTTERY_R50_H28_TEMPORADAS_SUNMI_TEMAS_LIMPIOS
// LIZLOTTERY_R50_H30_APK_COLORES_ORIGINALES_CONTRASTE_VISUAL
// LIZLOTTERY_R50_H31_UN_DISPOSITIVO_UN_USUARIO_REFRESCO_SUAVE
// LIZLOTTERY_R50_H32_CONEXION_APK_ESTABLE_SIN_PARPADEO
// LIZLOTTERY_R50_H33_SIN_FALSOS_CORTES_NI_PARPADEO
// LIZLOTTERY_R50_H36_LIMPIAR_CONFIRMACION_APK_OFFLINE_RESPONSIVO
// LIZLOTTERY_R50_H37_LOGIN_UNICO_NATIVO_SIN_SEGUNDO_LOGIN
// LIZLOTTERY_R50_H38_LOGIN_UNICO_CALENDARIO_RETROCESO_MONITOREO_ESTABLE
// LIZLOTTERY_R50_H43_MONITOREO_LOCAL_CREATED_BY_ACTIVACIONES_SUBADMIN
// LIZLOTTERY_H43_SP_GEO1_HF1_UUID_V4_TICKET_MONOCHROME
// LIZLOTTERY_H43_SP_GEO1_HF6_IMPRIMIR_MODAL_MANUAL_SESSION_STABLE
// LIZLOTTERY_H43_SP_GEO1_HF7_POS_SILENT_OFFLINE_STABLE
// LIZLOTTERY_H43_SP_GEO1_HF9_EDITABLE_PREVIEW_SINGLE_SCROLL_TOUCH
// LIZLOTTERY_H43_SP_GEO1_HF11_SCROLL_ANDROID7_SUBADMIN_DEVICE_REPAIR_PERMISSION
// LIZLOTTERY_H43_SP_GEO1_HF12_NATIVE_APK_SCROLL_PERSISTENT_LONG_TICKET_PREVIEW
// LIZLOTTERY_H43_SP_GEO1_HF14_LOGIN_FORWARD_RELIABLE_NO_PREMATURE_HIDE
// LIZLOTTERY_H43_SP_GEO1_HF15_TICKET_WORKSPACE_STABLE_NETWORK_NO_FLICKER
// LIZLOTTERY_R50_H39_LOGIN_NATIVO_SESION_DISPOSITIVO_ESTABLE
// LIZLOTTERY_SADMIN_WEB_MOVIL_INDEPENDIENTE_V1
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dns = require('dns').promises;
const net = require('net');
const { WebSocketServer } = require('ws');
const { spawnSync } = require('child_process');
const { Pool } = require('pg');
const { AsyncLocalStorage } = require('async_hooks');
const { initializePostgres, closePostgres, postgresStatus } = require('./postgres');

const PORT = process.env.PORT || 3000;
const BUILD_VERSION = '1.0.234';
const BUILD_ID = 'LIZLOTTERY-R50-H43-SP-GEO1-HF15-TICKET-WORKSPACE-SINGLE-SCROLL-NETWORK-STABLE-NO-FLICKER';
const ROOT = path.join(__dirname, '..');
const DEFAULT_DB_FILE = path.join(ROOT, 'database', 'db.json');
const DB_FILE = process.env.VF_DB_FILE ? path.resolve(String(process.env.VF_DB_FILE)) : DEFAULT_DB_FILE;
const requestPersistenceContext = new AsyncLocalStorage();
const DATA_DIR = path.dirname(DB_FILE);
function envBool(name, fallback=false){
  const raw=process.env[name];
  if(raw===undefined||raw===null||raw==='') return fallback;
  return ['1','true','yes','si','on'].includes(String(raw).trim().toLowerCase());
}
function envMs(name, fallback){
  const n=Number(process.env[name]);
  return Number.isFinite(n)&&n>0 ? Math.trunc(n) : fallback;
}
function envBytes(name,fallback,min=1024,max=50*1024*1024){
  const n=Number(process.env[name]);
  return Number.isFinite(n)?Math.max(min,Math.min(max,Math.trunc(n))):fallback;
}
const RUNTIME_ENV = String(process.env.VF_ENV||process.env.NODE_ENV||'development').trim().toLowerCase();
const HOST = String(process.env.HOST||'0.0.0.0');
const TRUST_PROXY = envBool('VF_TRUST_PROXY',false);
const FORCE_HTTPS = envBool('VF_FORCE_HTTPS',false);
const REQUIRE_TLS = envBool('VF_REQUIRE_TLS',false);
const PUBLIC_URL = String(process.env.VF_PUBLIC_URL||'').trim().replace(/\/$/,'');
const HTTPS_KEY_FILE = String(process.env.VF_HTTPS_KEY||'').trim();
const HTTPS_CERT_FILE = String(process.env.VF_HTTPS_CERT||'').trim();
const ALLOWED_ORIGINS = new Set(String(process.env.VF_ALLOWED_ORIGINS||'').split(',').map(x=>x.trim().replace(/\/$/,'')).filter(Boolean));
const WEB_SESSION_TTL_MS = envMs('VF_WEB_SESSION_TTL_MS',1000*60*60*2);
const APK_SESSION_TTL_MS = envMs('VF_APK_SESSION_TTL_MS',1000*60*60*12);
const WEB_SESSION_IDLE_MS = envMs('VF_WEB_SESSION_IDLE_MS',1000*60*30);
const APK_SESSION_IDLE_MS = envMs('VF_APK_SESSION_IDLE_MS',1000*60*60*2);
const SESSION_TOUCH_INTERVAL_MS = envMs('VF_SESSION_TOUCH_INTERVAL_MS',1000*60);
const USER_CREATE_INTENT_TTL_MS = 60 * 1000;
const userCreateIntents = new Map();
const loginAttempts = new Map();
const LOGIN_WINDOW_MS = envMs('VF_LOGIN_WINDOW_MS',1000*60*15);
const LOGIN_MAX_FAILURES = Math.max(3,Number(process.env.VF_LOGIN_MAX_FAILURES||5));
const ALLOW_LEGACY_UNKNOWN_ENROLLMENT = envBool('VF_ALLOW_LEGACY_UNKNOWN_ENROLLMENT',false);
const REQUEST_BODY_MAX_BYTES = envBytes('VF_REQUEST_BODY_MAX_BYTES',1024*1024,16*1024,10*1024*1024);
const RESULT_SOURCE_MAX_BYTES = envBytes('VF_RESULT_SOURCE_MAX_BYTES',2*1024*1024,64*1024,10*1024*1024);
const RESULT_SOURCE_MAX_REDIRECTS = Math.max(0,Math.min(5,Number(process.env.VF_RESULT_SOURCE_MAX_REDIRECTS||3)));
const RESULT_SOURCE_PRIVATE_HOST_ALLOWLIST = new Set(String(process.env.VF_RESULT_SOURCE_PRIVATE_HOSTS||'').split(',').map(x=>x.trim().toLowerCase().replace(/^\[|\]$/g,'').replace(/\.$/,'')).filter(Boolean));
const BOOTSTRAP_ADMIN_PASSWORD = String(process.env.VF_BOOTSTRAP_ADMIN_PASSWORD||'').trim() || ('Adm-'+crypto.randomBytes(12).toString('hex')+'A9');
const MUTATION_LOCK_ENABLED = envBool('VF_MUTATION_LOCK_ENABLED',true);
const MUTATION_WARN_WAIT_MS = envMs('VF_MUTATION_WARN_WAIT_MS',1500);
const STORAGE_MODE = String(process.env.VF_STORAGE||'json').trim().toLowerCase();
const DURABLE_DATABASE_URL = String(process.env.DATABASE_URL||'').trim();
const DURABLE_POSTGRES_ENABLED = envBool('VF_POSTGRES_ENABLED',false) && !!DURABLE_DATABASE_URL;
const DURABLE_POSTGRES_REQUIRED = envBool('VF_DURABLE_REQUIRED',RUNTIME_ENV==='production'&&DURABLE_POSTGRES_ENABLED);
const DURABLE_POSTGRES_POOL_MAX = Math.max(1,Math.min(5,Number(process.env.VF_DURABLE_PG_POOL_MAX||process.env.VF_PG_POOL_MAX||2)));
const DURABLE_FLUSH_TIMEOUT_MS = envMs('VF_DURABLE_FLUSH_TIMEOUT_MS',10000);
const DURABLE_BACKUP_INTERVAL_MS = envMs('VF_DURABLE_BACKUP_INTERVAL_MS',1000*60*60*6);
const OBSERVABILITY_WINDOW_MS = envMs('VF_OBSERVABILITY_WINDOW_MS',1000*60*5);
const OBS_LATENCY_WARN_MS = envMs('VF_OBS_LATENCY_WARN_MS',1500);
const OBS_ERROR_RATE_WARN_PCT = Math.max(1,Number(process.env.VF_OBS_ERROR_RATE_WARN_PCT||5));
const OBS_MUTATION_QUEUE_WARN = Math.max(1,Number(process.env.VF_OBS_MUTATION_QUEUE_WARN||8));
const OBS_MEMORY_WARN_MB = Math.max(64,Number(process.env.VF_OBS_MEMORY_WARN_MB||512));
const OBS_REQUEST_RING_SIZE = Math.max(100,Number(process.env.VF_OBS_REQUEST_RING_SIZE||1000));
const OBS_ALERT_RING_SIZE = Math.max(50,Number(process.env.VF_OBS_ALERT_RING_SIZE||300));
const OBS_ALERT_DEDUPE_MS = envMs('VF_OBS_ALERT_DEDUPE_MS',60000);
const observabilityStartedAt = Date.now();
const recentRequestSamples = [];
const operationalAlerts = [];
let observabilityRequestTotal = 0;
let observabilityInFlight = 0;
let observabilityMaxInFlight = 0;
let observabilityRequestErrors = 0;
let observability4xx = 0;
let observability5xx = 0;
let observabilityLatencyTotalMs = 0;
let observabilityLatencyMaxMs = 0;
function boundedPush(list,item,limit){list.push(item);if(list.length>limit)list.splice(0,list.length-limit)}
function safeOperationalMeta(meta={}){
  const out={};
  for(const [k,v] of Object.entries(meta||{})){
    if(/token|password|secret|authorization|cookie/i.test(k)) continue;
    if(v===null||['string','number','boolean'].includes(typeof v)) out[k]=typeof v==='string'?v.slice(0,300):v;
  }
  return out;
}
function emitOperationalAlert(level,code,message,meta={}){
  const t=Date.now();
  const prev=[...operationalAlerts].reverse().find(a=>a.code===code&&!a.acknowledgedAt&&t-new Date(a.lastSeenAt||a.createdAt||0).getTime()<=OBS_ALERT_DEDUPE_MS);
  if(prev){prev.count=Number(prev.count||1)+1;prev.lastSeenAt=now();prev.meta={...prev.meta,...safeOperationalMeta(meta)};return prev}
  const alert={id:crypto.randomBytes(8).toString('hex'),level:String(level||'warning'),code:String(code||'OPERATIONAL_ALERT'),message:String(message||'Alerta operativa'),meta:safeOperationalMeta(meta),count:1,createdAt:now(),lastSeenAt:now(),acknowledgedAt:null,acknowledgedBy:null};
  boundedPush(operationalAlerts,alert,OBS_ALERT_RING_SIZE);
  const log=`[V179][ALERT][${alert.level.toUpperCase()}] ${alert.code} · ${alert.message}`;
  if(alert.level==='critical'||alert.level==='error') console.error(log); else console.warn(log);
  return alert;
}
function percentile(values,p){
  if(!values.length) return 0;
  const sorted=[...values].sort((a,b)=>a-b);
  return sorted[Math.min(sorted.length-1,Math.max(0,Math.ceil((p/100)*sorted.length)-1))]||0;
}
function requestPathname(raw){try{return new URL(String(raw||'/'),'http://localhost').pathname}catch{return '/'}}
function recordObservedRequest(req,res,requestId,startedAt,aborted=false){
  const durationMs=Math.max(0,Date.now()-startedAt);
  const status=aborted&&!res.writableEnded?499:Number(res.statusCode||0);
  observabilityRequestTotal++;
  observabilityLatencyTotalMs+=durationMs;
  observabilityLatencyMaxMs=Math.max(observabilityLatencyMaxMs,durationMs);
  if(status>=400&&status<500) observability4xx++;
  if(status>=500){observability5xx++;observabilityRequestErrors++}
  const sample={at:now(),ts:Date.now(),requestId,method:String(req.method||'GET').toUpperCase(),path:requestPathname(req.url),status,durationMs,aborted:!!aborted};
  boundedPush(recentRequestSamples,sample,OBS_REQUEST_RING_SIZE);
  const observabilityControlPath=/^\/api\/(observability|diagnostics)(?:\/|$)/.test(sample.path)||sample.path==='/api/production/health'||sample.path==='/api/production/checklist'||sample.path==='/api/release/acceptance'||sample.path==='/api/print/diagnostics';
  if(!observabilityControlPath&&durationMs>=OBS_LATENCY_WARN_MS) emitOperationalAlert('warning','REQUEST_SLOW','Solicitud lenta detectada',{method:sample.method,path:sample.path,durationMs,status,requestId});
  if(status>=500) emitOperationalAlert('error','HTTP_5XX','Respuesta 5xx detectada',{method:sample.method,path:sample.path,status,requestId});
}
function observeRequestLifecycle(req,res,requestId){
  const startedAt=Date.now();
  observabilityInFlight++;
  observabilityMaxInFlight=Math.max(observabilityMaxInFlight,observabilityInFlight);
  let done=false;
  const finish=(aborted=false)=>{if(done)return;done=true;observabilityInFlight=Math.max(0,observabilityInFlight-1);recordObservedRequest(req,res,requestId,startedAt,aborted)};
  res.once('finish',()=>finish(false));
  res.once('close',()=>{if(!res.writableEnded)finish(true)});
}
function observabilitySnapshot(){
  const cutoff=Date.now()-OBSERVABILITY_WINDOW_MS;
  const windowSamples=recentRequestSamples.filter(x=>Number(x.ts||0)>=cutoff);
  const latencies=windowSamples.map(x=>Number(x.durationMs||0));
  const errors=windowSamples.filter(x=>Number(x.status||0)>=500).length;
  const routeMap=new Map();
  for(const s of windowSamples){const key=`${s.method} ${s.path}`;const r=routeMap.get(key)||{route:key,count:0,errors:0,totalMs:0,maxMs:0};r.count++;r.totalMs+=s.durationMs;r.maxMs=Math.max(r.maxMs,s.durationMs);if(s.status>=500)r.errors++;routeMap.set(key,r)}
  const routes=[...routeMap.values()].map(r=>({...r,avgMs:r.count?Math.round(r.totalMs/r.count):0})).sort((a,b)=>b.count-a.count).slice(0,20);
  const memory=process.memoryUsage();
  return {
    startedAt:new Date(observabilityStartedAt).toISOString(),uptimeSeconds:Math.round(process.uptime()),
    totals:{requests:observabilityRequestTotal,inFlight:observabilityInFlight,maxInFlight:observabilityMaxInFlight,errors:observabilityRequestErrors,status4xx:observability4xx,status5xx:observability5xx,avgLatencyMs:observabilityRequestTotal?Math.round(observabilityLatencyTotalMs/observabilityRequestTotal):0,maxLatencyMs:observabilityLatencyMaxMs},
    window:{minutes:Math.round(OBSERVABILITY_WINDOW_MS/60000),requests:windowSamples.length,errors,errorRatePct:windowSamples.length?Number(((errors/windowSamples.length)*100).toFixed(2)):0,p50Ms:percentile(latencies,50),p95Ms:percentile(latencies,95),p99Ms:percentile(latencies,99),maxMs:latencies.length?Math.max(...latencies):0},
    memory:{rssMb:Number((memory.rss/1024/1024).toFixed(1)),heapUsedMb:Number((memory.heapUsed/1024/1024).toFixed(1)),heapTotalMb:Number((memory.heapTotal/1024/1024).toFixed(1))},
    routes,recent:windowSamples.slice(-25).reverse(),alertCounts:{total:operationalAlerts.length,active:operationalAlerts.filter(a=>!a.acknowledgedAt).length,critical:operationalAlerts.filter(a=>!a.acknowledgedAt&&['critical','error'].includes(a.level)).length}
  };
}
function evaluateRuntimeAlerts(){
  const m=observabilitySnapshot();
  if(m.window.requests>=5&&m.window.errorRatePct>=OBS_ERROR_RATE_WARN_PCT) emitOperationalAlert('error','ERROR_RATE_HIGH','Tasa de errores elevada',{errorRatePct:m.window.errorRatePct,requests:m.window.requests,errors:m.window.errors});
  if(m.memory.rssMb>=OBS_MEMORY_WARN_MB) emitOperationalAlert('warning','MEMORY_RSS_HIGH','Uso de memoria RSS elevado',{rssMb:m.memory.rssMb,thresholdMb:OBS_MEMORY_WARN_MB});
  if(mutationQueueDepth>=OBS_MUTATION_QUEUE_WARN) emitOperationalAlert('warning','MUTATION_QUEUE_HIGH','Cola de mutaciones elevada',{queueDepth:mutationQueueDepth,threshold:OBS_MUTATION_QUEUE_WARN});
}
let mutationTail = Promise.resolve();
let mutationQueueDepth = 0;
let mutationActive = 0;
let mutationSequence = 0;
let mutationCompleted = 0;
let mutationFailures = 0;
let mutationMaxQueueDepth = 0;
let mutationLastWaitMs = 0;
let mutationMaxWaitMs = 0;
let mutationLastCompletedAt = null;
function mutationRuntimeState(){
  return {enabled:MUTATION_LOCK_ENABLED,queueDepth:mutationQueueDepth,active:mutationActive,sequence:mutationSequence,completed:mutationCompleted,failures:mutationFailures,maxQueueDepth:mutationMaxQueueDepth,lastWaitMs:mutationLastWaitMs,maxWaitMs:mutationMaxWaitMs,lastCompletedAt:mutationLastCompletedAt};
}
function enqueueSerializedMutation(task,meta={}){
  if(!MUTATION_LOCK_ENABLED) return Promise.resolve().then(task);
  const seq=++mutationSequence;
  const enqueuedAt=Date.now();
  mutationQueueDepth++;
  mutationMaxQueueDepth=Math.max(mutationMaxQueueDepth,mutationQueueDepth);
  const run=mutationTail.then(async()=>{
    mutationQueueDepth=Math.max(0,mutationQueueDepth-1);
    mutationActive++;
    const waitMs=Date.now()-enqueuedAt;
    mutationLastWaitMs=waitMs; mutationMaxWaitMs=Math.max(mutationMaxWaitMs,waitMs);
    if(waitMs>=MUTATION_WARN_WAIT_MS){
      console.warn(`[V175][MUTATION-WAIT] ${waitMs}ms · #${seq} · ${meta.method||''} ${meta.path||''}`);
      emitOperationalAlert('warning','MUTATION_WAIT_HIGH','Mutación esperó demasiado en cola',{waitMs,sequence:seq,method:meta.method||'',path:requestPathname(meta.path||'')});
    }
    try{
      const out=await task({seq,waitMs});
      if(durableReady&&durablePendingJson!==null) await flushDurableState();
      mutationCompleted++; mutationLastCompletedAt=now();
      return out;
    }catch(e){
      mutationFailures++;
      emitOperationalAlert('error','MUTATION_FAILURE','Mutación crítica falló',{sequence:seq,method:meta.method||'',path:requestPathname(meta.path||''),message:String(e?.message||e).slice(0,200)});
      throw e;
    }finally{ mutationActive=Math.max(0,mutationActive-1); }
  });
  mutationTail=run.catch(()=>{});
  return run;
}
function requestNeedsMutationLock(req){
  if(!MUTATION_LOCK_ENABLED) return false;
  const method=String(req.method||'GET').toUpperCase();
  let pathname='/'; try{pathname=new URL(req.url,'http://localhost').pathname}catch{}
  if(!pathname.startsWith('/api/')) return false;
  if(['POST','PATCH','PUT','DELETE'].includes(method)) return true;
  if(method!=='GET') return false;
  if(['/api/tickets','/api/sync/pull','/api/backups/export'].includes(pathname)) return true;
  if(/^\/api\/tickets\/[^/]+\/prize-preview$/.test(pathname)) return true;
  return false;
}

function loginRateKey(req,username){return `${requestIp(req)}|${String(username||'').trim().toLowerCase()}`}
function loginRateState(req,username){
  const key=loginRateKey(req,username), t=Date.now();
  const rec=loginAttempts.get(key);
  if(!rec||t-Number(rec.startedAt||0)>LOGIN_WINDOW_MS){loginAttempts.delete(key);return {key,blocked:false,remaining:LOGIN_MAX_FAILURES,retryAfterSeconds:0};}
  const blocked=Number(rec.failures||0)>=LOGIN_MAX_FAILURES;
  return {key,blocked,remaining:Math.max(0,LOGIN_MAX_FAILURES-Number(rec.failures||0)),retryAfterSeconds:blocked?Math.max(1,Math.ceil((LOGIN_WINDOW_MS-(t-rec.startedAt))/1000)):0};
}
function noteLoginFailure(req,username){
  const state=loginRateState(req,username), t=Date.now();
  const rec=loginAttempts.get(state.key)||{startedAt:t,failures:0};
  rec.failures=Number(rec.failures||0)+1; loginAttempts.set(state.key,rec);
  return loginRateState(req,username);
}
function clearLoginFailures(req,username){loginAttempts.delete(loginRateKey(req,username));}



function requestIp(req){
  if(TRUST_PROXY){
    const forwarded=String(req.headers['x-forwarded-for']||'').split(',')[0].trim();
    if(forwarded) return forwarded;
  }
  return String(req.socket?.remoteAddress||'');
}
function requestProto(req){
  if(req.socket?.encrypted) return 'https';
  if(TRUST_PROXY){
    const forwarded=String(req.headers['x-forwarded-proto']||'').split(',')[0].trim().toLowerCase();
    if(forwarded==='https'||forwarded==='http') return forwarded;
  }
  return 'http';
}
function isSecureRequest(req){ return requestProto(req)==='https'; }
function sameOriginRequest(req,origin){
  if(!origin) return true;
  try{
    const o=new URL(origin);
    return String(o.host).toLowerCase()===String(req.headers.host||'').toLowerCase();
  }catch{return false}
}
function originAllowed(req,origin){
  if(!origin) return true; // APK, curl y clientes nativos no envían Origin.
  const clean=String(origin).replace(/\/$/,'');
  return sameOriginRequest(req,clean) || ALLOWED_ORIGINS.has(clean) || (!!PUBLIC_URL && clean===PUBLIC_URL);
}
function securityHeaders(req,res){
  const origin=String(req.headers.origin||'').trim();
  if(origin && originAllowed(req,origin)){
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Vary','Origin');
  }
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization, X-Device-Code, X-Hardware-Id, X-Apk-Version, X-Client-Time, X-Auto-Time, X-Client-Time-Zone, X-Client-Utc-Offset');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','SAMEORIGIN');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Cross-Origin-Opener-Policy','same-origin');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive, nosnippet, noimageindex');
  res.setHeader('Permissions-Policy','camera=(self), geolocation=(self), microphone=()');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' ws: wss: http: https:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'");
  if(isSecureRequest(req)) res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains');
}
function publicRequestUrl(req){
  if(PUBLIC_URL) return PUBLIC_URL + String(req.url||'/');
  const host=String(req.headers.host||`localhost:${PORT}`);
  return `https://${host}${String(req.url||'/')}`;
}
function sessionTokenHash(token){ return crypto.createHash('sha256').update(String(token||''),'utf8').digest('hex'); }
function sessionMatchesToken(session,token){
  const raw=String(token||''); if(!raw||!session) return false;
  if(session.tokenHash) return timingSafeStringEqual(String(session.tokenHash),sessionTokenHash(raw));
  return timingSafeStringEqual(String(session.token||''),raw); // compatibilidad V171 y anteriores
}
function sessionPolicyFor(clientType){
  const apk=['apk','android','sunmi','pos'].includes(String(clientType||'').toLowerCase());
  return {absoluteMs:apk?APK_SESSION_TTL_MS:WEB_SESSION_TTL_MS,idleMs:apk?APK_SESSION_IDLE_MS:WEB_SESSION_IDLE_MS};
}
function sessionIsAlive(session,at=Date.now()){
  if(!session) return false;
  const absolute=new Date(session.expiresAt||0).getTime();
  const idle=new Date(session.idleExpiresAt||session.expiresAt||0).getTime();
  return Number.isFinite(absolute)&&absolute>at&&Number.isFinite(idle)&&idle>at;
}
function migrateStoredSessions(db){
  let changed=false; db.sessions ||= [];
  db.sessions=db.sessions.filter(s=>{
    if(s.token && !s.tokenHash){s.tokenHash=sessionTokenHash(s.token); delete s.token; changed=true;}
    if(!s.lastSeenAt){s.lastSeenAt=s.createdAt||now();changed=true;}
    const policy=sessionPolicyFor(s.clientType);
    if(!s.idleExpiresAt){s.idleExpiresAt=new Date(Math.min(new Date(s.expiresAt||Date.now()+policy.absoluteMs).getTime(),Date.now()+policy.idleMs)).toISOString();changed=true;}
    return sessionIsAlive(s);
  });
  return changed;
}
function touchSession(db,session){
  const policy=sessionPolicyFor(session.clientType);
  const nowMs=Date.now();
  const last=new Date(session.lastSeenAt||0).getTime();
  session.lastSeenAt=new Date(nowMs).toISOString();
  const absolute=new Date(session.expiresAt||0).getTime();
  session.idleExpiresAt=new Date(Math.min(absolute,nowMs+policy.idleMs)).toISOString();
  if(!Number.isFinite(last)||nowMs-last>=SESSION_TOUCH_INTERVAL_MS){
    writeDb(db,{bumpRevision:false});
  }
}
function sessionPublicInfo(session){
  if(!session) return null;
  const {token,tokenHash,...safe}=session;
  return safe;
}
function latestBackupState(){
  const backupDir=path.join(ROOT,'backups');
  if(!fs.existsSync(backupDir)) return {count:0,latest:null,ageHours:null};
  const files=fs.readdirSync(backupDir).filter(f=>f.endsWith('.json')).map(name=>{const p=path.join(backupDir,name);const st=fs.statSync(p);return {name,mtimeMs:st.mtimeMs,size:st.size}}).sort((a,b)=>b.mtimeMs-a.mtimeMs);
  if(!files.length) return {count:0,latest:null,ageHours:null};
  return {count:files.length,latest:files[0].name,ageHours:Number(((Date.now()-files[0].mtimeMs)/3600000).toFixed(2))};
}
function databaseDiagnosticState(db){
  let readable=true,parseable=true,sizeBytes=0,error='';
  try{sizeBytes=fs.statSync(DB_FILE).size;JSON.parse(fs.readFileSync(DB_FILE,'utf8'))}catch(e){readable=fs.existsSync(DB_FILE);parseable=false;error=String(e?.message||e)}
  const rawSessions=(db.sessions||[]).filter(s=>!!s.token).length;
  const hashedSessions=(db.sessions||[]).filter(s=>!!s.tokenHash&&!s.token).length;
  const duplicatePaymentTickets=[];
  const payMap=new Map();
  for(const p of (db.payments||[])){const key=String(p.ticketId??p.ticketCode??'');if(!key)continue;payMap.set(key,(payMap.get(key)||0)+1)}
  for(const [ticketKey,count] of payMap) if(count>1) duplicatePaymentTickets.push({ticketKey,count});
  const ticketIds=new Set((db.tickets||[]).map(t=>String(t.id)));
  const ticketCodes=new Set((db.tickets||[]).map(t=>String(t.code)));
  const orphanPayments=(db.payments||[]).filter(p=>{
    if(p.ticketId!==undefined&&p.ticketId!==null&&ticketIds.has(String(p.ticketId))) return false;
    if(p.ticketCode&&ticketCodes.has(String(p.ticketCode))) return false;
    return true;
  }).length;
  return {exists:fs.existsSync(DB_FILE),readable,parseable,error,sizeBytes,rawSessions,hashedSessions,duplicatePaymentTickets,orphanPayments};
}
function productionChecklistSnapshot(db,req){
  const dbs=databaseDiagnosticState(db), backups=latestBackupState(), runtime=runtimeInfo(req);
  const testsFile=path.join(ROOT,'tests','integration-v179.js');
  const checks=[
    {id:'db-parseable',label:'Base de datos legible y JSON válido',ok:dbs.exists&&dbs.parseable,critical:true},
    {id:'atomic-write',label:'Escritura atómica de base activada',ok:runtime.storage?.databaseFileMode==='atomic-temp-rename',critical:true},
    {id:'mutation-lock',label:'Concurrencia de mutaciones protegida',ok:runtime.concurrency?.enabled===true,critical:true},
    {id:'session-hash',label:'Sesiones persistidas sin Bearer crudo',ok:dbs.rawSessions===0,critical:true,detail:`hash=${dbs.hashedSessions} crudas=${dbs.rawSessions}`},
    {id:'cors',label:'CORS sin wildcard',ok:runtime.corsMode!=='wildcard',critical:true},
    {id:'tls-production',label:'HTTPS efectivo o entorno no productivo',ok:RUNTIME_ENV!=='production'||runtime.secure===true||TRUST_PROXY===true,critical:RUNTIME_ENV==='production'},
    {id:'public-url',label:'URL pública configurada para producción',ok:RUNTIME_ENV!=='production'||!!PUBLIC_URL,critical:false},
    {id:'backup',label:'Existe backup operativo reciente',ok:backups.count>0&&backups.ageHours!==null&&backups.ageHours<=48,critical:false,detail:backups.count?`${backups.ageHours} h`:'sin backups'},
    {id:'result-conflicts',label:'Sin conflictos pendientes de resultados',ok:(db.resultConflicts||[]).length===0,critical:false,detail:String((db.resultConflicts||[]).length)},
    {id:'payments',label:'Sin pagos huérfanos o duplicados detectados',ok:dbs.orphanPayments===0&&dbs.duplicatePaymentTickets.length===0,critical:true,detail:`huérfanos=${dbs.orphanPayments} duplicados=${dbs.duplicatePaymentTickets.length}`},
    {id:'automated-tests',label:'Suite automatizada V179 incluida',ok:fs.existsSync(testsFile),critical:false},
    {id:'print-contract',label:'Contrato térmico de impresión válido',ok:printDiagnosticSnapshot(db).checks.thermalContract,critical:true},
    {id:'print-timezone',label:'Hora de ticket usa zona operativa',ok:printDiagnosticSnapshot(db).checks.timezone,critical:true},
    {id:'apk-source',label:'Fuente Android incluida',ok:fs.existsSync(path.join(ROOT,'APK-WebView-v129-LimpiaEstable','app','src','main','AndroidManifest.xml')),critical:false}
  ];
  const criticalFailed=checks.filter(c=>c.critical&&!c.ok).length;
  const passed=checks.filter(c=>c.ok).length;
  const score=Math.round((passed/checks.length)*100);
  return {version:BUILD_VERSION,buildId:BUILD_ID,score,status:criticalFailed?'critical':(score<90?'warning':'ready'),passed,total:checks.length,criticalFailed,checks,generatedAt:now()};
}
function diagnosticSnapshot(db,req){
  const database=databaseDiagnosticState(db), backups=latestBackupState(), metrics=observabilitySnapshot(), checklist=productionChecklistSnapshot(db,req);
  evaluateRuntimeAlerts();
  const activeAlerts=operationalAlerts.filter(a=>!a.acknowledgedAt).slice(-50).reverse();
  const warnings=[];
  if(database.rawSessions) warnings.push(`${database.rawSessions} sesiones contienen token crudo`);
  if(database.orphanPayments) warnings.push(`${database.orphanPayments} pagos huérfanos`);
  if(database.duplicatePaymentTickets.length) warnings.push(`${database.duplicatePaymentTickets.length} tickets con pagos duplicados`);
  if((db.resultConflicts||[]).length) warnings.push(`${(db.resultConflicts||[]).length} conflictos de resultados pendientes`);
  if(backups.count===0) warnings.push('No existen backups operativos');
  else if(backups.ageHours>48) warnings.push(`Último backup antiguo: ${backups.ageHours} h`);
  if(metrics.window.errorRatePct>=OBS_ERROR_RATE_WARN_PCT&&metrics.window.requests>=5) warnings.push(`Tasa de errores ${metrics.window.errorRatePct}%`);
  const status=checklist.criticalFailed||activeAlerts.some(a=>['critical','error'].includes(a.level))?'critical':(warnings.length||activeAlerts.length?'warning':'healthy');
  return {status,buildVersion:BUILD_VERSION,buildId:BUILD_ID,database,backups,metrics,concurrency:mutationRuntimeState(),sessions:{total:(db.sessions||[]).length,active:(db.sessions||[]).filter(s=>sessionIsAlive(s)).length},data:{users:(db.users||[]).length,tickets:(db.tickets||[]).length,results:(db.results||[]).length,payments:(db.payments||[]).length,devices:(db.devices||[]).length,resultConflicts:(db.resultConflicts||[]).length},warnings,activeAlerts,checklist,generatedAt:now()};
}
function apkArtifactSnapshotV179(){
  const script=path.join(ROOT,'scripts','apk-artifact-validator-v179.js');
  let report=null; let validatorExitCode=null; let validatorError='';
  if(fs.existsSync(script)){
    try{
      const run=spawnSync(process.execPath,[script,'--json-stdout'],{cwd:ROOT,encoding:'utf8',timeout:20000,env:{...process.env,VF_APK_VALIDATOR_NO_WRITE:'1'}});
      validatorExitCode=run.status;
      if(run.stdout){ try{report=JSON.parse(String(run.stdout).trim())}catch{} }
      if(!report&&run.stderr) validatorError=String(run.stderr).trim().slice(0,500);
    }catch(e){ validatorError=String(e?.message||e).slice(0,500); }
  }
  if(!report){
    try{ report=JSON.parse(fs.readFileSync(path.join(ROOT,'APK_ARTIFACT_V179.json'),'utf8')); }catch{}
  }
  report=report&&typeof report==='object'?report:{};
  const rel=String(report.apk?.path||'').replace(/\\/g,'/').replace(/^\.\//,'');
  const abs=rel?path.resolve(ROOT,rel):'';
  const inside=!!abs&&(abs===ROOT||abs.startsWith(ROOT+path.sep));
  const exists=inside&&fs.existsSync(abs)&&fs.statSync(abs).isFile();
  let actualSha256='';
  if(exists){ try{actualSha256=crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex').toUpperCase()}catch{} }
  const expectedSha256=String(report.apk?.sha256||'').toUpperCase();
  const hashMatches=!!actualSha256&&!!expectedSha256&&actualSha256===expectedSha256;
  const sourceAligned=report.version==='1.0.179'&&Number(report.versionCode)===179&&report.buildId==='V179-DESPLIEGUE-INMUTABLE-ROLLBACK';
  const releaseArtifact=String(report.variant||'').toLowerCase()==='release';
  const structureValid=report.structureValid===true;
  const apkSchemeVerified=report.apkSchemeVerified===true;
  const packageVerified=report.packageVerified===true;
  const signatureVerified=apkSchemeVerified;
  const verified=exists&&hashMatches&&sourceAligned&&releaseArtifact&&structureValid&&apkSchemeVerified&&packageVerified&&String(report.verifier||'')==='apksigner';
  return {
    status:verified?'verified':(exists?'unverified':'missing'), verified, exists, path:rel,
    sha256:actualSha256, expectedSha256, hashMatches, sourceAligned, releaseArtifact, structureValid,
    signatureVerified, apkSchemeVerified, packageVerified, packageName:String(report.packageName||''),
    artifactVersionCode:Number(report.artifactVersionCode||0), artifactVersionName:String(report.artifactVersionName||''),
    verifier:String(report.verifier||''), validatorExitCode, validatorError,
    generatedAt:report.generatedAt||null
  };
}
function sourceIntegritySnapshotV179(){
  const relFiles=[
    'backend/server.js','admin/app.js','package.json','package-lock.json','VERSION.txt',
    'shared/multi-date-picker.js','shared/ticket-font-sizes.js',
    'APK-WebView-v129-LimpiaEstable/app/build.gradle',
    'APK-WebView-v129-LimpiaEstable/app/src/main/AndroidManifest.xml',
    'APK-WebView-v129-LimpiaEstable/app/src/main/java/com/valeriofix/loteria/MainActivity.java',
    'APK-WebView-v129-LimpiaEstable/app/src/main/assets/vf_boot.html',
    'scripts/android-doctor-v179.js','scripts/apk-artifact-validator-v179.js','scripts/release-manifest-v179.js',
    'scripts/deployment-fingerprint-v179.js','scripts/deployment-drift-v179.js','scripts/go-live-preflight-v179.js','tests/integration-v179.js'
  ];
  const files=relFiles.map(rel=>{
    const abs=path.join(ROOT,rel); let exists=false,sha256='',size=0;
    try{exists=fs.existsSync(abs)&&fs.statSync(abs).isFile();if(exists){const b=fs.readFileSync(abs);size=b.length;sha256=crypto.createHash('sha256').update(b).digest('hex').toUpperCase()}}catch{}
    return {path:rel,exists,sha256,size};
  }).sort((a,b)=>a.path.localeCompare(b.path));
  const digest=crypto.createHash('sha256').update(JSON.stringify(files.map(x=>({path:x.path,exists:x.exists,sha256:x.sha256})))).digest('hex').toUpperCase();
  return {version:BUILD_VERSION,buildId:BUILD_ID,digest,files,allPresent:files.every(x=>x.exists),generatedAt:now()};
}
function deploymentStatusSnapshotV179(db){
  const source=sourceIntegritySnapshotV179();
  const approvals=(db.goLiveApprovals||[]).slice().sort((a,b)=>new Date(b.approvedAt||0)-new Date(a.approvedAt||0));
  const latestApproval=approvals.find(a=>!a.revokedAt)||null;
  const expectedDigest=String(latestApproval?.sourceDigest||'');
  const expectedFiles=Array.isArray(latestApproval?.sourceFiles)?latestApproval.sourceFiles:[];
  const expectedMap=new Map(expectedFiles.map(x=>[String(x.path||''),x]));
  const changedFiles=expectedFiles.length?source.files.filter(x=>{const e=expectedMap.get(x.path);return !e||String(e.sha256||'')!==String(x.sha256||'')||!!e.exists!==!!x.exists}).map(x=>({path:x.path,currentSha256:x.sha256,expectedSha256:String(expectedMap.get(x.path)?.sha256||''),exists:x.exists})):[];
  const driftKnown=!!expectedDigest;
  const drift=driftKnown&&expectedDigest!==source.digest;
  const rollbackRequests=(db.deploymentRollbackRequests||[]).slice().sort((a,b)=>new Date(b.requestedAt||0)-new Date(a.requestedAt||0));
  return {
    version:BUILD_VERSION,buildId:BUILD_ID,status:!latestApproval?'no-approval':(!driftKnown?'baseline-missing':(drift?'drift':'aligned')),
    source,currentDigest:source.digest,expectedDigest,driftKnown,drift,changedFiles,
    latestApproval:latestApproval?{id:latestApproval.id,version:latestApproval.version,buildId:latestApproval.buildId,digest:latestApproval.digest,sourceDigest:latestApproval.sourceDigest||'',approvedAt:latestApproval.approvedAt,approvedBy:latestApproval.approvedBy,revokedAt:latestApproval.revokedAt||null}:null,
    rollbackRequests:rollbackRequests.slice(0,20),generatedAt:now()
  };
}
function goLiveDigestV179(snapshot){
  const payload={
    version:snapshot.version, buildId:snapshot.buildId,
    checks:(snapshot.checks||[]).map(c=>({id:c.id,ok:!!c.ok,detail:String(c.detail||'')})).sort((a,b)=>a.id.localeCompare(b.id)),
    release:{status:snapshot.release?.status||'',score:Number(snapshot.release?.score||0),criticalFailed:Number(snapshot.release?.criticalFailed||0)},
    runtime:{publicUrl:snapshot.runtime?.publicUrl||'',secure:!!snapshot.runtime?.secure,transport:snapshot.runtime?.transport||''},
    physical:(snapshot.physical?.devices||[]).map(x=>({deviceCode:String(x.deviceCode||''),approved:!!x.approved,acceptanceId:x.acceptanceId||null,approvedAt:x.approvedAt||null})).sort((a,b)=>a.deviceCode.localeCompare(b.deviceCode)),
    apkArtifact:{path:snapshot.apkArtifact?.path||'',sha256:snapshot.apkArtifact?.sha256||'',verified:!!snapshot.apkArtifact?.verified,verifier:snapshot.apkArtifact?.verifier||''},
    sourceIntegrity:{digest:snapshot.sourceIntegrity?.digest||'',allPresent:!!snapshot.sourceIntegrity?.allPresent}
  };
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

function releaseAcceptanceSnapshot(db,req){
  const checklist=productionChecklistSnapshot(db,req);
  const apkArtifact=apkArtifactSnapshotV179();
  const sourceIntegrity=sourceIntegritySnapshotV179();
  const print=printDiagnosticSnapshot(db);
  const pkgPath=path.join(ROOT,'package.json');
  const versionPath=path.join(ROOT,'VERSION.txt');
  let packageVersion=''; try{packageVersion=JSON.parse(fs.readFileSync(pkgPath,'utf8')).version||''}catch{}
  let versionFile=''; try{versionFile=fs.readFileSync(versionPath,'utf8').trim()}catch{}
  const apkDir=path.join(ROOT,'APK-WebView-v129-LimpiaEstable');
  const androidGradlePath=path.join(apkDir,'app','build.gradle');
  const androidManifestPath=path.join(apkDir,'app','src','main','AndroidManifest.xml');
  const androidBootPath=path.join(apkDir,'app','src','main','assets','vf_boot.html');
  const androidMainPath=path.join(apkDir,'app','src','main','java','com','valeriofix','loteria','MainActivity.java');
  let androidGradle='',androidManifest='',androidBoot='',androidMain='';
  try{androidGradle=fs.readFileSync(androidGradlePath,'utf8')}catch{}
  try{androidManifest=fs.readFileSync(androidManifestPath,'utf8')}catch{}
  try{androidBoot=fs.readFileSync(androidBootPath,'utf8')}catch{}
  try{androidMain=fs.readFileSync(androidMainPath,'utf8')}catch{}
  const androidVersionCode=Number((androidGradle.match(/versionCode\s+(\d+)/)||[])[1]||0);
  const androidVersionName=String((androidGradle.match(/versionName\s+['\"]([^'\"]+)['\"]/)||[])[1]||'');
  const androidSource={
    versionCode:androidVersionCode,versionName:androidVersionName,
    outputAligned:androidGradle.includes('ValerioFix-Loteria-v179-'),
    bootAligned:androidBoot.includes('APK V179'),
    buildAligned:androidMain.includes('V179-DESPLIEGUE-INMUTABLE-ROLLBACK'),
    stableDeviceKeyAlias:androidMain.includes('vf_device_signing_v171'),
    releaseCleartextDisabled:androidManifest.includes('${usesCleartextTraffic}')&&/release\s*\{[\s\S]*?usesCleartextTraffic[^\n]*false/.test(androidGradle),
    sourcePresent:!!(androidGradle&&androidManifest&&androidMain)
  };
  const compiledApks=[];
  function collectApks(dir,depth=0){if(depth>7||!fs.existsSync(dir))return;for(const name of fs.readdirSync(dir)){const p=path.join(dir,name);let st;try{st=fs.statSync(p)}catch{continue}if(st.isDirectory())collectApks(p,depth+1);else if(name.toLowerCase().endsWith('.apk'))compiledApks.push(path.relative(ROOT,p))}}
  collectApks(apkDir);
  const compiledV179Apks=compiledApks.filter(x=>/v179/i.test(x));
  const releaseManifestPath=path.join(ROOT,'RELEASE_MANIFEST_V179.json');
  const checks=[
    {id:'build-version',label:'Versión backend válida y declarada',ok:/^\d+\.\d+\.\d+$/.test(BUILD_VERSION),critical:true,detail:BUILD_VERSION},
    {id:'package-version',label:'package.json alineado con el backend',ok:packageVersion===BUILD_VERSION,critical:true,detail:packageVersion},
    {id:'version-file',label:'VERSION.txt de la base histórica preservado',ok:!versionFile||versionFile===BUILD_VERSION||versionFile==='1.0.179',critical:false,detail:versionFile||'no incluido'},
    {id:'android-source-version',label:'Fuente Android alineada 179 / 1.0.179',ok:androidSource.versionCode===179&&androidSource.versionName==='1.0.179',critical:true,detail:`code=${androidSource.versionCode} name=${androidSource.versionName}`},
    {id:'android-output-version',label:'Nombre de salida APK alineado con V179',ok:androidSource.outputAligned,critical:true},
    {id:'android-build-id',label:'APK carga build V179',ok:androidSource.buildAligned&&androidSource.bootAligned,critical:true},
    {id:'android-key-continuity',label:'Identidad criptográfica de instalación preservada',ok:androidSource.stableDeviceKeyAlias,critical:true,detail:'alias estable vf_device_signing_v171'},
    {id:'android-release-cleartext',label:'Release Android exige transporte cifrado',ok:androidSource.releaseCleartextDisabled,critical:true},
    {id:'production-checklist',label:'Checklist de producción sin fallos críticos',ok:checklist.criticalFailed===0,critical:true,detail:`score=${checklist.score}`},
    {id:'print-contract',label:'Contrato térmico/QR válido',ok:print.checks.thermalContract,critical:true},
    {id:'print-timezone',label:'Hora impresa usa zona operativa',ok:print.checks.timezone,critical:true,detail:print.thermal.localDate},
    {id:'default-printer',label:'Impresora activa disponible',ok:print.checks.defaultPrinter,critical:false},
    {id:'android-print-bridge',label:'Puente de impresión Android validable',ok:print.checks.androidBridge,critical:true,detail:`bridge=${print.android.bridgeVersion}`},
    {id:'acceptance-suite',label:'Suite automatizada V179 incluida',ok:fs.existsSync(path.join(ROOT,'tests','integration-v179.js')),critical:true},
    {id:'release-manifest',label:'Manifiesto criptográfico V179 generado',ok:fs.existsSync(releaseManifestPath),critical:false},
    {id:'physical-acceptance-record',label:'Existe al menos una aceptación física aprobada',ok:(db.hardwareAcceptanceRuns||[]).some(r=>r.status==='APPROVED'&&r.passed===true),critical:false,detail:String((db.hardwareAcceptanceRuns||[]).filter(r=>r.status==='APPROVED'&&r.passed===true).length)},
    {id:'apk-binary',label:'APK V179 compilada incluida para prueba física',ok:compiledV179Apks.length>0,critical:false,detail:compiledV179Apks.length?compiledV179Apks.join(', '):'No incluida; requiere Android SDK y validación física'},
    {id:'apk-artifact-verification',label:'APK release con apksigner, metadatos y hash verificados',ok:apkArtifact.verified,critical:false,detail:apkArtifact.verified?`${apkArtifact.verifier} · ${apkArtifact.sha256.slice(0,12)}`:`${apkArtifact.status} · package=${apkArtifact.packageVerified?'ok':'pendiente'}`},
    {id:'source-integrity',label:'Archivos críticos V179 presentes y huellados',ok:sourceIntegrity.allPresent,critical:true,detail:sourceIntegrity.digest.slice(0,16)}
  ];
  const criticalFailed=checks.filter(c=>c.critical&&!c.ok).length;
  const passed=checks.filter(c=>c.ok).length;
  const score=Math.round((passed/checks.length)*100);
  return {version:BUILD_VERSION,buildId:BUILD_ID,status:criticalFailed?'blocked':(score<90?'candidate-warning':'candidate-ready'),score,passed,total:checks.length,criticalFailed,checks,print,androidSource,compiledApks,compiledV179Apks,releaseManifestPresent:fs.existsSync(releaseManifestPath),apkArtifact,sourceIntegrity,limitations:{physicalSunmiTest:(db.hardwareAcceptanceRuns||[]).some(r=>r.status==='APPROVED'&&r.passed===true)?'approved':'pending',internetDeployment:PUBLIC_URL?'configured-not-certified':'not-configured'},generatedAt:now()};
}
function normalizeHardwareAcceptanceReport(input={}){
  const s=(v,n=180)=>String(v??'').trim().slice(0,n);
  return {
    reportVersion:s(input.reportVersion,20),
    apkVersion:normalizeApkVersion(input.apkVersion||''),
    versionCode:Number(input.versionCode||0),
    buildId:s(input.buildId,100),
    manufacturer:s(input.manufacturer,80),
    model:s(input.model,120),
    device:s(input.device,120),
    sdkInt:Number(input.sdkInt||0),
    isSunmi:input.isSunmi===true,
    printerStatus:s(input.printerStatus,120),
    canNativePrint:input.canNativePrint===true,
    printBridgeVersion:Number(input.printBridgeVersion||0),
    printMode:s(input.printMode,40),
    networkConnected:input.networkConnected===true,
    serverUrl:s(input.serverUrl,300),
    secureTransport:input.secureTransport===true,
    deviceCode:s(input.deviceCode,120),
    capturedAtEpochMs:Number(input.capturedAtEpochMs||0)
  };
}
function hardwareAcceptanceChecks(report,body={},device=null){
  const confirmations=body.confirmations&&typeof body.confirmations==='object'?body.confirmations:{};
  const checks=[
    {id:'native-sunmi',label:'Equipo físico Sunmi detectado',ok:report.isSunmi===true,critical:true},
    {id:'apk-version',label:'APK física alineada con V179',ok:report.apkVersion==='1.0.179'&&Number(report.versionCode)===179,critical:true,detail:`${report.apkVersion} / ${report.versionCode}`},
    {id:'build-id',label:'Build Android V179 correcto',ok:report.buildId==='V179-DESPLIEGUE-INMUTABLE-ROLLBACK',critical:true},
    {id:'bridge',label:'Puente nativo de impresión V179',ok:Number(report.printBridgeVersion)>=6,critical:true,detail:String(report.printBridgeVersion||0)},
    {id:'device-code',label:'Código de equipo coincide con sesión',ok:!!device&&(!report.deviceCode||String(report.deviceCode)===String(device.code)),critical:true,detail:report.deviceCode||''},
    {id:'auto-print',label:'Impresión de prueba ejecutada por bridge',ok:body.autoPrintOk===true,critical:true},
    {id:'printed',label:'Ticket salió físicamente',ok:confirmations.printed===true,critical:true},
    {id:'qr-scan',label:'QR físico fue escaneado',ok:confirmations.qrScanned===true,critical:true},
    {id:'text-readable',label:'Texto físico legible',ok:confirmations.textReadable===true,critical:true},
    {id:'paper-feed',label:'Papel avanzó correctamente',ok:confirmations.paperFeed===true,critical:true},
    {id:'network',label:'Equipo reporta conectividad',ok:report.networkConnected===true,critical:false},
    {id:'printer-state',label:'Estado de impresora reportado',ok:!!report.printerStatus&&!/^error/i.test(report.printerStatus),critical:false,detail:report.printerStatus}
  ];
  const criticalFailed=checks.filter(c=>c.critical&&!c.ok).length;
  const passed=checks.filter(c=>c.ok).length;
  return {checks,criticalFailed,passed,total:checks.length,score:Math.round((passed/checks.length)*100),passedPhysical:criticalFailed===0};
}
function hardwareAcceptanceList(db,auth){
  const rows=[...(db.hardwareAcceptanceRuns||[])];
  if(!auth||isSuperAdmin(auth)) return rows;
  return rows.filter(r=>branchInScope(auth,db,r.branchId));
}
function latestApprovedAcceptanceForDevice(db,device){
  return (db.hardwareAcceptanceRuns||[])
    .filter(r=>String(r.deviceCode||'')===String(device?.code||'')&&r.status==='APPROVED'&&r.passed===true)
    .sort((a,b)=>new Date(b.approvedAt||b.submittedAt||0)-new Date(a.approvedAt||a.submittedAt||0))[0]||null;
}
function goLiveReadinessSnapshot(db,req){
  const release=releaseAcceptanceSnapshot(db,req);
  const runtime=runtimeInfo(req);
  const backups=latestBackupState();
  const apkArtifact=apkArtifactSnapshotV179();
  const sourceIntegrity=sourceIntegritySnapshotV179();
  const physicalDevices=(db.devices||[]).filter(d=>d.authorized===true&&d.blocked!==true&&d.linked!==false&&String(d.type||'').toUpperCase()!=='POS'&&!String(d.apkVersion||'').startsWith('WEB-'));
  const deviceAcceptance=physicalDevices.map(device=>{
    const approved=latestApprovedAcceptanceForDevice(db,device);
    return {deviceId:device.id,deviceCode:device.code,branchId:device.branchId,model:device.model||device.name||'',apkVersion:device.apkVersion||'',approved:!!approved,acceptanceId:approved?.id||null,approvedAt:approved?.approvedAt||null};
  });
  const publicHttps=PUBLIC_URL.toLowerCase().startsWith('https://');
  const checks=[
    {id:'release-critical',label:'Release V179 sin fallos críticos',ok:release.criticalFailed===0,critical:true,detail:`score=${release.score}`},
    {id:'apk-artifact-verified',label:'APK V179 release con apksigner + paquete + hash verificados',ok:apkArtifact.verified,critical:true,detail:apkArtifact.verified?`${apkArtifact.verifier} · ${apkArtifact.sha256.slice(0,12)}`:`${apkArtifact.status} · package=${apkArtifact.packageVerified?'ok':'pendiente'}`},
    {id:'source-integrity',label:'Código activo V179 íntegro y legible',ok:sourceIntegrity.allPresent,critical:true,detail:sourceIntegrity.digest.slice(0,16)},
    {id:'public-https-url',label:'URL pública HTTPS configurada',ok:publicHttps,critical:true,detail:PUBLIC_URL||'no configurada'},
    {id:'secure-runtime',label:'Solicitud actual llega por HTTPS',ok:runtime.secure===true,critical:true,detail:runtime.transport},
    {id:'physical-devices',label:'Hay equipos físicos autorizados',ok:physicalDevices.length>0,critical:true,detail:String(physicalDevices.length)},
    {id:'physical-acceptance',label:'Todos los equipos físicos tienen aceptación aprobada',ok:physicalDevices.length>0&&deviceAcceptance.every(x=>x.approved),critical:true,detail:`${deviceAcceptance.filter(x=>x.approved).length}/${physicalDevices.length}`},
    {id:'recent-backup',label:'Backup operativo reciente',ok:backups.count>0&&backups.ageHours!==null&&backups.ageHours<=48,critical:false,detail:backups.count?`${backups.ageHours} h`:'sin backups'},
    {id:'result-conflicts',label:'Sin conflictos de resultados',ok:(db.resultConflicts||[]).length===0,critical:true,detail:String((db.resultConflicts||[]).length)},
    {id:'critical-alerts',label:'Sin alertas críticas activas',ok:!operationalAlerts.some(a=>!a.acknowledgedAt&&['critical','error'].includes(a.level)),critical:false}
  ];
  const criticalFailed=checks.filter(c=>c.critical&&!c.ok).length;
  const passed=checks.filter(c=>c.ok).length;
  const score=Math.round((passed/checks.length)*100);
  const base={version:BUILD_VERSION,buildId:BUILD_ID,score,passed,total:checks.length,criticalFailed,checks,release:{status:release.status,score:release.score,criticalFailed:release.criticalFailed},runtime:{publicUrl:PUBLIC_URL,secure:runtime.secure,transport:runtime.transport},physical:{devices:deviceAcceptance,total:physicalDevices.length,approved:deviceAcceptance.filter(x=>x.approved).length},apkArtifact,sourceIntegrity,generatedAt:now()};
  const currentDigest=goLiveDigestV179(base);
  const latestApproval=(db.goLiveApprovals||[]).filter(a=>!a.revokedAt).slice().sort((a,b)=>new Date(b.approvedAt||0)-new Date(a.approvedAt||0))[0]||null;
  const approvalValid=!!latestApproval&&criticalFailed===0&&latestApproval.version===BUILD_VERSION&&latestApproval.buildId===BUILD_ID&&String(latestApproval.digest||'')===currentDigest;
  const staleApproval=!!latestApproval&&!approvalValid;
  const status=approvalValid?'live-approved':(criticalFailed===0?'ready-for-master-approval':'blocked');
  return {...base,status,currentDigest,latestApproval,approvalValid,staleApproval};
}

function runtimeInfo(req){
  const directTls=!!(HTTPS_KEY_FILE&&HTTPS_CERT_FILE);
  return {
    buildVersion:BUILD_VERSION, buildId:BUILD_ID, environment:RUNTIME_ENV,
    publicUrl:PUBLIC_URL||'', protocol:requestProto(req), secure:isSecureRequest(req),
    transport:directTls?'direct-https':(TRUST_PROXY?'reverse-proxy-ready':'http'),
    forceHttps:FORCE_HTTPS, trustProxy:TRUST_PROXY,
    corsMode:ALLOWED_ORIGINS.size?'allowlist':'same-origin', allowedOriginsCount:ALLOWED_ORIGINS.size,
    sessionPolicy:{webTtlMinutes:Math.round(WEB_SESSION_TTL_MS/60000),webIdleMinutes:Math.round(WEB_SESSION_IDLE_MS/60000),apkTtlMinutes:Math.round(APK_SESSION_TTL_MS/60000),apkIdleMinutes:Math.round(APK_SESSION_IDLE_MS/60000),storedTokenFormat:'sha256'},
    concurrency:mutationRuntimeState(), storage:{primary:durableReady?'postgres':'json',databaseFileMode:'atomic-temp-rename-cache',externalDbFile:DB_FILE!==DEFAULT_DB_FILE,postgres:postgresStatus(),durable:durableStateStatus()},
    observability:{enabled:true,windowMinutes:Math.round(OBSERVABILITY_WINDOW_MS/60000),latencyWarnMs:OBS_LATENCY_WARN_MS,errorRateWarnPct:OBS_ERROR_RATE_WARN_PCT,mutationQueueWarn:OBS_MUTATION_QUEUE_WARN,memoryWarnMb:OBS_MEMORY_WARN_MB,metrics:observabilitySnapshot()},
    websocketPath:'/ws', serverTime:now()
  };
}

function now(){ return new Date().toISOString(); }
const DEFAULT_SYSTEM_TIME_ZONE = 'America/Santo_Domingo';
const DEFAULT_SYSTEM_UTC_OFFSET_MINUTES = -240; // UTC-04:00
function canonicalTimeZone(value){
  const tz=String(value||'').trim(); if(!tz) return '';
  try{return new Intl.DateTimeFormat('en-US',{timeZone:tz}).resolvedOptions().timeZone||tz}catch{return ''}
}
function systemTimeZone(db){
  return canonicalTimeZone(db?.settings?.systemTimeZone||DEFAULT_SYSTEM_TIME_ZONE)||DEFAULT_SYSTEM_TIME_ZONE;
}
function systemUtcOffsetMinutes(db){
  const n=Number(db?.settings?.systemUtcOffsetMinutes);
  return Number.isFinite(n)?Math.trunc(n):DEFAULT_SYSTEM_UTC_OFFSET_MINUTES;
}
function utcOffsetLabel(minutes){
  const n=Number(minutes); const sign=n<0?'-':'+'; const a=Math.abs(n);
  return `UTC${sign}${String(Math.floor(a/60)).padStart(2,'0')}:${String(a%60).padStart(2,'0')}`;
}
function timeZoneOffsetMinutes(timeZone,at=Date.now()){
  try{
    const d=new Date(at);
    const parts=new Intl.DateTimeFormat('en-US',{timeZone,hour12:false,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(d);
    const m={}; for(const p of parts){if(p.type!=='literal')m[p.type]=p.value}
    const utc=Date.UTC(Number(m.year),Number(m.month)-1,Number(m.day),Number(m.hour),Number(m.minute),Number(m.second));
    return Math.round((utc-d.getTime())/60000);
  }catch{return null}
}
function requestTimeSyncState(db,req,body={}){
  const expectedUtcOffsetMinutes=systemUtcOffsetMinutes(db);
  const expectedTimeZone=utcOffsetLabel(expectedUtcOffsetMinutes);
  const serverTime=now();
  // V141: la fecha/hora del APK es 100% autoritativa del servidor.
  // El reloj, nombre de zona, offset y opciones automáticas del dispositivo se ignoran para operar.
  return {
    requireTimeSync:db?.settings?.requireTimeSync!==false,
    requireMatchingTimeZone:false,
    timeZoneValidationMode:'SERVER_ONLY',
    clockSource:'SERVER',
    deviceClockIgnored:true,
    expectedTimeZone,
    expectedUtcOffsetMinutes,
    clientTimeZone:null,
    clientUtcOffsetMinutes:null,
    offsetOk:true,
    timeZoneOk:true,
    clockOk:true,
    skewSeconds:null,
    maxClockSkewSeconds:null,
    autoTimeOk:true,
    serverTime,
    serverTimeEpochMs:Date.now()
  };
}
function isApkAuthRequest(auth,req,body={}){
  const ct=String(auth?.session?.clientType||body.clientType||body.origin||'').toLowerCase();
  return ['apk','android','sunmi','pos'].includes(ct) || !!String(req.headers['x-device-code']||body.deviceCode||'').trim();
}
function timeSyncBlockReason(db,req,body={},forceApk=false,auth=null){
  // V141: si la solicitud llegó al servidor, la fuente horaria oficial está disponible.
  // No se bloquea por reloj/zona del dispositivo porque esos datos ya no son fuente de tiempo.
  return null;
}
function timeSyncPayload(db,req,body={}){return requestTimeSyncState(db,req,body)}
function uid(){ return Date.now() + Math.floor(Math.random()*999); }
function cleanupUserCreateIntents(){
  const t=Date.now();
  for(const [token,intent] of userCreateIntents.entries()){
    if(!intent || Number(intent.expiresAt||0)<=t) userCreateIntents.delete(token);
  }
}
function issueUserCreateIntent(auth,req){
  cleanupUserCreateIntents();
  const token=crypto.randomBytes(24).toString('hex');
  userCreateIntents.set(token,{
    userId:Number(auth?.user?.id||0),
    sessionKey:String(auth?.session?.id||auth?.session?.tokenHash||''),
    ip:requestIp(req),
    expiresAt:Date.now()+USER_CREATE_INTENT_TTL_MS
  });
  return token;
}
function consumeUserCreateIntent(auth,req,token){
  cleanupUserCreateIntents();
  const key=String(token||'').trim();
  if(!key) return {ok:false,code:'USER_CREATE_INTENT_REQUIRED',message:'La creación de usuarios requiere confirmación manual desde el panel administrador'};
  const intent=userCreateIntents.get(key);
  if(!intent) return {ok:false,code:'USER_CREATE_INTENT_INVALID',message:'La autorización manual para crear el usuario no existe o ya fue utilizada'};
  userCreateIntents.delete(key); // un solo uso, incluso ante error posterior
  if(Number(intent.expiresAt||0)<=Date.now()) return {ok:false,code:'USER_CREATE_INTENT_EXPIRED',message:'La autorización manual para crear el usuario venció. Pulse Crear usuario nuevamente'};
  if(Number(intent.userId)!==Number(auth?.user?.id)) return {ok:false,code:'USER_CREATE_INTENT_OWNER',message:'La autorización de creación pertenece a otro administrador'};
  if(String(intent.sessionKey)!==String(auth?.session?.id||auth?.session?.tokenHash||'')) return {ok:false,code:'USER_CREATE_INTENT_SESSION',message:'La autorización de creación no pertenece a esta sesión'};
  if(intent.ip && String(intent.ip)!==requestIp(req)) return {ok:false,code:'USER_CREATE_INTENT_IP',message:'La autorización de creación no corresponde a este equipo'};
  return {ok:true};
}
function defaultLottery(id,name,closeTime){return { id, name, group:'Dominicanas', active:true, openTime:'08:00', closeTime, allowedTypes:['directo','pale','superpale','tripleta'], maxByNumber:0, createdAt:now() }}
// V188: catálogo completo de sorteos de Anguilla publicado por EnLoteria.
const ANGUILLA_LOTTERIES_V188=[
  {name:'Anguilla 8AM',closeTime:'08:00',shortCode:'ANG08'},
  {name:'Anguilla 9AM',closeTime:'09:00',shortCode:'ANG09'},
  {name:'Anguilla 10AM',closeTime:'10:00',shortCode:'ANG10'},
  {name:'Anguilla 11AM',closeTime:'11:00',shortCode:'ANG11'},
  {name:'Anguilla 12PM',closeTime:'12:00',shortCode:'ANG12'},
  {name:'Anguilla 1PM',closeTime:'13:00',shortCode:'ANG13'},
  {name:'Anguilla 2PM',closeTime:'14:00',shortCode:'ANG14'},
  {name:'Anguilla 3PM',closeTime:'15:00',shortCode:'ANG15'},
  {name:'Anguilla 4PM',closeTime:'16:00',shortCode:'ANG16'},
  {name:'Anguilla 5PM',closeTime:'17:00',shortCode:'ANG17'},
  {name:'Anguilla 6PM',closeTime:'18:00',shortCode:'ANG18'},
  {name:'Anguilla 7PM',closeTime:'19:00',shortCode:'ANG19'},
  {name:'Anguilla 8PM',closeTime:'20:00',shortCode:'ANG20'},
  {name:'Anguilla 9PM',closeTime:'21:00',shortCode:'ANG21'},
  {name:'Anguilla 10PM',closeTime:'22:00',shortCode:'ANG22'}
];
function ensureAnguillaLotteriesV188(db,{force=false}={}){
  db.settings ||= {}; db.lotteries ||= [];
  if(!force&&Number(db.settings.anguillaCatalogVersion||0)>=188)return {created:0,updated:0,total:ANGUILLA_LOTTERIES_V188.length,skipped:true};
  let nextId=Math.max(0,...db.lotteries.map(l=>Number(l.id)||0))+1,created=0,updated=0;
  const fold=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  for(const def of ANGUILLA_LOTTERIES_V188){
    let lot=db.lotteries.find(l=>fold(l.name)===fold(def.name));
    if(!lot){
      lot={id:nextId++,name:def.name,group:'Anguilla',active:true,openTime:'00:00',closeTime:def.closeTime,shortCode:def.shortCode,shortCodes:{directo:def.shortCode,pale:def.shortCode,tripleta:def.shortCode,pega4:def.shortCode},allowedTypes:['directo','pale','superpale','tripleta'],maxByNumber:0,createdAt:now(),catalogSource:'enloteria.com',catalogVersion:188};
      db.lotteries.push(lot);created++;
    }else{
      lot.group='Anguilla';lot.active=true;lot.openTime='00:00';lot.closeTime=def.closeTime;lot.shortCode ||= def.shortCode;lot.shortCodes ||= {directo:lot.shortCode,pale:lot.shortCode,tripleta:lot.shortCode,pega4:lot.shortCode};lot.allowedTypes ||= ['directo','pale','superpale','tripleta'];lot.catalogSource='enloteria.com';lot.catalogVersion=188;updated++;
    }
  }
  db.settings.anguillaCatalogVersion=188;db.settings.anguillaCatalogUpdatedAt=now();
  return {created,updated,total:ANGUILLA_LOTTERIES_V188.length,skipped:false};
}
function seedDefaultLotteries(db){
  const defaults=[
    {name:'Nacional',closeTime:'20:45'},
    {name:'Leidsa',closeTime:'20:55'},
    {name:'Real',closeTime:'13:00'},
    {name:'Loteka',closeTime:'19:00'},
    {name:'La Primera',closeTime:'12:00'},
  ];
  db.lotteries ||= [];
  const names=db.lotteries.map(l=>String(l.name).toLowerCase());
  let nextId=Math.max(0,...db.lotteries.map(l=>Number(l.id)||0))+1;
  defaults.forEach(d=>{
    if(!names.includes(d.name.toLowerCase())){
      db.lotteries.push(defaultLottery(nextId++,d.name,d.closeTime));
    }
  });
}
const PASSWORD_SCHEME = 'scrypt-v1';

function timingSafeStringEqual(a,b){
  const left=Buffer.from(String(a??''),'utf8');
  const right=Buffer.from(String(b??''),'utf8');
  if(left.length!==right.length) return false;
  return crypto.timingSafeEqual(left,right);
}

function isPasswordHash(value){
  return String(value||'').startsWith(PASSWORD_SCHEME+'$');
}

function hashPassword(password){
  const plain=String(password||'');
  const salt=crypto.randomBytes(16);
  const N=16384;
  const r=8;
  const p=1;

  const derived=crypto.scryptSync(
    plain,
    salt,
    64,
    {N,r,p,maxmem:64*1024*1024}
  );

  return [
    PASSWORD_SCHEME,
    N,
    r,
    p,
    salt.toString('hex'),
    derived.toString('hex')
  ].join('$');
}

function verifyPassword(password,stored){
  const plain=String(password||'');
  const encoded=String(stored||'');

  if(!isPasswordHash(encoded)){
    return timingSafeStringEqual(plain,encoded);
  }

  try{
    const parts=encoded.split('$');
    if(parts.length!==6) return false;

    const scheme=parts[0];
    const N=Number(parts[1]);
    const r=Number(parts[2]);
    const p=Number(parts[3]);
    const saltHex=parts[4];
    const hashHex=parts[5];

    if(scheme!==PASSWORD_SCHEME) return false;
    if(!Number.isFinite(N)||!Number.isFinite(r)||!Number.isFinite(p)) return false;
    if(!/^[0-9a-f]+$/i.test(saltHex)) return false;
    if(!/^[0-9a-f]+$/i.test(hashHex)) return false;

    const salt=Buffer.from(saltHex,'hex');
    const expected=Buffer.from(hashHex,'hex');
    if(!expected.length) return false;

    const actual=crypto.scryptSync(
      plain,
      salt,
      expected.length,
      {N,r,p,maxmem:64*1024*1024}
    );

    if(actual.length!==expected.length) return false;
    return crypto.timingSafeEqual(actual,expected);
  }catch{
    return false;
  }
}

const COMMON_WEAK_PASSWORDS=new Set(['1234','123456','12345678','123456789','admin','admin123','password','password1','qwerty','loteria','lottery']);
function passwordPolicyError(password,username='',minimumLength=10){
  const value=String(password||'');
  const normalized=value.trim().toLowerCase();
  const normalizedUser=String(username||'').trim().toLowerCase();
  if(value.length<minimumLength) return `La contraseña debe tener al menos ${minimumLength} caracteres`;
  if(!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(value)||!/[0-9]/.test(value)) return 'La contraseña debe incluir letras y números';
  if(COMMON_WEAK_PASSWORDS.has(normalized)) return 'Esa contraseña es demasiado fácil y no está permitida';
  if(normalizedUser&&(normalized===normalizedUser||normalized.includes(normalizedUser))) return 'La contraseña no puede ser igual ni contener el nombre de usuario';
  return '';
}
function userPasswordPolicyError(password,username='',roleId=2){
  const value=String(password||'');
  if(Number(roleId)===2){
    if(!/^\d{4,}$/.test(value)) return 'El PIN del vendedor debe contener solamente números y tener mínimo 4 dígitos';
    if(value.length>64) return 'El PIN del vendedor no puede superar 64 dígitos';
    return '';
  }
  return passwordPolicyError(value,username,10);
}

function ensureUserPasswordHashes(db){
  let changed=false;

  for(const user of (db.users||[])){
    const current=String(user.password||'');

    if(current && !isPasswordHash(current)){
      user.password=hashPassword(current);
      changed=true;
    }
  }

  return changed;
}
function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const db = {
      meta: { name: 'LOTERIAS DOMINICANAS', version: '1.0.132', deviceSeq: 0, createdAt: now() },
      settings: { offlineSalesEnabled: false, offlinePolicy: 'never', currency: 'DOP', requireLocation:true, locationRequiredForLogin:true, locationRequiredForSales:true, locationMaxAccuracyMeters:250, locationMaxAgeSeconds:120, blockMockLocation:true, companyName: 'LOTERIAS DOMINICANAS', requireAuthorizedDevice: true, requireHardwareBinding: true, allowLegacyDeviceProofFallback: false, posTheme:'sunmi', printerMode:'sunmi', ticketFooter:'GRACIAS POR PREFERIRNOS', ticketHeaderTitle:'LOTERIAS DOMINICANAS', ticketLogoText:'LOTERIAS DOMINICANAS', ticketAddress:'', ticketPhone:'', ticketWidth:'58mm', ticketSeparator:'------------------------------', ticketShowCustomer:true, ticketShowValidation:true, ticketShowQrText:true, ticketCopies:1, screenPermissions:{resumen:true,detalle:true}, resultAutoSyncEnabled:true, autoImportEveryMinutes:0.5, autoImportEverySeconds:30, cancelLimitMinutes:30, salesPermissions:{multiLottery:true,multiTypes:true,applyLimits:true,showDirecto:true,showPale:true,showSuperpale:true,showTripleta:true}, specialLimits:[], requireTimeSync:true, maxClockSkewSeconds:120, requireMatchingTimeZone:false, clockSource:'SERVER_ONLY', requireServerClockSync:true, maxServerClockAgeSeconds:90, systemTimeZone:DEFAULT_SYSTEM_TIME_ZONE, systemUtcOffsetMinutes:DEFAULT_SYSTEM_UTC_OFFSET_MINUTES },
      permissions: [
        'dashboard:read','users:read','users:create','users:update','roles:read',
        'branches:read','branches:create','branches:update','devices:read','devices:create','devices:update','devices:repair',
        'lotteries:read','lotteries:create','lotteries:update','schedules:read','schedules:update',
        'sales:create','tickets:read','tickets:update','tickets:cancel','tickets:duplicate','results:read','results:create','tickets:pay','payments:read','reports:read','settings:update','audit:read','resultSources:read','resultSources:update','sync:admin','apk:remote-block'
      ],
      roles: [
        { id: 1, name: 'Administrador', code: 'admin', permissions: ['*'], active: true },
        { id: 2, name: 'Vendedor', code: 'vendedor', permissions: ['sales:create','tickets:read','tickets:update','tickets:cancel','tickets:duplicate','tickets:pay','lotteries:read','branches:read','schedules:read','reports:read','results:read','printers:read'], active: true }
      ],
      users: [
        { id: 1, username: 'admin', password: BOOTSTRAP_ADMIN_PASSWORD, name: 'Administrador', roleId: 1, branchId: 1, branchIds:[1], active: true, blocked: false, tempPassword:'', lastLoginAt:null, lastDeviceCode:'', lastDeviceId:null, managedByUserId:null, createdByUserId:null, created_by_id:null, modulePermissions:defaultModulePermissions({vender:true,imprimir:true,pagar:true,anular:true,modificarTicket:true,copiar:true,reportes:true,monitoreo:true,sincronizar:true,camara:true,qr:true,offline:true,diseno:true,reimprimir:true,cancelarPremios:true,editarJugadas:true,ligar:true,apk:true}), createdAt: now() }
      ],
      sessions: [],
      branches: [{ id: 1, name: 'Banca Principal', code: 'BP01', active: true, licenseActive: true, licenseExpiresAt: null, licenseKey: 'VF-LIC-DEMO', address:'', phone:'', commissionPercent: 0, canPayOtherBranches:false, createdAt:now() }],
      devices: [{ id: 1, name:'POS Principal', code:'POS-001', branchId:1, userId:1, type:'POS', model:'POS Web', androidVersion:'', androidId:'', imei:'', ip:'', apkVersion:'WEB-1.0.65', authorized:true, blocked:false, linked:true, activatedAt:null, lastSeenAt:null, createdAt:now() }],
      lotteries: [
        defaultLottery(1,'Nacional','20:45'), defaultLottery(2,'Leidsa','20:55'), defaultLottery(3,'Real','13:00')
      ],
      tickets: [], results: [], payments: [], cashMovements: [], cashSessions: [], customers: [], resultSources: [], resultSourceLogs: [], printers: [{ id: 1, name:'Impresora principal', type:'browser', width:'58mm', branchId:1, deviceId:1, default:true, active:true, connection:{}, createdAt:now() }], printQueue: [], hardwareAcceptanceRuns: [], goLiveApprovals: [], deploymentRollbackRequests: [], audit: [], auditArchive: [], deletedTicketsArchive: [], recoveryLog: []
    };
    console.warn('[SEGURIDAD R47] Base nueva creada. Usuario Master: admin · Contraseña inicial: '+BOOTSTRAP_ADMIN_PASSWORD);
    ensureSubAdminRole(db);
    ensureSubAdminWorkspaceIsolation(db);
    ensureUserCreatorHierarchy(db);
    ensureDeviceActivationHierarchy(db);
    ensureAdminDesignSettings(db);
    ensureResultSourceSettings(db);
    ensureAnguillaLotteriesV188(db);
    ensureResultLedgerV189(db);
    ensureUserPasswordHashes(db);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } else {
    const db = JSON.parse(fs.readFileSync(DB_FILE,'utf8'));
    db.meta ||= { name:'LOTERIAS DOMINICANAS', createdAt:now()}; db.meta.version = BUILD_VERSION; db.meta.buildId = BUILD_ID; db.meta.uiNote = 'v179: huella de código, detección de drift, APK estricta y rollback planificado.'; db.meta.deviceSeq = Number(db.meta.deviceSeq||0);
    db.settings ||= {}; db.settings.requireLocation = true; db.settings.locationRequiredForLogin = true; db.settings.locationRequiredForSales = true; db.settings.locationMaxAccuracyMeters = Math.round(clampNumber(db.settings.locationMaxAccuracyMeters,25,5000,250)); db.settings.locationMaxAgeSeconds = Math.round(clampNumber(db.settings.locationMaxAgeSeconds,15,600,120)); db.settings.blockMockLocation = true; db.settings.requireTimeSync ??= true; db.settings.maxClockSkewSeconds ??= 120; db.settings.requireMatchingTimeZone = false; db.settings.clockSource = 'SERVER_ONLY'; db.settings.requireServerClockSync = true; db.settings.maxServerClockAgeSeconds ??= 90; db.settings.systemTimeZone = canonicalTimeZone(db.settings.systemTimeZone||DEFAULT_SYSTEM_TIME_ZONE)||DEFAULT_SYSTEM_TIME_ZONE; db.settings.systemUtcOffsetMinutes = DEFAULT_SYSTEM_UTC_OFFSET_MINUTES; db.settings.requireAuthorizedDevice ??= true; db.settings.requireHardwareBinding ??= true; db.settings.allowLegacyDeviceProofFallback ??= true; db.settings.requireMandatoryDeviceActivation ??= true; db.settings.minimumApkVersion ??= '1.0.0'; db.settings.offlineSalesEnabled ??= false; db.settings.offlinePolicy ??= (db.settings.offlineSalesEnabled?'always':'never'); db.settings.posTheme ??= 'sunmi'; db.settings.printerMode ??= 'sunmi'; db.settings.ticketFooter ??= 'GRACIAS POR PREFERIRNOS'; db.settings.ticketHeaderTitle ??= 'LOTERIAS DOMINICANAS'; db.settings.ticketLogoText ??= 'LOTERIAS DOMINICANAS'; db.settings.ticketAddress ??= ''; db.settings.ticketPhone ??= ''; db.settings.ticketWidth ??= '58mm'; db.settings.ticketSeparator ??= '------------------------------'; db.settings.ticketShowCustomer ??= true; db.settings.ticketShowValidation ??= true; db.settings.ticketShowQrText ??= true; db.settings.ticketCopies ??= 1; db.settings.primaryColor ??= '#22c55e'; db.settings.bgColor ??= '#07111f'; db.settings.cardColor ??= '#101d34'; db.settings.textColor ??= '#eef6ff'; db.settings.keyColor ??= '#1e293b'; db.settings.uiScale ??= 100; db.settings.keyboardHeight ??= 58; db.settings.keyboardFontSize ??= 23; db.settings.previewHeight ??= 160; db.settings.borderRadius ??= 16; db.settings.maxWidth ??= 430; db.settings.lotteryColumns ??= 2; db.settings.buttonFontSize ??= 15; db.settings.showSubTitle ??= true; db.settings.keyRoundness ??= 14; db.settings.ticketFontSize ??= 13; db.settings.ticketPrintFontSize ??= 24; db.settings.limits ||= { maxTicketAmount: 5000, maxPlayAmount: 1000, maxDirecto: 1000, maxPale: 500, maxSuperpale: 500, maxTripleta: 200, blockClosedLotteries: true }; db.settings.limits.blockClosedLotteries = true; db.settings.screenPermissions ||= {resumen:true, detalle:true}; db.settings.screenPermissions.resumen ??= true; db.settings.screenPermissions.detalle ??= true; db.settings.resultAutoSyncEnabled ??= true; db.settings.autoImportEverySeconds = Math.round(clampNumber(db.settings.autoImportEverySeconds,15,3600,Number(db.settings.autoImportEveryMinutes||0)*60||30)); db.settings.autoImportEveryMinutes = Number((db.settings.autoImportEverySeconds/60).toFixed(2)); db.settings.cancelRequiresReason ??= false; db.settings.cancelLimitMinutes ??= 30; db.settings.buttonSpacing ??= 8; db.settings.inputHeight ??= 44; db.settings.brandTitle ??= 'LOTERIAS DOMINICANAS POS';
    // Rebranding seguro: solo migra valores exactos de la marca anterior.
    const legacyBrandValues = new Set(['ValerioFix','VALERIO FIX','VALERIOFIX','ValerioFix POS','ValerioFix POS/APK','ValerioFix Lotería Pro','VALERIOFIX LOTERIA']);
    if (legacyBrandValues.has(String(db.settings.companyName||''))) db.settings.companyName = 'LOTERIAS DOMINICANAS';
    if (legacyBrandValues.has(String(db.settings.brandTitle||''))) db.settings.brandTitle = 'LOTERIAS DOMINICANAS';
    if (legacyBrandValues.has(String(db.settings.ticketHeaderTitle||''))) db.settings.ticketHeaderTitle = 'LOTERIAS DOMINICANAS';
    if (legacyBrandValues.has(String(db.settings.ticketLogoText||''))) db.settings.ticketLogoText = 'LOTERIAS DOMINICANAS';
    if (/ValerioFix/i.test(String(db.settings.ticketFooter||''))) db.settings.ticketFooter = 'GRACIAS POR PREFERIRNOS';
 db.settings.showCompactMode = false; db.settings.presetName ??= 'Sunmi'; db.settings.apkLayoutMode = 'clasico'; db.settings.salesPermissions ||= {multiLottery:true,multiTypes:true,applyLimits:true,showDirecto:true,showPale:true,showSuperpale:true,showTripleta:true}; db.settings.salesPermissions.multiLottery ??= true; db.settings.salesPermissions.multiTypes ??= true; db.settings.salesPermissions.applyLimits ??= true; db.settings.salesPermissions.showDirecto ??= true; db.settings.salesPermissions.showPale ??= true; db.settings.salesPermissions.showSuperpale ??= true; db.settings.salesPermissions.showTripleta ??= true; db.settings.modulePermissions ||= {ventas:true,monitoreo:true,reportes:true,resultados:true,premios:true,caja:true,configuracion:true}; ['ventas','monitoreo','reportes','resultados','premios','caja','configuracion'].forEach(k=>{ if(db.settings.modulePermissions[k]===undefined) db.settings.modulePermissions[k]=true }); db.specialLimits ||= [];
    db.permissions ||= [];
    const perms=['devices:read','devices:create','devices:update','devices:repair','schedules:read','schedules:update','printers:read','printers:update','sync:admin','apk:remote-block'];
    perms.forEach(p=>{ if(!db.permissions.includes(p)) db.permissions.push(p) });
    db.roles ||= [{ id: 1, name:'Administrador', code:'admin', permissions:['*'], active:true }, { id:2, name:'Vendedor', code:'vendedor', permissions:['sales:create','tickets:read','tickets:duplicate'], active:true }];
    const vendorPosPerms=['tickets:update','tickets:cancel','tickets:pay','reports:read','results:read','printers:read','lotteries:read','branches:read','schedules:read'];
    (db.roles||[]).forEach(r=>{
      if(Number(r.id)===2||String(r.code||'').toLowerCase()==='vendedor'){
        r.permissions=r.permissions||[];
        vendorPosPerms.forEach(p=>{ if(!r.permissions.includes(p)) r.permissions.push(p); });
      }
    });
    db.sessions ||= [];
    migrateStoredSessions(db);
    db.users = (db.users||[]).map(u=>{const merged={blocked:false, branchId:1, branchIds:u.branchIds||[u.branchId||1], tempPassword:u.tempPassword||'', lastLoginAt:u.lastLoginAt||null, lastDeviceCode:u.lastDeviceCode||'', lastDeviceId:u.lastDeviceId||null, managedByUserId:u.managedByUserId??null, createdByUserId:u.createdByUserId??u.created_by_id??null, created_by_id:u.created_by_id??u.createdByUserId??null, adminGrants:Array.isArray(u.adminGrants)?u.adminGrants:[], adminServiceKeys:normalizeSubAdminServiceKeys(u.adminServiceKeys,u.adminGrants,u.roleId), adminTheme:normalizeSubAdminTheme(u.adminTheme), deviceLimit:normalizeSubAdminDeviceLimit(u.deviceLimit,-1), vendorLimit:normalizeSubAdminCountLimit(u.vendorLimit,-1), branchLimit:normalizeSubAdminCountLimit(u.branchLimit,-1), workspaceLotteryOverrides:normalizeWorkspaceLotteryOverrides(db,u.workspaceLotteryOverrides||{}), workspaceSettings:normalizeSubAdminWorkspaceSettings(u.workspaceSettings||{}), modulePermissions:normalizeModulePermissions(u.modulePermissions||{}), superPalePairs:normalizeSuperPalePairs(u.superPalePairs||[]), superPaleBlockedPairs:normalizeSuperPalePairs(u.superPaleBlockedPairs||[]), createdAt:now(), ...u}; delete merged.pin; delete merged.activationPin; merged.modulePermissions=normalizeModulePermissions(merged.modulePermissions); merged.superPalePairs=normalizeSuperPalePairs(merged.superPalePairs||[]); merged.superPaleBlockedPairs=normalizeSuperPalePairs(merged.superPaleBlockedPairs||[]); if(Number(merged.roleId)===3){ merged.adminServiceKeys=normalizeSubAdminServiceKeys(merged.adminServiceKeys,merged.adminGrants,merged.roleId); merged.adminGrants=permissionsForSubAdminServiceKeys(merged.adminServiceKeys); } return merged;});
    db.branches = (db.branches||[]).map(b=>({address:'',phone:'',canPayOtherBranches:false,licenseActive:b.licenseActive!==false,licenseExpiresAt:b.licenseExpiresAt||null,licenseKey:b.licenseKey||'',managedByUserId:b.managedByUserId??null,workspaceSettings:normalizeSubAdminWorkspaceSettings(b.workspaceSettings||{}),createdAt:now(),...b}));
    db.devices ||= [{ id: 1, name:'POS Principal', code:'POS-001', branchId:1, userId:1, type:'POS', model:'POS Web', androidVersion:'', androidId:'', imei:'', ip:'', apkVersion:'WEB-1.0.65', authorized:true, blocked:false, linked:true, activatedAt:null, lastSeenAt:null, createdAt:now() }];
    const legacyGhostDeviceCodes=new Set(['SUNMI-010','SUNMI-012','SUNMI-015','TEST-ABC123']); // H4: referencia histórica; ningún dispositivo se elimina automáticamente.
    db.devices = (db.devices||[]).map(d=>{const merged={userId:d.userId||null, model:d.model||'', androidVersion:d.androidVersion||'', androidId:d.androidId||'', imei:d.imei||'', ip:d.ip||'', apkVersion:d.apkVersion||'', linked:d.linked!==false, activatedAt:d.activatedAt||null, lastSeenAt:d.lastSeenAt||null, createdAt:d.createdAt||now(), modulePermissions:d.modulePermissions&&typeof d.modulePermissions==='object'?normalizeModulePermissions(d.modulePermissions):null, ...d}; delete merged.activationCode; return merged;});
    delete db.settings.autoAuthorizeOnActivation;
    db.lotteries = (db.lotteries||[]).map(l=>({group:'Dominicanas',allowedTypes:['directo','pale','superpale','tripleta'],maxByNumber:0,createdAt:now(),...l}));
    seedDefaultLotteries(db);
    db.results ||= []; db.locationAudit ||= []; db.resultSources ||= []; db.resultSourceLogs ||= []; db.resultHistory ||= []; db.resultConflicts ||= []; db.resultPreviewAudit ||= []; db.payments ||= []; db.cashMovements ||= []; db.cashSessions ||= []; db.customers ||= []; db.dailyClosures ||= []; db.printers ||= [{ id: 1, name:'Impresora principal', type:'browser', width:'58mm', branchId:1, deviceId:1, default:true, active:true, connection:{}, createdAt:now() }]; db.printQueue ||= []; db.hardwareAcceptanceRuns ||= []; db.goLiveApprovals ||= []; db.deploymentRollbackRequests ||= []; db.settings.payoutMultipliers ||= { directo:70, pale:1000, superpale:1000, tripleta:60000 }; db.audit ||= []; db.auditArchive ||= []; db.deletedTicketsArchive ||= []; db.recoveryLog ||= [];
    db.settings.superPalePairs = normalizeSuperPalePairs(db.settings.superPalePairs||[]);
    db.settings.superPaleBlockedPairs = normalizeSuperPalePairs(db.settings.superPaleBlockedPairs||[]);
    db.settings.ticketPrintFontSize = normalizeTicketPrintFontSize(db.settings.ticketPrintFontSize);
    db.settings.ticketFontSizes = normalizeTicketFontSizes(db.settings);
    ensureSubAdminRole(db);
    ensureSubAdminWorkspaceIsolation(db);
    ensureUserCreatorHierarchy(db);
    ensureDeviceActivationHierarchy(db);
    ensureAdminDesignSettings(db);
    ensureResultSourceSettings(db);
    ensureAnguillaLotteriesV188(db);
    ensureResultLedgerV189(db);
    ensureUserPasswordHashes(db);
    fs.writeFileSync(DB_FILE, JSON.stringify(db,null,2));
  }
}
function atomicWriteTextFile(file,text){
  const dir=path.dirname(file);
  if(!fs.existsSync(dir)) fs.mkdirSync(dir,{recursive:true});
  const tmp=path.join(dir,`.${path.basename(file)}.tmp-${process.pid}-${crypto.randomBytes(6).toString('hex')}`);
  let fd=null;
  try{
    fd=fs.openSync(tmp,'w');
    fs.writeFileSync(fd,text,'utf8');
    fs.fsyncSync(fd);
    fs.closeSync(fd); fd=null;
    fs.renameSync(tmp,file);
  }catch(e){
    if(fd!==null){try{fs.closeSync(fd)}catch{}}
    try{if(fs.existsSync(tmp)) fs.unlinkSync(tmp)}catch{}
    throw e;
  }
}

const DURABLE_STATE_SCHEMA='lizlottery';
const DURABLE_STATE_TABLE='runtime_state';
const DURABLE_BACKUP_TABLE='runtime_state_backups';
const TICKET_IDEMPOTENCY_TABLE='ticket_idempotency';
const DURABLE_STATE_KEY='primary';
let durablePool=null;
let durableReady=false;
let durableGeneration=0;
let durablePendingJson=null;
let durableWriteTail=Promise.resolve();
let durableDrainRunning=false;
let durableLastSavedAt=null;
let durableLastLoadedAt=null;
let durableLastBackupAt=null;
let durableLastError='';
let durableWriteCount=0;
let durableRestoreCount=0;
let durableLeaseLost=false;

function durableChecksum(text){return crypto.createHash('sha256').update(String(text||'')).digest('hex')}
function durableStateStatus(){
  return {
    enabled:DURABLE_POSTGRES_ENABLED,
    required:DURABLE_POSTGRES_REQUIRED,
    ready:durableReady,
    authoritative:durableReady,
    mode:durableReady?'postgres-durable-json-cache':(DURABLE_POSTGRES_ENABLED?'postgres-starting':'json-local'),
    storageMode:STORAGE_MODE,
    schema:DURABLE_STATE_SCHEMA,
    stateKey:DURABLE_STATE_KEY,
    generation:durableGeneration,
    pending:durablePendingJson!==null||durableDrainRunning,
    writeCount:durableWriteCount,
    restoreCount:durableRestoreCount,
    lastSavedAt:durableLastSavedAt,
    lastLoadedAt:durableLastLoadedAt,
    lastBackupAt:durableLastBackupAt,
    lastError:durableLastError,
    leaseLost:durableLeaseLost,
    localCacheFile:DB_FILE!==DEFAULT_DB_FILE?'custom':'ephemeral-compatible'
  };
}
function validateDurableState(value){
  if(!value||typeof value!=='object'||Array.isArray(value)) throw new Error('Estado PostgreSQL inválido');
  if(!Array.isArray(value.users)||!value.settings||typeof value.settings!=='object') throw new Error('El estado PostgreSQL no contiene usuarios/configuración válidos');
  return value;
}
async function h43SyncUsersTable(state,queryable=durablePool){
  if(!queryable||!Array.isArray(state?.users))return {ok:true,synced:0,skipped:0};
  try{
    const schemaResult=await queryable.query(
      `SELECT column_name,data_type,udt_name,is_nullable,column_default
       FROM information_schema.columns
       WHERE table_schema=$1 AND table_name='users'
       ORDER BY ordinal_position`,
      [DURABLE_STATE_SCHEMA]
    );
    const schemaColumns=new Map((schemaResult.rows||[]).map(column=>[String(column.column_name),column]));
    const rows=state.users.slice().sort((x,y)=>(isSuperAdminRole(state,x.roleId)?0:1)-(isSuperAdminRole(state,y.roleId)?0:1)||Number(x.id)-Number(y.id));
    let synced=0,skipped=0;
    for(const u of rows){
      const userId=Number(u?.id||0);
      const username=String(u?.username||'').trim();
      const passwordHash=String(u?.password||'');
      const roleId=Number(u?.roleId||0);
      if(!userId||!username||!roleId||!passwordHash||!isPasswordHash(passwordHash)){
        skipped++;
        console.warn('[H43 HF1][USERS] Usuario omitido del espejo relacional por datos incompletos',{userId,username,roleId,hasValidPasswordHash:isPasswordHash(passwordHash)});
        continue;
      }
      const valuesByColumn={
        id:userId,
        username,
        password_hash:passwordHash,
        name:String(u?.name||username),
        role_id:roleId,
        branch_id:Number(u?.branchId||1),
        branch_ids:Array.isArray(u?.branchIds)?u.branchIds.map(Number).filter(Number.isFinite):[Number(u?.branchId||1)],
        active:u?.active!==false,
        blocked:!!u?.blocked,
        temp_password_hash:u?.tempPassword?hashPassword(String(u.tempPassword)):null,
        last_login_at:u?.lastLoginAt||null,
        last_device_code:String(u?.lastDeviceCode||''),
        last_device_id:h43NumericId(u?.lastDeviceId),
        managed_by_user_id:h43NumericId(u?.managedByUserId),
        lottery_access_mode:String(u?.lotteryAccessMode||'all'),
        allowed_lottery_ids:Array.isArray(u?.allowedLotteryIds)?u.allowedLotteryIds.map(Number).filter(Number.isFinite):[],
        device_limit:normalizeSubAdminDeviceLimit(u?.deviceLimit,-1),
        vendor_limit:normalizeSubAdminCountLimit(u?.vendorLimit,-1),
        branch_limit:normalizeSubAdminCountLimit(u?.branchLimit,-1),
        admin_grants:Array.isArray(u?.adminGrants)?u.adminGrants:[],
        admin_service_keys:Array.isArray(u?.adminServiceKeys)?u.adminServiceKeys:[],
        admin_theme:String(u?.adminTheme||''),
        admin_design_id:String(u?.adminDesignId||''),
        module_permissions:u?.modulePermissions&&typeof u.modulePermissions==='object'?u.modulePermissions:{},
        super_pale_pairs:Array.isArray(u?.superPalePairs)?u.superPalePairs:[],
        super_pale_blocked_pairs:Array.isArray(u?.superPaleBlockedPairs)?u.superPaleBlockedPairs:[],
        workspace_lottery_overrides:u?.workspaceLotteryOverrides&&typeof u.workspaceLotteryOverrides==='object'?u.workspaceLotteryOverrides:{},
        workspace_settings:u?.workspaceSettings&&typeof u.workspaceSettings==='object'?u.workspaceSettings:{},
        created_at:u?.createdAt||now(),
        updated_at:now(),
        created_by_id:h43CreatedBy(u)
      };
      const insertColumns=[];
      const insertValues=[];
      const placeholders=[];
      for(const [columnName,column] of schemaColumns){
        if(!Object.prototype.hasOwnProperty.call(valuesByColumn,columnName))continue;
        const value=valuesByColumn[columnName];
        insertColumns.push(columnName);
        insertValues.push(['json','jsonb'].includes(String(column.data_type))?JSON.stringify(value??null):value);
        const position=insertValues.length;
        placeholders.push(['json','jsonb'].includes(String(column.data_type))?`$${position}::jsonb`:`$${position}`);
      }
      if(!insertColumns.includes('id')||!insertColumns.includes('username')||!insertColumns.includes('password_hash')||!insertColumns.includes('role_id')){
        skipped++;
        console.error('[H43 HF1][USERS] La tabla relacional no contiene las columnas de identidad obligatorias');
        continue;
      }
      const updateColumns=insertColumns.filter(column=>!['id','password_hash','created_at'].includes(column));
      const updateSql=updateColumns.map(column=>`${column}=EXCLUDED.${column}`).join(',');
      try{
        await queryable.query(
          `INSERT INTO ${DURABLE_STATE_SCHEMA}.users(${insertColumns.join(',')})
           VALUES(${placeholders.join(',')})
           ON CONFLICT(id) DO UPDATE SET ${updateSql||'updated_at=NOW()'}`,
          insertValues
        );
        synced++;
      }catch(error){
        skipped++;
        console.error('[H43 HF1][USERS] No se pudo actualizar el espejo relacional sin afectar el estado durable:',String(error?.message||error));
      }
    }
    return {ok:skipped===0,synced,skipped};
  }catch(error){
    console.error('[H43 HF1][USERS] El espejo relacional falló sin afectar el estado durable:',String(error?.message||error));
    return {ok:false,synced:0,skipped:state.users.length,error:String(error?.message||error)};
  }
}
async function durableDrain(){
  if(!durablePool||!durableReady||durableLeaseLost) return;
  durableDrainRunning=true;
  try{
    while(durablePendingJson!==null){
      const json=durablePendingJson;
      durablePendingJson=null;
      const parsed=JSON.parse(json);
      const revision=Number(parsed?.meta?.dataRevision||0);
      const checksum=durableChecksum(json);
      const result=await durablePool.query(
        `UPDATE ${DURABLE_STATE_SCHEMA}.${DURABLE_STATE_TABLE}
         SET state_json=$2::jsonb,data_revision=$3,checksum=$4,updated_at=NOW()
         WHERE state_key=$1 AND generation=$5`,
        [DURABLE_STATE_KEY,json,revision,checksum,durableGeneration]
      );
      if(result.rowCount!==1){
        durableLeaseLost=true;
        durableReady=false;
        throw new Error('La instancia perdió el control de escritura PostgreSQL ante un despliegue más nuevo');
      }
      await h43SyncUsersTable(parsed);
      durableWriteCount++;
      durableLastSavedAt=now();
      durableLastError='';
    }
  }catch(error){
    durableLastError=String(error?.message||error);
    console.error('[R50 H2][DURABLE] Error guardando en PostgreSQL:',durableLastError);
    if(DURABLE_POSTGRES_REQUIRED&&!durableLeaseLost) emitOperationalAlert('critical','DURABLE_POSTGRES_WRITE_FAILED','No fue posible guardar el estado permanente',{message:durableLastError});
    throw error;
  }finally{
    durableDrainRunning=false;
  }
}
function queueDurableState(db){
  if(!durableReady||!durablePool||durableLeaseLost) return;
  durablePendingJson=JSON.stringify(db);
  if(!durableDrainRunning){
    durableWriteTail=durableWriteTail.catch(()=>{}).then(()=>durableDrain());
  }
}
async function flushDurableState(timeoutMs=DURABLE_FLUSH_TIMEOUT_MS){
  if(!durableReady||!durablePool||durableLeaseLost) return false;
  if(durablePendingJson!==null&&!durableDrainRunning){
    durableWriteTail=durableWriteTail.catch(()=>{}).then(()=>durableDrain());
  }
  let timer=null;
  try{
    await Promise.race([
      durableWriteTail,
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(`Tiempo agotado esperando persistencia PostgreSQL (${timeoutMs} ms)`)),timeoutMs)})
    ]);
    return durablePendingJson===null&&!durableDrainRunning;
  }finally{if(timer)clearTimeout(timer)}
}
async function verifyDurableStateWrite(expectedRevision,expectedChecksum){
  if(!durableReady||!durablePool||durableLeaseLost) return {verified:false,mode:'json'};
  const flushed=await flushDurableState();
  if(!flushed) throw new Error('PostgreSQL todavía tiene un guardado pendiente');
  const result=await durablePool.query(
    `SELECT data_revision,checksum,updated_at FROM ${DURABLE_STATE_SCHEMA}.${DURABLE_STATE_TABLE} WHERE state_key=$1`,
    [DURABLE_STATE_KEY]
  );
  const row=result.rows?.[0];
  if(!row) throw new Error('PostgreSQL no devolvió el estado permanente después de guardar');
  const storedRevision=Number(row.data_revision||0);
  if(storedRevision<Number(expectedRevision||0)) throw new Error(`PostgreSQL conservó una revisión anterior (${storedRevision})`);
  if(storedRevision===Number(expectedRevision||0)&&expectedChecksum&&String(row.checksum||'')!==String(expectedChecksum)) throw new Error('La verificación PostgreSQL devolvió un checksum diferente');
  return {verified:true,mode:'postgres',revision:storedRevision,updatedAt:row.updated_at||durableLastSavedAt||now()};
}
async function createDurableBackup(reason='scheduled'){
  if(!durableReady||!durablePool||durableLeaseLost) return false;
  await flushDurableState();
  await durablePool.query(
    `INSERT INTO ${DURABLE_STATE_SCHEMA}.${DURABLE_BACKUP_TABLE}(state_key,state_json,data_revision,checksum,generation,reason)
     SELECT state_key,state_json,data_revision,checksum,generation,$2
     FROM ${DURABLE_STATE_SCHEMA}.${DURABLE_STATE_TABLE}
     WHERE state_key=$1`,
    [DURABLE_STATE_KEY,String(reason||'scheduled').slice(0,80)]
  );
  await durablePool.query(
    `DELETE FROM ${DURABLE_STATE_SCHEMA}.${DURABLE_BACKUP_TABLE}
     WHERE id IN (
       SELECT id FROM ${DURABLE_STATE_SCHEMA}.${DURABLE_BACKUP_TABLE}
       WHERE state_key=$1 ORDER BY created_at DESC OFFSET 30
     )`,
    [DURABLE_STATE_KEY]
  );
  durableLastBackupAt=now();
  return true;
}
async function initializeDurableState(){
  if(!DURABLE_POSTGRES_ENABLED){
    console.warn('[R50 H2][DURABLE] PostgreSQL persistente desactivado; se conserva JSON local.');
    if(DURABLE_POSTGRES_REQUIRED) throw new Error('VF_DURABLE_REQUIRED exige DATABASE_URL y VF_POSTGRES_ENABLED=true');
    return durableStateStatus();
  }
  durablePool=new Pool({
    connectionString:DURABLE_DATABASE_URL,
    max:DURABLE_POSTGRES_POOL_MAX,
    idleTimeoutMillis:30000,
    connectionTimeoutMillis:15000,
    application_name:'lizlottery-r50-h3-durable'
  });
  durablePool.on('error',(error)=>{
    durableLastError=String(error?.message||error);
    console.error('[R50 H2][DURABLE] Pool PostgreSQL:',durableLastError);
  });
  await durablePool.query(`CREATE SCHEMA IF NOT EXISTS ${DURABLE_STATE_SCHEMA}`);
  await durablePool.query(`
    CREATE TABLE IF NOT EXISTS ${DURABLE_STATE_SCHEMA}.${DURABLE_STATE_TABLE}(
      state_key TEXT PRIMARY KEY,
      state_json JSONB NOT NULL,
      data_revision BIGINT NOT NULL DEFAULT 0,
      checksum TEXT NOT NULL,
      generation BIGINT NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await durablePool.query(`ALTER TABLE ${DURABLE_STATE_SCHEMA}.${DURABLE_STATE_TABLE} ADD COLUMN IF NOT EXISTS generation BIGINT NOT NULL DEFAULT 1`);
  await durablePool.query(`
    CREATE TABLE IF NOT EXISTS ${DURABLE_STATE_SCHEMA}.${DURABLE_BACKUP_TABLE}(
      id BIGSERIAL PRIMARY KEY,
      state_key TEXT NOT NULL,
      state_json JSONB NOT NULL,
      data_revision BIGINT NOT NULL DEFAULT 0,
      checksum TEXT NOT NULL,
      generation BIGINT NOT NULL DEFAULT 1,
      reason TEXT NOT NULL DEFAULT 'scheduled',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await durablePool.query(`CREATE INDEX IF NOT EXISTS runtime_state_backups_key_created_idx ON ${DURABLE_STATE_SCHEMA}.${DURABLE_BACKUP_TABLE}(state_key,created_at DESC)`);
  await durablePool.query(`
    CREATE TABLE IF NOT EXISTS ${DURABLE_STATE_SCHEMA}.${TICKET_IDEMPOTENCY_TABLE}(
      client_tx_id UUID PRIMARY KEY,
      request_hash TEXT NOT NULL,
      user_id BIGINT NOT NULL,
      branch_id BIGINT,
      status TEXT NOT NULL DEFAULT 'PENDING',
      http_status INTEGER,
      ticket_id TEXT,
      ticket_code TEXT,
      response_json JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await durablePool.query(`CREATE INDEX IF NOT EXISTS ticket_idempotency_user_created_idx ON ${DURABLE_STATE_SCHEMA}.${TICKET_IDEMPOTENCY_TABLE}(user_id,created_at DESC)`);
  await durablePool.query(`CREATE TABLE IF NOT EXISTS ${DURABLE_STATE_SCHEMA}.users(id BIGINT PRIMARY KEY,username TEXT NOT NULL,role_id BIGINT NOT NULL,created_by_id BIGINT,updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await durablePool.query(`ALTER TABLE ${DURABLE_STATE_SCHEMA}.users ADD COLUMN IF NOT EXISTS created_by_id BIGINT`);
  await durablePool.query(`CREATE INDEX IF NOT EXISTS users_created_by_idx ON ${DURABLE_STATE_SCHEMA}.users(created_by_id)`);
  await durablePool.query(`ALTER TABLE ${DURABLE_STATE_SCHEMA}.users DROP CONSTRAINT IF EXISTS users_username_key`);
  await durablePool.query(`
    DO $$
    DECLARE idx RECORD;
    BEGIN
      FOR idx IN
        SELECT indexname
        FROM pg_indexes
        WHERE schemaname='${DURABLE_STATE_SCHEMA}'
          AND tablename='users'
          AND indexdef ILIKE 'CREATE UNIQUE INDEX%'
          AND indexdef ~* '\\(\\s*username\\s*\\)'
      LOOP
        EXECUTE format('DROP INDEX IF EXISTS %I.%I','${DURABLE_STATE_SCHEMA}',idx.indexname);
      END LOOP;
    END $$;
  `);
  await durablePool.query(`CREATE INDEX IF NOT EXISTS users_username_scope_idx ON ${DURABLE_STATE_SCHEMA}.users(lower(username),created_by_id,role_id)`);
  ensureDb();
  const localState=readDb();
  const localJson=JSON.stringify(localState);
  const client=await durablePool.connect();
  let restored=null;
  try{
    await client.query('BEGIN');
    const existing=await client.query(
      `SELECT state_json,data_revision,checksum,generation,updated_at
       FROM ${DURABLE_STATE_SCHEMA}.${DURABLE_STATE_TABLE}
       WHERE state_key=$1 FOR UPDATE`,
      [DURABLE_STATE_KEY]
    );
    if(existing.rowCount){
      const row=existing.rows[0];
      restored=validateDurableState(typeof row.state_json==='string'?JSON.parse(row.state_json):row.state_json);
      ensureUserCreatorHierarchy(restored);ensureDeviceActivationHierarchy(restored);
      durableGeneration=Number(row.generation||0)+1;
      await client.query(
        `UPDATE ${DURABLE_STATE_SCHEMA}.${DURABLE_STATE_TABLE}
         SET generation=$2,updated_at=NOW() WHERE state_key=$1`,
        [DURABLE_STATE_KEY,durableGeneration]
      );
    }else{
      durableGeneration=1;
      await client.query(
        `INSERT INTO ${DURABLE_STATE_SCHEMA}.${DURABLE_STATE_TABLE}
         (state_key,state_json,data_revision,checksum,generation)
         VALUES($1,$2::jsonb,$3,$4,$5)`,
        [DURABLE_STATE_KEY,localJson,Number(localState?.meta?.dataRevision||0),durableChecksum(localJson),durableGeneration]
      );
    }
    await client.query('COMMIT');
  }catch(error){
    try{await client.query('ROLLBACK')}catch{}
    throw error;
  }finally{client.release()}

  if(restored){
    atomicWriteTextFile(DB_FILE,JSON.stringify(restored,null,2));
    durableRestoreCount++;
    durableLastLoadedAt=now();
    console.log(`[R50 H2][DURABLE] Estado restaurado desde PostgreSQL · revisión ${Number(restored?.meta?.dataRevision||0)}`);
  }else{
    durableLastLoadedAt=now();
    console.log('[R50 H2][DURABLE] Primer estado permanente creado desde la base inicial segura.');
  }

  durableReady=true;
  durableLeaseLost=false;
  durableLastError='';
  ensureDb();
  const normalized=readDb();
  normalized.meta=normalized.meta||{};
  ensureUserCreatorHierarchy(normalized);ensureDeviceActivationHierarchy(normalized);
  normalized.meta.version=BUILD_VERSION;
  normalized.meta.buildId=BUILD_ID;
  normalized.meta.durableStorage='postgres';
  normalized.meta.durableGeneration=durableGeneration;
  writeDb(normalized,{bumpRevision:false});
  await flushDurableState();
  await createDurableBackup(restored?'startup-restored':'startup-initialized');
  console.log(`[R50 H2][DURABLE] PostgreSQL es el almacenamiento permanente · generación ${durableGeneration}`);
  return durableStateStatus();
}
async function closeDurableState(){
  try{await flushDurableState(5000)}catch(error){console.error('[R50 H2][DURABLE] Flush de cierre:',String(error?.message||error))}
  if(durablePool){await durablePool.end();durablePool=null}
  durableReady=false;
}
function readDb(){ ensureDb(); return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
function writeDb(db, opts={}){
  db.meta=db.meta||{};
  if(opts.bumpRevision!==false) db.meta.dataRevision=Number(db.meta.dataRevision||0)+1;
  if(durableReady){db.meta.durableStorage='postgres';db.meta.durableGeneration=durableGeneration}
  const compactJson=JSON.stringify(db);
  atomicWriteTextFile(DB_FILE, JSON.stringify(db, null, 2));
  queueDurableState(db);
  const context=requestPersistenceContext.getStore();
  if(context){
    context.persistenceRequested=true;
    context.expectedRevision=Number(db.meta.dataRevision||0);
    context.expectedChecksum=durableChecksum(compactJson);
  }
  return {revision:Number(db.meta.dataRevision||0),checksum:durableChecksum(compactJson)};
}

function sleepMs(ms){return new Promise(resolve=>setTimeout(resolve,Math.max(0,Number(ms||0))))}
function isUuidV4(value){return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value||'').trim())}
function canonicalJson(value){
  if(value===null||value===undefined)return null;
  if(Array.isArray(value))return value.map(canonicalJson);
  if(typeof value==='object'){
    const out={};
    for(const key of Object.keys(value).sort()){
      if(['client_tx_id','clientTxId','clientSaleId','createdAt','clientTime','deviceTime','timestamp','retryCount'].includes(key))continue;
      out[key]=canonicalJson(value[key]);
    }
    return out;
  }
  if(typeof value==='number')return Number.isFinite(value)?Number(value):0;
  if(typeof value==='boolean')return value;
  return String(value);
}
function clientTxInfo(req,body={}){
  const entries=[
    ['client_tx_id',body.client_tx_id],['clientTxId',body.clientTxId],['clientSaleId',body.clientSaleId],
    ['Idempotency-Key',req.headers['idempotency-key']],['X-Client-Tx-Id',req.headers['x-client-tx-id']]
  ].map(([source,value])=>({source,value:String(value||'').trim()})).filter(x=>x.value);
  const validEntries=entries.filter(x=>isUuidV4(x.value));
  const uniqueValid=[...new Set(validEntries.map(x=>x.value.toLowerCase()))];
  if(uniqueValid.length>1)return {ok:false,code:'CLIENT_TX_ID_MISMATCH',message:'Los identificadores UUID de la intención de venta no coinciden'};
  if(uniqueValid.length===1)return {ok:true,value:uniqueValid[0]};
  if(entries.length)return {ok:false,code:'CLIENT_TX_ID_INVALID',message:'client_tx_id debe ser un UUID v4 válido'};
  return {ok:false,code:'CLIENT_TX_ID_REQUIRED',message:'La venta requiere client_tx_id UUID v4 para evitar tickets duplicados'};
}
function ticketIntentHash(auth,body={}){
  const plays=Array.isArray(body.plays)?body.plays.map(normalizePlay).map(p=>({
    lotteryId:Number(p.lotteryId||0),linkedLotteryId:Number(p.linkedLotteryId||p.lotteryId2||0),
    type:String(p.type||'directo').toLowerCase(),number:String(p.number||'').replace(/\D/g,''),amount:Number(Number(p.amount||0).toFixed(2))
  })).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))):[];
  const payload=canonicalJson({
    userId:Number(auth?.user?.id||0),branchId:Number(auth?.user?.branchId||body.branchId||0),
    customerName:String(body.customerName||body.customer||'').trim(),customerPhone:String(body.customerPhone||body.phone||'').trim(),plays
  });
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}
async function readTicketTx(clientTxId){
  if(!durableReady||!durablePool||durableLeaseLost)return null;
  const result=await durablePool.query(`SELECT client_tx_id,request_hash,user_id,branch_id,status,http_status,ticket_id,ticket_code,response_json,created_at,updated_at FROM ${DURABLE_STATE_SCHEMA}.${TICKET_IDEMPOTENCY_TABLE} WHERE client_tx_id=$1`,[clientTxId]);
  return result.rows?.[0]||null;
}
async function reserveTicketTx(clientTxId,requestHash,userId,branchId){
  if(!durableReady||!durablePool||durableLeaseLost)return {reserved:true,mode:'json-lock'};
  const inserted=await durablePool.query(
    `INSERT INTO ${DURABLE_STATE_SCHEMA}.${TICKET_IDEMPOTENCY_TABLE}(client_tx_id,request_hash,user_id,branch_id,status) VALUES($1,$2,$3,$4,'PENDING') ON CONFLICT DO NOTHING RETURNING client_tx_id`,
    [clientTxId,requestHash,Number(userId),Number(branchId)||null]
  );
  if(inserted.rowCount===1)return {reserved:true,mode:'postgres'};
  let row=await readTicketTx(clientTxId);
  if(!row)return {reserved:false,error:{status:503,body:{ok:false,code:'IDEMPOTENCY_STATE_UNAVAILABLE',message:'No fue posible consultar el estado de la venta. Intente nuevamente con el mismo identificador.'}}};
  if(Number(row.user_id)!==Number(userId)||String(row.request_hash)!==String(requestHash))return {reserved:false,error:{status:409,body:{ok:false,code:'CLIENT_TX_ID_COLLISION',message:'Este client_tx_id ya fue usado para otra intención de venta'}}};
  if(String(row.status)==='COMPLETE'||String(row.status)==='REJECTED')return {reserved:false,replay:row};
  const deadline=Date.now()+8000;
  while(Date.now()<deadline){
    await sleepMs(120);
    row=await readTicketTx(clientTxId);
    if(row&&(String(row.status)==='COMPLETE'||String(row.status)==='REJECTED'))return {reserved:false,replay:row};
  }
  const stale=await durablePool.query(
    `UPDATE ${DURABLE_STATE_SCHEMA}.${TICKET_IDEMPOTENCY_TABLE} SET request_hash=$2,user_id=$3,branch_id=$4,updated_at=NOW() WHERE client_tx_id=$1 AND status='PENDING' AND updated_at < NOW()-INTERVAL '2 minutes' RETURNING client_tx_id`,
    [clientTxId,requestHash,Number(userId),Number(branchId)||null]
  );
  if(stale.rowCount===1)return {reserved:true,mode:'postgres-stale-recovery'};
  return {reserved:false,error:{status:425,body:{ok:false,code:'TICKET_REQUEST_IN_PROGRESS',message:'La venta todavía se está confirmando. Reintente con el mismo client_tx_id.',retryAfterMs:1200}}};
}
async function finalizeTicketTx(clientTxId,status,httpStatus,response,ticket=null){
  if(!durableReady||!durablePool||durableLeaseLost)return;
  await durablePool.query(
    `UPDATE ${DURABLE_STATE_SCHEMA}.${TICKET_IDEMPOTENCY_TABLE} SET status=$2,http_status=$3,ticket_id=$4,ticket_code=$5,response_json=$6::jsonb,updated_at=NOW() WHERE client_tx_id=$1`,
    [clientTxId,String(status),Number(httpStatus||0),ticket?String(ticket.id||''):null,ticket?String(ticket.code||''):null,JSON.stringify(response||{})]
  );
}
async function releaseTicketTx(clientTxId,requestHash,userId){
  if(!durableReady||!durablePool||durableLeaseLost)return;
  await durablePool.query(`DELETE FROM ${DURABLE_STATE_SCHEMA}.${TICKET_IDEMPOTENCY_TABLE} WHERE client_tx_id=$1 AND request_hash=$2 AND user_id=$3 AND status='PENDING'`,[clientTxId,requestHash,Number(userId)]);
}
function ticketFromTxReplay(db,row){
  if(!row)return null;
  return (db.tickets||[]).find(t=>String(t.clientTxId||t.client_tx_id||t.clientSaleId||'').toLowerCase()===String(row.client_tx_id||'').toLowerCase()||String(t.id)===String(row.ticket_id||'')||String(t.code)===String(row.ticket_code||''))||null;
}
function replayTicketTxResponse(db,row){
  const status=String(row?.status||'');
  const stored=row?.response_json&&typeof row.response_json==='object'?row.response_json:{};
  if(status==='COMPLETE'){
    const ticket=ticketFromTxReplay(db,row);
    const data=ticket?{...ticket,thermal:ticketThermal(ticket,db),displayPlays:collapseTicketPlaysForDisplay(ticket.plays||[])}:(stored.data||null);
    return {status:200,body:{...stored,ok:true,data,idempotent:true,duplicateRequest:true,recovered:true,message:'Venta ya registrada; se devolvió el ticket existente'}};
  }
  const httpStatus=Math.max(400,Math.min(499,Number(row?.http_status||stored?._httpStatus||409)));
  return {status:httpStatus,body:{...stored,ok:false,idempotent:true,replayed:true}};
}

function backupDirPath(){
  const dir=path.join(ROOT,'backups');
  if(!fs.existsSync(dir)) fs.mkdirSync(dir,{recursive:true});
  return dir;
}
function sha256File(file){
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
}
function safeBackupName(value){
  const raw=String(value||'').trim();
  const base=path.basename(raw);
  if(!base || base!==raw || !base.toLowerCase().endsWith('.json')) return '';
  return base;
}
function backupSummary(payload){
  return {
    version:String(payload?.meta?.version||''),
    users:Array.isArray(payload?.users)?payload.users.length:0,
    branches:Array.isArray(payload?.branches)?payload.branches.length:0,
    tickets:Array.isArray(payload?.tickets)?payload.tickets.length:0,
    results:Array.isArray(payload?.results)?payload.results.length:0,
    payments:Array.isArray(payload?.payments)?payload.payments.length:0,
    devices:Array.isArray(payload?.devices)?payload.devices.length:0,
    audit:Array.isArray(payload?.audit)?payload.audit.length:0
  };
}
function validateBackupPayload(payload){
  if(!payload || typeof payload!=='object' || Array.isArray(payload)) return {ok:false,message:'Backup inválido: raíz JSON incorrecta'};
  for(const key of ['users','branches','tickets']){
    if(!Array.isArray(payload[key])) return {ok:false,message:`Backup inválido: falta arreglo ${key}`};
  }
  return {ok:true,summary:backupSummary(payload)};
}
function createBackupSnapshot(db,options={}){
  const dir=backupDirPath();
  const prefix=String(options.prefix||'backup').replace(/[^a-z0-9_-]+/gi,'-');
  const stamp=new Date().toISOString().replace(/[:.]/g,'-');
  const name=`${prefix}-${stamp}.json`;
  const file=path.join(dir,name);
  fs.writeFileSync(file,JSON.stringify(db,null,2));
  const sha256=sha256File(file);
  fs.writeFileSync(file+'.sha256',sha256+'\n');
  const stat=fs.statSync(file);
  return {name,file,sha256,size:stat.size,createdAt:stat.mtime.toISOString(),summary:backupSummary(db)};
}
function backupFileInfo(file){
  const name=path.basename(file);
  const stat=fs.statSync(file);
  const sha256=sha256File(file);
  const sidecar=file+'.sha256';
  const expected=fs.existsSync(sidecar)?String(fs.readFileSync(sidecar,'utf8')).trim().toUpperCase():'';
  let validJson=false, summary=null, parseError='';
  try{
    const payload=JSON.parse(fs.readFileSync(file,'utf8'));
    const validation=validateBackupPayload(payload);
    validJson=validation.ok===true;
    summary=validation.summary||null;
    if(!validation.ok) parseError=validation.message||'Backup inválido';
  }catch(e){ parseError=String(e?.message||e); }
  return {
    name,createdAt:stat.mtime.toISOString(),size:stat.size,sha256,
    integrity:expected?expected===sha256:null,
    integrityStatus:expected?(expected===sha256?'OK':'MISMATCH'):'LEGACY_NO_HASH',
    validJson,parseError,summary
  };
}

function dataRevisionOf(db){ return Number(db?.meta?.dataRevision||0); }
function settingsRevisionOf(db){ return Number(db?.meta?.settingsRevision||0); }
function bumpSettingsRevision(db){ db.meta=db.meta||{}; db.meta.settingsRevision=settingsRevisionOf(db)+1; return db.meta.settingsRevision; }

const wsClients = new Set();
function wsSend(client, type, payload){
  if(!client?.ws || client.ws.readyState !== 1) return;
  try{ client.ws.send(JSON.stringify({ type, payload, at: now() })); }catch{}
}
function wsBroadcast(type, payload, filterFn){
  for(const client of wsClients){
    if(client.ws.readyState === 1 && (!filterFn || filterFn(client))) wsSend(client, type, payload);
  }
}
function isPosLikeClientType(value){return ['pos','apk','android','sunmi'].includes(String(value||'').toLowerCase());}
function wsStats(){
  const list=[...wsClients].filter(c=>c.authenticated && c.ws.readyState===1);
  return {
    total: list.length,
    pos: list.filter(c=>isPosLikeClientType(c.clientType)).length,
    admin: list.filter(c=>c.clientType==='admin').length,
    clients: list.map(c=>({ clientType:c.clientType, userId:c.userId, username:c.username, deviceCode:c.deviceCode, branchId:c.branchId, ownerUserId:c.ownerUserId||null, connectedAt:c.connectedAt }))
  };
}
function wsClientOwnerId(db,client){
  if(!client) return null;
  if(client.ownerUserId) return Number(client.ownerUserId);
  const user=(db.users||[]).find(u=>Number(u.id)===Number(client.userId));
  const owner=subAdminOwnerForUser(db,user)||subAdminOwnerForBranch(db,client.branchId);
  return owner?Number(owner.id):null;
}
function wsStatsForAuth(db,auth){
  if(!auth||isSuperAdmin(auth)) return wsStats();
  const owner=isSubAdmin(auth)?auth.user:subAdminOwnerForUser(db,auth.user);
  const ownerId=Number(owner?.id||0);
  const list=[...wsClients].filter(c=>c.authenticated&&c.ws.readyState===1&&ownerId&&wsClientOwnerId(db,c)===ownerId);
  return {
    total:list.length,
    pos:list.filter(c=>isPosLikeClientType(c.clientType)).length,
    admin:list.filter(c=>c.clientType==='admin').length,
    clients:list.map(c=>({clientType:c.clientType,userId:c.userId,username:c.username,deviceCode:c.deviceCode,branchId:c.branchId,connectedAt:c.connectedAt}))
  };
}

function adminPanelActive(){
  const s=wsStats();
  return Number(s.admin||0)>0;
}
function adminPanelRequiredPayload(){
  return {ok:false,code:'ADMIN_PANEL_NOT_ACTIVE',message:'Sistema administrador no iniciado. Abra el panel principal e inicie sesión para activar el APK/POS.',data:{serverTime:now(),adminActive:false,requiresAdminLogin:true}};
}
function wsNotifyUser(userId, type, payload){
  wsBroadcast(type, payload, c=>c.userId===Number(userId));
}
function wsNotifyDevice(deviceCode, type, payload){
  if(!deviceCode) return;
  wsBroadcast(type, payload, c=>String(c.deviceCode).toLowerCase()===String(deviceCode).toLowerCase());
}
function posDesignWsPayload(settings){
  const s=settings||{};
  return {posTheme:s.posTheme,presetName:s.presetName,apkLayoutMode:s.apkLayoutMode,brandTitle:s.brandTitle,ticketFooter:s.ticketFooter,primaryColor:s.primaryColor,bgColor:s.bgColor,cardColor:s.cardColor,textColor:s.textColor,keyColor:s.keyColor,uiScale:s.uiScale,keyboardHeight:s.keyboardHeight,keyboardFontSize:s.keyboardFontSize,buttonSpacing:s.buttonSpacing,previewHeight:s.previewHeight,borderRadius:s.borderRadius,inputHeight:s.inputHeight,maxWidth:s.maxWidth,lotteryColumns:s.lotteryColumns,buttonFontSize:s.buttonFontSize,keyRoundness:s.keyRoundness,showSubTitle:s.showSubTitle,ticketPrintFontSize:s.ticketPrintFontSize};
}
function wsNotifyPos(type, payload, branchId){
  wsBroadcast(type, payload, c=>isPosLikeClientType(c.clientType) && (!branchId || Number(c.branchId)===Number(branchId)));
}
function wsNotifyAdmins(type, payload){
  let db=null;try{db=readDb()}catch{}
  const explicitOwner=Number(payload?.workspaceOwnerId||payload?.ownerUserId||payload?.managedByUserId||0);
  let inferredOwner=explicitOwner;
  if(!inferredOwner&&db){
    if(payload?.userId){
      const user=(db.users||[]).find(u=>Number(u.id)===Number(payload.userId));
      inferredOwner=Number((subAdminOwnerForUser(db,user)||{}).id||0);
    }
    if(!inferredOwner&&payload?.branchId) inferredOwner=Number((subAdminOwnerForBranch(db,payload.branchId)||{}).id||0);
    if(!inferredOwner&&payload?.id&&String(type||'').startsWith('device')){
      const device=(db.devices||[]).find(d=>Number(d.id)===Number(payload.id));
      inferredOwner=Number((subAdminOwnerForDevice(db,device)||{}).id||0);
    }
  }
  wsBroadcast(type,payload,c=>{
    if(c.clientType!=='admin') return false;
    if(!db) return !inferredOwner;
    const user=(db.users||[]).find(u=>Number(u.id)===Number(c.userId));
    if(user&&isSuperAdminRole(db,user.roleId)){
      // H43 HF2: las solicitudes propiedad de un subadministrador no se envían
      // al buzón normal del Master. El Master conserva supervisión global desde
      // Dispositivos y puede intervenir solo mediante una acción forzada explícita.
      if(payload?.ownerOnly===true&&inferredOwner) return payload?.masterForce===true;
      return true;
    }
    if(!inferredOwner) return false;
    return wsClientOwnerId(db,c)===inferredOwner;
  });
}
function wsEmitSyncRefresh(branchId,dbSnapshot=null,extra={}){
  let live=dbSnapshot;
  if(!live){try{live=readDb()}catch{live=null}}
  const syncStatus=resultSyncStatus(live);
  const payload={reason:'sync:refresh',serverTime:now(),dataRevision:dataRevisionOf(live),settingsRevision:settingsRevisionOf(live),resultRevision:resultRevisionOf(live),lastResultSyncAt:live?.settings?.lastResultSyncAt||null,nextResultSyncAt:syncStatus.nextSyncAt,lastResultSyncError:syncStatus.lastError,lastResultSourceUsed:syncStatus.lastSourceUsed,resultSync:syncStatus,...(extra||{})};
  const ownerId=Number(extra?.workspaceOwnerId||0);
  if(ownerId&&live){
    const branches=new Set((live.branches||[]).filter(b=>Number(b.managedByUserId)===ownerId).map(b=>Number(b.id)));
    wsBroadcast('sync:refresh',payload,c=>isPosLikeClientType(c.clientType)&&branches.has(Number(c.branchId)));
  }else wsNotifyPos('sync:refresh', payload, branchId);
  wsNotifyAdmins('sync:refresh', payload);
}
function wsEmitForceLogout(target){
  const payload={ forceLogout:true, code:target.code||'FORCE_LOGOUT', message:target.message||'Acceso bloqueado por el administrador' };
  if(target.userId) wsNotifyUser(target.userId, 'force_logout', payload);
  if(target.deviceCode) wsNotifyDevice(target.deviceCode, 'force_logout', payload);
}
function wsEmitTicket(event, ticket){
  const payload={ event, code:ticket?.code, branchId:ticket?.branchId, status:ticket?.status, total:ticket?.total };
  wsNotifyPos('ticket:update', payload, ticket?.branchId);
  wsNotifyAdmins('ticket:update', payload);
}
function wsAuthFromToken(db, token){
  if(!token) return null;
  migrateStoredSessions(db);
  const session=(db.sessions||[]).find(s=>sessionMatchesToken(s,token)&&sessionIsAlive(s));
  if(!session) return null;
  const user=db.users.find(u=>u.id===session.userId && u.active && !u.blocked);
  if(!user) return null;
  const role=db.roles.find(r=>r.id===user.roleId);
  touchSession(db,session);
  return { session, user, role };
}
function wsAuthFromTokenHash(db,tokenHash){
  const hash=String(tokenHash||'');
  if(!hash) return null;
  migrateStoredSessions(db);
  const session=(db.sessions||[]).find(s=>sessionIsAlive(s)&&timingSafeStringEqual(String(s.tokenHash||''),hash));
  if(!session) return null;
  const user=(db.users||[]).find(u=>Number(u.id)===Number(session.userId)&&u.active!==false&&!u.blocked);
  if(!user) return null;
  const role=(db.roles||[]).find(r=>Number(r.id)===Number(user.roleId));
  touchSession(db,session);
  return {session,user,role};
}

async function send(res,status,data){
  let responseStatus=status;
  let responseData=data;
  const context=requestPersistenceContext.getStore();
  const successfulMutation=!!context?.persistenceRequested&&responseStatus>=200&&responseStatus<300;
  if(successfulMutation){
    try{
      if(DURABLE_POSTGRES_REQUIRED&&!durableReady) throw new Error('PostgreSQL permanente no está disponible');
      const persistence=await verifyDurableStateWrite(context.expectedRevision,context.expectedChecksum);
      if(responseData&&typeof responseData==='object'&&!Array.isArray(responseData)) responseData={...responseData,persistence};
    }catch(error){
      durableLastError=String(error?.message||error);
      responseStatus=503;
      responseData={ok:false,code:'DURABLE_PERSISTENCE_NOT_CONFIRMED',message:'El cambio no se confirmó como permanente en PostgreSQL. Intente nuevamente.',detail:durableLastError};
    }
  }
  res.statusCode=responseStatus;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store, no-cache, must-revalidate');
  res.end(JSON.stringify(responseData));
}

function httpRequestError(statusCode,code,message){const error=new Error(message);error.statusCode=statusCode;error.code=code;return error}
function readBody(req,maxBytes=REQUEST_BODY_MAX_BYTES){
  return new Promise((resolve,reject)=>{
    const declared=Number(req.headers['content-length']||0);
    if(Number.isFinite(declared)&&declared>maxBytes){
      req.resume();
      return reject(httpRequestError(413,'REQUEST_BODY_TOO_LARGE',`La solicitud supera el límite de ${maxBytes} bytes`));
    }
    const chunks=[];let total=0,settled=false;
    const fail=error=>{if(settled)return;settled=true;reject(error)};
    req.on('data',chunk=>{
      if(settled)return;
      const data=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);
      total+=data.length;
      if(total>maxBytes){
        req.resume();
        return fail(httpRequestError(413,'REQUEST_BODY_TOO_LARGE',`La solicitud supera el límite de ${maxBytes} bytes`));
      }
      chunks.push(data);
    });
    req.on('error',error=>fail(error));
    req.on('end',()=>{
      if(settled)return;settled=true;
      const text=Buffer.concat(chunks,total).toString('utf8').trim();
      if(!text)return resolve({});
      try{return resolve(JSON.parse(text))}
      catch{return reject(httpRequestError(400,'INVALID_JSON','El cuerpo de la solicitud no contiene JSON válido'))}
    });
  });
}
function parseDatesList(raw){
  if(raw===undefined||raw===null||raw==='') return [];
  const parts=Array.isArray(raw)?raw:String(raw).split(/[,;\s]+/);
  return [...new Set(parts.map(s=>String(s||'').trim()).filter(s=>/^\d{4}-\d{2}-\d{2}$/.test(s)))].sort();
}
function parseDatesFromBody(b,...keys){
  for(const k of keys){
    if(b[k]!==undefined&&b[k]!==null&&b[k]!==''){
      const list=parseDatesList(b[k]);
      if(list.length) return list;
    }
  }
  return [];
}
function parseDatesFromQuery(url,...keys){
  const parts=[];
  for(const k of keys){
    const v=url.searchParams.get(k);
    if(v) parts.push(v);
    url.searchParams.getAll(k).forEach(x=>parts.push(x));
  }
  return parseDatesList(parts.join(','));
}
function systemDateKey(value,db){
  const d=new Date(value);
  if(Number.isNaN(d.getTime())) return '';
  const shifted=new Date(d.getTime()+systemUtcOffsetMinutes(db)*60000);
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth()+1).padStart(2,'0')}-${String(shifted.getUTCDate()).padStart(2,'0')}`;
}
function formatSystemDateTime(value,db){
  const d=new Date(value);
  if(Number.isNaN(d.getTime())) return '';
  try{
    return new Intl.DateTimeFormat('es-DO',{
      timeZone:systemTimeZone(db),year:'numeric',month:'2-digit',day:'2-digit',
      hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true
    }).format(d);
  }catch{
    const shifted=new Date(d.getTime()+systemUtcOffsetMinutes(db)*60000);
    return `${String(shifted.getUTCDate()).padStart(2,'0')}/${String(shifted.getUTCMonth()+1).padStart(2,'0')}/${shifted.getUTCFullYear()} ${String(shifted.getUTCHours()).padStart(2,'0')}:${String(shifted.getUTCMinutes()).padStart(2,'0')}:${String(shifted.getUTCSeconds()).padStart(2,'0')}`;
  }
}
function ticketOnDates(t,dates,db){
  if(!dates.length) return true;
  return dates.includes(systemDateKey(t.createdAt,db));
}
function resultOnDates(r,dates){
  if(!dates.length) return true;
  return dates.includes(String(r.date||''));
}
function ticketDateKey(ticket,db){
  return systemDateKey(ticket?.createdAt,db) || String(ticket?.createdAt||'').slice(0,10);
}
function resultDrawIdentity(r){
  const time=normalizeDrawTime(r?.drawTime||r?.time||'');
  if(time) return `time:${time}`;
  const slug=normalizeImportedLotteryKey(r?.drawSlug||'');
  if(slug) return `slug:${slug}`;
  const drawName=normalizeImportedLotteryKey(r?.drawName||'');
  const lotteryName=normalizeImportedLotteryKey(r?.lottery||'');
  if(drawName&&drawName!==lotteryName) return `name:${drawName}`;
  return 'default';
}
function resultIdentityKey(r){
  return `${Number(r?.lotteryId||0)}|${String(r?.date||'')}|${resultDrawIdentity(r)}`;
}
function sameResultDraw(a,b){
  if(Number(a?.lotteryId||0)!==Number(b?.lotteryId||0)) return false;
  if(String(a?.date||'')!==String(b?.date||'')) return false;
  const at=normalizeDrawTime(a?.drawTime||a?.time||''), bt=normalizeDrawTime(b?.drawTime||b?.time||'');
  if(at&&bt) return at===bt;
  const as=normalizeImportedLotteryKey(a?.drawSlug||''), bs=normalizeImportedLotteryKey(b?.drawSlug||'');
  if(as&&bs) return as===bs;
  const an=normalizeImportedLotteryKey(a?.drawName||''), bn=normalizeImportedLotteryKey(b?.drawName||'');
  if(an&&bn) return an===bn;
  // Compatibilidad con resultados antiguos sin hora/nombre: solo se consideran el mismo sorteo
  // cuando ambos carecen de identidad específica. Esto evita mezclar sorteos horarios.
  return resultDrawIdentity(a)==='default'&&resultDrawIdentity(b)==='default';
}
function resultNumbers(r){
  return [cleanNumber(r?.first||''),cleanNumber(r?.second||''),cleanNumber(r?.third||'')];
}
function sameResultNumbers(a,b){
  const x=resultNumbers(a), y=resultNumbers(b);
  return x[0]===y[0] && x[1]===y[1] && x[2]===y[2];
}
function paidTicketsDependingOnResult(db,result){
  const lid=Number(result?.lotteryId||0), date=String(result?.date||'');
  return (db.tickets||[]).filter(t=>{
    if(String(t.status||'').toUpperCase()!=='PAGADO') return false;
    if(ticketDateKey(t,db)!==date) return false;
    return (t.plays||[]).some(p=>Number(p.lotteryId)===lid || Number(p.linkedLotteryId||p.lotteryId2||0)===lid);
  });
}
function pushResultHistory(db,item,reason,actor='system'){
  db.resultHistory ||= [];
  db.resultHistory.unshift({id:uid(),reason,actor,archivedAt:now(),result:{...item}});
  db.resultHistory=db.resultHistory.slice(0,1000);
}
function resultRegisteredAt(result){
  return String(result?.registeredAt||result?.createdAt||result?.publishedAt||result?.sourceImportedAt||now());
}
function resultLedgerSnapshot(result){
  const registeredAt=resultRegisteredAt(result);
  return {
    resultId:result?.id??null,
    lotteryId:Number(result?.lotteryId||0),lottery:String(result?.lottery||''),
    date:String(result?.date||''),drawTime:normalizeDrawTime(result?.drawTime||''),
    drawName:String(result?.drawName||''),drawSlug:String(result?.drawSlug||''),
    drawKey:resultDrawIdentity(result),first:String(result?.first||''),second:String(result?.second||''),third:String(result?.third||''),fourth:String(result?.fourth||''),
    source:String(result?.source||''),sourceId:result?.sourceId??null,sourceName:String(result?.sourceName||''),
    registeredAt,registeredDate:String(result?.registeredDate||''),publishedAt:String(result?.publishedAt||''),
    revision:Number(result?.revision||1)
  };
}
function appendResultLedger(db,result,event='REGISTERED',actor='system',meta={}){
  db.resultLedger ||= [];
  const snapshot=resultLedgerSnapshot(result);
  if(!snapshot.registeredDate) snapshot.registeredDate=systemDateKey(snapshot.registeredAt,db)||String(snapshot.registeredAt).slice(0,10);
  const dedupeKey=[event,snapshot.resultId,snapshot.lotteryId,snapshot.date,snapshot.drawKey,snapshot.first,snapshot.second,snapshot.third].join('|');
  const existing=db.resultLedger.find(x=>String(x.dedupeKey||'')===dedupeKey);
  if(existing){existing.lastSeenAt=now();return existing;}
  const item={id:uid(),event:String(event||'REGISTERED'),actor:String(actor||'system'),recordedAt:now(),dedupeKey,...snapshot,meta:meta&&typeof meta==='object'?meta:{}};
  db.resultLedger.unshift(item);
  db.resultLedger=db.resultLedger.slice(0,20000);
  return item;
}
function ensureResultLedgerV189(db){
  db.resultLedger ||= [];
  db.settings ||= {};
  if(Number(db.settings.resultLedgerVersion||0)>=189) return {migrated:0,normalized:0};
  let migrated=0,normalized=0;
  for(const result of (db.results||[])){
    const registeredAt=resultRegisteredAt(result);
    if(!result.registeredAt){result.registeredAt=registeredAt;normalized++;}
    if(!result.registeredDate){result.registeredDate=systemDateKey(registeredAt,db)||String(registeredAt).slice(0,10);normalized++;}
    if(!result.drawKey){result.drawKey=resultDrawIdentity(result);normalized++;}
    if(!result.lastSeenAt){result.lastSeenAt=result.sourceLastSeenAt||registeredAt;normalized++;}
    const exists=db.resultLedger.some(x=>String(x.resultId)===String(result.id)&&['REGISTERED','MIGRATED'].includes(String(x.event||'')));
    if(!exists){appendResultLedger(db,result,'MIGRATED','v189-migration',{fromExistingResult:true});migrated++;}
  }
  db.settings.resultLedgerVersion=189;
  return {migrated,normalized};
}
function bumpResultRevision(db){
  db.meta ||= {};
  db.meta.resultRevision=Number(db.meta.resultRevision||0)+1;
  return db.meta.resultRevision;
}
function resultRevisionOf(db){return Number(db?.meta?.resultRevision||0);}
function pushResultConflict(db,candidate,existing,reason,actor='system'){
  db.resultConflicts ||= [];
  const conflict={id:uid(),key:resultIdentityKey(candidate),reason,actor,createdAt:now(),candidate:{...candidate},existing:(existing||[]).map(x=>({...x})),status:'PENDIENTE'};
  db.resultConflicts.unshift(conflict);
  db.resultConflicts=db.resultConflicts.slice(0,500);
  return conflict;
}

function sourceRefText(value){
  return value===undefined||value===null?'':String(value).trim();
}
function uniqueStringList(values){
  const out=[];
  const visit=(value)=>{
    if(Array.isArray(value)){ value.forEach(visit); return; }
    const clean=sourceRefText(value);
    if(clean&&!out.includes(clean)) out.push(clean);
  };
  visit(values);
  return out;
}
function resultSourceIds(result){
  return uniqueStringList([result?.sourceId,result?.sourceIds||[]]);
}
function resultSourceNames(result){
  const direct=String(result?.source||'').trim();
  return uniqueStringList([
    result?.sourceName,
    result?.sourceNames||[],
    direct.toLowerCase()==='manual'?'':direct
  ]);
}
function applyResultProvenance(target,incoming){
  const ids=uniqueStringList([resultSourceIds(target),resultSourceIds(incoming)]);
  const names=uniqueStringList([resultSourceNames(target),resultSourceNames(incoming)]);
  if(ids.length){target.sourceIds=ids;target.sourceId=ids[0];}
  else{delete target.sourceIds;delete target.sourceId;}
  if(names.length){
    target.sourceNames=names;target.sourceName=names[0];
    if(String(target.source||'').toLowerCase()!=='manual') target.source=names[0];
  }
  if(incoming?.sourceType) target.sourceType=incoming.sourceType;
  if(incoming?.sourceImportedAt) target.sourceImportedAt=incoming.sourceImportedAt;
  target.sourceLastSeenAt=now();
  return target;
}
function normalizeImportedLotteryKey(value){
  return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
function safeImportedLotteryName(value){
  const name=String(value||'').replace(/\s+/g,' ').trim().slice(0,80);
  const key=normalizeImportedLotteryKey(name);
  if(!key||key.length<2||/^\d+$/.test(key)||/^https?:/i.test(name)) return '';
  if(['resultado','resultados','data','latest','api'].includes(key)) return '';
  return name;
}
function lotterySourceIds(lottery){
  return uniqueStringList([lottery?.sourceId,lottery?.sourceIds||[]]);
}
function ensureSourceLottery(db,rawName,source){
  db.lotteries ||= [];
  const name=safeImportedLotteryName(rawName);
  if(!name) return null;
  const key=normalizeImportedLotteryKey(name);
  let lottery=(db.lotteries||[]).find(item=>normalizeImportedLotteryKey(item.name)===key);
  const sourceId=sourceRefText(source?.id);
  const sourceName=String(source?.name||'').trim();
  if(lottery){
    if(sourceId){lottery.sourceIds=uniqueStringList([lotterySourceIds(lottery),sourceId]);lottery.sourceId=lottery.sourceIds[0];}
    if(sourceName){lottery.sourceNames=uniqueStringList([lottery.sourceNames||[],sourceName]);lottery.sourceName=lottery.sourceNames[0];}
    return lottery;
  }
  if(source?.autoCreateLotteries===false) return null;
  lottery={
    id:uid(),name,group:'Importadas por fuentes',active:true,
    openTime:'00:00',closeTime:'23:59',
    allowedTypes:['directo','pale','superpale','tripleta'],
    maxByNumber:0,autoCreatedFromSource:true,
    sourceId:sourceId||null,sourceIds:sourceId?[sourceId]:[],
    sourceName:sourceName||'Fuente automática',sourceNames:sourceName?[sourceName]:[],
    createdAt:now()
  };
  db.lotteries.push(lottery);
  audit(db,'LOTTERY_AUTO_CREATE_SOURCE',`${lottery.name} · fuente ${sourceName||sourceId||'automática'}`,'sistema');
  return lottery;
}
function resultBelongsToSource(db,result,source){
  const sourceId=sourceRefText(source?.id);
  const ids=resultSourceIds(result);
  if(sourceId&&ids.includes(sourceId)) return true;
  if(ids.length) return false;
  const current=String(result?.sourceName||result?.source||'').trim().toLowerCase();
  const name=String(source?.name||'').trim().toLowerCase();
  const sourceUrl=String(source?.url||'').trim().toLowerCase();
  if(name&&current===name) return true;
  if(sourceUrl&&current===sourceUrl) return true;
  if(String(source?.type||'').toLowerCase()==='dgii-rd'&&['dgiiapicloud-rd','dgii-rd'].includes(current)){
    return !(db.resultSources||[]).some(other=>String(other.id)!==sourceId&&String(other.type||'').toLowerCase()==='dgii-rd');
  }
  return false;
}
function automaticResultHasLiveSource(db,result){
  if(String(result?.source||'').trim().toLowerCase()==='manual') return true;
  const sources=db.resultSources||[];
  const ids=resultSourceIds(result);
  if(ids.length) return ids.some(id=>sources.some(source=>String(source.id)===id));
  const current=String(result?.sourceName||result?.source||'').trim().toLowerCase();
  if(!current) return false;
  if(sources.some(source=>String(source.name||'').trim().toLowerCase()===current||String(source.url||'').trim().toLowerCase()===current)) return true;
  return ['dgiiapicloud-rd','dgii-rd'].includes(current)&&sources.some(source=>String(source.type||'').toLowerCase()==='dgii-rd');
}
function recalcAfterRemovedResults(db,removedResults){
  if(!removedResults.length) return {reset:0,recalculated:0};
  const keys=new Set(removedResults.map(result=>`${Number(result.lotteryId)}|${String(result.date||'')}`));
  let reset=0;
  for(const ticket of (db.tickets||[])){
    const status=String(ticket.status||'').toUpperCase();
    if(['ANULADO','CANCELADO','PAGADO','FRAUDE'].includes(status)||ticket.prizeCanceled===true) continue;
    const date=ticketDateKey(ticket,db);
    const affected=(ticket.plays||[]).some(play=>
      keys.has(`${Number(play.lotteryId)}|${date}`)||
      keys.has(`${Number(play.linkedLotteryId||play.lotteryId2||0)}|${date}`)
    );
    if(!affected) continue;
    ticket.status='PENDIENTE';ticket.prize=0;ticket.updatedAt=now();reset++;
  }
  return {reset,recalculated:recalcAllTicketsWithResults(db)};
}
function removeAutomaticResultsSafely(db,candidates,reason,actor){
  const ids=new Set((candidates||[]).map(item=>String(item.id)));
  const kept=[],removed=[],paidProtected=[];
  for(const result of (db.results||[])){
    if(!ids.has(String(result.id))){kept.push(result);continue;}
    const paid=paidTicketsDependingOnResult(db,result);
    if(paid.length){
      result.sourceOrphaned=true;result.requiresMasterReview=true;result.sourceOrphanedAt=result.sourceOrphanedAt||now();
      if(!result.sourceProtectionConflictId){
        const conflict=pushResultConflict(db,result,[result],`${reason}: ${paid.length} ticket(s) pagado(s) dependen del resultado`,actor);
        conflict.type='SOURCE_RESULT_DELETE_PAID_PROTECTED';
        result.sourceProtectionConflictId=conflict.id;
      }
      paidProtected.push({resultId:result.id,lotteryId:result.lotteryId,date:result.date,paidTickets:paid.length});
      kept.push(result);continue;
    }
    pushResultHistory(db,result,reason,actor);removed.push(result);
  }
  db.results=kept;
  return {removed,paidProtected,...recalcAfterRemovedResults(db,removed)};
}
function cleanupUnusedSourceLotteries(db,removedSourceId=''){
  const sourceId=sourceRefText(removedSourceId),removed=[],protectedItems=[],kept=[];
  for(const lottery of (db.lotteries||[])){
    let ids=lotterySourceIds(lottery);
    if(sourceId){
      if(!ids.includes(sourceId)){kept.push(lottery);continue;}
      ids=ids.filter(id=>id!==sourceId);
      if(ids.length){lottery.sourceIds=ids;lottery.sourceId=ids[0];kept.push(lottery);continue;}
      delete lottery.sourceIds;delete lottery.sourceId;
    }else if(ids.some(id=>(db.resultSources||[]).some(source=>String(source.id)===id))){
      kept.push(lottery);continue;
    }
    const hasResults=(db.results||[]).some(result=>Number(result.lotteryId)===Number(lottery.id));
    const hasTickets=(db.tickets||[]).some(ticket=>(ticket.plays||[]).some(play=>Number(play.lotteryId)===Number(lottery.id)||Number(play.linkedLotteryId||play.lotteryId2||0)===Number(lottery.id)));
    if(lottery.autoCreatedFromSource===true&&!hasResults&&!hasTickets){removed.push(lottery);continue;}
    if(lottery.autoCreatedFromSource===true){lottery.sourceOrphaned=true;lottery.sourceOrphanedAt=lottery.sourceOrphanedAt||now();protectedItems.push(lottery);}
    kept.push(lottery);
  }
  db.lotteries=kept;
  return {removedLotteries:removed.length,protectedLotteries:protectedItems.length};
}
function cleanupDeletedResultSource(db,source,actor){
  const sourceId=sourceRefText(source?.id);
  const removedName=String(source?.name||'').trim().toLowerCase();
  const candidates=[];let detached=0;
  for(const result of (db.results||[])){
    if(String(result.source||'').trim().toLowerCase()==='manual'||!resultBelongsToSource(db,result,source)) continue;
    const originalIds=resultSourceIds(result);
    if(originalIds.length){
      const ids=originalIds.filter(id=>id!==sourceId);
      if(ids.length){
        const liveNames=ids.map(id=>(db.resultSources||[]).find(item=>String(item.id)===id)?.name||'').filter(Boolean);
        result.sourceIds=ids;result.sourceId=ids[0];
        result.sourceNames=uniqueStringList(liveNames);
        result.sourceName=result.sourceNames[0]||result.sourceName||result.source;
        result.source=result.sourceName;
        result.sourceDetachedAt=now();detached++;continue;
      }
      candidates.push(result);continue;
    }
    const names=resultSourceNames(result).filter(name=>String(name).trim().toLowerCase()!==removedName);
    if(names.length){
      const backedByLiveSource=names.some(name=>(db.resultSources||[]).some(item=>String(item.name||'').trim().toLowerCase()===String(name).trim().toLowerCase()));
      if(backedByLiveSource){
        result.sourceNames=names;result.sourceName=names[0];result.source=names[0];
        result.sourceDetachedAt=now();detached++;continue;
      }
    }
    candidates.push(result);
  }
  const cleaned=removeAutomaticResultsSafely(db,candidates,'RESULT_SOURCE_DELETED',actor);
  return {
    detached,removedResults:cleaned.removed.length,protectedPaidResults:cleaned.paidProtected.length,
    resetTickets:cleaned.reset,recalculatedTickets:cleaned.recalculated,
    ...cleanupUnusedSourceLotteries(db,sourceId)
  };
}
function cleanupOrphanResults(db,actor){
  const candidates=(db.results||[]).filter(result=>String(result.source||'').trim().toLowerCase()!=='manual'&&!automaticResultHasLiveSource(db,result));
  const cleaned=removeAutomaticResultsSafely(db,candidates,'RESULT_ORPHAN_SOURCE_CLEANUP',actor);
  return {
    found:candidates.length,removedResults:cleaned.removed.length,protectedPaidResults:cleaned.paidProtected.length,
    resetTickets:cleaned.reset,recalculatedTickets:cleaned.recalculated,
    ...cleanupUnusedSourceLotteries(db,'')
  };
}
async function synchronizeSingleResultSource(db,source,authUser){
  try{
    const result=await importFromSource(db,source,authUser);
    source.lastRunAt=now();source.lastImported=Number(result?.imported||0);
    source.lastCorrected=Number(result?.corrected||0);source.lastConflicts=Number(result?.conflicts||0);
    if(result?.ok===false){source.lastStatus='ERROR';source.lastError=String(result.message||result.error||'Error de sincronización');}
    else{source.lastStatus=Number(result?.conflicts||0)>0?'CONFLICTO':(Number(result?.recognized||0)>0?'OK':'SIN_RESULTADOS');source.lastError='';}
    return result;
  }catch(error){
    source.lastRunAt=now();source.lastStatus='ERROR';source.lastError=String(error?.message||error);
    return {ok:false,source:source.name,imported:0,corrected:0,conflicts:0,recognized:0,touched:0,message:source.lastError};
  }
}

function upsertOfficialResult(db,candidate,actor='system'){
  db.results ||= [];
  ensureResultLedgerV189(db);
  const lid=Number(candidate?.lotteryId||0), date=String(candidate?.date||'');
  if(!lid || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return {ok:false,action:'invalid',touched:0,message:'Resultado sin lotería/fecha válida'};
  const registeredAt=resultRegisteredAt(candidate);
  const incoming={...candidate,lotteryId:lid,date,drawTime:normalizeDrawTime(candidate?.drawTime||candidate?.time||''),first:formatNumber(candidate.first,'directo'),second:candidate.second?formatNumber(candidate.second,'directo'):'',third:candidate.third?formatNumber(candidate.third,'directo'):''};
  if(!incoming.first) return {ok:false,action:'invalid',touched:0,message:'Resultado sin primer premio'};
  incoming.registeredAt=registeredAt;
  incoming.registeredDate=String(candidate?.registeredDate||systemDateKey(registeredAt,db)||registeredAt.slice(0,10));
  incoming.drawKey=resultDrawIdentity(incoming);
  incoming.lastSeenAt=now();
  const sameDay=(db.results||[]).filter(x=>Number(x.lotteryId)===lid && String(x.date||'')===date);
  let sameDraw=sameDay.filter(x=>sameResultDraw(x,incoming));
  // Migración conservadora: un único resultado antiguo sin identidad puede adoptar la hora/nombre
  // del primer resultado sincronizado de ese día. Nunca se hace si ya existen varios sorteos.
  if(!sameDraw.length&&sameDay.length===1&&resultDrawIdentity(sameDay[0])==='default'&&resultDrawIdentity(incoming)!=='default') sameDraw=[sameDay[0]];
  const exact=sameDraw.find(x=>sameResultNumbers(x,incoming));
  if(exact){
    exact.publishedAt=exact.publishedAt||exact.createdAt||incoming.publishedAt||incoming.createdAt||now();
    if(!exact.drawTime && incoming.drawTime) exact.drawTime=incoming.drawTime;
    if(!exact.drawName && incoming.drawName) exact.drawName=incoming.drawName;
    if(!exact.drawSlug && incoming.drawSlug) exact.drawSlug=incoming.drawSlug;
    exact.drawKey=resultDrawIdentity(exact);
    exact.registeredAt=exact.registeredAt||exact.createdAt||incoming.registeredAt;
    exact.registeredDate=exact.registeredDate||systemDateKey(exact.registeredAt,db)||String(exact.registeredAt).slice(0,10);
    exact.lastSeenAt=now();
    applyResultProvenance(exact,incoming);
    return {ok:true,action:'duplicate',result:exact,touched:0,recognized:1};
  }
  if(sameDraw.length){
    const paid=paidTicketsDependingOnResult(db,incoming);
    const reason=paid.length?`Resultado diferente: ${paid.length} ticket(s) pagado(s) dependen del resultado`:'Resultado diferente detectado entre fuentes. Requiere revisión del Master';
    const identity=resultIdentityKey(incoming);
    const existingPending=(db.resultConflicts||[]).find(x=>x.status==='PENDIENTE'&&x.key===identity&&sameResultNumbers(x.candidate,incoming));
    const conflict=existingPending||pushResultConflict(db,{...incoming,requiresMasterReview:true},sameDraw,reason,actor);
    conflict.type='RESULT_MISMATCH';conflict.paidAffected=paid.length;conflict.lastSeenAt=now();conflict.sourceIds=uniqueStringList([conflict.sourceIds||[],resultSourceIds(incoming)]);conflict.sourceNames=uniqueStringList([conflict.sourceNames||[],resultSourceNames(incoming)]);
    if(!existingPending) bumpResultRevision(db);
    return {ok:false,action:'conflict',conflict:true,paidAffected:paid.length,conflictId:conflict.id,touched:0,recognized:1,message:reason};
  }
  incoming.id=incoming.id||uid();
  incoming.createdAt=incoming.createdAt||now();
  incoming.publishedAt=incoming.publishedAt||incoming.createdAt;
  incoming.revision=Number(incoming.revision||1);
  db.results.unshift(incoming);
  appendResultLedger(db,incoming,'REGISTERED',actor,{automatic:String(incoming.source||'').toLowerCase()!=='manual'});
  bumpResultRevision(db);
  const touched=recalcTickets(db,incoming);
  return {ok:true,action:'inserted',result:incoming,touched,recognized:1};
}
function canonicalResultsList(db){
  ensureResultLedgerV189(db);
  const sorted=[...(db.results||[])].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.drawTime||'').localeCompare(String(a.drawTime||''))||new Date(b.registeredAt||b.createdAt||0)-new Date(a.registeredAt||a.createdAt||0));
  const seen=new Set(), out=[];
  for(const r of sorted){
    const k=resultIdentityKey(r); if(seen.has(k)) continue; seen.add(k); out.push(r);
  }
  return out;
}
function dateInInclusiveRange(value,from,to){
  const v=String(value||'');
  if(from&&v<String(from)) return false;
  if(to&&v>String(to)) return false;
  return true;
}
function resultSearchFiltersFromUrl(url){
  const exact=String(url.searchParams.get('date')||'').trim();
  const from=String(url.searchParams.get('from')||exact||'').trim();
  const to=String(url.searchParams.get('to')||exact||'').trim();
  const registeredExact=String(url.searchParams.get('registeredDate')||'').trim();
  const registeredFrom=String(url.searchParams.get('registeredFrom')||registeredExact||'').trim();
  const registeredTo=String(url.searchParams.get('registeredTo')||registeredExact||'').trim();
  const lotteryId=String(url.searchParams.get('lotteryId')||'all');
  const includeHistory=['1','true','yes','si'].includes(String(url.searchParams.get('includeHistory')||'').toLowerCase());
  const limit=Math.max(1,Math.min(5000,Number(url.searchParams.get('limit')||1000)));
  return {from,to,registeredFrom,registeredTo,lotteryId,includeHistory,limit};
}
function filterCurrentResultsV189(db,filters){
  return canonicalResultsList(db).filter(r=>{
    if(filters.lotteryId!=='all'&&String(r.lotteryId)!==filters.lotteryId) return false;
    if(!dateInInclusiveRange(r.date,filters.from,filters.to)) return false;
    const reg=String(r.registeredDate||systemDateKey(resultRegisteredAt(r),db)||'');
    return dateInInclusiveRange(reg,filters.registeredFrom,filters.registeredTo);
  }).slice(0,filters.limit);
}
function filterResultLedgerV189(db,filters){
  ensureResultLedgerV189(db);
  return (db.resultLedger||[]).filter(r=>{
    if(filters.lotteryId!=='all'&&String(r.lotteryId)!==filters.lotteryId) return false;
    if(!dateInInclusiveRange(r.date,filters.from,filters.to)) return false;
    const reg=String(r.registeredDate||systemDateKey(r.recordedAt||r.registeredAt,db)||'');
    return dateInInclusiveRange(reg,filters.registeredFrom,filters.registeredTo);
  }).slice(0,filters.limit);
}
function migrateLegacyResultMappings(db){
  let remapped=0,deduped=0,recalculated=0;
  db.resultHistory ||= [];
  const lots=db.lotteries||[];
  const byName=(name)=>lots.find(l=>String(l.name||'').toLowerCase()===String(name||'').toLowerCase());
  const ganaMas=byName('Gana Más');
  const nacional=byName('Nacional')||byName('Lotería Nacional');
  for(const r of (db.results||[])){
    const dn=String(r.drawName||'').toLowerCase();
    let target=null;
    if(dn.includes('gana más')||dn.includes('gana mas')) target=ganaMas;
    else if(dn.includes('nacional noche')||dn==='lotería nacional'||dn==='loteria nacional') target=nacional;
    if(target && Number(r.lotteryId)!==Number(target.id)){
      const paid=paidTicketsDependingOnResult(db,{lotteryId:r.lotteryId,date:r.date});
      if(paid.length) continue;
      pushResultHistory(db,r,'LEGACY_DRAW_REMAP','migration-v169');
      r.lotteryId=target.id; r.lottery=target.name; r.migratedAt=now(); r.migratedBy='v169'; remapped++;
    }
  }
  // Para la misma lotería/fecha, conservar el registro más nuevo solo cuando no haya pagos dependientes.
  const groups=new Map();
  for(const r of (db.results||[])){ const k=resultIdentityKey(r); if(!groups.has(k))groups.set(k,[]); groups.get(k).push(r); }
  for(const group of groups.values()){
    if(group.length<2) continue;
    const probe=group[0];
    if(paidTicketsDependingOnResult(db,probe).length) continue;
    const sorted=[...group].sort((a,b)=>new Date(b.correctedAt||b.createdAt||0)-new Date(a.correctedAt||a.createdAt||0));
    const keep=sorted[0];
    for(const old of sorted.slice(1)){ pushResultHistory(db,old,'LEGACY_DUPLICATE_RESULT','migration-v169'); deduped++; }
    db.results=(db.results||[]).filter(r=>!group.includes(r) || r===keep);
  }
  if(remapped||deduped) recalculated=recalcAllTicketsWithResults(db);
  return {remapped,deduped,recalculated};
}
function isCanceledTicket(t){ return t && String(t.status||'').toUpperCase()==='ANULADO'; }
function ticketSold(t){ return isCanceledTicket(t)?0:Number(t.total||0); }
function ticketPrize(t){ return isCanceledTicket(t)?0:Number(t.prize||0); }
function ticketPaidOnTicket(t){ return isCanceledTicket(t)?0:Number(t.paidAmount||0); }
function reverseTicketPayments(db, ticket, user){
  const paid=Number(ticket.paidAmount||0);
  if(paid<=0) return 0;
  db.payments=(db.payments||[]).filter(p=>!(String(p.ticketId)===String(ticket.id)||String(p.code||'')===String(ticket.code||'')));
  db.cashMovements ||= [];
  db.cashMovements.unshift({id:uid(),type:'ingreso',amount:paid,concept:'Reversión anulación ticket '+ticket.code,branchId:ticket.branchId,userId:user?.id||null,createdAt:now()});
  return paid;
}

function cashSessionSummary(db, session){
  if(!session) return {tickets:0,sold:0,prize:0,paid:0,income:0,expenses:0,openingAmount:0,expectedCash:0,bankerSettlement:0};
  const start=new Date(session.openedAt||0).getTime();
  const end=session.closedAt?new Date(session.closedAt).getTime():Infinity;
  const inWindow=(value)=>{const t=new Date(value||0).getTime();return Number.isFinite(t)&&t>=start&&t<=end};
  const tickets=(db.tickets||[]).filter(t=>Number(t.branchId)===Number(session.branchId)&&Number(t.userId)===Number(session.userId)&&inWindow(t.createdAt));
  const movements=(db.cashMovements||[]).filter(m=>Number(m.branchId)===Number(session.branchId)&&Number(m.userId)===Number(session.userId)&&inWindow(m.createdAt));
  const sold=tickets.reduce((a,t)=>a+ticketSold(t),0);
  const prize=tickets.reduce((a,t)=>a+ticketPrize(t),0);
  const paid=tickets.reduce((a,t)=>a+ticketPaidOnTicket(t),0);
  const income=movements.filter(m=>String(m.type)==='ingreso').reduce((a,m)=>a+Number(m.amount||0),0);
  const expenses=movements.filter(m=>String(m.type)==='egreso').reduce((a,m)=>a+Number(m.amount||0),0);
  const openingAmount=Number(session.openingAmount||0);
  const bankerSettlement=sold-paid;
  const expectedCash=openingAmount+sold+income-paid-expenses;
  return {tickets:tickets.length,sold,prize,paid,income,expenses,openingAmount,expectedCash,bankerSettlement};
}
function resetTicketsAfterResultRemoval(db, removed){
  let reset=0;
  for(const t of (db.tickets||[])){
    if(ticketDateKey(t,db)!==String(removed.date||'')) continue;
    const relevant=(t.plays||[]).some(p=>Number(p.lotteryId)===Number(removed.lotteryId)||Number(p.linkedLotteryId||p.lotteryId2||0)===Number(removed.lotteryId));
    if(!relevant) continue;
    const st=String(t.status||'').toUpperCase();
    if(['ANULADO','CANCELADO','PAGADO','FRAUDE'].includes(st)||t.prizeCanceled===true) continue;
    t.status='PENDIENTE';t.prize=0;t.updatedAt=now();reset++;
  }
  const recalculated=recalcAllTicketsWithResults(db);
  return {reset,recalculated};
}
const POS_UNIQUE_PLAYS_RUNTIME_HF8 = String.raw`<script id="vf229-unique-plays-stable-hf8">
(function(){
  'use strict';
  if(window.__vf229UniquePlaysStable)return;
  window.__vf229UniquePlaysStable=true;

  function digits(v){return String(v==null?'':v).replace(/\D/g,'');}
  function typeOf(p){return String(p&&p.type||'directo').toLowerCase();}
  function linkedId(p){return Number(p&&(p.linkedLotteryId||p.lotteryId2)||0);}
  function amount(v){var n=Number(v||0);return Number.isFinite(n)?Math.round(n*100)/100:0;}
  function money(v){return amount(v).toFixed(2);}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
  function label(t){try{if(typeof typeName==='function')return String(typeName(t));}catch(e){}return ({directo:'Directo',pale:'Palé',superpale:'Súper Palé',tripleta:'Tripleta',pega4:'Pega 4'})[t]||t;}
  function numberOf(p){
    var t=typeOf(p),d=digits(p&&(p.number||p.rawNumber));
    if(t==='pale'||t==='superpale'){d=d.padStart(4,'0').slice(-4);return d.slice(0,2)+'-'+d.slice(2);}
    if(t==='tripleta'){d=d.padStart(6,'0').slice(-6);return d.slice(0,2)+'-'+d.slice(2,4)+'-'+d.slice(4);}
    if(t==='pega4'){d=d.padStart(8,'0').slice(-8);return d.slice(0,2)+'-'+d.slice(2,4)+'-'+d.slice(4,6)+'-'+d.slice(6);}
    return d.padStart(2,'0').slice(-2);
  }
  function internalKey(p){
    var t=typeOf(p),d=digits(p&&(p.number||p.rawNumber)),lot=Number(p&&p.lotteryId||0);
    if(t==='superpale')return [lot,linkedId(p)].filter(Boolean).sort(function(a,b){return a-b;}).join('+')+'|'+t+'|'+d;
    return lot+'|'+t+'|'+d;
  }
  function visibleKey(p){
    var t=typeOf(p),d=digits(p&&(p.number||p.rawNumber));
    if(t==='superpale')return [Number(p&&p.lotteryId||0),linkedId(p)].filter(Boolean).sort(function(a,b){return a-b;}).join('+')+'|'+t+'|'+d;
    return t+'|'+d;
  }
  function merge(){
    if(typeof plays==='undefined'||!Array.isArray(plays)||plays.length<2)return;
    var next=[],map=new Map();
    plays.forEach(function(source){
      if(!source)return;
      var p=Object.assign({},source),key=internalKey(p),old=map.get(key);
      if(!old){p.amount=amount(p.amount);map.set(key,p);next.push(p);return;}
      old.amount=amount(old.amount)+amount(p.amount);
    });
    plays.splice.apply(plays,[0,plays.length].concat(next));
  }
  function groups(){
    var out=[],map=new Map();
    if(typeof plays==='undefined'||!Array.isArray(plays))return out;
    plays.forEach(function(p,index){
      if(!p)return;
      var key=visibleKey(p),g=map.get(key);
      if(!g){g={key:key,type:typeOf(p),number:numberOf(p),rows:[],amount:0};map.set(key,g);out.push(g);}
      g.rows.push(index);
      if(g.rows.length===1)g.amount=amount(p.amount);
    });
    return out;
  }
  function render(){
    var box=document.getElementById('playsBox'),list=groups();
    if(box){
      if(!list.length)box.innerHTML='Sin jugadas';
      else box.innerHTML=list.map(function(g,i){return '<div class="play vf229-play"><span>'+(i+1)+'. '+esc(label(g.type).toUpperCase())+' | '+esc(g.number)+' | RD$ '+money(g.amount)+'</span><button class="xbtn" type="button" onclick="vf229DeleteVisiblePlay('+i+',event)">×</button></div>';}).join('');
    }
    var detail=document.getElementById('detailBox');
    if(detail)detail.innerHTML=list.map(function(g,i){return esc((i+1)+'. '+label(g.type).toUpperCase()+' | '+g.number+' | RD$ '+money(g.amount));}).join('<br>');
  }
  window.vf229DeleteVisiblePlay=function(index,event){
    try{if(event){event.preventDefault();event.stopPropagation();}}catch(e){}
    var g=groups()[Number(index)];if(!g||typeof plays==='undefined'||!Array.isArray(plays))return;
    for(var i=g.rows.length-1;i>=0;i--)plays.splice(g.rows[i],1);
    try{if(typeof draw==='function')draw();else render();}catch(e){}
    try{if(window.__vfHf8EditableOpen&&typeof window.renderCurrentTicketModal==='function')window.renderCurrentTicketModal();}catch(e){}
  };
  var original=typeof window.draw==='function'?window.draw:null;
  if(original&&!original.__vf229Wrapped){
    var wrapped=function(){merge();var result=original.apply(this,arguments);render();try{if(window.__vfHf8EditableOpen&&typeof window.renderCurrentTicketModal==='function')window.renderCurrentTicketModal();}catch(e){}return result;};
    wrapped.__vf229Wrapped=true;window.draw=wrapped;
  }
  function init(){merge();render();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
</script>`;
// H34: la vista previa editable solo se redibuja cuando cambian las jugadas; ignora reloj y sincronizaciones repetidas.
const POS_NETWORK_ANTIFRAUD_RUNTIME_H14 = `<script id="vf204-network-antifraud-runtime">
(function(){
  'use strict';
  if(window.__vf209NetworkAntiFraud)return;
  window.__vf209NetworkAntiFraud=true;
  window.__vf219StableConnectionRuntime=true;

  var ua=String(navigator.userAgent||'');
  var low=/LizLotteryPerformance\/low/i.test(ua);
  var recoveryTimer=0,slowTimer=0,offlineTimer=0,noticeTimer=0,paused=false,frozen=false;
  var pending={},txStore=null,probeBusy=false,lastProbeOk=false;
  var suspect=false,confirmedOffline=false;
  var probeFailureStreak=0,probeSuccessStreak=0,firstProbeFailureAt=0,lastConfirmedAt=Date.now();
  var bannerMode='off',bannerShownAt=0;

  try{txStore=window.localStorage||window.sessionStorage;}catch(e){txStore=null;}
  try{pending=txStore?JSON.parse(txStore.getItem('vf201_pending_tx')||'{}')||{}:{};}catch(e){pending={};}

  function save(){try{if(txStore)txStore.setItem('vf201_pending_tx',JSON.stringify(pending));}catch(e){}}
  function uuid(){
    if(window.crypto&&typeof window.crypto.randomUUID==='function')return window.crypto.randomUUID();
    var a=new Uint8Array(16),i;
    if(window.crypto&&window.crypto.getRandomValues)window.crypto.getRandomValues(a);
    else for(i=0;i<16;i++)a[i]=Math.floor(Math.random()*256);
    a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;
    var out='';
    for(i=0;i<a.length;i++)out+=(i===4||i===6||i===8||i===10?'-':'')+a[i].toString(16).padStart(2,'0');
    return out;
  }
  function stable(v){
    if(v===null||v===undefined)return null;
    if(Array.isArray(v))return v.map(stable);
    if(typeof v==='object'){
      var o={};
      Object.keys(v).sort().forEach(function(k){
        if(['client_tx_id','clientTxId','clientSaleId','createdAt','clientTime','deviceTime','timestamp','retryCount'].indexOf(k)<0)o[k]=stable(v[k]);
      });
      return o;
    }
    return v;
  }
  function hash(text){var h=2166136261,i;for(i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
  function pathOf(url){try{return new URL(String(url),location.href).pathname;}catch(e){return '';}}
  function ticketPath(url){var pathname=pathOf(url);return pathname==='/api/tickets'||pathname==='/api/v1/tickets';}
  function healthPath(url){return pathOf(url)==='/api/health';}
  function networkText(value){return /failed to fetch|fetch failed|networkerror|network request failed|load failed|err_internet_disconnected|err_network_changed|desconect|sin conex|no hay conex|internet|websocket|servidor no disponible|sistema no iniciado|no se pudo iniciar|vf_offline_silent/i.test(String(value==null?'':value));}
  function probeFailureLimit(){return low?6:5;}
  function slowDelay(){return low?60000:45000;}
  function offlineDelay(){return low?150000:120000;}
  function recoveryDelay(){return low?15000:12000;}
  function probeTimeout(){return low?30000:25000;}
  function minBannerVisible(){return 8000;}

  function hideNetworkNotices(){
    var selector='[role="alert"],[aria-live],.alert,.toast,.toastify,.notification,.notice,.snackbar,.message,.error-message,.swal2-container,.iziToast-wrapper';
    Array.prototype.slice.call(document.querySelectorAll(selector)).forEach(function(node){
      if(!node||node.id==='vf204-network-guard'||(node.closest&&node.closest('#vf204-network-guard')))return;
      var text=String(node.textContent||'').trim();
      if(text&&text.length<260&&networkText(text)){
        node.style.setProperty('display','none','important');
        node.setAttribute('aria-hidden','true');
      }
    });
  }

  function patchNotifiers(){
    ['show','showToast','toast','notify','notification','showError','errorToast'].forEach(function(name){
      var fn=window[name];
      if(typeof fn!=='function'||fn.__vf219Silent)return;
      var wrapped=function(){
        var text=Array.prototype.map.call(arguments,function(v){return v&&v.message?v.message:v;}).join(' ');
        if(networkText(text)){requestFailureHint();hideNetworkNotices();return;}
        return fn.apply(this,arguments);
      };
      wrapped.__vf219Silent=true;window[name]=wrapped;
    });
  }

  function validUuid(value){return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value||'').trim());}
  function prepare(body){
    var obj=typeof body==='string'?JSON.parse(body||'{}'):Object.assign({},body||{});
    var key=hash(JSON.stringify(stable(obj)));
    var candidates=[obj.client_tx_id,obj.clientTxId,obj.clientSaleId,pending[key]],id='',i;
    for(i=0;i<candidates.length;i++){if(validUuid(candidates[i])){id=String(candidates[i]).trim().toLowerCase();break;}}
    if(!id){id=uuid();pending[key]=id;save();}
    obj.client_tx_id=id;obj.clientTxId=id;obj.clientSaleId=id;
    return {body:JSON.stringify(obj),key:key,id:id};
  }
  function settle(prepared,response){
    if(!prepared)return;
    try{
      var status=Number(response&&response.status||0);
      if((status>=200&&status<300)||(status>=400&&status<500&&status!==425)){delete pending[prepared.key];save();}
    }catch(e){}
  }

  function overlay(){
    var el=document.getElementById('vf204-network-guard');
    if(el)return el;
    el=document.createElement('div');el.id='vf204-network-guard';
    el.setAttribute('role','status');el.setAttribute('aria-live','polite');
    el.style.cssText='position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:2147483647;max-width:92%;display:none;pointer-events:none;padding:7px 12px;border-radius:999px;background:rgba(120,53,15,.92);box-shadow:0 8px 24px rgba(0,0,0,.20);color:#fff;font:800 12px/1.25 system-ui;text-align:center;transition:opacity .22s ease';
    document.documentElement.appendChild(el);return el;
  }

  function setNetworkBanner(mode,force){
    var el=overlay(),now=Date.now();
    if(mode==='off'){
      if(!force&&bannerMode!=='off'&&now-bannerShownAt<minBannerVisible()){
        setTimeout(function(){setNetworkBanner('off',true);},Math.max(250,minBannerVisible()-(now-bannerShownAt)));
        return;
      }
      bannerMode='off';el.style.display='none';return;
    }
    if(bannerMode!==mode){bannerMode=mode;bannerShownAt=now;}
    el.textContent=mode==='lost'
      ?'Sin conexión confirmada · se reintentará automáticamente'
      :'Internet lento · la pantalla continúa disponible';
    el.style.background=mode==='lost'?'rgba(127,29,29,.94)':'rgba(120,53,15,.92)';
    el.style.display='block';
  }

  function stopRecovery(){if(recoveryTimer){clearInterval(recoveryTimer);recoveryTimer=0;}}
  function clearStateTimers(){
    if(slowTimer){clearTimeout(slowTimer);slowTimer=0;}
    if(offlineTimer){clearTimeout(offlineTimer);offlineTimer=0;}
  }

  function unfreeze(force){
    clearStateTimers();stopRecovery();
    frozen=false;confirmedOffline=false;suspect=false;
    probeFailureStreak=0;probeSuccessStreak=0;firstProbeFailureAt=0;lastConfirmedAt=Date.now();
    setNetworkBanner('off',!!force);
    document.documentElement.removeAttribute('data-vf-network-frozen');
    hideNetworkNotices();
  }

  function freezeConfirmed(){
    if(paused||frozen)return;
    frozen=true;confirmedOffline=true;
    setNetworkBanner('lost',true);
    document.documentElement.setAttribute('data-vf-network-frozen','1');
    hideNetworkNotices();patchNotifiers();startRecovery();
  }

  function scheduleThresholdChecks(){
    clearStateTimers();
    if(paused||!suspect||confirmedOffline)return;
    var elapsed=firstProbeFailureAt?Date.now()-firstProbeFailureAt:0;
    slowTimer=setTimeout(function(){
      slowTimer=0;
      if(paused||!suspect||confirmedOffline)return;
      var age=firstProbeFailureAt?Date.now()-firstProbeFailureAt:0;
      if(probeFailureStreak>=2&&age>=slowDelay())setNetworkBanner('slow',false);
    },Math.max(500,slowDelay()-elapsed));
    offlineTimer=setTimeout(function(){
      offlineTimer=0;
      if(paused||!suspect||confirmedOffline)return;
      var age=firstProbeFailureAt?Date.now()-firstProbeFailureAt:0;
      if(probeFailureStreak>=probeFailureLimit()&&age>=offlineDelay())freezeConfirmed();
    },Math.max(1000,offlineDelay()-elapsed));
  }

  function requestFailureHint(){
    if(paused)return;
    suspect=true;
    startRecovery();
    probe();
  }

  function recordProbeFailure(){
    var now=Date.now();
    if(!firstProbeFailureAt||now-firstProbeFailureAt>240000){
      firstProbeFailureAt=now;
      probeFailureStreak=0;
    }
    probeFailureStreak++;
    probeSuccessStreak=0;
    lastProbeOk=false;
    suspect=true;
    scheduleThresholdChecks();
    startRecovery();
  }

  function recordProbeSuccess(){
    lastProbeOk=true;lastConfirmedAt=Date.now();probeSuccessStreak++;
    var required=(frozen||bannerMode!=='off')?2:1;
    if(probeSuccessStreak<required)return false;
    probeSuccessStreak=0;
    var wasFrozen=frozen;
    unfreeze(false);
    if(wasFrozen){try{window.dispatchEvent(new CustomEvent('lizlottery:server-restored'));}catch(e){}}
    return true;
  }

  function recordRequestSuccess(){
    if(confirmedOffline)return;
    suspect=false;probeFailureStreak=0;probeSuccessStreak=0;firstProbeFailureAt=0;lastConfirmedAt=Date.now();
    clearStateTimers();stopRecovery();
    if(bannerMode!=='off')setNetworkBanner('off',false);
  }

  var originalFetch=window.fetch.bind(window);
  function probe(){
    if(paused)return Promise.resolve(false);
    if(probeBusy)return Promise.resolve(lastProbeOk);
    probeBusy=true;
    var controller=null,timer=0;
    try{
      if(window.AbortController){
        controller=new AbortController();
        timer=setTimeout(function(){try{controller.abort();}catch(e){}},probeTimeout());
      }
      var options={cache:'no-store',headers:{'Cache-Control':'no-cache'}};
      if(controller)options.signal=controller.signal;
      return originalFetch('/api/health?_vf219='+Date.now(),options).then(function(response){
        if(response&&response.ok)return recordProbeSuccess();
        recordProbeFailure();return false;
      },function(){recordProbeFailure();return false;}).then(function(value){
        probeBusy=false;if(timer)clearTimeout(timer);return !!value;
      },function(){
        probeBusy=false;if(timer)clearTimeout(timer);recordProbeFailure();return false;
      });
    }catch(e){
      probeBusy=false;if(timer)clearTimeout(timer);recordProbeFailure();return Promise.resolve(false);
    }
  }

  function startRecovery(){
    if(recoveryTimer||paused)return;
    recoveryTimer=setInterval(function(){if(!paused&&(suspect||confirmedOffline))probe();},recoveryDelay());
  }

  window.LizLotteryNetworkGuard={
    freeze:function(){freezeConfirmed();},
    restore:function(){unfreeze(true);},
    isFrozen:function(){return frozen;},
    setPaused:function(value){
      paused=!!value;
      if(paused){clearStateTimers();stopRecovery();return;}
      if(suspect||confirmedOffline)probe();
    },
    networkHint:requestFailureHint,
    networkLost:requestFailureHint,
    confirmedOffline:function(){suspect=true;confirmedOffline=true;freezeConfirmed();},
    networkAvailable:function(){suspect=true;probe();}
  };

  var originalAlert=window.alert?window.alert.bind(window):function(){};
  window.alert=function(message){
    if(networkText(message)){requestFailureHint();hideNetworkNotices();return;}
    return originalAlert(message);
  };

  window.fetch=function(input,init){
    var url=typeof input==='string'?input:(input&&input.url)||'';
    var options=Object.assign({},init||{}),prepared=null;
    var method=String(options.method||'GET').toUpperCase();
    if(frozen&&!healthPath(url)&&['POST','PUT','PATCH','DELETE'].indexOf(method)>=0){
      var blocked=new Error('Sin conexión a Internet');
      blocked.__vfOffline=true;
      return Promise.reject(blocked);
    }
    if(method==='POST'&&ticketPath(url)&&typeof options.body==='string'){
      try{
        prepared=prepare(options.body);
        options.body=prepared.body;
        options.headers=Object.assign({},options.headers||{}, {'Idempotency-Key':prepared.id,'X-Client-Tx-Id':prepared.id});
      }catch(e){}
    }
    return originalFetch(input,options).then(function(response){
      settle(prepared,response);
      if(response&&response.status<500&&!healthPath(url))recordRequestSuccess();
      return response;
    }).catch(function(error){
      if(!healthPath(url)){
        requestFailureHint();hideNetworkNotices();
        var silent=new Error('Sin conexión a Internet');
        silent.__vfOffline=true;
        throw silent;
      }
      throw error;
    });
  };

  if(window.XMLHttpRequest){
    var X=window.XMLHttpRequest,open=X.prototype.open,send=X.prototype.send;
    X.prototype.open=function(method,url){this.__vf219Method=method;this.__vf219Url=url;return open.apply(this,arguments);};
    X.prototype.send=function(body){
      var prepared=null,method=String(this.__vf219Method||'GET').toUpperCase(),self=this;
      if(frozen&&!healthPath(this.__vf219Url)&&['POST','PUT','PATCH','DELETE'].indexOf(method)>=0){
        try{this.abort();}catch(e){}
        return;
      }
      if(method==='POST'&&ticketPath(this.__vf219Url)&&typeof body==='string'){
        try{
          prepared=prepare(body);body=prepared.body;
          this.setRequestHeader('Idempotency-Key',prepared.id);
          this.setRequestHeader('X-Client-Tx-Id',prepared.id);
        }catch(e){}
      }
      this.addEventListener('load',function(){
        if(self.status>0&&self.status<500&&!healthPath(self.__vf219Url))recordRequestSuccess();
      });
      this.addEventListener('error',function(){if(!healthPath(self.__vf219Url)){requestFailureHint();hideNetworkNotices();}});
      this.addEventListener('timeout',function(){if(!healthPath(self.__vf219Url)){requestFailureHint();hideNetworkNotices();}});
      if(prepared)this.addEventListener('loadend',function(){settle(prepared,{status:this.status});});
      try{return send.call(this,body);}catch(error){
        if(!healthPath(this.__vf219Url)){requestFailureHint();hideNetworkNotices();return;}
        throw error;
      }
    };
  }

  window.addEventListener('unhandledrejection',function(event){
    var reason=event&&event.reason;
    var value=reason&&reason.message?reason.message:reason;
    if(networkText(value)){
      if(event&&event.preventDefault)event.preventDefault();
      requestFailureHint();hideNetworkNotices();
    }
  },true);

  window.addEventListener('error',function(event){
    if(networkText(event&&event.message||'')){
      if(event&&event.preventDefault)event.preventDefault();
      requestFailureHint();hideNetworkNotices();return true;
    }
  },true);

  if(typeof MutationObserver==='function'){
    new MutationObserver(function(){
      clearTimeout(noticeTimer);
      noticeTimer=setTimeout(function(){hideNetworkNotices();patchNotifiers();},350);
    }).observe(document.documentElement,{childList:true,subtree:true});
  }

  patchNotifiers();hideNetworkNotices();
  window.addEventListener('offline',requestFailureHint);
  window.addEventListener('online',function(){window.LizLotteryNetworkGuard.networkAvailable();});
})();
</script>`;
const POS_H14_SCHEDULE_LOGIN_RUNTIME = `<script id="vf204-schedule-login-runtime">
(function(){
  'use strict';
  if(window.__vf204ScheduleLoginRuntime)return;window.__vf204ScheduleLoginRuntime=true;
  var lotteries=[],pollTimer=0,patchTimer=0;
  function lowResource(){return /LizLotteryPerformance\\/low/i.test(String(navigator.userAgent||''));}
  function norm(value){var text=String(value==null?'':value);return text.normalize?text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim():text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
  function timeFrom(value){var text=norm(value),m=text.match(/\b(\d{1,2})(?::([0-5]\d))?\s*(am|pm)\b/);if(!m)return '';var h=Number(m[1]),min=Number(m[2]||0),suffix=m[3];if(suffix==='pm'&&h<12)h+=12;if(suffix==='am'&&h===12)h=0;if(h>23)return '';return String(h).padStart(2,'0')+':'+String(min).padStart(2,'0');}
  function lotteryKey(lottery){var code=String(lottery&&lottery.shortCode||'').trim().toUpperCase(),m=code.match(/^ANG(\d{2})$/);if(m)return 'anguilla:'+m[1]+':00';var name=norm(lottery&&lottery.name||'');if(/\banguill?a\b/.test(name)){var t=timeFrom(name)||String(lottery&&lottery.closeTime||'').slice(0,5);return 'anguilla:'+(t||name);}return code?'code:'+code:'name:'+name;}
  function lotteryScore(lottery){var score=0;if(lottery&&lottery.active!==false)score+=10000;if(lottery&&lottery.isOpen===true)score+=2500;if(/^ANG\d{2}$/i.test(String(lottery&&lottery.shortCode||'')))score+=700;if(lottery&&lottery.workspaceOverride)score+=300;if(lottery&&lottery.catalogSource)score+=100;score-=Math.max(0,Number(lottery&&lottery.id||0))/100000;return score;}
  function dedupe(list){var order=[],map=new Map();(list||[]).forEach(function(item){var key=lotteryKey(item)||('id:'+String(item&&item.id||'')),prev=map.get(key);if(!prev){map.set(key,item);order.push(key);return;}if(lotteryScore(item)>lotteryScore(prev))map.set(key,item);});return order.map(function(key){return map.get(key);}).filter(Boolean);}
  function style(){if(document.getElementById('vf204-ui-css'))return;var st=document.createElement('style');st.id='vf204-ui-css';st.textContent='.vf204-lottery-closed{opacity:.5!important;filter:grayscale(.85)!important;border-color:#ef4444!important;cursor:not-allowed!important;position:relative!important}.vf204-lottery-closed .vf204-closed-badge{display:inline-flex!important;margin-left:6px;padding:2px 6px;border-radius:999px;background:#7f1d1d;color:#fecaca;font-size:10px;font-weight:900;vertical-align:middle}html.vf204-login-keyboard-open,html.vf204-login-keyboard-open body{height:auto!important;min-height:100%!important;overflow-y:auto!important;overscroll-behavior:auto!important}html.vf204-login-keyboard-open body{padding-bottom:var(--vf204-keyboard-space,280px)!important}.vf204-login-card-lift{position:relative!important;z-index:2!important;scroll-margin-top:8px!important;scroll-margin-bottom:18px!important;margin-bottom:0!important}.vf204-login-card-lift form,.vf204-login-card-lift.vf204-login-form{justify-content:flex-start!important;align-content:flex-start!important;gap:0!important}.vf204-login-card-lift .vf204-login-user{margin-bottom:8px!important}.vf204-login-card-lift .vf204-login-password{margin-bottom:0!important}.vf204-login-card-lift .vf204-login-submit{margin-top:10px!important;margin-bottom:0!important}.vf204-duplicate-login{display:none!important;visibility:hidden!important;pointer-events:none!important}';document.head.appendChild(st);}
  function lotteryRoot(node){if(!node)return null;if(node.matches&&node.matches('button,label,[role="button"],option,.lottery,.lottery-item,.lottery-card,[data-lottery-id],[data-lottery]'))return node;return node.closest?node.closest('button,label,[role="button"],option,.lottery,.lottery-item,.lottery-card,[data-lottery-id],[data-lottery]'):null;}
  function candidateFor(lottery){var id=String(lottery.id||''),exact=[];try{exact=Array.prototype.slice.call(document.querySelectorAll('[data-lottery-id="'+CSS.escape(id)+'"],[data-lottery="'+CSS.escape(id)+'"]'));}catch(e){}var name=norm(lottery.name),all=Array.prototype.slice.call(document.querySelectorAll('button,label,[role="button"],option,.lottery,.lottery-item,.lottery-card,[data-lottery-id],[data-lottery]'));all.forEach(function(node){var text=norm(node.textContent||node.getAttribute&&node.getAttribute('aria-label')||'').replace(/\b(abierta|cerrada)\b/g,'').trim();if(text===name||text.indexOf(name+' ')===0||text.indexOf(' '+name)===text.length-name.length-1)exact.push(node);});return exact.map(lotteryRoot).filter(Boolean).filter(function(node,index,array){return array.indexOf(node)===index;});}
  function setClosed(root,lottery,closed){if(!root)return;root.classList.remove('vf202-lottery-closed');root.removeAttribute('data-vf202-closed');var old=root.querySelector&&root.querySelector('.vf202-closed-badge');if(old)old.remove();if(closed){root.classList.add('vf204-lottery-closed');root.setAttribute('data-vf204-closed','1');root.setAttribute('aria-disabled','true');var input=root.matches('input,option')?root:root.querySelector('input[type="checkbox"],input[type="radio"],option');if(input){if(!input.hasAttribute('data-vf204-original-disabled'))input.setAttribute('data-vf204-original-disabled',input.disabled?'1':'0');input.disabled=true;if('checked' in input)input.checked=false;}if(root.tagName!=='OPTION'&&!root.querySelector('.vf204-closed-badge')){var badge=document.createElement('span');badge.className='vf204-closed-badge';badge.textContent='CERRADA';root.appendChild(badge);}if(root.tagName==='OPTION'&&root.textContent.indexOf('CERRADA')<0)root.textContent=String(lottery.name||root.textContent)+' - CERRADA';}else{root.classList.remove('vf204-lottery-closed');root.removeAttribute('data-vf204-closed');root.removeAttribute('aria-disabled');var badge=root.querySelector&&root.querySelector('.vf204-closed-badge');if(badge)badge.remove();var input=root.matches&&root.matches('input,option')?root:(root.querySelector?root.querySelector('input[type="checkbox"],input[type="radio"],option'):null);if(input&&input.hasAttribute('data-vf204-original-disabled')){input.disabled=input.getAttribute('data-vf204-original-disabled')==='1';input.removeAttribute('data-vf204-original-disabled');}if(root.tagName==='OPTION')root.textContent=String(lottery.name||root.textContent).replace(/\s*-\s*CERRADA\s*$/i,'');}}
  function patch(){clearTimeout(patchTimer);patchTimer=setTimeout(function(){lotteries.forEach(function(lottery){candidateFor(lottery).forEach(function(root){setClosed(root,lottery,lottery.active===false||lottery.isOpen===false);});});},25);}
  document.addEventListener('click',function(event){var root=event.target&&event.target.closest?event.target.closest('[data-vf204-closed="1"]'):null;if(!root)return;event.preventDefault();event.stopPropagation();if(event.stopImmediatePropagation)event.stopImmediatePropagation();try{if(typeof show==='function')show('Esta lotería está cerrada por horario');}catch(e){}},true);
  function refreshLotteries(){
    try{
      fetch('/api/lotteries?_vf204='+Date.now(),{cache:'no-store'})
        .then(function(response){
          if(response.status===401||response.status===403)return null;
          if(!response.ok)throw new Error('HTTP '+response.status);
          return response.json();
        })
        .then(function(json){
          if(!json)return;
          if(json&&json.ok!==false&&Array.isArray(json.data)){
            lotteries=dedupe(json.data);
            window.__vf204Lotteries=lotteries;
            patch();
            if(window.LizLotteryNetworkGuard)window.LizLotteryNetworkGuard.restore();
          }
        })
        .catch(function(){
          if(window.LizLotteryNetworkGuard)window.LizLotteryNetworkGuard.networkLost();
        });
    }catch(e){
      if(window.LizLotteryNetworkGuard)window.LizLotteryNetworkGuard.networkLost();
    }
  }
  function visible(node){if(!node)return false;var st=getComputedStyle(node);var r=node.getBoundingClientRect();return st.display!=='none'&&st.visibility!=='hidden'&&r.width>1&&r.height>1;}
  function loginContainer(password){return password.form||password.closest('form,.login,.login-card,.card,.panel,section,main,div');}
  function loginSubmit(container){if(!container)return null;var controls=Array.prototype.slice.call(container.querySelectorAll('button,input[type="submit"]'));return controls.find(function(button){return /iniciar|entrar|login|acceder/i.test(String(button.textContent||button.value||''));})||controls.find(function(button){return String(button.type||'').toLowerCase()==='submit';})||null;}
  function loginUser(container){if(!container)return null;return container.querySelector('input[autocomplete="username"],input[type="text"],input:not([type])');}
  function loginScore(item){var score=0;if(item.submit&&!item.submit.disabled)score+=100000;if(item.card&&item.card.tagName==='FORM')score+=12000;if(item.card&&item.card.querySelector('form'))score+=9000;if(item.user)score+=5000;var text=norm(item.card&&item.card.textContent||'');if(text.indexOf('lizlottery')>=0)score+=1200;if(text.indexOf('sin conexion')>=0)score-=8000;var r=item.card.getBoundingClientRect();score+=Math.min(2000,Math.round((r.width*r.height)/100));return score;}
  function markLogin(item){if(!item||!item.card)return;item.card.classList.add('vf204-login-card');if(item.card.tagName==='FORM')item.card.classList.add('vf204-login-form');if(item.user)item.user.classList.add('vf204-login-user');if(item.password)item.password.classList.add('vf204-login-password');if(item.submit)item.submit.classList.add('vf204-login-submit');}
  function dedupeLoginForms(){var items=Array.prototype.slice.call(document.querySelectorAll('input[type="password"]:not(.vf205-login-input)')).map(function(password){var card=loginContainer(password),submit=loginSubmit(card),user=loginUser(card);return {password:password,card:card,submit:submit,user:user};}).filter(function(item){return item.card&&item.submit&&visible(item.card);});if(!items.length)return null;items.forEach(markLogin);items.sort(function(a,b){return loginScore(b)-loginScore(a);});var keep=items[0];keep.card.classList.remove('vf204-duplicate-login');keep.card.removeAttribute('aria-hidden');items.slice(1).forEach(function(item){if(item.card===keep.card)return;item.card.classList.add('vf204-duplicate-login');item.card.setAttribute('aria-hidden','true');});return keep;}
  function loginParts(){var keep=dedupeLoginForms();if(keep)return keep;var passwords=Array.prototype.slice.call(document.querySelectorAll('input[type="password"]:not(.vf205-login-input)')).filter(visible);if(!passwords.length)return null;var password=passwords[0],card=loginContainer(password),submit=loginSubmit(card),user=loginUser(card);if(!submit)return null;var item={password:password,submit:submit,card:card,user:user};markLogin(item);return item;}
  function keyboardSpace(){var viewport=window.visualViewport;var covered=viewport?Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop):0;if(covered<80)covered=Math.min(320,Math.max(230,Math.round(window.innerHeight*.38)));return Math.max(240,Math.min(390,covered+28));}
  function visibleBottom(){var viewport=window.visualViewport;if(viewport&&viewport.height<window.innerHeight*.92)return viewport.offsetTop+viewport.height;return window.innerHeight-keyboardSpace()+18;}
  function ensureLoginVisible(){var parts=loginParts();if(!parts)return;var bottom=visibleBottom(),rect=parts.submit.getBoundingClientRect(),gap=14;var delta=rect.bottom-(bottom-gap);if(delta>0){try{window.scrollBy({top:delta+8,behavior:'smooth'});}catch(e){window.scrollBy(0,delta+8);}}}
  function liftLogin(active){var parts=loginParts();if(!parts)return;var root=document.documentElement;if(active){root.classList.add('vf204-login-keyboard-open');root.style.setProperty('--vf204-keyboard-space',keyboardSpace()+'px');if(parts.card)parts.card.classList.add('vf204-login-card-lift');[50,180,420].forEach(function(delay){setTimeout(ensureLoginVisible,delay);});}else{root.classList.remove('vf204-login-keyboard-open');if(parts.card)parts.card.classList.remove('vf204-login-card-lift');}}
  document.addEventListener('focusin',function(event){if(event.target&&event.target.closest&&event.target.closest('#vf205-login-layer'))return;if(event.target&&event.target.matches('input[type="text"],input[type="password"],input:not([type])')&&loginParts())liftLogin(true);});
  document.addEventListener('focusout',function(){setTimeout(function(){var active=document.activeElement;if(!(active&&active.matches&&active.matches('input[type="text"],input[type="password"],input:not([type])')))liftLogin(false);},260);});
  if(window.visualViewport){window.visualViewport.addEventListener('resize',function(){if(document.documentElement.classList.contains('vf204-login-keyboard-open')){document.documentElement.style.setProperty('--vf204-keyboard-space',keyboardSpace()+'px');setTimeout(ensureLoginVisible,40);}});}
  style();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){style();dedupeLoginForms();refreshLotteries();patch();},{once:true});else{dedupeLoginForms();refreshLotteries();patch();}
  if(typeof MutationObserver==='function'){new MutationObserver(function(){dedupeLoginForms();patch();}).observe(document.documentElement,{childList:true,subtree:true});}
  pollTimer=setInterval(refreshLotteries,lowResource()?5000:2000);
  window.addEventListener('lizlottery:server-restored',refreshLotteries);
})();
</script>`;


// H26: los colores del APK se administran desde el modulo Diseno; no se inyectan botones flotantes.


const POS_H15_EXACT_LOGIN_RUNTIME = String.raw`<script id="vf205-exact-login-runtime" data-vf228-modern-only="1">
(function(){
  'use strict';
  if(window.__vf228ModernLoginOnlyRuntime)return;
  window.__vf228ModernLoginOnlyRuntime=true;
  window.__vf235ReliableLoginRuntime='HF14';

  var KEY_REMEMBER='vf228_login_remember';
  var KEY_USER='vf228_login_username';
  var KEY_PASS='vf228_login_password';
  var layer=null,userInput=null,passwordInput=null,rememberInput=null,submitButton=null,messageBox=null;
  var currentOriginal=null,busy=false,refreshTimer=0,submitStartedAt=0,submitProbeTimer=0;

  function text(value){return String(value==null?'':value).replace(/^\s+|\s+$/g,'');}
  function hasClass(node,name){return !!(node&&(' '+String(node.className||'')+' ').indexOf(' '+name+' ')>=0);}
  function addClass(node,name){if(!node||hasClass(node,name))return;node.className=text(String(node.className||'')+' '+name);}
  function removeClass(node,name){if(!node)return;node.className=text((' '+String(node.className||'')+' ').replace(new RegExp('\\s'+name+'(?=\\s)','g'),' '));}
  function connected(node){try{return !!(node&&document.documentElement&&document.documentElement.contains(node));}catch(e){return false;}}
  function visible(node){
    if(!node||!node.getBoundingClientRect)return false;
    var style=window.getComputedStyle?window.getComputedStyle(node):node.currentStyle;
    var rect=node.getBoundingClientRect();
    return (!style||((style.display!=='none')&&(style.visibility!=='hidden')&&(String(style.opacity)!=='0')))&&rect.width>10&&rect.height>10;
  }
  function dispatchValue(node,value){
    if(!node)return;
    try{node.value=value;}catch(e){}
    try{
      var event1=document.createEvent('HTMLEvents');event1.initEvent('input',true,false);node.dispatchEvent(event1);
      var event2=document.createEvent('HTMLEvents');event2.initEvent('change',true,false);node.dispatchEvent(event2);
    }catch(e){}
  }
  function findSubmit(root){
    if(!root||!root.querySelectorAll)return null;
    var controls=root.querySelectorAll('button,input[type="submit"],input[type="button"]');
    var fallback=null,i,label,type;
    for(i=0;i<controls.length;i++){
      type=String(controls[i].type||'').toLowerCase();
      label=text(controls[i].textContent||controls[i].value||'').toLowerCase();
      if(!fallback&&type==='submit')fallback=controls[i];
      if(/iniciar|entrar|acceder|login/.test(label))return controls[i];
    }
    return fallback||controls[0]||null;
  }
  function findUser(root,password){
    if(!root||!root.querySelectorAll)return null;
    var inputs=root.querySelectorAll('input');
    var fallback=null,i,type,auto;
    for(i=0;i<inputs.length;i++){
      if(inputs[i]===password)continue;
      type=String(inputs[i].type||'text').toLowerCase();
      auto=String(inputs[i].getAttribute('autocomplete')||'').toLowerCase();
      if(auto==='username')return inputs[i];
      if(!fallback&&(type==='text'||type==='email'||type==='tel'||type==='number'||type===''))fallback=inputs[i];
    }
    return fallback;
  }
  function candidateFromPassword(password){
    var node=password,depth,submit,user;
    for(depth=0;depth<10&&node;depth++){
      if(node.id==='vf205-login-layer')return null;
      submit=findSubmit(node);user=findUser(node,password);
      if(submit&&user){
        return {password:password,user:user,submit:submit,form:password.form||null,container:node,hideTarget:password.form||node};
      }
      node=node.parentNode;
    }
    return null;
  }
  function findOriginal(){
    var passwords=document.querySelectorAll('input[type="password"]');
    var visibleCandidate=null,hiddenCandidate=null,i,candidate;
    for(i=0;i<passwords.length;i++){
      if(hasClass(passwords[i],'vf205-login-input'))continue;
      candidate=candidateFromPassword(passwords[i]);
      if(!candidate)continue;
      if(visible(candidate.container)&&!visibleCandidate)visibleCandidate=candidate;
      if(!hiddenCandidate)hiddenCandidate=candidate;
      if(visibleCandidate&&candidate.form)return candidate;
    }
    return visibleCandidate||hiddenCandidate;
  }
  function originalAttached(original){return !!(original&&connected(original.password)&&connected(original.user));}
  function originalHiddenByApplication(original){
    if(!original||!original.hideTarget)return false;
    var node=original.hideTarget,first=true,style,inline,ownHidden;
    while(node&&node!==document.documentElement){
      ownHidden=first&&hasClass(node,'vf205-original-login-hidden')
        &&String(node.getAttribute&&node.getAttribute('data-vf228-original-login-hidden')||'')==='1';
      if(!ownHidden&&(node.hidden===true||String(node.getAttribute&&node.getAttribute('aria-hidden')||'').toLowerCase()==='true'))return true;
      inline=node.style;
      if(!ownHidden&&inline&&(inline.display==='none'||inline.visibility==='hidden'||String(inline.opacity)==='0'))return true;
      if(!first){
        try{
          style=window.getComputedStyle?window.getComputedStyle(node):node.currentStyle;
          if(style&&(style.display==='none'||style.visibility==='hidden'||String(style.opacity)==='0'))return true;
        }catch(e){}
      }
      first=false;node=node.parentNode;
    }
    return false;
  }
  function posReady(){
    var selectors=['#playsBox','#detailBox','#lotteriesBox','#numberInput','#amountInput','[data-pos-ready="1"]'];
    var i,node;
    for(i=0;i<selectors.length;i++){
      try{node=document.querySelector(selectors[i]);if(node&&visible(node))return true;}catch(e){}
    }
    return false;
  }
  function readSaved(){
    try{
      var enabled=localStorage.getItem(KEY_REMEMBER)==='1';
      return {enabled:enabled,user:enabled?(localStorage.getItem(KEY_USER)||''):'',password:enabled?(localStorage.getItem(KEY_PASS)||''):''};
    }catch(e){return {enabled:false,user:'',password:''};}
  }
  function saveCredentials(){
    try{
      if(rememberInput&&rememberInput.checked){
        localStorage.setItem(KEY_REMEMBER,'1');localStorage.setItem(KEY_USER,text(userInput.value));localStorage.setItem(KEY_PASS,String(passwordInput.value||''));
      }else{
        localStorage.removeItem(KEY_REMEMBER);localStorage.removeItem(KEY_USER);localStorage.removeItem(KEY_PASS);
      }
    }catch(e){}
  }
  function setMessage(value,isError){
    if(!messageBox)return;
    var v=text(value);messageBox.innerHTML='';messageBox.appendChild(document.createTextNode(v));
    messageBox.style.display=v?'block':'none';removeClass(messageBox,'vf205-error');if(isError)addClass(messageBox,'vf205-error');
  }
  function setBusy(value){
    busy=!!value;
    if(submitButton){submitButton.disabled=busy;submitButton.innerHTML=busy?'ENTRANDO...':'INICIAR SESIÓN';}
  }
  function installStyle(){
    if(document.getElementById('vf205-login-css'))return;
    var style=document.createElement('style');style.id='vf205-login-css';
    style.textContent='html.vf205-login-active,html.vf205-login-active body{overflow:hidden!important;background:#07152f!important}'+
    '#vf205-login-layer{position:fixed;z-index:2147483000;left:0;top:0;right:0;bottom:0;display:none;overflow:auto;background:#07152f;font-family:Arial,Helvetica,sans-serif;color:#fff}'+
    '#vf205-login-layer.vf205-visible{display:flex;align-items:center;justify-content:center;padding:24px 16px}'+
    '#vf205-login-layer:before{content:"";position:absolute;left:-25%;top:-18%;width:80%;height:60%;border-radius:50%;background:radial-gradient(circle,rgba(31,211,255,.42),rgba(31,211,255,0) 68%)}'+
    '#vf205-login-layer:after{content:"";position:absolute;right:-28%;bottom:-18%;width:85%;height:65%;border-radius:50%;background:radial-gradient(circle,rgba(255,57,119,.38),rgba(255,57,119,0) 69%)}'+
    '#vf205-login-layer .vf205-shell{position:relative;z-index:2;width:100%;max-width:430px}'+
    '#vf205-login-layer .vf205-brand{text-align:center;margin:0 0 18px}'+
    '#vf205-login-layer .vf205-brand-mark{display:inline-block;padding:8px 14px;border:1px solid rgba(124,230,255,.62);border-radius:20px;background:rgba(8,29,68,.70);font-size:12px;font-weight:bold;letter-spacing:1.5px;color:#9deeff}'+
    '#vf205-login-layer .vf205-brand h1{margin:12px 0 4px;font-size:31px;line-height:1.05;color:#fff}'+
    '#vf205-login-layer .vf205-brand p{margin:0;color:#b9cbe7;font-size:13px}'+
    '#vf205-login-layer .vf205-card{padding:20px 17px 17px;border:1px solid rgba(188,221,255,.52);border-radius:20px;background:rgba(12,30,67,.94);box-shadow:0 22px 55px rgba(0,0,0,.48)}'+
    '#vf205-login-layer .vf205-field{display:block;margin:0 0 12px;padding:1px;border-radius:27px;background:linear-gradient(90deg,#4bdfff,#6ad8ff 42%,#ff5c91 75%,#ff3e72)}'+
    '#vf205-login-layer .vf205-field-inner{display:flex;align-items:center;height:50px;border-radius:26px;background:#142b58}'+
    '#vf205-login-layer .vf205-icon{width:47px;text-align:center;font-size:19px;color:#91eaff}'+
    '#vf205-login-layer .vf205-login-input{display:block;width:calc(100% - 47px);height:48px;margin:0!important;padding:0 15px 0 0!important;border:0!important;outline:0!important;background:transparent!important;color:#fff!important;font-size:16px!important;box-shadow:none!important}'+
    '#vf205-login-layer .vf205-login-input::placeholder{color:#9eacc4;opacity:1}'+
    '#vf205-login-layer .vf205-remember{display:flex;align-items:center;min-height:31px;margin:0 3px 10px;color:#d9e8fb;font-size:12px}'+
    '#vf205-login-layer .vf205-remember input{width:18px;height:18px;margin:0 8px 0 0}'+
    '#vf205-login-layer .vf205-submit{display:block;width:100%;height:51px;margin:0!important;border:0!important;border-radius:27px!important;background:linear-gradient(90deg,#22ccf2,#45d8ff 40%,#fa4f83 74%,#ff3469)!important;color:#fff!important;font-size:17px!important;font-weight:bold!important;box-shadow:0 9px 22px rgba(255,51,107,.22)!important}'+
    '#vf205-login-layer .vf205-submit:disabled{opacity:.70}'+
    '#vf205-login-layer .vf205-message{display:none;margin-top:10px;padding:9px 10px;border-radius:10px;background:#123b65;color:#c9f4ff;text-align:center;font-size:12px;font-weight:bold}'+
    '#vf205-login-layer .vf205-message.vf205-error{background:#7d193a;color:#ffe7ef}'+
    '.vf205-original-login-hidden{position:fixed!important;left:-10000px!important;top:-10000px!important;width:1px!important;height:1px!important;max-width:1px!important;max-height:1px!important;overflow:hidden!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;z-index:-2147483000!important}'+
    '#vf205-login-layer.vf205-keyboard{align-items:flex-start!important;padding-top:10px!important;padding-bottom:4px!important}'+
    '#vf205-login-layer.vf205-keyboard .vf205-brand{margin-bottom:8px}'+
    '#vf205-login-layer.vf205-keyboard .vf205-brand h1{font-size:23px;margin-top:7px}'+
    '#vf205-login-layer.vf205-keyboard .vf205-card{padding:12px}'+
    '#vf205-login-layer.vf205-keyboard .vf205-field-inner{height:45px}'+
    '#vf205-login-layer.vf205-keyboard .vf205-login-input{height:43px}'+
    '#vf205-login-layer.vf205-keyboard .vf205-submit{height:46px}';
    (document.head||document.documentElement).appendChild(style);
  }
  function createLayer(){
    if(layer)return;
    installStyle();
    layer=document.createElement('div');layer.id='vf205-login-layer';
    layer.innerHTML='<div class="vf205-shell"><div class="vf205-brand"><span class="vf205-brand-mark">LV LOTTERY RD</span><h1>LIZLOTTERY</h1><p>Acceso seguro al sistema de ventas</p></div><div class="vf205-card"><form id="vf205-login-form" autocomplete="on"><label class="vf205-field"><span class="vf205-field-inner"><span class="vf205-icon">&#128100;</span><input class="vf205-login-input vf205-user" type="text" autocomplete="username" autocapitalize="none" placeholder="Nombre de usuario"></span></label><label class="vf205-field"><span class="vf205-field-inner"><span class="vf205-icon">&#128274;</span><input class="vf205-login-input vf205-pass" type="password" autocomplete="current-password" placeholder="Contraseña"></span></label><label class="vf205-remember"><input class="vf205-remember-input" type="checkbox"><span>Guardar usuario y contraseña</span></label><button class="vf205-submit" type="submit">INICIAR SESIÓN</button><div class="vf205-message" role="status"></div></form></div></div>';
    (document.body||document.documentElement).appendChild(layer);
    userInput=layer.querySelector('.vf205-user');passwordInput=layer.querySelector('.vf205-pass');rememberInput=layer.querySelector('.vf205-remember-input');submitButton=layer.querySelector('.vf205-submit');messageBox=layer.querySelector('.vf205-message');
    var saved=readSaved();rememberInput.checked=saved.enabled;userInput.value=saved.user;passwordInput.value=saved.password;
    layer.querySelector('#vf205-login-form').onsubmit=submit;
    userInput.onfocus=passwordInput.onfocus=function(){addClass(layer,'vf205-keyboard');};
    userInput.onblur=passwordInput.onblur=function(){setTimeout(function(){var active=document.activeElement;if(active!==userInput&&active!==passwordInput)removeClass(layer,'vf205-keyboard');},180);};
  }
  function hideOriginal(){
    if(!currentOriginal||!currentOriginal.hideTarget)return;
    addClass(currentOriginal.hideTarget,'vf205-original-login-hidden');
    try{currentOriginal.hideTarget.setAttribute('data-vf228-original-login-hidden','1');}catch(e){}
  }
  function showModern(){
    createLayer();hideOriginal();
    if(!hasClass(layer,'vf205-visible')){
      addClass(layer,'vf205-visible');addClass(document.documentElement,'vf205-login-active');
      setBusy(false);setMessage('',false);
    }
  }
  function hideModern(){
    if(!layer)return;
    removeClass(layer,'vf205-visible');removeClass(layer,'vf205-keyboard');removeClass(document.documentElement,'vf205-login-active');
    setBusy(false);setMessage('',false);
  }
  function originalError(original){
    if(!original||!original.container||!original.container.querySelectorAll)return '';
    var nodes=original.container.querySelectorAll('.error,.alert,.message,[role="alert"],.toast,.notification');
    var i,value;
    for(i=0;i<nodes.length;i++){
      value=text(nodes[i].textContent||'');
      if(value&&value.length<220)return value;
    }
    return '';
  }
  function stopSubmitProbe(){
    if(submitProbeTimer){clearTimeout(submitProbeTimer);submitProbeTimer=0;}
  }
  function completeLogin(){
    stopSubmitProbe();submitStartedAt=0;setBusy(false);hideModern();
  }
  function failLogin(message){
    stopSubmitProbe();submitStartedAt=0;setBusy(false);
    if(originalAttached(currentOriginal))hideOriginal();
    setMessage(message||'No se pudo iniciar sesión. Verifique sus datos.',true);
  }
  function probeLoginResult(){
    stopSubmitProbe();
    if(!busy)return;
    if(posReady()){completeLogin();return;}
    if(!originalAttached(currentOriginal)){
      var replacement=findOriginal();
      if(replacement)currentOriginal=replacement;
    }
    var error=originalError(currentOriginal);
    if(error){failLogin(error);return;}
    if(Date.now()-submitStartedAt>=18000){
      failLogin('El sistema no confirmó el acceso. Revise la conexión e intente nuevamente.');
      return;
    }
    if(originalAttached(currentOriginal))hideOriginal();
    submitProbeTimer=setTimeout(probeLoginResult,300);
  }
  function submit(event){
    if(event){event.preventDefault();event.stopPropagation();}
    if(busy)return false;
    var username=text(userInput&&userInput.value),password=String(passwordInput&&passwordInput.value||'');
    if(!username||!password){setMessage('Ingrese el usuario y la contraseña.',true);return false;}
    if(!originalAttached(currentOriginal))currentOriginal=findOriginal();
    if(!originalAttached(currentOriginal)){setMessage('El acceso todavía se está preparando. Intente nuevamente.',true);return false;}
    hideOriginal();saveCredentials();
    dispatchValue(currentOriginal.user,username);dispatchValue(currentOriginal.password,password);
    setMessage('',false);setBusy(true);submitStartedAt=Date.now();stopSubmitProbe();
    try{
      if(currentOriginal.submit&&typeof currentOriginal.submit.click==='function'){
        currentOriginal.submit.click();
      }else if(currentOriginal.form){
        var submitEvent=document.createEvent('Event');
        submitEvent.initEvent('submit',true,true);
        currentOriginal.form.dispatchEvent(submitEvent);
      }else{
        throw new Error('LOGIN_SUBMIT_NOT_AVAILABLE');
      }
    }catch(e){failLogin('No fue posible enviar el inicio de sesión.');return false;}
    submitProbeTimer=setTimeout(probeLoginResult,250);
    return false;
  }
  function refresh(){
    clearTimeout(refreshTimer);
    refreshTimer=setTimeout(function(){
      if(posReady()){completeLogin();return;}
      if(!originalAttached(currentOriginal))currentOriginal=findOriginal();
      if(originalAttached(currentOriginal)){
        hideOriginal();showModern();
        if(busy){
          var error=originalError(currentOriginal);
          if(error)failLogin(error);
        }
      }else if(layer&&hasClass(layer,'vf205-visible')&&!busy){
        hideModern();
      }
    },70);
  }
  function start(){
    refresh();setInterval(refresh,700);
    if(window.MutationObserver){
      try{new MutationObserver(refresh).observe(document.documentElement||document.body,{childList:true,subtree:true});}catch(e){}
    }
    window.addEventListener('pageshow',refresh,false);
    window.addEventListener('resize',function(){if(layer&&hasClass(layer,'vf205-visible')){var active=document.activeElement;if(active===userInput||active===passwordInput)addClass(layer,'vf205-keyboard');}},false);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,false);else start();
})();
</script>`;


// ==================== SADMIN WEB MOVIL INDEPENDIENTE V1 ====================
const SADMIN_ICON_192 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAUCElEQVR42u3de5RV1X3A8e8+MzAzIALKawbjwICAwaQKVFCsLXKX0WAiIvIwMVEEk4iaaKRZq23arGbVmhjtw1jb3qip0JUZXl2NxigQC62PhUl1KSBpVhW08vABPoY3zD39Y59z59w793nuOffuc+5vr3UXM/fMffL57b1/e++zj5p+/kpsPEWRWRQBHVelPt72//rK1/sD52/yHOt7XBU5TgDHVcjP7/6uAv5/znVceY+r8Jypsh/fWGP8dnCvL/gjgF+/nb6PV7XAD9BYA/x28F+64I8I/nyP9/5XqmrhR7kBUB38dvDPL/hjgD/7uO0NhTDx6xYgfPx2OM8v+GOIP1f3WIWFP7MLFDx+O7zgEvwxx58rZ1BB47ezc4CA8NvhdqsEfx3hz5U7qqDwo8AS/II/Avi9Nb8dFP50DhDAm7bLGOcX/IK/0qHOPN2i8vADWIJf8EcMf3lD6kW+J0vwC/6I4s8eLSobf0YOIPgFfwTxu4+3/eDXLYDgF/zRxp9uCfx8j5bgF/wxwJ+dHJf4ParMHEDwC/4I489YSlEK/nLnAQS/4Dcdv/s92aXgT+cAgl/wxwh/zsWXufBDafMAgl/wRw1/npxA+ZkHEPyCP5L4KYa/hHkAWdsj+COP386HP50DCH7BH/Oa38533JJuj+Cvt26P9/FWHvxyMovgjxv+nJNkjVLz1w7/zp8vWub+fO7VnUnBX72aP/2VTrtwpZzDW0X8XvTAJs/PCYBJczuTgj9U/Bn7TqipF65Edm8IH//OJ9LwN1G4JNwfJl3TlRT8gdf8mZ9+6oWrBH9I+F9/Im9tX2pJB8PEeb3BIPgr6/bg2WlCB4BsWhUY/tefrBh9wWCYeG1XUvBXhD+jHVBTp68S/AHg98APEn3BVmHC/K6k4Fd+/59V3wAQ/GXhD7G2Lz8Yriu1ZRD87k92RgDIRrUl4d/xi5qjLxgMExZ0JQV/Sf/PSucA01cJ/hLwe+CbhL5gq3DOQk+rIPhzHVdq6oxV2bvzCn7n4I6njK3tyw+GRauTgr/vaJCaMmNVRgJc7/h3PLU46ugLBsP4RauTgj9XANQx/h2/jC36gq3C+MU6GOoUPyg3AOr0skTbe+GHgX4MMAWYAHQAI4FhwCCgP9APOAEcc25HgUPAe8A+YL/z7x7gd8CHYQbDuOv9tgyRxe+0ABetqiv828Or7RVwEXCVA2t4wFjfA34L/A+wE/hv4O2gg2Hcl1Yn6wS//jEjAGKKf/vToXZxLGA+sAwYX+XuzLvAr53bVic4AmsVOr68Ohln/HZGAMQQvwd+WP3684F7gHMN6Nt3A58Nq4vUcYO3ZYgHfpQbADHCv/2ZqiW0y4DvAA2GJLdhBECfYBj7lTXJuOAHhZpy8So76vi3PVP1UZy/AG40bHQn7ADo0yqM/eqaZJTxA6gLLl5lRxW/B341hy7vAm43cHizWgGQMxjG3JinZTAYf2YARAT/tg01HbO/DHgEM0stAqBPMIy5KXcgmIgf5QaA4fhrjN4tA4FfocfzJQBKaRWW6GAwFT8UvU5wbfFv27jYpAVoNxmM36SS/r/a/eh16Yqr/eZ8LUPt8Osu0Mx88wC1wf/aRiOXJTSix9nPMBieKS1AwZahfWlvINQaf4HrBFcf/2tm1fbZ5dIA8O8AXgBeAd5BL3U4gl4GoYAm4HT0colW9FKK8cB5wDlkX9Q8oi3DWz/RrcLZS9cma40/x75Ate32YO5CtNkVPHYr8FfAtiJ/dwo4jF7/k/23zcDvA5c4t3NzfNNRCoSECfjTOYAh+E0u03w+bj2wAkhV+PrHgP9ybjit0WxgHjA9wsFQU/wAjcaM9phbGoBxPh73PvAnAeDPVQ4Ca5xbG3BNha1UXeKH9N6gtR/q/MzlP0t6h9AMKm34W+7wBHC8Cu9vL/CQ0xpEoSTOXrY2aQJ+5/oAhs3wmlcG+3zcW0gxtuav6DrBdYTfTUD9dp2kGIzf0wUyAL+5weC3G3OhSC9cao0/z/UBBH+OhNNPuVyCwGz8ZV0nuE7xg/9zcS3gMWBBn5ZW8BuBP50DGHMml5nlCHrW1k8ZAPwAeBZYjp7RreeS+NQtQc0AV44fSrhOcNXwKzjvCmOHQl+o8PHtwN3ABue5HgSWoGd3B9RrAlxr/JC1FqiW+A0vzxPcOHsreueIq5zfU8Bu9PKH7c7tNaflkdGgEPFnrAUS/AXLM8Cf439OoFiu0OHcrnbu60Hv8PAb9PKHF9HrhAR/gPjTOYAx+M0NhsPAo1V8vQbg08BXgCR6BekjTivUIviDc2YJ/pLLY+jNqWpR+qFPx7wfeMlpjVoFf+U5hSX4Sy7dwDeAkzV+H6ehz07bAvwpeqvFyBUT8GfMA5iA3wYmf97YkSCAl4HvGvJe+gFLnfxkRgTMJz719bVJk/Bn5ADm7c9vbOlCD2meNOT9tAKrgIVS85fv2BL8vso6JyH9nSHvpwH4a2Cu4C/DsXInwky7LFE0ynZgDvp0x4MGvB8F3Ivejt34BNgE/BldIGPwR6slOAX8BPgD9HaJb9T4/TShN+uN6GhQdfFDnmFQwV92OQI87iTvX0SP3dcqGKYCswR/cfyQZymE4K+obHNu9wCj0et9ptF7tZhqnChzA/Afgr8wfhSoz876V9vgi1DH7XpdLejNq84HLnBuI0J4nZNOwB0y5HMnzvpG5ipQE/DrjbEMxB/jchS9T9BWz31j0VubJNB7/jQF8Dr9nFZns9T8hc95twR/zcsuoBM9qTUFvcwhiBPqzzPxw5qEPx0Agt+oZHol8Dknqa6knCX4C+PPMQ9gCH4JhuPoYdUnK3iO4YK/MH7dAgh+k8t9FSbcho3+mIXfkwMIfkPL2xXkA6Z8m4nRy9cmTcTvBIB5+G3g3C92mrwqtJrF7zkIRw2r/o3D32c5tCn4DWwJ7kVvQFuL3d78nobZbdy3aBh+m6y1QII/bxkDPIDe1WEB0L9KrzvEeW0/Za/gL4zfkwMI/hJLB3qfn+eBOwj/mmE3VRBsbwl+/MwDGILf7GAYBtzpBMIjwJX430Q3X7kCvZmW3/KqaV+aafhR7gUyBL/f0oA+Wf0yJ+nc7NxeBP7P53OOAG5F7wjh95voxpyTdYzFD3kuk2oK/klXdyZ/+++RWRTX4rQEV3r64NuAncD/oq/9tQ+9QO2o8/EHoC+MNwa9beKlwMwAcoyN6L2Fal0So29blzQVvw4AQ/HHYHlEm3P7XA1e+9+k5i/tuCX4Y1d2AM+ZmACbhj+geQDBb1j5gbHvzDD8AcwDCH7Dynp6L6Uq+Es4bhmNX4Kh3K7Pnwn+qswDVAu/RECJZSdwI0at/zEfv499gaqPf9K8LhMWxX1kMP5NwCLgA8PeV6LtjnVJk/GDKnceoMo1vzLm0klfR5+ueDV6hnaEAe/pIPp8gU7TmydT8UNZ8wB1i98tLzu376F3dkigJ64mU91Vou+i9wL9Kebs+hBJ/JkBIPjL+T991bndj57Jne60EL8HfAa9hXnQ6DejV6NuwYxZ3sjjz3mJJOPwm58Hf4JeerDRc18behOssejNsUajz9Edil7f34Je7tDgYD6BPg/4IHAAvYxiN3oJxavAO5FMzQ3HX2RfIMFfQdnr3DbLAJW5+KHgPIDgl+J/BKj1m70jQKbiTweA6fgnzu+S84Ol5g8cf555AMNqfrMTYikRxq9bAMEvpU7xZ+QAgl9KGMVk/J4AMBy/JMSCPwT8zvkAgl9KfeKvwr5AweGfcJ2MBEWkJEZ9a10yCvgzcgDja35pCSKYAJuNPx0AUcAvCXEEo8Bw/D7PBxD8UuKBH8q6TrDgl1JuF8hs/Bk5gPH4JQeIbDCYij8zAAS/lDrDH/D1AcLHf87C1TIUanZJjLprfTIq+AOcB6hGza+kJZCaP/Dnt6KEXxJiwW/IvkCCX0ruEiX8Fc4DCH4phVsC0/GD73mAGuGXHEDwB+pM+ZkHEPxSco8Ajfz2+mSU8GckwVHBP36xDIVKzR8M/jLnAQyp+aUliPFoUHXxlzEPYA5+SYgFf1D4M7pAgl9KveFPB4Dgl1KP+IvMAxiKX3IAY0vU8EPeeQCz8Y/7kowEGVYSI1asT0YNf0YOIDW/lKC6QVHBnxkAUcIvwSD4A8CfNQ8QHfySEAv+IPB75gGih7/jy5IHGNP//2NP/z9C+J0uUERrfgUdN6SDQAJB8Jf/eAVq4txOO4r4s4+/+fiCZehLhkqpAnyAqOMHUBOv6bSjjt927tz1+HUSBNWo9VeUuurTbPzgToTFAD/A2K+ukbxA8JeM38kB4oHf/VGCQPCXij/ncugo40+3BDeukeRY8BfFD6AmzOu044Q/+/G7fyp5QcXJbkzx9w2AmOF3j+9+TILAd61f8vccPfx2RgDEFL/78+5HcweBDf3f6+HXKTjdva9Z8dRQi+W5VJywmXEgxc+y7j5lwRELDjQq3mxSbGlRrFNwpNhjT1M8OMjigezX+TjFPUdsFnvvG95AohHeyPVcQy2+1qzYkOuYBR8Pb+BSS1/V3n0v0w6kWJPruesFf0YOEGf8AGOW5M4LjtskvPjz3VekNKbg9FMw9pjN7I9T/OV7PTx33OYPiz3wiM31NvT33peCIUdt5gZVladg8OEUt0jNn4lfVw51gN/90O03r0m235w5SnTE5tpcrcIxmzmlaBlq8bXWBjpGNjBtiMXtjbDLQTf0YIpHigVBCs48ZvOFHEHREmR/5rDNTSk4U/AT1DxAtPB7f3eDIAVneIE2wm7356M288rwZVtwoEXx5JkNzG2Et5z7Gz5K8aN8mBWcdHF67m44kuIG7/Egig0DDqW4rcCfXFRv+J3uYX3hd4+3L12TPGqzAmhw7uo+3eJ73j5yD5xdLjQLPjnN4keeGn5YvtakWfEkwEmbySdspjmBN6cHRjnHnwgCvwXvuy1LD7Tl+puZP9z4/XrD73MeIPr43fLSrg8XeTBubFI8Z8EHnlbgGj/gmhVb8LzF4zYX5/q7gYqVnlZgibc1sODjFsX6IAJgkMWP3a7doRTfzPuHdYZf7wxXp/jbWwczqX1o+vcWxR6gp1nxdLovnvIXAAq6FRxyf++BkTlrZsX7zYpfAByzufyYzZyTNuc776fLyhpF8luaFM/2V/zGzXlOwVjQLU4948/sAtURfhvF52f09m66j5zk08vX3w4kWhRPeeC2n7CZ6tNdSeetDVQ86skX7ndfeqDFvwSZBA9S3Oe+TneKH37hH7Z8p9A7rwf8dnYOUC/4LUtxxfTeANjy6h5Onkpx9i1rk/0Vp2V1g+aViy0Fp9swMJ3Vwrv5/rafYptbO9vQ5HShnmmAvUEGQH/FS02KHQBHU0yb1Dak7vGXOA8QL/womDpxOCOHDkjff9VFY9j68Hy2PjyffT38cwqGuceO2czJHqcvVo7b/JH3lfsrXiyxFXB/f4zgS2Le3z872bZBKVg6a2Ld49ddoDrDD3Dl9PZyavPBx21ml1P7H0pxl2cE5kCLM9pTIGne0AB7sluEAMvMkSvWJ1/f8xGbtu8BYNig5rrHD9BYb/ib+zdw2ZTR6WP3db7Cmi1v9Hn839w6k5nntaa7Qc2KXxbq76dgyHGbmYdS3HUK3AjrGWJxt4KjRYD2jGjgEkIq0+55+l73e3xow+vMntyGZWV+4HrED3nnAeKJH2DWBaNpaWpM//7c9v05H//8jv14ukGzUjA0F64PU/zTvh7efLeHlz9K8aAzwoIFH55hsaRJsZkaF+/3uOuDbn7+yttFUvf6wJ9nHiC++AGunNHb/dm17xP2HTyc8/EveAIAaHAmzfLW4Aq6G2F3s+JXgy2+O6KBS5oU/1kj81MLjUv946adnDiVqnv8AGr8Au/5APHGX+klYd95eH4UllUnRt6t1+9Hca/OauLP7AIJ/qLHz7p1relnmgn+MvDbvS2A4C/3+J6HjGsNBH+Z+J0cQPCXf1wxevk6k06+F/w+8OsukOAvG79bRt9W8yBICH7/+AHUuIVdtuAvH7/3xz0/vrYW3SEN3/f/k+B3k2Al+P3jt4G229dVOzkW/AHgR6HUuIVdoLAFvz/82Y/f+2DorYHgDwY/gLKk5g8OPwra7gg1LxD8weFPd4EEf0D43dIafBAkBH/w+G1AjVvUlTYl+CvH7z2+7++uXebcXUmXqBe+4A8Uv84BFnW5b8oW/MHh9x7f97e+8wLBHyJ+3QWSmj9U/ACt3/LVJRL84eHvzQEEf7j43eOj7iwrCAR/FfBnJsEq65DgD/xLH3Xn+mJBkBD8VcGfnvtSHYu7vAdswR8OfjyfZf8D83Ilx5nwBX+YNX+6ulcd13dlP9AW/OHh9/7t/vvnucmx4K8Bfr0xlnR7aoLfBkZ+W3eJBH/1+vzez2JntACZH8oW/OHiDxan4C/xuPLiL/P6AIJf8Men5i92PoAS/II/ZvhVNn4oaR5A8Av++NX86QAo8KGU4Bf8McGvfFwfQOXqEAl+wR8b/OkcQLo9gr+euj1FzgdQRRJiwS/4I4NfFXu8VWLNrwS/4I8b/qx5gKLdHiX4BX+c8KdzgDL6/ErwC/644AewfCS8SvAL/jjgB7/XCfa8jOAX/FHF7+86wZ5MQPAL/ijjT+cAPvBnnFgs+AV/FPFndoHKx58rMxD8gj8y+G2gsUL82TmBLfgFfxXwq6Ce3woAv7fmV4Jf8EcFP0BjCDO8ynuX4Bf8Ya7nr/T5G0Nc3uDpFgl+wR/caYxBPn9jSPi9j1fe70fwC/4Sj6tyVnX6Pd4YMv5co0W24Bf8pY8qqlBzisYarO1RnuO24Bf8+eeTVMgJdZ4uUBVneHOtMLUFf7wvS1TiaE/o+FGK/wfct60v2zKCrAAAAABJRU5ErkJggg==','base64');
const SADMIN_ICON_512 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAA/bklEQVR42u3dd5wkdZ3/8Vf1zGbCLi7sEhcWWEBEJAiLCB7nIBIUToIklUMXTz0xoade+nk/7/zpT894erqeATgEQX4qCiIc3hnORFCigYzAeoQFls27U78/qmame6ZDdXd1d4XX+/HoDTM136mprqnn5/utqm8Fh77gIkISJiBxwiD9NglItq5ttgmT2w160Gbb69lwlcKUf/aW7QZBx202bzdbbTZsN0j4xUHSN7P79azb7sDaDBItF6awjzZsN+U22zqGTWkz6EGbKRwXO9hH0jneBtEfSY9hHe7LqbXZ8+NtkM4xrJ1jY4M2h8V/YPiH2dgZxV/8xV/8e4p/zfEubNWS+PcFf4Bh8e8L/mE2d0bxF3/xF/+e45/kGBbWaTMQ/97hn6wAEP9O2gyzvzOKv/iLv/hnAv9GbYZ1lxD/VPBvXQCIf9I2w3ztjOIv/uIv/pnGv/5bX9tmIP6d49+8ABD/ZMe3INUdXPzFX/zFX/yTHRfDhq2IfxcFgPgnO7aLv/iLv/iL/yDwb7w7B23sJSXGn6BeASD+yQwSf/EXf/EX/yzgP3nZMNF3KTn+U0cAxD+RP+Iv/uIv/uKfSfwb7ZaB+E9ddlj8az4UpvaLI/7iL/7iL/6DxL/+rl91iqDM+E8UAOIfpvqLI/7iL/7iL/5Zwb/u8T5MeHqgqPhHBUC58Q+7a1P8xV/8xV/8c4R/dbstTw8UGf+QpDMBFg//cABz+4u/+Iu/+It/NvCvtysHZcKfpAVAgfAP02lT/MVf/MVf/AuAf/VyYeLWC4B/ogKgIPiH6bUp/uIv/uIv/gXDv/6IQIHxB6iIv/iLv/iLv/iLf4JDSYHwbzoCUAD8w3TbFH/xF3/xF/+S4D91NKBg+NefCTD/+Ifptyn+4i/+4i/+JcO/etmw+oBaBPyhzikA8Rd/8Rd/8Rd/8Z+8bGR/UfCHSSMAOcY/TOGRvuIv/uIv/uIv/o3wbzx/QA7xrxkBEH/xF3/xF3/xF/+m+E/9Fckp/uMFgPiLv/iLv/iLv/gnxn/s02E3+8gg8QcYzin+YcMGxF/8xV/8xV/8e4//5G/d1rMFBo3/+AiA+Iu/+Iu/+Iu/+LeNf+tDXkbxT1YAiL/4i7/4i7/4i3+SNlvOP5MV/KHVVMDZwT9s2oD4i7/4i7/4i/9g8a9draDeU+iyg3/zEQDxF3/xF3/xF3/x77TNMMv4Ny4AxF/8xV/8xV/8xb/b348wq/gT1CsAxF/8xV/8xV/8xT8tqMMetJnKelbEX/zFX/zFX/zFv6e99LAHbXa9nhXxF3/xF3/xF3/x73kvPczarIEV8Rd/8Rd/8Rd/8e8p/i2/Zb/xjwoA8Rd/8Rd/8Rd/8e81/sk2VZ/wnxgBEH/xF3/xF3/xF/9e49/8R+sj/iFtTAUs/uIv/uIv/uIv/qlBPZBZA6vbraS2k4u/+Iu/+Iu/+It/O22Gg8IfghYFgPiLv/iLv/iLv/j3spceDgL/5iMA4i/+4i/+4i/+4t9L/Kc01S/8688EKP7iL/7iL/7iL/79wn+8yX7iX38EQPzFX/zFX/zFX/z7if+kR973Hv+pBYD4i7/4i7/4i7/4DwL/2v/2GP/aAkD8xV/8xV/8xV/8B4n/2HJht/tyK/wnCoDe4o/4i7/4i7/4i7/4977NpPhHBUDv8Q/FX/zFX/zFX/zFv602w062fVL8ASriL/7iL/7iL/7in8mef9jOz9QO/tEIgPiLv/iLv/iLv/hnDf/6X5IS/q0LAM/5i7/4i7/4i7/4Z7bNTvFvXgB0B3Uo/uIv/uIv/uIv/qm0GaaNf+MCQPzFX/zFX/zFX/yz1GaYJv71pwIWf/EXf/EXf/EX/yy2GaaF/9QRAM/5i7/4i7/4i7/4Z7bNtPCvLQC6xz8Uf/EXf/EXf/EX/57iH6aB/0QBIP7iL/7iL/7iL/556fmn8ryAisP+4i/+4i/+4i/+ucE/tTYr7TZQB/+uH18o/uIv/uIv/uIv/m3hH3a7L1c638nt+Yu/+Iu/+Iu/+Oet5z/WbqWznTxouG7iL/7iL/7iL/7i3xf8w07xbz0CIP7iL/7iL/7iL/5Z7vm3dRF+9cKV9nZyh/3FX/zFX/zFX/wzgn/nx9ugxVTATfDv+BYE8Rd/8Rd/8Rd/8U8V/5Ym1zuGVez5i7/4i7/4i7/4l6fnP5bhDvAPxV/8xT//+N/17dOXjf17nxMvXS7+4i/+ucY/rA924+8dHPzCi9rt+Yft/qDiL/7inw38q9EHrq/690ijYkD8xV/8c9PzD9o5hkUFgPiLv/gXGv8q+K9P8B1HxgoB8Rd/8c8N/jUfTXIMCw4+5KKk+Cf+XRB/8Rf/wePfpLefNOOjAnuf1PwUgfiLv/hnAn+Y/HCeJm0GBx9ykfiLv/gXBP8U0G+/GBB/8Rf/rOBf+6jAFm0GB8UjAC3wT/b7IP7iL/4Dwb/NIf5UioG9T7p0ufiLv/hnDv9oqQRtVhUA4i/+4p8n/O+6qme9/fZHBf7ssuXiL/7inwn8E/b/xwuAlvf5h+Iv/uI/ePzvHDz6bRUD4i/+4j8Q/JMWABcn+UZh17844i/+4t/xulbBnyX0mxYDe73qsuXiL/7iPxD8W3+HoF4BIP7iL/6ZwD/Dvf22RwWaFgPiL/7inzb+iT5aWwAEya0Qf/EX//TxLwD67RUD4i/+4t8r/Ot/puojEwWA+Iu/+A8M/5wN8adSDOx1csJTBOIv/uLfzTGs4VUBUQHQwXOGxV/8xb87/O/8TmF7++2PCjQqBsRf/MW/2+Niw3sCgoMOvTjx8VL8xV/8u8Nf9NsoBsRf/MW/++NikzkBmhUA4i/+4p8S/lXwi37CYmDJKclPEYi/+It/u/3/pAWA+Iu/+LeNv7399EYFGhYD4i/+4p+kzQ4LAPEXf/FPjL/o97EYEH/xF/+kbQb12m1UAIi/+It/QvxFfzDFwJJTE5wiEH/xF/8pHw1bjACE4i/+4t8cf8/rZ2hUoF4xIP7iL/5TPlPdbv0CIIiWEX/xF//adu/8rr39XBQD4i/+4j/ls5PbnVoAiL/4i39N7hD9XBYDe56W/BSB+It/wfEfa7fmnoDaAiB+b8Vf/MW/Bn7Rz/moQN1iQPzFv1z4R0vWTAV8aO1UwGHCR/+Kv/gXEX97+yUpBsRf/MuH/5QpgaICoPZ8WZj9nVH8xT89/EW/nMXAnq9udIpA/MW/kPhP+YrgoKUXi7/4lxJ/h/gtBMZHBcaLAfEX/8LiP/XdPWjpxdULhuIv/kXG/46r7e2bFsXA6V9fLv7iX1D8a9/hA5de3Hz7ib/45xz/O64+Q/RN28XAHlWFgPiLf0Hwb6MAEH/xzzH+VfCLvulqVGBKMSD+4p9P/BsWAOIv/rnH396+6XkxcMbX235KofiLf0bwr1mifgEg/uKfI/xF3wyiGGhaCIi/+GcX/2ipoF4BIP7inwP8Rd9kdlRA/MU/2/iPzwdQWwCIv/hnHP87rvG8fpzpwK7A9sB8YNtJf8+Nl5lR5+8A2BS/NgKb4783AmuAVcCzVa9VwNPAY8Djk17rrQMmFQNnRsWA+It/RvEf/3OiAAiSPTdD/MW/3/hXoV9G+CvAEmBvYM+q187AUAbW71ngEeAP8evhqn8/BKwsazGw+5nJThGIv/gP4HhbVQCIv/hnDP/by4v+EPBcYClwCPBCYOsc/zxPA3cD90x6PRSPPJRiVKCmGBB/8c/G8TYIDjzs4pb7lviLf7/wv72cQ/wzgaOAVwBHAnNK8DNvAH4L3DnptabwxcBZKd9FIP7i31mbbRQA4i/+PdoZS9rbnxZjfwLwMmA2JgQeAO4AfgXcDNweFwuFKwaaFgLiL/497mwlLwDEX/xT3hlLPMQ/FzgbeC3RBXumeTbGIwO3xK+bia4vKO6ogPiLf+/xT1gAiL/4p7gz3l7eq/gXAecCpwKzdL2rPAL8HPhZ/HqwUMXA2QnuIhB/8e++zRYFgPiLfwo74+3fK/VV/POBdwOnEF3Rb9LPo3FBcB1wdVGKgcVnNzhFIP7in06bTQoA8Rf/LnbGkqMPMAycA7wN2EKj+5K7gOMK9POMjwqMFwPiL/7ptRkM2/MX/zR3xir4yzxRz+HAB4DdNdl0kfHfoXsvPm28oF78mgR3EYi/+CdoMzjwsItD8Rf/bnZGe/vjGQLeCbypzd8Q4whA2yMDDQsB8Rf/hG0Oi7/4d7LjiP6UbA98CjjYTWH6MTJw70V1RgXEX/wTtxlUFQDiL/4JdhyH+OvmJcDHgXluCtPvQmBKMfDay5eLv/i3wn9iBED8xb9Ju7dfa2+/SV4J/DPZmJffWAxw74WnLgPYLS4ExF/86+EfFQDiL/51cpvoJ8kZwAfx9j6TwWLgvrgQGC8GxF/8J33RsPiLv+h3lGXA+90MJg+jAjXFwOsuXy7+4j9eAIh/ufGvgl/0k+VM8Te5LQa+Gp8ieF2yUwTiX0z8AYIDXnRx2Ok3Ev/84m9vv+O8CLgQz/lnMWW5DTCtjNSMCoh/qfBvXgCIf+HwF/2uswj4JtEDfYwFQDGLgXOa3EUg/oXBv3EBIP6Fwv+27zvEn0K2AL4FLHZTWACUoRjY9ZxJpwjEv1D4E0yeCEj8C4N/FfrCn07eJ/6mJLke4P6vTFw4uOufX7488VeLfy7wnzoCIP65xl/0e5ZDgEtxel9HAEo+KtCyGBD/3OBfWwCIf27xd4i/p5kBXAPs5qawADATxcCUQkD8c4U/1JkJUPzzgb+9/b7lfPE3pibRKYIvV50iOHfqqID4Zxv/aATg8ItD8c8H/qLf98wHfgTMdFM4AmBajwqMFQPin338J0YAxD/T+N92nUP8A8oy8Tcm+agAwP1fikYGFlWPCoh/5vBPPgIg/n3Hvwp94R9M5gE/Bma7KRwBMN2NCix6fcK7CMS/b/gnGwEQ/77hf6voZynnir8x6YwKPPBvE9cLNCwGxL+v+LceARD/vuB/q0P8Wcsw8It4FMA4AmB6MDJQUwiIf9/xD5uOAIh/T/G3t5/pHFkQ/J8A7gbuAR4FVsSvZ4BV8WsdsCl+jRLd9jiD6NqHsb/nAtvFrwXAtvHfuwEL3V1MJyMDNaMCb2h2F4H49wJ/GhYA4t8z/O3t5yIn5nS9fwv8F3ATcDPweAdtrI1fSTMH2APYs+rv/YHnuBuZJIUAwANfjC8cfMPk5xCIf6/wTzQVsPj3ZNhf/LOb2VRdvJSD3A98DfgO8MgAvv9q4Nfxqzq7AAdUvfYBprl7mSbFwIj49w//qSMA4t8P/E22M0I+Lv67Hfg4cENG1+/B+PWt+P8ziKZUPoLoFMte7mqm8fFW/HuNf20BIP7ibwBenPH1exb4p7jXn6esJ5pU6Ufx+m8bFwNHAEcBW7vrGfHvH/4AFfHvL/77Hf215eRriLlseWGG1+1uoqvcv1aA7fwYcCXwDuBg4BzgMmClu2ApM7LLGy5fLv79wz8qAMS/b/iH/pJnPc8Bds3out0OnAI8VMDtvono4sX3xgXYa+Iix2LAnr/49wj/iREA8Rd/k+Xe/wrg9cDTJXgPNhPNwPh+4FDgLXFxMOruWZ4aQPx7jz9UXQMg/uJvOCij6/Ve4H9K+H5sBK6OXwvjEZBTgEXuquIv/t3hPz4CIP6DeaSvyVz2zOA6XRf3gMueFcBniC4YPDPeLo4KWCiIf4f4A1TEX/zNeHbJ4Dr9q2/LlF+rnwLnxcXAl4jujDDiL/5trmdF/MXfjL9DO2ZsnR4gmtHP1M+DwP8GlgIfIJoUyYi/+Cdcz4r49x///V7mrYAZzAJgesbW6QbflkRZDXwFeLObIpcZ2WXZFcvFv7/4Tx0BEH97/uVNFof/b/NtMfb8xb8X+NcWAOIv/uXOdhlcp3t8W4z4i38v8J8oAMRf/E0W5/9/yrfFiL/49wL/qAAQf/E3ALMyuE5rfFuM+It/L/CfGAEQf/E3WSwAfHyuEX/x7wn+yQsA8U8Xf4uELCaLpwC28W0x4i/+vcA/WQEg/j3Bf79jvBUwY5mZwXVa7NtiCp6JWwDFv6/4ty4AxN+ef3mSxUc2HOLbYuz5i38v8G9eAIi/+Jcr6zK4TkcDQ741RvzFP21rwoYFgPiLvwVAFrIAeLlvjSljxL+3+DeYClj8xb+UWZvR9Xo32bw+wRjxzzH+TBkBEH/xL29WZ3S9FgF/59tjxF/808S/tgAQ/77iH/p7nrWsyPC6nQG81bfIiL/4p4X/RAEg/uJvHsn4+r0T+CDZe2KhMeKfQ/yjAkD8B4b/817uXAAWAG3lLOAq4IW+XaYAGdnlvGgOAPHvP/4TIwDi3/+ev9cHZC1rgZU5WM8lwNeBLwD7+7YZe/7i3wn+UwoA8Rf/kuc3OVrXo4FvApcDJ5PNZxkYI/4Zxb+mABB/8TfcmsN1Phj4KHAj8CmieQNm+1aaXEX8+44/wLD4i78Zz69zvO6zgVfEr43AL4AfAj8F7gQ2+/Ya8Rf/mgJA/MXfFKIAqM404PD4BfAscHP8uiUe6XjKt9uIf3nxJ4hHAMRf/A0Q3QlwP7BrwX6uLYAj49dYHgJum/R6xl3A5LFQEP/28QcI9j/y30PxHyz+t3/vjGXA9f6WZyLvB5aV8OcOgQfj0YHb4r9vJ7szJJp8Z2TnN8aPARb/geAPk0cAxN+ev/l+SQuAgGja4UVE1xGM7c73TSoK7gTWuJsYe/75xr+2ABD/TO6Mpu+5GXgCeI6bggBYHL9Oij82CtwN/IqJawrujj9ujPjnBP+JAkD8xd9QBdzlwF+4KeqmQjQZ0RLgtPhjz1YVBL+MX+vdVEb8s4t/VACIv/ibybmY6DTAkJsiUbYAXhy/iPG/EfgR8GOi0wY+AsOIf4bwnxgBEH/xN9V5GLiBaLY9035mUHsb4pPAD4Br4qJgg5vIiP9g8Yc6zwIQf/E3ACx3E6SWbYimK/4i0WmCTwLH4vTFRvwHhn/rAkD8+7IzPu9YnwqYwfwS+A83Q+qZA7wS+Gy8jT8EPN/NUqpMvQVQ/PuOf/MCQPzt+ZsP4RS6vS4GTge+RXR64HXAVm4We/7i33v8GxcA4j+4ndFkKfcAl7gZ+pK9gf8F/DfwPmA7N4n4i3/v8A+DegWA+Iu/qc6HiabNNf0bFTiP6GLBfySamMiIv/injP/UEQDxF38zOauBd+KpgH5nOnAm0XUYfw9s7SYRf/FPD//aAkD8M7AzmozmRuBzboaBZAg4h+g2wtfi3AyFj/j3B/+JAkD8xd+0yseB69wMA8s84APA1cBz3RziL/7d4R8VAOKfCfz3Pc5bATOeUeB8oilvzeCyBPgm8EaSzGNispaRnf+i/lMAxb+/+FPvF0j87fmbhlkHnEv0hDwzuEwD3kt0h8YCN4c9f/FvH/8pBYD4i79pmZVED8G5y00x8BwK/D9gLzeF+It/e/hDMFEAiL/4m8R5HHg18As3xcCzPXAFEw8iMuIv/gnwHx8BEH/xN21nFdFV6d9xUww8WwBfAY5xU4i/+CfDH6Ai/uJvOs564K3A3+ET7gadIeBTRKcFjPiLf6uGgjamAhb/XrdphZDjXET0tLsH3BQDzXSiJw56m6D4i38L/CHhVMDi3wf8A9j3+Eu9FTC/uR04jugxws4aOLhsAfwbMNdNkbmM7FR9C6D4DxT/qQWA+A8Mf1OIrAH+CTgBuMXNMbAsJHqGg8lqxH/g+NcWAOIv/iat/IbolMAF+CChQeVlwFluBvEX/8ZtVsRf/E1PEgLfAP4U+BtghZuk7/mbeDTAiL/4U68AEH/xN73MJuDfgZcAfwvc4ybpW2YC73EzFKtIEP908J8YARB/8Te9zgbgYuBo4HXADUTPFzC9zUnAfm4G8Rf/TgoA8Rd/k2ZC4IfA64lOD3wGbx/sNSnvdTOIv/i3WwCIf9/xf663ApYpDwAfA/4EeBVwIfCEmyX1vAjYx80w0Izs9Kb6TwEU/8Hg37wAEP++4x96kChzbgH+nmgmu1OBzwG/dbOklte5Cez5i3+SAkD8B4e/pwjKns3AjcBHgJfHvde/Bq4hegiR6Swn4uRA4i/+NW0Oi7/4m0znUaLn3l8S/3834BDghfFrFzdRoswEXkl0msWIf+nxh8kFgPiLv8l67otfl8X/3xY4sOq1HzDDzVQ3R1sAiL/4T/x7WPzF3+Q6jwHXxq+x3+l9JxUFO7iZgOj6ii2AZ90U4l92/CcKAPEXf1OUbAJ+Hb++HH9sIXBAVUHwPKIn55Ut04gmZPquu4n4lx3/qAAQf/E3Rc8KoosIr6mCcL+4GHghcDCwTUm2xYstAMRf/OMmnv+n/x6Kf/bwv/M7py8DrveoYfqUxcDhRHcdHAZsXdCf807geN/uvmZkpzc3mQNA/AeCfzQCIP72/I2Be+PXRUS3Bx8IvJRoUqo9CvRz7kV0keR63/JsRPwHgz9MmgdA/MXfGKJnFNwIfJjoyvljgH8BHi7AzzYEPNe3WPzLjn9NASD+4m9Mg/wO+ChwJNEzDH6Q85/HAkD8S4//eAEg/hnD30LBZHdk4AbgXKLz6Nfl9OfwtkjxLz3+BFARf/E3poPcCZwHnA08aAFgxD9f+I+PAIi/+BvTYX4SjwZ83wLAiH9+8J9aAIh/ZvB/7it8LLDJTZ4F3gx8Myfru71vWd8yfgug+GcL/9oCQPzt+RvTeTYD7wZ+noN1nevbZc+/7PhPFADiL/7GdJ9NwDuB1Rlfz5m+VeJfdvyjAkD8xd+Y9PII8PmMr+M0ovkATD8j/pnCf2IEQPzF35j08hVgbcbX0Ucmi3+p8Z9UAIh/lvAPPWSY/GYV2X+OhacBxL/U+FcVAOKfOfwdITD5zg8zvn6bfIsGUgWIf0bwjwsA8c8q/vu80lsBTW5zU8bXb61vUc8zsuNbrlgu/tnEv2oEQPzt+RuTah4iujUwi9kMbPQtsudfZvwJEs0EKP7ib0zb2QSszOi6rfPtyX5tIP69xT+k5UyA4i/+xnScNRldL4f/xb/0+EPTmQDFX/yN6SpZvdfeAkD8S4//RAEg/uJvAPYFPgEsdlOkki0zul5P+taIf9nxjwoA8Rd/U10Qn0j0nPuPWwh0jf9WGV23h317xL/s+E+MAIh/ZvH3VsCBFQInET3i9uPAbm6StrNXhtftD749Pc/Ijm/5xnLxzy7+DQsA8c9Qz99RgkFmKC4ExkYEdneTJM4RGV43RwDs+Zce/7oFgPiLv2laCHwJONxN0jIvdwTAiH928Z9SAIi/+JuW78pRwMXA94BTgelulrq9/yUWAP62iH928a8pAMRf/E1b2Qv4CPAT4HxgGzfJ+DHlXRlev/XAvb5Ng4/4Dxb/8ZkAxV/8TceZD7wD+BnwWeBPaHJxbQnyemD/DK/fbfggIPEXfwCGxV/8TSqZBhwbv1YA3wAuBx4o0TY4AvirjK/jLe6q4i/+USodfTPx7yv++5zorYA5y0LgLcB/ApcBJ5PdSXHSyuHA58ju7H8WAP3LyI5/WXULoPhnEn+AYfG35296mkPi10bgv4kuHrwOeKJAP+MZwAfiUZCs52Z3SXv+4l9dAIi/+JteZxrwkvj1j8BNcTFwLfm9L31hDP/LcrK+DwB/dFcUf/EfKwDEP/P4hxYJRUsFeGH8+luiq9J/Gr9+loPRgXnAuUQX/M3K0Xa/2l1P/MV/8giA+Iu/GWQWx6+z4v//Li4EfgbcmpERggA4mOh6hpOAGTnczt91VxN/8W+nABB/8Tf9zpL49dr4/88AvwHuil93xkXC+h6vxwLgUOAwogmQFuR4mz4A3OGuJf7in7QAEH/xN1nIVkxcTDiWUeBx4FHgkfjvFfG/HyN65v26+O+xf6+r+r0fBmYDWwNzieYz2AnYEdgD2Ad4ToG2ocP/4i/+kxd73tGXhOKfD/x/883TlwHXe3jpWfYDvu1mKGSOiUdNTG8zssPYLYDin2n8odGMZeJvz9+Y4uQG8e9zxD/z+I9PBSz+4m9MgfM5N4H4i//UZduaCVD8xd+YnOXG+GVyWCSIf+/wD2sKAPEXf2Ps/RvxLwX+EyMA4i/+xhQvPyU6/2/EX/yDqfZWxD8n+FsoGNNONgB/7WYQf/Gvj//ECID4i78xxcqngfvcDOIv/vXxb1oAiH/28N/7zy7zscDGtM7vgc+7GfqekR3eWucxwOKfSfwbFgDin8Wev8MAxiTIOuBdRI9fNvb8xb/JIhXxF39jCpT3ALe5GcRf/Fu3WxF/8TemIPkMcJWbQfzFP1m7FfEXf2MKkOuAf3YziL/4J2+3Iv7ib0zOcwNwftLjnhF/8Y/+qIi/+BuT41wFvJGJRx2bjEf8s4E/tDEVsPgPHv8wgL1e5a2AxsS5BHg7sMlNMfCM7HB+nVsAxT+z+AMMi39+8DfGALAZ+ATRRX/Gnr/4d4B/VACIv/ibsWyKdw23eHbzMPA24CY3hfiLf+f4Q4upgMVf/EuWu4AjgA8Dd7o5MpergePEX/zFv3v8kxUA4i/+5eth/itwPPBS4JPAPW6WgWYF8A7gLcAzbg7xF//u8YexawDEX/xNvdxLdK75E8C+wLHA0cASN01fsiYuxr4IrHVziL/4p4d/8wJA/MXfVOeO+PVRYKd4dOClwFJgmpsn1WwGrgA+Bjzm5hB/8U8ff4Bg32MuCcU/f/j/9spXLwOu91Az8MwBjgT+FHgxsNBN0nFWAl8DLiIa9jf5SM0tgOKfD/wJ6o0AiL89f9NOVgPXxC+A3YDD4tdSYL6bqGVuAy4Evg1scHPY8xf/3uMPkwsA8c8H/hYKWc598euS+P9L4kJgKbA/sIObCIDfANcC34v/bcRf/PuIf20BIP7ib3qR38WvC+P/z48LgbHX84G5JdgOm4BfAd+P4X/QXUP8xX9w+IcknAlQ/MXfpJbHgf+IX2NZBOwN7AnsEf+9GJiZ45/zSeBmonv2bwJuBdb79hc04p87/KMRAPEXfzPoPBC/rq36WAXYGdg9fu1IdPpg+/jf8zKy7iuJbpe8l4nTH3fFP48x4p9R/KHFPADiL/5mYBmtKgxuqPP5mVUFwXxga6JTCWOvsf9vCUyPX8NEtyxOj/8ejr/Phvi1serv9URP2Hsyfj0Rv8b+/Vi8bk7MY8Q/h/gDBPu+/JJQ/POJ/2+/4a2AxpiBZmT7t7V4CqD4ZxJ/aDAVsPjb8zfGGHv+xcW/bgEg/uJvjDHiX2z8pxQA4i/+xhgj/sXHv6YAEP+c4W+RYIwRf/HvEH+CuAAQ//zhH3qYMcaIv/h3iD9ARfzF3xhjxL9c+EP1NQDinzv8l5xy2XJgxCOPMWYAmbgFUPxzh/9EASD+9vyNMcaef2nwjwoA8Rd/Y4wR/1LhPzECIP7ib4wxPYr4Zw//BAWA+Iu/McaIf9Hwb1EAiL/4G2OM+BcR/yYFgPiLvzHGiH9R8W9QAIh/bvAPYMmp3gpojOl7RrZ/e+OnAIp/9vEfnwlQ/POJvzHG2PMX/06smTQCIP7ib4wx4l8G/KsKAPEXf2OMEf+y4B9GBYD4i78xxoh/mfCPRgDEX/yNMUb8S4V/VACIv/gbY4z4lwr/lgWA+Iu/McaIf/Hwb1oAiH9+8F9ymnMBGGP6lpGF72g8B4D45wP/hgWA+Oeo5+8IgTEmMxH/vOBftwAQ//zh77TBxhjxF/9226yIv/gbY4z4lwv/mqmAxV/8jTFG/MuB//gIgPiLvzHGiH958AeoiL/4G2OM+JcL//ERAPHPP/57eiugMab3iW8BFP+84x8VAOJvz98YY+z5lwr/iREA8Rd/Y4zpsA4Q//zhn7wAEP/s4++EQMYY8Rf/NtqspLEBxV/8jTHiL/75wb91ASD+4m+MMR1E/LONf/MCQPzF3xhjxL+Q+NfMBCj++cd/z1d7K6AxpmcZWfjOK5eLfzHwrz8CIP72/I0xxp5/ofGfWgCIv/gbY4z4Fx7/2gJA/AuAv9WBMUb8xb/1ciFtTAUs/uJvjDHiXwz8oxEA8S8O/tYAxhjxF/8E+EOCiYDEX/yNMUb8i4V/ywJA/POH/x6nf91bAY0xaafmFkDxzz/+TQsA8c8f/j4wyBhjz1/8k+DfsAAQf/E3xhjxLy7+dQsA8Rd/Y4wR/2LjP2UqYPEXf2OM6Tjinxv8a0YAxF/8jTFG/MuB/3gBIP7ib4wx4l8e/AEq4l88/Pc4w1sBjTGpZWTBu5o8BVD8c4l/NAIg/sXq+TshkDHGnr/4J2izkvYbLf7ib4wRf/HPNv4QJCwAxF/8jTFG/AuDf7IRAPEXf2OMEf9C4d+6ABB/8TfGGPEvHP7NCwDxF39jjBH/QuI/ZSZA8S8O/t4KaIxJIdEtgOJfOPzrjwCIvz1/Y4yx519o/KcWAOJfHPwtEowxfS4UxD8/+NcWAOIv/sYYI/6lwH+iABB/8TfGGPEvDf4hbUwFLP75wt+HBRljxF/8G+E/MQIg/uJvjDHiXxr8ExUA4i/+xhgj/sXCv2UBIP75xn/3M50LwBjTcUYWXFDnMcDiXwj8mxYA4m/P3xhjxL+Y+DcsAMRf/I0xRvyLi3/dqYDFX/yNMUb8i43/lBEA8S8Y/s4JYIwRf/FvsGxF/MXfGGPEv1z4jxcA4i/+xhiTGBLxzz3+ABXxLzb+u5/lrYDGmLYzst2769wCKP6FwX98BED87fkbY0xbEf9c45+8ABB/8TfGGPEvDP7JCgDxF39jjBH/QuHfugAQf/E3xhjxLxz+zQsA8Rd/Y4wR/0LiX3cmQPEXf2OMEf9i419/BED8i4V/ALuf7a2AxpjEqb0FUPwLif/UAkD8C4e/McbY8xf/estVxL/4+PvAIGOM+Iv/5FTEX/yNMUb8y4V/VACIfynwX+x1AMaY1hnZ7j0JpgAW/9zjH1JzDYD4F73nX1UEWAgYY2rgF/9y4Q8Q7HXS10LxLz7+k5e796LTlgHXe9wzRvy3e/eVyx32Lxf+RCMA4l82/AEWv8ZTAsYY8S8r/nEBIP5lw98iwBgj/uXGv2EBIP7Fx79OEWAhYExJ4Bd/8SeAYK+TLg3Fv5z4T47XBRhTkl5/h8cb8S8O/lNGAMS/vPgTwOLXekrAGPEX/zLgX1MAiH+58R/7x+LXXm4RYIz4i3/B8R8vAMRf/Mf+EQK7TRQBFgLGiL/4FxB/gGDJn10atrtDiH9x8Z+c+y481esCjMkp/ADiL/6Nlk1eAIh/6fAf+/R9X7UIMCa3vX7xF/8GqYi/+LfaGXd7ndcFGCP+4l8k/JMVAOJfavzHYhFgjPiLf3Hwb10AiL/41y8CLASMyRj84i/+7bbZ+BoA8Rf/JvG6AGMy2usXf/FP2GZF/MW/kzZ3O8dTAsaIv/jnFX+oVwCIv/gnbNMiwBjxF/984j+1ABB/8W/zZ6oqAiwEjOkT/OIv/mm0OXENgPiLfwc/U3W793/F6wKM6XuvX/zFv8M2K+Iv/mngD7CrpwSMEX/xzwX+UQEg/uKfAv5jy+365xYBxoi/+Gcd/5A2ZgIUf/FPujNWFQEWAsaIv/hnEH+AYMmrWjwLQPzFv4ud8f4ve12AMZ3CD1UP8xF/8U+5zeYFgPiLfwo7o0WAMSn1+sVf/FNssyL+4t9L/MHrAowRf/HPGv6NRwDEX/zT2hmrlr3/S6cuiz/S8WjAppAlj41ybdLlZwV8c26Fd3R7RF4X8rKVo3w+4eIhMBrAhgDWB7AmCHi2Aisr8PgQPDIccP8w/G5awJ0BrElTjzbXFWDzdkMcMQSPdvo914ac8NQon27naxYOsW+rnz3pz7JNhbNnBPwkre0yK+CquRXOb+fnGYVt/7iZX7RabvshdhN/8R80/gQwLP7i3w/8AXY99/LlVYVAR0XAmpBT2sTwmBDmBLC6jz24ABgKYVYIs4C5UzbkxP83TQ+4eVbAt2cGfLcCTw2gxzm0ZpSzt6zwfzttYE3IOUXqgq8NOWFOyOenBdzRr14/NDjfL/7i36M2K+Iv/v3Av7rNRed2fEpgaG3Iie18QQiz1oYcl2FrhjeEHPL0KB/8n8385JlR3j8K2/R7JdaEnBHCjE6+dmPI8zaEHESxEqwKeU+/8N/u3VcuF3/x73ebFfEX/37iP5ZOioD1IUeMwnYd9OZOzoM4IcxeHbLssc1cvzbklf383qMwb13IKzr52tUhf04Bsz7kyA0hS/uBf5rHBvEX/6RtVsRf/PuN/3gR8Pr25gtod/h/LBtCDtkMO+cFnlGY99Qon3x6lH8Ahvr1fVeHvK6DdX3OupATKGieCfkr8Rf/IuIfFQDiL/4DwH9suUWvv3x5VSHQDJqt1ocd30kQrA15Vd7wWRPympWjfK5fRUAnQ/lrQs4MYXpRC4CNIS9YF3JM2vCLv/gPGn+AiviL/6DwbzAaUDfrQk7o9Bw1wJpRXtXmT5OJrAs5+qlRPtrHoqOdUYDhNaOcRcGzapQL0izCmp7vF3/x72OblW6+mfiLf5ptNisCuj2Pvxl22RBycK+x2KbC2dsPsdvYa+EQ+203xOHzK5y4dYW/nxXwrXbvSFgbclInw/OdZG3IsUmvs1gbctxmWFD0AmAT7LGmX9eRiL/497HNCim/IeIv/t20We+6gE2w24aQA1vsyCsTgNXRNQRdHs+fHYJHpgXcOjvgwrkV3r5giKVbVfhgBZ5uoxf6vj5dxzC8OmGvfk2fipIs5NlR3t7NCJT4i3/W8G9dAIi/+A+gzUVvuHz5ojdMjAasHW3d+9qywscr8D8tCoDj4/vyB5oAnp0T8G/zhzhuWsAtSb4mhBnPjPK+fqxffEvgtGbLbAzZr1VRVqRshu3XhLxW/MW/KPg3LwDEX/wH3GZcBByd4AK+TTMDvjMr4LstEJ3Tgwu6Os4QPPKcCmclnWxmXcgxm2BRKt38gN82moVvFLZd12LuhGa3/k0PuKmgowBvCmEL8Rf/IuDfuAAQf/HPSJunfPS/vrAZtm/2ZTMCfliBlbMCvtXqW2RtToAA1s6r8IYKPJPk93XtKKen8X0rsGpWwBVNgG84vB/f+nd8o8/PDvhKXpEPYF2Tn3ves6O8UfzFvwj4EwR1CgDxF/+MtAlw3It2bfmlY/BPC/j1MDzQbNn1IS/aDAuzhM4QrEiK5tqQY9P6vnMqXNjordsYcsDGkP3qfW5NyFmNbv0bgkdnBnw/rwXAtIDbpwfc2KQwOncU5ou/+Ocd/6kjAOIv/hnCf+aMYY46YKdWX7pmZsB1418T8O2WvegMzgkwp8KXAtjQarnNsKjViEjSDMM9MwJ+3AS7c+p9WbOLBGdXuCiAzeQ4WwZ8uNHnQpi9apS3ir/45x3/2gJA/MU/Q/iHwEsP2omZ05vffj0z4PsBrB0fDagkOA0wmr2pgSvwdNILAjeGvCC1wqPJyMO6kBMmP5dgbcjxjW4TDGD97IBLyXmmB9w4I+CGRp9fE3LmZthl0odHgCPFX/zzgv9EASD+4p8x/AGOP2zXlk1MPu8/DPe0uqhuEyxOE9HU4IGfJVluE+ya1vecEfCDRqdNQpi+JuTMBKMC4+9Fktsx85CtAj4CjDYaPFk1yjur8V/w7iuXP+8frk53wibxF/8e4h8VAOIv/hnEf4f5W3DAntu26jWvmhHwo1ZFQYNeXN/nBGiV4aD59Qtj2Rymeg1DODu6FqD+doqG+4fikYfnNyucZgd8lYJkOOC3s5qcTlob8sqNIfuM4R+mvQLiL/49xn9iBED8xT9D+EPAcUsXNdpnx/P1/7pnS+AoJs0eODPgqlZvVTy1cKbmsK/AU4nETvlWtNkBlze6JXAzLFwX8rK499/s1r9fTgu4kwJlywofC2Bjo714VchHxF/884p/SBszAYq/+PcLf4DjDmt9u/u1v3iQXZZdsXyX866omUJ4CFZMD/hls68dha27eLhQTxLAswkLgBkpf99VswK+0ejzq0POGYX5zW79mxPwZQqWIfjD7IBLGn1+fcjzDtxtfuo7gfiLfz/wbz0CIP7iPwD8X7DnfHacP6dpU48+sZpb73livM3JRUDC0wCZuhgwhC0Tbsb1aX/vORW+2ugt3hByyNOj/EOj2QHzfutfs2xR4dONRkcAzn/5vuIv/rnEv3kBIP7iPwD8CeCEBPf+X/uLh6a0WV0EzAy4GtjUrI31IS8ZhW2zgs0ozE1zpKCdxLcE/qTR59c1mX9gdoWLyfmtf41SgSfmBHyx0edfsOg5HPXcFO7KFH/x7zP+jQsA8Rf/AeE/Y9oQLz1wp9YFwC8frPvxsSKgAgfPCPhhi2aG1oaclBVsNoXslmS5oYBHe/H9OxnGj2/9+xoFzhYVvlCBVY0+/9Zj9qUSdPGkafEX/wHgT0DjmQDFX/z7jT/AUQfsyOyZw02bvPvhp7n30WcatrvzeVcs3/m8K5bPCrin1epl6TTABliasLf+QC++/4yA/xxqs+1ZAd8uyq1/TXbhwz581a0NT8/svmArTjhwF/EX/1zhHx9LxF/8s4E/wPEJLv7bY8et+fnnWt/F99QoyxL0uvfaGLJv0gfy9CqjMG9jyP5Jlk06YVAnqzGnwkXPjPI3Sb8gz/P+J8gIwIILrlw+bbjC2S/eg+3nza674JtH9uGX9z4m/uKfG/yhzkyA4i/+g8J/u3mzOHjv7fp+lF+bgTkBVo/yhlaP4AUYggeGYEWv1mN2wNebXfRWnSLe+leN/4ILrly+4IIrlxPAhs2jfPb6uxouvP282Zy2dLH4i39u8J8oAMRf/AeMP8Cxhy7q7lxq5wXAiUweDetjNsNOzZ6+V51ZAdf0cl3iWwKvTLLsnOL2/kcWXHDl8rENMrbffufmB7n7j40f2njWi3YXf/HPDf5RASD+4p8B/AGOW5rKo+7bzijMWxdy1CC+dwhznhzliyHMSbKqsypc1ut1anZLYNVIxIqZAdcWEP+59fAHGA1DPn1t4zNFM6YNtfO+i7/4DxT/8REA8Rf/QeO/727bsOvCLRlU1g7gYsDNsMsTo3xtU8heSZafGXDtMNzf6/Uahrub3RII0VP/KOCtf7+474k96uE/lv+881F+9cAT3RZ94i/+A8cfoCL+4j9o/AFOSPDgn15mXchLR2Fen3r9W64OOe+xzXxnY8h+CTfv+q0qfKhf26PZxX2Fv/UvaH5M+MQ1t/f8+4u/+Pca/7jYF3/xHyz+04crHH3wTgw4w2tDXjkn5QfahDBnFLYeDZm/EV6wIeSgdSEjIcxup50tK3xoCB7q18aYGfCDIXhgM0w5L1PoW/+C1seaW+5/gh/9ZgVH7L2wJ99f/MW/H/i3LgDEX/x7jD/AEfvvwJazmz+XZzQMOf693+WJZ9Z1tJ5/dcYBnHxE84u01oac3G0B8OQoF6dtwqyAb87p/5P2Rrcb4k8wdff5T157O4fvtSDdi1bFX/z7iD8kmApY/MW/l/gDHJ/g4r9bfv94x/gTwPU3/aHlYhtD9tsUsiRL1swMuH5uhQtUNzv4A/x+xTNc86uHUm5X/MW/f/g3LgDEX/z7hP82W81k6b6th1Kvu+mhrtbzlrsf58lV61ouviYDcwKMZXbARfMq/AUFnWc/r/iP5V+uu4uNm0fFX/xziX/TqYDFX/x7jT/AsYfuwlCl+YKjoyE/uPnhrtZzNAz5wa8ebvkla0NOA142SGcqsHJuhfO3rvB34p9q9u/4K+vsdw+vXM0VP79P/MU/l/hPHQEQf/HvI/6QbPj/xt89xspn13e9ntff3Po0wChsfdqnf/x5qh4t3McO5potAj6/7RAvnRVwlV6nmpFzvvKzN6eF/1i+8IPfsGbDJvEX/9zhX1sAiL/49xn/vXaey+47bt1yuetveiiV9bzl7sdZuWp9yy8/YekidnrTxKOFe4z+xhkBP9m6wvu2G+KwLSv8n6I/XGcQ+I9P7pMi/gBPPruei370e/EX/9zhD2N3AYi/+PcZf0j24J/No8mG7pP8TKOjITf86mFOPqL5nO0v2W8Htpw1jZ3edMXyP3zulGXA9R3QsTmATQGsC2BtEPBMBVYOwWMVeGQ44P5h+N20gDsCWIfpCfwQPcynF/iP5as/+j2nLV3MvDkzxF/8c4M/QLDHaZeG4i/+/ca/2bJhyuvZVbsB/OGzp4w9VbCTQsBkqdcfpDXz6dRlneFP/POEf4ICQPzFv9z4VycuBCwCxF/8xT/3+EOzeQDEX/zFvyY7vbk/1wUY8Rd/8e81/mHjAkD8xV/868UiILvwi7/4i397x9s6pwDEX/zFv1WbD3s6IPu9fvEXf/Fv2m5F/MVf/Ntvc8e3jI8EOBog/uIv/rnDn6BmBED8xV/822sz+sfD/3KyowHiL/7inyv8q0YAxF/8xb8T/KPRgG94XUCf4Rd/8Rf/7o+3wR6nXRaKv/iLf2f4V8eRgAH3+sVf/MW/reNiBQjEX/zFvzv8J40EOBog/uIv/pnGHwiCPV592fhy4i/+4t8Z/pM//fBnHA0Qf/EX/8ziDxBU7PmLv/iniz/Ajn/pdQHiL/7in1n8gfgiQPEXf/FPD3+LgPTgF3/xF//eHW+D3atOAYi/+It/OvhXJz4dAJ4SSK/XL/7iL/7dHheD5gWA+Iu/+He134VVyz7yaa8LEH/xF/9M4A/V1wCIv/iLf+/wB9jhrZ4SEH/xF/9M4A80ehiQ+Iu/+KeK/1gsAhrDL/7iL/79Pd6OnQKYaEf8xV/8e4J/deLTAeApgWS9fvEXf/FP83gb7c01BYD4i7/49xz/OoVAmYsA8Rd/8e//8TaA6lMA4i/+4t9X/Algh/NLfUpA/MVf/Ad4vK2Iv/iL/2DwH0sJi4Bk5/vFX/zFv6fH22D30y9Lto+Jv/iLf+r4V+eRT5XiuoBk8Iu/+It/L4+3weQCoPF7J/7iL/49xb9OIVDEIkD8xV/8M4I/NLoNUPzFX/wHgj/A9sU8JSD+4i/+GTveVsRf/MU/O/iH8bLbv61QRYD4i7/4Z/B4W+nrzij+4i/+LfEfHwmYKALyWggkv9hP/MVf/Pt+vJ18DUD0OfEXf/EfKP6T8+gnc3ddQHL4xV/8xb9fx9ug+hhWsecv/uKfbfwnjQaIv/iLv/h3d2yMl6uIv/iLf7bxHy8C3p6LIkD8xV/8c4B/bQEg/uIv/pnFf2y5qiIga4VAe+f7xV/8xX+g+MPYNQBTd8ZQ/MVf/LOF/+Q8+onMXBcwsuBdVy5vdx8Rf/EX/77iP2XJij1/8Rf//OE/aTRA/MVf/MW/7WNYRfzFX/zzh39GigDxF3/xzyn+4wVA2Kpp8Rd/8c8c/mNZ+I6+FwEj4i/+4p8r/Ot+RbD4jMuatyH+4i/+mcU/rFp2xcf78jChCP4O9hHxF3/xH1jPv4MCQPzFX/xzgX914kKgF0WA+Iu/+OcP/4Zf2Wwq4KCTlRJ/8Rf/weEPsPAdV/bilID4i7/4Fwj/xgWAPX/xF/9c4j/WUMpFgPiLv/jnE/+mbVbEX/zFv1j4j/1z4Tuv7HbSoBHxF3/xLyb+MPkagCD5dhZ/8Rf/7OI/OSv++VXtXhcwAb/4i7/45xX/picEKvb8xV/8i40/1IwGiL/4i3/Je/61BUDQxpeIv/iLf67wb7MIEH/xF/9i4N/yRsCKPX/xF//i41+nCJhcCIyIv/iLfzl6/mMfDBafeVmy45v4i7/45xr/yW3+8WPj1wXUwi/+4i/+RcA/aIZ/NAKQrJlA/MVf/IuDP0CMvviLv/iXEH8gwQjAxLKh+Iu/+BcD/7R+j8Vf/MU/c/hP6rY3AL3lCEDtTh6k+Qsu/uIv/uIv/uIv/oPBH5pPBdzlzij+4i/+4i/+4i/+fcSfpPjXnwmw+U6ewmOCxV/8xV/8xV/8xb8H+AdJ8a8/AmDPX/zFX/zFX/zFv7A9/7FUOtjJA/EXf/EXf/EXf/HPFP5BO/jXFgD2/MVf/MVf/MVf/Avf868tANrHP0i+UuIv/uIv/uIv/uLfQ/yDdvGPCgB7/uIv/uIv/uIv/qXp+deOAHS2MwbiL/7iL/7iL/7iP1D8g07wHy8Auuj5B+Iv/uIv/uIv/uKfL/wBKg77i7/4i7/4i7/45w5/usF/fASgy1/wQPzFX/zFX/zFX/z7in/QDf6NCwB7/uIv/uIv/uIv/oXs+Y8tW0kJ/0D8xV/8xV/8xV/8+4J/kEablRR7/kFaBw3xF3/xF3/xF3/x7x3+tQWAw/7iL/7iL/7iL/5Zxj/VNisp4x+ktfHEX/zFX/zFX/zFf+ovTVptVnrQ8w/EX/zFX/zFX/zFP7v4T4wApId/g6cSib/4i7/4i7/4i39W8E9eAHjOX/zFX/zFX/zFfxD4p9xmOwVA5/gH4i/+4i/+4i/+4t8V/kEv8G9dAHTf809UFoi/+Iu/+Iu/+It///APSTQVcNfD/oH4i7/4i7/4i7/4Zwf/+jMBpou/PX/xF3/xF3/xF//28KfX+EPTqYBTxT8Qf/EXf/EXf/EX/0T4B2mvZ73jYqWPPf9A/MVf/MVf/MVf/AePf20B0J9h/0D8xV/8xV/8xV/8B4v/RAHQ33P+gfiLv/iLv/iLv/gPDv+oABjMBX9BD9oUf/EXf/EXf/EX/4THxcoA8B9bLuhBm+Iv/uIv/uIv/uKfYLnKgG/1C3rQpviLv/iLv/iLv/jTsgAY+H3+A58yWPzFX/zFX/zFv0z4A1QyMsnPwKYMFn/xF3/xF3/xLxv+4yMAA8Z/6hLiL/7iL/7iL/7i3zP8608FPNgr8wPxF3/xF3/xF3/x7y3+U0cAsnFbXiD+4i/+4i/+4i/+vcO/tgDI1j35gfiLv/iLv/iLv/j3Bv+JAiCbT/UL6MGOI/7iL/7iL/7iX3b8owIg24/0DdJ8k8Vf/MVf/MVf/MW/egQgm/hPLCX+4i/+4i/+4i/+qeEPMJxx/CdvwlD8xV/8xV/8xT/D+AdhD9YzbfyTjQAMHv9k30X8xV/8xV/8xV/8E7dZyRH+bZcF4i/+4i/+4i/+4l8/wznDf/ISofiLv/iLv/iL/wDxD9Jtsz/4h0EbUwFnCP/qZQPxF3/xF3/xF3/xbw9/SDgVcEbxr/tV4i/+4i/+4i/+4t/6GDacc/xrPhKONy3+4i/+4i/+4t8T/IP02+w//rUjAPnFv7rdQPzFX/zFX/zFX/xbH8OGC4T/xBEtSH4MFH/xF3/xF3/xb9FmMGmSn9zjHxUAxcK/3rUBofiLv/iLv/iLfwdtToGlKPhDnYsAC4J/668Wf/EXf/EXf/EvKf7RCECx8a8/GiD+4i/+4i/+4l+/zboHjaLhX1MAFBj/2habXB8g/uIv/uIv/qXFv+EOUUT8xwuAkuDf9PoA8Rd/8Rd/8S8l/kGzb1RU/AGGS4j/lI+GdZoWf/EXf/EX/0LjHyR4pG9h8Seo9yyA8uBf3e7YAFCY+s4o/uIv/uIv/lnCP2i8bHnwhwQzAZYA/0a7RNj1zij+4i/+4i/+WcA/aN1mufCvLQDEv9FXh+Iv/uIv/uKfS/wTPj6+fPhPFADin6ylFqcIxF/8xV/8xX/g+AfttVlO/KMCQPzbabPhKQLxF3/xF3/xHxj+QWdtlhf/iREA8e+kzeqHQoRp/YKLv/iLv/iLf6JjWNBdm+XGP3kBIP6t2g0a7U/iL/7iL/7in8rvXZDiU/1Kj3+yAkD8O2k3aPWjib/4i7/4i3/TZYOujmHi3zLD4p86/o1bC5pvSvEXf/EX/5LiH6R6DBP/RBkW/57j3151O/GZUPzFX/zFvyD4B53uI+LfG/wJAv4/CkZfKpw9FEkAAAAASUVORK5CYII=','base64');
const SADMIN_MANIFEST = JSON.stringify({
  id:'/sadmin/',
  name:'Sadmin',
  short_name:'Sadmin',
  description:'Panel web móvil independiente para subadministradores de LIZLOTTERY.',
  lang:'es-DO',
  start_url:'/sadmin/',
  scope:'/sadmin/',
  display:'standalone',
  orientation:'portrait-primary',
  background_color:'#07111f',
  theme_color:'#4338ca',
  icons:[
    {src:'/sadmin/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
    {src:'/sadmin/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}
  ]
});
const SADMIN_MOBILE_STYLE = `<style id="vf-sadmin-mobile-style">
:root{--sadmin-bg:#07111f;--sadmin-panel:#0d1b2a;--sadmin-card:#10243a;--sadmin-line:#263c55;--sadmin-primary:#4f46e5;--sadmin-primary2:#0891b2;--sadmin-text:#e6f4ff;--sadmin-muted:#9fb3c8}
html.vf-sadmin-mobile-root,body.vf-sadmin-mobile{margin:0!important;width:100%!important;min-height:100%!important;background:var(--sadmin-bg)!important;overflow-x:hidden!important}
body.vf-sadmin-mobile{padding:0!important;color:var(--sadmin-text)!important;-webkit-text-size-adjust:100%!important;touch-action:manipulation}
body.vf-sadmin-mobile *{box-sizing:border-box}
body.vf-sadmin-mobile #app{min-height:100dvh;width:100%;overflow-x:hidden}
body.vf-sadmin-mobile .vf184-shell{display:block!important;min-height:100dvh!important;width:100%!important}
body.vf-sadmin-mobile .vf184-workspace{width:100%!important;min-width:0!important;margin:0!important}
body.vf-sadmin-mobile .side.vf184-sidebar{position:fixed!important;z-index:10020!important;left:0!important;top:0!important;bottom:0!important;width:min(86vw,330px)!important;max-width:330px!important;height:100dvh!important;transform:translateX(-104%)!important;transition:transform .2s ease!important;overflow-y:auto!important;overscroll-behavior:contain;background:linear-gradient(180deg,rgba(17,28,54,.96),rgba(7,17,31,.93))!important;border-right:1px solid rgba(148,195,229,.25)!important;box-shadow:18px 0 45px rgba(0,0,0,.40)!important;backdrop-filter:blur(12px) saturate(1.06)!important;-webkit-backdrop-filter:blur(12px) saturate(1.06)!important}
body.vf-sadmin-mobile.vf-sadmin-menu-open .side.vf184-sidebar{transform:translateX(0)!important}
body.vf-sadmin-mobile .vf-sadmin-backdrop{display:none;position:fixed;z-index:10010;inset:0;background:rgba(2,8,23,.68);backdrop-filter:blur(2px)}
body.vf-sadmin-mobile.vf-sadmin-menu-open .vf-sadmin-backdrop{display:block}
body.vf-sadmin-mobile .vf184-topbar{position:sticky!important;top:0!important;z-index:9000!important;min-height:62px!important;padding:8px 10px!important;gap:8px!important;background:rgba(7,17,31,.96)!important;border-bottom:1px solid var(--sadmin-line)!important;backdrop-filter:blur(14px)}
body.vf-sadmin-mobile .vf184-top-left{gap:8px!important;min-width:0!important}
body.vf-sadmin-mobile .vf184-menu-toggle{display:inline-flex!important;width:44px!important;height:44px!important;align-items:center!important;justify-content:center!important;font-size:23px!important;border-radius:13px!important;background:#15253a!important;color:#fff!important;border:1px solid #31465f!important}
body.vf-sadmin-mobile .vf184-eyebrow{font-size:10px!important;color:#7dd3fc!important;letter-spacing:.9px!important}
body.vf-sadmin-mobile #vf184ModuleTitle{font-size:16px!important;line-height:1.15!important;margin:2px 0 0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;max-width:52vw!important}
body.vf-sadmin-mobile .vf184-top-actions{gap:6px!important}
body.vf-sadmin-mobile .vf184-live-pill,body.vf-sadmin-mobile .vf184-user-chip b{display:none!important}
body.vf-sadmin-mobile .vf184-user-chip,body.vf-sadmin-mobile .vf184-icon-btn{width:42px!important;height:42px!important;min-width:42px!important;padding:0!important;justify-content:center!important}
body.vf-sadmin-mobile .vf184-pos-btn{display:none!important}
body.vf-sadmin-mobile .main{width:100%!important;min-width:0!important;max-width:100vw!important;overflow-x:hidden!important;padding:12px 10px 92px!important;background:radial-gradient(circle at top right,rgba(79,70,229,.15),transparent 30%),var(--sadmin-bg)!important}
body.vf-sadmin-mobile .vf184-page-enter{width:100%!important;min-width:0!important}
body.vf-sadmin-mobile h1{font-size:22px!important;line-height:1.15!important;margin:4px 0 12px!important}
body.vf-sadmin-mobile h2{font-size:17px!important}
body.vf-sadmin-mobile h3{font-size:15px!important}
body.vf-sadmin-mobile .card{width:100%!important;max-width:100%!important;margin:0 0 11px!important;padding:13px!important;border-radius:16px!important;overflow:hidden!important;background:linear-gradient(145deg,rgba(16,36,58,.98),rgba(9,25,42,.98))!important;border-color:var(--sadmin-line)!important;box-shadow:0 9px 28px rgba(0,0,0,.18)!important}
body.vf-sadmin-mobile .grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important}
body.vf-sadmin-mobile .grid>.card{margin:0!important;min-width:0!important}
body.vf-sadmin-mobile .kpi{font-size:21px!important;overflow-wrap:anywhere}
body.vf-sadmin-mobile .row{display:flex!important;flex-wrap:wrap!important;gap:8px!important}
body.vf-sadmin-mobile .main [style*="grid-template-columns"]{grid-template-columns:1fr!important}
body.vf-sadmin-mobile .main [style*="min-width"]{min-width:0!important}
body.vf-sadmin-mobile input,body.vf-sadmin-mobile select,body.vf-sadmin-mobile textarea,body.vf-sadmin-mobile button{font-size:16px!important}
body.vf-sadmin-mobile .inp{width:100%!important;max-width:100%!important;min-height:46px!important;border-radius:12px!important}
body.vf-sadmin-mobile .btn{min-height:44px!important;border-radius:12px!important;padding:9px 13px!important;white-space:normal!important}
body.vf-sadmin-mobile .smallbtn{min-height:38px!important}
body.vf-sadmin-mobile table.table{display:block!important;width:100%!important;max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;white-space:nowrap!important;border-radius:12px!important}
body.vf-sadmin-mobile table.table th,body.vf-sadmin-mobile table.table td{padding:9px 8px!important;vertical-align:top!important}
body.vf-sadmin-mobile .vf152-monitor-filters{display:grid!important;grid-template-columns:1fr!important}
body.vf-sadmin-mobile .vf152-monitor-summary{grid-template-columns:1fr!important}
body.vf-sadmin-mobile .vf152-monitor-ticket{grid-template-columns:1fr!important;gap:9px!important}
body.vf-sadmin-mobile .vf152-ticket-money{align-items:flex-start!important}
body.vf-sadmin-mobile .vf152-preview-window{width:calc(100vw - 16px)!important;max-width:none!important;max-height:calc(100dvh - 16px)!important;margin:8px!important}
body.vf-sadmin-mobile .modal,body.vf-sadmin-mobile [role="dialog"]{max-width:calc(100vw - 18px)!important}
body.vf-sadmin-mobile .vf-subadmin-session-banner{display:grid!important;grid-template-columns:1fr!important;gap:4px!important;text-align:left!important}
body.vf-sadmin-mobile .vf185-brand-title{font-size:22px!important}
body.vf-sadmin-mobile .vf-sadmin-brand-icon{width:64px;height:64px;border-radius:18px;display:block;margin:0 0 10px;box-shadow:0 10px 30px rgba(8,145,178,.25)}
body.vf-sadmin-mobile .vf-sadmin-login-shell{min-height:100dvh;display:flex;align-items:flex-start;justify-content:center;padding:clamp(28px,8vh,78px) 14px 40px;background:radial-gradient(circle at 80% 8%,rgba(8,145,178,.35),transparent 28%),radial-gradient(circle at 10% 22%,rgba(79,70,229,.32),transparent 32%),#07111f}
body.vf-sadmin-mobile .vf-sadmin-login{width:min(100%,430px)!important;padding:22px!important;border-radius:24px!important;border:1px solid #304a68!important;background:rgba(9,25,42,.96)!important;box-shadow:0 24px 70px rgba(0,0,0,.42)!important;overflow:visible!important}
body.vf-sadmin-mobile .vf-sadmin-login h1{margin:0!important;font-size:29px!important}
body.vf-sadmin-mobile .vf-sadmin-login .inp{margin-top:11px!important;scroll-margin-bottom:42dvh}
body.vf-sadmin-mobile .vf-sadmin-login .btn{width:100%!important;margin-top:12px!important}
body.vf-sadmin-mobile .vf-sadmin-login-note{color:var(--sadmin-muted);font-size:13px;line-height:1.5}
body.vf-sadmin-mobile .vf-sadmin-access-badge{display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border-radius:999px;background:rgba(79,70,229,.18);border:1px solid rgba(129,140,248,.42);font-size:11px;font-weight:800;letter-spacing:.35px;color:#c7d2fe;margin:10px 0 4px}
body.vf-sadmin-mobile .vf-sadmin-login-form{display:grid!important;gap:0!important;margin:0!important}
body.vf-sadmin-mobile .vf-sadmin-remember-row{display:flex!important;align-items:center!important;gap:10px!important;min-height:42px!important;margin:8px 2px 1px!important;padding:7px 9px!important;border-radius:12px!important;border:1px solid rgba(125,211,252,.25)!important;background:rgba(15,38,61,.82)!important;color:#F2F8FF!important;font-size:13px!important;font-weight:750!important;cursor:pointer!important}
body.vf-sadmin-mobile .vf-sadmin-remember-row input{position:absolute!important;opacity:0!important;pointer-events:none!important}
body.vf-sadmin-mobile .vf-sadmin-remember-box{width:20px!important;height:20px!important;flex:0 0 20px!important;border-radius:6px!important;border:1px solid rgba(125,211,252,.78)!important;background:rgba(4,16,31,.82)!important;display:grid!important;place-items:center!important}
body.vf-sadmin-mobile .vf-sadmin-remember-box:after{content:'';width:9px;height:5px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg) translate(1px,-1px);opacity:0}
body.vf-sadmin-mobile .vf-sadmin-remember-row input:checked+.vf-sadmin-remember-box{background:linear-gradient(135deg,#4F46E5,#0891B2)!important;border-color:#DDF7FF!important;box-shadow:0 0 0 3px rgba(56,189,248,.12)!important}
body.vf-sadmin-mobile .vf-sadmin-remember-row input:checked+.vf-sadmin-remember-box:after{opacity:1}
body.vf-sadmin-mobile .vf-sadmin-clear-session{margin-top:10px!important}


/* SADMIN V2: menu legible y navegación móvil estable */
html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav{display:block!important;overflow-y:auto!important;overflow-x:hidden!important;padding:12px 10px 18px!important}
html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav-section{display:grid!important;gap:4px!important;margin:0 0 14px!important}
html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav-section>span{display:block!important;padding:0 9px 5px!important;font-size:9px!important}
html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button{display:flex!important;width:100%!important;min-width:0!important;justify-content:flex-start!important;padding:10px 11px!important;color:#F4FAFF!important;background:rgba(255,255,255,.07)!important;border:1px solid rgba(159,211,244,.13)!important;opacity:1!important}
html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button:hover,html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button:focus-visible{background:rgba(125,211,252,.16)!important;border-color:rgba(125,211,252,.40)!important;color:#FFFFFF!important}
html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button.active,html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button[aria-current="page"]{background:linear-gradient(100deg,rgba(67,56,202,.91),rgba(8,145,178,.82))!important;border-color:rgba(186,230,253,.66)!important;color:#FFFFFF!important;box-shadow:0 8px 20px rgba(3,12,28,.24)!important}
html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav .vf159-nav-label{display:inline!important;visibility:visible!important;opacity:1!important;white-space:normal!important;font-size:13px!important;line-height:1.2!important;color:inherit!important;text-shadow:0 1px 2px rgba(0,0,0,.28)!important}
html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav .vf159-nav-icon{display:inline-grid!important;place-items:center!important;flex:0 0 24px!important}

/* Bancas: controles de licencia, estado y eliminación más compactos */
body.vf-sadmin-mobile .main.tab-bancas .vf155-actions{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px!important;min-width:188px!important}
body.vf-sadmin-mobile .main.tab-bancas .vf155-actions .btn{min-height:30px!important;padding:5px 7px!important;border-radius:8px!important;font-size:11px!important;line-height:1.15!important;margin:0!important}
body.vf-sadmin-mobile .main.tab-bancas .vf155-actions .vf155-delete-complete{grid-column:1/-1!important}
body.vf-sadmin-mobile .main.tab-bancas table.table th,body.vf-sadmin-mobile .main.tab-bancas table.table td{padding:7px 6px!important;font-size:12px!important}

/* Usuarios registrados: tarjetas completas sin desplazamiento lateral */
body.vf-sadmin-mobile .vf-sadmin-users-card{overflow:visible!important}
body.vf-sadmin-mobile .vf-sadmin-users-help{margin:-4px 0 12px!important;color:var(--sadmin-muted)!important}
body.vf-sadmin-mobile .vf-sadmin-users-list{width:100%!important;overflow:visible!important}
body.vf-sadmin-mobile .vf-sadmin-users-table,body.vf-sadmin-mobile .vf-sadmin-users-table tbody{display:block!important;width:100%!important;overflow:visible!important;white-space:normal!important}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:first-child{display:none!important}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child){display:block!important;width:100%!important;margin:0 0 12px!important;padding:10px!important;border:1px solid var(--sadmin-line)!important;border-radius:14px!important;background:rgba(7,17,31,.5)!important}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td{display:block!important;width:100%!important;min-width:0!important;padding:9px 0!important;border:0!important;border-bottom:1px solid rgba(159,179,200,.16)!important;border-radius:0!important;background:transparent!important;white-space:normal!important;overflow-wrap:anywhere!important}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:last-child{border-bottom:0!important;padding-bottom:0!important}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:before{display:block!important;margin-bottom:5px!important;color:#7dd3fc!important;font-size:10px!important;font-weight:900!important;letter-spacing:.55px!important;text-transform:uppercase!important}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:nth-child(1):before{content:'Banca'}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:nth-child(2):before{content:'Usuario'}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:nth-child(3):before{content:'Estado'}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:nth-child(4):before{content:'Permisos y configuración'}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:nth-child(5):before{content:'Acceso y sesión'}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:nth-child(6):before{content:'Acciones'}
body.vf-sadmin-mobile .vf-sadmin-users-table .permGroups{max-width:100%!important;overflow:visible!important}
body.vf-sadmin-mobile .vf-sadmin-users-table .permGroups .card{padding:10px!important;margin:7px 0!important;border-radius:12px!important}
body.vf-sadmin-mobile .vf-sadmin-users-table .permGroups [style*="grid-template-columns"]{display:grid!important;grid-template-columns:1fr!important;gap:6px!important}
body.vf-sadmin-mobile .vf-sadmin-users-table .permGroups label{display:flex!important;align-items:flex-start!important;gap:7px!important;white-space:normal!important}
body.vf-sadmin-mobile .vf-sadmin-users-table .permGroups input[type="checkbox"]{flex:0 0 auto!important;margin-top:2px!important}
body.vf-sadmin-mobile .vf-sadmin-users-table>tbody>tr:not(:first-child)>td:last-child .btn{display:inline-flex!important;width:auto!important;min-height:32px!important;padding:6px 8px!important;margin:3px 3px 3px 0!important;font-size:11px!important;border-radius:8px!important}

@media(max-width:420px){body.vf-sadmin-mobile .grid{grid-template-columns:1fr!important}body.vf-sadmin-mobile #vf184ModuleTitle{max-width:46vw!important}}
@media(min-width:901px){body.vf-sadmin-mobile .side.vf184-sidebar{transform:none!important;position:fixed!important}body.vf-sadmin-mobile .vf184-workspace{padding-left:280px!important}body.vf-sadmin-mobile .vf-sadmin-backdrop{display:none!important}}
</style>`;
const SADMIN_MOBILE_PRELUDE = `<script id="vf-sadmin-prelude">
window.__VF_SADMIN_MODE__=true;
document.documentElement.classList.add('vf-sadmin-mobile-root');
</script>`;
const SADMIN_MOBILE_RUNTIME = `<script id="vf-sadmin-runtime">
(function(){
  function body(){document.body.classList.add('vf-sadmin-mobile');}
  function ensureBackdrop(){
    if(document.querySelector('.vf-sadmin-backdrop'))return;
    var el=document.createElement('div');el.className='vf-sadmin-backdrop';el.setAttribute('aria-hidden','true');
    el.addEventListener('click',function(){document.body.classList.remove('vf-sadmin-menu-open');});
    document.body.appendChild(el);
  }
  function closeMenu(){document.body.classList.remove('vf-sadmin-menu-open');}
  function install(){
    body();ensureBackdrop();
    window.vf184ToggleSidebar=function(){document.body.classList.toggle('vf-sadmin-menu-open');};
    document.addEventListener('click',function(ev){
      var nav=ev.target&&ev.target.closest?ev.target.closest('.vf184-nav button,.vf184-logout-btn'):null;
      if(nav)closeMenu();
    },true);
    document.addEventListener('pointerup',function(ev){
      var nav=ev.target&&ev.target.closest?ev.target.closest('.vf184-nav button'):null;
      if(nav)setTimeout(closeMenu,0);
    },true);
    window.addEventListener('hashchange',closeMenu);
    window.addEventListener('popstate',closeMenu);
    document.addEventListener('focusin',function(ev){
      var field=ev.target;
      if(field&&/^(INPUT|SELECT|TEXTAREA)$/.test(field.tagName)){
        setTimeout(function(){try{field.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}},180);
      }
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
</script>`;
function sadminResponseHeaders(contentType){
  return {
    'Content-Type':contentType,
    'Cache-Control':'no-store, no-cache, must-revalidate, max-age=0',
    'Pragma':'no-cache',
    'Expires':'0',
    'X-Robots-Tag':'noindex, nofollow, noarchive',
    'Cross-Origin-Resource-Policy':'same-origin'
  };
}
function serveSadminMobile(res){
  const file=path.join(ROOT,'admin','index.html');
  if(!fs.existsSync(file)) return sendPublicNotFound(res);
  let html=fs.readFileSync(file,'utf8');
  html=html.replace(/<title>[\s\S]*?<\/title>/i,'<title>Sadmin</title>');
  const headClose=html.toLowerCase().indexOf('</head>');
  const headInjection=[
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    '<meta name="theme-color" content="#4338ca">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="apple-mobile-web-app-title" content="Sadmin">',
    '<link rel="manifest" href="/sadmin/manifest.webmanifest">',
    '<link rel="icon" type="image/png" sizes="192x192" href="/sadmin/icon-192.png">',
    '<link rel="apple-touch-icon" href="/sadmin/icon-192.png">',
    SADMIN_MOBILE_STYLE,
    SADMIN_MOBILE_PRELUDE
  ].join('\n');
  html=headClose>=0?html.slice(0,headClose)+headInjection+'\n'+html.slice(headClose):headInjection+html;
  const bodyClose=html.toLowerCase().lastIndexOf('</body>');
  html=bodyClose>=0?html.slice(0,bodyClose)+SADMIN_MOBILE_RUNTIME+'\n'+html.slice(bodyClose):html+SADMIN_MOBILE_RUNTIME;
  const payload=Buffer.from(html,'utf8');
  const headers=sadminResponseHeaders('text/html; charset=utf-8');
  headers['Content-Length']=String(payload.length);
  res.writeHead(200,headers);return res.end(payload);
}
function serveSadminManifest(res){
  const payload=Buffer.from(SADMIN_MANIFEST,'utf8');
  const headers=sadminResponseHeaders('application/manifest+json; charset=utf-8');
  headers['Content-Length']=String(payload.length);
  res.writeHead(200,headers);return res.end(payload);
}
function serveSadminIcon(res,size){
  const payload=Number(size)===512?SADMIN_ICON_512:SADMIN_ICON_192;
  const headers=sadminResponseHeaders('image/png');
  headers['Content-Length']=String(payload.length);
  res.writeHead(200,headers);return res.end(payload);
}
// ==================== FIN SADMIN WEB MOVIL INDEPENDIENTE V1 ====================

// LIZLOTTERY_R49_H4_PROTECCION_INSPECCION_Y_METADATOS
function sendPublicNotFound(res){
  res.statusCode=404;
  res.setHeader('Content-Type','text/plain; charset=utf-8');
  res.setHeader('Cache-Control','no-store, no-cache, must-revalidate, max-age=0');
  res.end('No encontrado');
}
function publicPathIsSensitive(pathname){
  const value=String(pathname||'').toLowerCase();
  if(value.endsWith('.map')) return true;
  return [
    '/backend/','/database/','/backups/','/node_modules/','/tests/','/scripts/',
    '/package.json','/package-lock.json','/.env','/.env.example','/version.txt'
  ].some(item=>value===item||value.startsWith(item));
}
function publicAssetOpenedAsDocument(req,pathname){
  const value=String(pathname||'').toLowerCase();
  if(!value.endsWith('.js')&&!value.endsWith('.css')) return false;
  const destination=String(req.headers['sec-fetch-dest']||'').trim().toLowerCase();
  if(!destination) return false; // compatibilidad con WebView/navegadores antiguos
  if(value.endsWith('.js')) return destination!=='script'&&destination!=='worker'&&destination!=='sharedworker';
  return destination!=='style';
}

// H35: estabilidad visual global. Mantiene visible la pantalla actual durante sincronizaciones de fondo,
// conserva foco y desplazamiento y evita ocultamientos breves sin alterar navegación, ventas o impresión.
const POS_GLOBAL_STABILITY_RUNTIME_H35=String.raw`<script id="vf221-global-stability-runtime">
(function(){
  'use strict';
  if(window.__vf221GlobalStability)return;
  window.__vf221GlobalStability=true;

  var ROOT=document.documentElement;
  var lastUserAction=0;
  var inFlight=0;
  var backgroundTimer=0;
  var scanTimer=0;
  var protectedNodes=[];
  var nodeState=typeof WeakMap==='function'?new WeakMap():null;
  var originalFetch=typeof window.fetch==='function'?window.fetch.bind(window):null;

  function now(){return Date.now?Date.now():(new Date()).getTime();}
  function userRecently(ms){return now()-lastUserAction<Number(ms||1200);}
  function noteUser(){lastUserAction=now();ROOT.removeAttribute('data-vf221-background-sync');}
  ['pointerdown','touchstart','mousedown','keydown','input','change','submit'].forEach(function(name){
    document.addEventListener(name,noteUser,true);
  });

  function visible(el){
    if(!el||!el.isConnected)return false;
    var style;
    try{style=getComputedStyle(el);}catch(error){return false;}
    if(style.display==='none'||style.visibility==='hidden'||Number(style.opacity||1)<.02)return false;
    var rect=el.getBoundingClientRect();
    return rect.width>80&&rect.height>60;
  }
  function excluded(el){
    if(!el||!el.matches)return true;
    return el.matches('#vf205-login-layer,#vf204-login-layer,#vf203-login-layer,.vf-sadmin-backdrop,.backdrop,[aria-hidden="true"],script,style,link');
  }
  function candidate(el){
    if(excluded(el)||!visible(el))return false;
    var rect=el.getBoundingClientRect();
    var area=Math.max(1,window.innerWidth||360)*Math.max(1,window.innerHeight||640);
    var special=el.matches('.ticket-preview,[class*="ticket-preview"],.preview,[class*="preview"],.modal-content,.dialog,[role="dialog"]');
    return special||(rect.width*rect.height)>=area*.16;
  }
  function currentInline(el,name){return el.style?el.style.getPropertyValue(name):'';}
  function currentPriority(el,name){return el.style?el.style.getPropertyPriority(name):'';}
  function remember(el){
    if(!nodeState||!el)return;
    var style=getComputedStyle(el);
    nodeState.set(el,{
      displayComputed:style.display==='none'?'block':style.display,
      displayInline:currentInline(el,'display'),displayPriority:currentPriority(el,'display'),
      visibilityInline:currentInline(el,'visibility'),visibilityPriority:currentPriority(el,'visibility'),
      opacityInline:currentInline(el,'opacity'),opacityPriority:currentPriority(el,'opacity'),
      scrollTop:Number(el.scrollTop||0),scrollLeft:Number(el.scrollLeft||0)
    });
  }
  function restoreProperty(el,name,value,priority){
    if(!el||!el.style)return;
    if(value)el.style.setProperty(name,value,priority||'');else el.style.removeProperty(name);
  }
  function protect(el){
    if(!el||el.__vf221Protected)return;
    el.__vf221Protected=true;
    el.classList.add('vf221-stable-surface');
    remember(el);
    protectedNodes.push(el);
  }
  function unprotectDisconnected(){
    protectedNodes=protectedNodes.filter(function(el){return !!(el&&el.isConnected);});
  }
  function scan(){
    scanTimer=0;unprotectDisconnected();
    var selectors='#app,.app,.pos-app,main,.main,.screen,.page,.content,.workspace,.ticket-preview,[class*="ticket-preview"],.preview,[class*="preview"],.modal-content,.dialog,[role="dialog"]';
    var nodes=[];
    try{nodes=Array.prototype.slice.call(document.querySelectorAll(selectors));}catch(error){}
    nodes.forEach(function(el){if(candidate(el))protect(el);});
  }
  function scheduleScan(){if(scanTimer)return;scanTimer=setTimeout(scan,90);}

  function holdVisible(el){
    if(!el||!el.isConnected||userRecently(1400))return;
    var state=nodeState&&nodeState.get(el);
    if(!state){remember(el);state=nodeState&&nodeState.get(el);}
    var style;
    try{style=getComputedStyle(el);}catch(error){return;}
    var hidden=style.display==='none'||style.visibility==='hidden'||Number(style.opacity||1)<.02;
    if(!hidden||el.__vf221Holding)return;
    el.__vf221Holding=true;
    var before={
      display:currentInline(el,'display'),displayPriority:currentPriority(el,'display'),
      visibility:currentInline(el,'visibility'),visibilityPriority:currentPriority(el,'visibility'),
      opacity:currentInline(el,'opacity'),opacityPriority:currentPriority(el,'opacity')
    };
    el.style.setProperty('display',(state&&state.displayComputed)||'block','important');
    el.style.setProperty('visibility','visible','important');
    el.style.setProperty('opacity','1','important');
    el.classList.add('vf221-hold-visible');
    setTimeout(function(){
      if(!el||!el.style)return;
      restoreProperty(el,'display',before.display,before.displayPriority);
      restoreProperty(el,'visibility',before.visibility,before.visibilityPriority);
      restoreProperty(el,'opacity',before.opacity,before.opacityPriority);
      el.classList.remove('vf221-hold-visible');
      el.__vf221Holding=false;
      if(el.isConnected&&visible(el))remember(el);
      scheduleScan();
    },520);
  }

  function controlKey(el){
    if(!el)return null;
    if(el.id)return {type:'id',value:el.id};
    var name=el.getAttribute&&el.getAttribute('name');
    if(name)return {type:'name',value:name};
    return null;
  }
  function captureUi(){
    var active=document.activeElement;
    var tag=String(active&&active.tagName||'').toUpperCase();
    var editable=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(active&&active.isContentEditable===true);
    var snap={time:now(),scrollX:Number(window.scrollX||0),scrollY:Number(window.scrollY||0),active:null};
    if(editable){
      snap.active={key:controlKey(active),value:'value' in active?String(active.value||''):String(active.textContent||''),start:null,end:null};
      try{snap.active.start=active.selectionStart;snap.active.end=active.selectionEnd;}catch(error){}
    }
    return snap;
  }
  function findControl(key){
    if(!key)return null;
    if(key.type==='id')return document.getElementById(key.value);
    var escaped=String(key.value).replace(/\\/g,'\\\\').replace(/"/g,'\\"');
    try{return document.querySelector('[name="'+escaped+'"]');}catch(error){return null;}
  }
  function restoreUi(snap){
    if(!snap||userRecently(700)||now()-snap.time>12000)return;
    var active=snap.active&&findControl(snap.active.key);
    if(active&&active.isConnected){
      try{
        if('value' in active&&String(active.value||'')===''&&snap.active.value!=='')active.value=snap.active.value;
        active.focus({preventScroll:true});
        if(snap.active.start!==null&&typeof active.setSelectionRange==='function')active.setSelectionRange(snap.active.start,snap.active.end);
      }catch(error){}
    }
    if(Math.abs(Number(window.scrollY||0)-snap.scrollY)>120){
      try{window.scrollTo(snap.scrollX,snap.scrollY);}catch(error){}
    }
    protectedNodes.forEach(function(el){
      if(!el||!el.isConnected||!nodeState)return;
      var state=nodeState.get(el);if(!state)return;
      if(Math.abs(Number(el.scrollTop||0)-state.scrollTop)>80)el.scrollTop=state.scrollTop;
      if(Math.abs(Number(el.scrollLeft||0)-state.scrollLeft)>80)el.scrollLeft=state.scrollLeft;
      remember(el);
    });
  }

  function beginBackground(){
    inFlight++;
    if(backgroundTimer||userRecently(700))return;
    backgroundTimer=setTimeout(function(){backgroundTimer=0;if(inFlight>0)ROOT.setAttribute('data-vf221-background-sync','1');},180);
  }
  function endBackground(snap){
    inFlight=Math.max(0,inFlight-1);
    if(!inFlight){
      if(backgroundTimer){clearTimeout(backgroundTimer);backgroundTimer=0;}
      ROOT.removeAttribute('data-vf221-background-sync');
    }
    setTimeout(function(){restoreUi(snap);scheduleScan();},30);
  }
  function backgroundRequest(input,options){
    var method=String(options&&options.method||'GET').toUpperCase();
    if(method!=='GET')return false;
    var url='';try{url=new URL(String(input&&input.url||input),location.href);}catch(error){return false;}
    return url.origin===location.origin&&url.pathname.indexOf('/api/')===0&&url.pathname!=='/api/health';
  }
  if(originalFetch){
    window.fetch=function(input,options){
      var guarded=backgroundRequest(input,options),snap=guarded?captureUi():null;
      if(guarded)beginBackground();
      var result;
      try{result=originalFetch(input,options);}catch(error){if(guarded)endBackground(snap);throw error;}
      return Promise.resolve(result).then(function(value){if(guarded)endBackground(snap);return value;},function(error){if(guarded)endBackground(snap);throw error;});
    };
    window.fetch.__vf221GlobalStable=true;
  }

  function ensureStyle(){
    if(document.getElementById('vf221-global-stability-css'))return;
    var style=document.createElement('style');
    style.id='vf221-global-stability-css';
    style.textContent=
      'html.vf221-global-stable-ui,html.vf221-global-stable-ui body{min-height:100%;}'+
      'html.vf221-global-stable-ui .vf221-stable-surface{backface-visibility:hidden;-webkit-backface-visibility:hidden;}'+
      'html.vf221-global-stable-ui[data-vf221-background-sync="1"] .vf221-stable-surface{transition:none!important;}'+
      'html.vf221-global-stable-ui .vf221-hold-visible{visibility:visible!important;opacity:1!important;}'+
      'html.vf221-global-stable-ui .vf220-stable-ticket-preview{visibility:visible!important;opacity:1!important;}';
    (document.head||document.documentElement).appendChild(style);
  }

  function start(){
    ROOT.classList.add('vf221-global-stable-ui');ensureStyle();scan();
    if(typeof MutationObserver==='function'){
      var observer=new MutationObserver(function(mutations){
        mutations.forEach(function(m){
          if(m.type==='attributes'&&m.target&&m.target.__vf221Protected)holdVisible(m.target);
          if(m.type==='childList')scheduleScan();
        });
      });
      observer.observe(document.documentElement||document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden']});
    }
    document.addEventListener('visibilitychange',function(){if(!document.hidden)scheduleScan();});
    window.addEventListener('pageshow',scheduleScan);
    window.addEventListener('resize',scheduleScan);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
</script>`;

// H36: confirmación antes de limpiar y respuesta inmediata cuando Internet desaparece.
// No recarga el POS, no bloquea la pantalla y limita el tiempo de espera de solicitudes.
const POS_CLEAR_CONFIRM_OFFLINE_RESPONSIVE_RUNTIME_H36=String.raw`<script id="vf222-clear-confirm-offline-responsive">
(function(){
  'use strict';
  if(window.__vf222ClearConfirmOfflineResponsive)return;
  window.__vf222ClearConfirmOfflineResponsive=true;

  var ROOT=document.documentElement;
  var modal=null;
  var pendingClear=null;
  var recovering=false;
  var low=/LizLotteryPerformance\/low/i.test(String(navigator.userAgent||''));
  var originalFetch=typeof window.fetch==='function'?window.fetch.bind(window):null;

  function norm(value){
    var text=String(value==null?'':value);
    try{text=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(error){}
    return text.toLowerCase().replace(/\s+/g,' ').trim();
  }
  function controlText(node){
    if(!node)return '';
    return norm(node.textContent||node.value||node.getAttribute&&node.getAttribute('aria-label')||'');
  }
  function clearControl(node){
    if(!node||!node.closest)return null;
    var control=node.closest('button,input[type="button"],input[type="submit"],[role="button"]');
    if(!control||control.disabled||control.getAttribute('aria-disabled')==='true')return null;
    var text=controlText(control);
    if(!text)return null;
    return /^limpiar(?:\s+(?:jugada|ticket|todo|pantalla|seleccion|selección))?$/.test(text)?control:null;
  }
  function closeModal(){
    if(!modal)return;
    modal.style.display='none';
    modal.setAttribute('aria-hidden','true');
    pendingClear=null;
  }
  function ensureModal(){
    if(modal&&modal.isConnected)return modal;
    modal=document.createElement('div');
    modal.id='vf222-clear-confirm-modal';
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-hidden','true');
    modal.innerHTML=
      '<div class="vf222-clear-card" role="document">'+
        '<div class="vf222-clear-icon" aria-hidden="true">!</div>'+
        '<div class="vf222-clear-copy">'+
          '<strong>Confirmar limpieza</strong>'+
          '<p>¿Estás seguro de que quieres limpiar? Se borrarán las jugadas, números, montos y selecciones que todavía no hayas guardado.</p>'+
        '</div>'+
        '<div class="vf222-clear-actions">'+
          '<button type="button" data-vf222-cancel>Cancelar</button>'+
          '<button type="button" data-vf222-confirm>Sí, limpiar</button>'+
        '</div>'+
      '</div>';
    modal.style.display='none';
    (document.body||document.documentElement).appendChild(modal);

    modal.addEventListener('click',function(event){
      if(event.target===modal||event.target.closest('[data-vf222-cancel]')){
        event.preventDefault();closeModal();return;
      }
      var confirmButton=event.target.closest('[data-vf222-confirm]');
      if(!confirmButton)return;
      event.preventDefault();
      var target=pendingClear;
      closeModal();
      if(!target||!target.isConnected)return;
      target.setAttribute('data-vf222-clear-confirmed','1');
      setTimeout(function(){
        try{target.click();}catch(error){}
      },0);
    });

    document.addEventListener('keydown',function(event){
      if(event.key==='Escape'&&modal&&modal.style.display!=='none'){
        event.preventDefault();closeModal();
      }
    },true);
    return modal;
  }
  function openModal(control){
    pendingClear=control;
    var box=ensureModal();
    box.style.display='flex';
    box.setAttribute('aria-hidden','false');
    setTimeout(function(){
      var cancel=box.querySelector('[data-vf222-cancel]');
      if(cancel)try{cancel.focus({preventScroll:true});}catch(error){cancel.focus();}
    },0);
  }

  document.addEventListener('click',function(event){
    var control=clearControl(event.target);
    if(!control)return;
    if(control.getAttribute('data-vf222-clear-confirmed')==='1'){
      control.removeAttribute('data-vf222-clear-confirmed');
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if(event.stopImmediatePropagation)event.stopImmediatePropagation();
    openModal(control);
  },true);

  function ensureStyle(){
    if(document.getElementById('vf222-clear-offline-css'))return;
    var style=document.createElement('style');
    style.id='vf222-clear-offline-css';
    style.textContent=
      '#vf222-clear-confirm-modal{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(3,12,22,.58);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}'+
      '#vf222-clear-confirm-modal .vf222-clear-card{width:min(420px,94vw);border-radius:18px;padding:20px;background:var(--vf216-card,#fff);color:var(--vf216-text,#172433);border:1px solid var(--vf216-line,#d5dde5);box-shadow:0 24px 70px rgba(0,0,0,.35);font-family:system-ui,-apple-system,Segoe UI,sans-serif}'+
      '#vf222-clear-confirm-modal .vf222-clear-icon{display:flex;width:42px;height:42px;align-items:center;justify-content:center;border-radius:50%;margin:0 0 12px;background:var(--vf216-danger-soft,#fde8eb);color:var(--vf216-danger,#b64050);font-size:24px;font-weight:900}'+
      '#vf222-clear-confirm-modal strong{display:block;font-size:19px;line-height:1.2;margin-bottom:8px;color:inherit}'+
      '#vf222-clear-confirm-modal p{margin:0;color:var(--vf216-muted,#536271);font-size:14px;line-height:1.45}'+
      '#vf222-clear-confirm-modal .vf222-clear-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:18px}'+
      '#vf222-clear-confirm-modal button{min-height:44px;border-radius:12px;padding:0 15px;font-weight:800;border:1px solid var(--vf216-line,#d5dde5);background:var(--vf216-surface-alt,#eef3f6);color:var(--vf216-text,#172433)}'+
      '#vf222-clear-confirm-modal [data-vf222-confirm]{background:linear-gradient(135deg,var(--vf216-danger,#b64050),var(--vf216-danger-dark,#812d3b));color:#fff;border-color:var(--vf216-danger-dark,#812d3b)}'+
      'html[data-vf222-offline-responsive="1"] body{visibility:visible!important;opacity:1!important}'+
      'html[data-vf222-offline-responsive="1"] #app,html[data-vf222-offline-responsive="1"] main,html[data-vf222-offline-responsive="1"] .main,html[data-vf222-offline-responsive="1"] .pos-app{visibility:visible!important;opacity:1!important}';
    (document.head||document.documentElement).appendChild(style);
  }

  function pathOf(value){
    try{return new URL(String(value&&value.url||value),location.href).pathname;}catch(error){return '';}
  }
  function methodOf(options){
    return String(options&&options.method||'GET').toUpperCase();
  }
  function timeoutFor(input,options){
    var path=pathOf(input),method=methodOf(options);
    if(path==='/api/health')return low?18000:14000;
    if(method==='GET')return low?26000:20000;
    if((path==='/api/tickets'||path==='/api/v1/tickets')&&method==='POST')return low?55000:45000;
    return low?40000:32000;
  }
  function timeoutError(){
    var error=new Error('Conexión interrumpida. La pantalla continúa disponible.');
    error.name='LizLotteryNetworkTimeout';
    error.__vfOffline=true;
    error.__vf222TimedOut=true;
    return error;
  }
  function hold(){
    ROOT.setAttribute('data-vf222-offline-responsive','1');
    try{
      if(window.LizLotteryNetworkGuard&&window.LizLotteryNetworkGuard.networkHint){
        window.LizLotteryNetworkGuard.networkHint();
      }
    }catch(error){}
  }
  function recover(){
    ROOT.removeAttribute('data-vf222-offline-responsive');
    recovering=true;
    setTimeout(function(){recovering=false;},1800);
    try{
      window.dispatchEvent(new CustomEvent('lizlottery:soft-network-restored'));
    }catch(error){}
  }
  function softSync(){
    recover();
    ['refreshLotteries','refreshResults','loadLotteries','loadResults'].forEach(function(name){
      var fn=window[name];
      if(typeof fn==='function'){
        try{setTimeout(function(){try{fn({source:'H36_SOFT_RECOVERY'});}catch(error){}},0);}catch(error){}
      }
    });
  }
  window.LizLotteryOfflineResponsive={
    hold:hold,
    recover:recover,
    softSync:softSync,
    isHolding:function(){return ROOT.getAttribute('data-vf222-offline-responsive')==='1';}
  };

  if(originalFetch){
    window.fetch=function(input,options){
      options=Object.assign({},options||{});
      var callerSignal=options.signal||null;
      var controller=null;
      var timer=0;
      var timedOut=false;
      if(!callerSignal&&window.AbortController){
        controller=new AbortController();
        options.signal=controller.signal;
        timer=setTimeout(function(){
          timedOut=true;
          try{controller.abort();}catch(error){}
        },timeoutFor(input,options));
      }
      var request;
      try{request=originalFetch(input,options);}
      catch(error){
        if(timer)clearTimeout(timer);
        hold();
        return Promise.reject(error);
      }
      return Promise.resolve(request).then(function(response){
        if(timer)clearTimeout(timer);
        if(response&&response.status<500&&!recovering)recover();
        return response;
      },function(error){
        if(timer)clearTimeout(timer);
        hold();
        if(timedOut||error&&error.name==='AbortError')throw timeoutError();
        throw error;
      });
    };
    window.fetch.__vf222ResponsiveTimeout=true;
  }

  if(window.XMLHttpRequest){
    var X=window.XMLHttpRequest;
    var oldOpen=X.prototype.open;
    var oldSend=X.prototype.send;
    X.prototype.open=function(method,url){
      this.__vf222Method=String(method||'GET').toUpperCase();
      this.__vf222Url=url;
      return oldOpen.apply(this,arguments);
    };
    X.prototype.send=function(body){
      if(!this.timeout){
        this.timeout=timeoutFor(this.__vf222Url,{method:this.__vf222Method});
      }
      this.addEventListener('timeout',hold);
      this.addEventListener('error',hold);
      this.addEventListener('load',function(){
        if(this.status>0&&this.status<500)recover();
      });
      return oldSend.call(this,body);
    };
  }

  window.addEventListener('offline',hold);
  window.addEventListener('online',function(){
    try{
      if(window.LizLotteryNetworkGuard&&window.LizLotteryNetworkGuard.networkAvailable){
        window.LizLotteryNetworkGuard.networkAvailable();
      }
    }catch(error){}
  });

  ensureStyle();
})();
</script>`;

// H39 histórico (no utilizado por H40): sesión nativa anterior.
// Cada llamada protegida transporta token, código de dispositivo y hardware.
const POS_APK_NATIVE_SESSION_HEAD_H39=String.raw`<style id="vf225-native-session-css">
html.vf225-native-session #authScreen,
html.vf225-native-session #loginBox,
html.vf225-native-session #vf205-login-layer,
html.vf225-native-session #vf204-login-layer,
html.vf225-native-session #vf203-login-layer,
html.vf225-native-session .vf-apk-web-login-hidden{
  display:none!important;
  visibility:hidden!important;
  opacity:0!important;
  pointer-events:none!important;
}
</style>
<script id="vf225-native-session-head">
(function(){
  'use strict';
  if(window.__vf225NativeSessionHead)return;
  window.__vf225NativeSessionHead=true;
  var TOKEN_KEYS=['vf_pos_token','vf_token'];
  var nativeToken='';
  var nativeDevice={};
  var rejectionSent=false;
  var confirmBusy=false;
  function clean(v){return String(v||'').trim()}
  function bridgeToken(){
    try{
      if(window.ValerioFixAndroid&&typeof window.ValerioFixAndroid.getNativeSessionToken==='function'){
        return clean(window.ValerioFixAndroid.getNativeSessionToken());
      }
    }catch(e){}
    return '';
  }
  function bridgeDeviceInfo(){
    try{
      if(window.ValerioFixAndroid&&typeof window.ValerioFixAndroid.getDeviceInfo==='function'){
        var parsed=JSON.parse(String(window.ValerioFixAndroid.getDeviceInfo()||'{}'));
        return parsed&&typeof parsed==='object'?parsed:{};
      }
    }catch(e){}
    return {};
  }
  function refreshDevice(){
    var next=bridgeDeviceInfo();
    if(next&&typeof next==='object')nativeDevice=next;
    return nativeDevice;
  }
  function hashToken(){
    try{
      var match=String(location.hash||'').match(/(?:^#|[&#])vf_native_token=([^&]+)/i);
      return match?clean(decodeURIComponent(match[1])):'';
    }catch(e){return ''}
  }
  function storedToken(){
    try{
      return clean(localStorage.getItem('vf_pos_token')||localStorage.getItem('vf_token')||sessionStorage.getItem('vf_pos_token')||sessionStorage.getItem('vf_token'));
    }catch(e){return ''}
  }
  function removeTokenHash(){
    try{
      if(!/vf_native_token=/i.test(String(location.hash||'')))return;
      history.replaceState(history.state||null,'',location.pathname+location.search);
    }catch(e){}
  }
  function hideWebLogin(){
    try{document.documentElement.classList.add('vf225-native-session')}catch(e){}
    var selectors=['#authScreen','#loginBox','#vf205-login-layer','#vf204-login-layer','#vf203-login-layer','.login','.login-card'];
    selectors.forEach(function(sel){
      try{
        Array.prototype.slice.call(document.querySelectorAll(sel)).forEach(function(node){
          if((sel==='.login'||sel==='.login-card')&&!(node.querySelector&&node.querySelector('input[type="password"]')))return;
          node.classList.add('vf-apk-web-login-hidden');
          node.style.setProperty('display','none','important');
          node.style.setProperty('visibility','hidden','important');
          node.style.setProperty('opacity','0','important');
          node.style.setProperty('pointer-events','none','important');
          node.setAttribute('aria-hidden','true');
        });
      }catch(e){}
    });
  }
  function seed(value){
    var t=clean(value);if(!t)return '';
    nativeToken=t;window.__vfNativeToken=t;window.__vfNativeSessionToken=t;
    try{TOKEN_KEYS.forEach(function(k){localStorage.setItem(k,t);sessionStorage.setItem(k,t)})}catch(e){}
    try{window.token=t}catch(e){}
    try{if(typeof token!=='undefined')token=t}catch(e){}
    hideWebLogin();
    return t;
  }
  nativeDevice=bridgeDeviceInfo();
  nativeToken=seed(bridgeToken()||hashToken()||storedToken());
  removeTokenHash();
  if(!nativeToken)return;

  try{
    var oldRemove=Storage.prototype.removeItem;
    Storage.prototype.removeItem=function(key){
      if(!window.__vfH39AllowTokenClear&&nativeToken&&TOKEN_KEYS.indexOf(String(key))>=0){
        try{this.setItem(String(key),nativeToken)}catch(e){}
        return;
      }
      return oldRemove.call(this,key);
    };
  }catch(e){}

  function addNativeHeaders(headers){
    refreshDevice();
    headers=headers instanceof Headers?headers:new Headers(headers||{});
    if(!headers.has('Authorization'))headers.set('Authorization','Bearer '+nativeToken);
    var deviceCode=clean(nativeDevice.deviceCode||nativeDevice.code);
    var hardwareId=clean(nativeDevice.hardwareId||nativeDevice.androidId);
    var apkVersion=clean(nativeDevice.apkVersion);
    if(deviceCode&&!headers.has('X-Device-Code'))headers.set('X-Device-Code',deviceCode);
    if(hardwareId&&!headers.has('X-Hardware-Id'))headers.set('X-Hardware-Id',hardwareId);
    if(apkVersion&&!headers.has('X-Apk-Version'))headers.set('X-Apk-Version',apkVersion);
    if(!headers.has('X-Clock-Source'))headers.set('X-Clock-Source','SERVER_ONLY');
    if(!headers.has('X-Client-Type'))headers.set('X-Client-Type','apk-webview');
    return headers;
  }
  function authOptions(input,init){
    init=init||{};
    var url='';
    try{url=typeof input==='string'?input:(input&&input.url)||''}catch(e){}
    try{
      var parsed=new URL(url,location.href);
      if(parsed.origin!==location.origin||parsed.pathname.indexOf('/api/')!==0)return init;
    }catch(e){return init}
    init.headers=addNativeHeaders(init.headers||(input&&input.headers)||{});
    return init;
  }
  var deferredSessionCheckTimer=0;
  function ticketOperationProtected(){
    try{
      if(window.__vfTicketOperationBusy===true)return true;
      if(Date.now()<Number(window.__vfTicketOperationGraceUntil||0))return true;
      if(window.ValerioFixAndroid&&typeof window.ValerioFixAndroid.isTicketOperationProtected==='function'){
        return window.ValerioFixAndroid.isTicketOperationProtected()===true;
      }
    }catch(e){}
    return false;
  }
  function deferSessionReview(){
    window.__vfHf6SessionReviewDeferred=true;
    if(deferredSessionCheckTimer)clearTimeout(deferredSessionCheckTimer);
    deferredSessionCheckTimer=setTimeout(function reviewAfterTicket(){
      deferredSessionCheckTimer=0;
      if(ticketOperationProtected()){
        deferredSessionCheckTimer=setTimeout(reviewAfterTicket,4000);
        return;
      }
      window.__vfHf6SessionReviewDeferred=false;
      rejectionSent=false;
      confirmSession();
    },4000);
  }
  function rejectSession(){
    if(ticketOperationProtected()){
      deferSessionReview();
      return;
    }
    if(rejectionSent)return;rejectionSent=true;nativeToken='';
    window.__vfH39SessionRejected=true;window.__vfH39AllowTokenClear=true;
    try{TOKEN_KEYS.forEach(function(k){localStorage.removeItem(k);sessionStorage.removeItem(k)})}catch(e){}
    try{
      if(window.ValerioFixAndroid&&typeof window.ValerioFixAndroid.nativeSessionRejected==='function'){
        window.ValerioFixAndroid.nativeSessionRejected();
      }else if(window.ValerioFixAndroid&&typeof window.ValerioFixAndroid.nativeLogout==='function'){
        window.ValerioFixAndroid.nativeLogout();
      }
    }catch(e){}
  }
  function confirmSession(){
    if(confirmBusy||rejectionSent||!nativeToken||!window.fetch)return;
    confirmBusy=true;
    var options=authOptions('/api/auth/me',{method:'GET',cache:'no-store'});
    originalFetch.call(window,'/api/auth/me?native_confirm='+Date.now(),options).then(function(response){
      if(response&&response.status===200)return null;
      if(response&&(response.status===401||response.status===403))rejectSession();
      return null;
    }).catch(function(){}).then(function(){confirmBusy=false},function(){confirmBusy=false});
  }
  var originalFetch=window.fetch?window.fetch.bind(window):null;
  if(originalFetch){
    window.fetch=function(input,init){
      init=authOptions(input,init);
      return originalFetch(input,init).then(function(response){
        if(response&&(response.status===401||response.status===403)){
          if(ticketOperationProtected())deferSessionReview();
          else confirmSession();
        }
        return response;
      });
    };
  }
  try{
    var oldOpen=XMLHttpRequest.prototype.open;
    var oldSend=XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open=function(method,url){this.__vf225Url=url;return oldOpen.apply(this,arguments)};
    XMLHttpRequest.prototype.send=function(body){
      try{
        var parsed=new URL(this.__vf225Url||'',location.href);
        if(parsed.origin===location.origin&&parsed.pathname.indexOf('/api/')===0){
          var headers=addNativeHeaders({});
          headers.forEach(function(value,key){try{this.setRequestHeader(key,value)}catch(e){}},this);
        }
      }catch(e){}
      this.addEventListener('load',function(){
        if(this.status===401||this.status===403){
          if(ticketOperationProtected())deferSessionReview();
          else confirmSession();
        }
      });
      return oldSend.call(this,body);
    };
  }catch(e){}
  try{
    if(window.WebSocket){
      var NativeWebSocket=window.WebSocket;
      var WrappedWebSocket=function(url,protocols){
        var next=String(url||'');
        try{
          var parsed=new URL(next,location.href);
          if((parsed.protocol==='ws:'||parsed.protocol==='wss:')&&parsed.host===location.host&&parsed.pathname==='/ws'){
            refreshDevice();
            if(!parsed.searchParams.get('token'))parsed.searchParams.set('token',nativeToken);
            var code=clean(nativeDevice.deviceCode||nativeDevice.code);
            if(code&&!parsed.searchParams.get('deviceCode'))parsed.searchParams.set('deviceCode',code);
            if(!parsed.searchParams.get('client'))parsed.searchParams.set('client','pos');
            next=parsed.toString();
          }
        }catch(e){}
        return protocols===undefined?new NativeWebSocket(next):new NativeWebSocket(next,protocols);
      };
      WrappedWebSocket.prototype=NativeWebSocket.prototype;
      try{Object.setPrototypeOf(WrappedWebSocket,NativeWebSocket)}catch(e){}
      window.WebSocket=WrappedWebSocket;
    }
  }catch(e){}
  function maintain(){
    if(rejectionSent||window.__vfH39SessionRejected)return;
    refreshDevice();seed(bridgeToken()||nativeToken);hideWebLogin();
  }
  window.LizLotteryNativeSessionH39={token:function(){return nativeToken},device:function(){return nativeDevice},seed:seed,hide:hideWebLogin,reject:rejectSession,confirm:confirmSession};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',maintain,{once:true});else maintain();
  if(typeof MutationObserver==='function'){
    new MutationObserver(maintain).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden']});
  }
  setInterval(maintain,1000);
})();
</script>`;

// H38: botón Volver visible dentro del calendario y cierre seguro con Atrás.
const POS_CALENDAR_BACK_H38=String.raw`<style id="vf224-calendar-back-css">
html.apk-native #datePickerModal .date-picker-modal,
html.sunmi-v2-pro #datePickerModal .date-picker-modal{position:relative!important}
html.apk-native #vf224CalendarBack,
html.sunmi-v2-pro #vf224CalendarBack{
  position:absolute!important;top:9px!important;left:9px!important;z-index:50!important;
  display:flex!important;align-items:center!important;justify-content:center!important;
  min-width:82px!important;height:40px!important;padding:5px 10px!important;margin:0!important;
  border:1px solid rgba(148,163,184,.55)!important;border-radius:10px!important;
  background:#101d34!important;color:#f8fafc!important;font:800 13px/1 Arial,sans-serif!important;
  box-sizing:border-box!important;touch-action:manipulation!important;-webkit-tap-highlight-color:transparent!important;
}
html.apk-native #vf224CalendarBack:active,
html.sunmi-v2-pro #vf224CalendarBack:active{transform:scale(.97)!important;background:#172b49!important}
html.apk-native #datePickerModal .date-picker-modal>h3:first-of-type,
html.sunmi-v2-pro #datePickerModal .date-picker-modal>h3:first-of-type{
  min-height:40px!important;padding-left:92px!important;padding-right:10px!important;box-sizing:border-box!important;text-align:center!important;
}
</style>
<script id="vf224-calendar-back-runtime">
(function(){
  'use strict';
  if(window.__vf224CalendarBack)return;window.__vf224CalendarBack=true;
  function isNative(){
    try{return !!(window.ValerioFixAndroid&&typeof window.ValerioFixAndroid.isNativeApp==='function'&&window.ValerioFixAndroid.isNativeApp())}catch(e){return /(?:[?&])apk_client=1(?:&|$)/i.test(location.search)}
  }
  function mark(){if(!isNative())return false;document.documentElement.classList.add('apk-native');return true}
  function closeCalendar(){
    try{if(window.PosDatePicker&&typeof window.PosDatePicker.cancel==='function'){window.PosDatePicker.cancel();return true}}catch(e){}
    var shade=document.getElementById('datePickerModal');
    if(shade&&(shade.classList.contains('show')||shade.getAttribute('aria-hidden')==='false')){
      shade.classList.remove('show');shade.setAttribute('aria-hidden','true');return true;
    }
    return false;
  }
  function installBackGuard(){
    if(window.__vf224CalendarNativeBackInstalled)return;
    var old=typeof window.handleNativeBack==='function'?window.handleNativeBack:null;
    if(!old)return;
    window.__vf224CalendarNativeBackInstalled=true;
    window.handleNativeBack=function(){
      if(closeCalendar())return true;
      try{return old.apply(this,arguments)===true}catch(e){return false}
    };
  }
  function mount(){
    if(!mark())return;
    installBackGuard();
    var modal=document.querySelector('#datePickerModal .date-picker-modal');if(!modal)return;
    ['vf223CalendarBack','vf227CalendarBack','vf229CalendarBack','vf231CalendarBack'].forEach(function(id){var old=document.getElementById(id);if(old)old.remove()});
    var button=document.getElementById('vf224CalendarBack');
    if(!button){button=document.createElement('button');button.id='vf224CalendarBack';button.type='button';button.textContent='← Volver';button.title='Volver';button.setAttribute('aria-label','Volver');modal.insertBefore(button,modal.firstChild)}
    if(button.getAttribute('data-bound')!=='1'){
      button.setAttribute('data-bound','1');button.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();closeCalendar()},true);
    }
  }
  window.LizLotteryCalendarBackH38={close:closeCalendar,mount:mount};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  if(typeof MutationObserver==='function')new MutationObserver(mount).observe(document.documentElement,{subtree:true,childList:true});
})();
</script>`;

// H28: un solo tema activo para POS/APK. Sin icono flotante y sin mezclar residuos anteriores.
const POS_THEME_CLEAN_RUNTIME_H28=String.raw`<script id="vf213-pos-theme-clean-runtime">
(function(){
  'use strict';
  if(window.__vf213PosThemeClean)return;
  window.__vf213PosThemeClean=true;
  var ROOT=document.documentElement;
  var lastSignature='';
  var running=false;
  var stopped=false;
  var low=/LizLotteryPerformance\/low/i.test(String(navigator.userAgent||''));
  var oldStyleIds=['vf208-performance-themes','vf209-performance-themes','vf210-theme-css','vf210-independent-theme-css','vf211-pos-theme','vf212-pos-theme'];
  var oldNodeIds=['vf210-theme-button','vf210-theme-panel','vf209-theme-button','vf209-theme-panel'];
  function clamp(v,a,b){v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):a}
  function hex(v,f){v=String(v||'').trim();return /^#[0-9a-f]{6}$/i.test(v)?v.toUpperCase():f}
  function rgb(h){h=hex(h,'#000000').slice(1);return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
  function mix(a,b,t){var x=rgb(a),y=rgb(b);t=clamp(t,0,1);return '#'+x.map(function(v,i){return (function(q){q=Math.round(q).toString(16);return q.length<2?'0'+q:q})(v+(y[i]-v)*t)}).join('').toUpperCase()}
  function lum(h){return rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce(function(s,v,i){return s+v*[.2126,.7152,.0722][i]},0)}
  function best(h){return lum(h)>.43?'#17202A':'#FFFFFF'}
  function clearOld(){
    oldStyleIds.forEach(function(id){var n=document.getElementById(id);if(n)n.remove()});Array.prototype.slice.call(document.querySelectorAll('style[id^=\"vf20\"][id*=\"theme\"]')).forEach(function(n){if(n.id!=='vf213-pos-theme-clean-css')n.remove()});
    oldNodeIds.forEach(function(id){var n=document.getElementById(id);if(n)n.remove()});
    ['data-vf208-theme','data-vf209-theme','data-vf210-theme','data-vf210-scope','data-vf210-low'].forEach(function(a){ROOT.removeAttribute(a)});
    [ROOT,document.body].forEach(function(node){if(!node)return;Array.prototype.slice.call(node.classList||[]).forEach(function(c){if(/^vf(?:208|209|210)-theme-/.test(c)||/^vf-theme-(?:light|dark)$/.test(c)||/^pos-theme-/.test(c))node.classList.remove(c)});});
    var st=ROOT.style;var remove=[];for(var i=0;i<st.length;i++){var p=st[i];if(/^--vf(?:208|209|210)-/.test(p))remove.push(p)}remove.forEach(function(p){st.removeProperty(p)});
  }
  function ensureCss(){
    if(document.getElementById('vf213-pos-theme-clean-css'))return;
    var s=document.createElement('style');s.id='vf213-pos-theme-clean-css';s.textContent=
    'html.vf213-theme-clean,html.vf213-theme-clean body,html.vf213-theme-clean #app,html.vf213-theme-clean .app,html.vf213-theme-clean .pos-app,html.vf213-theme-clean main,html.vf213-theme-clean .main,html.vf213-theme-clean .screen,html.vf213-theme-clean .page{background-color:var(--vf213-bg)!important;color:var(--vf213-text)!important}'+
    'html.vf213-theme-clean body{background-image:linear-gradient(145deg,var(--vf213-bg),var(--vf213-bg2))!important;background-attachment:scroll!important}'+
    'html.vf213-theme-clean header,html.vf213-theme-clean .header,html.vf213-theme-clean .topbar,html.vf213-theme-clean .toolbar,html.vf213-theme-clean .pos-header,html.vf213-theme-clean .app-header{background:var(--vf213-header)!important;color:var(--vf213-on-header)!important;border-color:var(--vf213-ornament)!important;box-shadow:0 4px 14px rgba(15,23,42,.13)!important}'+
    'html.vf213-theme-clean header *,html.vf213-theme-clean .header *,html.vf213-theme-clean .topbar *,html.vf213-theme-clean .toolbar *,html.vf213-theme-clean .pos-header *,html.vf213-theme-clean .app-header *{color:var(--vf213-on-header)!important}'+
    'html.vf213-theme-clean nav,html.vf213-theme-clean .nav,html.vf213-theme-clean .sidebar,html.vf213-theme-clean .side,html.vf213-theme-clean .menu{background:var(--vf213-surface2)!important;color:var(--vf213-text)!important;border-color:var(--vf213-line)!important}'+
    'html.vf213-theme-clean .card,html.vf213-theme-clean [class*="card"],html.vf213-theme-clean .panel,html.vf213-theme-clean [class*="panel"],html.vf213-theme-clean .box,html.vf213-theme-clean .content-card,html.vf213-theme-clean .summary,html.vf213-theme-clean .preview,html.vf213-theme-clean .ticket-preview,html.vf213-theme-clean [class*="ticket-preview"],html.vf213-theme-clean .modal-content,html.vf213-theme-clean .dialog{background:var(--vf213-card)!important;color:var(--vf213-text)!important;border-color:var(--vf213-line)!important;box-shadow:0 5px 16px rgba(15,23,42,.07)!important}'+
    'html.vf213-theme-clean .card *,html.vf213-theme-clean [class*="card"] *,html.vf213-theme-clean .panel *,html.vf213-theme-clean [class*="panel"] *,html.vf213-theme-clean .modal-content *{border-color:var(--vf213-line)}'+
    'html.vf213-theme-clean h1,html.vf213-theme-clean h2,html.vf213-theme-clean h3,html.vf213-theme-clean h4,html.vf213-theme-clean label,html.vf213-theme-clean strong,html.vf213-theme-clean b{color:var(--vf213-text)!important}'+
    'html.vf213-theme-clean p,html.vf213-theme-clean small,html.vf213-theme-clean .small,html.vf213-theme-clean .muted,html.vf213-theme-clean .hint,html.vf213-theme-clean .subtitle{color:var(--vf213-muted)!important}'+
    'html.vf213-theme-clean input,html.vf213-theme-clean select,html.vf213-theme-clean textarea,html.vf213-theme-clean .input,html.vf213-theme-clean .inp{background:var(--vf213-input)!important;color:var(--vf213-text)!important;border-color:var(--vf213-line)!important;box-shadow:none!important}'+
    'html.vf213-theme-clean input::placeholder,html.vf213-theme-clean textarea::placeholder{color:var(--vf213-muted)!important;opacity:.88!important}'+
    'html.vf213-theme-clean button,html.vf213-theme-clean .btn,html.vf213-theme-clean [role="button"]{background:var(--vf213-key)!important;color:var(--vf213-key-text)!important;border-color:var(--vf213-line)!important;box-shadow:none!important;text-shadow:none!important}'+
    'html.vf213-theme-clean .btn.primary,html.vf213-theme-clean .btn-primary,html.vf213-theme-clean button.primary,html.vf213-theme-clean button[type="submit"],html.vf213-theme-clean [id*="sell" i],html.vf213-theme-clean [id*="print" i],html.vf213-theme-clean [id*="enter" i],html.vf213-theme-clean [class*="imprimir" i],html.vf213-theme-clean [class*="vender" i]{background:var(--vf213-primary)!important;color:var(--vf213-on-primary)!important;border-color:var(--vf213-primary-dark)!important}'+
    'html.vf213-theme-clean .danger,html.vf213-theme-clean .btn-danger,html.vf213-theme-clean [class*="delete" i],html.vf213-theme-clean [class*="borrar" i],html.vf213-theme-clean [class*="cancel" i]{background:var(--vf213-danger)!important;color:#FFFFFF!important;border-color:var(--vf213-danger-dark)!important}'+
    'html.vf213-theme-clean .keypad button,html.vf213-theme-clean .keyboard button,html.vf213-theme-clean [class*="keypad"] button,html.vf213-theme-clean [class*="keyboard"] button,html.vf213-theme-clean .number-key,html.vf213-theme-clean [class*="number-key"]{background:var(--vf213-key)!important;color:var(--vf213-key-text)!important;border-color:var(--vf213-line)!important}'+
    'html.vf213-theme-clean .lottery-card,html.vf213-theme-clean .lottery-item,html.vf213-theme-clean [class*="lottery-card"],html.vf213-theme-clean [class*="lottery-item"]{background:var(--vf213-card)!important;color:var(--vf213-text)!important;border-color:var(--vf213-line)!important}'+
    'html.vf213-theme-clean .lottery-card.selected,html.vf213-theme-clean .lottery-item.selected,html.vf213-theme-clean .lottery.active,html.vf213-theme-clean [aria-selected="true"]{background:var(--vf213-primary-soft)!important;color:var(--vf213-primary-dark)!important;border-color:var(--vf213-primary)!important;box-shadow:inset 0 0 0 1px var(--vf213-primary)!important}'+
    'html.vf213-theme-clean .lottery-card.selected *,html.vf213-theme-clean .lottery-item.selected *,html.vf213-theme-clean [aria-selected="true"] *{color:var(--vf213-primary-dark)!important}'+
    'html.vf213-theme-clean table{background:var(--vf213-card)!important;color:var(--vf213-text)!important;border-color:var(--vf213-line)!important}html.vf213-theme-clean th{background:var(--vf213-surface2)!important;color:var(--vf213-text)!important;border-color:var(--vf213-line)!important}html.vf213-theme-clean td,html.vf213-theme-clean tr{color:var(--vf213-text)!important;border-color:var(--vf213-line)!important}'+
    'html.vf213-theme-clean .open,html.vf213-theme-clean .abierta,html.vf213-theme-clean .success{background:var(--vf213-success-soft)!important;color:var(--vf213-success)!important;border-color:var(--vf213-success)!important}html.vf213-theme-clean .closed,html.vf213-theme-clean .cerrada,html.vf213-theme-clean .error{background:var(--vf213-danger-soft)!important;color:var(--vf213-danger)!important;border-color:var(--vf213-danger)!important}'+
    'html.vf213-theme-clean[data-vf213-season="christmas"] header,html.vf213-theme-clean[data-vf213-season="christmas"] .header,html.vf213-theme-clean[data-vf213-season="christmas"] .topbar{border-top:3px solid var(--vf213-ornament)!important}'+
    'html.vf213-theme-clean[data-vf213-season="newyear"] header,html.vf213-theme-clean[data-vf213-season="newyear"] .header,html.vf213-theme-clean[data-vf213-season="newyear"] .topbar{border-top:3px solid var(--vf213-ornament)!important}'+
    'html.vf213-theme-clean[data-vf213-low="1"] *,html.vf213-theme-clean[data-vf213-low="1"] *:before,html.vf213-theme-clean[data-vf213-low="1"] *:after{animation:none!important;transition:none!important;filter:none!important;text-shadow:none!important;scroll-behavior:auto!important}'+
    'html.vf213-theme-clean[data-vf213-low="1"] .card,html.vf213-theme-clean[data-vf213-low="1"] [class*="card"],html.vf213-theme-clean[data-vf213-low="1"] .panel,html.vf213-theme-clean[data-vf213-low="1"] [class*="panel"]{box-shadow:none!important}';
    document.head.appendChild(s);
  }
  function palette(data){
    data=data||{};
    var name=String(data.posTheme||'sunmi').toLowerCase();
    var bg=hex(data.bgColor,'#07111F'),card=hex(data.cardColor,'#101D34'),text=hex(data.textColor,'#EEF6FF'),key=hex(data.keyColor,'#1E293B'),primary=hex(data.primaryColor,'#22C55E');
    var season='none',secondary=mix(primary,'#000000',.32),ornament=mix(primary,card,.28);
    if(name==='temporada_navidad'){season='christmas';secondary='#17563A';ornament='#B58A32'}
    if(name==='temporada_ano_nuevo'){season='newyear';secondary='#142E4A';ornament='#B8943F'}
    var light=lum(bg)>.43;
    return {name:name,season:season,bg:bg,bg2:mix(bg,card,light?.24:.14),card:card,text:text,muted:mix(text,bg,light?.50:.42),line:mix(card,text,light?.17:.26),primary:primary,primaryDark:mix(primary,'#000000',.28),primarySoft:mix(card,primary,light?.13:.18),onPrimary:best(primary),header:secondary,onHeader:best(secondary),ornament:ornament,surface2:mix(card,bg,light?.38:.28),input:mix(card,bg,light?.24:.18),key:key,keyText:best(key),danger:'#B42335',dangerDark:'#861827',dangerSoft:mix(card,'#B42335',light?.10:.18),success:'#19704A',successSoft:mix(card,'#19704A',light?.10:.18)};
  }
  function setVar(k,v){ROOT.style.setProperty('--vf213-'+k,v)}
  function apply(data){
    var p=palette(data),sig=JSON.stringify(p);if(sig===lastSignature)return;lastSignature=sig;
    clearOld();ensureCss();ROOT.classList.add('vf213-theme-clean');ROOT.setAttribute('data-vf213-theme',p.name);ROOT.setAttribute('data-vf213-season',p.season);ROOT.setAttribute('data-vf213-low',low?'1':'0');
    Object.keys(p).forEach(function(k){if(k!=='name'&&k!=='season')setVar(k.replace(/[A-Z]/g,function(m){return '-'+m.toLowerCase()}),p[k])});
    [['--primary-color',p.primary],['--primary',p.primary],['--accent',p.primary],['--bg-color',p.bg],['--background',p.bg],['--card-color',p.card],['--text-color',p.text],['--key-color',p.key]].forEach(function(x){ROOT.style.setProperty(x[0],x[1])});
  }
  function extract(j){if(!j||typeof j!=='object')return null;if(j.data&&j.data.settings)return j.data.settings;if(j.settings)return j.settings;if(j.data&&j.data.primaryColor)return j.data;if(j.primaryColor)return j;return null}
  function load(){if(running||stopped||document.hidden)return;running=true;fetch('/api/pos/theme?_='+Date.now(),{cache:'no-store',credentials:'same-origin',headers:{'Cache-Control':'no-cache'}}).then(function(r){return r.ok?r.json():null}).then(function(j){var d=extract(j);if(d)apply(d)}).catch(function(){}).then(function(){running=false})}
  var nativeFetch=window.fetch;if(typeof nativeFetch==='function'){window.fetch=function(){var args=arguments;return nativeFetch.apply(this,args).then(function(res){try{var u=String(args[0]&&args[0].url||args[0]||'');if(/\/api\/(?:bootstrap|settings|sync\/)/.test(u)){res.clone().json().then(function(j){var d=extract(j);if(d)apply(d)}).catch(function(){})}}catch(e){}return res})}}
  ensureCss();load();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){clearOld();load()},{once:true});else{clearOld();load()}
  document.addEventListener('visibilitychange',function(){if(!document.hidden)load()});
  setInterval(load,15000);
})();
</script>`;


// H30: paletas originales, contraste consistente y menos fatiga visual en APK/POS.
const POS_THEME_HARMONY_RUNTIME_H30=String.raw`<script id="vf216-pos-harmony-runtime">
(function(){
  'use strict';
  if(window.__vf216PosHarmony)return;
  window.__vf216PosHarmony=true;

  var ROOT=document.documentElement;
  var lastData=null;
  var applying=false;
  var markTimer=0;
  var loadTimer=0;

  function clamp(v,a,b){v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):a}
  function hex(v,f){v=String(v||'').trim();return /^#[0-9a-f]{6}$/i.test(v)?v.toUpperCase():f}
  function rgb(h){h=hex(h,'#000000').slice(1);return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
  function mix(a,b,t){var x=rgb(a),y=rgb(b);t=clamp(t,0,1);return '#'+x.map(function(v,i){var q=Math.round(v+(y[i]-v)*t).toString(16);return q.length<2?'0'+q:q}).join('').toUpperCase()}
  function lum(h){return rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce(function(s,v,i){return s+v*[.2126,.7152,.0722][i]},0)}
  function on(h){return lum(h)>.39?'#12202E':'#FFFFFF'}
  function norm(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase()}

  var CATALOG={
    sunmi:{bg:'#071521',card:'#102536',text:'#F1F7FA',key:'#1B3447',primary:'#16A673',secondary:'#0A405B',accent:'#E0A43A'},
    claro:{bg:'#EEF3F7',card:'#FFFFFF',text:'#142536',key:'#DCE7EF',primary:'#176B94',secondary:'#0B3D5A',accent:'#D89A32'},
    alto:{bg:'#090B10',card:'#171C25',text:'#FFFFFF',key:'#2B3442',primary:'#F4C542',secondary:'#171C25',accent:'#F06D4F'},
    azul:{bg:'#071827',card:'#102A3D',text:'#F1F7FC',key:'#1B4059',primary:'#2496C7',secondary:'#083E5A',accent:'#F0A43A'},
    rojo:{bg:'#1B0D12',card:'#2B151D',text:'#FFF3F5',key:'#49232D',primary:'#D64B5F',secondary:'#672335',accent:'#E2A23B'},
    morado:{bg:'#140F20',card:'#241A35',text:'#F8F3FF',key:'#392750',primary:'#8A69C7',secondary:'#46306E',accent:'#D99248'},
    oceano:{bg:'#06191C',card:'#0D2C31',text:'#ECFBFA',key:'#18464A',primary:'#169A95',secondary:'#07535A',accent:'#E79A3E'},
    esmeralda:{bg:'#071A14',card:'#102D23',text:'#F0FCF7',key:'#1A4938',primary:'#1A9A70',secondary:'#0A5842',accent:'#D9A139'},
    dorado:{bg:'#17130B',card:'#282114',text:'#FFF9E9',key:'#41351F',primary:'#C99828',secondary:'#5A4312',accent:'#D96745'},
    compacto:{bg:'#071521',card:'#102536',text:'#F1F7FA',key:'#1B3447',primary:'#16A673',secondary:'#0A405B',accent:'#E0A43A'},
    grande:{bg:'#071827',card:'#102A3D',text:'#F1F7FC',key:'#1B4059',primary:'#2496C7',secondary:'#083E5A',accent:'#F0A43A'},

    original_caribe:{bg:'#EDF5F7',card:'#FFFFFF',text:'#123042',key:'#D5E8ED',primary:'#007C91',secondary:'#083D56',accent:'#F39A3D'},
    original_corall:{bg:'#FBF1ED',card:'#FFFFFF',text:'#3B2725',key:'#F2DDD5',primary:'#C6534E',secondary:'#6C3031',accent:'#D99B35'},
    original_esmeralda:{bg:'#EEF6F1',card:'#FFFFFF',text:'#17352B',key:'#D9E9E0',primary:'#197A5B',secondary:'#0E4A3B',accent:'#D79C38'},
    original_aurora:{bg:'#F4F1F8',card:'#FFFFFF',text:'#302A3E',key:'#E5DEEF',primary:'#7559A6',secondary:'#403061',accent:'#D6864B'},

    claro_azul_cielo:{bg:'#EEF4F8',card:'#FFFFFF',text:'#132638',key:'#D9E6EF',primary:'#0B6B8F',secondary:'#073B5A',accent:'#E4A03B'},
    claro_verde_menta:{bg:'#EFF7F3',card:'#FFFFFF',text:'#17362C',key:'#D9E9E0',primary:'#1B7A5C',secondary:'#0D4939',accent:'#DA9C3A'},
    claro_lavanda:{bg:'#F4F2F8',card:'#FFFFFF',text:'#302B3D',key:'#E5DFF0',primary:'#705BA4',secondary:'#403361',accent:'#D78A4A'},
    claro_arena_crema:{bg:'#F8F3EA',card:'#FFFEFC',text:'#3C3027',key:'#ECE0D1',primary:'#9A572B',secondary:'#55311F',accent:'#C9922F'},
    claro_turquesa:{bg:'#EDF7F6',card:'#FFFFFF',text:'#173536',key:'#D6E9E7',primary:'#087D78',secondary:'#064B50',accent:'#E08E3D'},
    claro_rosa_perla:{bg:'#F9F1F5',card:'#FFFFFF',text:'#3E2B35',key:'#EDDAE3',primary:'#A34468',secondary:'#5B2B40',accent:'#D58D43'},
    claro_blanco_contraste:{bg:'#EDF2F5',card:'#FFFFFF',text:'#1B2E3A',key:'#DDE7EC',primary:'#2A637B',secondary:'#153B4D',accent:'#D39A35'},
    claro_gris_moderno:{bg:'#F0F3F6',card:'#FFFFFF',text:'#202B35',key:'#DFE5EA',primary:'#4B6070',secondary:'#263746',accent:'#C99032'},

    temporada_navidad:{bg:'#F7F3EB',card:'#FFFEFB',text:'#302A25',key:'#E4E9E1',primary:'#9A2940',secondary:'#1E5A43',accent:'#B68B33'},
    temporada_ano_nuevo:{bg:'#F1F4F7',card:'#FFFFFF',text:'#1A2A3A',key:'#DFE6ED',primary:'#8C6A1E',secondary:'#173C5A',accent:'#B8943F'}
  };

  function palette(data){
    data=data||{};
    var name=String(data.posTheme||'sunmi').toLowerCase();
    var fixed=CATALOG[name]||null;
    var bg=fixed?fixed.bg:hex(data.bgColor,'#EDF2F5');
    var card=fixed?fixed.card:hex(data.cardColor,'#FFFFFF');
    var text=fixed?fixed.text:hex(data.textColor,'#1B2E3A');
    var key=fixed?fixed.key:hex(data.keyColor,mix(card,bg,.58));
    var primary=fixed?fixed.primary:hex(data.primaryColor,'#2A637B');
    var secondary=fixed?fixed.secondary:mix(primary,'#102333',.48);
    var accent=fixed?fixed.accent:mix(primary,'#E19A35',.58);
    var light=lum(bg)>.42;
    var danger='#B64050';
    var success='#197352';
    return {
      name:name,bg:bg,bg2:mix(bg,card,light?.34:.16),card:card,text:text,
      muted:mix(text,bg,light?.38:.46),line:mix(card,text,light?.14:.26),
      primary:primary,primaryDark:mix(primary,'#000000',.25),primarySoft:mix(card,primary,light?.12:.20),
      onPrimary:on(primary),secondary:secondary,onSecondary:on(secondary),accent:accent,
      header:secondary,onHeader:on(secondary),menuMuted:mix(on(secondary),secondary,.28),ornament:accent,
      surface2:mix(card,bg,light?.54:.30),surfaceAlt:mix(card,primary,light?.055:.12),
      input:mix(card,bg,light?.30:.20),key:key,keyText:on(key),
      danger:danger,dangerDark:mix(danger,'#000000',.24),dangerSoft:mix(card,danger,light?.10:.20),
      success:success,successSoft:mix(card,success,light?.10:.20)
    };
  }

  function set(k,v){ROOT.style.setProperty('--vf213-'+k,v)}
  function set2(k,v){ROOT.style.setProperty('--vf216-'+k,v)}
  function apply(data){
    if(!data)return;
    lastData=data;
    var p=palette(data);
    applying=true;
    ROOT.classList.add('vf216-harmony');
    ROOT.setAttribute('data-vf216-theme',p.name);
    Object.keys(p).forEach(function(k){
      if(k==='name')return;
      var css=k.replace(/[A-Z]/g,function(m){return '-'+m.toLowerCase()});
      set(css,p[k]);set2(css,p[k]);
    });
    ROOT.style.setProperty('--primary-color',p.primary);
    ROOT.style.setProperty('--primary',p.primary);
    ROOT.style.setProperty('--accent',p.accent);
    ROOT.style.setProperty('--bg-color',p.bg);
    ROOT.style.setProperty('--background',p.bg);
    ROOT.style.setProperty('--card-color',p.card);
    ROOT.style.setProperty('--text-color',p.text);
    ROOT.style.setProperty('--key-color',p.key);
    setTimeout(function(){applying=false},0);
    scheduleMark();
  }

  function ensureCss(){
    if(document.getElementById('vf216-pos-harmony-css'))return;
    var s=document.createElement('style');
    s.id='vf216-pos-harmony-css';
    s.textContent=[
      'html.vf216-harmony body{background:linear-gradient(145deg,var(--vf216-bg),var(--vf216-bg2))!important;color:var(--vf216-text)!important}',
      'html.vf216-harmony header *,html.vf216-harmony .header *,html.vf216-harmony .topbar *,html.vf216-harmony .toolbar *,html.vf216-harmony .pos-header *,html.vf216-harmony .app-header *{color:var(--vf216-on-header)!important}',
      'html.vf216-harmony button *,html.vf216-harmony .btn *,html.vf216-harmony [role="button"] *{color:inherit!important}',
      'html.vf216-harmony [data-vf216-topbar]{background:linear-gradient(135deg,var(--vf216-secondary),var(--vf216-primary-dark))!important;color:var(--vf216-on-secondary)!important;border-bottom:3px solid var(--vf216-accent)!important;box-shadow:0 5px 16px rgba(15,35,55,.17)!important}',
      'html.vf216-harmony [data-vf216-topbar] *{color:var(--vf216-on-secondary)!important;opacity:1!important}',
      'html.vf216-harmony input,html.vf216-harmony select,html.vf216-harmony textarea{background:var(--vf216-card)!important;color:var(--vf216-text)!important;border:1.5px solid var(--vf216-line)!important}',
      'html.vf216-harmony input:focus,html.vf216-harmony select:focus,html.vf216-harmony textarea:focus{border-color:var(--vf216-primary)!important;box-shadow:0 0 0 3px var(--vf216-primary-soft)!important;outline:none!important}',
      'html.vf216-harmony input::placeholder,html.vf216-harmony textarea::placeholder{color:var(--vf216-muted)!important;opacity:.82!important}',
      'html.vf216-harmony [data-vf216-role="mode"]{background:linear-gradient(135deg,var(--vf216-secondary),var(--vf216-primary-dark))!important;color:var(--vf216-on-secondary)!important;border:1px solid var(--vf216-secondary)!important;box-shadow:0 5px 13px rgba(20,45,65,.15)!important}',
      'html.vf216-harmony [data-vf216-role="mode"] *{color:inherit!important;opacity:1!important}',
      'html.vf216-harmony [data-vf216-role="chooser"]{background:var(--vf216-surface-alt)!important;color:var(--vf216-text)!important;border:1.5px solid var(--vf216-line)!important}',
      'html.vf216-harmony [data-vf216-role="primary"]{background:linear-gradient(135deg,var(--vf216-primary),var(--vf216-primary-dark))!important;color:var(--vf216-on-primary)!important;border-color:var(--vf216-primary-dark)!important;box-shadow:0 5px 13px rgba(20,55,75,.18)!important}',
      'html.vf216-harmony [data-vf216-role="secondary"]{background:linear-gradient(135deg,var(--vf216-key),var(--vf216-surface-alt))!important;color:var(--vf216-text)!important;border-color:var(--vf216-line)!important}',
      'html.vf216-harmony [data-vf216-role="danger"]{background:linear-gradient(135deg,var(--vf216-danger),var(--vf216-danger-dark))!important;color:#FFFFFF!important;border-color:var(--vf216-danger-dark)!important;box-shadow:0 5px 13px rgba(105,28,40,.16)!important}',
      'html.vf216-harmony [data-vf216-role="primary"] *,html.vf216-harmony [data-vf216-role="danger"] *{color:inherit!important}',
      'html.vf216-harmony .keypad button,html.vf216-harmony .keyboard button,html.vf216-harmony [class*="keypad"] button,html.vf216-harmony [class*="keyboard"] button,html.vf216-harmony .number-key,html.vf216-harmony [class*="number-key"]{background:linear-gradient(145deg,var(--vf216-key),var(--vf216-surface-alt))!important;color:var(--vf216-text)!important;border:1px solid var(--vf216-line)!important;box-shadow:0 3px 8px rgba(15,35,50,.09)!important}',
      'html.vf216-harmony .keypad button:active,html.vf216-harmony .keyboard button:active,html.vf216-harmony [class*="keypad"] button:active{background:var(--vf216-primary-soft)!important;border-color:var(--vf216-primary)!important;transform:translateY(1px)}',
      'html.vf216-harmony [data-vf216-role="countdown"]{background:linear-gradient(90deg,var(--vf216-secondary),var(--vf216-primary-dark))!important;color:var(--vf216-on-secondary)!important;border:1px solid var(--vf216-secondary)!important;box-shadow:0 4px 11px rgba(15,35,55,.13)!important}',
      'html.vf216-harmony [data-vf216-role="countdown"] *{color:inherit!important}',
      'html.vf216-harmony [data-vf216-role="ticker"]{background:var(--vf216-card)!important;border:1px solid var(--vf216-line)!important;box-shadow:0 3px 9px rgba(15,35,50,.07)!important}',
      'html.vf216-harmony [data-vf216-role="ticker"]>*{background:var(--vf216-primary-soft)!important;color:var(--vf216-text)!important;border:1px solid var(--vf216-primary)!important;box-shadow:none!important}',
      'html.vf216-harmony [data-vf216-menu-panel]{background:linear-gradient(160deg,var(--vf216-secondary),var(--vf216-primary-dark))!important;color:var(--vf216-on-secondary)!important;border-right:1px solid var(--vf216-accent)!important;box-shadow:18px 0 42px rgba(0,0,0,.28)!important}',
      'html.vf216-harmony [data-vf216-menu-panel] h1,html.vf216-harmony [data-vf216-menu-panel] h2,html.vf216-harmony [data-vf216-menu-panel] h3{color:var(--vf216-on-secondary)!important;opacity:1!important}',
      'html.vf216-harmony [data-vf216-menu-panel] p,html.vf216-harmony [data-vf216-menu-panel] small{color:var(--vf216-menu-muted)!important;opacity:1!important}',
      'html.vf216-harmony [data-vf216-menu-card]{position:relative;overflow:hidden;background:linear-gradient(145deg,var(--vf216-card),var(--vf216-surface-alt))!important;color:var(--vf216-text)!important;border:1px solid var(--vf216-line)!important;box-shadow:0 6px 15px rgba(8,31,48,.12)!important}',
      'html.vf216-harmony [data-vf216-menu-card]:before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--vf216-card-accent,var(--vf216-primary))}',
      'html.vf216-harmony [data-vf216-menu-card] b,html.vf216-harmony [data-vf216-menu-card] strong,html.vf216-harmony [data-vf216-menu-card] h3{color:var(--vf216-text)!important;opacity:1!important}',
      'html.vf216-harmony [data-vf216-menu-card] p,html.vf216-harmony [data-vf216-menu-card] small,html.vf216-harmony [data-vf216-menu-card] span{color:var(--vf216-muted)!important;opacity:1!important}',
      'html.vf216-harmony [data-vf216-menu-card]:nth-of-type(4n+1){--vf216-card-accent:var(--vf216-primary)}',
      'html.vf216-harmony [data-vf216-menu-card]:nth-of-type(4n+2){--vf216-card-accent:var(--vf216-accent)}',
      'html.vf216-harmony [data-vf216-menu-card]:nth-of-type(4n+3){--vf216-card-accent:var(--vf216-success)}',
      'html.vf216-harmony [data-vf216-menu-card]:nth-of-type(4n+4){--vf216-card-accent:var(--vf216-secondary)}',
      'html.vf216-harmony [data-vf216-menu-card]:active{transform:translateY(1px);border-color:var(--vf216-primary)!important}',
      'html.vf216-harmony [data-vf216-menu-close]{background:var(--vf216-card)!important;color:var(--vf216-secondary)!important;border:1px solid var(--vf216-line)!important;box-shadow:0 5px 12px rgba(0,0,0,.16)!important}',
      'html.vf216-harmony .card,html.vf216-harmony [class*="card"],html.vf216-harmony .panel,html.vf216-harmony [class*="panel"]{box-shadow:0 5px 14px rgba(15,35,50,.07)!important}',
      'html.vf216-harmony [disabled],html.vf216-harmony .disabled{opacity:.55!important;filter:saturate(.65)!important}'
    ].join('');
    document.head.appendChild(s);
  }

  function role(node,value){if(node&&node.setAttribute)node.setAttribute('data-vf216-role',value)}
  function markButtons(){
    var controls=Array.prototype.slice.call(document.querySelectorAll('button,[role="button"],a.btn,input[type="button"],input[type="submit"]'));
    controls.forEach(function(node){
      var t=norm(node.textContent||node.value||node.getAttribute('aria-label')||'');
      if(!t)return;
      if(/guardar.*imprimir|imprimir|vender|iniciar sesion|^pagar$/.test(t))role(node,'primary');
      else if(/limpiar|borrar|eliminar|cancelar/.test(t))role(node,'danger');
      else if(/modalidad/.test(t))role(node,'mode');
      else if(/elegir loter/.test(t))role(node,'chooser');
      else if(/sincronizar|actualizar datos|copiar|pale rapido|ligar numeros/.test(t))role(node,'secondary');
    });
  }

  function markTopbar(){
    var controls=Array.prototype.slice.call(document.querySelectorAll('button,[role="button"]'));
    var menu=controls.find(function(node){var t=norm(node.textContent||node.getAttribute('aria-label')||'');return t==='menu'||t==='menu principal'});
    if(!menu)return;
    var bar=menu.closest('header,.header,.topbar,.toolbar,.pos-header,.app-header');
    if(!bar){
      bar=menu.parentElement;
      if(bar&&bar.parentElement&&bar.parentElement.querySelectorAll('button').length>=2)bar=bar.parentElement;
    }
    if(bar&&bar!==document.body)bar.setAttribute('data-vf216-topbar','1');
  }

  function markCountdown(){
    Array.prototype.slice.call(document.querySelectorAll('div,section,p,span')).forEach(function(node){
      var t=norm(node.textContent||'');
      if(!/^cerrando:/.test(t)||t.length>110)return;
      var childSame=Array.prototype.slice.call(node.children||[]).some(function(c){return norm(c.textContent||'')===t});
      if(childSame)return;
      role(node,'countdown');
      var next=node.nextElementSibling;
      if(next&&/[0-9]{1,2}:[0-9]{2}/.test(String(next.textContent||''))){
        role(next,'ticker');
      }
    });
  }

  function markMenu(){
    var titles=Array.prototype.slice.call(document.querySelectorAll('h1,h2,h3,strong,b,div,span')).filter(function(node){
      var t=norm(node.textContent||'');
      if(t!=='menu principal')return false;
      return !Array.prototype.slice.call(node.children||[]).some(function(c){return norm(c.textContent||'')===t});
    });
    titles.forEach(function(title){
      var panel=title.closest('aside,nav,[class*="drawer"],[class*="menu"],[class*="modal"],section,.panel');
      if(!panel){
        panel=title.parentElement;
        var tries=0;
        while(panel&&panel!==document.body&&panel.querySelectorAll('button,[role="button"]').length<5&&tries<4){panel=panel.parentElement;tries++}
      }
      if(!panel||panel===document.body)return;
      panel.setAttribute('data-vf216-menu-panel','1');
      Array.prototype.slice.call(panel.querySelectorAll('button,[role="button"],a')).forEach(function(btn){
        var t=norm(btn.textContent||btn.getAttribute('aria-label')||'');
        if(!t)return;
        if(t==='x'||t==='×'||t==='cerrar'){btn.setAttribute('data-vf216-menu-close','1');return}
        if(/volver a vender|monitoreo|resultados|reportes|ventas por usuario|tickets|caja|escaner qr|impresora|resumen|detalle|sincronizar|actualizar datos/.test(t)){
          btn.setAttribute('data-vf216-menu-card','1');
        }
      });
    });
  }

  function mark(){
    ensureCss();markButtons();markTopbar();markCountdown();markMenu();
  }
  function scheduleMark(){clearTimeout(markTimer);markTimer=setTimeout(mark,35)}

  function extract(j){
    if(!j||typeof j!=='object')return null;
    if(j.data&&j.data.settings)return j.data.settings;
    if(j.settings)return j.settings;
    if(j.data&&j.data.primaryColor)return j.data;
    if(j.primaryColor)return j;
    return null;
  }
  function load(){
    clearTimeout(loadTimer);
    fetch('/api/pos/theme?_vf216='+Date.now(),{cache:'no-store',credentials:'same-origin',headers:{'Cache-Control':'no-cache'}})
      .then(function(r){return r.ok?r.json():null})
      .then(function(j){var d=extract(j);if(d)apply(d)})
      .catch(function(){})
      .then(function(){loadTimer=setTimeout(load,15000)});
  }

  ensureCss();scheduleMark();load();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){scheduleMark();if(lastData)apply(lastData)},{once:true});
  if(typeof MutationObserver==='function'){
    new MutationObserver(function(mutations){
      if(applying)return;
      var styleChanged=mutations.some(function(m){return m.type==='attributes'&&m.target===ROOT});
      if(styleChanged&&lastData)setTimeout(function(){if(lastData)apply(lastData)},0);
      scheduleMark();
    }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','data-vf213-theme']});
  }
  document.addEventListener('visibilitychange',function(){if(!document.hidden){if(lastData)apply(lastData);scheduleMark()}});
})();
</script>`;


// LIZLOTTERY_H43_SP_GEO1_SUPERPALE_SOURCE_PATCH
const VF_SP_GEO1_POS_REPLACEMENTS=[
  ["function canUseSuperPale(){return selectedLotteries.length>=2}","function canUseSuperPale(){return selectedLotteries.length===2}"],
  ["function renderTypes(){const p=(data.settings&&data.settings.salesPermissions)||{}; selectedTypes=selectedTypes.filter(t=>t!=='superpale'); const all=[['directo','Directo','showDirecto'],['pale','Palé','showPale'],['tripleta','Tripleta','showTripleta'],['pega4','Pega 4','showPega4']].filter(x=>p[x[2]]!==false); typeGrid.innerHTML=all.map(t=>`<button class=\"typeBtn ${selectedTypes.includes(t[0])?'on':''}\" onclick=\"event.stopPropagation();toggleType('${t[0]}')\">${t[1]}</button>`).join(''); updateModeLabel()}","function renderTypes(){const p=(data.settings&&data.settings.salesPermissions)||{}; if(selectedTypes.includes('superpale')&&selectedTypes.length>1)selectedTypes=['superpale']; const all=[['directo','Directo','showDirecto'],['pale','Palé','showPale'],['superpale','Súper Palé','showSuperpale'],['tripleta','Tripleta','showTripleta'],['pega4','Pega 4','showPega4']].filter(x=>p[x[2]]!==false); typeGrid.innerHTML=all.map(t=>`<button class=\"typeBtn ${selectedTypes.includes(t[0])?'on':''}\" onclick=\"event.stopPropagation();toggleType('${t[0]}')\">${t[1]}</button>`).join(''); updateModeLabel()}"],
  ["function toggleType(t){const p=(data.settings&&data.settings.salesPermissions)||{}; if(t==='superpale'&&selectedLotteries.length<2)return show('Súper Palé requiere 2 loterías seleccionadas'); if(p.multiTypes===false){selectedTypes=[t]} else {selectedTypes=selectedTypes.includes(t)?selectedTypes.filter(x=>x!==t):[...selectedTypes,t]} renderTypes()}","function toggleType(t){const p=(data.settings&&data.settings.salesPermissions)||{}; if(t==='superpale'){if(selectedLotteries.length!==2)return show('Súper Palé requiere exactamente 2 loterías diferentes'); const enabled=!selectedTypes.includes('superpale'); selectedTypes=enabled?['superpale']:[]; renderTypes(); if(enabled){setFocus('num');setTimeout(()=>num.focus(),30);show('Súper Palé: digite 2 números de 2 dígitos')} return} if(selectedTypes.includes('superpale'))selectedTypes=[]; if(p.multiTypes===false){selectedTypes=[t]} else {selectedTypes=selectedTypes.includes(t)?selectedTypes.filter(x=>x!==t):[...selectedTypes,t]} renderTypes()}"],
  ["function previewPlaysFromNum(raw){if(!raw||!selectedLotteries.length)return []; let types=(selectedTypes.length?selectedTypes.slice():inferTypes(raw)).map(t=>t==='superpale'?'pale':t); types=[...new Set(types)]; const items=[]; for(const t of types){for(const lid of selectedLotteries){const l=lotteryById(lid); if(!l)continue; items.push({lotteryId:l.id,lottery:l.name,type:t,number:normalizeInputNumber(raw,t)})}} return items}","function previewPlaysFromNum(raw){if(!raw||!selectedLotteries.length)return []; let types=selectedTypes.length?selectedTypes.slice():inferTypes(raw); types=[...new Set(types)]; if(types.includes('superpale')){if(types.length!==1||selectedLotteries.length!==2)return []; const sp=buildSuperPalePlay(raw,0); return sp?[{...sp,superPaleConfirmed:true,superPaleMode:'manual'}]:[]} const items=[]; for(const t of types){for(const lid of selectedLotteries){const l=lotteryById(lid); if(!l)continue; items.push({lotteryId:l.id,lottery:l.name,type:t,number:normalizeInputNumber(raw,t)})}} return items}"],
  ["function addPlay(){if(!guardMod('vender','No tienes permiso para vender'))return; sanitizeInputs(); const n=num.value, a=Number(amount.value||0); if(!String(n).replace(/\\D/g,''))return show('No hay jugada'); if(!a)return show('Digite monto'); if(!selectedLotteries.length)return show('Seleccione lotería'); let types=(selectedTypes.length?selectedTypes.slice():inferTypes(n)).map(t=>t==='superpale'?'pale':t); types=[...new Set(types)]; let items=[]; for(const t of types){for(const lid of selectedLotteries){const l=posLotteries().find(x=>Number(x.id)===Number(lid)); if(!l||!userCanSellLotteryLocal(l.id))return show('No tienes permiso para vender esta lotería'); if(!isOpen(l))return show('La lotería está cerrada'); if(l.allowedTypes&&!l.allowedTypes.includes(t))continue; items.push({lotteryId:l.id,lottery:l.name,type:t,number:normalizeInputNumber(n,t),amount:a})}} if(!items.length)return show('Ninguna lotería permite ese tipo de jugada'); const err=localLimitCheck(items); if(err)return show(err); const {merged,added}=mergeItemsInto(plays,items); num.value=''; amount.value=''; setFocus('num'); setTimeout(()=>num.focus(),30); draw(); clearDuplicateWarning(); refreshSavePrintPreviewIfOpen(); let m; if(merged&&added)m='Monto sumado a '+merged+' repetido(s) y agregado'; else if(merged)m='Monto sumado al número repetido'; else m='Agregado: '+types.map(typeName).join(', ')+(selectedLotteries.length>1?' en '+selectedLotteries.length+' loterías':''); show(m)}","function addPlay(){if(!guardMod('vender','No tienes permiso para vender'))return; sanitizeInputs(); const n=num.value, digits=String(n||'').replace(/\\D/g,''), a=Number(amount.value||0); if(!digits)return show('No hay jugada'); if(!a)return show('Digite monto'); if(!selectedLotteries.length)return show('Seleccione lotería'); let types=selectedTypes.length?selectedTypes.slice():inferTypes(n); types=[...new Set(types)]; let items=[]; if(types.includes('superpale')){if(types.length!==1)return show('Súper Palé debe seleccionarse como modalidad única'); if(selectedLotteries.length!==2)return show('Súper Palé requiere exactamente 2 loterías diferentes'); if(digits.length!==4)return show('Súper Palé requiere exactamente 4 dígitos: dos números del 00 al 99'); const sp=buildSuperPalePlay(n,a); if(!sp)return show('No se pudo crear el Súper Palé con esas loterías'); const l1=lotteryById(sp.lotteryId),l2=lotteryById(sp.linkedLotteryId); if(!l1||!l2||!isOpen(l1)||!isOpen(l2))return show('Las dos loterías del Súper Palé deben estar abiertas'); if(!isSuperPalePairAllowed(sp.lotteryId,sp.linkedLotteryId))return show('Esta combinación de loterías no está permitida para Súper Palé'); const d=digits.padStart(4,'0').slice(-4); if(!confirm('CONFIRMAR SÚPER PALÉ\\n\\n'+d.slice(0,2)+' en '+sp.lottery+' — primer premio\\n'+d.slice(2)+' en '+sp.linkedLottery+' — primer premio\\n\\nMonto: RD$ '+a.toFixed(2)+'\\n\\nAceptar: registrar como Súper Palé.\\nCancelar: no registrar.'))return show('Súper Palé cancelado'); sp.superPaleConfirmed=true; sp.superPaleMode='manual'; items=[sp]}else{for(const t of types){for(const lid of selectedLotteries){const l=posLotteries().find(x=>Number(x.id)===Number(lid)); if(!l||!userCanSellLotteryLocal(l.id))return show('No tienes permiso para vender esta lotería'); if(!isOpen(l))return show('La lotería está cerrada'); if(l.allowedTypes&&!l.allowedTypes.includes(t))continue; items.push({lotteryId:l.id,lottery:l.name,type:t,number:normalizeInputNumber(n,t),amount:a})}}} if(!items.length)return show('Ninguna lotería permite ese tipo de jugada'); const err=localLimitCheck(items); if(err)return show(err); const {merged,added}=mergeItemsInto(plays,items); num.value=''; amount.value=''; setFocus('num'); setTimeout(()=>num.focus(),30); draw(); clearDuplicateWarning(); refreshSavePrintPreviewIfOpen(); let m; if(merged&&added)m='Monto sumado a '+merged+' repetido(s) y agregado'; else if(merged)m='Monto sumado al número repetido'; else m='Agregado: '+types.map(typeName).join(', ')+(types.includes('superpale')?' entre 2 loterías':(selectedLotteries.length>1?' en '+selectedLotteries.length+' loterías':'')); show(m)}"]  ,
  ["const r=await api('/api/tickets',{method:'POST',body:JSON.stringify({plays:snapshot,clientSaleId:saleReq.id,location:saleLocation})},30000);","const ticketRequest=isNativeApk()?lizNativeRequest:api; const r=await ticketRequest('/api/v1/tickets',{method:'POST',body:JSON.stringify({plays:snapshot,client_tx_id:saleReq.id,clientTxId:saleReq.id,clientSaleId:saleReq.id,location:saleLocation})},30000);"]
  ,
  ["async function vf180GetRequiredLocation(){\n  if(data.settings?.requireLocation!==true) return null;","async function vf180GetRequiredLocation(){\n  if(data.settings?.requireLocation!==true||!isNativeApk()) return null;"],
  ["function newClientSaleId(){\n try{if(window.crypto&&typeof window.crypto.randomUUID==='function')return 'POS-'+window.crypto.randomUUID()}catch(e){}\n return 'POS-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);\n}","function isClientUuidV4(value){return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value||'').trim())}\nfunction fallbackClientUuidV4(){const a=new Uint8Array(16);try{if(window.crypto&&window.crypto.getRandomValues)window.crypto.getRandomValues(a);else throw new Error('crypto-unavailable')}catch(e){for(let i=0;i<a.length;i++)a[i]=Math.floor(Math.random()*256)}a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;return [...a].map((b,i)=>(i===4||i===6||i===8||i===10?'-':'')+b.toString(16).padStart(2,'0')).join('')}\nfunction newClientSaleId(){try{if(isNativeApk()&&window.ValerioFixAndroid&&typeof ValerioFixAndroid.createClientTxId==='function'){const nativeId=String(ValerioFixAndroid.createClientTxId()||'').trim().toLowerCase();if(isClientUuidV4(nativeId))return nativeId}}catch(e){}try{if(window.crypto&&typeof window.crypto.randomUUID==='function'){const id=String(window.crypto.randomUUID()).toLowerCase();if(isClientUuidV4(id))return id}}catch(e){}return fallbackClientUuidV4()}"],
  ["if(saved&&saved.id&&saved.key===key&&nowMs-Number(saved.at||0)<15*60*1000)return saved;","if(saved&&isClientUuidV4(saved.id)&&saved.key===key&&nowMs-Number(saved.at||0)<15*60*1000){saved.id=String(saved.id).trim().toLowerCase();return saved;}"],
  ["return sp.printTicketWithQR(body,qrCode,fs)!==false;","return sp.printTicketWithQR(plainBody,qrCode,fs)!==false;"],
  ["return openBrowserPrintWindow(body,qrCode,auto);","return openBrowserPrintWindow(plainBody,qrCode,auto);"],
  ["function sanitizeInputs(){num.value=String(num.value||'').replace(/\\D/g,'').slice(0,maxDigitsForActive()); amount.value=String(amount.value||'').replace(/\\D/g,''); [newLinkNumber,newLinkAmount,linkIntroNumbers,linkIntroAmount,modalAmount,copyCode,editPlayNumber,editPlayAmount].filter(Boolean).forEach(el=>{ if(el.id==='newLinkNumber') el.value=String(el.value||'').replace(/\\D/g,'').slice(0,MAX_LINK_NEW_DIGITS); else if(el.id==='linkIntroNumbers') el.value=String(el.value||'').replace(/\\D/g,'').slice(0,24); else if(el.id==='copyCode') el.value=String(el.value||'').replace(/[^0-9A-Za-z\\-]/g,''); else if(el.id==='editPlayNumber') el.value=String(el.value||'').replace(/\\D/g,'').slice(0,maxDigitsForType((editPlayIdx!=null&&editPlaysList()[editPlayIdx])?editPlaysList()[editPlayIdx].type:'directo')); else el.value=String(el.value||'').replace(/\\D/g,''); }); updateModeLabel(); updateDuplicateWarningLive()}","function sanitizeInputs(){num.value=String(num.value||'').replace(/\\D/g,'').slice(0,maxDigitsForActive()); amount.value=String(amount.value||'').replace(/\\D/g,''); [newLinkNumber,newLinkAmount,linkIntroNumbers,linkIntroAmount,modalAmount,copyCode,editPlayNumber,editPlayAmount].filter(Boolean).forEach(el=>{ if(el.id==='newLinkNumber') el.value=String(el.value||'').replace(/\\D/g,'').slice(0,MAX_LINK_NEW_DIGITS); else if(el.id==='linkIntroNumbers') el.value=String(el.value||'').replace(/\\D/g,'').slice(0,24); else if(el.id==='copyCode') el.value=String(el.value||'').replace(/[^0-9A-Za-z\\-]/g,''); else if(el.id==='editPlayNumber') el.value=String(el.value||'').replace(/\\D/g,'').slice(0,maxDigitsForType((editPlayIdx!=null&&editPlaysList()[editPlayIdx])?editPlaysList()[editPlayIdx].type:'directo')); else el.value=String(el.value||'').replace(/\\D/g,''); }); updateModeLabel(); updateDuplicateWarningLive(); maybeAdvanceSuperPaleAmount()}"],
  ["function setFocus(x,skipScroll){focus=x;[num,amount,newLinkNumber,newLinkAmount,linkIntroNumbers,linkIntroAmount,modalAmount,editPlayNumber,editPlayAmount].filter(Boolean).forEach(el=>el.classList.toggle('active',el.id===x)); if(x!=='num')clearDuplicateWarning(); else updateDuplicateWarningLive(); if(!skipScroll&&['editPlayNumber','editPlayAmount'].includes(x)){scrollEditPlayField(document.getElementById(x))}}","function setFocus(x,skipScroll){focus=x;[num,amount,newLinkNumber,newLinkAmount,linkIntroNumbers,linkIntroAmount,modalAmount,editPlayNumber,editPlayAmount].filter(Boolean).forEach(el=>el.classList.toggle('active',el.id===x)); if(x!=='num')clearDuplicateWarning(); else updateDuplicateWarningLive(); if(!skipScroll&&['editPlayNumber','editPlayAmount'].includes(x)){scrollEditPlayField(document.getElementById(x))}}"],
  ["if(k==='ENT'){if(focus==='num'){if(!String(num.value||'').replace(/\\D/g,''))return show('No hay jugada');setFocus('amount');setTimeout(()=>amount.focus(),30);return}","if(k==='ENT'){if(focus==='num'){const d=String(num.value||'').replace(/\\D/g,'');if(!d)return show('No hay jugada');if(isSuperPaleEntryMode()&&d.length<4)return show(d.length<2?'Digite el primer número de 2 dígitos':'Primer número listo. Digite el segundo número de 2 dígitos');setFocus('amount');setTimeout(()=>amount.focus(),30);return}"],
  ["function updateModeLabel(){modeLabel.innerText='Modalidad: '+(selectedTypes.length?selectedTypes.map(typeName).join(' + '):'Automática')}","function isSuperPaleEntryMode(){return selectedTypes.length===1&&selectedTypes[0]==='superpale'}\nfunction superPaleEntryParts(value){const d=String(value||'').replace(/\\\\D/g,'').slice(0,4);return{digits:d,first:d.slice(0,2),second:d.slice(2,4)}}\nfunction maybeAdvanceSuperPaleAmount(){if(!isSuperPaleEntryMode()||focus!=='num')return false;const p=superPaleEntryParts(num.value);if(p.digits.length!==4)return false;setFocus('amount',true);setTimeout(()=>amount.focus(),30);return true}\nfunction updateModeLabel(){modeLabel.innerText='Modalidad: '+(selectedTypes.length?selectedTypes.map(typeName).join(' + '):'Automática')}"],
  ["async function api(path,opt={},timeoutMs=30000){\n  const h={'Content-Type':'application/json',...deviceHeaders()};\n  if(token)h.Authorization='Bearer '+token;\n  const ctrl=new AbortController();\n  const tid=setTimeout(()=>ctrl.abort(),timeoutMs);\n  try{\n    const r=await fetch(path,{headers:h,cache:'no-store',...opt,signal:ctrl.signal});\n    let j={}; try{j=await r.json()}catch{}\n    if(!r.ok&&!j.message)j.message='Error servidor';\n    const serverEpoch=j.serverTimeEpochMs||j.data?.serverTimeEpochMs||0;\n    if(serverEpoch)applyServerTime(new Date(Number(serverEpoch)).toISOString());\n    else if(j.serverTime||j.data?.serverTime)applyServerTime(j.serverTime||j.data.serverTime);\n    applyTimeSyncPolicy(j);\n    if(['SERVER_TIME_REQUIRED','CLOCK_SYNC_REQUIRED'].includes(j.code)){updateClockBanner();if(!j.message)j.message='No se pudo obtener la hora oficial del sistema';if(isNativeApk())lockTimeSync(j.message);}\n    if(r.status===401){\n      const msg=j.message||'Sesión inválida o vencida';\n      try{vf172ClearPosToken()}catch(e){}\n      token=''; window._apkBootStarted=false; disconnectWs();\n      try{if(typeof preserveSaleDraft129==='function')preserveSaleDraft129()}catch(e){}\n      if(isNativeApk()){\n        try{if(window.ValerioFixAndroid&&ValerioFixAndroid.nativeLogout)ValerioFixAndroid.nativeLogout()}catch(e){}\n      }else{\n        try{showLogin({keepToken:false,skipServerCheck:true})}catch(e){}\n      }\n      show(msg+' · Inicie sesión nuevamente');\n      return {ok:false,code:j.code||'SESSION_INVALID',message:msg,sessionInvalid:true};\n    }\n    if(j.forceLogout){forceLogout(j.message||'Acceso bloqueado');return {ok:false,...j}}\n    return j;\n  }catch(e){\n    if(e.name==='AbortError')return {ok:false,message:'Tiempo de espera agotado. Verifique conexión al servidor.'};\n    return {ok:false,message:e.message||'Sin conexión al servidor'};\n  }finally{clearTimeout(tid)}\n}","let vfSessionValidationPromise=null;\nfunction vfTicketOrPrintRequest(path){\n  const clean=String(path||'').split('?',1)[0];\n  return clean==='/api/tickets'||clean==='/api/v1/tickets'||clean.startsWith('/api/tickets/');\n}\nasync function vfSessionReallyInvalid(){\n  if(!token)return true;\n  if(vfSessionValidationPromise)return vfSessionValidationPromise;\n  vfSessionValidationPromise=(async()=>{\n    for(let attempt=0;attempt<2;attempt++){\n      try{\n        const h={'Content-Type':'application/json',...deviceHeaders(),Authorization:'Bearer '+token};\n        const r=await fetch('/api/auth/me?print_session_confirm='+Date.now()+'_'+attempt,{headers:h,cache:'no-store'});\n        if(r.status===200)return false;\n        if(r.status!==401&&r.status!==403)return false;\n      }catch(e){return false}\n      if(attempt===0)await new Promise(resolve=>setTimeout(resolve,450));\n    }\n    return true;\n  })();\n  try{return await vfSessionValidationPromise}\n  finally{vfSessionValidationPromise=null}\n}\nasync function api(path,opt={},timeoutMs=30000){\n  const h={'Content-Type':'application/json',...deviceHeaders()};\n  if(token)h.Authorization='Bearer '+token;\n  const ctrl=new AbortController();\n  const tid=setTimeout(()=>ctrl.abort(),timeoutMs);\n  try{\n    const r=await fetch(path,{headers:h,cache:'no-store',...opt,signal:ctrl.signal});\n    let j={}; try{j=await r.json()}catch{}\n    if(!r.ok&&!j.message)j.message='Error servidor';\n    const serverEpoch=j.serverTimeEpochMs||j.data?.serverTimeEpochMs||0;\n    if(serverEpoch)applyServerTime(new Date(Number(serverEpoch)).toISOString());\n    else if(j.serverTime||j.data?.serverTime)applyServerTime(j.serverTime||j.data.serverTime);\n    applyTimeSyncPolicy(j);\n    if(['SERVER_TIME_REQUIRED','CLOCK_SYNC_REQUIRED'].includes(j.code)){updateClockBanner();if(!j.message)j.message='No se pudo obtener la hora oficial del sistema';if(isNativeApk())lockTimeSync(j.message);}\n    if(r.status===401||r.status===403){\n      const msg=j.message||'No se pudo validar la sesión';\n      if(window.__vfTicketOperationBusy===true||vfTicketOrPrintRequest(path)){\n        return {ok:false,code:j.code||'PRINT_SESSION_RETRY',message:msg+' · La sesión permanece abierta. Reintente la operación.',sessionRetry:true,_httpStatus:r.status};\n      }\n      const invalid=await vfSessionReallyInvalid();\n      if(!invalid||(isNativeApk()&&!vfExplicitSessionBlockCode(j.code))){\n        try{window.LizLotterySilentOfflineGuard&&window.LizLotterySilentOfflineGuard.sessionHold&&window.LizLotterySilentOfflineGuard.sessionHold()}catch(e){}\n        return {ok:false,code:j.code||'SESSION_CHECK_RECOVERED',message:'Validación temporal. La pantalla permanece abierta.',sessionRetry:true,_httpStatus:r.status};\n      }\n      try{vf172ClearPosToken()}catch(e){}\n      token=''; window._apkBootStarted=false; disconnectWs();\n      try{if(typeof preserveSaleDraft129==='function')preserveSaleDraft129()}catch(e){}\n      if(isNativeApk()){\n        try{if(window.ValerioFixAndroid&&ValerioFixAndroid.nativeLogout)ValerioFixAndroid.nativeLogout()}catch(e){}\n      }else{\n        try{showLogin({keepToken:false,skipServerCheck:true})}catch(e){}\n      }\n      show(msg+' · Inicie sesión nuevamente');\n      return {ok:false,code:j.code||'SESSION_INVALID',message:msg,sessionInvalid:true};\n    }\n    if(j.forceLogout){forceLogout(j.message||'Acceso bloqueado');return {ok:false,...j}}\n    return j;\n  }catch(e){\n    if(e.name==='AbortError')return {ok:false,message:'Tiempo de espera agotado. Verifique conexión al servidor.'};\n    return {ok:false,message:e.message||'Sin conexión al servidor'};\n  }finally{clearTimeout(tid)}\n}"],
  ["async function requireAdminSystemStarted(showBlock=true){\n  if(adminSyncState.checking)return adminSyncState.ready;","async function requireAdminSystemStarted(showBlock=true){\n  if(window.__vfTicketOperationBusy===true)return true;\n  if(adminSyncState.checking)return adminSyncState.ready;"],
  ["async function printThermalWithQr(thermal,code,auto){","async function printThermalWithQr(thermal,code,auto){\n  const vfPreviousTicketBusy=window.__vfTicketOperationBusy===true;window.__vfTicketOperationBusy=true;try{"],
  ["  return openBrowserPrintWindow(plainBody,qrCode,auto);\n}","  return openBrowserPrintWindow(plainBody,qrCode,auto);\n  }finally{window.__vfTicketOperationBusy=vfPreviousTicketBusy}\n}"],
  [" savePrintBusy=true;"," savePrintBusy=true;window.__vfTicketOperationBusy=true;"],
  [" setTimeout(()=>{try{syncNow(true,true)}catch(e){}},250);"," setTimeout(()=>{try{if(!savePrintBusy&&window.__vfTicketOperationBusy!==true)syncNow(true,true)}catch(e){}},1800);"],
  [" finally{savePrintBusy=false;setSavePrintBtn(btnLabel,false)}"," finally{savePrintBusy=false;window.__vfTicketOperationBusy=false;setSavePrintBtn(btnLabel,false)}"],
  ["let vfSessionValidationPromise=null;",
   "function vfNativeBridge(){try{return window.ValerioFixAndroid||null}catch(e){return null}}\n"
   +"function vfBeginNativeTicketGuard(){try{const b=vfNativeBridge();if(b&&typeof b.beginTicketOperation==='function')b.beginTicketOperation()}catch(e){}}\n"
   +"function vfEndNativeTicketGuard(){try{const b=vfNativeBridge();if(b&&typeof b.endTicketOperation==='function')b.endTicketOperation()}catch(e){}}\n"
   +"function vfTicketSessionProtected(){return window.__vfTicketOperationBusy===true||Date.now()<Number(window.__vfTicketOperationGraceUntil||0)}\n"
   +"function vfExplicitSessionBlockCode(code){return ['DEVICE_BLOCKED','DEVICE_UNAUTHORIZED','BRANCH_INACTIVE','BRANCH_DELETED','APK_UPDATE_REQUIRED','USER_DISABLED','BACKUP_RESTORED','LICENSE_EXPIRED','LICENSE_INACTIVE'].indexOf(String(code||'').toUpperCase())>=0}\n"
   +"let vfSessionValidationPromise=null;"],
  ["if(window.__vfTicketOperationBusy===true||vfTicketOrPrintRequest(path)){",
   "if(vfTicketSessionProtected()||vfTicketOrPrintRequest(path)){window.__vfTicketOperationGraceUntil=Math.max(Number(window.__vfTicketOperationGraceUntil||0),Date.now()+15000);"],
  ["if(j.forceLogout){forceLogout(j.message||'Acceso bloqueado');return {ok:false,...j}}",
   "if(j.forceLogout){if(vfTicketSessionProtected())return {ok:false,...j,code:j.code||'PRINT_FORCE_LOGOUT_DEFERRED',message:(j.message||'Validación pendiente')+' · La sesión permanece abierta mientras termina el ticket.',sessionRetry:true};forceLogout(j.message||'Acceso bloqueado');return {ok:false,...j}}"],
  ["if(window.__vfTicketOperationBusy===true)return true;",
   "if(vfTicketSessionProtected())return true;"],
  ["const vfPreviousTicketBusy=window.__vfTicketOperationBusy===true;window.__vfTicketOperationBusy=true;try{",
   "const vfPreviousTicketBusy=window.__vfTicketOperationBusy===true;window.__vfTicketOperationBusy=true;window.__vfTicketOperationGraceUntil=Date.now()+90000;vfBeginNativeTicketGuard();try{"],
  ["}finally{window.__vfTicketOperationBusy=vfPreviousTicketBusy}\n}",
   "}finally{window.__vfTicketOperationGraceUntil=Date.now()+15000;window.__vfTicketOperationBusy=vfPreviousTicketBusy;vfEndNativeTicketGuard()}\n}"],
  [" savePrintBusy=true;window.__vfTicketOperationBusy=true;",
   " savePrintBusy=true;window.__vfTicketOperationBusy=true;window.__vfTicketOperationGraceUntil=Date.now()+90000;vfBeginNativeTicketGuard();"],
  [" finally{savePrintBusy=false;window.__vfTicketOperationBusy=false;setSavePrintBtn(btnLabel,false)}",
   " finally{savePrintBusy=false;window.__vfTicketOperationGraceUntil=Date.now()+15000;window.__vfTicketOperationBusy=false;vfEndNativeTicketGuard();setSavePrintBtn(btnLabel,false)}"],
  ["if(msg.type==='force_logout'){disconnectWs(); forceLogout(msg.payload?.message||'Acceso bloqueado'); return}",
   "if(msg.type==='force_logout'){if(vfTicketSessionProtected()){window.__vfTicketOperationGraceUntil=Math.max(Number(window.__vfTicketOperationGraceUntil||0),Date.now()+15000);show((msg.payload?.message||'Validación de sesión')+' · Se revisará al terminar la impresión.');return}disconnectWs();forceLogout(msg.payload?.message||'Acceso bloqueado');return}"],
  ["window.addEventListener('error',e=>show('Error POS: '+e.message)); refreshDeviceProfile(); applyApkLayout(); startAdminSystemWatch();",
   "window.addEventListener('error',e=>{const m=String(e&&e.message||'').trim();if(!m||/^Script error\.?$/i.test(m)){try{e.preventDefault()}catch(_e){}return}try{console.error('[POS JS]',m,e&&e.filename||'',e&&e.lineno||0)}catch(_e){}}); refreshDeviceProfile(); applyApkLayout(); startAdminSystemWatch();"]


];
function applySuperPaleSourcePatchSpGeo1(html){
  let out=String(html||'');
  for(const [from,to] of VF_SP_GEO1_POS_REPLACEMENTS){
    const count=out.split(from).length-1;
    if(count!==1)throw new Error(`SP_GEO1_POS_SOURCE_MISMATCH: ${count}`);
    out=out.replace(from,to);
  }
  return out;
}

// LIZLOTTERY_H43_SP_GEO1_HF2_SUPERPALE_ENTRY_2X2
// LIZLOTTERY_H43_SP_GEO1_HF3_PRINT_SESSION_STABLE_NO_EXTRA_PANEL
// LIZLOTTERY_H43_SP_GEO1_HF4_PREVIEW_COMPACT_NATIVE_SESSION_STABLE
// LIZLOTTERY_H43_SP_GEO1_HF5_CHECKOUT_MODERNO_SESSION_PRESERVED
const POS_TICKET_MONOCHROME_CSS_HF1 = `<style id="vf-sp-geo1-hf1-ticket-monochrome">
#savePrintPreviewPanel #savePrintThermal,
#savePrintPreviewPanel #savePrintThermal *,
#ticketPreviewPanel #ticketPreviewThermal,
#ticketPreviewPanel #ticketPreviewThermal *,
#copyPanel .copyPreview,
#copyPanel .copyPreview *{
  background:#fff!important;
  color:#000!important;
  border-color:#b8b8b8!important;
  text-shadow:none!important;
  box-shadow:none!important;
  -webkit-text-fill-color:#000!important;
}
#savePrintPreviewPanel #savePrintThermal,
#ticketPreviewPanel #ticketPreviewThermal,
#copyPanel .copyPreview{
  font-family:monospace!important;
  filter:none!important;
  forced-color-adjust:none;
}

/* HF4: vista previa compacta, sin heredar colores del tema */
#savePrintPreviewPanel.savePrintPreviewShade.show,
#savePrintPreviewPanel.show{
  align-items:center!important;
  justify-content:center!important;
  padding:8px!important;
  background:rgba(2,6,23,.82)!important;
  overflow:hidden!important;
}
#savePrintPreviewPanel .savePrintModal{
  width:min(94vw,420px)!important;
  max-width:420px!important;
  height:auto!important;
  max-height:min(91vh,760px)!important;
  min-height:0!important;
  margin:auto!important;
  padding:12px!important;
  border:1px solid #26364d!important;
  border-radius:18px!important;
  background:#07111f!important;
  color:#eef6ff!important;
  overflow:hidden!important;
  box-shadow:0 18px 50px rgba(0,0,0,.55)!important;
}
#savePrintPreviewPanel .savePrintHead{
  min-height:40px!important;
  margin:0 0 4px!important;
}
#savePrintPreviewPanel .savePrintHead h3{
  font-size:19px!important;
  line-height:1.15!important;
}
#savePrintPreviewPanel .savePrintHead .floatClose{
  width:38px!important;
  height:38px!important;
  min-width:38px!important;
  min-height:38px!important;
  border-radius:999px!important;
  background:#16334a!important;
  color:#fff!important;
}
#savePrintPreviewPanel .savePrintPlaysList{
  flex:0 0 auto!important;
  max-height:min(16vh,132px)!important;
  margin:5px 0!important;
  padding:0!important;
  overflow-y:auto!important;
  background:transparent!important;
}
#savePrintPreviewPanel .ticketModalItem{
  min-height:38px!important;
  padding:5px 6px!important;
  gap:5px!important;
  border:1px solid #26364d!important;
  border-radius:9px!important;
  margin:0 0 4px!important;
  background:#101d34!important;
  color:#eef6ff!important;
}
#savePrintPreviewPanel .ticketModalItem b{
  font-size:12px!important;
  line-height:1.2!important;
  color:#fff!important;
}
#savePrintPreviewPanel .ticketModalActions{
  gap:4px!important;
}
#savePrintPreviewPanel .miniAction{
  min-height:30px!important;
  padding:5px 8px!important;
  border-radius:8px!important;
  font-size:11px!important;
}
#savePrintPreviewPanel .miniAction.edit{
  background:#23364d!important;
  color:#fff!important;
}
#savePrintPreviewPanel .miniAction.del{
  background:#8f2737!important;
  color:#fff!important;
}
#savePrintPreviewPanel #savePrintThermal,
#savePrintPreviewPanel .savePrintThermal{
  flex:0 1 auto!important;
  width:100%!important;
  min-height:0!important;
  max-height:min(31vh,250px)!important;
  margin:4px 0 0!important;
  padding:8px 10px!important;
  border:1px solid #b8b8b8!important;
  border-bottom:0!important;
  border-radius:10px 10px 0 0!important;
  overflow:auto!important;
  background:#fff!important;
  color:#000!important;
  font-family:monospace!important;
  font-size:11px!important;
  line-height:1.22!important;
  letter-spacing:0!important;
}
#savePrintPreviewPanel #savePrintThermal *,
#savePrintPreviewPanel .savePrintThermal *{
  background:#fff!important;
  color:#000!important;
  border-color:#b8b8b8!important;
  font-size:inherit!important;
  line-height:inherit!important;
  text-shadow:none!important;
  box-shadow:none!important;
  -webkit-text-fill-color:#000!important;
}
#savePrintPreviewPanel .savePrintQrWrap,
#savePrintPreviewPanel .thermalTicketQrFoot{
  flex:0 0 auto!important;
  width:100%!important;
  max-height:126px!important;
  margin:0 0 5px!important;
  padding:4px 8px 7px!important;
  overflow:hidden!important;
  border:1px solid #b8b8b8!important;
  border-top:1px dashed #777!important;
  border-radius:0 0 10px 10px!important;
  background:#fff!important;
  color:#000!important;
  text-align:center!important;
}
#savePrintPreviewPanel .thermalTicketQrImg,
#savePrintPreviewPanel .thermalTicketQrPlaceholderImg{
  display:block!important;
  width:82px!important;
  height:82px!important;
  max-width:82px!important;
  max-height:82px!important;
  margin:1px auto 2px!important;
  padding:0!important;
  border:0!important;
  background:#fff!important;
  filter:grayscale(1) contrast(1.35)!important;
  object-fit:contain!important;
}
#savePrintPreviewPanel .thermalTicketQrCode,
#savePrintPreviewPanel .thermalTicketQrNote{
  display:block!important;
  margin:0!important;
  color:#111!important;
  font-size:9px!important;
  line-height:1.15!important;
  font-weight:700!important;
  -webkit-text-fill-color:#111!important;
}
#savePrintPreviewPanel .previewTotals{
  flex:0 0 auto!important;
  min-height:34px!important;
  margin:4px 0!important;
  padding:6px 8px!important;
  border:1px solid #26364d!important;
  border-radius:9px!important;
  background:#101d34!important;
  color:#fff!important;
  font-size:14px!important;
}
#savePrintPreviewPanel #savePrintActions,
#savePrintPreviewPanel #savePrintPreviewActions{
  flex:0 0 auto!important;
  gap:7px!important;
  margin-top:3px!important;
}
#savePrintPreviewPanel #savePrintActions .btn,
#savePrintPreviewPanel #savePrintPreviewActions .btn,
#savePrintPreviewPanel .actions .btn{
  min-height:42px!important;
  padding:8px 9px!important;
  border-radius:11px!important;
  font-size:13px!important;
}
@media(max-height:760px){
  #savePrintPreviewPanel .savePrintModal{
    max-height:96vh!important;
    padding:9px!important;
  }
  #savePrintPreviewPanel .savePrintPlaysList{
    max-height:100px!important;
  }
  #savePrintPreviewPanel #savePrintThermal,
  #savePrintPreviewPanel .savePrintThermal{
    max-height:190px!important;
    font-size:10px!important;
  }
  #savePrintPreviewPanel .thermalTicketQrImg,
  #savePrintPreviewPanel .thermalTicketQrPlaceholderImg{
    width:68px!important;
    height:68px!important;
  }
}
</style>`;

function injectTicketMonochromeCssHf1(html){
  let out=String(html||'');
  if(out.includes('vf-sp-geo1-hf1-ticket-monochrome'))return out;
  const lower=out.toLowerCase();
  const headOpen=lower.indexOf('<head');
  const headEnd=headOpen>=0?lower.indexOf('>',headOpen):-1;
  return headEnd>=0
    ?out.slice(0,headEnd+1)+'\n'+POS_TICKET_MONOCHROME_CSS_HF1+'\n'+out.slice(headEnd+1)
    :POS_TICKET_MONOCHROME_CSS_HF1+'\n'+out;
}


const POS_PRINT_FLOATING_MANUAL_RUNTIME_HF6 = String.raw`<style id="vf227-print-floating-manual-hf6-css">
/* HF6: ventana flotante manual. La clase antigua "show" nunca abre el modal. */
#savePrintPreviewPanel{
  display:none!important;
  visibility:hidden!important;
  opacity:0!important;
  pointer-events:none!important;
}
#savePrintPreviewPanel.vfHf6PrintOpen{
  display:flex!important;
  visibility:visible!important;
  opacity:1!important;
  pointer-events:auto!important;
  position:fixed!important;
  inset:0!important;
  z-index:2147482500!important;
  align-items:center!important;
  justify-content:center!important;
  padding:12px!important;
  overflow:hidden!important;
  background:rgba(15,23,42,.48)!important;
  backdrop-filter:blur(4px)!important;
}
#savePrintPreviewPanel .vfHf6PrintModal{
  width:min(94vw,368px)!important;
  max-width:368px!important;
  max-height:min(82dvh,620px)!important;
  min-height:0!important;
  margin:auto!important;
  padding:0!important;
  display:flex!important;
  flex-direction:column!important;
  overflow:hidden!important;
  border:1px solid rgba(148,163,184,.36)!important;
  border-radius:18px!important;
  background:#f8fafc!important;
  color:#0f172a!important;
  box-shadow:0 24px 70px rgba(15,23,42,.34)!important;
  transform:translateZ(0)!important;
}
#savePrintPreviewPanel .vfHf6PrintHead{
  flex:0 0 auto!important;
  display:grid!important;
  grid-template-columns:36px minmax(0,1fr) 32px!important;
  align-items:center!important;
  gap:9px!important;
  min-height:58px!important;
  padding:10px 11px!important;
  border-bottom:1px solid #e2e8f0!important;
  background:#fff!important;
}
#savePrintPreviewPanel .vfHf6PrintIcon{
  width:36px!important;height:36px!important;border-radius:11px!important;
  display:grid!important;place-items:center!important;
  background:#ecfeff!important;color:#0e7490!important;
  font-size:18px!important;font-weight:900!important;
}
#savePrintPreviewPanel .vfHf6PrintTitle h3{
  margin:0!important;color:#0f172a!important;font-size:17px!important;line-height:1.1!important;font-weight:900!important;
}
#savePrintPreviewPanel .vfHf6PrintTitle p{
  margin:3px 0 0!important;color:#64748b!important;font-size:10px!important;line-height:1.2!important;
}
#savePrintPreviewPanel .vfHf6PrintClose{
  width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;
  margin:0!important;padding:0!important;border:1px solid #e2e8f0!important;border-radius:10px!important;
  background:#f8fafc!important;color:#475569!important;font-size:19px!important;line-height:1!important;
}
#savePrintPreviewPanel .vfHf6PrintBody{
  min-height:0!important;
  display:flex!important;
  flex-direction:column!important;
  gap:8px!important;
  padding:9px 10px 0!important;
  overflow:hidden!important;
  background:#f8fafc!important;
}
#savePrintPreviewPanel .vfHf6PrintSummary{
  display:grid!important;
  grid-template-columns:1fr 1fr!important;
  gap:7px!important;
  margin:0!important;
}
#savePrintPreviewPanel .vfHf6PrintSummaryCard{
  min-width:0!important;
  padding:7px 9px!important;
  border:1px solid #e2e8f0!important;
  border-radius:11px!important;
  background:#fff!important;
}
#savePrintPreviewPanel .vfHf6PrintSummaryCard small{
  display:block!important;margin:0 0 1px!important;color:#64748b!important;
  font-size:9px!important;font-weight:800!important;text-transform:uppercase!important;letter-spacing:.04em!important;
}
#savePrintPreviewPanel .vfHf6PrintSummaryCard strong{
  display:block!important;color:#0f172a!important;font-size:15px!important;line-height:1.15!important;
  white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;
}
#savePrintPreviewPanel .vfHf6ReceiptLabel{
  display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;
  padding:0 2px!important;color:#334155!important;font-size:11px!important;font-weight:900!important;
}
#savePrintPreviewPanel .vfHf6ReceiptLabel small{
  color:#94a3b8!important;font-size:8px!important;font-weight:700!important;
}
#savePrintPreviewPanel .vfHf6Receipt{
  min-height:0!important;
  flex:1 1 auto!important;
  display:grid!important;
  grid-template-columns:minmax(0,1fr) 68px!important;
  gap:6px!important;
  padding:7px!important;
  overflow:hidden!important;
  border:1px solid #dbe3ed!important;
  border-radius:12px!important;
  background:#fff!important;
}
#savePrintPreviewPanel #savePrintThermal.vfHf6Thermal{
  width:100%!important;
  min-height:160px!important;
  max-height:min(48dvh,350px)!important;
  margin:0!important;
  padding:8px!important;
  overflow:auto!important;
  border:1px solid #d1d5db!important;
  border-radius:8px!important;
  background:#fff!important;
  color:#000!important;
  font-family:monospace!important;
  font-size:8px!important;
  line-height:1.15!important;
  white-space:pre-wrap!important;
  box-shadow:none!important;
}
#savePrintPreviewPanel #savePrintThermal.vfHf6Thermal *,
#savePrintPreviewPanel #savePrintQrWrap,
#savePrintPreviewPanel #savePrintQrWrap *{
  background:#fff!important;color:#000!important;border-color:#d1d5db!important;
  text-shadow:none!important;box-shadow:none!important;-webkit-text-fill-color:#000!important;
}
#savePrintPreviewPanel #savePrintQrWrap{
  width:68px!important;min-width:68px!important;max-width:68px!important;
  min-height:110px!important;padding:6px 3px!important;
  display:flex!important;align-items:flex-start!important;justify-content:center!important;
  overflow:hidden!important;border:1px solid #d1d5db!important;border-radius:8px!important;text-align:center!important;
}
#savePrintPreviewPanel .thermalTicketQrFoot{width:100%!important;margin:0!important;padding:0!important;border:0!important;background:#fff!important;}
#savePrintPreviewPanel .thermalTicketQrImg,
#savePrintPreviewPanel .thermalTicketQrPlaceholderImg{
  display:block!important;width:54px!important;height:54px!important;max-width:54px!important;max-height:54px!important;
  margin:0 auto 3px!important;padding:0!important;border:0!important;background:#fff!important;
  filter:grayscale(1) contrast(1.55)!important;object-fit:contain!important;
}
#savePrintPreviewPanel .thermalTicketQrCode,
#savePrintPreviewPanel .thermalTicketQrNote{
  display:block!important;margin:0!important;color:#111!important;font-size:6px!important;line-height:1.1!important;font-weight:800!important;
}
#savePrintPreviewPanel .vfHf6PrintStatus{
  display:none!important;min-height:34px!important;margin:0!important;padding:7px 9px!important;
  border:1px solid transparent!important;border-radius:10px!important;font-size:9px!important;line-height:1.28!important;font-weight:800!important;
}
#savePrintPreviewPanel .vfHf6PrintStatus.show{display:block!important;}
#savePrintPreviewPanel .vfHf6PrintStatus.info{background:#eff6ff!important;border-color:#dbeafe!important;color:#1e40af!important;}
#savePrintPreviewPanel .vfHf6PrintStatus.success{background:#ecfdf5!important;border-color:#d1fae5!important;color:#047857!important;}
#savePrintPreviewPanel .vfHf6PrintStatus.warn{background:#fffbeb!important;border-color:#fef3c7!important;color:#92400e!important;}
#savePrintPreviewPanel .vfHf6PrintStatus.error{background:#fff1f2!important;border-color:#ffe4e6!important;color:#be123c!important;}
#savePrintPreviewPanel .vfHf6PrintActions{
  flex:0 0 auto!important;
  display:grid!important;
  grid-template-columns:110px minmax(0,1fr)!important;
  gap:8px!important;
  margin:0!important;
  padding:9px 10px 10px!important;
  border-top:1px solid #e2e8f0!important;
  background:#fff!important;
}
#savePrintPreviewPanel .vfHf6PrintActions .btn{
  width:100%!important;min-height:42px!important;margin:0!important;padding:8px 10px!important;
  border-radius:11px!important;font-size:12px!important;font-weight:900!important;
}
#savePrintPreviewPanel .vfHf6Cancel{
  background:#f1f5f9!important;color:#334155!important;border:1px solid #e2e8f0!important;
}
#savePrintPreviewPanel .vfHf6Confirm{
  background:#0e7490!important;color:#fff!important;border:1px solid #0e7490!important;
}
#savePrintPreviewPanel .vfHf6Confirm:disabled{opacity:.62!important;}
#saveBtn.vfHf6PrintButton{
  font-weight:900!important;
}
@media(max-height:650px){
  #savePrintPreviewPanel .vfHf6PrintModal{max-height:94dvh!important;border-radius:15px!important;}
  #savePrintPreviewPanel .vfHf6PrintHead{min-height:52px!important;padding:8px 9px!important;}
  #savePrintPreviewPanel .vfHf6PrintBody{gap:6px!important;padding:7px 8px 0!important;}
  #savePrintPreviewPanel #savePrintThermal.vfHf6Thermal{min-height:120px!important;max-height:38dvh!important;font-size:7.5px!important;}
  #savePrintPreviewPanel .vfHf6PrintActions{padding:7px 8px 8px!important;}
}
</style>
<script id="vf227-print-floating-manual-hf6">
(function(){
'use strict';
if(window.__vfHf6PrintRuntime)return;
window.__vfHf6PrintRuntime=true;
var checkoutSaved=null;
var runtimeInstalled=false;
var manualOpenUntil=0;
var bindAttempts=0;
function byId(id){return document.getElementById(id)}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function money(v){var n=Number(v||0);return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function sessionFailure(r){var code=String(r&&r.code||'').toUpperCase();var status=Number(r&&r._httpStatus||0);var msg=String(r&&r.message||'');return status===401||status===403||r&&r.sessionRetry===true||/SESSION|TOKEN|AUTH|UNAUTHORIZED|FORBIDDEN/.test(code)||/sesión|sesion|token|autoriz/i.test(msg)}
function status(kind,msg){var box=byId('savePrintStatus');if(!box)return;box.className='vfHf6PrintStatus'+(msg?' show '+(kind||'info'):'');box.textContent=msg||''}
function nativeBridge(){try{return window.ValerioFixAndroid||null}catch(e){return null}}
function beginGuard(){
 window.__vfTicketOperationBusy=true;
 window.__vfTicketOperationGraceUntil=Date.now()+240000;
 try{var b=nativeBridge();if(b&&typeof b.beginTicketOperation==='function')b.beginTicketOperation();else if(typeof vfBeginNativeTicketGuard==='function')vfBeginNativeTicketGuard()}catch(e){}
}
function endGuard(){
 window.__vfTicketOperationBusy=false;
 window.__vfTicketOperationGraceUntil=Math.max(Number(window.__vfTicketOperationGraceUntil||0),Date.now()+120000);
 try{var b=nativeBridge();if(b&&typeof b.endTicketOperation==='function')b.endTicketOperation();else if(typeof vfEndNativeTicketGuard==='function')vfEndNativeTicketGuard()}catch(e){}
}
function modalOpen(){var p=byId('savePrintPreviewPanel');return !!(p&&p.classList.contains('vfHf6PrintOpen'))}
function explicitUserOpen(flag){
 if(flag===true)return true;
 if(Date.now()<manualOpenUntil)return true;
 try{return !!(window.event&&window.event.isTrusted===true&&window.event.type==='click')}catch(e){return false}
}
function bindPrintButton(){
 var save=byId('saveBtn');
 if(!save){
  bindAttempts++;
  if(bindAttempts<20)setTimeout(bindPrintButton,250);
  return;
 }
 save.textContent='Imprimir';
 save.setAttribute('aria-label','Abrir vista previa para imprimir');
 save.classList.add('vfHf6PrintButton');
 save.removeAttribute('onclick');
 save.onclick=null;
 if(save.__vfHf6Bound)return;
 save.__vfHf6Bound=true;
 save.addEventListener('click',function(ev){
  if(ev&&ev.isTrusted===false)return;
  if(ev){ev.preventDefault();ev.stopImmediatePropagation();}
  manualOpenUntil=Date.now()+1800;
  window.openSavePrintPreview(false,true);
 },true);
}
function install(){
 var panel=byId('savePrintPreviewPanel');
 if(!panel){
  setTimeout(install,250);
  return;
 }
 if(!runtimeInstalled){
  runtimeInstalled=true;
  panel.className='modalShade savePrintPreviewShade';
  panel.classList.remove('show','vfHf6PrintOpen');
  panel.setAttribute('aria-hidden','true');
  panel.innerHTML='<div class="modal savePrintModal vfHf6PrintModal" role="dialog" aria-modal="true" aria-labelledby="vfHf6PrintTitle" onclick="event.stopPropagation()">'
   +'<div class="vfHf6PrintHead">'
   +'<div class="vfHf6PrintIcon" aria-hidden="true">▣</div>'
   +'<div class="vfHf6PrintTitle"><h3 id="vfHf6PrintTitle">Imprimir</h3><p>Revise el comprobante antes de imprimir.</p></div>'
   +'<button type="button" class="vfHf6PrintClose" aria-label="Cerrar" onclick="closeSavePrintPreview()">×</button>'
   +'</div>'
   +'<div class="vfHf6PrintBody">'
   +'<div id="savePrintTotals" class="vfHf6PrintSummary"></div>'
   +'<div class="vfHf6ReceiptLabel"><span>Vista previa del comprobante</span><small>Ticket térmico</small></div>'
   +'<div class="vfHf6Receipt"><div id="savePrintThermal" class="copyPreview savePrintThermal ticketThermalFull vfHf6Thermal"></div><div id="savePrintQrWrap" class="savePrintQrWrap"></div></div>'
   +'<div id="savePrintStatus" class="vfHf6PrintStatus" role="status" aria-live="polite"></div>'
   +'</div>'
   +'<div class="vfHf6PrintActions">'
   +'<button type="button" class="btn vfHf6Cancel" onclick="closeSavePrintPreview()">Cancelar</button>'
   +'<button type="button" id="savePrintConfirmBtn" class="btn print vfHf6Confirm" onclick="confirmSavePrint()">Imprimir</button>'
   +'</div></div>';
  panel.addEventListener('click',function(ev){
   if(ev.target===panel&&window.__vfTicketOperationBusy!==true)window.closeSavePrintPreview();
  });
 }
 bindPrintButton();
}
window.setSavePrintBtn=function(txt,disabled){
 var btn=byId('savePrintConfirmBtn');
 if(!btn)return;
 btn.disabled=!!disabled;
 if(txt)btn.textContent=txt;
};
window.renderSavePrintPreview=function(payload){
 install();
 var list=(payload&&Array.isArray(payload.plays)&&payload.plays.length)?payload.plays:(savePrintFromCopy?copyEditPlays:plays);
 var total=Number((payload&&payload.total)||list.reduce(function(a,p){return a+Number(p.amount||0)},0));
 var thermalRaw=String(payload&&payload.thermal||'').trim();
 var thermal=resolvePreviewThermal(list,thermalRaw||buildLocalTicketPreview(list,'',{screenPreview:true}));
 var plain=ticketPreviewPlainText(thermal);
 var hasAnyNumber=list.some(function(p){var n=String(p.number||'');return plain.indexOf(n)>=0||plain.replace(/\D/g,'').indexOf(n.replace(/\D/g,''))>=0});
 if(list.length&&!hasAnyNumber)thermal=buildLocalTicketPreview(list,'',{screenPreview:true});
 var thermalEl=byId('savePrintThermal');
 if(thermalEl){
  renderThermalTicketEl(thermalEl,thermal,{mode:'text'});
  thermalEl.classList.remove('hidden');
  thermalEl.style.display='block';
 }
 if(byId('savePrintQrWrap'))renderSavePrintQrPlaceholder();
 var totals=byId('savePrintTotals');
 if(totals)totals.innerHTML='<div class="vfHf6PrintSummaryCard"><small>Jugadas</small><strong>'+list.length+'</strong></div><div class="vfHf6PrintSummaryCard"><small>Total</small><strong>RD$ '+money(total)+'</strong></div>';
 var label=checkoutSaved?(checkoutSaved.printed?'Cerrar':'Reintentar impresión'):(canMod('imprimir')?'Imprimir':'Guardar ticket');
 window.setSavePrintBtn(label,false);
};
window.openSavePrintPreview=async function(fromCopy,manual){
 install();
 if(!explicitUserOpen(manual)){
  var blocked=byId('savePrintPreviewPanel');
  if(blocked){blocked.classList.remove('show','vfHf6PrintOpen');blocked.setAttribute('aria-hidden','true');}
  return false;
 }
 manualOpenUntil=0;
 if(!guardMod('vender','No tienes permiso para vender'))return false;
 var useCopy=!!(fromCopy||copiedTicketEditMode);
 var list=useCopy?copyEditPlays:plays;
 savePrintFromCopy=useCopy;
 if(!list.length){show('No hay jugadas');return false;}
 checkoutSaved=null;
 status('','');
 var total=list.reduce(function(a,p){return a+Number(p.amount||0)},0);
 window.renderSavePrintPreview({plays:list,total:total,thermal:buildLocalTicketPreview(list,'')});
 var panel=byId('savePrintPreviewPanel');
 panel.classList.remove('show');
 panel.classList.add('vfHf6PrintOpen');
 panel.setAttribute('aria-hidden','false');
 try{
  var d=await fetchTicketPreviewPayload(list);
  if(modalOpen())window.renderSavePrintPreview(d);
 }catch(e){}
 return true;
};
window.closeSavePrintPreview=function(){
 if(savePrintBusy||window.__vfTicketOperationBusy===true){
  status('info','Espere un momento: el ticket se está procesando.');
  return;
 }
 var panel=byId('savePrintPreviewPanel');
 if(panel){panel.classList.remove('show','vfHf6PrintOpen');panel.setAttribute('aria-hidden','true');}
 var qr=byId('savePrintQrWrap');
 if(qr)qr.innerHTML='';
 status('','');
 checkoutSaved=null;
 window.setSavePrintBtn(canMod('imprimir')?'Imprimir':'Guardar ticket',false);
 if(!savePrintBusy)savePrintFromCopy=!!(copiedTicketEditMode&&copyEditPlays.length);
};
window.renderSavePrintQrPlaceholder=function(){
 var wrap=byId('savePrintQrWrap');
 if(!wrap)return;
 wrap.innerHTML='<div class="thermalTicketQrFoot"><img class="thermalTicketQrImg thermalTicketQrPlaceholderImg" src="'+QR_PLACEHOLDER_IMG+'" alt="Vista previa QR"><span class="thermalTicketQrCode thermalTicketQrNote">QR al imprimir</span></div>';
};
async function retrySavedPrint(){
 if(!checkoutSaved)return false;
 beginGuard();
 savePrintBusy=true;
 window.setSavePrintBtn('Imprimiendo…',true);
 status('info','Reintentando la impresión del ticket '+esc(checkoutSaved.code||'')+'…');
 try{
  var printed=false;
  try{printed=await printThermalWithQr(checkoutSaved.thermal,checkoutSaved.code,true)}catch(e){printed=false}
  checkoutSaved.printed=!!printed;
  if(printed){
   status('success','Ticket '+checkoutSaved.code+' impreso correctamente.');
   window.setSavePrintBtn('Cerrar',false);
   setTimeout(function(){savePrintBusy=false;endGuard();window.closeSavePrintPreview()},800);
   return true;
  }
  status('warn','El ticket está guardado, pero la impresora no respondió. Puede reintentar sin duplicar la venta.');
  window.setSavePrintBtn('Reintentar impresión',false);
  return false;
 }finally{
  if(savePrintBusy){savePrintBusy=false;endGuard();}
 }
}
async function sendTicketRequest(ticketRequest,snapshot,saleReq,saleLocation){
 var body=JSON.stringify({plays:snapshot,client_tx_id:saleReq.id,clientTxId:saleReq.id,clientSaleId:saleReq.id,location:saleLocation});
 var response=await ticketRequest('/api/v1/tickets',{method:'POST',body:body},35000);
 if(sessionFailure(response)){
  await new Promise(function(resolve){setTimeout(resolve,550)});
  response=await ticketRequest('/api/v1/tickets',{method:'POST',body:body},35000);
 }
 return response;
}
window.confirmSavePrint=async function(){
 install();
 if(savePrintBusy)return;
 if(checkoutSaved){
  if(checkoutSaved.printed){window.closeSavePrintPreview();return;}
  await retrySavedPrint();
  return;
 }
 if(!guardMod('vender','No tienes permiso para vender'))return;
 if(!guardSecureOp('No se puede vender: falta la hora oficial del sistema/servidor'))return;
 var source=savePrintFromCopy?copyEditPlays:plays;
 if(!source.length)return show('No hay jugadas');
 savePrintBusy=true;
 beginGuard();
 status('info','Guardando e imprimiendo el ticket…');
 window.setSavePrintBtn('Procesando…',true);
 try{
  var saleLocation=null;
  try{saleLocation=await vf180GetRequiredLocation()}catch(e){
   status('error',e.message||'Ubicación activa requerida');
   window.setSavePrintBtn('Imprimir',false);
   return;
  }
  var snapshot=source.map(function(p){return Object.assign({},p)});
  var previewThermal=getThermalPlainText(byId('savePrintThermal'));
  var saleReq=pendingSaleRequestFor(snapshot);
  var ticketRequest=isNativeApk()?lizNativeRequest:api;
  var r=await sendTicketRequest(ticketRequest,snapshot,saleReq,saleLocation);
  if(!r||!r.ok){
   if(sessionFailure(r)){
    window.__vfTicketOperationGraceUntil=Date.now()+240000;
    status('warn','No fue posible validar la comunicación en este intento. Su sesión y sus jugadas siguen abiertas. Toque Imprimir nuevamente.');
    window.setSavePrintBtn('Imprimir',false);
    return;
   }
   var closed=/cerrad/i.test(String(r&&r.message||''));
   if(closed&&(savePrintFromCopy||copiedTicketEditMode)){
    status('warn',r.message||'La lotería está cerrada');
    window.setSavePrintBtn('Revisar loterías',false);
    return;
   }
   status('error',String(r&&r.message||'No se pudo guardar el ticket. Las jugadas permanecen intactas.'));
   window.setSavePrintBtn('Imprimir',false);
   return;
  }
  var ticket=r.data||{};
  var tcode=ticket.code||'';
  clearPendingSaleRequest(saleReq.id);
  if(tcode){
   data.tickets=data.tickets||[];
   var ix=data.tickets.findIndex(function(x){return String(x.code||'')===String(tcode)||String(x.id||'')===String(ticket.id||'')});
   if(ix>=0)data.tickets[ix]=Object.assign({},data.tickets[ix],ticket);
   else data.tickets.unshift(ticket);
   try{localStorage.setItem('vf_last_ticket_code',tcode);localStorage.setItem('vf_last_ticket_object',JSON.stringify(ticket))}catch(e){}
   renderTickets();renderSummary();renderDetail();
  }
  var thermal=resolveThermalForPrint(ticket,snapshot,tcode);
  if(!thermal&&previewThermal)thermal=previewThermal;
  checkoutSaved={ticket:ticket,code:tcode,thermal:thermal,printed:false};
  plays=[];copyEditPlays=[];selectedLotteries=[];selectedTypes=[];lotPickerTemp=[];copiedTicketEditMode=false;savePrintFromCopy=false;
  vf180SelectFirstLotteryAfterSave();
  document.body.classList.remove('v129-pale-preview');
  clearDuplicateWarning();
  hideTicketPreviewPanel();
  renderLots();renderTypes();draw();
  if(last)last.classList.add('hidden');
  if(canMod('imprimir')){
   var paperMsg=printerPaperBlocked();
   if(paperMsg){
    status('warn','Ticket '+tcode+' guardado. '+paperMsg);
    window.setSavePrintBtn('Reintentar impresión',false);
    return;
   }
   window.setSavePrintBtn('Imprimiendo…',true);
   status('info','Ticket '+tcode+' guardado. Imprimiendo…');
   var printed=false;
   try{printed=await printThermalWithQr(thermal,tcode,true)}catch(e){printed=false}
   checkoutSaved.printed=!!printed;
   if(!printed){
    status('warn','Ticket '+tcode+' guardado, pero no se imprimió. Puede reintentar sin crear otra venta.');
    window.setSavePrintBtn('Reintentar impresión',false);
    return;
   }
   status('success','Ticket '+tcode+' guardado e impreso correctamente.');
   window.setSavePrintBtn('Cerrar',false);
   setTimeout(function(){if(!savePrintBusy)window.closeSavePrintPreview()},900);
  }else{
   checkoutSaved.printed=true;
   status('success','Ticket '+tcode+' guardado correctamente.');
   window.setSavePrintBtn('Cerrar',false);
   setTimeout(function(){if(!savePrintBusy)window.closeSavePrintPreview()},900);
  }
  setTimeout(function(){try{if(!savePrintBusy&&window.__vfTicketOperationBusy!==true)syncNow(true,true)}catch(e){}},5000);
 }catch(e){
  status('error','No se pudo completar la operación. Las jugadas permanecen disponibles: '+String(e&&e.message||'error'));
  window.setSavePrintBtn('Imprimir',false);
 }finally{
  savePrintBusy=false;
  endGuard();
  var finalBtn=byId('savePrintConfirmBtn');
  if(finalBtn)finalBtn.disabled=false;
 }
};
function start(){
 install();
 bindPrintButton();
 var panel=byId('savePrintPreviewPanel');
 if(panel){panel.classList.remove('show','vfHf6PrintOpen');panel.setAttribute('aria-hidden','true');}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.LizLotteryPrintHF6={
 install:install,
 open:function(){manualOpenUntil=Date.now()+1800;return window.openSavePrintPreview(false,true)},
 protected:function(){return window.__vfTicketOperationBusy===true||Date.now()<Number(window.__vfTicketOperationGraceUntil||0)}
};
})();
</script>`;



// LIZLOTTERY_H43_SP_GEO1_HF7_SILENT_OFFLINE_RUNTIME


// LIZLOTTERY_H43_SP_GEO1_HF9_EDITABLE_PREVIEW_SINGLE_SCROLL_TOUCH
const POS_EDITABLE_PREVIEW_RUNTIME_HF9 = String.raw`<style id="vf231-editable-ticket-scroll-hf9-css">
body.vfHf8EditableOpen{overflow:hidden!important;overscroll-behavior:none!important}
#ticketPreviewPanel{
 display:none!important;position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;z-index:340!important;
 padding:6px 7px!important;
 background:rgba(2,6,23,.74)!important;backdrop-filter:blur(5px)!important;
 align-items:flex-start!important;justify-content:center!important;
 overflow-y:auto!important;overflow-x:hidden!important;
 -webkit-overflow-scrolling:touch!important;overscroll-behavior:contain!important;
 touch-action:pan-y!important;box-sizing:border-box!important
}
#ticketPreviewPanel.show:not(.vfHf8Open){display:none!important}
#ticketPreviewPanel.vfHf8Open{display:flex!important}
#ticketPreviewPanel .vfHf8Card{
 width:96%!important;max-width:400px!important;
 height:94vh!important;max-height:calc(100vh - 12px)!important;
 display:flex!important;flex-direction:column!important;
 overflow:hidden!important;padding:0!important;margin:auto!important;
 border:1px solid rgba(148,163,184,.3)!important;border-radius:20px!important;
 background:#f8fafc!important;color:#0f172a!important;
 box-shadow:0 24px 75px rgba(2,6,23,.58)!important;
 touch-action:pan-y!important;box-sizing:border-box!important
}
#ticketPreviewPanel .vfHf8Head{
 display:flex!important;align-items:center!important;gap:10px!important;
 padding:12px 13px 10px!important;background:linear-gradient(135deg,#0f172a,#1e293b)!important;
 color:#fff!important;position:relative!important;z-index:4!important;flex-shrink:0!important
}
#ticketPreviewPanel .vfHf8Icon{
 width:36px!important;height:36px!important;display:grid!important;place-items:center!important;
 border-radius:12px!important;background:rgba(255,255,255,.1)!important;font-size:18px!important;flex:0 0 auto!important
}
#ticketPreviewPanel .vfHf8Title{min-width:0!important;flex:1!important}
#ticketPreviewPanel .vfHf8Title h3{margin:0!important;font-size:17px!important;line-height:1.2!important;color:#fff!important}
#ticketPreviewPanel .vfHf8Title p{margin:3px 0 0!important;font-size:11px!important;color:#cbd5e1!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
#ticketPreviewPanel .vfHf8Close{
 width:38px!important;height:38px!important;min-width:38px!important;border:0!important;border-radius:12px!important;
 background:rgba(255,255,255,.13)!important;color:#fff!important;font-size:22px!important;font-weight:900!important;
 touch-action:manipulation!important
}
#ticketPreviewPanel .vfHf8Body{
 display:block!important;flex:1 1 auto!important;min-height:0!important;padding:9px!important;
 overflow-y:auto!important;overflow-x:hidden!important;
 -webkit-overflow-scrolling:touch!important;overscroll-behavior:contain!important;
 touch-action:pan-y!important;scroll-behavior:smooth!important;scrollbar-width:thin!important
}
#ticketPreviewPanel .vfHf8Stats{
 display:flex!important;gap:7px!important;
 position:sticky!important;top:-9px!important;z-index:3!important;
 padding:9px 0 7px!important;background:#f8fafc!important
}
#ticketPreviewPanel .vfHf8Stat{flex:1 1 0!important;min-width:0!important;padding:8px 10px!important;border:1px solid #e2e8f0!important;border-radius:13px!important;background:#fff!important}
#ticketPreviewPanel .vfHf8Stat small{display:block!important;font-size:10px!important;text-transform:uppercase!important;letter-spacing:.05em!important;color:#64748b!important}
#ticketPreviewPanel .vfHf8Stat strong{display:block!important;margin-top:2px!important;font-size:16px!important;color:#0f172a!important}
#ticketPreviewPanel .vfHf8List{
 display:flex!important;flex-direction:column!important;gap:8px!important;
 min-height:78px!important;max-height:none!important;overflow:visible!important;
 padding:0 0 9px!important;touch-action:pan-y!important
}
#ticketPreviewPanel .vfHf8Empty{padding:18px 12px!important;text-align:center!important;border:1px dashed #cbd5e1!important;border-radius:14px!important;background:#fff!important;color:#64748b!important}
#ticketPreviewPanel .vfHf8Row{
 display:flex!important;flex-direction:column!important;gap:8px!important;
 align-items:stretch!important;padding:10px!important;border:1px solid #e2e8f0!important;
 border-radius:15px!important;background:#fff!important;box-shadow:0 2px 9px rgba(15,23,42,.05)!important;
 touch-action:pan-y!important
}
#ticketPreviewPanel .vfHf8RowMain{min-width:0!important;touch-action:pan-y!important}
#ticketPreviewPanel .vfHf8RowTop{display:flex!important;align-items:center!important;gap:6px!important;min-width:0!important}
#ticketPreviewPanel .vfHf8Num{font-size:18px!important;font-weight:900!important;color:#0f172a!important;white-space:nowrap!important}
#ticketPreviewPanel .vfHf8Type{padding:3px 7px!important;border-radius:999px!important;background:#e0f2fe!important;color:#075985!important;font-size:9px!important;font-weight:900!important;text-transform:uppercase!important;white-space:nowrap!important}
#ticketPreviewPanel .vfHf8Meta{margin-top:3px!important;font-size:11px!important;color:#64748b!important;white-space:normal!important;overflow-wrap:anywhere!important}
#ticketPreviewPanel .vfHf8Amount{margin-top:4px!important;font-size:14px!important;font-weight:900!important;color:#0f766e!important}
#ticketPreviewPanel .vfHf8RowActions{display:flex!important;gap:7px!important;width:100%!important}#ticketPreviewPanel .vfHf8RowActions .vfHf8Mini{flex:1 1 0!important}
#ticketPreviewPanel .vfHf8Mini{
 width:100%!important;height:39px!important;min-height:39px!important;display:flex!important;align-items:center!important;
 justify-content:center!important;gap:5px!important;border:0!important;border-radius:11px!important;
 padding:7px 8px!important;font-size:12px!important;font-weight:900!important;touch-action:manipulation!important
}
#ticketPreviewPanel .vfHf8Edit{background:#dbeafe!important;color:#1d4ed8!important}
#ticketPreviewPanel .vfHf8Delete{background:#ffe4e6!important;color:#be123c!important}
#ticketPreviewPanel .vfHf8ReceiptWrap{min-height:0!important;border:1px solid #e2e8f0!important;border-radius:14px!important;background:#fff!important;overflow:hidden!important;margin-bottom:2px!important}
#ticketPreviewPanel .vfHf8ReceiptHead{display:flex!important;justify-content:space-between!important;align-items:center!important;padding:8px 9px!important;border-bottom:1px solid #e2e8f0!important;background:#f1f5f9!important;font-size:10px!important;font-weight:900!important;color:#475569!important;text-transform:uppercase!important}
#ticketPreviewPanel .vfHf8Receipt{margin:0!important;min-height:72px!important;max-height:none!important;overflow:visible!important;padding:9px 10px!important;background:#fff!important;color:#000!important;font:10px/1.3 monospace!important;white-space:pre-wrap!important;overflow-wrap:anywhere!important}
#ticketPreviewPanel .vfHf8Actions{
 display:flex!important;flex-wrap:wrap!important;gap:7px!important;
 padding:9px 10px 10px!important;
 border-top:1px solid #e2e8f0!important;background:#f8fafc!important;
 position:relative!important;z-index:5!important;flex-shrink:0!important
}
#ticketPreviewPanel .vfHf8Actions button{flex:1 1 calc(50% - 4px)!important;min-height:41px!important;padding:8px 7px!important;border:0!important;border-radius:12px!important;font-size:12px!important;font-weight:900!important;touch-action:manipulation!important}
#ticketPreviewPanel .vfHf8Back{background:#e2e8f0!important;color:#334155!important}
#ticketPreviewPanel .vfHf8Lottery{background:#dbeafe!important;color:#1d4ed8!important}
#ticketPreviewPanel .vfHf8Print{flex-basis:100%!important;background:#0ea5e9!important;color:#06243a!important}
#ticketPreviewPanel .vfHf8CancelCopy{flex-basis:100%!important;background:#ffe4e6!important;color:#be123c!important}
@media(max-height:640px){
 #ticketPreviewPanel{padding:4px!important}
 #ticketPreviewPanel .vfHf8Card{height:calc(100vh - 8px)!important;max-height:calc(100vh - 8px)!important;border-radius:15px!important}
 #ticketPreviewPanel .vfHf8Head{padding:9px 11px!important}
 #ticketPreviewPanel .vfHf8Body{padding:7px!important}
 #ticketPreviewPanel .vfHf8Stats{top:-7px!important;padding:7px 0 6px!important}
 #ticketPreviewPanel .vfHf8Actions{padding:7px!important}
}
</style>
<script id="vf231-editable-ticket-scroll-hf9">
(function(){
  'use strict';
  if(window.__vf231EditableTicketScroll)return;
  window.__vf231EditableTicketScroll=true;
  window.__vfHf8EditableOpen=false;

  function byId(id){return document.getElementById(id);}
  function viewportHeight(){var v=window.visualViewport;var h=Number(v&&v.height||window.innerHeight||document.documentElement.clientHeight||640);return Math.max(360,Math.round(h));}
  function fitPanel(){var p=byId('ticketPreviewPanel'),card=p&&p.querySelector('.vfHf8Card');if(!card)return;var h=Math.max(340,viewportHeight()-12);card.style.setProperty('height',h+'px','important');card.style.setProperty('max-height',h+'px','important');}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
  function money(v){var n=Number(v||0);return (Number.isFinite(n)?n:0).toFixed(2);}
  function list(){try{if(typeof editPlaysList==='function')return editPlaysList()||[];}catch(e){}try{return Array.isArray(window.plays)?window.plays:[];}catch(e){return [];}}
  function playType(p){var t=String(p&&p.type||'directo').toLowerCase();try{if(typeof typeName==='function')return String(typeName(t));}catch(e){}return t;}
  function playNumber(p){try{if(typeof ticketPlayNumFmt==='function')return ticketPlayNumFmt(p);}catch(e){}return String(p&&p.number||'');}
  function lottery(p){try{if(typeof playLotteryLabel==='function')return String(playLotteryLabel(p));}catch(e){}return String(p&&p.lottery||'Lotería');}
  function receipt(items){try{if(typeof screenTicketPreview==='function')return String(screenTicketPreview(items)||'');}catch(e){}return items.map(function(p,i){return (i+1)+'. '+playType(p)+' '+playNumber(p)+' RD$ '+money(p&&p.amount);}).join('\n');}
  function ensure(){
    var p=byId('ticketPreviewPanel');
    if(!p)return null;
    p.classList.remove('show','copy-edit-mode','ticket-edit-mode');
    p.classList.add('vfHf8EditableShade');
    if(!p.querySelector('.vfHf8Card')){
      p.innerHTML=''
        +'<section class="vfHf8Card" role="dialog" aria-modal="true" aria-labelledby="vfHf8Title">'
        +'<header class="vfHf8Head"><div class="vfHf8Icon">✎</div><div class="vfHf8Title"><h3 id="vfHf8Title">Editar ticket</h3><p>Revise y corrija las jugadas antes de imprimir.</p></div><button type="button" class="vfHf8Close" aria-label="Cerrar" onclick="closeCurrentTicketPreview()">×</button></header>'
        +'<div id="vfHf9ScrollBody" class="vfHf8Body"><div class="vfHf8Stats"><div class="vfHf8Stat"><small>Jugadas</small><strong id="vfHf8Count">0</strong></div><div class="vfHf8Stat"><small>Total</small><strong id="vfHf8Total">RD$ 0.00</strong></div></div><div id="vfHf8List" class="vfHf8List"></div><div class="vfHf8ReceiptWrap"><div class="vfHf8ReceiptHead"><span>Comprobante</span><span>Vista compacta</span></div><pre id="vfHf8Receipt" class="vfHf8Receipt"></pre></div></div>'
        +'<footer id="vfHf8Actions" class="vfHf8Actions"></footer></section>';
      p.onclick=function(event){if(event.target===p)window.closeCurrentTicketPreview();};
    }
    fitPanel();
    return p;
  }
  function render(){
    var p=ensure();if(!p)return;
    var scrollBox=byId('vfHf9ScrollBody'),savedScroll=scrollBox?Number(scrollBox.scrollTop||0):0;
    var items=list(),total=items.reduce(function(sum,x){return sum+Number(x&&x.amount||0);},0);
    var count=byId('vfHf8Count'),totalEl=byId('vfHf8Total'),box=byId('vfHf8List'),thermal=byId('vfHf8Receipt'),actions=byId('vfHf8Actions');
    if(count)count.textContent=String(items.length);
    if(totalEl)totalEl.textContent='RD$ '+money(total);
    if(box){
      if(!items.length)box.innerHTML='<div class="vfHf8Empty">No hay jugadas para revisar.</div>';
      else box.innerHTML=items.map(function(play,index){return '<article class="vfHf8Row"><div class="vfHf8RowMain"><div class="vfHf8RowTop"><span class="vfHf8Num">'+esc(playNumber(play))+'</span><span class="vfHf8Type">'+esc(playType(play))+'</span></div><div class="vfHf8Meta">'+esc(lottery(play))+'</div><div class="vfHf8Amount">RD$ '+money(play&&play.amount)+'</div></div><div class="vfHf8RowActions"><button type="button" class="vfHf8Mini vfHf8Edit" aria-label="Editar jugada" onclick="vfHf8EditPlay('+index+')">✎ Editar</button><button type="button" class="vfHf8Mini vfHf8Delete" aria-label="Eliminar jugada" onclick="vfHf8DeletePlay('+index+')">× Eliminar</button></div></article>';}).join('');
    }
    if(thermal)thermal.textContent=receipt(items);
    if(actions){
      var canEdit=true;try{if(typeof canEditCart==='function')canEdit=!!canEditCart();}catch(e){}
      var canSell=true;try{if(typeof canMod==='function')canSell=!!canMod('vender');}catch(e){}
      actions.innerHTML='<button type="button" class="vfHf8Back" onclick="closeCurrentTicketPreview()">Cerrar</button>'
        +(canEdit&&items.length?'<button type="button" class="vfHf8Lottery" onclick="vfHf8ChangeLottery()">Lotería</button>':'<button type="button" class="vfHf8Lottery" disabled> Lotería </button>')
        +(canSell&&items.length?'<button type="button" class="vfHf8Print" onclick="vfHf8PrintTicket()">Imprimir</button>':'<button type="button" class="vfHf8Print" disabled>Imprimir</button>')
        +(window.copiedTicketEditMode?'<button type="button" class="vfHf8CancelCopy" onclick="vfHf8CancelCopy()">Cancelar copia completa</button>':'');
    }
    if(scrollBox){requestAnimationFrame(function(){try{scrollBox.scrollTop=Math.min(savedScroll,Math.max(0,scrollBox.scrollHeight-scrollBox.clientHeight));}catch(e){}});}
  }
  function hide(){var p=byId('ticketPreviewPanel');if(p){p.classList.remove('show','vfHf8Open','copy-edit-mode','ticket-edit-mode');}window.__vfHf8EditableOpen=false;document.body.classList.remove('vfHf8EditableOpen');}
  window.hideTicketPreviewPanel=hide;
  window.closeCurrentTicketPreview=function(){hide();};
  window.renderCurrentTicketModal=function(){render();};
  window.openCurrentTicketPreview=function(manual){
    if(manual!==true){hide();return false;}
    var p=ensure();if(!p)return false;
    fitPanel();render();var sb=byId('vfHf9ScrollBody');if(sb)sb.scrollTop=0;p.classList.remove('show');p.classList.add('vfHf8Open');window.__vfHf8EditableOpen=true;document.body.classList.add('vfHf8EditableOpen');return true;
  };
  window.vfHf8EditPlay=function(index){var i=Number(index);hide();try{if(typeof openEditPlayModal==='function')openEditPlayModal(i);}catch(e){}};
  window.vfHf8DeletePlay=function(index){try{if(typeof deleteCurrentPlay==='function')deleteCurrentPlay(Number(index));else{var items=list();items.splice(Number(index),1);if(typeof draw==='function')draw();}}catch(e){}render();};
  window.vfHf8ChangeLottery=function(){try{if(typeof openBulkLotteryModal==='function')openBulkLotteryModal();}catch(e){}};
  window.vfHf8PrintTicket=function(){var fromCopy=!!window.copiedTicketEditMode;hide();try{if(typeof window.openSavePrintPreview==='function')return window.openSavePrintPreview(fromCopy,true);}catch(e){}};
  window.vfHf8CancelCopy=function(){hide();try{if(typeof cancelCopyEdit==='function')cancelCopyEdit(true);}catch(e){}};
  function init(){
    var p=ensure();if(p)p.classList.remove('show','vfHf8Open');
    var eye=document.querySelector('.eyeBtn');
    if(eye){eye.setAttribute('title','Editar ticket');eye.setAttribute('aria-label','Editar ticket');eye.onclick=function(event){try{if(event)event.preventDefault();}catch(e){}return window.openCurrentTicketPreview(true);};}
  }
  function refit(){if(window.__vfHf8EditableOpen)fitPanel();}
  window.addEventListener('resize',refit);
  if(window.visualViewport&&window.visualViewport.addEventListener)window.visualViewport.addEventListener('resize',refit);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
</script>`;


const POS_EDIT_PLAY_SCROLL_RUNTIME_HF10 = String.raw`<style id="vf232-edit-play-scroll-hf10-css">
body.edit-play-open{overflow:hidden!important;overscroll-behavior:none!important}
#editPlayModal{
 display:none!important;position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;z-index:370!important;
 padding:5px 7px 7px!important;
 background:rgba(2,6,23,.76)!important;box-sizing:border-box!important;
 align-items:flex-start!important;justify-content:center!important;
 overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;touch-action:pan-y!important
}
#editPlayModal.show{display:flex!important}
#editPlayModal .editPlayModal{
 width:96%!important;max-width:390px!important;
 height:94vh!important;max-height:calc(100vh - 12px)!important;
 margin:auto!important;padding:0!important;overflow:hidden!important;
 display:flex!important;flex-direction:column!important;
 gap:0!important;border-radius:19px!important;border:1px solid rgba(148,163,184,.32)!important;
 background:#0b1628!important;box-shadow:0 22px 72px rgba(0,0,0,.58)!important;
 touch-action:pan-y!important
}
#editPlayModal .vfHf10EditHead{
 display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;
 padding:12px 13px!important;border-bottom:1px solid #29405d!important;
 background:linear-gradient(135deg,#0f172a,#1e293b)!important;flex-shrink:0!important
}
#editPlayModal .vfHf10EditHead h3{margin:0!important;color:#fff!important;font-size:17px!important}
#editPlayModal .vfHf10EditClose{
 width:38px!important;height:38px!important;min-width:38px!important;padding:0!important;margin:0!important;
 border:0!important;border-radius:12px!important;background:#334155!important;color:#fff!important;
 font-size:21px!important;font-weight:900!important;touch-action:manipulation!important
}
#editPlayModal .vfHf10EditBody{
 flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;
 -webkit-overflow-scrolling:touch!important;overscroll-behavior:contain!important;
 touch-action:pan-y!important;padding:10px 13px 18px!important;scrollbar-width:thin!important
}
#editPlayModal .vfHf10EditBody label.small{display:block!important;margin:9px 0 4px!important}
#editPlayModal .vfHf10EditBody .small{line-height:1.35!important}
#editPlayModal .vfHf10EditBody .inp,
#editPlayModal .vfHf10EditBody select{
 width:100%!important;min-height:44px!important;margin:0 0 5px!important;padding:10px 11px!important;
 box-sizing:border-box!important;font-size:16px!important;touch-action:manipulation!important
}
#editPlayModal .vfHf10EditFoot{
 display:flex!important;gap:8px!important;
 padding:9px 12px 10px!important;
 border-top:1px solid #29405d!important;background:#0b1628!important;flex-shrink:0!important
}
#editPlayModal .vfHf10EditFoot .btn{
 flex:1 1 0!important;min-width:0!important;min-height:43px!important;margin:0!important;padding:9px 8px!important;font-size:13px!important;
 border-radius:12px!important;touch-action:manipulation!important
}
@media(max-height:600px){
 #editPlayModal{padding:4px!important}
 #editPlayModal .editPlayModal{height:calc(100vh - 8px)!important;max-height:calc(100vh - 8px)!important;border-radius:14px!important}
 #editPlayModal .vfHf10EditHead{padding:8px 11px!important}
 #editPlayModal .vfHf10EditBody{padding:7px 11px 14px!important}
 #editPlayModal .vfHf10EditFoot{padding:7px 10px!important}
}
</style>
<script id="vf232-edit-play-scroll-hf10">
(function(){
  'use strict';
  if(window.__vf232EditPlayScrollHf10)return;
  window.__vf232EditPlayScrollHf10=true;

  function viewportHeight(){var v=window.visualViewport;var h=Number(v&&v.height||window.innerHeight||document.documentElement.clientHeight||640);return Math.max(340,Math.round(h));}
  function fitEditor(){var shade=document.getElementById('editPlayModal'),card=shade&&shade.querySelector('.editPlayModal');if(!card)return;var h=Math.max(320,viewportHeight()-12);card.style.setProperty('height',h+'px','important');card.style.setProperty('max-height',h+'px','important');}
  function directChildByClass(parent,className){if(!parent)return null;var children=parent.children||[];for(var i=0;i<children.length;i++){if(children[i].classList&&children[i].classList.contains(className))return children[i];}return null;}
  function restructure(){
    var shade=document.getElementById('editPlayModal');
    var card=shade&&shade.querySelector('.editPlayModal');
    if(!shade||!card)return false;
    if(card.querySelector('.vfHf10EditBody'))return true;

    var title=card.querySelector('h3');
    var row=directChildByClass(card,'row');
    if(!title||!row)return false;

    var head=document.createElement('div');
    head.className='vfHf10EditHead';
    var close=document.createElement('button');
    close.type='button';
    close.className='vfHf10EditClose';
    close.setAttribute('aria-label','Cerrar edición');
    close.textContent='×';
    close.onclick=function(event){
      try{event.preventDefault();event.stopPropagation();}catch(e){}
      if(typeof window.closeEditPlayModal==='function')window.closeEditPlayModal();
    };
    card.insertBefore(head,card.firstChild);
    head.appendChild(title);
    head.appendChild(close);

    var body=document.createElement('div');
    body.className='vfHf10EditBody';
    body.id='vfHf10EditScrollBody';
    card.insertBefore(body,row);

    var node=head.nextSibling;
    while(node&&node!==body){
      var next=node.nextSibling;
      body.appendChild(node);
      node=next;
    }

    row.classList.add('vfHf10EditFoot');
    fitEditor();

    body.addEventListener('touchstart',function(event){event.stopPropagation();},{passive:true});
    body.addEventListener('touchmove',function(event){event.stopPropagation();},{passive:true});
    body.addEventListener('wheel',function(event){event.stopPropagation();},{passive:true});

    return true;
  }

  function resetScroll(){
    var body=document.getElementById('vfHf10EditScrollBody');
    if(body)body.scrollTop=0;
  }

  function install(){
    if(!restructure())return;
    var original=window.openEditPlayModal;
    if(typeof original==='function'&&!original.__vf232Wrapped){
      var wrapped=function(){
        var value=original.apply(this,arguments);
        fitEditor();
        requestAnimationFrame(function(){fitEditor();resetScroll();});
        setTimeout(resetScroll,80);
        return value;
      };
      wrapped.__vf232Wrapped=true;
      window.openEditPlayModal=wrapped;
    }
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',install,{once:true});
  }else{
    install();
  }
  function refit(){var shade=document.getElementById('editPlayModal');if(shade&&shade.classList.contains('show'))fitEditor();}
  window.addEventListener('resize',refit);
  if(window.visualViewport&&window.visualViewport.addEventListener)window.visualViewport.addEventListener('resize',refit);
  setTimeout(install,400);
})();
</script>`;


const POS_NATIVE_TICKET_SCROLL_RUNTIME_HF12 = String.raw`<style id="vf234-native-ticket-scroll-hf12-css">
/*
 * HF12: desplazamiento estable para WebView antiguo de SUNMI.
 * No usa dvh, min(), backdrop-filter, sticky ni reglas que dependan
 * de motores Chromium modernos. Cada diálogo conserva un único
 * contenedor desplazable y los botones permanecen fijos.
 */
body.vfHf8EditableOpen,
body.edit-play-open{overflow:hidden!important}

#ticketPreviewPanel.vfHf8Open,
#savePrintPreviewPanel.vfHf6PrintOpen,
#editPlayModal.show{
 display:block!important;
 position:fixed!important;
 top:0!important;right:0!important;bottom:0!important;left:0!important;
 width:100%!important;height:100%!important;
 margin:0!important;padding:0!important;
 overflow:hidden!important;
 box-sizing:border-box!important;
 -webkit-overflow-scrolling:auto!important
}

#ticketPreviewPanel.vfHf8Open .vfHf8Card,
#savePrintPreviewPanel.vfHf6PrintOpen .vfHf6PrintModal,
#editPlayModal.show .editPlayModal{
 position:absolute!important;
 top:6px!important;right:7px!important;bottom:auto!important;left:7px!important;
 width:auto!important;
 height:auto!important;
 max-width:400px!important;max-height:none!important;
 margin:0 auto!important;
 display:flex!important;flex-direction:column!important;
 overflow:hidden!important;
 box-sizing:border-box!important;
 -webkit-transform:none!important;transform:none!important
}

#ticketPreviewPanel .vfHf8Body,
#savePrintPreviewPanel .vfHf6PrintBody,
#editPlayModal .vfHf10EditBody{
 position:relative!important;
 flex:1 1 auto!important;
 min-height:1px!important;
 height:auto!important;
 max-height:none!important;
 overflow-y:scroll!important;
 overflow-x:hidden!important;
 -webkit-overflow-scrolling:auto!important;
 scroll-behavior:auto!important;
 touch-action:auto!important;
 box-sizing:border-box!important
}

#ticketPreviewPanel .vfHf8Stats{
 position:relative!important;top:auto!important;z-index:1!important
}
#ticketPreviewPanel .vfHf8List,
#ticketPreviewPanel .vfHf8Row,
#ticketPreviewPanel .vfHf8RowMain,
#ticketPreviewPanel .vfHf8Receipt,
#ticketPreviewPanel .vfHf8Card{
 touch-action:auto!important
}
#ticketPreviewPanel .vfHf8Receipt{
 max-height:none!important;
 overflow:visible!important
}

#savePrintPreviewPanel .vfHf6PrintBody{
 display:block!important;
 padding-bottom:12px!important
}
#savePrintPreviewPanel .vfHf6Receipt{
 display:block!important;
 min-height:0!important;
 overflow:visible!important
}
#savePrintPreviewPanel #savePrintThermal.vfHf6Thermal{
 display:block!important;
 width:100%!important;
 min-height:120px!important;
 height:auto!important;
 max-height:none!important;
 overflow:visible!important;
 box-sizing:border-box!important;
 font-size:9px!important;
 line-height:1.2!important
}
#savePrintPreviewPanel #savePrintQrWrap{
 display:block!important;
 width:100%!important;
 min-width:0!important;
 max-width:none!important;
 min-height:78px!important;
 height:auto!important;
 margin-top:7px!important;
 overflow:visible!important;
 box-sizing:border-box!important
}
#savePrintPreviewPanel .thermalTicketQrImg,
#savePrintPreviewPanel .thermalTicketQrPlaceholderImg{
 width:58px!important;height:58px!important;
 max-width:58px!important;max-height:58px!important
}

#ticketPreviewPanel .vfHf8Head,
#ticketPreviewPanel .vfHf8Actions,
#savePrintPreviewPanel .vfHf6PrintHead,
#savePrintPreviewPanel .vfHf6PrintActions,
#editPlayModal .vfHf10EditHead,
#editPlayModal .vfHf10EditFoot{
 flex:0 0 auto!important
}

#ticketPreviewPanel button,
#savePrintPreviewPanel button,
#editPlayModal button{
 touch-action:auto!important
}
</style>
<script id="vf234-native-ticket-scroll-hf12">
(function(){
 'use strict';
 if(window.__vf234NativeTicketScrollHf12)return;
 window.__vf234NativeTicketScrollHf12=true;

 var clickBlockUntil=0;

 function byId(id){return document.getElementById(id);}
 function viewportHeight(){
   var h=Number(document.documentElement&&document.documentElement.clientHeight||0);
   if(!h)h=Number(window.innerHeight||0);
   if(!h)h=640;
   return Math.max(340,Math.round(h));
 }
 function setHeight(card){
   if(!card)return;
   var h=Math.max(328,viewportHeight()-12);
   var value=h+'px';
   if(card.style.getPropertyValue('height')!==value)card.style.setProperty('height',value,'important');
   if(card.style.getPropertyValue('max-height')!==value)card.style.setProperty('max-height',value,'important');
 }
 function isOpen(node,className){
   return !!(node&&node.classList&&node.classList.contains(className));
 }
 function fitAll(){
   var ticket=byId('ticketPreviewPanel');
   var print=byId('savePrintPreviewPanel');
   var edit=byId('editPlayModal');
   if(isOpen(ticket,'vfHf8Open'))setHeight(ticket.querySelector('.vfHf8Card'));
   if(isOpen(print,'vfHf6PrintOpen'))setHeight(print.querySelector('.vfHf6PrintModal'));
   if(isOpen(edit,'show'))setHeight(edit.querySelector('.editPlayModal'));
 }
 function canScroll(node){
   return !!(node&&Number(node.scrollHeight||0)>Number(node.clientHeight||0)+1);
 }
 function bindScroller(node){
   if(!node||node.__vf234ScrollBound)return;
   node.__vf234ScrollBound=true;
   var active=false,startY=0,startTop=0,moved=false,lastMove=0;

   node.addEventListener('touchstart',function(event){
     var touches=event.touches;
     if(!touches||!touches.length)return;
     active=true;moved=false;
     startY=Number(touches[0].clientY||0);
     startTop=Number(node.scrollTop||0);
   },false);

   node.addEventListener('touchmove',function(event){
     if(!active||!event.touches||!event.touches.length||!canScroll(node))return;
     var currentY=Number(event.touches[0].clientY||0);
     var delta=startY-currentY;
     if(Math.abs(delta)<3)return;
     var max=Math.max(0,Number(node.scrollHeight||0)-Number(node.clientHeight||0));
     var next=Math.max(0,Math.min(max,startTop+delta));
     node.scrollTop=next;
     moved=true;lastMove=Date.now();
     clickBlockUntil=lastMove+360;
     try{if(event.cancelable)event.preventDefault();}catch(e){}
     try{event.stopPropagation();}catch(e){}
   },false);

   function end(){
     active=false;
     if(moved)clickBlockUntil=Math.max(clickBlockUntil,Date.now()+280);
     setTimeout(function(){moved=false;},320);
   }
   node.addEventListener('touchend',end,false);
   node.addEventListener('touchcancel',end,false);
   node.addEventListener('wheel',function(event){
     if(!canScroll(node))return;
     var delta=Number(event.deltaY||0);
     if(!delta)return;
     var max=Math.max(0,Number(node.scrollHeight||0)-Number(node.clientHeight||0));
     node.scrollTop=Math.max(0,Math.min(max,Number(node.scrollTop||0)+delta));
     try{event.preventDefault();event.stopPropagation();}catch(e){}
   },false);
 }
 function bindAll(){
   bindScroller(byId('vfHf9ScrollBody'));
   bindScroller(byId('vfHf10EditScrollBody'));
   var print=byId('savePrintPreviewPanel');
   bindScroller(print&&print.querySelector('.vfHf6PrintBody'));
 }
 function refresh(){
   fitAll();
   bindAll();
 }
 function later(){
   refresh();
   setTimeout(refresh,30);
   setTimeout(refresh,120);
   setTimeout(refresh,350);
 }
 function wrapSimple(name){
   var original=window[name];
   if(typeof original!=='function'||original.__vf234Wrapped)return;
   var wrapped=function(){
     var value=original.apply(this,arguments);
     later();
     return value;
   };
   wrapped.__vf234Wrapped=true;
   window[name]=wrapped;
 }
 function wrapEditableOpen(){
   var original=window.openCurrentTicketPreview;
   if(typeof original!=='function'||original.__vf234Wrapped)return;
   var wrapped=function(manual){
     var panel=byId('ticketPreviewPanel');
     var alreadyOpen=window.__vfHf8EditableOpen===true||isOpen(panel,'vfHf8Open');
     if(manual!==true&&alreadyOpen){
       try{if(typeof window.renderCurrentTicketModal==='function')window.renderCurrentTicketModal();}catch(e){}
       later();
       return true;
     }
     var value=original.apply(this,arguments);
     later();
     return value;
   };
   wrapped.__vf234Wrapped=true;
   window.openCurrentTicketPreview=wrapped;
 }
 function installWrappers(){
   wrapEditableOpen();
   wrapSimple('renderCurrentTicketModal');
   wrapSimple('openSavePrintPreview');
   wrapSimple('renderSavePrintPreview');
   wrapSimple('openEditPlayModal');
 }
 document.addEventListener('click',function(event){
   if(Date.now()>=clickBlockUntil)return;
   var target=event.target;
   if(!target||!target.closest)return;
   if(target.closest('#vfHf9ScrollBody,#vfHf10EditScrollBody,#savePrintPreviewPanel .vfHf6PrintBody')){
     try{event.preventDefault();event.stopPropagation();if(event.stopImmediatePropagation)event.stopImmediatePropagation();}catch(e){}
   }
 },true);

 function ready(){
   document.documentElement.classList.add('vf234-native-ticket-scroll');
   installWrappers();
   refresh();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,false);else ready();
 window.addEventListener('resize',later,false);
 if(window.visualViewport&&window.visualViewport.addEventListener)window.visualViewport.addEventListener('resize',later,false);

 var observer=null;
 try{
   observer=new MutationObserver(function(){later();});
   observer.observe(document.documentElement,{childList:true,subtree:true});
 }catch(e){}
 setInterval(function(){installWrappers();refresh();},1200);

 window.LizLotteryNativeTicketScrollHF12={refresh:later,fit:fitAll};
})();
</script>`;


const POS_INVISIBLE_OFFLINE_RUNTIME_HF10 = String.raw`<style id="vf233-invisible-offline-hf10-css">
#vf204-network-guard{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}
html[data-vf233-offline="1"] #apkLoadScreen,
html[data-vf233-offline="1"] #timeSyncBlocker,
html[data-vf233-offline="1"] [data-network-overlay],
html[data-vf233-offline="1"] .network-overlay,
html[data-vf233-offline="1"] .offline-overlay{
 display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important
}
#vf233OfflineActionToast{
 display:none;position:fixed;z-index:2147483647;left:50%;bottom:max(14px,env(safe-area-inset-bottom,0px));
 transform:translateX(-50%);width:max-content;max-width:min(88vw,360px);
 padding:9px 12px;border-radius:12px;background:#111827;color:#fff;
 border:1px solid #475569;box-shadow:0 12px 35px rgba(0,0,0,.42);
 font-size:12px;font-weight:800;line-height:1.3;text-align:center;pointer-events:none
}
#vf233OfflineActionToast.show{display:block}
</style>
<script id="vf233-invisible-offline-hf10">
(function(){
  'use strict';
  if(window.__vf233InvisibleOfflineHf10)return;
  window.__vf233InvisibleOfflineHf10=true;
  window.__vf233PosRelease='HF10';

  var root=document.documentElement;
  var blocked=false;
  var reason='';
  var probeTimer=0;
  var probeBusy=false;
  var probeFailures=0;
  var toastTimer=0;
  var originalFetch=typeof window.fetch==='function'?window.fetch.bind(window):null;

  function text(value){return String(value==null?'':value).trim();}
  function networkText(value){
    return /failed to fetch|fetch failed|networkerror|network request failed|load failed|err_internet_disconnected|err_network_changed|sin conex|no hay conex|internet|servidor no disponible|sistema no iniciado|no se pudo iniciar|tiempo de espera agotado|vf_offline_internal_block/i.test(text(value));
  }
  function sessionText(value){return /sesión inválida|sesion invalida|sesión vencida|sesion vencida/i.test(text(value));}
  function safeControl(node){
    if(!node||!node.closest)return false;
    if(node.closest('#vf233OfflineActionToast'))return true;
    var label=text(node.textContent||node.value||(node.getAttribute&&node.getAttribute('aria-label'))).toLowerCase();
    return /^(cerrar|volver|atrás|atras|cancelar)$/.test(label);
  }
  function systemTarget(node){
    if(!node||!node.closest)return null;
    return node.closest('button,input,select,textarea,a[href],[role="button"],[onclick]');
  }
  function isSystemRequest(input){
    var value='';
    try{value=typeof input==='string'?input:(input&&input.url)||String(input||'');}catch(e){}
    if(!value)return false;
    return /\/api\/|\/ws(?:\?|$)|\/pos(?:\?|$)/i.test(value);
  }
  function toast(){
    var box=document.getElementById('vf233OfflineActionToast');
    if(!box){
      box=document.createElement('div');
      box.id='vf233OfflineActionToast';
      box.setAttribute('role','status');
      box.setAttribute('aria-live','polite');
      box.textContent='No hay conexión a internet. Funciones temporalmente bloqueadas.';
      (document.body||document.documentElement).appendChild(box);
    }
    box.classList.add('show');
    if(toastTimer)clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){box.classList.remove('show');},2200);
  }
  function hideNode(node){
    if(!node||node.id==='vf233OfflineActionToast')return;
    try{node.style.setProperty('display','none','important');node.setAttribute('aria-hidden','true');}catch(e){}
  }
  function hideOldNotices(){
    ['vf204-network-guard','apkLoadScreen','timeSyncBlocker'].forEach(function(id){
      var node=document.getElementById(id);
      if(blocked&&node)hideNode(node);
    });
    var selector='[role="alert"],[aria-live],.alert,.toast,.toastify,.notification,.notice,.snackbar,.message,.error-message,.swal2-container,.iziToast-wrapper';
    Array.prototype.slice.call(document.querySelectorAll(selector)).forEach(function(node){
      var value=text(node&&node.textContent);
      if(networkText(value)||(blocked&&sessionText(value)))hideNode(node);
    });
    if(blocked){
      try{document.body&&document.body.classList.remove('vf-auth-boot-pending','time-sync-locked');}catch(e){}
    }
  }
  function markControls(){
    Array.prototype.slice.call(document.querySelectorAll('button,input,select,textarea,a[href],[role="button"],[onclick]')).forEach(function(node){
      if(!safeControl(node))node.setAttribute('data-vf233-internal-blocked','1');
    });
  }
  function unmarkControls(){
    Array.prototype.slice.call(document.querySelectorAll('[data-vf233-internal-blocked]')).forEach(function(node){
      node.removeAttribute('data-vf233-internal-blocked');
    });
  }
  function block(nextReason){
    reason=text(nextReason)||'network';
    blocked=true;
    root.setAttribute('data-vf233-offline','1');
    markControls();
    hideOldNotices();
  }
  function unblock(){
    blocked=false;
    reason='';
    probeFailures=0;
    root.removeAttribute('data-vf233-offline');
    unmarkControls();
    hideOldNotices();
  }
  function hint(){
    hideOldNotices();
    scheduleProbe(500);
  }
  function sessionHold(){
    hideOldNotices();
    scheduleProbe(700);
  }
  function scheduleProbe(delay){
    if(probeTimer)clearTimeout(probeTimer);
    probeTimer=setTimeout(probe,Math.max(250,Number(delay||0)));
  }
  function probe(){
    probeTimer=0;
    if(probeBusy||!originalFetch)return;
    probeBusy=true;
    originalFetch('/api/health?_vf233='+Date.now(),{cache:'no-store',headers:{'Cache-Control':'no-cache'}})
      .then(function(response){
        if(response&&response.ok){unblock();return;}
        probeFailures++;
        if(probeFailures>=2)block('web-probe');
      })
      .catch(function(){
        probeFailures++;
        if(probeFailures>=2)block('web-probe');
      })
      .then(function(){
        probeBusy=false;
        if(blocked)scheduleProbe(5000);
      });
  }
  function suppressNotifier(name){
    var fn=window[name];
    if(typeof fn!=='function'||fn.__vf233Silent)return;
    var wrapped=function(){
      var value=Array.prototype.map.call(arguments,function(v){return v&&v.message?v.message:v;}).join(' ');
      if(networkText(value)||(blocked&&sessionText(value))){hint();return;}
      return fn.apply(this,arguments);
    };
    wrapped.__vf233Silent=true;
    window[name]=wrapped;
  }
  function patchNotifiers(){
    ['show','showToast','toast','notify','notification','showError','errorToast'].forEach(suppressNotifier);
  }
  function patchFetch(){
    if(!originalFetch||window.fetch.__vf233Patched)return;
    var wrapped=function(input,init){
      if(blocked&&isSystemRequest(input)){
        toast();
        return Promise.reject(new TypeError('VF_OFFLINE_INTERNAL_BLOCK'));
      }
      return originalFetch(input,init).catch(function(error){
        if(networkText(error&&error.message)){hint();}
        throw error;
      });
    };
    wrapped.__vf233Patched=true;
    window.fetch=wrapped;
  }
  function installLegacyBridge(){
    var guard=window.LizLotteryNetworkGuard||{};
    guard.freeze=function(){block('legacy-freeze');};
    guard.confirmedOffline=function(){block('legacy-confirmed');};
    guard.networkHint=hint;
    guard.networkLost=hint;
    guard.networkAvailable=function(){scheduleProbe(100);};
    guard.restore=unblock;
    guard.isFrozen=function(){return blocked;};
    window.LizLotteryNetworkGuard=guard;
  }
  function prevent(event){
    if(!blocked)return;
    var target=systemTarget(event.target);
    if(!target||safeControl(target))return;
    event.preventDefault();
    event.stopPropagation();
    if(event.stopImmediatePropagation)event.stopImmediatePropagation();
    toast();
  }

  window.LizLotteryInvisibleOfflineGuard={
    block:block,
    unblock:unblock,
    hint:hint,
    sessionHold:sessionHold,
    isBlocked:function(){return blocked;},
    reason:function(){return reason;},
    probe:function(){scheduleProbe(0);}
  };
  window.LizLotterySilentOfflineGuard=window.LizLotteryInvisibleOfflineGuard;

  ['pointerdown','mousedown','touchstart','click','dblclick','change'].forEach(function(name){
    document.addEventListener(name,prevent,true);
  });
  document.addEventListener('submit',prevent,true);
  document.addEventListener('keydown',function(event){
    if(!blocked)return;
    var target=systemTarget(event.target);
    if(!target||safeControl(target))return;
    event.preventDefault();
    event.stopPropagation();
    if(event.stopImmediatePropagation)event.stopImmediatePropagation();
    toast();
  },true);

  window.addEventListener('offline',function(){scheduleProbe(300);});
  window.addEventListener('online',function(){scheduleProbe(100);});
  window.addEventListener('error',function(event){
    var value=text(event&&event.message);
    if(!value||/^Script error\.?$/i.test(value)||networkText(value)){
      try{event.preventDefault();event.stopImmediatePropagation();}catch(e){}
      if(networkText(value))hint();
      return false;
    }
  },true);
  window.addEventListener('unhandledrejection',function(event){
    var value=event&&event.reason&&(event.reason.message||event.reason);
    if(networkText(value)||(blocked&&sessionText(value))){
      try{event.preventDefault();}catch(e){}
      hint();
    }
  },true);

  function ready(){
    hideOldNotices();
    patchNotifiers();
    patchFetch();
    installLegacyBridge();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
  setTimeout(ready,500);
  setTimeout(ready,1600);
})();
</script>`;



// LIZLOTTERY_H43_SP_GEO1_HF15_TICKET_WORKSPACE_SINGLE_SCROLL_NETWORK_STABLE
const POS_TICKET_WORKSPACE_RUNTIME_HF15 = String.raw`<style id="vf236-ticket-workspace-hf15-css">
/* HF15: ventanas nuevas con un solo contenedor desplazable. Compatible con Android 7.1. */
body.vfHf15ModalOpen{overflow:hidden!important}
#ticketPreviewPanel,#savePrintPreviewPanel,#editPlayModal{box-sizing:border-box!important}

#ticketPreviewPanel{
 display:none!important;position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;
 z-index:2147482500!important;margin:0!important;padding:0!important;overflow:hidden!important;
 background:#07111f!important
}
#ticketPreviewPanel.vfHf15Open{display:block!important}
#ticketPreviewPanel .vfHf15Card{
 position:absolute!important;top:5px!important;right:6px!important;bottom:5px!important;left:6px!important;
 max-width:420px!important;margin:0 auto!important;padding:0!important;overflow:hidden!important;
 border:1px solid #334155!important;border-radius:16px!important;background:#f8fafc!important;color:#0f172a!important;
 box-shadow:none!important
}
#ticketPreviewPanel .vfHf15Head{
 position:absolute!important;top:0!important;right:0!important;left:0!important;height:58px!important;
 display:flex!important;align-items:center!important;gap:8px!important;padding:7px 8px!important;box-sizing:border-box!important;
 background:#0f172a!important;color:#fff!important;border-bottom:1px solid #334155!important;z-index:3!important
}
#ticketPreviewPanel .vfHf15Title{min-width:0!important;flex:1 1 auto!important}
#ticketPreviewPanel .vfHf15Title strong{display:block!important;font-size:17px!important;line-height:1.15!important;color:#fff!important}
#ticketPreviewPanel .vfHf15Title small{display:block!important;margin-top:2px!important;font-size:10px!important;color:#cbd5e1!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
.vfHf15ScrollControls{display:flex!important;gap:4px!important;flex:0 0 auto!important}
.vfHf15ScrollBtn,.vfHf15Close{
 width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;margin:0!important;padding:0!important;
 border:1px solid #475569!important;border-radius:9px!important;background:#1e293b!important;color:#fff!important;
 font-size:17px!important;font-weight:900!important;line-height:32px!important;text-align:center!important
}
#ticketPreviewPanel .vfHf15Body{
 position:absolute!important;top:58px!important;right:0!important;bottom:112px!important;left:0!important;
 margin:0!important;padding:9px!important;overflow-y:scroll!important;overflow-x:hidden!important;
 -webkit-overflow-scrolling:touch!important;touch-action:pan-y!important;box-sizing:border-box!important;background:#f8fafc!important
}
#ticketPreviewPanel .vfHf15Stats{display:table!important;width:100%!important;border-spacing:6px 0!important;margin:0 0 8px!important}
#ticketPreviewPanel .vfHf15Stat{display:table-cell!important;width:50%!important;padding:8px!important;border:1px solid #dbe3ed!important;border-radius:10px!important;background:#fff!important}
#ticketPreviewPanel .vfHf15Stat small{display:block!important;font-size:9px!important;color:#64748b!important;text-transform:uppercase!important;font-weight:800!important}
#ticketPreviewPanel .vfHf15Stat strong{display:block!important;margin-top:2px!important;font-size:15px!important;color:#0f172a!important}
#ticketPreviewPanel .vfHf15Row{margin:0 0 8px!important;padding:9px!important;border:1px solid #dbe3ed!important;border-radius:11px!important;background:#fff!important}
#ticketPreviewPanel .vfHf15RowTop{display:flex!important;align-items:center!important;gap:6px!important}
#ticketPreviewPanel .vfHf15Num{font-size:18px!important;font-weight:900!important;color:#0f172a!important}
#ticketPreviewPanel .vfHf15Type{padding:3px 7px!important;border-radius:10px!important;background:#e0f2fe!important;color:#075985!important;font-size:9px!important;font-weight:900!important}
#ticketPreviewPanel .vfHf15Meta{margin-top:3px!important;font-size:11px!important;color:#64748b!important;white-space:normal!important;word-break:break-word!important}
#ticketPreviewPanel .vfHf15Amount{margin-top:3px!important;font-size:14px!important;font-weight:900!important;color:#0f766e!important}
#ticketPreviewPanel .vfHf15RowActions{display:flex!important;gap:7px!important;margin-top:7px!important}
#ticketPreviewPanel .vfHf15RowActions button{flex:1 1 50%!important;min-height:38px!important;border:0!important;border-radius:9px!important;font-size:12px!important;font-weight:900!important}
#ticketPreviewPanel .vfHf15Edit{background:#dbeafe!important;color:#1d4ed8!important}
#ticketPreviewPanel .vfHf15Delete{background:#ffe4e6!important;color:#be123c!important}
#ticketPreviewPanel .vfHf15ReceiptBox{margin-top:10px!important;border:1px solid #cbd5e1!important;border-radius:10px!important;overflow:hidden!important;background:#fff!important}
#ticketPreviewPanel .vfHf15ReceiptLabel{padding:7px 9px!important;border-bottom:1px solid #e2e8f0!important;background:#f1f5f9!important;color:#475569!important;font-size:10px!important;font-weight:900!important}
#ticketPreviewPanel .vfHf15Receipt{display:block!important;margin:0!important;padding:9px!important;min-height:80px!important;white-space:pre-wrap!important;word-break:break-word!important;background:#fff!important;color:#000!important;font:10px/1.28 monospace!important}
#ticketPreviewPanel .vfHf15Empty{padding:18px 10px!important;text-align:center!important;border:1px dashed #cbd5e1!important;border-radius:10px!important;background:#fff!important;color:#64748b!important}
#ticketPreviewPanel .vfHf15Foot{
 position:absolute!important;right:0!important;bottom:0!important;left:0!important;height:112px!important;
 display:grid!important;grid-template-columns:1fr 1fr!important;gap:7px!important;padding:8px!important;box-sizing:border-box!important;
 border-top:1px solid #dbe3ed!important;background:#fff!important;z-index:3!important
}
#ticketPreviewPanel .vfHf15Foot button{min-height:42px!important;margin:0!important;padding:7px!important;border:0!important;border-radius:10px!important;font-size:12px!important;font-weight:900!important}
#ticketPreviewPanel .vfHf15Back{background:#e2e8f0!important;color:#334155!important}
#ticketPreviewPanel .vfHf15Lottery{background:#dbeafe!important;color:#1d4ed8!important}
#ticketPreviewPanel .vfHf15View{background:#ede9fe!important;color:#6d28d9!important}
#ticketPreviewPanel .vfHf15Print{background:#0e7490!important;color:#fff!important}
#ticketPreviewPanel .vfHf15CancelCopy{grid-column:1 / span 2!important;background:#ffe4e6!important;color:#be123c!important}

/* Editor individual: cabecera y botones fijos, un único cuerpo desplazable. */
#editPlayModal{display:none!important;position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;z-index:2147482600!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#07111f!important}
#editPlayModal.show{display:block!important}
#editPlayModal .editPlayModal{position:absolute!important;top:5px!important;right:6px!important;bottom:5px!important;left:6px!important;max-width:420px!important;height:auto!important;max-height:none!important;margin:0 auto!important;padding:0!important;overflow:hidden!important;border:1px solid #334155!important;border-radius:16px!important;background:#0b1628!important;box-shadow:none!important}
#editPlayModal .vfHf15EditHead{position:absolute!important;top:0!important;right:0!important;left:0!important;height:56px!important;display:flex!important;align-items:center!important;gap:7px!important;padding:7px 8px!important;box-sizing:border-box!important;border-bottom:1px solid #29405d!important;background:#0f1d32!important;z-index:4!important}
#editPlayModal .vfHf15EditHead h3{flex:1 1 auto!important;min-width:0!important;margin:0!important;color:#fff!important;font-size:17px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
#editPlayModal .vfHf15EditBody{position:absolute!important;top:56px!important;right:0!important;bottom:65px!important;left:0!important;margin:0!important;padding:10px 12px 18px!important;overflow-y:scroll!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;touch-action:pan-y!important;box-sizing:border-box!important;background:#0b1628!important}
#editPlayModal .vfHf15EditBody input,#editPlayModal .vfHf15EditBody select{min-height:45px!important}
#editPlayModal .vfHf15EditFoot{position:absolute!important;right:0!important;bottom:0!important;left:0!important;height:65px!important;display:flex!important;gap:8px!important;align-items:center!important;padding:8px 10px!important;box-sizing:border-box!important;border-top:1px solid #29405d!important;background:#0b1628!important;z-index:4!important}
#editPlayModal .vfHf15EditFoot .btn{flex:1 1 50%!important;min-width:0!important;min-height:43px!important;margin:0!important;border-radius:10px!important;font-size:13px!important}

/* Imprimir: se conserva la lógica segura HF6, pero la ventana es completamente nueva. */
#savePrintPreviewPanel{display:none!important;position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;z-index:2147482700!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#07111f!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}
#savePrintPreviewPanel.vfHf6PrintOpen{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}
#savePrintPreviewPanel .vfHf6PrintModal{position:absolute!important;top:5px!important;right:6px!important;bottom:5px!important;left:6px!important;max-width:420px!important;width:auto!important;height:auto!important;max-height:none!important;margin:0 auto!important;padding:0!important;display:block!important;overflow:hidden!important;border:1px solid #334155!important;border-radius:16px!important;background:#f8fafc!important;box-shadow:none!important}
#savePrintPreviewPanel .vfHf6PrintHead{position:absolute!important;top:0!important;right:0!important;left:0!important;height:58px!important;display:flex!important;align-items:center!important;gap:7px!important;padding:7px 8px!important;box-sizing:border-box!important;border-bottom:1px solid #dbe3ed!important;background:#fff!important;z-index:4!important}
#savePrintPreviewPanel .vfHf6PrintTitle{flex:1 1 auto!important;min-width:0!important}
#savePrintPreviewPanel .vfHf6PrintBody{position:absolute!important;top:58px!important;right:0!important;bottom:66px!important;left:0!important;display:block!important;margin:0!important;padding:9px!important;overflow-y:scroll!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;touch-action:pan-y!important;box-sizing:border-box!important;background:#f8fafc!important}
#savePrintPreviewPanel .vfHf6PrintSummary{display:table!important;width:100%!important;border-spacing:6px 0!important;margin:0 0 8px!important}
#savePrintPreviewPanel .vfHf6PrintSummaryCard{display:table-cell!important;width:50%!important}
#savePrintPreviewPanel .vfHf6Receipt{display:block!important;margin:0!important;padding:7px!important;overflow:visible!important;background:#fff!important}
#savePrintPreviewPanel #savePrintThermal.vfHf6Thermal{display:block!important;width:100%!important;min-height:100px!important;height:auto!important;max-height:none!important;margin:0!important;padding:9px!important;overflow:visible!important;box-sizing:border-box!important;white-space:pre-wrap!important;word-break:break-word!important;background:#fff!important;color:#000!important;font:9px/1.2 monospace!important}
#savePrintPreviewPanel #savePrintQrWrap{display:block!important;width:100%!important;min-width:0!important;max-width:none!important;min-height:78px!important;height:auto!important;margin:7px 0 0!important;padding:7px!important;overflow:visible!important;box-sizing:border-box!important;background:#fff!important}
#savePrintPreviewPanel .vfHf6PrintActions{position:absolute!important;right:0!important;bottom:0!important;left:0!important;height:66px!important;display:grid!important;grid-template-columns:110px 1fr!important;gap:8px!important;margin:0!important;padding:9px!important;box-sizing:border-box!important;border-top:1px solid #dbe3ed!important;background:#fff!important;z-index:4!important}
#savePrintPreviewPanel .vfHf6PrintActions .btn{min-height:44px!important;margin:0!important}

@media(max-height:560px){
 #ticketPreviewPanel .vfHf15Body{bottom:103px!important}
 #ticketPreviewPanel .vfHf15Foot{height:103px!important;padding:6px!important}
 #ticketPreviewPanel .vfHf15Foot button{min-height:38px!important}
 #editPlayModal .vfHf15EditBody{bottom:58px!important;padding-top:8px!important}
 #editPlayModal .vfHf15EditFoot{height:58px!important;padding:6px 8px!important}
 #savePrintPreviewPanel .vfHf6PrintBody{bottom:60px!important;padding:7px!important}
 #savePrintPreviewPanel .vfHf6PrintActions{height:60px!important;padding:7px!important}
}
</style>
<script id="vf236-ticket-workspace-hf15">
(function(){
 'use strict';
 if(window.__vf236TicketWorkspaceHf15)return;
 window.__vf236TicketWorkspaceHf15=true;
 window.__vfHf15TicketOpen=false;

 function byId(id){return document.getElementById(id);}
 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
 function money(v){var n=Number(v||0);return (isFinite(n)?n:0).toFixed(2);}
 function items(){try{if(typeof editPlaysList==='function')return editPlaysList()||[];}catch(e){}try{return Array.isArray(window.plays)?window.plays:[];}catch(e){return [];}}
 function playType(p){var t=String(p&&p.type||'directo').toLowerCase();try{if(typeof typeName==='function')return String(typeName(t));}catch(e){}return t;}
 function playNumber(p){try{if(typeof ticketPlayNumFmt==='function')return String(ticketPlayNumFmt(p));}catch(e){}return String(p&&p.number||'');}
 function lottery(p){try{if(typeof playLotteryLabel==='function')return String(playLotteryLabel(p));}catch(e){}return String(p&&p.lottery||'Lotería');}
 function receipt(list){try{if(typeof screenTicketPreview==='function')return String(screenTicketPreview(list)||'');}catch(e){}return list.map(function(p,i){return (i+1)+'. '+playType(p)+' '+playNumber(p)+' RD$ '+money(p&&p.amount);}).join('\n');}
 function bodyLock(on){if(document.body)document.body.classList[on?'add':'remove']('vfHf15ModalOpen');}
 function scrollBox(id,amount){var box=byId(id);if(!box)return;var next=Number(box.scrollTop||0)+Number(amount||0);var max=Math.max(0,Number(box.scrollHeight||0)-Number(box.clientHeight||0));box.scrollTop=Math.max(0,Math.min(max,next));}
 window.vfHf15Scroll=function(id,direction){scrollBox(id,Number(direction||1)*180);};
 window.vfHf15GoReceipt=function(){var box=byId('vfHf15TicketBody'),target=byId('vfHf15ReceiptBox');if(box&&target)box.scrollTop=Math.max(0,target.offsetTop-8);};

 function ensureTicketPanel(){
  var panel=byId('ticketPreviewPanel');if(!panel)return null;
  if(!panel.querySelector('.vfHf15Card')){
   panel.innerHTML=''
    +'<section class="vfHf15Card" role="dialog" aria-modal="true" aria-labelledby="vfHf15TicketTitle">'
    +'<header class="vfHf15Head"><div class="vfHf15Title"><strong id="vfHf15TicketTitle">Editar ticket</strong><small>Deslice la lista o use las flechas.</small></div><div class="vfHf15ScrollControls"><button type="button" class="vfHf15ScrollBtn" onclick="vfHf15Scroll(\'vfHf15TicketBody\',-1)">▲</button><button type="button" class="vfHf15ScrollBtn" onclick="vfHf15Scroll(\'vfHf15TicketBody\',1)">▼</button></div><button type="button" class="vfHf15Close" onclick="closeCurrentTicketPreview()">×</button></header>'
    +'<main id="vfHf15TicketBody" class="vfHf15Body"><div class="vfHf15Stats"><div class="vfHf15Stat"><small>Jugadas</small><strong id="vfHf15Count">0</strong></div><div class="vfHf15Stat"><small>Total</small><strong id="vfHf15Total">RD$ 0.00</strong></div></div><div id="vfHf15List"></div><div id="vfHf15ReceiptBox" class="vfHf15ReceiptBox"><div class="vfHf15ReceiptLabel">Vista previa completa</div><pre id="vfHf15Receipt" class="vfHf15Receipt"></pre></div></main>'
    +'<footer id="vfHf15Foot" class="vfHf15Foot"></footer></section>';
  }
  return panel;
 }
 function renderTicket(){
  var panel=ensureTicketPanel();if(!panel)return;
  var box=byId('vfHf15TicketBody'),saved=box?Number(box.scrollTop||0):0,list=items(),total=0,i;
  for(i=0;i<list.length;i++)total+=Number(list[i]&&list[i].amount||0);
  var count=byId('vfHf15Count'),totalEl=byId('vfHf15Total'),rows=byId('vfHf15List'),preview=byId('vfHf15Receipt'),foot=byId('vfHf15Foot');
  if(count)count.textContent=String(list.length);if(totalEl)totalEl.textContent='RD$ '+money(total);
  if(rows){
   if(!list.length)rows.innerHTML='<div class="vfHf15Empty">No hay jugadas para revisar.</div>';
   else rows.innerHTML=list.map(function(p,index){return '<article class="vfHf15Row"><div class="vfHf15RowTop"><span class="vfHf15Num">'+esc(playNumber(p))+'</span><span class="vfHf15Type">'+esc(playType(p))+'</span></div><div class="vfHf15Meta">'+esc(lottery(p))+'</div><div class="vfHf15Amount">RD$ '+money(p&&p.amount)+'</div><div class="vfHf15RowActions"><button type="button" class="vfHf15Edit" onclick="vfHf15EditPlay('+index+')">Editar</button><button type="button" class="vfHf15Delete" onclick="vfHf15DeletePlay('+index+')">Eliminar</button></div></article>';}).join('');
  }
  if(preview)preview.textContent=receipt(list);
  if(foot){
   var canEdit=true,canSell=true;try{if(typeof canEditCart==='function')canEdit=!!canEditCart();}catch(e){}try{if(typeof canMod==='function')canSell=!!canMod('vender');}catch(e){}
   foot.innerHTML='<button type="button" class="vfHf15Back" onclick="closeCurrentTicketPreview()">Cerrar</button>'
    +(canEdit&&list.length?'<button type="button" class="vfHf15Lottery" onclick="vfHf15ChangeLottery()">Lotería</button>':'<button type="button" class="vfHf15Lottery" disabled>Lotería</button>')
    +'<button type="button" class="vfHf15View" onclick="vfHf15GoReceipt()">Vista previa</button>'
    +(canSell&&list.length?'<button type="button" class="vfHf15Print" onclick="vfHf15PrintTicket()">Imprimir</button>':'<button type="button" class="vfHf15Print" disabled>Imprimir</button>')
    +(window.copiedTicketEditMode?'<button type="button" class="vfHf15CancelCopy" onclick="vfHf15CancelCopy()">Cancelar copia completa</button>':'');
  }
  if(box)setTimeout(function(){var max=Math.max(0,box.scrollHeight-box.clientHeight);box.scrollTop=Math.min(saved,max);},0);
 }
 function hideTicket(){var panel=byId('ticketPreviewPanel');if(panel)panel.classList.remove('show','vfHf8Open','vfHf15Open','copy-edit-mode','ticket-edit-mode');window.__vfHf15TicketOpen=false;window.__vfHf8EditableOpen=false;bodyLock(false);}
 window.hideTicketPreviewPanel=hideTicket;
 window.closeCurrentTicketPreview=hideTicket;
 window.renderCurrentTicketModal=renderTicket;
 window.openCurrentTicketPreview=function(manual){if(manual!==true){hideTicket();return false;}var panel=ensureTicketPanel();if(!panel)return false;renderTicket();var body=byId('vfHf15TicketBody');if(body)body.scrollTop=0;panel.classList.remove('show','vfHf8Open');panel.classList.add('vfHf15Open');window.__vfHf15TicketOpen=true;window.__vfHf8EditableOpen=true;bodyLock(true);return true;};
 window.vfHf15EditPlay=function(index){hideTicket();try{if(typeof openEditPlayModal==='function')openEditPlayModal(Number(index));}catch(e){}};
 window.vfHf15DeletePlay=function(index){try{if(typeof deleteCurrentPlay==='function')deleteCurrentPlay(Number(index));else{var list=items();list.splice(Number(index),1);if(typeof draw==='function')draw();}}catch(e){}renderTicket();};
 window.vfHf15ChangeLottery=function(){try{if(typeof openBulkLotteryModal==='function')openBulkLotteryModal();}catch(e){}};
 window.vfHf15PrintTicket=function(){var copy=!!window.copiedTicketEditMode;hideTicket();try{if(typeof window.openSavePrintPreview==='function')return window.openSavePrintPreview(copy,true);}catch(e){}};
 window.vfHf15CancelCopy=function(){hideTicket();try{if(typeof cancelCopyEdit==='function')cancelCopyEdit(true);}catch(e){}};

 function directRow(card){var children=card&&card.children||[];for(var i=children.length-1;i>=0;i--){if(children[i].classList&&children[i].classList.contains('row'))return children[i];}return null;}
 function prepareEditor(){
  var shade=byId('editPlayModal'),card=shade&&shade.querySelector('.editPlayModal');if(!shade||!card)return false;
  if(card.querySelector('.vfHf15EditBody'))return true;
  var title=card.querySelector('h3'),row=directRow(card);if(!title||!row)return false;
  var head=document.createElement('header');head.className='vfHf15EditHead';
  var controls=document.createElement('div');controls.className='vfHf15ScrollControls';controls.innerHTML='<button type="button" class="vfHf15ScrollBtn" onclick="vfHf15Scroll(\'vfHf15EditBody\',-1)">▲</button><button type="button" class="vfHf15ScrollBtn" onclick="vfHf15Scroll(\'vfHf15EditBody\',1)">▼</button><button type="button" class="vfHf15Close" onclick="closeEditPlayModal()">×</button>';
  card.insertBefore(head,card.firstChild);head.appendChild(title);head.appendChild(controls);
  var body=document.createElement('main');body.id='vfHf15EditBody';body.className='vfHf15EditBody';card.insertBefore(body,row);
  var move=[];for(var i=0;i<card.children.length;i++){var node=card.children[i];if(node!==head&&node!==body&&node!==row)move.push(node);}for(var j=0;j<move.length;j++)body.appendChild(move[j]);
  row.classList.add('vfHf15EditFoot');return true;
 }
 function preparePrint(){
  try{if(window.LizLotteryPrintHF6&&typeof window.LizLotteryPrintHF6.install==='function')window.LizLotteryPrintHF6.install();}catch(e){}
  var panel=byId('savePrintPreviewPanel'),head=panel&&panel.querySelector('.vfHf6PrintHead'),body=panel&&panel.querySelector('.vfHf6PrintBody');if(!panel||!head||!body)return false;
  body.id='vfHf15PrintBody';
  if(!head.querySelector('.vfHf15ScrollControls')){
   var controls=document.createElement('div');controls.className='vfHf15ScrollControls';controls.innerHTML='<button type="button" class="vfHf15ScrollBtn" onclick="vfHf15Scroll(\'vfHf15PrintBody\',-1)">▲</button><button type="button" class="vfHf15ScrollBtn" onclick="vfHf15Scroll(\'vfHf15PrintBody\',1)">▼</button>';
   var close=head.querySelector('.vfHf6PrintClose');head.insertBefore(controls,close||null);
  }
  return true;
 }
 function wrap(name,after){var original=window[name];if(typeof original!=='function'||original.__vf236Wrapped)return;var wrapped=function(){var value=original.apply(this,arguments);setTimeout(after,0);setTimeout(after,80);return value;};wrapped.__vf236Wrapped=true;window[name]=wrapped;}
 function init(){
  var eye=document.querySelector('.eyeBtn');if(eye){eye.setAttribute('title','Editar ticket');eye.setAttribute('aria-label','Editar ticket');eye.onclick=function(event){if(event)event.preventDefault();return window.openCurrentTicketPreview(true);};}
  prepareEditor();preparePrint();
  wrap('openEditPlayModal',function(){prepareEditor();var b=byId('vfHf15EditBody');if(b)b.scrollTop=0;bodyLock(true);});
  wrap('closeEditPlayModal',function(){bodyLock(false);});
  wrap('openSavePrintPreview',function(){preparePrint();var b=byId('vfHf15PrintBody');if(b)b.scrollTop=0;bodyLock(true);});
  wrap('closeSavePrintPreview',function(){bodyLock(false);});
  wrap('renderSavePrintPreview',preparePrint);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 setTimeout(init,350);setTimeout(init,1100);
 window.LizLotteryTicketWorkspaceHF15={render:renderTicket,prepareEditor:prepareEditor,preparePrint:preparePrint};
})();
</script>`;

const POS_NETWORK_STABLE_RUNTIME_HF15 = String.raw`<style id="vf237-network-stable-hf15-css">
html,body{background:#07111f!important}
html[data-vf237-network-hold="1"],html[data-vf237-network-hold="1"] body{background:#07111f!important;opacity:1!important;visibility:visible!important}
html[data-vf237-network-hold="1"] #app,
html[data-vf237-network-hold="1"] .app,
html[data-vf237-network-hold="1"] .pos-app,
html[data-vf237-network-hold="1"] main,
html[data-vf237-network-hold="1"] .main,
html[data-vf237-network-hold="1"] .screen,
html[data-vf237-network-hold="1"] .page,
html[data-vf237-network-hold="1"] .content{
 opacity:1!important;visibility:visible!important;animation:none!important;transition:none!important
}
html[data-vf237-network-hold="1"] #apkLoadScreen,
html[data-vf237-network-hold="1"] #timeSyncBlocker,
html[data-vf237-network-hold="1"] [data-network-overlay],
html[data-vf237-network-hold="1"] .network-overlay,
html[data-vf237-network-hold="1"] .offline-overlay{
 display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important
}
#vf237NetworkState{display:none;position:fixed;left:10px;right:10px;bottom:10px;z-index:2147483647;max-width:420px;margin:0 auto;padding:8px 10px;border:1px solid #475569;border-radius:10px;background:#111827;color:#fff;font-size:11px;font-weight:800;line-height:1.25;text-align:center;box-shadow:none;pointer-events:none}
#vf237NetworkState.show{display:block}
</style>
<script id="vf237-network-stable-hf15">
(function(){
 'use strict';
 if(window.__vf237NetworkStableHf15)return;
 window.__vf237NetworkStableHf15=true;
 var root=document.documentElement,holding=false,failures=0,hideTimer=0;
 function text(v){return String(v==null?'':v).trim();}
 function networkMessage(v){return /failed to fetch|networkerror|network request failed|load failed|err_internet|err_network|sin conex|no hay conex|internet|servidor no disponible|tiempo de espera|conexión interrumpida|conexion interrumpida|vf_offline/i.test(text(v));}
 function posVisible(){try{return !!(window.token||window.__vfNativeToken||localStorage.getItem('vf_pos_token')||document.querySelector('.pos-app,#app,.screen,.workspace'));}catch(e){return !!document.querySelector('.pos-app,#app,.screen,.workspace');}}
 function stateBox(){var box=document.getElementById('vf237NetworkState');if(!box){box=document.createElement('div');box.id='vf237NetworkState';box.setAttribute('role','status');box.setAttribute('aria-live','polite');(document.body||document.documentElement).appendChild(box);}return box;}
 function forceVisible(){if(!holding||!posVisible())return;try{root.setAttribute('data-vf237-forced','1');root.style.setProperty('visibility','visible','important');root.style.setProperty('opacity','1','important');if(document.body){document.body.setAttribute('data-vf237-forced','1');document.body.style.setProperty('visibility','visible','important');document.body.style.setProperty('opacity','1','important');}var selectors='#app,.app,.pos-app,main,.main,.screen,.page,.content';var nodes=document.querySelectorAll(selectors);for(var i=0;i<nodes.length;i++){var n=nodes[i];n.setAttribute('data-vf237-forced','1');n.style.setProperty('visibility','visible','important');n.style.setProperty('opacity','1','important');}}catch(e){}}
 function showState(message){var box=stateBox();box.textContent=message||'Conexión lenta. La pantalla permanece estable.';box.classList.add('show');if(hideTimer)clearTimeout(hideTimer);hideTimer=setTimeout(function(){box.classList.remove('show');},2600);}
 function hold(message){if(!posVisible())return;holding=true;failures++;root.setAttribute('data-vf237-network-hold','1');forceVisible();if(failures>=2)showState(message||'Conexión lenta. Se mantienen los últimos datos visibles.');}
 function recover(){holding=false;failures=0;root.removeAttribute('data-vf237-network-hold');try{var forced=document.querySelectorAll('[data-vf237-forced]');for(var i=0;i<forced.length;i++){forced[i].removeAttribute('data-vf237-forced');forced[i].style.removeProperty('visibility');forced[i].style.removeProperty('opacity');}}catch(e){}var box=document.getElementById('vf237NetworkState');if(box)box.classList.remove('show');}
 function patchLoading(){var original=window.showLoading;if(typeof original!=='function'||original.__vf237Wrapped)return;var wrapped=function(message){if(posVisible()&&networkMessage(message)){hold(message);return;}return original.apply(this,arguments);};wrapped.__vf237Wrapped=true;window.showLoading=wrapped;}
 function patchGuard(){var guard=window.LizLotteryInvisibleOfflineGuard;if(!guard||guard.__vf237Wrapped)return;var oldBlock=guard.block,oldHint=guard.hint,oldUnblock=guard.unblock;guard.block=function(reason){hold('Sin conexión. La pantalla permanece visible y las funciones están bloqueadas.');return typeof oldBlock==='function'?oldBlock.apply(this,arguments):undefined;};guard.hint=function(){hold('Conexión lenta. Se mantienen los últimos datos visibles.');return typeof oldHint==='function'?oldHint.apply(this,arguments):undefined;};guard.unblock=function(){recover();return typeof oldUnblock==='function'?oldUnblock.apply(this,arguments):undefined;};guard.__vf237Wrapped=true;}
 function ready(){patchLoading();patchGuard();forceVisible();}
 window.LizLotteryStableNetworkHF15={hold:hold,recover:recover,isHolding:function(){return holding;}};
 window.addEventListener('offline',function(){hold('Sin conexión. La pantalla permanece visible y las funciones están bloqueadas.');});
 window.addEventListener('online',function(){setTimeout(recover,900);});
 window.addEventListener('error',function(event){if(networkMessage(event&&event.message)){hold();try{event.preventDefault();}catch(e){}}},true);
 window.addEventListener('unhandledrejection',function(event){var value=event&&event.reason&&(event.reason.message||event.reason);if(networkMessage(value)){hold();try{event.preventDefault();}catch(e){}}},true);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
 setTimeout(ready,500);setTimeout(ready,1600);
})();
</script>`;

function serveFile(req, res, file){
  if(fs.existsSync(file) && fs.statSync(file).isDirectory()) file=path.join(file,'index.html');
  if(!fs.existsSync(file)) return sendPublicNotFound(res);
  const ext=path.extname(file).toLowerCase();
  const type={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8'}[ext]||'application/octet-stream';
  const headers={'Content-Type':type};
  headers['Cache-Control']='no-store, no-cache, must-revalidate, max-age=0';
  headers['Pragma']='no-cache';
  headers['Expires']='0';
  headers['X-Robots-Tag']='noindex, nofollow, noarchive, nosnippet, noimageindex';
  headers['Cross-Origin-Resource-Policy']='same-origin';
  const isPosIndex=ext==='.html'&&path.resolve(file)===path.resolve(path.join(ROOT,'pos','index.html'));
  const requestUrl=String(req&&req.url||'');
  const lizAndroid=/LizLotteryAndroid\//i.test(String(req&&req.headers&&req.headers['user-agent']||''))
    ||/(?:[?&])apk_client=1(?:&|$)/i.test(requestUrl)
    ||/(?:[?&])apk_v=\d+(?:&|$)/i.test(requestUrl);
  if(isPosIndex){
    try{
      let html=fs.readFileSync(file,'utf8');
      html=injectTicketMonochromeCssHf1(applySuperPaleSourcePatchSpGeo1(html));
      // H26 elimina cualquier runtime visual flotante anterior y conserva solo los runtimes estables H14/H15.
      html=html
        .replace(/<script\s+id=["']vf20[2-4]-network-antifraud-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf20[2-4]-schedule-login-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf205-exact-login-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf20[8-9]-performance-themes-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf210-independent-themes-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf213-pos-theme-clean-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf215-apk-login-guard["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf223-apk-single-login-guard["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf224-native-session-head["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf224-native-session-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf224-calendar-back-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf224-calendar-back-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf216-pos-harmony-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf221-global-stability-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf222-clear-confirm-offline-responsive["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf226-modern-ticket-checkout-hf5["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf226-modern-ticket-checkout-hf5-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf227-print-floating-manual-hf6["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf227-print-floating-manual-hf6-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf228-silent-offline-hf7["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf232-edit-play-scroll-hf10["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf232-edit-play-scroll-hf10-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf233-invisible-offline-hf10["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf197-unique-multilottery-preview-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf229-unique-plays-stable-hf8["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf231-editable-ticket-scroll-hf9["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf231-editable-ticket-scroll-hf9-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<style\s+id=["']vf228-silent-offline-hf7-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<style\s+id=["']vf233-invisible-offline-hf10-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf234-native-ticket-scroll-hf12["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf234-native-ticket-scroll-hf12-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf236-ticket-workspace-hf15["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf236-ticket-workspace-hf15-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf237-network-stable-hf15["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf237-network-stable-hf15-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'');
      if(!html.includes('vf213-pos-theme-clean-runtime')){
        const lower=html.toLowerCase();
        const headOpen=lower.indexOf('<head');
        const headEnd=headOpen>=0?lower.indexOf('>',headOpen):-1;
        html=headEnd>=0
          ?html.slice(0,headEnd+1)+'\n'+POS_THEME_CLEAN_RUNTIME_H28+'\n'+html.slice(headEnd+1)
          :POS_THEME_CLEAN_RUNTIME_H28+'\n'+html;
      }
      if(!html.includes('vf216-pos-harmony-runtime')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0
          ?html.slice(0,close)+POS_THEME_HARMONY_RUNTIME_H30+'\n'+html.slice(close)
          :html+'\n'+POS_THEME_HARMONY_RUNTIME_H30;
      }
      if(!html.includes('vf204-network-antifraud-runtime')){
        const lower=html.toLowerCase();
        const headOpen=lower.indexOf('<head');
        const headEnd=headOpen>=0?lower.indexOf('>',headOpen):-1;
        html=headEnd>=0
          ?html.slice(0,headEnd+1)+'\n'+POS_NETWORK_ANTIFRAUD_RUNTIME_H14+'\n'+html.slice(headEnd+1)
          :POS_NETWORK_ANTIFRAUD_RUNTIME_H14+'\n'+html;
      }
      if(!html.includes('vf229-unique-plays-stable-hf8')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_UNIQUE_PLAYS_RUNTIME_HF8+'\n'+html.slice(close):html+POS_UNIQUE_PLAYS_RUNTIME_HF8;
      }
      if(!html.includes('vf237-network-stable-hf15')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_NETWORK_STABLE_RUNTIME_HF15+'\n'+html.slice(close):html+POS_NETWORK_STABLE_RUNTIME_HF15;
      }
      if(!html.includes('vf222-clear-confirm-offline-responsive')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_CLEAR_CONFIRM_OFFLINE_RESPONSIVE_RUNTIME_H36+'\n'+html.slice(close):html+POS_CLEAR_CONFIRM_OFFLINE_RESPONSIVE_RUNTIME_H36;
      }
      if(!html.includes('vf204-schedule-login-runtime')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_H14_SCHEDULE_LOGIN_RUNTIME+'\n'+html.slice(close):html+POS_H14_SCHEDULE_LOGIN_RUNTIME;
      }
      // H42: login moderno único; el formulario original permanece oculto sin ciclo de restauración.
      if(lizAndroid&&!html.includes('vf224-calendar-back-runtime')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_CALENDAR_BACK_H38+'\n'+html.slice(close):html+POS_CALENDAR_BACK_H38;
      }
      if(!html.includes('vf205-exact-login-runtime')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_H15_EXACT_LOGIN_RUNTIME+'\n'+html.slice(close):html+POS_H15_EXACT_LOGIN_RUNTIME;
      }
      if(!html.includes('vf227-print-floating-manual-hf6')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_PRINT_FLOATING_MANUAL_RUNTIME_HF6+'\n'+html.slice(close):html+POS_PRINT_FLOATING_MANUAL_RUNTIME_HF6;
      }
      if(!html.includes('vf236-ticket-workspace-hf15')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_TICKET_WORKSPACE_RUNTIME_HF15+'\n'+html.slice(close):html+POS_TICKET_WORKSPACE_RUNTIME_HF15;
      }
      if(!html.includes('vf233-invisible-offline-hf10')){
        const close=html.toLowerCase().lastIndexOf('</body>');
        html=close>=0?html.slice(0,close)+POS_INVISIBLE_OFFLINE_RUNTIME_HF10+'\n'+html.slice(close):html+POS_INVISIBLE_OFFLINE_RUNTIME_HF10;
      }

      const payload=Buffer.from(html,'utf8');
      headers['Content-Length']=String(payload.length);
      res.writeHead(200,headers);
      return res.end(payload);
    }catch(error){
      console.error('[H29 POS SAFE FALLBACK]',String(error&&error.stack||error));
      try{
        let payload;
        if(lizAndroid){
          let raw=injectTicketMonochromeCssHf1(applySuperPaleSourcePatchSpGeo1(fs.readFileSync(file,'utf8')))
            .replace(/<script\s+id=["']vf20[3-5]-exact-login-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
            .replace(/<script\s+id=["']vf20[3-5]-schedule-login-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
            .replace(/<script\s+id=["']vf215-apk-login-guard["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf223-apk-single-login-guard["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
            .replace(/<script\s+id=["']vf224-native-session-head["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
            .replace(/<style\s+id=["']vf224-native-session-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
            .replace(/<script\s+id=["']vf224-calendar-back-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
            .replace(/<style\s+id=["']vf224-calendar-back-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
            .replace(/<script\s+id=["']vf226-modern-ticket-checkout-hf5["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
            .replace(/<style\s+id=["']vf226-modern-ticket-checkout-hf5-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
            .replace(/<script\s+id=["']vf227-print-floating-manual-hf6["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
            .replace(/<style\s+id=["']vf227-print-floating-manual-hf6-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf228-silent-offline-hf7["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf232-edit-play-scroll-hf10["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf232-edit-play-scroll-hf10-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf233-invisible-offline-hf10["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf228-silent-offline-hf7-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf197-unique-multilottery-preview-runtime["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf229-unique-plays-stable-hf8["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<script\s+id=["']vf231-editable-ticket-scroll-hf9["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf231-editable-ticket-scroll-hf9-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf234-native-ticket-scroll-hf12["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf234-native-ticket-scroll-hf12-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf236-ticket-workspace-hf15["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf236-ticket-workspace-hf15-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'')
        .replace(/<script\s+id=["']vf237-network-stable-hf15["'][^>]*>[\s\S]*?<\/script>\s*/gi,'')
        .replace(/<style\s+id=["']vf237-network-stable-hf15-css["'][^>]*>[\s\S]*?<\/style>\s*/gi,'');
          const safeRuntime=POS_THEME_CLEAN_RUNTIME_H28+'\n'+POS_THEME_HARMONY_RUNTIME_H30+'\n'+POS_NETWORK_STABLE_RUNTIME_HF15+'\n'+POS_CLEAR_CONFIRM_OFFLINE_RESPONSIVE_RUNTIME_H36+'\n'+POS_H15_EXACT_LOGIN_RUNTIME+'\n'+POS_CALENDAR_BACK_H38+'\n'+POS_UNIQUE_PLAYS_RUNTIME_HF8+'\n'+POS_PRINT_FLOATING_MANUAL_RUNTIME_HF6+'\n'+POS_TICKET_WORKSPACE_RUNTIME_HF15+'\n'+POS_INVISIBLE_OFFLINE_RUNTIME_HF10;
          const close=raw.toLowerCase().lastIndexOf('</body>');
          raw=close>=0?raw.slice(0,close)+safeRuntime+'\n'+raw.slice(close):raw+'\n'+safeRuntime;
          payload=Buffer.from(raw,'utf8');
        }else{
          payload=fs.readFileSync(file);
        }
        headers['Content-Length']=String(payload.length);
        res.writeHead(200,headers);
        return res.end(payload);
      }catch(rawError){
        console.error('[H29 POS RAW ERROR]',String(rawError&&rawError.stack||rawError));
        return send(res,500,{ok:false,code:'POS_FILE_READ_ERROR',message:'No se pudo cargar temporalmente la pantalla POS'});
      }
    }
  }
  res.writeHead(200, headers); fs.createReadStream(file).pipe(res);
}
function posUiVersion(dbInstance){
  try{
    const db=dbInstance||readDb();
    const meta=String(db.meta?.version||'1.0.132');
    const rev=Number(db.settings?.posUiRevision||0);
    const st=fs.statSync(path.join(ROOT,'pos','index.html'));
    return `${meta}-ui${rev}-${Math.floor(st.mtimeMs)}`;
  }catch{ return '1.0.132'; }
}
function safeUser(u){ if(!u) return null; const {password,...safe}=u; safe.modulePermissions=normalizeModulePermissions(u.modulePermissions); safe.superPalePairs=normalizeSuperPalePairs(u.superPalePairs||[]); safe.superPaleBlockedPairs=normalizeSuperPalePairs(u.superPaleBlockedPairs||[]); safe.adminGrants=Array.isArray(u.adminGrants)?u.adminGrants.slice():[]; safe.adminServiceKeys=normalizeSubAdminServiceKeys(u.adminServiceKeys,u.adminGrants,u.roleId); safe.adminTheme=normalizeSubAdminTheme(u.adminTheme); safe.adminDesignId=String(u.adminDesignId||''); safe.managedByUserId=u.managedByUserId??null; safe.createdByUserId=h43CreatedBy(u); safe.created_by_id=h43CreatedBy(u); safe.deviceLimit=normalizeSubAdminDeviceLimit(u.deviceLimit,-1); safe.vendorLimit=normalizeSubAdminCountLimit(u.vendorLimit,-1); safe.branchLimit=normalizeSubAdminCountLimit(u.branchLimit,-1); safe.workspaceLotteryOverrides=cloneJsonObject(u.workspaceLotteryOverrides||{}); safe.workspaceSettings=normalizeSubAdminWorkspaceSettings(u.workspaceSettings||{}); return safe; }
function normalizeAllowedLotteryIds(db,value){
  if(!Array.isArray(value)) return [];
  const valid=new Set((db.lotteries||[]).map(l=>Number(l.id)).filter(Number.isFinite));
  return [...new Set(value.map(Number).filter(id=>Number.isFinite(id)&&id>0&&valid.has(id)))];
}
function userLotteryAccessMode(user){
  const raw=String(user?.lotteryAccessMode||'').trim().toLowerCase();
  if(raw==='selected'||raw==='all') return raw;
  return Array.isArray(user?.allowedLotteryIds)&&user.allowedLotteryIds.length?'selected':'all';
}
function userAllowedLotteryIds(db,user){
  if(userLotteryAccessMode(user)!=='selected') return [];
  return normalizeAllowedLotteryIds(db,user?.allowedLotteryIds||[]);
}
function stableAuditValue(value){
  if(Array.isArray(value))return value.map(stableAuditValue);
  if(value&&typeof value==='object'){const out={};for(const key of Object.keys(value).sort())out[key]=stableAuditValue(value[key]);return out}
  return value;
}
function auditHashPayload(record){const {hash,...payload}=record;return crypto.createHash('sha256').update(JSON.stringify(stableAuditValue(payload))).digest('hex')}
function ensureAuditIntegrity(db){
  db.audit ||= [];db.auditArchive ||= [];
  if(!db.auditIntegrity||Number(db.auditIntegrity.version)!==1){
    const legacySnapshot={audit:db.audit,auditArchive:db.auditArchive,deletedTicketsArchive:db.deletedTicketsArchive||[],recoveryLog:db.recoveryLog||[]};
    const anchorHash=crypto.createHash('sha256').update('LIZLOTTERY-AUDIT-LEGACY:'+JSON.stringify(stableAuditValue(legacySnapshot))).digest('hex');
    db.auditIntegrity={version:1,anchorHash,headHash:anchorHash,nextSequence:1,createdAt:now(),lastVerifiedAt:null,lastVerification:null};
  }
  return db.auditIntegrity;
}
function auditIntegrityRecords(db){
  const rows=[];for(const record of (db.audit||[]))if(record?.hash)rows.push(record);
  for(const archived of (db.auditArchive||[])){const record=archived?.record;if(record?.hash)rows.push(record)}
  return rows;
}
function verifyAuditIntegrity(db){
  const state=ensureAuditIntegrity(db),records=auditIntegrityRecords(db),byHash=new Map(records.map(record=>[String(record.hash||''),record]));
  let current=String(state.headHash||''),checked=0;const seen=new Set();
  while(current&&current!==String(state.anchorHash||'')){
    if(seen.has(current))return {ok:false,code:'AUDIT_CHAIN_CYCLE',checked,headHash:state.headHash,anchorHash:state.anchorHash};seen.add(current);
    const record=byHash.get(current);if(!record)return {ok:false,code:'AUDIT_CHAIN_LINK_MISSING',checked,missingHash:current,headHash:state.headHash,anchorHash:state.anchorHash};
    if(auditHashPayload(record)!==String(record.hash||''))return {ok:false,code:'AUDIT_RECORD_CHANGED',checked,recordId:record.id,headHash:state.headHash,anchorHash:state.anchorHash};
    current=String(record.prevHash||'');checked++;
    if(checked>60000)return {ok:false,code:'AUDIT_CHAIN_TOO_LONG',checked,headHash:state.headHash,anchorHash:state.anchorHash};
  }
  const ok=current===String(state.anchorHash||'');const result={ok,code:ok?'AUDIT_CHAIN_OK':'AUDIT_ANCHOR_MISMATCH',checked,records:records.length,headHash:state.headHash,anchorHash:state.anchorHash,verifiedAt:now()};
  state.lastVerifiedAt=result.verifiedAt;state.lastVerification={ok:result.ok,code:result.code,checked:result.checked};return result;
}
function audit(db, action, detail, user='system', extra={}){
  const state=ensureAuditIntegrity(db),record={
    id:uid(),action,detail,user,
    username:extra.username||(typeof user==='string'?user:''),
    deviceCode:extra.deviceCode||'',deviceId:extra.deviceId||null,branchId:extra.branchId||null,target:extra.target||'',meta:extra.meta||{},createdAt:now(),
    auditSequence:Number(state.nextSequence||1),prevHash:String(state.headHash||state.anchorHash),auditVersion:1
  };
  record.hash=auditHashPayload(record);state.headHash=record.hash;state.nextSequence=record.auditSequence+1;
  db.audit.unshift(record);
  if(db.audit.length>2000){
    const dropped=db.audit.splice(2000);db.auditArchive ||= [];
    const archivedAt=now();db.auditArchive.push(...dropped.map(item=>({archiveId:crypto.randomBytes(12).toString('hex'),batchId:'AUTO-CHAIN',mode:'automatic-chain-retention',archivedAt,archivedBy:'sistema',record:item})));
  }
}
function auditAuth(db, action, detail, auth, extra={}){
  audit(db, action, detail, auth?.user?.username||'system', {
    username: auth?.user?.username||'',
    deviceCode: auth?.session?.deviceCode||extra.deviceCode||'',
    branchId: auth?.user?.branchId||null,
    ...extra
  });
}

function archiveAuditEntries(db,records,auth,mode='one'){
  db.auditArchive ||= [];
  const batchId='AUD-'+crypto.randomBytes(8).toString('hex').toUpperCase();
  const archivedAt=now();
  const archivedBy=auth?.user?.username||'system';
  const rows=(records||[]).map(record=>({
    archiveId:crypto.randomBytes(12).toString('hex'),
    batchId,mode,archivedAt,archivedBy,
    record:JSON.parse(JSON.stringify(record))
  }));
  db.auditArchive.unshift(...rows);
  return {batchId,rows,count:rows.length};
}
function restoreAuditArchive(db,selector,auth){
  db.auditArchive ||= [];
  const mode=String(selector?.mode||'one').toLowerCase();
  let chosen=[];
  if(mode==='all') chosen=[...db.auditArchive];
  else{
    const archiveId=String(selector?.archiveId||'').trim();
    chosen=db.auditArchive.filter(x=>String(x.archiveId)===archiveId);
  }
  if(!chosen.length) return {restored:0,items:[]};
  const existing=new Set((db.audit||[]).map(x=>String(x.id)));
  const items=chosen.map(x=>x.record).filter(Boolean).filter(x=>!existing.has(String(x.id)));
  db.audit ||= [];
  db.audit.unshift(...items);
  db.audit.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
  db.audit=db.audit.slice(0,2000);
  const ids=new Set(chosen.map(x=>String(x.archiveId)));
  db.auditArchive=db.auditArchive.filter(x=>!ids.has(String(x.archiveId)));
  return {restored:items.length,items};
}

function createSession(db,user,req,extra={}){
  const token=crypto.randomBytes(32).toString('hex');
  const clientType=extra.clientType||'web';
  const policy=sessionPolicyFor(clientType);
  const createdMs=Date.now();
  const offlineUntil=computeOfflineUntil(db.settings, clientType);
  const session={ id:uid(), tokenHash:sessionTokenHash(token), userId:user.id, username:user.username, deviceCode:extra.deviceCode||'', hardwareId:extra.hardwareId||'', clientType, offlineUntil, createdAt:new Date(createdMs).toISOString(), lastSeenAt:new Date(createdMs).toISOString(), expiresAt:new Date(createdMs+policy.absoluteMs).toISOString(), idleExpiresAt:new Date(createdMs+Math.min(policy.idleMs,policy.absoluteMs)).toISOString(), ip:requestIp(req)};
  db.sessions.unshift(session);
  db.sessions=db.sessions.filter(s=>sessionIsAlive(s)).slice(0,200);
  return {...session,token};
}
function offlinePolicyMinutes(settings){
  const p=String(settings?.offlinePolicy||'never').toLowerCase();
  if(p==='always') return Infinity;
  if(p==='never' || p==='0') return 0;
  const n=Number(p);
  return Number.isFinite(n)&&n>0 ? n : 0;
}
function computeOfflineUntil(settings, clientType){
  const mins=offlinePolicyMinutes(settings);
  const isPos=['apk','android','sunmi','pos'].includes(String(clientType||'').toLowerCase());
  if(!isPos || mins===0) return null;
  if(mins===Infinity) return 'always';
  return new Date(Date.now()+mins*60000).toISOString();
}
function sessionOfflineAllowed(session){
  if(!session?.offlineUntil) return false;
  if(session.offlineUntil==='always') return true;
  return new Date(session.offlineUntil) > new Date();
}
function branchLicenseOk(branch){
  if(!branch) return {ok:false,code:'BRANCH_MISSING',message:'Banca no encontrada'};
  if(branch.licenseActive===false) return {ok:false,code:'LICENSE_INACTIVE',message:'Licencia de banca suspendida por el administrador'};
  if(branch.licenseExpiresAt && new Date(branch.licenseExpiresAt) < new Date()) return {ok:false,code:'LICENSE_EXPIRED',message:'Licencia de banca vencida'};
  return {ok:true};
}
function getAuth(req,db){ const h=req.headers.authorization||''; const token=h.startsWith('Bearer ')?h.slice(7):''; if(!token) return null; migrateStoredSessions(db); const session=(db.sessions||[]).find(s=>sessionMatchesToken(s,token)&&sessionIsAlive(s)); if(!session) return null; const user=db.users.find(u=>u.id===session.userId && u.active && !u.blocked); if(!user) return null; const role=db.roles.find(r=>r.id===user.roleId); touchSession(db,session); return {session,user,role}; }
function hasPerm(auth,perm){ if(!auth) return false; const p=effectivePerms(auth); if(p.includes('*')) return true; return p.includes(perm); }
function effectivePerms(auth){
  if(!auth) return [];
  if(isSuperAdmin(auth)) return ['*'];
  if(isSubAdmin(auth)){ const keys=normalizeSubAdminServiceKeys(auth.user?.adminServiceKeys,auth.user?.adminGrants,auth.user?.roleId); return permissionsForSubAdminServiceKeys(keys); }
  return auth.role?.permissions||[];
}
function isSubAdminRole(db,roleId){ return Number(roleId)===3 || String(roleById(db,roleId)?.code||'').toLowerCase()==='subadmin'; }
function normalizeSubAdminDeviceLimit(value,fallback=-1){
  if(value===undefined||value===null||value==='') return fallback;
  const parsed=Math.floor(Number(value));
  if(!Number.isFinite(parsed)) return fallback;
  return Math.max(-1,parsed);
}
const SUBADMIN_WORKSPACE_SETTING_KEYS=new Set([
  'companyName','posTheme','printerMode','ticketFooter','ticketHeaderTitle','ticketLogoText','ticketAddress','ticketPhone',
  'ticketWidth','ticketSeparator','ticketSeparatorCompact','ticketReviewMessage','ticketShowCustomer','ticketShowValidation',
  'ticketShowQrText','ticketCopies','ticketCompactFormat','primaryColor','bgColor','cardColor','textColor','keyColor',
  'uiScale','keyboardHeight','keyboardFontSize','previewHeight','borderRadius','maxWidth','lotteryColumns','buttonFontSize',
  'showSubTitle','keyRoundness','ticketFontSize','ticketPrintFontSize','ticketFontSizes','brandTitle','buttonSpacing','inputHeight',
  'salesPermissions','limits','screenPermissions','modulePermissions','payoutMultipliers','superPalePairs','superPaleBlockedPairs'
]);
function cloneJsonObject(value){
  if(!value||typeof value!=='object'||Array.isArray(value)) return {};
  try{return JSON.parse(JSON.stringify(value))}catch{return {}}
}
function normalizeSubAdminWorkspaceSettings(value){
  const source=cloneJsonObject(value);
  const out={};
  for(const [key,val] of Object.entries(source)){
    if(!SUBADMIN_WORKSPACE_SETTING_KEYS.has(key)) continue;
    out[key]=val;
  }
  return out;
}

function normalizeSubAdminCountLimit(value,fallback=-1){
  if(value===undefined||value===null||value==='') return fallback;
  const parsed=Math.floor(Number(value));
  if(!Number.isFinite(parsed)) return fallback;
  return Math.max(-1,parsed);
}
function workspaceOwnerIdForRecord(db,record){
  if(!record) return null;
  if(record.managedByUserId!==undefined&&record.managedByUserId!==null) return Number(record.managedByUserId)||null;
  const user=(db.users||[]).find(u=>Number(u.id)===Number(record.userId));
  if(user){
    if(isSubAdminRole(db,user.roleId)) return Number(user.id);
    if(user.managedByUserId!==undefined&&user.managedByUserId!==null) return Number(user.managedByUserId)||null;
  }
  const branch=(db.branches||[]).find(b=>Number(b.id)===Number(record.branchId||record.ticketBranchId||record.paidAtBranchId));
  return branch&&branch.managedByUserId!==undefined&&branch.managedByUserId!==null?Number(branch.managedByUserId)||null:null;
}
function subAdminOwnedBranches(db,subadmin){
  if(!subadmin) return [];
  return (db.branches||[]).filter(b=>Number(b.managedByUserId)===Number(subadmin.id));
}
function createSubAdminWorkspaceBranch(db,subadmin){
  const id=uid();
  const clean=String(subadmin?.name||subadmin?.username||'Subadministrador').trim().slice(0,60)||'Subadministrador';
  const branch={id,name:`Espacio ${clean}`,code:`SA${String(subadmin.id).slice(-6)}`,active:true,licenseActive:true,licenseExpiresAt:null,licenseKey:'',address:'',phone:'',commissionPercent:0,canPayOtherBranches:false,managedByUserId:Number(subadmin.id),workspaceSettings:{},createdAt:now()};
  db.branches ||= [];
  db.branches.push(branch);
  return branch;
}
function ensureSubAdminWorkspaceIsolation(db){
  db.users ||= []; db.branches ||= []; db.devices ||= []; db.tickets ||= []; db.payments ||= [];
  for(const subadmin of db.users.filter(u=>isSubAdminRole(db,u.roleId))){
    subadmin.vendorLimit=normalizeSubAdminCountLimit(subadmin.vendorLimit,-1);
    subadmin.branchLimit=normalizeSubAdminCountLimit(subadmin.branchLimit,-1);
    subadmin.deviceLimit=normalizeSubAdminDeviceLimit(subadmin.deviceLimit,-1);
    subadmin.workspaceLotteryOverrides=normalizeWorkspaceLotteryOverrides(db,subadmin.workspaceLotteryOverrides||{});
    let owned=subAdminOwnedBranches(db,subadmin);
    if(!owned.length) owned=[createSubAdminWorkspaceBranch(db,subadmin)];
    const primary=owned[0];
    const ownedIds=new Set(owned.map(b=>Number(b.id)));
    subadmin.branchIds=[...ownedIds];
    subadmin.branchId=Number(primary.id);
    for(const vendor of db.users.filter(u=>Number(u.managedByUserId)===Number(subadmin.id)&&Number(u.roleId)===2)){
      if(!ownedIds.has(Number(vendor.branchId))) vendor.branchId=Number(primary.id);
      vendor.branchIds=(vendor.branchIds||[]).map(Number).filter(id=>ownedIds.has(id));
      if(!vendor.branchIds.length) vendor.branchIds=[Number(vendor.branchId)];
    }
    for(const device of db.devices){
      const vendor=db.users.find(u=>Number(u.id)===Number(device.userId));
      if(Number(device.managedByUserId)===Number(subadmin.id)||Number(vendor?.managedByUserId)===Number(subadmin.id)){
        device.managedByUserId=Number(subadmin.id);
        if(vendor) device.branchId=Number(vendor.branchId||primary.id);
        else if(!ownedIds.has(Number(device.branchId))) device.branchId=Number(primary.id);
      }
    }
    for(const ticket of db.tickets){
      const vendor=db.users.find(u=>Number(u.id)===Number(ticket.userId));
      if(Number(vendor?.managedByUserId)===Number(subadmin.id)) ticket.managedByUserId=Number(subadmin.id);
    }
    for(const payment of db.payments){
      const ticket=db.tickets.find(t=>String(t.id)===String(payment.ticketId)||String(t.code)===String(payment.code));
      if(Number(ticket?.managedByUserId)===Number(subadmin.id)) payment.managedByUserId=Number(subadmin.id);
    }
  }
}
const SUBADMIN_LOTTERY_OVERRIDE_KEYS=new Set(['active','openTime','closeTime','allowedTypes','maxByNumber','shortCode','shortCodes']);
function normalizeWorkspaceLotteryOverrides(db,value){
  const source=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  const validIds=new Set((db.lotteries||[]).map(l=>Number(l.id)));
  const out={};
  for(const [rawId,raw] of Object.entries(source)){
    const id=Number(rawId);
    if(!validIds.has(id)||!raw||typeof raw!=='object'||Array.isArray(raw)) continue;
    const clean={};
    for(const [key,val] of Object.entries(raw)){
      if(!SUBADMIN_LOTTERY_OVERRIDE_KEYS.has(key)) continue;
      if(key==='active') clean.active=val!==false;
      else if(key==='maxByNumber') clean.maxByNumber=Math.max(0,Number(val)||0);
      else if(key==='allowedTypes') clean.allowedTypes=Array.isArray(val)?[...new Set(val.map(String).map(x=>x.toLowerCase()).filter(Boolean))]:[];
      else if(key==='shortCodes'&&val&&typeof val==='object'&&!Array.isArray(val)) clean.shortCodes=cloneJsonObject(val);
      else clean[key]=String(val??'').trim().slice(0,120);
    }
    if(Object.keys(clean).length) out[String(id)]=clean;
  }
  return out;
}
function lotteryRuntimeView(db,lottery,atEpochMs=Date.now()){
  const row={...(lottery||{})};
  const windowState=lotteryWindowStatus(row,db,atEpochMs);
  const remainingSeconds=windowState.open?Math.max(0,Math.floor(Number(windowState.remainingMs||0)/1000)):0;
  return {...row,isOpen:windowState.open,windowStatus:windowState.reason,remainingSeconds,countdown:windowState.open?countdownLabel(remainingSeconds):'Cerrada',remainingToClose:row.closeTime||'23:59',serverNowEpochMs:Number(atEpochMs),nextTransitionAtEpochMs:windowState.open?Number(atEpochMs)+Number(windowState.remainingMs||0):null};
}
function effectiveLotteriesForAuth(db,auth,{includeInactive=false,dedupeVisible=false}={}){
  const serverNow=Date.now();
  const base=(db.lotteries||[]).map(l=>({...l}));
  let rows=base;
  if(auth&&!isSuperAdmin(auth)){
    const owner=isSubAdmin(auth)?auth.user:subAdminOwnerForUser(db,auth.user);
    if(owner){
      const overrides=normalizeWorkspaceLotteryOverrides(db,owner.workspaceLotteryOverrides||{});
      rows=base.map(l=>({...l,...(overrides[String(l.id)]||{}),workspaceOwnerId:Number(owner.id),workspaceOverride:!!overrides[String(l.id)]}));
    }
  }
  if(!includeInactive)rows=rows.filter(l=>l.active!==false);
  const runtimeRows=rows.map(l=>lotteryRuntimeView(db,l,serverNow));
  return dedupeVisible?dedupeLotteries(runtimeRows,db):runtimeRows;
}
function effectiveLotteryById(db,auth,id){
  return effectiveLotteriesForAuth(db,auth,{includeInactive:true}).find(l=>Number(l.id)===Number(id))||null;
}
function deviceEligibleForSubAdminUserSlot(device){
  // Un equipo físico registrado puede reservar un usuario aunque todavía esté pendiente de autorización.
  // Equipos eliminados, bloqueados o desvinculados no habilitan nuevos usuarios.
  return !!(isPhysicalManagedDevice(device)&&device.blocked!==true&&device.linked!==false);
}
function subAdminVendorDeviceQuotaState(db,auth){
  if(!auth||!isSubAdmin(auth)) return null;
  const owner=auth.user;
  const ownerId=Number(owner.id);
  const branches=subAdminOwnedBranches(db,owner);
  const branchIds=new Set(branches.map(b=>Number(b.id)).filter(Boolean));
  const vendors=(db.users||[]).filter(u=>Number(u.managedByUserId)===ownerId&&Number(u.roleId)===2);
  const registeredDevices=(db.devices||[]).filter(d=>{
    const owned=Number(workspaceOwnerIdForRecord(db,d))===ownerId||Number(d.managedByUserId)===ownerId||branchIds.has(Number(d.branchId));
    return owned&&deviceEligibleForSubAdminUserSlot(d);
  });
  const deviceLimit=normalizeSubAdminDeviceLimit(owner.deviceLimit,-1);
  const legacyVendorLimit=normalizeSubAdminCountLimit(owner.vendorLimit,-1);
  const capacityByDevices=deviceLimit<0?registeredDevices.length:Math.min(deviceLimit,registeredDevices.length);
  const effectiveLimit=legacyVendorLimit<0?capacityByDevices:Math.min(capacityByDevices,legacyVendorLimit);
  const assignedByVendor=new Map();
  for(const device of registeredDevices){
    const userId=Number(device.userId||0);
    if(!userId) continue;
    const list=assignedByVendor.get(userId)||[];
    list.push(Number(device.id));
    assignedByVendor.set(userId,list);
  }
  const duplicateUserAssignments=[...assignedByVendor.entries()].filter(([,ids])=>ids.length>1).map(([userId,deviceIds])=>({userId,deviceIds}));
  const used=vendors.length;
  return {
    applicable:true,
    rule:'ONE_DEVICE_ONE_USER',
    limit:effectiveLimit,
    used,
    remaining:Math.max(0,effectiveLimit-used),
    unlimited:false,
    overLimit:used>effectiveLimit,
    registeredDevices:registeredDevices.length,
    masterDeviceLimit:deviceLimit,
    legacyVendorLimit,
    capacityByDevices,
    assignedUsers:[...assignedByVendor.keys()].filter(Boolean).length,
    unassignedDevices:registeredDevices.filter(d=>!Number(d.userId||0)).length,
    duplicateUserAssignments,
    message:used>=effectiveLimit
      ?`No hay dispositivos disponibles para crear otro usuario (${used}/${effectiveLimit}). La regla obligatoria es 1 dispositivo = 1 usuario.`
      :`Puede crear ${Math.max(0,effectiveLimit-used)} usuario(s) adicional(es).`
  };
}
function subAdminLimitState(db,auth){
  if(!auth||!isSubAdmin(auth)) return null;
  const owner=auth.user;
  const branches=subAdminOwnedBranches(db,owner);
  const branchIds=new Set(branches.map(b=>Number(b.id)));
  const devices=(db.devices||[]).filter(d=>Number(workspaceOwnerIdForRecord(db,d))===Number(owner.id)||branchIds.has(Number(d.branchId)));
  const build=(limit,used)=>({limit,used,unlimited:limit<0,remaining:limit<0?null:Math.max(0,limit-used),overLimit:limit>=0&&used>limit});
  const userDeviceQuota=subAdminVendorDeviceQuotaState(db,auth);
  return {
    vendors:userDeviceQuota,
    users:userDeviceQuota,
    userDeviceQuota,
    branches:build(normalizeSubAdminCountLimit(owner.branchLimit,-1),branches.length),
    devices:build(normalizeSubAdminDeviceLimit(owner.deviceLimit,-1),devices.filter(deviceConsumesSubAdminSlot).length)
  };
}
function enforceSubAdminUserDeviceQuota(db,auth,res){
  if(!auth||!isSubAdmin(auth)) return true;
  const quota=subAdminVendorDeviceQuotaState(db,auth);
  if(quota&&quota.used<quota.limit) return true;
  send(res,409,{
    ok:false,
    code:'SUBADMIN_ONE_DEVICE_ONE_USER_LIMIT',
    message:`No puede crear otro usuario. Tiene ${quota?.registeredDevices||0} dispositivo(s) registrado(s), ${quota?.used||0} usuario(s) y un máximo efectivo de ${quota?.limit||0}. Cada dispositivo permite exactamente un usuario. El Administrador Master debe autorizar y registrar otro dispositivo.`,
    userDeviceQuota:quota,
    rule:'1_DEVICE_1_USER'
  });
  return false;
}
function enforceSubAdminCountLimit(db,auth,res,kind){
  if(!auth||!isSubAdmin(auth)) return true;
  if(kind==='vendors') return enforceSubAdminUserDeviceQuota(db,auth,res);
  const state=subAdminLimitState(db,auth)?.[kind];
  if(!state||state.unlimited||state.used<state.limit) return true;
  const labels={branches:'bancas'};
  send(res,409,{ok:false,code:`SUBADMIN_${String(kind).toUpperCase()}_LIMIT_REACHED`,message:`Límite de ${labels[kind]||kind} alcanzado (${state.used}/${state.limit}). El Master debe aumentar el cupo.`,limitState:state});
  return false;
}

function mergeSettingsObjects(base,override){
  const out={...cloneJsonObject(base)};
  for(const [key,val] of Object.entries(normalizeSubAdminWorkspaceSettings(override))){
    if(val&&typeof val==='object'&&!Array.isArray(val) && out[key]&&typeof out[key]==='object'&&!Array.isArray(out[key])){
      out[key]={...out[key],...val};
    }else{
      out[key]=val;
    }
  }
  out.ticketFontSizes=normalizeTicketFontSizes(out);
  return out;
}
function subAdminOwnerById(db,id){
  const user=(db.users||[]).find(u=>Number(u.id)===Number(id));
  return user&&isSubAdminRole(db,user.roleId)?user:null;
}
function subAdminOwnerForUser(db,user){
  if(!user) return null;
  if(isSubAdminRole(db,user.roleId)) return user;
  return subAdminOwnerById(db,user.managedByUserId);
}
function subAdminOwnerForBranch(db,branchId){
  const branch=(db.branches||[]).find(b=>Number(b.id)===Number(branchId));
  if(!branch) return null;
  return subAdminOwnerById(db,branch.managedByUserId);
}
function subAdminOwnerForDevice(db,device){
  if(!device) return null;
  const user=(db.users||[]).find(u=>Number(u.id)===Number(device.userId));
  return subAdminOwnerForUser(db,user)||subAdminOwnerForBranch(db,device.branchId);
}
function effectiveSettingsForSubAdmin(db,subadmin){
  return mergeSettingsObjects(db.settings||{},subadmin?.workspaceSettings||{});
}
function effectiveSettingsForAuth(db,auth){
  if(!auth||isSuperAdmin(auth)) return mergeSettingsObjects(db.settings||{},{});
  const owner=isSubAdmin(auth)?auth.user:subAdminOwnerForUser(db,auth.user);
  return owner?effectiveSettingsForSubAdmin(db,owner):mergeSettingsObjects(db.settings||{},{});
}
function effectiveSettingsForBranch(db,branchId){
  const owner=subAdminOwnerForBranch(db,branchId);
  return owner?effectiveSettingsForSubAdmin(db,owner):mergeSettingsObjects(db.settings||{},{});
}
function effectiveSettingsForDevice(db,device){
  const owner=subAdminOwnerForDevice(db,device);
  return owner?effectiveSettingsForSubAdmin(db,owner):mergeSettingsObjects(db.settings||{},{});
}
function syncLotteriesForAuth(db,auth){
  let rows=effectiveLotteriesForAuth(db,auth,{dedupeVisible:true});
  if(auth?.user&&Number(auth.user.roleId)===2&&userLotteryAccessMode(auth.user)==='selected'){
    const allowed=new Set(userAllowedLotteryIds(db,auth.user).map(Number));
    rows=rows.filter(l=>allowed.has(Number(l.id)));
  }
  return rows;
}
function syncTicketsForAuth(db,auth,device,limit=250){
  if(!auth) return [];
  let rows=filterByBranchScope(auth,db.tickets||[]);
  if(Number(auth.user?.roleId)===2) rows=rows.filter(t=>Number(t.userId)===Number(auth.user.id));
  if(device?.branchId) rows=rows.filter(t=>Number(t.branchId)===Number(device.branchId));
  return rows.slice().sort((a,b)=>new Date(b.updatedAt||b.createdAt||0)-new Date(a.updatedAt||a.createdAt||0)).slice(0,Math.max(20,Math.min(1000,Number(limit)||250)));
}
function syncResultsForDevice(db,{days=45,limit=1000}={}){
  const all=canonicalResultsList(db);
  const today=systemDateKey(now(),db);
  const cutoffDate=new Date(today+'T00:00:00Z');
  cutoffDate.setUTCDate(cutoffDate.getUTCDate()-Math.max(1,Math.min(365,Number(days)||45)));
  const cutoff=cutoffDate.toISOString().slice(0,10);
  return all.filter(r=>String(r.date||'')>=cutoff).slice(0,Math.max(100,Math.min(5000,Number(limit)||1000)));
}
function buildSyncPayloadV189(db,auth,device,req,options={}){
  ensureResultLedgerV189(db);
  const settings=device?effectiveSettingsForDevice(db,device):effectiveSettingsForAuth(db,auth);
  const branchId=Number(device?.branchId||auth?.user?.branchId||(auth?.user?.branchIds||[])[0]||0);
  const branches=branchId?(db.branches||[]).filter(b=>Number(b.id)===branchId):filterByBranchScope(auth,db.branches||[],'id');
  const users=auth?(db.users||[]).filter(u=>filterByBranchScope(auth,[{branchId:u.branchId}]).length).map(safeUser):[];
  const results=syncResultsForDevice(db,{days:options.resultDays||45,limit:options.resultLimit||1000});
  const tickets=options.includeTickets===false?[]:syncTicketsForAuth(db,auth,device,options.ticketLimit||250);
  const apkVersion=device?.apkVersion || req?.headers?.['x-apk-version'] || '';
  return {
    serverTime:now(),generatedAt:now(),fullSync:true,
    systemTimeZone:utcOffsetLabel(systemUtcOffsetMinutes(db)),systemUtcOffsetMinutes:systemUtcOffsetMinutes(db),timeSync:timeSyncPayload(db,req||{headers:{}},{}),
    dataRevision:dataRevisionOf(db),settingsRevision:settingsRevisionOf(db),resultRevision:resultRevisionOf(db),syncToken:`${dataRevisionOf(db)}-${settingsRevisionOf(db)}-${resultRevisionOf(db)}`,
    settings,specialLimits:db.specialLimits||[],screenPermissions:settings.screenPermissions||db.settings.screenPermissions||{resumen:true,detalle:true},
    branches,users,user:auth?safeUser(auth.user):null,role:auth?auth.role:null,modulePermissions:auth?effectiveDeviceModulePermissions(db,auth,device):null,
    offlineUntil:auth?.session?.offlineUntil||null,offlinePolicy:settings.offlinePolicy||db.settings.offlinePolicy||'never',
    apkRelease:currentApkRelease(db.settings),apkUpdate:buildApkUpdatePayload(db.settings,apkVersion),posUiVersion:posUiVersion(),activationUi:apkActivationUiPolicy(),...apkActivationUiPolicy(),
    lotteries:syncLotteriesForAuth(db,auth),devices:device?[device]:[],tickets,results,resultSync:resultSyncStatus(db),
    resultWindow:{days:Number(options.resultDays||45),count:results.length,lastResultSyncAt:db.settings?.lastResultSyncAt||null,nextResultSyncAt:resultSyncStatus(db).nextSyncAt,lastResultSyncError:db.settings?.lastResultSyncError||'',lastResultSourceUsed:db.settings?.lastResultSourceUsed||'',latestDrawDate:results[0]?.date||null,availableDates:[...new Set(results.map(r=>String(r.date||'')).filter(Boolean))].slice(0,120)},
    stats:{tickets:tickets.length,totalTickets:(db.tickets||[]).length,sold:tickets.reduce((a,t)=>a+ticketSold(t),0),paid:(db.payments||[]).filter(p=>!branchId||Number(p.branchId||0)===branchId).reduce((a,p)=>a+Number(p.amount||0),0),results:results.length}
  };
}
function scopedCustomerList(db,auth,tickets=null){
  if(!auth||isSuperAdmin(auth)) return db.customers||[];
  const ids=new Set(scopedBranchIds(auth)||[]);
  const scopedTickets=tickets||filterByBranchScope(auth,db.tickets||[]);
  const customerIds=new Set(scopedTickets.map(t=>Number(t.customerId||0)).filter(Boolean));
  return (db.customers||[]).filter(c=>ids.has(Number(c.branchId))||customerIds.has(Number(c.id))||Number(c.managedByUserId)===Number(auth.user.id));
}
function scopedSpecialLimits(db,auth){
  if(!auth||isSuperAdmin(auth)) return db.specialLimits||[];
  const ids=new Set(scopedBranchIds(auth)||[]);
  return (db.specialLimits||[]).filter(r=>
    ids.has(Number(r.branchId)) ||
    (String(r.branchId||'')==='all'&&Number(r.managedByUserId)===Number(auth.user.id))
  );
}
function subAdminTerritorySnapshot(db,subadmin){
  if(!subadmin||!isSubAdminRole(db,subadmin.roleId)) return null;
  const branchIds=new Set(subAdminOwnedBranches(db,subadmin).map(b=>Number(b.id)).filter(Boolean));
  const users=(db.users||[]).filter(u=>Number(u.id)===Number(subadmin.id)||Number(u.managedByUserId)===Number(subadmin.id));
  const userIds=new Set(users.map(u=>Number(u.id)));
  const branches=(db.branches||[]).filter(b=>branchIds.has(Number(b.id)));
  const devices=(db.devices||[]).filter(d=>branchIds.has(Number(d.branchId))||userIds.has(Number(d.userId))||Number(d.managedByUserId)===Number(subadmin.id));
  const tickets=(db.tickets||[]).filter(t=>branchIds.has(Number(t.branchId))||userIds.has(Number(t.userId))||Number(t.managedByUserId)===Number(subadmin.id));
  const payments=(db.payments||[]).filter(p=>Number(p.managedByUserId)===Number(subadmin.id)||[p.branchId,p.ticketBranchId,p.paidAtBranchId].some(v=>branchIds.has(Number(v))));
  const cashMovements=(db.cashMovements||[]).filter(m=>branchIds.has(Number(m.branchId))||userIds.has(Number(m.userId)));
  const cashSessions=(db.cashSessions||[]).filter(s=>branchIds.has(Number(s.branchId))||userIds.has(Number(s.userId)));
  const dailyClosures=(db.dailyClosures||[]).filter(c=>branchIds.has(Number(c.branchId))||Number(c.managedByUserId)===Number(subadmin.id));
  const audit=(db.audit||[]).filter(a=>users.some(u=>String(u.username)===String(a.user||a.username)));
  const sold=tickets.reduce((a,t)=>a+ticketSold(t),0);
  const prizes=tickets.reduce((a,t)=>a+ticketPrize(t),0);
  const paid=payments.reduce((a,p)=>a+Number(p.amount||0),0);
  return {
    subadmin:safeUser(subadmin),
    grants:permissionsForSubAdminServiceKeys(normalizeSubAdminServiceKeys(subadmin.adminServiceKeys,subadmin.adminGrants,subadmin.roleId)),
    adminServiceKeys:normalizeSubAdminServiceKeys(subadmin.adminServiceKeys,subadmin.adminGrants,subadmin.roleId),
    adminTheme:normalizeSubAdminTheme(subadmin.adminTheme),
    deviceLimit:normalizeSubAdminDeviceLimit(subadmin.deviceLimit,-1),
    vendorLimit:normalizeSubAdminCountLimit(subadmin.vendorLimit,-1),
    branchLimit:normalizeSubAdminCountLimit(subadmin.branchLimit,-1),
    limitState:subAdminLimitState(db,{user:subadmin,role:roleById(db,subadmin.roleId)}),
    userDeviceQuota:subAdminVendorDeviceQuotaState(db,{user:subadmin,role:roleById(db,subadmin.roleId)}),
    workspaceSettings:normalizeSubAdminWorkspaceSettings(subadmin.workspaceSettings||{}),
    branches,
    users:users.map(safeUser),
    devices,
    tickets,
    payments,
    cashMovements,
    cashSessions,
    dailyClosures,
    audit,
    summary:{
      branches:branches.length,
      vendors:users.filter(u=>Number(u.roleId)===2).length,
      devices:devices.length,
      authorizedDevices:devices.filter(deviceConsumesSubAdminSlot).length,
      tickets:tickets.length,
      sold,prizes,paid,net:sold-paid,
      activeUsers:users.filter(u=>u.active!==false&&!u.blocked).length
    },
    recentMovements:[
      ...tickets.slice(0,20).map(t=>({type:'TICKET',createdAt:t.createdAt,detail:`${t.code} · RD$ ${ticketSold(t)}`,branchId:t.branchId,userId:t.userId})),
      ...payments.slice(0,20).map(p=>({type:'PAGO',createdAt:p.createdAt,detail:`RD$ ${Number(p.amount||0)}`,branchId:p.paidAtBranchId||p.branchId,userId:p.userId})),
      ...cashMovements.slice(0,20).map(m=>({type:'CAJA',createdAt:m.createdAt,detail:`${m.type} RD$ ${Number(m.amount||0)} · ${m.concept||''}`,branchId:m.branchId,userId:m.userId})),
      ...audit.slice(0,20).map(a=>({type:'AUDITORIA',createdAt:a.createdAt,detail:`${a.action||''} · ${a.detail||''}`,branchId:a.branchId,user:a.user||a.username}))
    ].sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))).slice(0,40)
  };
}
function isPhysicalManagedDevice(device){
  if(!device) return false;
  if(String(device.code||'').toUpperCase()==='POS-001'&&String(device.model||'').toLowerCase().includes('web')) return false;
  return !!(String(device.devicePublicKey||'').trim()||normalizeHardwareId(device.androidId)||normalizeHardwareId(device.imei)||String(device.type||'').toUpperCase().includes('SUNMI')||String(device.type||'').toUpperCase()==='ANDROID');
}
function deviceConsumesSubAdminSlot(device){
  return !!(isPhysicalManagedDevice(device)&&device.authorized===true&&device.linked!==false&&device.blocked!==true);
}
function subAdminDeviceLimitState(db,auth,options={}){
  if(!auth) return {applicable:false,role:'none',unlimited:false,limit:0,used:0,remaining:0};
  if(isSuperAdmin(auth)) return {applicable:false,role:'master',unlimited:true,limit:null,used:(db.devices||[]).filter(deviceConsumesSubAdminSlot).length,remaining:null};
  if(!isSubAdmin(auth)) return {applicable:false,role:'other',unlimited:false,limit:0,used:0,remaining:0};
  const limit=normalizeSubAdminDeviceLimit(auth.user?.deviceLimit,-1);
  const branchIds=new Set((scopedBranchIds(auth)||[]).map(Number));
  const excluded=new Set((options.excludeDeviceIds||[]).map(Number));
  const devices=(db.devices||[]).filter(d=>!excluded.has(Number(d.id))&&branchIds.has(Number(d.branchId))&&deviceConsumesSubAdminSlot(d));
  const used=devices.length;
  return {applicable:true,role:'subadmin',unlimited:limit<0,limit,used,remaining:limit<0?null:Math.max(0,limit-used),branchIds:[...branchIds]};
}
function enforceSubAdminDeviceLimit(db,auth,res,candidate,options={}){
  if(!auth||isSuperAdmin(auth)||!isSubAdmin(auth)) return true;
  if(!deviceConsumesSubAdminSlot(candidate)) return true;
  const state=subAdminDeviceLimitState(db,auth,options);
  if(state.unlimited||state.used<state.limit) return true;
  send(res,409,{ok:false,code:'SUBADMIN_DEVICE_LIMIT_REACHED',message:`Límite de dispositivos alcanzado para este sub-administrador (${state.used}/${state.limit}). El Master debe aumentar el cupo o quitar un equipo.`,deviceLimit:state});
  return false;
}
function subAdminDeviceAlreadyAssignedToVendor(db,auth,vendorId,excludeDeviceIds=[]){
  if(!auth||!vendorId) return null;
  const vendor=(db.users||[]).find(u=>Number(u.id)===Number(vendorId));
  const owner=subAdminOwnerForUser(db,vendor);
  if(!owner) return null;
  const excluded=new Set((excludeDeviceIds||[]).map(Number));
  const branchIds=new Set(subAdminOwnedBranches(db,owner).map(b=>Number(b.id)).filter(Boolean));
  return (db.devices||[]).find(device=>
    !excluded.has(Number(device.id))&&
    (Number(device.managedByUserId)===Number(owner.id)||branchIds.has(Number(device.branchId)))&&
    deviceEligibleForSubAdminUserSlot(device)&&
    Number(device.userId)===Number(vendorId)
  )||null;
}
function enforceSubAdminOneDevicePerUser(db,auth,res,vendorId,options={}){
  if(!auth||!vendorId) return true;
  const vendor=(db.users||[]).find(u=>Number(u.id)===Number(vendorId));
  if(!subAdminOwnerForUser(db,vendor)) return true;
  const assigned=subAdminDeviceAlreadyAssignedToVendor(db,auth,vendorId,options.excludeDeviceIds||[]);
  if(!assigned) return true;
  send(res,409,{
    ok:false,
    code:'SUBADMIN_USER_ALREADY_HAS_DEVICE',
    message:`Este usuario ya está vinculado al dispositivo ${assigned.code||assigned.name||assigned.id}. La regla obligatoria es 1 dispositivo = 1 usuario. Desvincule o elimine el equipo anterior antes de asignar otro.`,
    assignedDevice:{id:assigned.id,code:assigned.code,name:assigned.name,branchId:assigned.branchId},
    rule:'1_DEVICE_1_USER'
  });
  return false;
}
/* H43 — jerarquía created_by, activaciones por propietario y monitoreo local */
function h43NumericId(value){const n=Number(value);return Number.isFinite(n)&&n>0?n:null}
function h43Master(db){return (db.users||[]).find(u=>isSuperAdminRole(db,u.roleId))||null}
function h43CreatedBy(user){return h43NumericId(user?.createdByUserId??user?.created_by_id)}
function h43SetCreatedBy(user,value){const id=h43NumericId(value);user.createdByUserId=id;user.created_by_id=id;return id}
function ensureUserCreatorHierarchy(db){
  db.users||=[];
  const master=h43Master(db);
  for(const user of db.users){
    if(isSuperAdminRole(db,user.roleId)){h43SetCreatedBy(user,null);continue}
    let creator=h43CreatedBy(user);
    let creatorUser=(db.users||[]).find(x=>Number(x.id)===Number(creator));
    if(!creatorUser||(!isSuperAdminRole(db,creatorUser.roleId)&&!isSubAdminRole(db,creatorUser.roleId))){
      creator=h43NumericId(user.managedByUserId)||h43NumericId(master?.id);
      creatorUser=(db.users||[]).find(x=>Number(x.id)===Number(creator));
    }
    h43SetCreatedBy(user,creator);
    if(Number(user.roleId)===2&&!h43NumericId(user.managedByUserId)&&creatorUser&&isSubAdminRole(db,creatorUser.roleId)) user.managedByUserId=Number(creatorUser.id);
  }
}
function h43ActivationOwner(db,user){
  if(!user)return null;
  // H43 HF2: el propietario se resuelve por creador, administrador asignado o
  // banca privada. Un vendedor creado por un subadministrador siempre vuelve a
  // ese mismo subadministrador para su aprobación.
  const ids=[h43CreatedBy(user),h43NumericId(user.managedByUserId)];
  for(const id of ids){
    const candidate=(db.users||[]).find(x=>Number(x.id)===Number(id));
    if(candidate&&isSubAdminRole(db,candidate.roleId))return candidate;
  }
  return subAdminOwnerForUser(db,user)||subAdminOwnerForBranch(db,user.branchId);
}
function h43ActivationOwnerId(db,device){
  if(!device)return null;
  const explicit=h43NumericId(device.activationOwnerUserId??device.managedByUserId);
  const explicitUser=(db.users||[]).find(x=>Number(x.id)===Number(explicit));
  if(explicitUser&&isSubAdminRole(db,explicitUser.roleId))return Number(explicitUser.id);
  const requested=(db.users||[]).find(x=>Number(x.id)===Number(device.requestedUserId||device.userId));
  const owner=h43ActivationOwner(db,requested)||subAdminOwnerForDevice(db,device);
  return owner?Number(owner.id):null;
}
function h43ActivationStatus(device){
  const st=String(device?.activationStatus||'').toUpperCase();
  if(st)return st;
  if(device?.blocked)return 'BLOCKED';
  if(device?.authorized===true&&device?.linked!==false&&device?.userId)return 'ACTIVE';
  if(device?.authorizationRejectedAt)return 'REJECTED';
  return 'PENDING_ACTIVATION';
}
function ensureDeviceActivationHierarchy(db){
  db.devices||=[];
  for(const d of db.devices){
    const u=(db.users||[]).find(x=>Number(x.id)===Number(d.requestedUserId||d.userId));
    const owner=h43ActivationOwner(db,u)||subAdminOwnerForDevice(db,d);
    if(owner){d.activationOwnerUserId=Number(owner.id);d.managedByUserId=Number(owner.id)}
    else if(d.activationOwnerUserId===undefined)d.activationOwnerUserId=null;
    if(!d.requestedUserId&&d.userId)d.requestedUserId=Number(d.userId);
    d.activationStatus=h43ActivationStatus(d);
    if(d.activationStatus==='PENDING_ACTIVATION'&&!d.activationRequestedAt)d.activationRequestedAt=d.authorizationRequestedAt||d.createdAt||now();
  }
}
function h43ActivationInScope(auth,db,d){
  if(!auth||!d)return false;
  if(isSuperAdmin(auth))return true;
  if(!isSubAdmin(auth))return false;
  if(Number(d.activationOwnerUserId||d.managedByUserId||0)===Number(auth.user.id))return true;
  const u=(db.users||[]).find(x=>Number(x.id)===Number(d.requestedUserId));
  return Number(h43CreatedBy(u)||0)===Number(auth.user.id);
}
function h43ActivationRequestInScope(auth,db,d){
  if(!auth||!d)return false;
  if(isSuperAdmin(auth))return true;
  if(!isSubAdmin(auth))return false;
  const ownerId=h43ActivationOwnerId(db,d);
  if(ownerId&&ownerId===Number(auth.user.id))return true;
  if(!d.requestedUserId)return false;
  const u=(db.users||[]).find(x=>Number(x.id)===Number(d.requestedUserId));
  return !!u&&Number(h43CreatedBy(u)||u.managedByUserId||0)===Number(auth.user.id);
}
function h43AssertActivationScope(auth,db,d,res){
  if(h43ActivationRequestInScope(auth,db,d))return true;
  send(res,403,{ok:false,code:'ACTIVATION_REQUEST_OUT_OF_SCOPE',message:'Esta solicitud de activación no pertenece a su espacio administrativo.'});return false;
}
function h43CanDecideActivation(auth,db,d,body,res){
  const ownerId=h43ActivationOwnerId(db,d);
  if(isSubAdmin(auth)){
    if(ownerId===Number(auth.user.id))return true;
    send(res,403,{ok:false,code:'ACTIVATION_REQUEST_OUT_OF_SCOPE',message:'Este dispositivo pertenece a otro espacio administrativo.'});
    return false;
  }
  if(isSuperAdmin(auth)){
    if(!ownerId)return true;
    if(body?.forceOwnerOverride===true||body?.force===true)return true;
    send(res,409,{ok:false,code:'SUBADMIN_APPROVAL_REQUIRED',message:'Este dispositivo pertenece a un subadministrador. Debe ser aprobado por su propietario. El Master solo puede intervenir mediante una acción forzada explícita.',ownerUserId:ownerId,forceField:'forceOwnerOverride'});
    return false;
  }
  send(res,403,{ok:false,code:'ADMIN_REQUIRED',message:'Solo administradores pueden decidir activaciones.'});
  return false;
}
function h43ActivationPublic(db,d){
  const requested=(db.users||[]).find(u=>Number(u.id)===Number(d.requestedUserId));
  const owner=(db.users||[]).find(u=>Number(u.id)===Number(d.activationOwnerUserId||d.managedByUserId));
  const branch=(db.branches||[]).find(b=>Number(b.id)===Number(d.branchId));
  return {...d,activationStatus:h43ActivationStatus(d),requestedUser:requested?safeUser(requested):null,owner:owner?safeUser(owner):null,branchName:vf224StableBranchName(branch,d.branchId)};
}
function h43RecordActivation(db,d,user,req,body={},source='APK'){
  const owner=h43ActivationOwner(db,user);
  d.requestedUserId=Number(user.id);d.activationOwnerUserId=owner?Number(owner.id):null;d.managedByUserId=owner?Number(owner.id):(d.managedByUserId??null);
  d.branchId=Number(user.branchId||(user.branchIds||[])[0]||d.branchId||1);d.authorized=false;d.blocked=false;d.linked=true;
  d.activationStatus='PENDING_ACTIVATION';d.activationRequestedAt=now();d.authorizationRequestedAt=d.authorizationRequestedAt||d.activationRequestedAt;
  d.activationRequestedFrom=String(source).slice(0,40);d.activationRequestedIp=requestIp(req);d.activationRequestedApkVersion=String(body.apkVersion||req.headers['x-apk-version']||d.apkVersion||'').slice(0,60);
  d.activationReviewedAt=null;d.activationReviewedBy=null;d.activationRejectedReason='';ensureDeviceEnrollmentCode(d);
  return {owner,user,device:d};
}
function h43UsernameNormalized(value){return String(value||'').trim().toLowerCase()}
function h43VendorWorkspaceOwnerId(db,user){
  if(!user||Number(user.roleId)!==2)return 0;
  const owner=h43ActivationOwner(db,user);
  return owner?Number(owner.id):0;
}
function h43UsernameConflictInWorkspace(db,username,targetRoleId,ownerUserId=0,excludeUserId=null){
  const key=h43UsernameNormalized(username);
  const roleId=Number(targetRoleId||0);
  if(!key)return false;
  return (db.users||[]).some(user=>{
    if(excludeUserId&&Number(user.id)===Number(excludeUserId))return false;
    if(h43UsernameNormalized(user.username)!==key)return false;
    const existingRole=Number(user.roleId||0);
    if(roleId===2){
      return existingRole===2&&h43VendorWorkspaceOwnerId(db,user)===Number(ownerUserId||0);
    }
    if(isSuperAdminRole(db,roleId)||isSubAdminRole(db,roleId)){
      return isSuperAdminRole(db,existingRole)||isSubAdminRole(db,existingRole);
    }
    return existingRole===roleId;
  });
}
function h43PasswordCollisionForUsername(db,username,password,excludeUserId=null){
  const key=h43UsernameNormalized(username);
  if(!key||!String(password||''))return false;
  return (db.users||[]).some(user=>{
    if(excludeUserId&&Number(user.id)===Number(excludeUserId))return false;
    if(h43UsernameNormalized(user.username)!==key)return false;
    return verifyPassword(String(password),user.password||GENERIC_LOGIN_DUMMY_HASH);
  });
}
function h43CredentialCandidates(db,username){
  const key=h43UsernameNormalized(username);
  return key?(db.users||[]).filter(user=>h43UsernameNormalized(user.username)===key):[];
}
function h43CredentialDeviceScope(db,device,candidates){
  if(!device||!Array.isArray(candidates)||!candidates.length)return [];
  const exactIds=[device.userId,device.requestedUserId].map(Number).filter(Number.isFinite);
  for(const id of exactIds){
    const exact=candidates.filter(user=>Number(user.id)===id);
    if(exact.length)return exact;
  }
  const ownerId=h43ActivationOwnerId(db,device);
  if(ownerId){
    const scoped=candidates.filter(user=>Number(user.roleId)===2&&h43VendorWorkspaceOwnerId(db,user)===Number(ownerId));
    if(scoped.length)return scoped;
  }
  return [];
}
function h43ResolveCredentialUser(db,username,password,device=null){
  const candidates=h43CredentialCandidates(db,username);
  if(!candidates.length)return {user:null,usernameFound:false,ambiguous:false,candidates:0};
  const deviceScoped=h43CredentialDeviceScope(db,device,candidates);
  const pool=deviceScoped.length?deviceScoped:candidates;
  const matches=pool.filter(user=>verifyPassword(String(password||''),user.password||GENERIC_LOGIN_DUMMY_HASH));
  if(matches.length===1)return {user:matches[0],usernameFound:true,ambiguous:false,candidates:candidates.length};
  if(matches.length>1)return {user:null,usernameFound:true,ambiguous:true,candidates:candidates.length};
  return {user:null,usernameFound:true,ambiguous:false,candidates:candidates.length};
}
function h43ActivationCredentials(db,body={},req=null){
  const username=String(body.username||body.user||'').trim(),password=String(body.password||body.pin||'');
  if(!username&&!password)return {provided:false,user:null,ambiguous:false};
  const device=req?resolveApkDevice(db,req,body).device:null;
  const resolved=h43ResolveCredentialUser(db,username,password,device);
  const user=resolved.user;
  if(!user||user.active===false||user.blocked)return {provided:true,user:null,ambiguous:!!resolved.ambiguous};
  return {provided:true,user,ambiguous:false};
}
function h43VendorAuth(auth){return !!auth&&Number(auth.user?.roleId)===2}
function h43LocalDevice(db,auth,req=null){
  if(!h43VendorAuth(auth))return null;
  const codes=[auth.session?.deviceCode,req?.headers?.['x-device-code'],auth.user?.lastDeviceCode].map(x=>String(x||'').trim()).filter(Boolean);
  for(const code of codes){const d=findDeviceByCode(db,code);if(d&&Number(d.userId)===Number(auth.user.id))return d}
  const assigned=(db.devices||[]).filter(d=>Number(d.userId)===Number(auth.user.id)&&d.authorized===true&&!d.blocked&&d.linked!==false);
  return assigned.length===1?assigned[0]:null;
}
function h43TicketForDevice(t,d,u){
  if(!t||!d||!u)return false;
  if(t.deviceId!==undefined&&t.deviceId!==null)return Number(t.deviceId)===Number(d.id);
  if(String(t.deviceCode||'').trim())return String(t.deviceCode).toLowerCase()===String(d.code||'').toLowerCase();
  return Number(t.userId)===Number(u.id)&&Number(t.branchId)===Number(d.branchId);
}
function h43LocalScope(db,auth,req=null){
  if(!h43VendorAuth(auth))return null;
  const device=h43LocalDevice(db,auth,req);
  if(!device)return {ok:false,code:'LOCAL_DEVICE_REQUIRED',message:'No se pudo identificar el dispositivo asignado a este usuario.'};
  const tickets=(db.tickets||[]).filter(t=>h43TicketForDevice(t,device,auth.user));
  const ids=new Set(tickets.map(t=>String(t.id))),codes=new Set(tickets.map(t=>String(t.code||'')));
  const payments=(db.payments||[]).filter(p=>ids.has(String(p.ticketId||''))||codes.has(String(p.code||'')));
  const branch=(db.branches||[]).find(b=>Number(b.id)===Number(device.branchId));
  return {ok:true,device,user:auth.user,branch,tickets,payments};
}
function scopedBranchIds(auth){
  if(!auth||isSuperAdmin(auth)) return null;
  if(isSubAdmin(auth)){
    try{
      const live=readDb();
      const owned=(live.branches||[]).filter(b=>Number(b.managedByUserId)===Number(auth.user.id)).map(b=>Number(b.id)).filter(Boolean);
      if(owned.length) return owned;
    }catch{}
    return (auth.user.branchIds||[auth.user.branchId]).map(Number).filter(Boolean);
  }
  return (auth.user.branchIds||[auth.user.branchId]).map(Number).filter(Boolean);
}
function branchInScope(auth,db,branchId){
  if(!auth||isSuperAdmin(auth)) return true;
  const ids=scopedBranchIds(auth);
  if(!ids||!ids.length) return false;
  return ids.includes(Number(branchId));
}
function userInScope(auth,db,targetUser){
  if(!auth||!targetUser) return false;
  if(isSuperAdmin(auth)) return true;
  if(Number(targetUser.id)===Number(auth.user.id)) return true;
  if(isSubAdmin(auth)){
    if(isSuperAdminRole(db,targetUser.roleId)||isSubAdminRole(db,targetUser.roleId)) return false;
    if(Number(targetUser.managedByUserId)===Number(auth.user.id)) return true;
    return false;
  }
  return Number(targetUser.managedByUserId)===Number(auth.user.id);
}
function filterByBranchScope(auth,list,key='branchId'){
  if(!auth||isSuperAdmin(auth)) return list||[];
  const ids=new Set(scopedBranchIds(auth)||[]);
  const ownerId=isSubAdmin(auth)?Number(auth.user.id):Number(auth.user.managedByUserId||0);
  return (list||[]).filter(x=>ids.has(Number(x[key]))||(ownerId&&Number(x.managedByUserId)===ownerId));
}

function filterPaymentsByScope(auth,list){
  if(!auth||isSuperAdmin(auth)) return list||[];
  const ids=new Set(scopedBranchIds(auth)||[]);
  const ownerId=isSubAdmin(auth)?Number(auth.user.id):Number(auth.user.managedByUserId||0);
  return (list||[]).filter(p=>Number(p.managedByUserId)===ownerId||[
    p.branchId,
    p.ticketBranchId,
    p.paidAtBranchId
  ].some(v=>ids.has(Number(v))));
}
function vf224StableBranchName(branch,id){
  const numericId=Number(branch&&branch.id!==undefined?branch.id:id);
  const text=String(branch&&((branch.name||branch.code))||'').trim();
  if(text) return text;
  if(numericId===1) return 'Banca Principal';
  return Number.isFinite(numericId)&&numericId>0?'Banca '+numericId:'Banca';
}
function financialMonitoringSnapshot(db,auth,query={}){
  const from=String(query.from||'').trim();
  const to=String(query.to||'').trim();
  const inRange=(value)=>{
    const day=systemDateKey(value,db);
    if(from&&day<from) return false;
    if(to&&day>to) return false;
    return true;
  };
  const tickets=filterByBranchScope(auth,[...(db.tickets||[])]).filter(t=>inRange(t.createdAt));
  const payments=filterPaymentsByScope(auth,[...(db.payments||[])]).filter(p=>inRange(p.createdAt));
  const ticketById=new Map(tickets.map(t=>[String(t.id),t]));
  const ticketByCode=new Map(tickets.map(t=>[String(t.code||''),t]));
  const allTicketById=new Map((db.tickets||[]).map(t=>[String(t.id),t]));
  const allTicketByCode=new Map((db.tickets||[]).map(t=>[String(t.code||''),t]));
  const paymentSumByTicket=new Map();
  for(const p of payments){
    const key=String(p.ticketId||p.code||'');
    paymentSumByTicket.set(key,(paymentSumByTicket.get(key)||0)+Number(p.amount||0));
  }
  const paymentSumForTicket=(t)=>{
    let n=0;
    for(const p of payments){
      if(String(p.ticketId||'')===String(t.id)||String(p.code||'')===String(t.code||'')) n+=Number(p.amount||0);
    }
    return n;
  };
  const orphanPayments=payments.filter(p=>!allTicketById.has(String(p.ticketId||''))&&!allTicketByCode.has(String(p.code||'')));
  const paymentMismatch=[];
  const paidOverPrize=[];
  const canceledWithPayments=[];
  const winnerPending=[];
  for(const t of tickets){
    const sum=paymentSumForTicket(t);
    const paid=Number(t.paidAmount||0);
    const prize=Number(t.prize||0);
    if(Math.abs(sum-paid)>0.009) paymentMismatch.push({code:t.code,ticketId:t.id,paidAmount:paid,paymentSum:sum,difference:sum-paid,status:t.status});
    if(paid-prize>0.009) paidOverPrize.push({code:t.code,prize,paidAmount:paid,excess:paid-prize,status:t.status});
    if(['ANULADO','CANCELADO'].includes(String(t.status||'').toUpperCase())&&sum>0) canceledWithPayments.push({code:t.code,status:t.status,paymentSum:sum});
    const pending=Math.max(0,prize-paid);
    if(String(t.status||'').toUpperCase()==='GANADOR'&&pending>0) winnerPending.push({code:t.code,prize,paidAmount:paid,pending});
  }
  const clientGroups=new Map();
  for(const t of tickets){
    const id=String(t.clientSaleId||'').trim();
    if(!id) continue;
    if(!clientGroups.has(id)) clientGroups.set(id,[]);
    clientGroups.get(id).push(t);
  }
  const duplicateClientSaleIds=[...clientGroups.entries()].filter(([,rows])=>rows.length>1).map(([clientSaleId,rows])=>({clientSaleId,count:rows.length,codes:rows.map(t=>t.code)}));
  const crossBranchPayments=payments.filter(p=>Number(p.paidAtBranchId||p.branchId)!==Number(p.ticketBranchId||p.branchId));
  const branches=filterByBranchScope(auth,db.branches||[],'id');
  const byBranch=branches.map(branch=>{
    const branchTickets=tickets.filter(t=>Number(t.branchId)===Number(branch.id));
    const paidHere=payments.filter(p=>Number(p.paidAtBranchId||p.branchId)===Number(branch.id));
    return {
      branchId:branch.id,branch:vf224StableBranchName(branch,branch.id),
      tickets:branchTickets.length,
      sold:branchTickets.reduce((a,t)=>a+ticketSold(t),0),
      prizes:branchTickets.reduce((a,t)=>a+ticketPrize(t),0),
      paidAtBranch:paidHere.reduce((a,p)=>a+Number(p.amount||0),0),
      crossBranchPaid:paidHere.filter(p=>Number(p.ticketBranchId||p.branchId)!==Number(branch.id)).reduce((a,p)=>a+Number(p.amount||0),0)
    };
  });
  const anomalyCounts={
    orphanPayments:orphanPayments.length,
    paymentMismatch:paymentMismatch.length,
    paidOverPrize:paidOverPrize.length,
    canceledWithPayments:canceledWithPayments.length,
    duplicateClientSaleIds:duplicateClientSaleIds.length
  };
  const anomalyTotal=Object.values(anomalyCounts).reduce((a,n)=>a+Number(n||0),0);
  return {
    generatedAt:now(),filters:{from,to},
    summary:{
      tickets:tickets.length,
      sold:tickets.reduce((a,t)=>a+ticketSold(t),0),
      prizes:tickets.reduce((a,t)=>a+ticketPrize(t),0),
      paid:payments.reduce((a,p)=>a+Number(p.amount||0),0),
      pendingPrizes:winnerPending.reduce((a,x)=>a+Number(x.pending||0),0),
      crossBranchPayments:crossBranchPayments.length,
      anomalies:anomalyTotal,
      integrityScore:Math.max(0,100-(anomalyTotal*5))
    },
    byBranch,
    anomalyCounts,
    anomalies:{
      orphanPayments:orphanPayments.slice(0,50),
      paymentMismatch:paymentMismatch.slice(0,50),
      paidOverPrize:paidOverPrize.slice(0,50),
      canceledWithPayments:canceledWithPayments.slice(0,50),
      duplicateClientSaleIds:duplicateClientSaleIds.slice(0,50)
    },
    winnerPending:winnerPending.slice(0,50),
    crossBranchPayments:crossBranchPayments.slice(0,50)
  };
}

function scopedBootstrap(db,auth,req=null){
  if(!auth||isSuperAdmin(auth)) return null;
  const local=h43LocalScope(db,auth,req);
  if(local){
    if(!local.ok)return {users:[auth.user],branches:[],devices:[],tickets:[],results:[],payments:[],sessions:[],audit:[],cashMovements:[],cashSessions:[],customers:[],dailyClosures:[],printers:[],printQueue:[],specialLimits:[],localDeviceOnly:true,localDeviceError:local};
    const allowed=new Set(effectiveLotteriesForAuth(db,auth,{includeInactive:true}).map(l=>Number(l.id)));
    return {users:[auth.user],branches:local.branch?[local.branch]:[],devices:[local.device],tickets:local.tickets,results:(db.results||[]).filter(r=>allowed.has(Number(r.lotteryId))),payments:local.payments,sessions:(db.sessions||[]).filter(x=>Number(x.userId)===Number(auth.user.id)),audit:[],cashMovements:[],cashSessions:[],customers:scopedCustomerList(db,auth,local.tickets),dailyClosures:[],printers:(db.printers||[]).filter(p=>Number(p.deviceId)===Number(local.device.id)||Number(p.branchId)===Number(local.device.branchId)),printQueue:[],specialLimits:scopedSpecialLimits(db,auth),localDeviceOnly:true,localDevice:local.device};
  }
  const branchIds=scopedBranchIds(auth)||[];
  const branchSet=new Set(branchIds.map(Number));
  const ownerId=isSubAdmin(auth)?Number(auth.user.id):Number(auth.user.managedByUserId||0);
  const users=(db.users||[]).filter(u=>userInScope(auth,db,u));
  const userSet=new Set(users.map(u=>Number(u.id)));
  const owned=(row)=>ownerId&&Number(row?.managedByUserId)===ownerId;
  const branches=(db.branches||[]).filter(b=>branchSet.has(Number(b.id))||owned(b));
  const devices=(db.devices||[]).filter(d=>branchSet.has(Number(d.branchId))||userSet.has(Number(d.userId))||owned(d));
  const tickets=(db.tickets||[]).filter(t=>branchSet.has(Number(t.branchId))||userSet.has(Number(t.userId))||owned(t));
  const allowedLotteryIds=new Set(effectiveLotteriesForAuth(db,auth,{includeInactive:true}).map(l=>Number(l.id)));
  const results=(db.results||[]).filter(r=>allowedLotteryIds.has(Number(r.lotteryId)));
  const payments=filterPaymentsByScope(auth,db.payments||[]);
  const sessions=(db.sessions||[]).filter(s=>userSet.has(Number(s.userId)));
  const names=new Set(users.map(u=>String(u.username||'')));
  const audit=(db.audit||[]).filter(a=>names.has(String(a.user||a.username||''))||owned(a));
  const cashMovements=(db.cashMovements||[]).filter(m=>branchSet.has(Number(m.branchId))||userSet.has(Number(m.userId))||owned(m));
  const cashSessions=(db.cashSessions||[]).filter(x=>branchSet.has(Number(x.branchId))||userSet.has(Number(x.userId))||owned(x));
  const customers=scopedCustomerList(db,auth,tickets);
  const dailyClosures=(db.dailyClosures||[]).filter(c=>branchSet.has(Number(c.branchId))||owned(c));
  const printers=(db.printers||[]).filter(p=>branchSet.has(Number(p.branchId))||owned(p));
  const printerIds=new Set(printers.map(p=>Number(p.id)));
  const printQueue=(db.printQueue||[]).filter(q=>printerIds.has(Number(q.printerId))||branchSet.has(Number(q.branchId))||owned(q));
  const specialLimits=scopedSpecialLimits(db,auth);
  return {users,branches,devices,tickets,results,payments,sessions,audit,cashMovements,cashSessions,customers,dailyClosures,printers,printQueue,specialLimits};
}
function normalizeAdminGrants(grants,roleId){
  const list=Array.isArray(grants)?grants.map(String).filter(Boolean):[];
  if(list.length) return [...new Set(list)];
  if(Number(roleId)===3) return [...SUBADMIN_PERMISSIONS];
  return [];
}
const ADMIN_SERVICE_DEFS=[
  {key:'dashboard',perm:'dashboard:read',label:'Dashboard',group:'Panel',tab:'dashboard'},
  {key:'control',perm:'devices:read',label:'Centro de control',group:'Panel',tab:'control'},
  {key:'subadmins',perm:'*',label:'Subadministradores',group:'Panel',tab:'subadmins',masterOnly:true},
  {key:'seguridad',perm:'*',label:'Seguridad Master',group:'Sistema',tab:'seguridad',masterOnly:true},
  {key:'usuarios',perm:'users:read',label:'Usuarios',group:'Personal',tab:'usuarios'},
  {key:'lotuser',perm:'users:update',label:'Loterías por vendedor',group:'Personal',tab:'lotuser'},
  {key:'bancas',perm:'branches:read',label:'Bancas',group:'Operación',tab:'bancas'},
  {key:'dispositivos',perm:'devices:read',label:'Dispositivos APK',group:'Operación',tab:'dispositivos'},
  {key:'loterias',perm:'lotteries:read',label:'Loterías',group:'Operación',tab:'loterias'},
  {key:'horarios',perm:'schedules:read',label:'Horarios',group:'Operación',tab:'horarios'},
  {key:'ventas',perm:'sales:create',label:'Ventas',group:'Ventas',tab:'ventas'},
  {key:'tickets',perm:'tickets:read',label:'Tickets',group:'Ventas',tab:'tickets'},
  {key:'validar',perm:'tickets:read',label:'Validar tickets',group:'Ventas',tab:'validar'},
  {key:'premios',perm:'tickets:pay',label:'Premios',group:'Ventas',tab:'premios'},
  {key:'resultados',perm:'results:read',label:'Resultados',group:'Resultados',tab:'resultados'},
  {key:'fuentes',perm:'resultSources:read',label:'Fuentes resultados',group:'Resultados',tab:'fuentes',masterOnly:true},
  {key:'monitoreo',perm:'reports:read',label:'Monitoreo',group:'Reportes',tab:'monitoreo'},
  {key:'reportes',perm:'reports:read',label:'Reportes',group:'Reportes',tab:'reportes'},
  {key:'caja',perm:'payments:read',label:'Caja',group:'Reportes',tab:'caja'},
  {key:'cierre',perm:'reports:read',label:'Cierre diario',group:'Reportes',tab:'cierre'},
  {key:'auditoria',perm:'audit:read',label:'Auditoría',group:'Sistema',tab:'auditoria'},
  {key:'superpale',perm:'settings:update',label:'Súper Palé',group:'Config',tab:'superpale'},
  {key:'limites',perm:'settings:update',label:'Límites de venta',group:'Config',tab:'limites'},
  {key:'ticketdiseno',perm:'settings:update',label:'Diseño ticket',group:'Config',tab:'ticketdiseno'},
  {key:'diseno',perm:'settings:update',label:'Diseños visuales',group:'Config',tab:'diseno',masterOnly:true},
  {key:'impresion',perm:'printers:read',label:'Impresión',group:'Config',tab:'impresion'},
  {key:'syncapk',perm:'sync:admin',label:'Sync APK',group:'Sistema',tab:'syncapk'},
  {key:'clientes',perm:'users:read',label:'Clientes',group:'Ventas',tab:'clientes'},
  {key:'roles',perm:'roles:read',label:'Ver roles',group:'Sistema',tab:'roles',masterOnly:true},
  {key:'users_create',perm:'users:create',label:'Crear usuarios',group:'Permisos extra',tab:null},
  {key:'users_edit',perm:'users:update',label:'Editar/bloquear usuarios',group:'Permisos extra',tab:null},
  {key:'devices_manage',perm:'devices:create',label:'Registrar dispositivos',group:'Permisos extra',tab:null},
  {key:'devices_repair',perm:'devices:repair',label:'Reparar sus dispositivos registrados',group:'Permisos extra',tab:null,defaultEnabled:false},
  {key:'branches_create',perm:'branches:create',label:'Crear bancas',group:'Permisos extra',tab:null},
  {key:'remote_block',perm:'apk:remote-block',label:'Bloqueo remoto APK',group:'Permisos extra',tab:null},
];

const ADMIN_DESIGN_TEMPLATE_VERSION=3;
const DEFAULT_ADMIN_DESIGN_TEMPLATES=[
  {id:'master-noche',name:'Master Noche Azul',scope:'master',builtIn:true,accent:'#38bdf8',accent2:'#2563eb',side:'#071426',main:'#07111f',card:'#101d34',soft:'#dbeafe',text:'#eef6ff',border:'#28415f',buttonText:'#ffffff',logoText:'LIZLOTTERY MASTER',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:12,uiScale:100,navWidth:245},
  {id:'master-claro',name:'Master Ejecutivo Claro',scope:'master',builtIn:true,accent:'#2563eb',accent2:'#1d4ed8',side:'#eaf1ff',main:'#f5f8ff',card:'#ffffff',soft:'#0f172a',text:'#0f172a',border:'#bfdbfe',buttonText:'#ffffff',logoText:'LIZLOTTERY MASTER',logoUrl:'',backgroundImage:'',borderRadius:14,buttonRadius:10,uiScale:100,navWidth:245},
  {id:'sub-violeta',name:'Subadministrador Violeta',scope:'subadmin',builtIn:true,accent:'#a855f7',accent2:'#7c3aed',side:'#1b1030',main:'#120b22',card:'#21143a',soft:'#ede9fe',text:'#f8f5ff',border:'#6d28d9',buttonText:'#ffffff',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:12,uiScale:100,navWidth:238},
  {id:'sub-esmeralda',name:'Subadministrador Esmeralda',scope:'subadmin',builtIn:true,accent:'#10b981',accent2:'#047857',side:'#06251b',main:'#031a13',card:'#0b3023',soft:'#d1fae5',text:'#ecfdf5',border:'#047857',buttonText:'#ffffff',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:12,uiScale:100,navWidth:238},
  {id:'sub-naranja',name:'Subadministrador Naranja',scope:'subadmin',builtIn:true,accent:'#f97316',accent2:'#c2410c',side:'#301407',main:'#211006',card:'#3b1a0a',soft:'#ffedd5',text:'#fff7ed',border:'#c2410c',buttonText:'#ffffff',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:18,buttonRadius:14,uiScale:100,navWidth:238},
  {id:'sub-petroleo',name:'Subadministrador Azul Petróleo',scope:'subadmin',builtIn:true,accent:'#06b6d4',accent2:'#0e7490',side:'#06242c',main:'#041a20',card:'#0b303a',soft:'#cffafe',text:'#ecfeff',border:'#0e7490',buttonText:'#ffffff',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:14,buttonRadius:10,uiScale:100,navWidth:238},
  {id:'sub-grafito',name:'Subadministrador Grafito',scope:'subadmin',builtIn:true,accent:'#94a3b8',accent2:'#475569',side:'#10141c',main:'#0b0f16',card:'#18202d',soft:'#e2e8f0',text:'#f8fafc',border:'#475569',buttonText:'#ffffff',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:10,buttonRadius:8,uiScale:100,navWidth:238}

  ,{id:'sistema-azul-cielo',name:'Elegante · Azul Ejecutivo',scope:'both',builtIn:true,accent:'#1D6FA5',accent2:'#174F7A',side:'#EFF6FB',main:'#F4F7FA',card:'#FFFFFF',soft:'#607286',text:'#172A3A',border:'#D3DFE9',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245}
  ,{id:'sistema-verde-menta',name:'Elegante · Menta Premium',scope:'both',builtIn:true,accent:'#1F7A5A',accent2:'#145C44',side:'#EDF7F2',main:'#F5F8F6',card:'#FFFFFF',soft:'#5F756B',text:'#19372C',border:'#D3E4DB',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245}
  ,{id:'sistema-lavanda',name:'Elegante · Lavanda Suave',scope:'both',builtIn:true,accent:'#6C5BB8',accent2:'#4E3E91',side:'#F1EEF9',main:'#F7F6FA',card:'#FFFFFF',soft:'#716B80',text:'#312B42',border:'#DDD7EC',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:17,buttonRadius:12,uiScale:100,navWidth:245}
  ,{id:'sistema-arena-crema',name:'Elegante · Arena Natural',scope:'both',builtIn:true,accent:'#9A5B2A',accent2:'#73411D',side:'#F5F0E8',main:'#FAF8F4',card:'#FFFFFF',soft:'#74685B',text:'#3C332C',border:'#E4D9CA',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245}
  ,{id:'sistema-turquesa',name:'Elegante · Turquesa Profesional',scope:'both',builtIn:true,accent:'#157A78',accent2:'#0F5A59',side:'#EAF6F5',main:'#F3F8F8',card:'#FFFFFF',soft:'#5C7475',text:'#183536',border:'#D1E5E3',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245}
  ,{id:'sistema-rosa-perla',name:'Elegante · Rosa Perla',scope:'both',builtIn:true,accent:'#A23F68',accent2:'#782D4D',side:'#F8EEF2',main:'#FBF8FA',card:'#FFFFFF',soft:'#78656E',text:'#402D36',border:'#E8D6DE',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:17,buttonRadius:12,uiScale:100,navWidth:245}
  ,{id:'sistema-blanco-contraste',name:'Elegante · Blanco Perla',scope:'both',builtIn:true,accent:'#2E637A',accent2:'#1E485A',side:'#F6F8FA',main:'#F2F5F7',card:'#FFFFFF',soft:'#60717D',text:'#1F303B',border:'#D8E0E6',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:15,buttonRadius:10,uiScale:100,navWidth:245}
  ,{id:'sistema-gris-moderno',name:'Elegante · Gris Moderno',scope:'both',builtIn:true,accent:'#475569',accent2:'#273444',side:'#EEF1F4',main:'#F5F6F8',card:'#FFFFFF',soft:'#66717C',text:'#202A34',border:'#D6DCE2',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:14,buttonRadius:10,uiScale:100,navWidth:245}
  ,{id:'sistema-navidad-elegante',name:'Temporada · Navidad Elegante',scope:'both',builtIn:true,accent:'#971E32',accent2:'#17563A',side:'#F5F3EC',main:'#FAF8F3',card:'#FFFFFF',soft:'#6D655C',text:'#2E2925',border:'#DCCDA6',buttonText:'#FFFFFF',logoText:'LIZLOTTERY · NAVIDAD',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245}
  ,{id:'sistema-ano-nuevo-elegante',name:'Temporada · Año Nuevo Elegante',scope:'both',builtIn:true,accent:'#806013',accent2:'#142E4A',side:'#F1F4F8',main:'#F7F8FA',card:'#FFFFFF',soft:'#626D78',text:'#18283A',border:'#D4DCE5',buttonText:'#FFFFFF',logoText:'LIZLOTTERY · AÑO NUEVO',logoUrl:'',backgroundImage:'',borderRadius:15,buttonRadius:10,uiScale:100,navWidth:245}
];
const LEGACY_ADMIN_THEME_DESIGN={violeta:'sub-violeta',esmeralda:'sub-esmeralda',naranja:'sub-naranja',petroleo:'sub-petroleo',master:'master-noche'};
function adminDesignText(value,max=200){return String(value??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max)}
function adminDesignColor(value,fallback){const x=String(value||'').trim();return /^#[0-9a-f]{6}$/i.test(x)?x:fallback}
function adminDesignUrl(value){const x=adminDesignText(value,1500);if(!x)return '';if(/^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(x))return x.slice(0,350000);try{const u=new URL(x);return ['http:','https:'].includes(u.protocol)?u.toString().slice(0,1500):''}catch{return ''}}
function normalizeAdminDesignTemplate(value={},fallback={}){
  const base={...fallback,...(value&&typeof value==='object'?value:{})};
  const scope=['master','subadmin','both'].includes(String(base.scope||'').toLowerCase())?String(base.scope).toLowerCase():'subadmin';
  return {
    id:adminDesignText(base.id||fallback.id||'',80).toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,''),
    name:adminDesignText(base.name||fallback.name||'Diseño',80)||'Diseño',scope,builtIn:base.builtIn===true,
    accent:adminDesignColor(base.accent,fallback.accent||'#38bdf8'),accent2:adminDesignColor(base.accent2,fallback.accent2||'#2563eb'),
    side:adminDesignColor(base.side,fallback.side||'#071426'),main:adminDesignColor(base.main,fallback.main||'#07111f'),card:adminDesignColor(base.card,fallback.card||'#101d34'),
    soft:adminDesignColor(base.soft,fallback.soft||'#dbeafe'),text:adminDesignColor(base.text,fallback.text||'#eef6ff'),border:adminDesignColor(base.border,fallback.border||'#28415f'),buttonText:adminDesignColor(base.buttonText,fallback.buttonText||'#ffffff'),
    logoText:adminDesignText(base.logoText||fallback.logoText||'LIZLOTTERY',80),logoUrl:adminDesignUrl(base.logoUrl),backgroundImage:adminDesignUrl(base.backgroundImage),
    borderRadius:Math.max(4,Math.min(36,Number(base.borderRadius||fallback.borderRadius||16))),buttonRadius:Math.max(2,Math.min(30,Number(base.buttonRadius||fallback.buttonRadius||12))),
    uiScale:Math.max(80,Math.min(125,Number(base.uiScale||fallback.uiScale||100))),navWidth:Math.max(205,Math.min(330,Number(base.navWidth||fallback.navWidth||240))),
    updatedAt:base.updatedAt||null,updatedBy:adminDesignText(base.updatedBy||'',80),createdAt:base.createdAt||null,createdBy:adminDesignText(base.createdBy||'',80),version:ADMIN_DESIGN_TEMPLATE_VERSION
  };
}
function ensureAdminDesignSettings(db){
  db.settings ||= {};
  const incoming=Array.isArray(db.settings.adminDesignTemplates)?db.settings.adminDesignTemplates:[];
  const byId=new Map();
  for(const def of DEFAULT_ADMIN_DESIGN_TEMPLATES) byId.set(def.id,normalizeAdminDesignTemplate(def,def));
  for(const raw of incoming){const id=String(raw?.id||'');const builtIn=DEFAULT_ADMIN_DESIGN_TEMPLATES.find(x=>x.id===id);const fallback=byId.get(id)||DEFAULT_ADMIN_DESIGN_TEMPLATES.find(x=>x.scope===raw?.scope)||DEFAULT_ADMIN_DESIGN_TEMPLATES[2];const source=builtIn&&Number(raw?.version||0)<ADMIN_DESIGN_TEMPLATE_VERSION?{...raw,...builtIn,id:builtIn.id,builtIn:true,createdAt:raw?.createdAt||builtIn.createdAt||null,createdBy:raw?.createdBy||builtIn.createdBy||''}:raw;const item=normalizeAdminDesignTemplate(source,fallback);if(item.id)byId.set(item.id,item)}
  db.settings.adminDesignTemplates=[...byId.values()];
  const masterId=String(db.settings.masterAdminDesignId||'master-noche');
  db.settings.masterAdminDesignId=db.settings.adminDesignTemplates.some(x=>x.id===masterId)?masterId:'master-noche';
  for(const user of (db.users||[])){
    if(isSubAdminRole(db,user.roleId)){
      const legacy=LEGACY_ADMIN_THEME_DESIGN[normalizeSubAdminTheme(user.adminTheme)]||'sub-violeta';
      const wanted=String(user.adminDesignId||legacy);
      user.adminDesignId=db.settings.adminDesignTemplates.some(x=>x.id===wanted&&['subadmin','both'].includes(x.scope))?wanted:legacy;
    }else if(isSuperAdminRole(db,user.roleId)) user.adminDesignId=db.settings.masterAdminDesignId;
  }
  return db.settings.adminDesignTemplates;
}
function adminDesignById(db,id){ensureAdminDesignSettings(db);return (db.settings.adminDesignTemplates||[]).find(x=>String(x.id)===String(id))||null}
function effectiveAdminDesign(db,user){
  ensureAdminDesignSettings(db);
  const master=user&&isSuperAdminRole(db,user.roleId);
  const wanted=master?db.settings.masterAdminDesignId:(user?.adminDesignId||LEGACY_ADMIN_THEME_DESIGN[normalizeSubAdminTheme(user?.adminTheme)]||'sub-violeta');
  const design=adminDesignById(db,wanted)||adminDesignById(db,master?'master-noche':'sub-violeta');
  return design?{...design}:null;
}
function uniqueAdminDesignId(db,name){const base=(adminDesignText(name,50)||'diseno').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'diseno';let id=base,n=2;while(adminDesignById(db,id)){id=`${base}-${n++}`}return id}

const SUBADMIN_THEME_KEYS=new Set(['violeta','esmeralda','naranja','petroleo']);
function normalizeSubAdminTheme(value){
  const key=String(value||'violeta').trim().toLowerCase();
  return SUBADMIN_THEME_KEYS.has(key)?key:'violeta';
}
function validSubAdminServiceKeys(){
  return new Set(ADMIN_SERVICE_DEFS.filter(d=>!d.masterOnly).map(d=>String(d.key)));
}
function normalizeSubAdminServiceKeys(keys,legacyGrants,roleId=3){
  const valid=validSubAdminServiceKeys();
  const incoming=Array.isArray(keys)?keys.map(String).filter(k=>valid.has(k)):[];
  if(incoming.length) return [...new Set(incoming)];
  const legacy=new Set(Array.isArray(legacyGrants)?legacyGrants.map(String):[]);
  const derived=ADMIN_SERVICE_DEFS.filter(d=>!d.masterOnly&&legacy.has(String(d.perm))).map(d=>String(d.key));
  if(derived.length) return [...new Set(derived)];
  if(Number(roleId)===3) return valid.has('dashboard')?['dashboard']:[];
  return [];
}
function permissionsForSubAdminServiceKeys(keys){
  const selected=new Set(normalizeSubAdminServiceKeys(keys,[],0));
  const perms=ADMIN_SERVICE_DEFS.filter(d=>!d.masterOnly&&selected.has(String(d.key))).map(d=>String(d.perm)).filter(Boolean);
  const implied={
    users_create:['users:create'],
    users_edit:['users:update'],
    devices_manage:['devices:create','devices:update'],
    devices_repair:['devices:repair'],
    branches_create:['branches:create','branches:update'],
    remote_block:['apk:remote-block']
  };
  for(const key of selected) for(const perm of (implied[key]||[])) perms.push(perm);
  return [...new Set(perms)];
}
function subAdminHasService(auth,key){
  if(!auth||isSuperAdmin(auth)) return true;
  if(!isSubAdmin(auth)) return false;
  const keys=new Set(normalizeSubAdminServiceKeys(auth.user?.adminServiceKeys,auth.user?.adminGrants,auth.user?.roleId));
  return keys.has(String(key));
}
function subAdminHasAnyService(auth,keys){
  return (keys||[]).some(key=>subAdminHasService(auth,key));
}
function subAdminDenied(res,key){
  send(res,403,{ok:false,code:'MASTER_SERVICE_BLOCKED',service:key,message:'Esta opción fue bloqueada por el Administrador Master.'});
  return false;
}
function requireSubAdminService(auth,res,key){
  if(!isSubAdmin(auth)||subAdminHasService(auth,key)) return true;
  return subAdminDenied(res,key);
}
function serviceGateForRequest(pathname,method){
  const p=String(pathname||'');
  const m=String(method||'GET').toUpperCase();
  if(p==='/api/bootstrap'||p==='/api/auth/me'||p==='/api/auth/logout') return null;
  if(/^\/api\/users\/\d+\/lotteries$/.test(p)) return ['lotuser'];
  if(p==='/api/users'||/^\/api\/users\//.test(p)) return ['usuarios'];
  if(p==='/api/customers'||/^\/api\/customers\//.test(p)) return ['clientes'];
  if(p==='/api/branches'||/^\/api\/branches\//.test(p)) return ['bancas'];
  if(p==='/api/devices'||/^\/api\/devices\//.test(p)||p==='/api/devices/manage-state') return ['dispositivos','control'];
  if(p==='/api/lotteries'||/^\/api\/lotteries\//.test(p)) return ['loterias'];
  if(p==='/api/schedules'||/^\/api\/schedules\//.test(p)) return ['horarios'];
  if(p==='/api/result-sources'||/^\/api\/result-sources\//.test(p)) return ['fuentes'];
  if(p==='/api/results'||/^\/api\/results\//.test(p)) return ['resultados'];
  if(p==='/api/special-limits'||/^\/api\/special-limits\//.test(p)) return ['limites'];
  if(p==='/api/printers'||/^\/api\/printers\//.test(p)||p.startsWith('/api/print-')) return ['impresion'];
  if(p==='/api/audit'||p.startsWith('/api/audit/')) return ['auditoria'];
  if(p==='/api/daily-closures'||p.startsWith('/api/daily-closures/')) return ['cierre'];
  if(p.startsWith('/api/cash')||p.startsWith('/api/payments')) return ['caja','premios'];
  if(p.startsWith('/api/reports/')) return ['reportes','monitoreo','cierre'];
  if(p.startsWith('/api/apk/')||p.startsWith('/api/sync')) return ['syncapk','dispositivos'];
  if(p==='/api/tickets'&&m==='POST') return ['ventas'];
  if(p.startsWith('/api/tickets')) return ['tickets','validar','premios','ventas','monitoreo','reportes'];
  return null;
}
function requiredSettingsServiceKeys(body){
  const keys=Object.keys(body||{});
  const needed=new Set();
  const has=(names)=>names.some(name=>keys.includes(name));
  if(has(['superPalePairs','superPaleBlockedPairs'])) needed.add('superpale');
  if(has(['limits','salesPermissions'])) needed.add('limites');
  if(has(['ticketFooter','ticketHeaderTitle','ticketLogoText','ticketAddress','ticketPhone','ticketWidth','ticketSeparator','ticketSeparatorCompact','ticketReviewMessage','ticketShowCustomer','ticketShowValidation','ticketShowQrText','ticketCopies','ticketCompactFormat','ticketFontSize','ticketPrintFontSize','ticketFontSizes'])) needed.add('ticketdiseno');
  if(has(['primaryColor','bgColor','cardColor','textColor','keyColor','uiScale','keyboardHeight','keyboardFontSize','previewHeight','borderRadius','maxWidth','lotteryColumns','buttonFontSize','showSubTitle','keyRoundness','brandTitle','buttonSpacing','inputHeight','posTheme','presetName'])) needed.add('diseno');
  if(has(['printerMode'])) needed.add('impresion');
  if(!needed.size) needed.add('diseno');
  return [...needed];
}
function adminTabPerm(tab){
  const d=ADMIN_SERVICE_DEFS.find(x=>x.tab===tab);
  return d?.perm||null;
}
function isSuperAdmin(auth){
  if(!auth) return false;
  if((auth.role?.permissions||[]).includes('*')) return true;
  if(Number(auth.user?.roleId)===1) return true;
  return String(auth.role?.code||'').toLowerCase()==='admin';
}
function isSubAdmin(auth){
  if(!auth || isSuperAdmin(auth)) return false;
  return Number(auth.user?.roleId)===3 || String(auth.role?.code||'').toLowerCase()==='subadmin';
}
function isProtectedAdminUser(user){ return Number(user?.id)===1; }

function paymentScopeDecision(auth,db,ticket){
  const payerBranchId=Number(auth?.user?.branchId||ticket?.branchId||1);
  const sameScope=filterByBranchScope(auth,[ticket]).length>0;
  if(sameScope) return {ok:true,crossBranch:Number(ticket?.branchId)!==payerBranchId,payerBranchId};
  if(isSuperAdmin(auth)) return {ok:true,crossBranch:true,payerBranchId};
  const payerBranch=(db.branches||[]).find(b=>Number(b.id)===payerBranchId);
  if(payerBranch?.canPayOtherBranches===true) return {ok:true,crossBranch:true,payerBranchId};
  return {ok:false,crossBranch:true,payerBranchId};
}
function isSuperAdminRole(db,roleId){
  const role=roleById(db,roleId);
  if(!role) return false;
  if((role.permissions||[]).includes('*')) return true;
  return Number(role.id)===1 || String(role.code||'').toLowerCase()==='admin';
}
function canAssignRole(auth,db,targetRoleId){
  if(isSuperAdmin(auth)) return true;
  if(isSubAdmin(auth)) return Number(targetRoleId)===2;
  return false;
}
function assertBranchScope(auth,db,branchId,res){
  if(branchInScope(auth,db,branchId)) return true;
  send(res,403,{ok:false,code:'BRANCH_OUT_OF_SCOPE',message:'Banca fuera de su territorio asignado'});
  return false;
}
function resolveOrCreateBranchByName(db,auth,name){
  const n=String(name||'').trim();
  if(!n) return null;
  const found=(db.branches||[]).find(b=>String(b.name||'').trim().toLowerCase()===n.toLowerCase());
  if(found){
    if(!branchInScope(auth,db,found.id)) return null;
    return Number(found.id);
  }
  if(!hasPerm(auth,'branches:create')) return null;
  if(isSubAdmin(auth)){
    const state=subAdminLimitState(db,auth)?.branches;
    if(state&&!state.unlimited&&state.used>=state.limit) return null;
  }
  const item={id:uid(),name:n,code:('B'+uid()),active:true,address:'',phone:'',commissionPercent:0,canPayOtherBranches:false,managedByUserId:isSubAdmin(auth)?auth.user.id:null,createdAt:now()};
  db.branches.push(item);
  if(isSubAdmin(auth)){
    auth.user.branchIds=[...(auth.user.branchIds||[auth.user.branchId]).map(Number),Number(item.id)];
    auth.user.branchId=auth.user.branchIds[0]||Number(item.id);
    const dbUser=db.users.find(x=>Number(x.id)===Number(auth.user.id));
    if(dbUser){ dbUser.branchIds=auth.user.branchIds; dbUser.branchId=auth.user.branchId; }
  }
  audit(db,'BRANCH_CREATE',item.name,auth.user.username);
  return Number(item.id);
}
function assertCanManageUser(auth,db,targetUser,res){
  if(!targetUser) return true;
  if(isProtectedAdminUser(targetUser) && !isSuperAdmin(auth)){
    send(res,403,{ok:false,code:'PROTECTED_USER',message:'No puedes modificar al administrador principal (Master)'});
    return false;
  }
  if(!userInScope(auth,db,targetUser)){
    send(res,403,{ok:false,code:'OUT_OF_SCOPE',message:'Este usuario no pertenece a su perfil o territorio'});
    return false;
  }
  if(isSubAdmin(auth) && isSubAdminRole(db,targetUser.roleId) && Number(targetUser.id)!==Number(auth.user.id)){
    send(res,403,{ok:false,code:'ROLE_ESCALATION',message:'No puedes gestionar otros sub-administradores'});
    return false;
  }
  return true;
}
const SUBADMIN_PERMISSIONS=[
  'dashboard:read','users:read','users:create','users:update','roles:read',
  'branches:read','branches:create','branches:update',
  'devices:read','devices:create','devices:update','devices:repair',
  'lotteries:read','lotteries:create','lotteries:update',
  'schedules:read','schedules:update',
  'sales:create','tickets:read','tickets:update','tickets:cancel','tickets:duplicate',
  'results:read','results:create','tickets:pay','payments:read',
  'reports:read','settings:update','audit:read',
  'resultSources:read','resultSources:update',
  'printers:read','printers:update',
  'sync:admin','apk:remote-block'
];

const VISUAL_DESIGN_SETTING_KEYS=new Set(['primaryColor','bgColor','cardColor','textColor','keyColor','uiScale','keyboardHeight','keyboardFontSize','previewHeight','borderRadius','maxWidth','lotteryColumns','buttonFontSize','showSubTitle','keyRoundness','brandTitle','buttonSpacing','inputHeight','posTheme','presetName','apkLayoutMode']);

const SUPER_ONLY_SETTINGS_KEYS=new Set([
  'requireAuthorizedDevice','requireHardwareBinding',
  'offlinePolicy','offlineSalesEnabled','minimumApkVersion','apkRelease',
  'modulePermissions','requireTimeSync','maxClockSkewSeconds','requireMatchingTimeZone','clockSource','requireServerClockSync','maxServerClockAgeSeconds','systemTimeZone','systemUtcOffsetMinutes'
]);
function ensureSubAdminRole(db){
  db.roles ||= [];
  let role=db.roles.find(r=>Number(r.id)===3 || String(r.code||'').toLowerCase()==='subadmin');
  if(!role){
    role={id:3,name:'Sub Administrador',code:'subadmin',permissions:[...SUBADMIN_PERMISSIONS],active:true};
    db.roles.push(role);
    return;
  }
  role.id=3; role.name=role.name||'Sub Administrador'; role.code='subadmin'; role.active=role.active!==false;
  role.permissions=[...new Set([...(role.permissions||[]),...SUBADMIN_PERMISSIONS].filter(p=>p!=='*'))];
}
function requirePerm(req,res,db,perm){
  const auth=getAuth(req,db);
  if(!auth){send(res,401,{ok:false,message:'Sesión inválida o vencida'});return null;}
  if(rejectBlockedAuth(req,res,db,auth)) return null;
  const timeBlock=timeSyncBlockReason(db,req,{},false,auth);
  if(timeBlock){send(res,409,timeBlock);return null;}
  if(!hasPerm(auth,perm)){send(res,403,{ok:false,message:'No tienes permiso para esta acción'});return null;}
  return auth;
}

const GRANULAR_PERMISSION_DEFS=[
  {key:'vender',label:'Puede vender',group:'Ventas'},
  {key:'imprimir',label:'Puede imprimir',group:'Ventas'},
  {key:'pagar',label:'Puede pagar',group:'Ventas'},
  {key:'anular',label:'Puede anular',group:'Ventas'},
  {key:'modificarTicket',label:'Puede modificar ticket',group:'Ventas'},
  {key:'copiar',label:'Puede copiar',group:'Ventas'},
  {key:'reimprimir',label:'Puede reimprimir',group:'Ventas'},
  {key:'editarJugadas',label:'Puede editar jugadas',group:'Ventas'},
  {key:'ligar',label:'Puede usar Ligar',group:'Ventas'},
  {key:'reportes',label:'Puede ver reportes',group:'Consultas'},
  {key:'monitoreo',label:'Puede ver monitoreo',group:'Consultas'},
  {key:'sincronizar',label:'Puede sincronizar',group:'Sistema'},
  {key:'camara',label:'Puede usar cámara',group:'Herramientas'},
  {key:'qr',label:'Puede usar QR',group:'Herramientas'},
  {key:'offline',label:'Puede usar offline',group:'Sistema'},
  {key:'diseno',label:'Puede cambiar diseño',group:'Sistema'},
  {key:'cancelarPremios',label:'Puede cancelar premios',group:'Ventas'},
  {key:'apk',label:'Puede usar APK/POS',group:'Sistema'}
];
function defaultModulePermissions(overrides={}){
  return {
    vender:true, imprimir:true, pagar:false, anular:false, modificarTicket:false, copiar:true,
    reportes:false, monitoreo:false, sincronizar:false, camara:false, qr:false, offline:false,
    diseno:false, reimprimir:false, cancelarPremios:false, editarJugadas:false, ligar:false, apk:true,
    ...overrides
  };
}
function normalizeTicketPrintFontSize(v){
  const n = Number(v) || 0;
  if (n === 16) return 20;
  if ([18, 20, 22, 24, 26, 28].includes(n)) return n;
  if (n === 20 || n === 24 || n === 28) return n;
  return 24;
}
const TICKET_FONT_PART_KEYS = ['header', 'info', 'review', 'lotteries', 'plays', 'total', 'qr', 'footer'];
const TICKET_SECTION_MARKER = '\x1E';
function normalizeTicketFontSizes(settings = {}) {
  const g = normalizeTicketPrintFontSize(settings.ticketPrintFontSize ?? settings.ticketFontSize ?? 24);
  const raw = settings.ticketFontSizes || {};
  const out = {};
  TICKET_FONT_PART_KEYS.forEach((k) => { out[k] = normalizeTicketPrintFontSize(raw[k] ?? g); });
  return out;
}
function mergeTicketFontSizesPatch(existing, patch) {
  if (!patch || typeof patch !== 'object') return existing || {};
  const base = { ...(existing || {}) };
  TICKET_FONT_PART_KEYS.forEach((k) => {
    if (patch[k] !== undefined) base[k] = normalizeTicketPrintFontSize(patch[k]);
  });
  return base;
}
function encodeTicketSections(sections) {
  return (sections || [])
    .filter((s) => s && Array.isArray(s.lines) && s.lines.length)
    .map((s) => {
      const size = normalizeTicketPrintFontSize(s.size);
      return TICKET_SECTION_MARKER + size + '\n' + s.lines.map((l) => String(l)).join('\n');
    })
    .join('\n');
}
function stripTicketSectionMarkers(text) {
  return String(text || '').replace(new RegExp(TICKET_SECTION_MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\d+\\n', 'g'), '');
}
function ticketSectionHeader(label, width = 24) {
  const t = String(label || '').toUpperCase();
  const remaining = Math.max(0, width - t.length);
  const left = Math.min(7, Math.floor(remaining / 2));
  return '-'.repeat(left) + t + '-'.repeat(remaining - left);
}
const TICKET_TYPE_SECTIONS = [
  { type: 'directo', label: 'DIRECTO' },
  { type: 'pale', label: 'PALE' },
  { type: 'superpale', label: 'SUPER PALE' },
  { type: 'tripleta', label: 'TRIPLETAS' },
  { type: 'pega4', label: 'PEGA 4' },
];
function ticketPlayNumFmt(p) {
  const t = String(p.type || '').toLowerCase();
  const raw = String(p.number || '').replace(/\D/g, '');
  if (t === 'pale' || t === 'superpale') {
    const d = raw.padStart(4, '0').slice(-4);
    return d.slice(0, 2) + '-' + d.slice(2);
  }
  if (t === 'tripleta') {
    const d = raw.padStart(6, '0').slice(-6);
    return d.slice(0, 2) + '-' + d.slice(2, 4) + '-' + d.slice(4);
  }
  if (t === 'pega4') {
    const d = raw.padStart(8, '0').slice(-8);
    return d.slice(0, 2) + '-' + d.slice(2, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6);
  }
  return raw.padStart(2, '0').slice(-2);
}
function ticketMoneyFmt(n) { return Number(n || 0).toFixed(2); }
function ticketGroupPlayLine(p) {
  const t = String(p.type || '').toLowerCase();
  const num = ticketPlayNumFmt(p);
  const amt = 'RD$ ' + ticketMoneyFmt(p.amount);
  if (t === 'directo') return '   ' + num + ' | ' + amt;
  return num + ' | ' + amt;
}
function groupPlayDedupeKey(p) {
  return playTicketDisplayKey(p);
}
function appendGroupedPlays(lines, plays, sep) {
  const seen = new Set();
  TICKET_TYPE_SECTIONS.forEach(({ type, label }) => {
    const group = (plays || []).filter((p) => String(p.type || '').toLowerCase() === type);
    if (!group.length) return;
    lines.push(ticketSectionHeader(label));
    group.forEach((p) => {
      const k = groupPlayDedupeKey(p);
      if (seen.has(k)) return;
      seen.add(k);
      lines.push(ticketGroupPlayLine(p));
    });
    lines.push(sep);
  });
  (plays || []).forEach((p) => {
    const t = String(p.type || '').toLowerCase();
    if (TICKET_TYPE_SECTIONS.some((s) => s.type === t)) return;
    const k = groupPlayDedupeKey(p);
    if (seen.has(k)) return;
    seen.add(k);
    lines.push(ticketSectionHeader(t.toUpperCase()));
    lines.push(ticketGroupPlayLine(p));
    lines.push(sep);
  });
}
function playLotteryNameForTicket(p, db) {
  const id = Number(p.lotteryId);
  if (id) {
    const l = (db.lotteries || []).find((x) => Number(x.id) === id);
    if (l?.name) return l.name;
  }
  const raw = String(p.lottery || '').trim();
  if (raw && !/^\d+$/.test(raw)) return raw;
  return raw ? ('Lotería ' + raw) : '';
}

function normalizeModulePermissions(mp={}){
  if(!mp || typeof mp!=='object' || Array.isArray(mp)) mp={};
  const out=defaultModulePermissions();
  if(mp.ventas!==undefined) out.vender=mp.ventas!==false;
  if(mp.reimpresion!==undefined) out.reimprimir=mp.reimpresion!==false;
  GRANULAR_PERMISSION_DEFS.forEach(d=>{ if(mp[d.key]!==undefined) out[d.key]=mp[d.key]!==false; });
  out.ventas=out.vender; out.reimpresion=out.reimprimir; out.configuracion=out.diseno;
  out.resultados=out.monitoreo; out.premios=out.pagar; out.caja=out.reportes;
  return out;
}

function mergeModulePermissionPatch(base, patch){
  const out=normalizeModulePermissions(base||{});
  if(!patch || typeof patch!=='object') return out;
  if(patch.ventas!==undefined) out.vender=patch.ventas!==false;
  if(patch.reimpresion!==undefined) out.reimprimir=patch.reimpresion!==false;
  GRANULAR_PERMISSION_DEFS.forEach(d=>{ if(patch[d.key]!==undefined) out[d.key]=patch[d.key]!==false; });
  // Alias usados por el APK/POS.
  out.ventas=out.vender; out.reimpresion=out.reimprimir; out.configuracion=out.diseno;
  out.resultados=out.monitoreo; out.premios=out.pagar; out.caja=out.reportes;
  return out;
}
function effectiveDeviceModulePermissions(db, auth, device){
  // v104: permisos efectivos para APK/POS = permisos del usuario + overrides del dispositivo.
  // Esto evita que el Sunmi siga con permisos viejos después de que el administrador cambie permisos.
  let mp=normalizeModulePermissions(auth?.user?.modulePermissions||{});
  if(device && device.modulePermissions && typeof device.modulePermissions==='object'){
    mp=mergeModulePermissionPatch(mp, device.modulePermissions);
  }
  return normalizeModulePermissions(mp);
}
function notifyPermissionChangeToAssignedDevices(db, user){
  if(!user) return;
  const payload={ userId:user.id, modulePermissions:normalizeModulePermissions(user.modulePermissions), superPalePairs:user.superPalePairs||[], superPaleBlockedPairs:user.superPaleBlockedPairs||[], lotteryAccessMode:userLotteryAccessMode(user), allowedLotteryIds:userAllowedLotteryIds(db,user), serverTime:now(), forceApply:true };
  wsNotifyUser(user.id, 'permissions:update', payload);
  (db.devices||[]).filter(d=>Number(d.userId)===Number(user.id)).forEach(d=>{
    wsNotifyDevice(d.code, 'permissions:update', { ...payload, deviceCode:d.code, devicePermissions:d.modulePermissions||null, effectivePermissions:effectiveDeviceModulePermissions(db,{user,role:roleById(db,user.roleId),session:null},d) });
    wsNotifyDevice(d.code, 'device:update', { code:d.code, authorized:d.authorized, blocked:d.blocked, linked:d.linked, userId:d.userId, permissionsUpdated:true, serverTime:now() });
  });
}
function roleById(db,roleId){ return (db.roles||[]).find(r=>Number(r.id)===Number(roleId))||null; }

function userCan(user,role,key){ return normalizeModulePermissions(user?.modulePermissions)[key]!==false; }
function denyModule(res,message,code='MODULE_PERMISSION_DENIED'){ return send(res,403,{ok:false,code,message:message||'No tienes permiso para esta acción'}); }
function requirePermModule(req,res,db,rolePerm,moduleKey,message){
  const auth=getAuth(req,db);
  if(!auth){send(res,401,{ok:false,message:'Sesión inválida o vencida'});return null;}
  if(rejectBlockedAuth(req,res,db,auth)) return null;
  const timeBlock=timeSyncBlockReason(db,req,{},false,auth);
  if(timeBlock){send(res,409,timeBlock);return null;}
  if(!userCan(auth.user,auth.role,moduleKey)){denyModule(res,message);return null;}
  return auth;
}
function requireModule(req,res,db,moduleKey,message){
  const auth=getAuth(req,db);
  if(!auth){send(res,401,{ok:false,message:'Sesión inválida'});return null;}
  if(rejectBlockedAuth(req,res,db,auth)) return null;
  const timeBlock=timeSyncBlockReason(db,req,{},false,auth);
  if(timeBlock){send(res,409,timeBlock);return null;}
  if(!userCan(auth.user,auth.role,moduleKey)){denyModule(res,message);return null;}
  return auth;
}

function zonedClockParts(timeZone,at=Date.now()){
  try{const parts=new Intl.DateTimeFormat('en-US',{timeZone,hour12:false,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(at));const m={};for(const x of parts){if(x.type!=='literal')m[x.type]=Number(x.value)}return {hour:m.hour||0,minute:m.minute||0,second:m.second||0}}catch{const d=new Date(at);return {hour:d.getHours(),minute:d.getMinutes(),second:d.getSeconds()}}
}
function parseClockMilliseconds(value,fallback='00:00'){
  const raw=String(value||fallback).trim();
  const parts=raw.split(':').map(Number);
  const hour=Math.max(0,Math.min(23,Number(parts[0]||0)));
  const minute=Math.max(0,Math.min(59,Number(parts[1]||0)));
  const second=Math.max(0,Math.min(59,Number(parts[2]||0)));
  return ((hour*60+minute)*60+second)*1000;
}
function lotteryWindowStatus(lottery,db,atEpochMs=Date.now()){
  if(!lottery||lottery.active===false)return {open:false,reason:'INACTIVE',serverTimeEpochMs:Number(atEpochMs),openTime:lottery?.openTime||null,closeTime:lottery?.closeTime||null};
  const z=zonedClockParts(systemTimeZone(db),Number(atEpochMs));
  const current=((z.hour*60+z.minute)*60+z.second)*1000+(Math.abs(Number(atEpochMs))%1000);
  const openMs=parseClockMilliseconds(lottery.openTime||'00:00');
  const closeMs=parseClockMilliseconds(lottery.closeTime||'23:59');
  const crossesMidnight=openMs>closeMs;
  const open=crossesMidnight?(current>=openMs||current<closeMs):(current>=openMs&&current<closeMs);
  let remainingMs=0;
  if(open){remainingMs=closeMs-current;if(remainingMs<=0)remainingMs+=86400000;}
  return {open,reason:open?'OPEN':'CLOSED',serverTimeEpochMs:Number(atEpochMs),serverClockMilliseconds:current,openClockMilliseconds:openMs,closeClockMilliseconds:closeMs,openTime:lottery.openTime||'00:00',closeTime:lottery.closeTime||'23:59',crossesMidnight,remainingMs:Math.max(0,remainingMs)};
}
function secondsUntilClose(lottery,db){
  const state=lotteryWindowStatus(lottery,db,Date.now());
  return state.open?Math.max(0,Math.floor(state.remainingMs/1000)):0;
}
function countdownLabel(sec){
  sec=Math.max(0, Number(sec||0));
  const h=Math.floor(sec/3600), m=Math.floor((sec%3600)/60), s=sec%60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}
function lotteryNameClockKey(value){
  const text=String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const match=text.match(/\b(\d{1,2})(?::([0-5]\d))?\s*(am|pm)\b/);
  if(!match)return '';
  let hour=Number(match[1]);const minute=Number(match[2]||0),suffix=match[3];
  if(suffix==='pm'&&hour<12)hour+=12;
  if(suffix==='am'&&hour===12)hour=0;
  if(hour>23)return '';
  return `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;
}
function lotDedupeKey(l){
  if(!l)return '';
  const shortCode=String(l.shortCode||'').trim().toUpperCase();
  const angCode=shortCode.match(/^ANG(\d{2})$/);
  if(angCode)return `anguilla:${angCode[1]}:00`;
  let name=String(l.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  if(/\banguill?a\b/.test(name)){
    const clock=lotteryNameClockKey(name)||String(l.closeTime||'').trim().slice(0,5);
    return `anguilla:${clock||name.replace(/[^a-z0-9]+/g,' ')}`;
  }
  if(shortCode)return shortCode.toLowerCase();
  name=name.replace(/^loterias?\s+/,'').replace(/^loto\s+/,'').replace(/^la\s+/,'').replace(/\s+rd$/,'').replace(/[^a-z0-9]+/g,' ').trim();
  return name;
}
function lotteryDedupeScore(l,db){
  let score=0;
  if(l?.active!==false)score+=10000;
  const open=l?.isOpen===true||(l?.isOpen===undefined&&db&&isOpen(l,db));
  if(open)score+=2500;
  if(/^ANG\d{2}$/i.test(String(l?.shortCode||'')))score+=700;
  if(l?.workspaceOverride)score+=300;
  if(l?.catalogSource)score+=100;
  score-=Math.max(0,Number(l?.id||0))/100000;
  return score;
}
function dedupeLotteries(list,db){
  const byId=new Set(),byKey=new Map(),order=[];
  for(const l of (list||[])){
    const id=Number(l.id);
    if(byId.has(id))continue;
    byId.add(id);
    const key=lotDedupeKey(l)||(`id:${id}`);
    const prev=byKey.get(key);
    if(!prev){byKey.set(key,l);order.push(key);continue;}
    if(lotteryDedupeScore(l,db)>lotteryDedupeScore(prev,db))byKey.set(key,l);
  }
  return order.map(key=>byKey.get(key)).filter(Boolean);
}
function activeLotteries(db){
  const serverNow=Date.now();
  return dedupeLotteries(db.lotteries,db).map(l=>{
    const open=isOpen(l,db);
    const sec=open?secondsUntilClose(l,db):0;
    return {...l,isOpen:open,remainingSeconds:sec,countdown:open?countdownLabel(sec):'Cerrada',remainingToClose:l.closeTime,serverNowEpochMs:serverNow,nextTransitionAtEpochMs:open?serverNow+(sec*1000):null};
  });
}

function isOpen(lottery,db){return lotteryWindowStatus(lottery,db,Date.now()).open}

function detectType(number){
  const n=String(number||'').replace(/[^0-9]/g,'');
  if(n.length<=2) return 'directo';
  if(n.length===4) return 'pale';
  if(n.length===6) return 'tripleta';
  return 'directo';
}
function formatNumber(number,type){
  const n=String(number||'').replace(/[^0-9]/g,'');
  if(type==='directo') return n.padStart(2,'0').slice(-2);
  if(type==='pale') return (n.padStart(4,'0').slice(-4)).replace(/(\d{2})(\d{2})/,'$1-$2');
  if(type==='tripleta') return (n.padStart(6,'0').slice(-6)).replace(/(\d{2})(\d{2})(\d{2})/,'$1-$2-$3');
  if(type==='superpale') return (n.padStart(4,'0').slice(-4)).replace(/(\d{2})(\d{2})/,'$1-$2');
  return n;
}
function lotteryAllowsSuperPale(lot){
  return lot && lot.active!==false && (!lot.allowedTypes || lot.allowedTypes.includes('superpale'));
}
function normalizeSuperPalePairs(arr){
  if(!Array.isArray(arr)) return [];
  return arr.map(p=>({a:Number(p.a??p[0]),b:Number(p.b??p[1])})).filter(p=>p.a&&p.b&&p.a!==p.b);
}
function pairMatches(pairs,a,b){
  return pairs.some(p=>(Number(p.a)===a&&Number(p.b)===b)||(Number(p.a)===b&&Number(p.b)===a));
}
function isSuperPalePairAllowed(db, lotIdA, lotIdB, user){
  const a=Number(lotIdA), b=Number(lotIdB);
  if(!a || !b || a===b) return false;
  const lotA=(db.lotteries||[]).find(l=>Number(l.id)===a);
  const lotB=(db.lotteries||[]).find(l=>Number(l.id)===b);
  if(!lotteryAllowsSuperPale(lotA) || !lotteryAllowsSuperPale(lotB)) return false;
  const globalBlocked=normalizeSuperPalePairs(db.settings?.superPaleBlockedPairs);
  if(globalBlocked.length && pairMatches(globalBlocked,a,b)) return false;
  const userBlocked=normalizeSuperPalePairs(user?.superPaleBlockedPairs);
  if(userBlocked.length && pairMatches(userBlocked,a,b)) return false;
  const globalPairs=normalizeSuperPalePairs(db.settings?.superPalePairs);
  if(globalPairs.length && !pairMatches(globalPairs,a,b)) return false;
  const userPairs=normalizeSuperPalePairs(user?.superPalePairs);
  if(userPairs.length && !pairMatches(userPairs,a,b)) return false;
  return true;
}
function validateSuperPalePlays(db, plays, user){
  for(const p of plays){
    if(String(p.type||'').toLowerCase()!=='superpale') continue;
    const linked=Number(p.linkedLotteryId||p.lotteryId2||0);
    const digits=String(p.number||p.rawNumber||'').replace(/[^0-9]/g,'');
    if(p.superPaleConfirmed!==true||String(p.superPaleMode||'')!=='manual') return {ok:false,code:'SUPERPALE_MANUAL_CONFIRMATION_REQUIRED',message:'Seleccione manualmente Súper Palé y confirme las dos loterías antes de agregar la jugada.'};
    if(digits.length!==4) return {ok:false,code:'SUPERPALE_FOUR_DIGITS_REQUIRED',message:'Súper Palé requiere exactamente dos números de dos dígitos.'};
    if(!linked) return {ok:false,code:'SUPERPALE_TWO_LOTTERIES_REQUIRED',message:'Súper Palé requiere exactamente dos loterías diferentes.'};
    if(Number(p.lotteryId)===linked) return {ok:false,code:'SUPERPALE_DIFFERENT_LOTTERIES_REQUIRED',message:'Súper Palé no puede jugarse en una sola lotería.'};
    if(!isSuperPalePairAllowed(db, p.lotteryId, linked, user)) return {ok:false,code:'SUPERPALE_PAIR_NOT_ALLOWED',message:'Esta combinación de loterías no está permitida para Súper Palé en su usuario.'};
    const lot=(db.lotteries||[]).find(l=>Number(l.id)===Number(p.lotteryId));
    const lot2=(db.lotteries||[]).find(l=>Number(l.id)===linked);
    if(lot?.allowedTypes && !lot.allowedTypes.includes('superpale')) return {ok:false,code:'SUPERPALE_LOTTERY_NOT_ALLOWED',message:`${lot.name} no permite Súper Palé`};
    if(lot2?.allowedTypes && !lot2.allowedTypes.includes('superpale')) return {ok:false,code:'SUPERPALE_LINKED_LOTTERY_NOT_ALLOWED',message:`${lot2.name} no permite Súper Palé`};
  }
  return null;
}

// LIZLOTTERY_H43_SP_GEO1_NATIVE_SIGNED_LOCATION
function geoPolicy(settings={}){
  return {
    required:true,
    loginRequired:true,
    salesRequired:true,
    maxAccuracyMeters:Math.round(clampNumber(settings.locationMaxAccuracyMeters,25,5000,250)),
    maxAgeSeconds:Math.round(clampNumber(settings.locationMaxAgeSeconds,15,600,120)),
    blockMock:true
  };
}
function normalizedGeoLocation(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const latitude=Number(raw.latitude??raw.lat);
  const longitude=Number(raw.longitude??raw.lng);
  const accuracy=Number(raw.accuracy);
  const capturedAtEpochMs=Number(raw.capturedAtEpochMs||Date.parse(raw.capturedAt||''));
  return {
    latitude,longitude,accuracy,capturedAtEpochMs,
    provider:String(raw.provider||'').trim().slice(0,40),
    mock:raw.mock===true,
    permissionGranted:raw.permissionGranted===true,
    locationServicesEnabled:raw.locationServicesEnabled===true,
    nativeAttested:raw.nativeAttested===true,
    proofVersion:String(raw.proofVersion||''),
    deviceSignature:String(raw.deviceSignature||'').trim(),
    hardwareId:normalizeHardwareId(raw.hardwareId||''),
    source:String(raw.source||'android-native').slice(0,40)
  };
}
function geoProofPayload(location,hardwareId){
  return [
    'LIZLOC1',
    normalizeHardwareId(hardwareId||location?.hardwareId||''),
    Number(location?.latitude).toFixed(6),
    Number(location?.longitude).toFixed(6),
    Number(location?.accuracy).toFixed(2),
    String(Math.trunc(Number(location?.capturedAtEpochMs||0))),
    String(location?.provider||'').trim().toLowerCase(),
    location?.mock===true?'1':'0'
  ].join('|');
}
function verifyGeoSignature(device,location,hardwareId){
  const publicKey=normalizeDevicePublicKey(device?.devicePublicKey||'');
  if(!publicKey||!location?.deviceSignature||location.proofVersion!=='LIZLOC1')return false;
  try{
    const key=crypto.createPublicKey({key:Buffer.from(publicKey,'base64'),format:'der',type:'spki'});
    return crypto.verify('sha256',Buffer.from(geoProofPayload(location,hardwareId),'utf8'),key,Buffer.from(location.deviceSignature,'base64'));
  }catch{return false}
}
function validateNativeGeo(db,body,device,purpose,hardwareId){
  const policy=geoPolicy(db.settings||{});
  const required=String(purpose||'').toUpperCase()==='LOGIN'?policy.loginRequired:policy.salesRequired;
  if(!required)return {ok:true,location:null,policy};
  const location=normalizedGeoLocation(body?.location);
  const fail=(code,message,detail={})=>({ok:false,status:428,body:{ok:false,code,message,locationRequired:true,policy,...detail}});
  if(!location)return fail('LOCATION_REQUIRED','La ubicación obligatoria no fue recibida. Active la ubicación del equipo e intente nuevamente.');
  if(!location.permissionGranted)return fail('LOCATION_PERMISSION_REQUIRED','Permiso de ubicación denegado. Actívelo en Ajustes para continuar.');
  if(!location.locationServicesEnabled)return fail('LOCATION_SERVICES_DISABLED','La ubicación del equipo está apagada. Active GPS/Ubicación para continuar.');
  if(!location.nativeAttested)return fail('LOCATION_NATIVE_ATTESTATION_REQUIRED','La ubicación debe ser obtenida directamente por la APK autorizada.');
  if(!Number.isFinite(location.latitude)||location.latitude<-90||location.latitude>90||!Number.isFinite(location.longitude)||location.longitude<-180||location.longitude>180)return fail('LOCATION_COORDINATES_INVALID','Las coordenadas recibidas no son válidas.');
  if(!Number.isFinite(location.accuracy)||location.accuracy<=0)return fail('LOCATION_ACCURACY_INVALID','La ubicación no informó una precisión válida.');
  if(location.accuracy>policy.maxAccuracyMeters)return fail('LOCATION_ACCURACY_TOO_LOW',`La ubicación es muy imprecisa (${Math.round(location.accuracy)} m). Espere una señal mejor e intente nuevamente.`,{accuracy:location.accuracy,maxAccuracyMeters:policy.maxAccuracyMeters});
  if(!Number.isFinite(location.capturedAtEpochMs)||location.capturedAtEpochMs<=0)return fail('LOCATION_TIME_INVALID','La ubicación no contiene una hora válida.');
  const ageMs=Date.now()-location.capturedAtEpochMs;
  if(ageMs < -30000)return fail('LOCATION_FROM_FUTURE','La hora de la ubicación no coincide con el servidor.');
  if(ageMs > policy.maxAgeSeconds*1000)return fail('LOCATION_STALE','La ubicación está vencida. Espere una lectura nueva e intente nuevamente.',{ageSeconds:Math.round(ageMs/1000),maxAgeSeconds:policy.maxAgeSeconds});
  if(policy.blockMock&&location.mock)return fail('MOCK_LOCATION_BLOCKED','Ubicación simulada detectada. Desactive aplicaciones de ubicación falsa para continuar.');
  const expectedHardware=normalizeHardwareId(hardwareId||device?.androidId||device?.imei||'');
  if(location.hardwareId&&expectedHardware&&location.hardwareId!==expectedHardware)return fail('LOCATION_DEVICE_MISMATCH','La ubicación pertenece a otra instalación.');
  if(!verifyGeoSignature(device,location,expectedHardware))return fail('LOCATION_SIGNATURE_INVALID','No se pudo comprobar la autenticidad de la ubicación.');
  return {ok:true,location:{latitude:location.latitude,longitude:location.longitude,accuracy:Number(location.accuracy.toFixed(2)),capturedAtEpochMs:Math.trunc(location.capturedAtEpochMs),capturedAt:new Date(location.capturedAtEpochMs).toISOString(),provider:location.provider,mock:false,source:'android-native-signed',validatedAt:now()},policy};
}
function recordGeoAudit(db,{purpose,user,device,branchId,location,ticketCode=''}) {
  if(!location)return;
  const row={id:uid(),purpose:String(purpose||'').toUpperCase(),userId:user?.id||null,username:user?.username||'',deviceId:device?.id||null,deviceCode:device?.code||'',branchId:Number(branchId||user?.branchId||device?.branchId||0)||null,ticketCode:String(ticketCode||''),location,createdAt:now()};
  db.locationAudit ||= [];
  db.locationAudit.unshift(row);
  if(db.locationAudit.length>3000)db.locationAudit.length=3000;
  if(user)user.lastLocation={...location,updatedAt:row.createdAt};
  if(device)device.lastLocation={...location,updatedAt:row.createdAt};
  return row;
}

function normalizePlay(p, idx=0){
  const type=(p.type && String(p.type).toLowerCase()) || detectType(p.number);
  const lotteryId=Number(p.lotteryId||p.lottery_id||1);
  const linkedLotteryId=Number(p.linkedLotteryId||p.lotteryId2||0) || null;
  const amount=Number(p.amount||p.monto||0);
  const out={ id: uid()+idx, lotteryId, lottery:p.lottery||'', type, number:formatNumber(p.number,type), rawNumber:String(p.number||''), amount };
  if(linkedLotteryId){ out.linkedLotteryId=linkedLotteryId; out.linkedLottery=p.linkedLottery||''; }
  if(type==='superpale'){ out.superPaleConfirmed=p.superPaleConfirmed===true; out.superPaleMode=String(p.superPaleMode||''); }
  return out;
}

// R50 H5: una misma jugada no se guarda dos veces dentro de la misma lotería.
// Si el vendedor vuelve a introducir el mismo tipo y número, el monto se acumula.
// Las jugadas de loterías distintas se conservan internamente para premios y límites,
// pero el ticket las muestra una sola vez cuando número, tipo y monto son iguales.
function playNumberIdentity(p){
  return String(p?.number||p?.rawNumber||'').replace(/[^0-9]/g,'');
}
function playInternalMergeKey(p){
  const type=String(p?.type||'directo').toLowerCase();
  const lotteryId=Number(p?.lotteryId||0);
  const linkedLotteryId=Number(p?.linkedLotteryId||p?.lotteryId2||0);
  const number=playNumberIdentity(p);
  if(type==='superpale'){
    const pair=[lotteryId,linkedLotteryId].filter(Boolean).sort((a,b)=>a-b).join('+');
    return `${pair}|${type}|${number}`;
  }
  return `${lotteryId}|${type}|${number}`;
}
function mergeDuplicateTicketPlays(plays){
  const merged=[];
  const byKey=new Map();
  for(const original of (plays||[])){
    const p={...original};
    const key=playInternalMergeKey(p);
    const previous=byKey.get(key);
    if(!previous){
      p.amount=Number(Number(p.amount||0).toFixed(2));
      byKey.set(key,p);
      merged.push(p);
      continue;
    }
    previous.amount=Number((Number(previous.amount||0)+Number(p.amount||0)).toFixed(2));
    if(!previous.lottery && p.lottery) previous.lottery=p.lottery;
    if(!previous.linkedLottery && p.linkedLottery) previous.linkedLottery=p.linkedLottery;
  }
  return merged;
}
function playTicketDisplayKey(p){
  const type=String(p?.type||'directo').toLowerCase();
  const number=playNumberIdentity(p);
  const amount=Number(Number(p?.amount||0).toFixed(2)).toFixed(2);
  if(type==='superpale'){
    const pair=[Number(p?.lotteryId||0),Number(p?.linkedLotteryId||p?.lotteryId2||0)]
      .filter(Boolean).sort((a,b)=>a-b).join('+');
    return `${pair}|${type}|${number}|${amount}`;
  }
  // No incluimos lotteryId: si la misma jugada aplica a dos loterías del mismo
  // ticket, se imprime una sola vez debajo del encabezado de loterías.
  return `${type}|${number}|${amount}`;
}
function collapseTicketPlaysForDisplay(plays){
  const out=[];
  const seen=new Set();
  for(const p of (plays||[])){
    const key=playTicketDisplayKey(p);
    if(seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}

function numberKeyForLimit(p){ return String(p.number||'').replace(/[^0-9]/g,''); }
function sameDay(a,b){ return String(a||'').slice(0,10)===String(b||'').slice(0,10); }
function validateSpecialLimits(db, plays, branchId, auth){
  const settings=effectiveSettingsForAuth(db,auth);
  const perms=(settings&&settings.salesPermissions)||{};
  if(perms.applyLimits===false) return null;
  const owner=isSubAdmin(auth)?auth.user:subAdminOwnerForUser(db,auth?.user)||subAdminOwnerForBranch(db,branchId);
  const rules=(db.specialLimits||[]).filter(r=>r && r.active!==false && Number(r.maxAmount)>0 && (String(r.branchId||'')!=='all' || !r.managedByUserId || Number(r.managedByUserId)===Number(owner?.id||0)));
  if(!rules.length) return null;
  const today=systemDateKey(now(),db);
  for(const rule of rules){
    const numRule=String(rule.number||'').replace(/[^0-9]/g,'');
    const branchApplies=!rule.branchId || rule.branchId==='all' || Number(rule.branchId)===Number(branchId);
    if(!branchApplies) continue;
    const matchesPlay=p=>{
      const lotOk=!rule.lotteryId || rule.lotteryId==='all' || Number(rule.lotteryId)===Number(p.lotteryId);
      const typeOk=!rule.type || rule.type==='all' || String(rule.type).toLowerCase()===String(p.type).toLowerCase();
      const numberOk=!numRule || numRule===numberKeyForLimit(p);
      return lotOk && typeOk && numberOk;
    };
    const requested=(plays||[]).filter(matchesPlay).reduce((a,p)=>a+Number(p.amount||0),0);
    if(requested<=0) continue;
    let sold=0;
    for(const t of (db.tickets||[])){
      if(isCanceledTicket(t) || systemDateKey(t.createdAt,db)!==today) continue;
      if(rule.branchId && rule.branchId!=='all' && Number(t.branchId)!==Number(rule.branchId)) continue;
      for(const old of (t.plays||[])) if(matchesPlay(old)) sold += Number(old.amount||0);
    }
    if(sold + requested > Number(rule.maxAmount)){
      const first=(plays||[]).find(matchesPlay);
      const lot=(db.lotteries||[]).find(l=>Number(l.id)===Number(first?.lotteryId));
      return {ok:false,code:'SPECIAL_LIMIT_EXCEEDED',message:'Límite superado: Máximo alcanzado para esta lotería o jugada.',detail:{rule,lottery:lot?lot.name:first?.lottery,sold,requested,max:Number(rule.maxAmount),remaining:Math.max(0,Number(rule.maxAmount)-sold)}};
    }
  }
  return null;
}

function upsertCustomer(db, body){
  const name=String(body.customerName||body.customer||'').trim();
  const phone=String(body.customerPhone||body.phone||'').trim();
  if(!name && !phone) return null;
  db.customers ||= [];
  let c=db.customers.find(x=>(phone && x.phone===phone) || (name && x.name.toLowerCase()===name.toLowerCase()));
  if(!c){ c={id:uid(), name:name||'Cliente', phone, branchId:Number(body.branchId||1), managedByUserId:body.managedByUserId??null, createdAt:now(), tickets:0, sold:0, prize:0}; db.customers.unshift(c); }
  else { c.name=name||c.name; c.phone=phone||c.phone; if(body.branchId)c.branchId=Number(body.branchId); if(body.managedByUserId!==undefined)c.managedByUserId=body.managedByUserId; c.updatedAt=now(); }
  return c;
}
function refreshCustomerTotals(db){
  (db.customers||[]).forEach(c=>{ c.tickets=0; c.sold=0; c.prize=0; });
  (db.tickets||[]).forEach(t=>{ if(!t.customerId||isCanceledTicket(t)) return; const c=db.customers.find(x=>x.id===t.customerId); if(c){ c.tickets++; c.sold+=ticketSold(t); c.prize+=ticketPrize(t); }});
}

function ticketThermal(ticket, db){
  const settings=effectiveSettingsForBranch(db,ticket.branchId);
  const fs=normalizeTicketFontSizes(settings);
  const branch=db.branches.find(b=>b.id===ticket.branchId)?.name||'Banca';
  const user=db.users.find(u=>u.id===ticket.userId)?.username||'usuario';
  const sep=String(settings.ticketSeparator||'------------------------------');
  const compact=settings.ticketCompactFormat!==false;
  if(compact){
    const sepC=String(settings.ticketSeparatorCompact||settings.ticketSeparator||'------------------------');
    const review=String(settings.ticketReviewMessage||'POR FAVOR REVISE SU TIKET\nAL RECIBIR');
    const footer=String(settings.ticketFooter||'GRACIAS POR PREFERIRNOS');
    const title=String(settings.ticketHeaderTitle||settings.companyName||'SISTEMA POS DE LOTERÍA').toUpperCase();
    const sections=[];
    sections.push({key:'header',size:fs.header,lines:[title,branch].filter(Boolean)});
    sections.push({key:'info',size:fs.info,lines:['Usuario: '+user,'Fecha: '+formatSystemDateTime(ticket.createdAt,db),'Código: '+ticket.code]});
    sections.push({key:'review',size:fs.review,lines:review.split('\n').map(l=>l.trim()).filter(Boolean)});
    const lotLines=['',ticketSectionHeader('LOTERIAS')];
    const lotNames=new Set();
    (ticket.plays||[]).forEach(p=>{
      const lot=playLotteryNameForTicket(p, db);
      if(lot) lotNames.add(lot);
      if(String(p.type||'').toLowerCase()==='superpale'){
        const linkedLot=p.linkedLotteryId?(db.lotteries||[]).find(l=>Number(l.id)===Number(p.linkedLotteryId)):null;
        const l2=p.linkedLottery||(linkedLot&&linkedLot.name)||'';
        if(l2) lotNames.add(String(l2).trim());
      }
    });
    if(lotNames.size) lotLines.push([...lotNames].join(' ').toUpperCase());
    const spLinks=new Set();
    (ticket.plays||[]).filter(p=>String(p.type||'').toLowerCase()==='superpale').forEach(p=>{if(p.linkedLottery) spLinks.add(String(p.linkedLottery).toUpperCase())});
    if(spLinks.size) lotLines.push([...spLinks].join(' '));
    sections.push({key:'lotteries',size:fs.lotteries,lines:lotLines});
    const playBlock=[sepC];
    appendGroupedPlays(playBlock, ticket.plays||[], sepC);
    sections.push({key:'plays',size:fs.plays,lines:playBlock});
    sections.push({key:'total',size:fs.total,lines:['Total: RD$ '+ticket.total]});
    const qrLines=[];
    if(settings.ticketShowQrText!==false){
      qrLines.push('QR/CODIGO: '+ticket.code);
      qrLines.push('Escanear para validar/reimprimir');
    }
    if(qrLines.length) sections.push({key:'qr',size:fs.qr,lines:qrLines});
    const foot=String(footer||'').trim();
    if(foot) sections.push({key:'footer',size:fs.footer,lines:[(foot.endsWith('!')?foot:foot+'!').toUpperCase()]});
    return encodeTicketSections(sections);
  }
  const sections=[];
  const headerLines=[String(settings.ticketHeaderTitle||settings.companyName||'LOTERIAS DOMINICANAS').toUpperCase()];
  if(settings.ticketLogoText) headerLines.push(String(settings.ticketLogoText));
  headerLines.push(branch);
  if(settings.ticketAddress) headerLines.push(String(settings.ticketAddress));
  if(settings.ticketPhone) headerLines.push('Tel: '+String(settings.ticketPhone));
  sections.push({key:'header',size:fs.header,lines:headerLines});
  const infoLines=['Ticket: '+ticket.code,'Fecha: '+formatSystemDateTime(ticket.createdAt,db),'Usuario: '+user];
  if(settings.ticketShowCustomer!==false && ticket.customerName) infoLines.push('Cliente: '+ticket.customerName);
  sections.push({key:'info',size:fs.info,lines:infoLines});
  const playLines=collapseTicketPlaysForDisplay(ticket.plays||[]).map(p=>{
    const type=String(p.type||'directo').toUpperCase();
    return `${type} ${ticketPlayNumFmt(p)} RD$ ${ticketMoneyFmt(p.amount)}`;
  });
  sections.push({key:'plays',size:fs.plays,lines:[sep,...playLines,sep]});
  const tailLines=['TOTAL RD$ '+ticket.total,'Estado: '+ticket.status];
  if(settings.ticketShowValidation!==false) tailLines.push('Valide con codigo: '+ticket.code);
  sections.push({key:'total',size:fs.total,lines:tailLines});
  const qrLines=[];
  if(settings.ticketShowQrText!==false){
    qrLines.push('QR/CODIGO: '+ticket.code);
    qrLines.push('Escanear para validar/reimprimir');
  }
  if(qrLines.length) sections.push({key:'qr',size:fs.qr,lines:qrLines});
  const footerLines=[];
  if(settings.ticketFooter) footerLines.push(String(settings.ticketFooter));
  footerLines.push('Formato: '+String(settings.ticketWidth||'58mm'));
  sections.push({key:'footer',size:fs.footer,lines:footerLines});
  return encodeTicketSections(sections);
}

function validateTicketPlays(db, auth, b, options={}){
  const validationEpochMs=Number(options.atEpochMs||Date.now());
  const strictSchedule=options.strictSchedule!==false;
  if(!Array.isArray(b.plays)||!b.plays.length) return {error:{status:400,body:{ok:false,message:'El ticket no tiene jugadas'}}};
  const effectiveLotteryRows=effectiveLotteriesForAuth(db,auth,{includeInactive:true});
  const normalizedPlays=b.plays.map(normalizePlay).map(p=>({...p, lottery:(effectiveLotteryRows.find(l=>l.id===p.lotteryId)?.name)||p.lottery||'Lotería', linkedLottery:p.linkedLotteryId?((effectiveLotteryRows.find(l=>l.id===p.linkedLotteryId)?.name)||p.linkedLottery||''):p.linkedLottery}));
  const plays=mergeDuplicateTicketPlays(normalizedPlays);
  const invalid=plays.find(p=>!p.number || !p.amount || p.amount<=0);
  if(invalid) return {error:{status:400,body:{ok:false,message:'Hay una jugada sin número o sin monto válido'}}};
  const effectiveSettings=effectiveSettingsForAuth(db,auth);
  const limits=effectiveSettings.limits||{};
  const branchId=Number(auth.user.branchId||b.branchId||1);
  const lotteryAccessMode=userLotteryAccessMode(auth.user);
  const allowedLotteryIds=userAllowedLotteryIds(db,auth.user);
  if(lotteryAccessMode==='selected'&&!allowedLotteryIds.length){
    return {error:{status:403,body:{ok:false,code:'LOTTERY_ASSIGNMENT_EMPTY',message:'Este vendedor no tiene loterías válidas asignadas'}}};
  }
  if(allowedLotteryIds.length){
    const denied=plays.find(p=>!allowedLotteryIds.includes(Number(p.lotteryId)) || (p.linkedLotteryId && !allowedLotteryIds.includes(Number(p.linkedLotteryId))));
    if(denied){
      const deniedId=!allowedLotteryIds.includes(Number(denied.lotteryId))?Number(denied.lotteryId):Number(denied.linkedLotteryId);
      const deniedLot=(db.lotteries||[]).find(l=>Number(l.id)===deniedId);
      return {error:{status:403,body:{ok:false,code:'LOTTERY_NOT_ASSIGNED',message:`No tienes asignada la lotería ${deniedLot?.name||('#'+deniedId)}`}}};
    }
  }
  const limitError=validateSpecialLimits(db, plays, branchId, auth);
  if(limitError) return {error:{status:400,body:limitError}};
  const superPaleError=validateSuperPalePlays(db, plays, auth.user);
  if(superPaleError) return {error:{status:400,body:superPaleError}};
  const todayStr=systemDateKey(validationEpochMs,db);
  for(const p of plays){
    const lot=effectiveLotteryRows.find(l=>l.id===p.lotteryId);
    if(!lot || lot.active===false) return {error:{status:400,body:{ok:false,message:'Lotería no disponible'}}};
    const lotIdsToCheck=[Number(p.lotteryId)]; if(p.linkedLotteryId) lotIdsToCheck.push(Number(p.linkedLotteryId));
    for(const lid of lotIdsToCheck){
      const effectiveLot=effectiveLotteryRows.find(l=>Number(l.id)===Number(lid));
      if(!effectiveLot||effectiveLot.active===false)return {error:{status:400,body:{ok:false,code:'LOTTERY_UNAVAILABLE',message:'Lotería no disponible'}}};
      const windowState=lotteryWindowStatus(effectiveLot,db,validationEpochMs);
      if((strictSchedule||limits.blockClosedLotteries)&&!windowState.open){
        return {error:{status:409,body:{ok:false,code:'LOTTERY_CLOSED',message:`La lotería ${effectiveLot.name} está cerrada. La hora válida es únicamente la del servidor.`,lotteryId:Number(effectiveLot.id),lottery:effectiveLot.name,closeTime:windowState.closeTime,serverTimeEpochMs:validationEpochMs,serverTime:formatSystemDateTime(new Date(validationEpochMs).toISOString(),db)}}};
      }
      if((db.results||[]).some(r=>Number(r.lotteryId)===lid && r.date===todayStr)){
        return {error:{status:409,body:{ok:false,code:'RESULT_PUBLISHED',message:`La lotería ${effectiveLot.name} ya tiene resultado publicado hoy. No se puede vender (anti-fraude).`,serverTimeEpochMs:validationEpochMs}}};
      }
    }
    if(lot.allowedTypes && !lot.allowedTypes.includes(p.type)) return {error:{status:400,body:{ok:false,message:`${lot.name} no permite jugadas tipo ${p.type}`}}};
    const byType={directo:limits.maxDirecto,pale:limits.maxPale,superpale:limits.maxSuperpale,tripleta:limits.maxTripleta};
    if(byType[p.type] && Number(p.amount)>Number(byType[p.type])) return {error:{status:400,body:{ok:false,message:`Monto máximo para ${p.type}: RD$ ${byType[p.type]}`}}};
    if(limits.maxPlayAmount && Number(p.amount)>Number(limits.maxPlayAmount)) return {error:{status:400,body:{ok:false,message:`Monto máximo por jugada: RD$ ${limits.maxPlayAmount}`}}};
  }
  const total=plays.reduce((a,p)=>a+Number(p.amount||0),0);
  if(limits.maxTicketAmount && total>Number(limits.maxTicketAmount)) return {error:{status:400,body:{ok:false,message:`Monto máximo por ticket: RD$ ${limits.maxTicketAmount}`}}};
  return {plays,total,serverValidatedAtEpochMs:validationEpochMs};
}


function compareVersions(a,b){
  const pa=String(a||'0').replace(/[^0-9.]/g,'').split('.').map(n=>Number(n||0));
  const pb=String(b||'0').replace(/[^0-9.]/g,'').split('.').map(n=>Number(n||0));
  const len=Math.max(pa.length,pb.length,3);
  for(let i=0;i<len;i++){ const x=pa[i]||0, y=pb[i]||0; if(x>y) return 1; if(x<y) return -1; }
  return 0;
}
function normalizeApkVersion(v){ return String(v||'0').replace(/^WEB-/i,''); }
function currentApkRelease(settings){
  const rel=settings?.apkRelease||{};
  return {
    version:String(rel.version||''),
    url:String(rel.url||''),
    notes:String(rel.notes||''),
    mandatory:!!rel.mandatory,
    publishedAt:rel.publishedAt||null,
    publishedBy:rel.publishedBy||''
  };
}
function buildApkUpdatePayload(settings, apkVersion){
  const rel=currentApkRelease(settings);
  const current=normalizeApkVersion(apkVersion||'0.0.0');
  const latest=normalizeApkVersion(rel.version||'');
  const updateAvailable=!!latest && compareVersions(current,latest)<0;
  return { ...rel, currentVersion:current, updateAvailable };
}
const DEVICE_PROOF_MAX_AGE_MS = 5 * 60 * 1000;
function apkVersionFromRequest(req,body={}){
  return String(body.apkVersion||req.headers['x-apk-version']||'0.0.0').trim();
}
function apkVersionPolicy(settings,apkVersion){
  const current=normalizeApkVersion(apkVersion||'0.0.0');
  const minimum=normalizeApkVersion(settings?.minimumApkVersion||'1.0.0');
  const update=buildApkUpdatePayload(settings,current);
  return {currentVersion:current,minimumVersion:minimum,allowed:compareVersions(current,minimum)>=0,update};
}
function deviceProofRequiredForApkVersion(apkVersion){
  return compareVersions(normalizeApkVersion(apkVersion||'0.0.0'),'1.0.171')>=0;
}
function normalizeDevicePublicKey(v){ return String(v||'').replace(/\s+/g,'').trim(); }
function deviceProofPayload(purpose,hardwareId,apkVersion,ts){
  return [String(purpose||'').toUpperCase(),normalizeHardwareId(hardwareId),String(apkVersion||''),String(ts||'')].join('|');
}
function incomingDeviceProof(req,body={},purpose=''){
  const hardwareId=hardwareFromRequest(req,body);
  const apkVersion=apkVersionFromRequest(req,body);
  const publicKey=normalizeDevicePublicKey(body.devicePublicKey||req.headers['x-device-public-key']||'');
  const signature=String(body.deviceProof||req.headers['x-device-proof']||'').trim();
  const ts=Number(body.deviceProofTs||req.headers['x-device-proof-ts']||0);
  const present=!!(publicKey||signature||ts);
  if(!present) return {ok:false,missing:true,present:false,hardwareId,apkVersion,publicKey:'',ts:0,code:'DEVICE_PROOF_MISSING'};
  if(!publicKey||!signature||!Number.isFinite(ts)||ts<=0) return {ok:false,missing:false,present:true,hardwareId,apkVersion,publicKey,ts,code:'DEVICE_PROOF_INCOMPLETE'};
  if(Math.abs(Date.now()-ts)>DEVICE_PROOF_MAX_AGE_MS) return {ok:false,missing:false,present:true,hardwareId,apkVersion,publicKey,ts,code:'DEVICE_PROOF_EXPIRED'};
  try{
    const key=crypto.createPublicKey({key:Buffer.from(publicKey,'base64'),format:'der',type:'spki'});
    const payload=deviceProofPayload(purpose,hardwareId,apkVersion,ts);
    const ok=crypto.verify('sha256',Buffer.from(payload,'utf8'),key,Buffer.from(signature,'base64'));
    return {ok,missing:false,present:true,hardwareId,apkVersion,publicKey,ts,code:ok?'':'DEVICE_PROOF_INVALID'};
  }catch(e){
    return {ok:false,missing:false,present:true,hardwareId,apkVersion,publicKey,ts,code:'DEVICE_PROOF_INVALID'};
  }
}
function validateDeviceProofForDevice(req,body,purpose,device,{allowBind=false}={}){
  const proof=incomingDeviceProof(req,body,purpose);
  const bound=normalizeDevicePublicKey(device?.devicePublicKey||'');
  if(bound){
    if(!proof.ok) return {...proof,code:proof.missing?'DEVICE_PROOF_REQUIRED':proof.code};
    if(proof.publicKey!==bound) return {...proof,ok:false,code:'DEVICE_PROOF_KEY_MISMATCH'};
    return {...proof,bound:true};
  }
  if(proof.present&&!proof.ok) return proof;
  if(allowBind&&proof.ok&&device){
    device.devicePublicKey=proof.publicKey;
    device.deviceProofBoundAt=now();
    device.deviceProofVersion='v1';
    return {...proof,bound:true,boundNow:true};
  }
  return {...proof,bound:false};
}

// V190: compatibilidad segura para APK instaladas antes de completar la firma por solicitud.
// La firma sigue siendo preferida. Solo se permite el fallback cuando el equipo ya coincide
// por hardware/código, está autorizado, asignado y no envía una prueba inválida o una clave distinta.
function deviceProofCompatibilityReason(proof){
  const code=String(proof?.code||'');
  if(proof?.missing||code==='DEVICE_PROOF_REQUIRED'||code==='DEVICE_PROOF_MISSING') return 'MISSING';
  if(code==='DEVICE_PROOF_INCOMPLETE') return 'INCOMPLETE';
  if(code==='DEVICE_PROOF_EXPIRED') return 'EXPIRED';
  return '';
}
function noteDeviceProofCompatibility(db,device,purpose,proof,apkVersion){
  if(!device) return;
  const stamp=now();
  const reason=deviceProofCompatibilityReason(proof)||'LEGACY';
  const mode='HARDWARE_PASSWORD_COMPAT_V190';
  const previous=String(device.deviceProofCompatibilityMode||'');
  device.deviceProofCompatibilityMode=mode;
  device.deviceProofCompatibilityReason=reason;
  device.deviceProofCompatibilityPurpose=String(purpose||'').toUpperCase();
  device.deviceProofCompatibilityAt=stamp;
  device.deviceProofCompatibilityApkVersion=normalizeApkVersion(apkVersion||'');
  const day=stamp.slice(0,10);
  if(previous!==mode||device.deviceProofCompatibilityAuditDay!==day){
    device.deviceProofCompatibilityAuditDay=day;
    audit(db,'DEVICE_PROOF_COMPAT',`${device.code||device.id} · ${purpose} · ${reason}`,'SYSTEM',{deviceId:device.id,deviceCode:device.code||'',apkVersion:normalizeApkVersion(apkVersion||''),purpose:String(purpose||'').toUpperCase(),reason});
  }
}
function validateDeviceProofWithCompatibility(db,req,body,purpose,device,{allowBind=false,allowUnknownEnrollment=false}={}){
  const proof=validateDeviceProofForDevice(req,body,purpose,device,{allowBind});
  if(proof.ok){
    if(device){
      device.deviceProofLastVerifiedAt=now();
      device.deviceProofRebindRequired=false;
      device.deviceProofCompatibilityMode='';
      device.deviceProofCompatibilityReason='';
    }
    return {ok:true,proof,compatibility:false};
  }

  const fallbackEnabled=db.settings?.allowLegacyDeviceProofFallback!==false;
  const boundKey=normalizeDevicePublicKey(device?.devicePublicKey||'');
  if(boundKey||device?.deviceProofRebindRequired) return {ok:false,proof,compatibility:false};
  if(!fallbackEnabled) return {ok:false,proof,compatibility:false};

  const reason=deviceProofCompatibilityReason(proof);
  if(!reason||['DEVICE_PROOF_INVALID','DEVICE_PROOF_KEY_MISMATCH'].includes(String(proof.code||''))) return {ok:false,proof,compatibility:false};

  const hardware=normalizeHardwareId(proof.hardwareId||hardwareFromRequest(req,body));
  if(!hardware) return {ok:false,proof,compatibility:false};

  if(!device){
    if(!allowUnknownEnrollment||!ALLOW_LEGACY_UNKNOWN_ENROLLMENT) return {ok:false,proof,compatibility:false};
    return {ok:true,proof,compatibility:true,unknownEnrollment:true,reason};
  }

  const incomingKey=normalizeDevicePublicKey(proof.publicKey||'');
  if(incomingKey&&boundKey&&incomingKey!==boundKey) return {ok:false,proof:{...proof,code:'DEVICE_PROOF_KEY_MISMATCH'},compatibility:false};
  const boundHardware=normalizeHardwareId(device.androidId||device.imei||'');
  if(boundHardware&&boundHardware!==hardware) return {ok:false,proof:{...proof,code:'DEVICE_HARDWARE_MISMATCH'},compatibility:false};
  if(device.blocked||device.linked===false) return {ok:false,proof,compatibility:false};
  if(String(purpose||'').toUpperCase()==='LOGIN'&&(device.authorized!==true||!device.userId)) return {ok:false,proof,compatibility:false};

  noteDeviceProofCompatibility(db,device,purpose,proof,apkVersionFromRequest(req,body));
  return {ok:true,proof,compatibility:true,reason};
}
// LIZLOTTERY_PROOF_TIME_RESPONSE_V3
function deviceProofErrorBody(code){
  const messages={
    DEVICE_PROOF_REQUIRED:'Este equipo requiere comprobación criptográfica de la instalación.',
    DEVICE_PROOF_EXPIRED:'La comprobación criptográfica del equipo venció. Reintente.',
    DEVICE_PROOF_KEY_MISMATCH:'La clave de esta instalación no coincide con el equipo autorizado.',
    DEVICE_PROOF_INCOMPLETE:'La comprobación criptográfica del equipo está incompleta.',
    DEVICE_PROOF_INVALID:'La comprobación criptográfica del equipo no es válida.'
  };
  const serverTime=now();
  return {ok:false,code,message:messages[code]||'No se pudo validar la identidad criptográfica del equipo',serverTime,serverTimeEpochMs:Date.now(),clockSource:'SERVER',timeSyncRequired:false};
}
/* LIZLOTTERY_R49_H3_LOGIN_DOES_NOT_REVEAL_USER_OR_DEVICE */
function denyLogin(res,db,code,message,user){
  const internalCode=String(code||'LOGIN_FAILED');
  const internalMessage=String(message||internalCode);
  audit(db,'LOGIN_DENIED',`${internalCode} · ${internalMessage}`,user?.username||'unknown');
  writeDb(db);
  return send(res,401,{ok:false,code:'LOGIN_FAILED',message:GENERIC_LOGIN_FAILURE_MESSAGE});
}
function normalizeHardwareId(v){ return String(v||'').trim().toUpperCase(); }
function hardwareFromRequest(req,body={}){ return normalizeHardwareId(body.hardwareId||body.androidId||req.headers['x-hardware-id']||''); }
// LIZLOTTERY_MULTI_DEVICE_V2 — identidad por instalación criptográfica.
// LIZLOTTERY_R49_DEVICE_CODE_PERMANENT_BY_HARDWARE
function enrollmentCodeFromHw(hw){
  const h=normalizeHardwareId(hw);
  if(!h || h==='ANDROID-UNKNOWN' || h==='ANDROID-ERROR') return '';
  // El código depende únicamente del hardware estable. Una reinstalación no lo cambia.
  return 'VF-'+crypto.createHash('sha256').update(h).digest('hex').slice(0,12).toUpperCase();
}
function installationIdFromPublicKey(publicKey){
  const key=normalizeDevicePublicKey(publicKey);
  if(!key) return '';
  return 'INST-'+crypto.createHash('sha256').update(key).digest('hex').slice(0,16).toUpperCase();
}
function enrollmentCodeFromIdentity(hw,publicKey){
  // La clave criptográfica protege la instalación, pero no define el código visible.
  // Así, desinstalar/reinstalar conserva el mismo código para el mismo hardware.
  return enrollmentCodeFromHw(hw);
}
function ensureDeviceInstallationId(device){
  if(!device) return '';
  const derived=installationIdFromPublicKey(device.devicePublicKey);
  if(derived){ device.installationId=derived; return derived; }
  return String(device.installationId||'').trim().toUpperCase();
}
function ensureDeviceEnrollmentCode(device){
  if(!device) return '';
  // Nunca reescribir un código ya entregado al usuario.
  if(device.enrollmentCode) return String(device.enrollmentCode).trim().toUpperCase();
  const derived=enrollmentCodeFromIdentity(device.androidId,device.devicePublicKey);
  if(derived){ device.enrollmentCode=derived; return derived; }
  return '';
}
function sameCryptographicInstallation(a,b){
  const ka=normalizeDevicePublicKey(a?.devicePublicKey||'');
  const kb=normalizeDevicePublicKey(b?.devicePublicKey||'');
  if(ka&&kb) return ka===kb;
  if(ka||kb) return false;
  const ha=normalizeHardwareId(a?.androidId||a?.imei||'');
  const hb=normalizeHardwareId(b?.androidId||b?.imei||'');
  return !!ha&&ha===hb;
}
function dedupePendingDevicesByHardware(db,hardwareId,keepDeviceId,publicKey=''){
  const hw=normalizeHardwareId(hardwareId);
  const key=normalizeDevicePublicKey(publicKey);
  if(!hw&&!key) return;
  db.devices=(db.devices||[]).filter(d=>{
    if(Number(d.id)===Number(keepDeviceId)) return true;
    if(isDeviceActivated(db,d)) return true;
    const otherKey=normalizeDevicePublicKey(d.devicePublicKey||'');
    const sameKey=!!key&&!!otherKey&&key===otherKey;
    const sameHardware=!!hw&&normalizeHardwareId(d.androidId||d.imei)===hw;
    if((sameKey||sameHardware)&&d.authorized!==true){
      audit(db,'DEVICE_ENROLL_DEDUPE',`${d.code} registro duplicado del mismo hardware absorbido`,'SYSTEM');
      return false;
    }
    return true;
  });
}
function findDeviceByEnrollmentCode(db, code){
  const c=String(code||'').trim().toUpperCase();
  if(!c) return null;
  return (db.devices||[]).find(d=>
    String(d.enrollmentCode||'').toUpperCase()===c ||
    String(d.code||'').toUpperCase()===c ||
    String(d.installationId||'').toUpperCase()===c
  )||null;
}
function isDeviceReadyForLogin(db, device){
  if(!device || device.blocked || device.authorized!==true || device.linked===false) return false;
  if(!device.userId) return false;
  if(isDeviceActivated(db, device)) return true;
  return true;
}
function apkActivationUiPolicy(){
  return {
    serverLocked:true,
    serverUrlVisible:false,
    hideServerUrl:true,
    showServerUrl:false,
    allowServerChange:false,
    showChangeServer:false,
    serverConfigurationVisible:false,
    serverConfiguredInternally:true
  };
}
function deviceCompatEnvelope(data){
  const safe=(data&&typeof data==='object')?data:{};
  const activationUi=apkActivationUiPolicy();
  const merged={...safe,activationUi,...activationUi};
  // H4 mantiene compatibilidad con APK modernas y antiguas y ordena ocultar URL/cambio de servidor.
  return {ok:true,data:merged,...merged};
}
function deviceStatusPayload(db, device, hardwareId){
  ensureDeviceEnrollmentCode(device);
  const authorized=!!device && device.authorized===true && !device.blocked && device.linked!==false;
  const readyForLogin=authorized && isDeviceReadyForLogin(db, device);
  // V164: mientras el servidor no confirme autorización + usuario asignado,
  // el equipo sigue en fase de activación. Esto evita que clientes antiguos
  // salten al login solo por tener un código o activatedAt local.
  const needsActivation=!readyForLogin;
  return {
    authorized,
    needsActivation,
    pendingApproval:!!device && device.authorized!==true,
    activationStatus:device?h43ActivationStatus(device):'PENDING_ACTIVATION',
    activationOwnerUserId:device?.activationOwnerUserId||device?.managedByUserId||null,
    requestedUserId:device?.requestedUserId||null,
    pendingAssignment:authorized && !device.userId,
    readyForLogin,
    enrollmentCode:device?ensureDeviceEnrollmentCode(device):enrollmentCodeFromHw(hardwareId),
    hardwareId,
    device:device?{
      code:device.code,
      enrollmentCode:ensureDeviceEnrollmentCode(device),
      authorized:device.authorized===true,
      blocked:!!device.blocked,
      linked:device.linked!==false,
      activatedAt:device.activatedAt||null,
      userId:device.userId||null,
      name:device.name||'',
      model:device.model||'',
      proofBound:!!device.devicePublicKey,
      proofBoundAt:device.deviceProofBoundAt||null,
      installationId:ensureDeviceInstallationId(device)
    }:null,
    proofBound:!!device?.devicePublicKey,
    proofCompatibilityMode:String(device?.deviceProofCompatibilityMode||''),
    proofCompatibilityActive:!!device?.deviceProofCompatibilityMode,
    requireHardwareBinding:!!db.settings.requireHardwareBinding,
    allowLegacyDeviceProofFallback:db.settings.allowLegacyDeviceProofFallback!==false,
    requireMandatoryDeviceActivation:db.settings.requireMandatoryDeviceActivation!==false
  };
}
function deviceReinstallPayload(db,device,hardwareId){
  const enrollmentCode=ensureDeviceEnrollmentCode(device)||enrollmentCodeFromHw(hardwareId);
  return deviceCompatEnvelope({
    enrolled:true,
    created:false,
    code:device.code,
    enrollmentCode,
    hardwareId,
    authorized:false,
    readyForLogin:false,
    needsActivation:true,
    pendingApproval:false,
    rebindRequired:true,
    reinstallDetected:true,
    device:{code:device.code,enrollmentCode,authorized:device.authorized===true,blocked:!!device.blocked,linked:device.linked!==false,userId:device.userId||null,model:device.model||'',rebindRequired:true},
    message:'Este hardware ya está registrado con el mismo código. Después de reinstalar, el Master debe usar Reparar acceso APK para revincular la instalación.'
  });
}
function activateDeviceOnFirstLogin(db, device, user, hardwareId, body, req){
  if(isDeviceActivated(db, device)) return {ok:true, already:true};
  if(device.authorized!==true) return {ok:false, code:'DEVICE_NOT_AUTHORIZED', message:'Este dispositivo no está autorizado'};
  if(!device.userId) return {ok:false, code:'DEVICE_PENDING', message:'El administrador debe asignar un usuario a este equipo'};
  if(Number(device.userId)!==Number(user.id)) return {ok:false, code:'DEVICE_USER_MISMATCH', message:'Este equipo está asignado a otro usuario'};
  const hw=normalizeHardwareId(hardwareId);
  if(!hw) return {ok:false, code:'HARDWARE_ID_REQUIRED', message:'No se pudo leer el identificador del equipo'};
  const deviceKey=normalizeDevicePublicKey(device.devicePublicKey||'');
  absorbOrReleaseConflictingHardware(db, hw, device.id, deviceKey);
  const installationConflict=(db.devices||[]).find(d=>Number(d.id)!==Number(device.id)&&sameCryptographicInstallation(device,d)&&d.linked!==false);
  if(installationConflict){
    if(isDeviceActivated(db, installationConflict)) return {ok:false, code:'INSTALLATION_IN_USE', message:`Esta instalación ya está activada como ${installationConflict.code}`};
    installationConflict.androidId=''; installationConflict.imei='';
  }
  device.userId=user.id;
  device.branchId=Number(user.branchId||(user.branchIds||[])[0]||device.branchId||1);
  device.androidId=hw;
  device.linked=true;
  device.blocked=false;
  device.authorized=true;
  device.activatedAt=now();
  ensureDeviceEnrollmentCode(device);
  updateDeviceTelemetry(device, body, req);
  if(body.imei) device.imei=body.imei;
  return {ok:true, activated:true};
}
function generateDeviceCode(db,type,model){
  db.meta ||= {};
  db.meta.deviceSeq = Number(db.meta.deviceSeq||0)+1;
  const seq=String(db.meta.deviceSeq).padStart(3,'0');
  const raw=String(type||model||'SUNMI').toUpperCase();
  let prefix='SUNMI';
  if(raw.includes('SUNMI')) prefix=raw.match(/SUNMI[^-\s]*/)?.[0]||'SUNMI';
  else if(raw.includes('IMIN')) prefix='IMIN';
  else if(raw.includes('PAX')) prefix='PAX';
  else prefix=raw.replace(/[^A-Z0-9]/g,'').slice(0,10)||'DEV';
  let code=`${prefix}-${seq}`;
  while((db.devices||[]).some(d=>String(d.code).toLowerCase()===code.toLowerCase())){
    db.meta.deviceSeq += 1;
    code=`${prefix}-${String(db.meta.deviceSeq).padStart(3,'0')}`;
  }
  return code;
}
const DEVICE_PENDING_LIVE_MS = 10 * 60 * 1000;
const DEVICE_STALE_ENROLL_MS = 24 * 60 * 60 * 1000;
function deviceLastSeenMs(d){
  const t=d.lastSeenAt||d.createdAt; if(!t) return Infinity;
  return Date.now()-new Date(t).getTime();
}
function isDeviceRecentlySeen(d,maxMs=DEVICE_PENDING_LIVE_MS){
  return deviceLastSeenMs(d)<=maxMs;
}
function isStaleEnrollment(d){
  if(d.authorized===true||d.activatedAt||d.blocked) return false;
  if(!d.lastSeenAt) return false;
  return deviceLastSeenMs(d)>DEVICE_STALE_ENROLL_MS;
}
function purgeStaleEnrollments(db,{write=true,notify=true}={}){
  const removed=[];
  db.devices=(db.devices||[]).filter(d=>{
    if(!isStaleEnrollment(d)) return true;
    removed.push(d);
    return false;
  });
  if(removed.length){
    removed.forEach(d=>audit(db,'DEVICE_STALE_PURGE',`${d.code} HW ${d.androidId||'—'}`,'SYSTEM'));
    if(write) writeDb(db);
    if(notify) wsNotifyAdmins('devices:purge',{codes:removed.map(d=>d.code),count:removed.length});
  }
  return {removed:removed.length,codes:removed.map(d=>d.code)};
}
function findDeviceByHardware(db,hardwareId){
  const hw=normalizeHardwareId(hardwareId); if(!hw) return null;
  const candidates=(db.devices||[]).filter(d=>normalizeHardwareId(d.androidId)===hw || normalizeHardwareId(d.imei)===hw);
  return candidates.slice().sort((a,b)=>{
    const score=x=>(isDeviceActivated(db,x)?8:0)+(x.authorized===true?4:0)+(x.userId?2:0)+(x.linked!==false?1:0);
    const diff=score(b)-score(a);
    if(diff) return diff;
    return String(a.createdAt||'').localeCompare(String(b.createdAt||''));
  })[0]||null;
}
// LIZLOTTERY_R49_H1_REPAIR_REBIND_WITHOUT_NEW_CODE
const DEVICE_REPAIR_REBIND_WINDOW_MS = 15 * 60 * 1000;
function normalizeDeviceRepairIp(value){
  return String(value||'').trim().toLowerCase().replace(/^::ffff:/,'');
}
function deviceRepairClaimActive(device){
  if(!device||!String(device.deviceRepairClaimId||'').trim()) return false;
  const expires=Date.parse(String(device.deviceRepairClaimExpiresAt||''));
  return Number.isFinite(expires)&&expires>Date.now();
}
function clearDeviceRepairClaim(device){
  if(!device) return;
  for(const key of [
    'deviceRepairClaimId','deviceRepairClaimRequestedAt','deviceRepairClaimExpiresAt',
    'deviceRepairExpectedIp','deviceRepairExpectedModel','deviceRepairExpectedAndroidVersion',
    'deviceRepairExpectedImei','deviceRepairPreviousHardwareId','deviceRepairPreviousPublicKeyHash'
  ]) delete device[key];
}
function deviceRepairRequestFingerprint(req,body={}){
  return {
    ip:normalizeDeviceRepairIp(requestIp(req)),
    model:String(body.model||req.headers['x-device-model']||'').trim().toUpperCase(),
    androidVersion:String(body.androidVersion||req.headers['x-android-version']||'').trim().toUpperCase(),
    imei:normalizeHardwareId(body.imei||req.headers['x-device-imei']||''),
    hardwareId:hardwareFromRequest(req,body),
    requestedCode:String(req.headers['x-device-code']||body.deviceCode||'').trim().toUpperCase(),
    enrollmentCode:String(body.enrollmentCode||req.headers['x-enrollment-code']||'').trim().toUpperCase()
  };
}
function scorePendingDeviceRepair(device,fp){
  if(!deviceRepairClaimActive(device)) return -1;
  if(device.blocked||device.linked===false||device.authorized!==true) return -1;
  const expectedImei=normalizeHardwareId(device.deviceRepairExpectedImei||device.imei||'');
  if(expectedImei&&fp.imei&&expectedImei!==fp.imei) return -1;
  let score=0;
  if(fp.requestedCode&&fp.requestedCode===String(device.code||'').trim().toUpperCase()) score+=500;
  if(fp.enrollmentCode&&fp.enrollmentCode===String(ensureDeviceEnrollmentCode(device)||'').trim().toUpperCase()) score+=500;
  if(expectedImei&&fp.imei&&expectedImei===fp.imei) score+=200;
  const previousHw=normalizeHardwareId(device.deviceRepairPreviousHardwareId||device.androidId||device.imei||'');
  if(previousHw&&fp.hardwareId&&previousHw===fp.hardwareId) score+=180;
  const expectedIp=normalizeDeviceRepairIp(device.deviceRepairExpectedIp||device.ip||'');
  if(expectedIp&&fp.ip&&expectedIp===fp.ip) score+=80;
  const expectedModel=String(device.deviceRepairExpectedModel||device.model||'').trim().toUpperCase();
  if(expectedModel&&fp.model){
    if(expectedModel===fp.model) score+=35;
    else score-=20;
  }
  const expectedAndroid=String(device.deviceRepairExpectedAndroidVersion||device.androidVersion||'').trim().toUpperCase();
  if(expectedAndroid&&fp.androidVersion&&expectedAndroid===fp.androidVersion) score+=15;
  return score;
}
function findPendingDeviceRepairForRequest(db,req,body={}){
  const fp=deviceRepairRequestFingerprint(req,body);
  const ranked=(db.devices||[])
    .map(device=>({device,score:scorePendingDeviceRepair(device,fp)}))
    .filter(x=>x.score>=0)
    .sort((a,b)=>b.score-a.score||Number(a.device.id)-Number(b.device.id));
  if(!ranked.length) return null;
  if(ranked[0].score>=180) return ranked[0].device;
  if(ranked[0].score>=80 && (ranked.length===1 || ranked[0].score>ranked[1].score)) return ranked[0].device;
  return null;
}
function absorbDeviceRepairLoopDuplicates(db,device,req,body,hardwareId,publicKey){
  const hw=normalizeHardwareId(hardwareId);
  const key=normalizeDevicePublicKey(publicKey);
  const ip=normalizeDeviceRepairIp(requestIp(req));
  const model=String(body.model||device?.model||'').trim().toUpperCase();
  const recentCutoff=Date.now()-(48*60*60*1000);
  const absorbed=[];
  db.devices=(db.devices||[]).filter(other=>{
    if(Number(other.id)===Number(device?.id)) return true;
    if(isDeviceActivated(db,other)||other.authorized===true||other.userId) return true;
    const otherHw=normalizeHardwareId(other.androidId||other.imei||'');
    const otherKey=normalizeDevicePublicKey(other.devicePublicKey||'');
    const sameIdentity=(!!hw&&otherHw===hw)||(!!key&&otherKey===key);
    const otherIp=normalizeDeviceRepairIp(other.ip||'');
    const otherModel=String(other.model||'').trim().toUpperCase();
    const seenMs=Date.parse(String(other.lastSeenAt||other.createdAt||''));
    const recent=Number.isFinite(seenMs)&&seenMs>=recentCutoff;
    const sameLoopFingerprint=!!ip&&otherIp===ip&&!!model&&otherModel===model&&recent;
    if(!sameIdentity&&!sameLoopFingerprint) return true;
    absorbed.push(String(other.code||other.id));
    audit(db,'DEVICE_REPAIR_DUPLICATE_ABSORBED',`${other.code||other.id} absorbido por ${device.code}`,'SYSTEM',{deviceId:device.id,deviceCode:device.code||'',target:String(other.id)});
    return false;
  });
  return absorbed;
}
function completePendingDeviceRepair(db,device,req,body,hardwareId,publicKey){
  if(!device||!deviceRepairClaimActive(device)) return false;
  const oldHardware=normalizeHardwareId(device.deviceRepairPreviousHardwareId||device.androidId||device.imei||'');
  const hw=normalizeHardwareId(hardwareId);
  if(hw) device.androidId=hw;
  if(body.imei) device.imei=body.imei;
  updateDeviceTelemetry(device,body,req);
  ensureDeviceEnrollmentCode(device);
  ensureDeviceInstallationId(device);
  device.deviceProofRebindRequired=false;
  device.deviceProofCompatibilityMode='';
  device.deviceProofCompatibilityReason='';
  device.deviceProofCompatibilityPurpose='';
  device.deviceProofCompatibilityAt=null;
  device.deviceRepairCompletedAt=now();
  device.deviceRepairPreviousHardwareId=oldHardware;
  const repairId=String(device.deviceRepairClaimId||'');
  clearDeviceRepairClaim(device);
  const absorbed=absorbDeviceRepairLoopDuplicates(db,device,req,body,hw,publicKey);
  dedupePendingDevicesByHardware(db,hw,device.id,publicKey);
  audit(db,'DEVICE_APK_REBIND_COMPLETE',`${device.code} · código conservado ${ensureDeviceEnrollmentCode(device)} · HW ${oldHardware||'—'} -> ${hw||'—'} · duplicados ${absorbed.length}`,'APK',{deviceId:device.id,deviceCode:device.code||'',meta:{repairId,absorbed}});
  return true;
}
function findDeviceByPublicKey(db,publicKey){
  const key=normalizeDevicePublicKey(publicKey); if(!key) return null;
  return (db.devices||[]).find(d=>normalizeDevicePublicKey(d.devicePublicKey||'')===key)||null;
}
function findDeviceByInstallation(db,{hardwareId='',publicKey='',deviceCode=''}={}){
  const key=normalizeDevicePublicKey(publicKey);
  const hw=normalizeHardwareId(hardwareId);
  const code=String(deviceCode||'').trim();
  if(key){
    const byKey=findDeviceByPublicKey(db,key);
    if(byKey) return byKey;
  }
  if(code){
    const byCode=findDeviceByCode(db,code);
    if(byCode){
      const bound=normalizeDevicePublicKey(byCode.devicePublicKey||'');
      if(!key||!bound||bound===key) return byCode;
    }
  }
  if(!hw) return null;
  const candidates=(db.devices||[]).filter(d=>normalizeHardwareId(d.androidId)===hw||normalizeHardwareId(d.imei)===hw);
  if(!candidates.length) return null;
  const exact=key?candidates.find(d=>normalizeDevicePublicKey(d.devicePublicKey||'')===key):null;
  if(exact) return exact;
  // El mismo hardware siempre vuelve al mismo registro. Una clave nueva se trata
  // como reinstalación y debe revincularse; nunca se genera otro código.
  return candidates.slice().sort((a,b)=>{
    const score=x=>(isDeviceActivated(db,x)?4:0)+(x.authorized===true?2:0)+(x.userId?1:0);
    const diff=score(b)-score(a);
    if(diff) return diff;
    return String(a.createdAt||'').localeCompare(String(b.createdAt||''));
  })[0]||null;
}
function isGhostEnrollmentDevice(db,d){
  if(!d) return false;
  if(isDeviceActivated(db,d)) return false;
  if(d.userId) return false;
  return !d.activatedAt && d.linked===false;
}
function absorbOrReleaseConflictingHardware(db,hardwareId,keepDeviceId,publicKey=''){
  const hw=normalizeHardwareId(hardwareId);
  const key=normalizeDevicePublicKey(publicKey);
  if(!hw&&!key) return [];
  const absorbed=[];
  db.devices=(db.devices||[]).filter(d=>{
    if(Number(d.id)===Number(keepDeviceId)) return true;
    const otherKey=normalizeDevicePublicKey(d.devicePublicKey||'');
    const sameInstallation=key&&otherKey?key===otherKey:(!key&&!otherKey&&(normalizeHardwareId(d.androidId)===hw||normalizeHardwareId(d.imei)===hw));
    if(!sameInstallation) return true;
    if(isDeviceActivated(db,d)) return true;
    absorbed.push(String(d.code||d.id));
    audit(db,'DEVICE_ENROLL_ABSORBED',`${d.code} instalación duplicada absorbida por activación`,'SYSTEM');
    return false;
  });
  return absorbed;
}
function findDeviceByCode(db,code){
  const c=String(code||'').trim(); if(!c) return null;
  return (db.devices||[]).find(d=>String(d.code).toLowerCase()===c.toLowerCase())||null;
}
function resolveDeviceForRequest(db,req,queryCode=''){
  let code=String(req.headers['x-device-code']||queryCode||'').trim();
  const hw=normalizeHardwareId(req.headers['x-hardware-id']||'');
  const publicKey=normalizeDevicePublicKey(req.headers['x-device-public-key']||'');
  let device=findDeviceByInstallation(db,{hardwareId:hw,publicKey,deviceCode:code});
  if(device&&!code) code=String(device.code||'');
  return {device,code};
}
function resolveSyncDeviceV189(db,req,queryCode=''){
  const resolved=resolveDeviceForRequest(db,req,queryCode);
  if(resolved.device||resolved.code) return {...resolved,legacyFallback:false};
  // Compatibilidad controlada con APK antiguas que llamaban /api/sync/pull sin enviar el código.
  // Solo se usa POS-001 si está autorizado, o el único dispositivo operativo existente.
  const operational=(db.devices||[]).filter(d=>d.authorized===true&&!d.blocked&&d.linked!==false);
  const legacy=operational.find(d=>String(d.code||'').toUpperCase()==='POS-001')||(operational.length===1?operational[0]:null);
  return legacy?{device:legacy,code:String(legacy.code||''),legacyFallback:true}:{...resolved,legacyFallback:false};
}
function updateDeviceTelemetry(device,body,req){
  device.lastSeenAt=now(); device.ip=req.socket.remoteAddress||device.ip||'';
  if(body.apkVersion) device.apkVersion=body.apkVersion;
  if(body.model) device.model=body.model;
  if(body.androidVersion) device.androidVersion=body.androidVersion;
  if(body.type && !device.type) device.type=body.type;
}
function isDeviceActivated(db,device){
  if(!device) return false;
  if(device.blocked) return false;
  if(device.linked===false) return false;
  if(device.authorized!==true) return false;
  if(!device.activatedAt) return false;
  if(db.settings.requireHardwareBinding!==false && !normalizeHardwareId(device.androidId)) return false;
  return true;
}
function resolveApkDevice(db,req,body={}){
  const deviceCode=String(req.headers['x-device-code']||body.deviceCode||'').trim();
  const hardwareId=hardwareFromRequest(req,body);
  const publicKey=normalizeDevicePublicKey(body.devicePublicKey||req.headers['x-device-public-key']||'');
  const device=findDeviceByInstallation(db,{hardwareId,publicKey,deviceCode});
  return {device,deviceCode:device?.code||deviceCode,hardwareId,publicKey};
}
function isApkClientRequest(body={},req){
  const clientType=String(body.clientType||body.origin||'web').toLowerCase();
  const deviceCode=String(req.headers['x-device-code']||body.deviceCode||'').trim();
  return ['apk','android','sunmi'].includes(clientType) || !!deviceCode || !!hardwareFromRequest(req,body);
}
/* LIZLOTTERY_R49_H2_GENERIC_LOGIN_AND_CONFIRMED_DEVICE_DELETE */
const GENERIC_LOGIN_FAILURE_MESSAGE='No se pudo iniciar sesión. Verifique sus datos o contacte al administrador.';
const GENERIC_LOGIN_DUMMY_HASH=hashPassword('LIZLOTTERY-DUMMY-CREDENTIAL-9');
function genericCredentialLoginFailure(res,db,internalCode,username='unknown'){
  audit(db,'LOGIN_DENIED',String(internalCode||'LOGIN_FAILED'),String(username||'unknown'));
  writeDb(db);
  return send(res,401,{ok:false,code:'LOGIN_FAILED',message:GENERIC_LOGIN_FAILURE_MESSAGE});
}
function denyApkLoginAsUnknownUser(res){
  return send(res,401,{ok:false,code:'LOGIN_FAILED',message:GENERIC_LOGIN_FAILURE_MESSAGE});
}
function validateDeviceHardware(db,device,hardwareId){
  const hw=normalizeHardwareId(hardwareId);
  if(!hw) return {ok:false,code:'HARDWARE_ID_REQUIRED',message:'Debe enviar el identificador del equipo'};
  if(db.settings.requireHardwareBinding===false) return {ok:true};
  const bound=normalizeHardwareId(device.androidId);
  if(!bound){ device.androidId=hw; return {ok:true,claimed:true}; }
  if(bound!==hw) return {ok:false,code:'DEVICE_HARDWARE_MISMATCH',message:'Este equipo no coincide con el dispositivo registrado'};
  const currentKey=normalizeDevicePublicKey(device.devicePublicKey||'');
  const duplicate=(db.devices||[]).find(d=>{
    if(d.id===device.id||d.linked===false||normalizeHardwareId(d.androidId)!==hw) return false;
    const otherKey=normalizeDevicePublicKey(d.devicePublicKey||'');
    // Android ID repetido se permite cuando cada instalación tiene una clave distinta.
    if(currentKey&&otherKey&&currentKey!==otherKey) return false;
    return true;
  });
  if(duplicate) return {ok:false,code:'HARDWARE_ALREADY_LINKED',message:'Esta misma instalación ya está vinculada a otro dispositivo'};
  return {ok:true};
}
function sessionBlockReason(db,auth,deviceCode,hardwareId='',options={}){
  if(!auth) return null;
  const user=(db.users||[]).find(u=>Number(u.id)===Number(auth.user?.id));
  if(!user||user.active===false) return {code:'USER_INACTIVE',message:'Usuario inactivo'};
  if(user.blocked) return {code:'USER_BLOCKED',message:'Usuario bloqueado por el administrador.'};

  const clientType=String(auth.session?.clientType||'web').toLowerCase();
  const masterWeb=clientType==='web'&&isSuperAdmin(auth);
  const userBranchId=Number(user.branchId||(user.branchIds||[])[0]||0);
  if(!masterWeb){
    const branch=(db.branches||[]).find(b=>Number(b.id)===userBranchId);
    if(!branch||branch.active===false) return {code:'BRANCH_INACTIVE',message:'Banca desactivada por el administrador.'};
    const license=branchLicenseOk(branch);
    if(!license.ok) return {code:license.code,message:license.message};
  }

  const expectedCode=String(auth.session?.deviceCode||'').trim();
  const presentedCode=String(deviceCode||'').trim();
  const deviceSession=!!expectedCode||['apk','android','sunmi','pos'].includes(clientType);
  if(!deviceSession) return null;
  if(!expectedCode) return {code:'DEVICE_SESSION_UNBOUND',message:'La sesión no está vinculada a un dispositivo autorizado.'};
  if(!presentedCode) return {code:'DEVICE_IDENTITY_REQUIRED',message:'El dispositivo debe identificarse en cada solicitud.'};
  if(expectedCode.toLowerCase()!==presentedCode.toLowerCase()) return {code:'DEVICE_SESSION_MISMATCH',message:'La sesión pertenece a otro dispositivo.'};

  const device=findDeviceByCode(db,expectedCode);
  if(!device) return {code:'DEVICE_NOT_FOUND',message:'El dispositivo de esta sesión ya no existe.'};
  if(device.blocked) return {code:'DEVICE_BLOCKED',message:'Dispositivo bloqueado por el administrador.'};
  if(device.linked===false) return {code:'DEVICE_UNLINKED',message:'Dispositivo desvinculado. Debe activarse de nuevo.'};
  if(device.authorized!==true) return {code:'DEVICE_NOT_AUTHORIZED',message:'Dispositivo no autorizado.'};
  if(!device.userId||Number(device.userId)!==Number(user.id)) return {code:'DEVICE_USER_MISMATCH',message:'El dispositivo ya no está asignado a este usuario.'};

  const assignedBranches=(user.branchIds||[user.branchId]).map(Number);
  if(device.branchId&&!assignedBranches.includes(Number(device.branchId))) return {code:'DEVICE_BRANCH_MISMATCH',message:'El dispositivo pertenece a una banca no asignada al usuario.'};
  const deviceBranch=(db.branches||[]).find(b=>Number(b.id)===Number(device.branchId));
  if(!deviceBranch||deviceBranch.active===false) return {code:'DEVICE_BRANCH_INACTIVE',message:'La banca del dispositivo está desactivada.'};
  const deviceLicense=branchLicenseOk(deviceBranch);
  if(!deviceLicense.ok) return {code:deviceLicense.code,message:deviceLicense.message};

  const sessionHw=normalizeHardwareId(auth.session?.hardwareId||'');
  const deviceHw=normalizeHardwareId(device.androidId||device.imei||'');
  const expectedHw=sessionHw||deviceHw;
  const presentedHw=normalizeHardwareId(hardwareId||'');
  if(sessionHw&&deviceHw&&sessionHw!==deviceHw) return {code:'DEVICE_HARDWARE_MISMATCH',message:'El hardware de la sesión ya no coincide con el dispositivo autorizado.'};
  if(options.requirePresentedHardware!==false&&expectedHw&&!presentedHw) return {code:'DEVICE_HARDWARE_IDENTITY_REQUIRED',message:'El hardware debe identificarse en cada solicitud.'};
  if(presentedHw&&expectedHw&&presentedHw!==expectedHw) return {code:'DEVICE_SESSION_HARDWARE_MISMATCH',message:'La solicitud proviene de otro hardware.'};
  return null;
}
function authBlockForRequest(db,auth,req,options={}){
  return sessionBlockReason(
    db,
    auth,
    req.headers['x-device-code']||'',
    req.headers['x-hardware-id']||'',
    {requirePresentedHardware:options.requirePresentedHardware!==false}
  );
}
function rejectBlockedAuth(req,res,db,auth,options={}){
  const block=authBlockForRequest(db,auth,req,options);
  if(!block) return false;
  // H39: una solicitud sin encabezados de identidad se bloquea, pero no destruye
  // una sesión válida. El siguiente intento del WebView puede reenviar la identidad.
  const identityHeaderMissing=['DEVICE_IDENTITY_REQUIRED','DEVICE_HARDWARE_IDENTITY_REQUIRED'].includes(String(block.code||''));
  if(!identityHeaderMissing){
    revokeSessions(db,{sessionId:auth.session.id});
    writeDb(db,{bumpRevision:false});
  }
  send(res,403,{ok:false,forceLogout:!identityHeaderMissing,retryIdentity:identityHeaderMissing,...block});
  return true;
}
function devicesLiveStatus(db,{purge=false}={}){
  if(purge) purgeStaleEnrollments(db);
  const live=[...wsClients].filter(c=>c.authenticated && c.ws.readyState===1);
  return (db.devices||[]).map(d=>{
    const online=live.some(c=>String(c.deviceCode).toLowerCase()===String(d.code).toLowerCase());
    const wsClient=live.find(c=>String(c.deviceCode).toLowerCase()===String(d.code).toLowerCase());
    const seenOnline=isDeviceRecentlySeen(d,DEVICE_PENDING_LIVE_MS);
    const isLive=online||seenOnline;
    const pendingLive=d.authorized===false&&!d.blocked&&isLive;
    return {...d, wsOnline:online, wsUser:wsClient?.username||'', wsSince:wsClient?.connectedAt||null, seenOnline, isLive, pendingLive, secondsSinceSeen:Math.round(deviceLastSeenMs(d)/1000)};
  });
}
function revokeSessions(db,{userId,deviceCode,token,sessionId}={}){
  const before=(db.sessions||[]).length;
  db.sessions=(db.sessions||[]).filter(s=>{
    if(token && sessionMatchesToken(s,token)) return false;
    if(sessionId && Number(s.id)===Number(sessionId)) return false;
    if(userId && Number(s.userId)===Number(userId)) return false;
    if(deviceCode && String(s.deviceCode).toLowerCase()===String(deviceCode).toLowerCase()) return false;
    return true;
  });
  return before-(db.sessions||[]).length;
}

function defaultPrinter(db){
  db.printers ||= [];
  return db.printers.find(p=>p.default && p.active) || db.printers.find(p=>p.active) || null;
}
function normalizePrinter(body){
  return {
    name: String(body.name||'Impresora').trim(),
    type: String(body.type||'browser').toLowerCase(), // sunmi, escpos, bluetooth, usb, network, browser
    width: String(body.width||'58mm'),
    branchId: Number(body.branchId||1),
    deviceId: Number(body.deviceId||1),
    default: !!body.default,
    active: body.active !== false,
    connection: {
      ip: String(body.ip||body.connection?.ip||''),
      port: Number(body.port||body.connection?.port||9100),
      bluetoothName: String(body.bluetoothName||body.connection?.bluetoothName||''),
      usbName: String(body.usbName||body.connection?.usbName||''),
      notes: String(body.notes||body.connection?.notes||'')
    }
  };
}
const PRINT_JOB_STATUSES=new Set(['PENDIENTE','PROCESANDO','IMPRESO','ERROR','CANCELADO']);
const PRINT_JOB_TRANSITIONS={
  PENDIENTE:new Set(['PROCESANDO','IMPRESO','ERROR','CANCELADO']),
  PROCESANDO:new Set(['IMPRESO','ERROR','CANCELADO']),
  ERROR:new Set(['PENDIENTE','PROCESANDO','IMPRESO','CANCELADO']),
  IMPRESO:new Set([]),
  CANCELADO:new Set([])
};
function printJobTicket(db,job){return (db.tickets||[]).find(t=>String(t.id)===String(job?.ticketId)||String(t.code)===String(job?.code))||null}
function printJobVisibleToAuth(db,auth,job){
  if(isSuperAdmin(auth)) return true;
  const ticket=printJobTicket(db,job);
  return !!ticket && filterByBranchScope(auth,[ticket]).length>0;
}
function scopedPrintQueue(db,auth){return (db.printQueue||[]).filter(j=>printJobVisibleToAuth(db,auth,j))}
function createPrintJob(db, ticket, printer, authUser, options={}){
  const clientPrintId=String(options.clientPrintId||'').trim().slice(0,160);
  const job={ id:uid(), ticketId:ticket.id, code:ticket.code, printerId:printer?.id||null, printerType:printer?.type||'browser', width:printer?.width||'58mm', status:'PENDIENTE', attempts:0, thermal:ticketThermal(ticket,db), createdAt:now(), createdBy:authUser?.username||'system' };
  if(clientPrintId) job.clientPrintId=clientPrintId;
  db.printQueue ||= [];
  db.printQueue.unshift(job);
  db.printQueue=db.printQueue.slice(0,500);
  return job;
}
function updatePrintJobStatus(job,nextStatus,errorMessage=''){
  const current=String(job?.status||'PENDIENTE').toUpperCase();
  const next=String(nextStatus||current).toUpperCase();
  if(!PRINT_JOB_STATUSES.has(next)) return {ok:false,status:400,code:'PRINT_STATUS_INVALID',message:'Estado de impresión inválido'};
  if(next!==current && !(PRINT_JOB_TRANSITIONS[current]||new Set()).has(next)) return {ok:false,status:409,code:'PRINT_STATUS_TRANSITION_INVALID',message:`Transición de impresión no permitida: ${current} -> ${next}`};
  job.status=next; job.updatedAt=now();
  if(next==='PROCESANDO'&&next!==current) job.attempts=Number(job.attempts||0)+1;
  if(next==='IMPRESO'){job.printedAt=now();job.lastError=''}
  if(next==='ERROR') job.lastError=String(errorMessage||'Error de impresión').trim().slice(0,500);
  if(next==='CANCELADO') job.canceledAt=now();
  return {ok:true,job};
}
function thermalContractState(thermal,expectedCode=''){
  const raw=String(thermal||'');
  const marker=String.fromCharCode(30);
  const sectionMarkers=raw.split(marker).slice(1).map(part=>Number(String(part).split('\n')[0])).filter(Number.isFinite);
  const upper=raw.toUpperCase();
  const checks={
    nonEmpty:raw.trim().length>0,
    hasCode:expectedCode?raw.includes(String(expectedCode)):(upper.includes('CODIGO:')||upper.includes('CÓDIGO:')||upper.includes('TICKET:')),
    hasTotal:upper.includes('TOTAL'),
    hasQrText:upper.includes('QR/CODIGO')||upper.includes('ESCANEAR PARA VALIDAR'),
    sectioned:sectionMarkers.length>=3,
    safeLength:Buffer.byteLength(raw,'utf8')<=65535
  };
  return {ok:Object.values(checks).every(Boolean),checks,bytes:Buffer.byteLength(raw,'utf8'),sectionMarkers};
}
function androidPrintBridgeState(){
  const main=path.join(ROOT,'APK-WebView-v129-LimpiaEstable','app','src','main','java','com','valeriofix','loteria','MainActivity.java');
  const manifest=path.join(ROOT,'APK-WebView-v129-LimpiaEstable','app','src','main','AndroidManifest.xml');
  let source=''; try{source=fs.readFileSync(main,'utf8')}catch{}
  const versionMatch=source.match(/getPrintBridgeVersion\s*\(\s*\)\s*\{\s*return\s+(\d+)\s*;/s);
  const bridgeVersion=versionMatch?Number(versionMatch[1]):0;
  const checks={
    mainActivity:fs.existsSync(main),manifest:fs.existsSync(manifest),bridgeVersion:bridgeVersion>=5,
    printTicketWithQr:source.includes('printTicketWithQR'),sunmiState:source.includes('updatePrinterState'),
    noBackup:(()=>{try{return /android:allowBackup="false"/.test(fs.readFileSync(manifest,'utf8'))}catch{return false}})()
  };
  return {ok:Object.values(checks).every(Boolean),bridgeVersion,checks};
}
function printDiagnosticSnapshot(db){
  const printer=defaultPrinter(db);
  const sample={id:0,code:'VF-RC-PRINT',branchId:(db.branches||[])[0]?.id||1,userId:(db.users||[])[0]?.id||1,customerName:'Prueba release',plays:[{lottery:'Nacional',lotteryId:(db.lotteries||[])[0]?.id||1,type:'directo',number:'12',amount:10}],total:10,status:'PRUEBA',prize:0,paidAmount:0,createdAt:'2026-07-05T02:30:00.000Z'};
  const thermal=ticketThermal(sample,db);
  const contract=thermalContractState(thermal,sample.code);
  const localDate=formatSystemDateTime(sample.createdAt,db);
  const timezoneOk=systemDateKey(sample.createdAt,db)==='2026-07-04' && /04\/07\/2026|7\/4\/2026|04-07-2026/.test(localDate.replace(/‎|‏/g,''));
  const android=androidPrintBridgeState();
  const checks={defaultPrinter:!!printer,thermalContract:contract.ok,timezone:timezoneOk,androidBridge:android.ok};
  return {ok:Object.values(checks).every(Boolean),checks,printer:printer?{id:printer.id,name:printer.name,type:printer.type,width:printer.width,active:printer.active!==false}:null,thermal:{contract,localDate,timezone:systemTimeZone(db),preview:thermal.slice(0,1200)},android,queue:{total:(db.printQueue||[]).length,pending:(db.printQueue||[]).filter(j=>j.status==='PENDIENTE').length,error:(db.printQueue||[]).filter(j=>j.status==='ERROR').length},generatedAt:now()};
}

function cleanNumber(n){ return String(n||'').replace(/[^0-9]/g,''); }
function superPaleCrossWins(play, resultA, resultB){
  const nums=cleanNumber(play.number).match(/\d{2}/g)||[];
  if(nums.length<2) return false;
  const wA=cleanNumber(resultA?.first||'');
  const wB=cleanNumber(resultB?.first||'');
  return wA && wB && nums[0]===wA && nums[1]===wB;
}
function playWins(play, result){
  const win=[result.first,result.second,result.third].map(cleanNumber).filter(Boolean);
  if(win.length<1) return false;
  const nums=cleanNumber(play.number).match(/\d{2}/g)||[cleanNumber(play.number).padStart(2,'0').slice(-2)];
  if(play.type==='directo') return nums[0]===win[0];
  if(play.type==='pale') return nums.length>=2 && nums[0]===win[0] && nums[1]===win[1];
  if(play.type==='superpale'){
    const linked=Number(play.linkedLotteryId||play.lotteryId2||0);
    if(linked){
      const rid=Number(result.lotteryId);
      if(rid===Number(play.lotteryId)) return nums[0]===win[0];
      if(rid===linked) return nums[1]===win[0];
      return false;
    }
    return nums.length>=2 && ((nums[0]===win[0] && nums[1]===win[1]) || (nums[0]===win[1] && nums[1]===win[2]));
  }
  if(play.type==='tripleta') return nums.length>=3 && nums[0]===win[0] && nums[1]===win[1] && nums[2]===win[2];
  return false;
}
function ticketWinningDetail(db, ticket){
  const multipliers=db.settings.payoutMultipliers||{directo:70,pale:1000,superpale:1000,tripleta:60000};
  const ticketDate=ticketDateKey(ticket,db);
  const lotName=(id)=>(db.lotteries.find(l=>Number(l.id)===Number(id))?.name)||('Lotería '+id);
  const wins=[];
  (ticket.plays||[]).forEach(p=>{
    const isLinkedSuper=String(p.type||'').toLowerCase()==='superpale' && Number(p.linkedLotteryId||p.lotteryId2||0);
    if(isLinkedSuper){
      const lid1=Number(p.lotteryId), lid2=Number(p.linkedLotteryId||p.lotteryId2);
      const r1=(db.results||[]).find(r=>Number(r.lotteryId)===lid1 && r.date===ticketDate);
      const r2=(db.results||[]).find(r=>Number(r.lotteryId)===lid2 && r.date===ticketDate);
      if(r1 && r2 && superPaleCrossWins(p,r1,r2)){
        wins.push({lottery:lotName(lid1)+' + '+lotName(lid2),type:p.type,number:p.number,amount:Number(p.amount||0),prize:Number(p.amount||0)*Number(multipliers.superpale||0),winningNumbers:[r1.first,r2.first].filter(Boolean)});
      }
      return;
    }
    const result=(db.results||[]).find(r=>Number(r.lotteryId)===Number(p.lotteryId) && r.date===ticketDate);
    if(result && playWins(p,result)){
      wins.push({lottery:lotName(p.lotteryId),type:p.type,number:p.number,amount:Number(p.amount||0),prize:Number(p.amount||0)*Number(multipliers[p.type]||0),winningNumbers:[result.first,result.second,result.third].filter(Boolean)});
    }
  });
  return {wins,totalPrize:wins.reduce((a,w)=>a+w.prize,0)};
}
function ticketResultEvaluation(db, ticket){
  const multipliers=db.settings.payoutMultipliers||{directo:70,pale:1000,superpale:1000,tripleta:60000};
  const ticketDate=ticketDateKey(ticket,db);
  const plays=Array.isArray(ticket.plays)?ticket.plays:[];
  const ticketTime=new Date(ticket.createdAt||0).getTime();
  let prize=0;
  let hasAnyResult=false;
  let missingResults=0;
  let checkedPlays=0;
  let createdAfterWinningDraw=false;
  const findResult=(lid)=>(db.results||[]).find(r=>Number(r.lotteryId)===Number(lid) && r.date===ticketDate);
  for(const p of plays){
    const type=String(p.type||'').toLowerCase();
    const isLinkedSuper=type==='superpale' && Number(p.linkedLotteryId||p.lotteryId2||0);
    if(isLinkedSuper){
      const lid1=Number(p.lotteryId), lid2=Number(p.linkedLotteryId||p.lotteryId2);
      const r1=findResult(lid1), r2=findResult(lid2);
      if(!r1 || !r2){
        if(r1 || r2) hasAnyResult=true;
        missingResults++;
        continue;
      }
      hasAnyResult=true;
      checkedPlays++;
      if(superPaleCrossWins(p,r1,r2)){
        const pz=Number(p.amount||0)*Number(multipliers.superpale||0);
        prize += pz;
        const d1=new Date(r1.publishedAt||r1.createdAt||0).getTime();
        const d2=new Date(r2.publishedAt||r2.createdAt||0).getTime();
        if(ticketTime>0 && ((d1>0 && ticketTime>d1) || (d2>0 && ticketTime>d2))) createdAfterWinningDraw=true;
      }
      continue;
    }
    const result=findResult(p.lotteryId);
    if(!result){
      missingResults++;
      continue;
    }
    hasAnyResult=true;
    checkedPlays++;
    if(playWins(p,result)){
      const pz=Number(p.amount||0)*Number(multipliers[type]||0);
      prize += pz;
      const drawTime=new Date(result.publishedAt||result.createdAt||0).getTime();
      if(ticketTime>0 && drawTime>0 && ticketTime>drawTime) createdAfterWinningDraw=true;
    }
  }
  const complete=plays.length>0 && missingResults===0;
  return {complete, hasAnyResult, missingResults, checkedPlays, prize, createdAfterWinningDraw};
}

function applyTicketResultStatus(db, ticket){
  if(!ticket || ticket.status==='ANULADO' || ticket.status==='CANCELADO' || ticket.status==='PAGADO' || ticket.status==='FRAUDE' || ticket.prizeCanceled===true) return false;
  const beforeStatus=String(ticket.status||'');
  const beforePrize=Number(ticket.prize||0);
  const ev=ticketResultEvaluation(db,ticket);
  if(!ev.hasAnyResult && !ev.complete) return false;
  if(ev.prize>0 && ev.createdAfterWinningDraw){
    ticket.prize=0;
    ticket.status='FRAUDE';
    ticket.fraudReason=ticket.fraudReason||'Ticket creado después del sorteo con jugada ganadora';
  }else if(ev.prize>0){
    ticket.prize=Number(ev.prize||0);
    ticket.status='GANADOR';
  }else if(ev.complete){
    ticket.prize=0;
    ticket.status='PERDEDOR';
  }else{
    ticket.prize=0;
    ticket.status='PENDIENTE';
  }
  const changed=beforeStatus!==String(ticket.status||'') || beforePrize!==Number(ticket.prize||0);
  if(changed) ticket.updatedAt=now();
  return changed;
}

function recalcTickets(db, result){
  let touched=0;
  db.tickets.forEach(t=>{
    if(ticketDateKey(t,db)!==String(result.date||'')) return;
    const relevant=(t.plays||[]).some(p=> Number(p.lotteryId)===Number(result.lotteryId) || Number(p.linkedLotteryId||p.lotteryId2||0)===Number(result.lotteryId));
    if(!relevant) return;
    if(applyTicketResultStatus(db,t)){
      touched++;
      if(t.status==='FRAUDE') audit(db,'FRAUD_BLOCK_POST_DRAW',`${t.code}: premio anulado por venta posterior al sorteo`,'sistema');
    }
  });
  return touched;
}

function recalcAllTicketsWithResults(db){
  let touched=0;
  (db.tickets||[]).forEach(t=>{ if(applyTicketResultStatus(db,t)) touched++; });
  return touched;
}

function recalcTicketWithAllResults(db, ticket){
  return applyTicketResultStatus(db,ticket) ? 1 : 0;
}

function generateTicketCode(db){
  for(let attempt=0;attempt<20;attempt++){
    const code='VF-'+crypto.randomBytes(8).toString('hex').toUpperCase();
    if(!(db.tickets||[]).some(ticket=>String(ticket.code||'').toUpperCase()===code))return code;
  }
  throw httpRequestError(503,'TICKET_CODE_GENERATION_FAILED','No se pudo generar un código único de ticket');
}

function isPrivateOrReservedIp(address){
  const value=String(address||'').trim().toLowerCase().replace(/^\[|\]$/g,'');
  const version=net.isIP(value);
  if(version===4){
    const parts=value.split('.').map(Number);if(parts.length!==4||parts.some(x=>!Number.isInteger(x)||x<0||x>255))return true;
    const [a,b,c]=parts;
    return a===0||a===10||a===127||(a===100&&b>=64&&b<=127)||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&b===0)||(a===192&&b===168)||(a===198&&[18,19].includes(b))||(a===198&&b===51&&c===100)||(a===203&&b===0&&c===113)||a>=224;
  }
  if(version===6){
    if(value==='::'||value==='::1')return true;
    if(value.startsWith('fc')||value.startsWith('fd')||value.startsWith('fe8')||value.startsWith('fe9')||value.startsWith('fea')||value.startsWith('feb'))return true;
    if(value.startsWith('::ffff:'))return isPrivateOrReservedIp(value.slice(7));
    return value.startsWith('2001:db8:');
  }
  return true;
}
function validatePublicSourceUrl(urlText){
  let u;try{u=new URL(String(urlText||''))}catch{return {ok:false,message:'La URL no es válida'}}
  if(!['http:','https:'].includes(u.protocol))return {ok:false,message:'La URL debe comenzar con http:// o https://'};
  if(u.username||u.password)return {ok:false,message:'La URL no puede contener usuario ni contraseña'};
  const host=String(u.hostname||'').trim().toLowerCase().replace(/^\[|\]$/g,'').replace(/\.$/,'');
  const explicitlyAllowed=RESULT_SOURCE_PRIVATE_HOST_ALLOWLIST.has(host);
  if(!explicitlyAllowed&&(!host||host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.internal')))return {ok:false,message:'No se permiten direcciones locales'};
  if(!explicitlyAllowed&&net.isIP(host)&&isPrivateOrReservedIp(host))return {ok:false,message:'No se permiten direcciones privadas o reservadas'};
  return {ok:true,url:u.toString()};
}
async function resolveSafeExternalUrl(urlText){
  const checked=validatePublicSourceUrl(urlText);if(!checked.ok)throw httpRequestError(400,'SOURCE_URL_BLOCKED',checked.message);
  const u=new URL(checked.url),host=String(u.hostname||'').replace(/^\[|\]$/g,'');
  let resolved=[];
  try{resolved=await dns.lookup(host,{all:true,verbatim:true})}
  catch{throw httpRequestError(502,'SOURCE_DNS_FAILED','No se pudo resolver el dominio de la fuente')}
  if(!resolved.length)throw httpRequestError(502,'SOURCE_DNS_EMPTY','El dominio de la fuente no devolvió direcciones');
  if(!RESULT_SOURCE_PRIVATE_HOST_ALLOWLIST.has(host.toLowerCase())&&resolved.some(item=>isPrivateOrReservedIp(item.address)))throw httpRequestError(400,'SOURCE_PRIVATE_ADDRESS','La fuente apunta a una red privada o reservada');
  const selected=resolved.find(item=>Number(item.family)===4)||resolved[0];
  return {url:u,address:selected.address,family:Number(selected.family)||net.isIP(selected.address)};
}
function requestSafeExternalText(target,timeoutMs){
  return new Promise((resolve,reject)=>{
    const u=target.url,client=u.protocol==='https:'?https:http;
    let settled=false,total=0;const chunks=[];
    const done=(error,value)=>{if(settled)return;settled=true;error?reject(error):resolve(value)};
    const request=client.request({
      protocol:u.protocol,hostname:u.hostname.replace(/^\[|\]$/g,''),port:u.port||(u.protocol==='https:'?443:80),path:u.pathname+u.search,method:'GET',
      servername:u.hostname.replace(/^\[|\]$/g,''),
      lookup:(hostname,options,callback)=>callback(null,target.address,target.family),
      headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/150.0 Safari/537.36','Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,text/csv;q=0.8,*/*;q=0.5','Accept-Language':'es-DO,es;q=0.9,en;q=0.6','Accept-Encoding':'identity','Cache-Control':'no-cache','Host':u.host}
    },response=>{
      const declared=Number(response.headers['content-length']||0);
      if(Number.isFinite(declared)&&declared>RESULT_SOURCE_MAX_BYTES){response.resume();return done(httpRequestError(413,'SOURCE_RESPONSE_TOO_LARGE',`La fuente supera el límite de ${RESULT_SOURCE_MAX_BYTES} bytes`))}
      response.on('data',chunk=>{if(settled)return;const data=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);total+=data.length;if(total>RESULT_SOURCE_MAX_BYTES){response.destroy();return done(httpRequestError(413,'SOURCE_RESPONSE_TOO_LARGE',`La fuente supera el límite de ${RESULT_SOURCE_MAX_BYTES} bytes`))}chunks.push(data)});
      response.on('error',error=>done(error));
      response.on('end',()=>done(null,{status:Number(response.statusCode||0),headers:response.headers,text:Buffer.concat(chunks,total).toString('utf8')}));
    });
    request.setTimeout(timeoutMs,()=>request.destroy(httpRequestError(504,'SOURCE_TIMEOUT','La fuente tardó demasiado en responder')));
    request.on('error',error=>done(error));request.end();
  });
}
async function fetchText(urlText,timeoutMs=8000){
  let current=String(urlText||'');
  for(let redirect=0;redirect<=RESULT_SOURCE_MAX_REDIRECTS;redirect++){
    const target=await resolveSafeExternalUrl(current),response=await requestSafeExternalText(target,timeoutMs),status=response.status;
    if([301,302,303,307,308].includes(status)){
      const location=String(response.headers.location||'');
      if(!location)throw httpRequestError(502,'SOURCE_REDIRECT_INVALID','La fuente respondió con una redirección sin destino');
      if(redirect>=RESULT_SOURCE_MAX_REDIRECTS)throw httpRequestError(508,'SOURCE_TOO_MANY_REDIRECTS','La fuente excedió el máximo de redirecciones');
      current=new URL(location,target.url).toString();continue;
    }
    return {ok:status>=200&&status<300,status,text:response.text,contentType:String(response.headers['content-type']||''),finalUrl:target.url.toString(),bytes:Buffer.byteLength(response.text,'utf8')};
  }
  throw httpRequestError(508,'SOURCE_TOO_MANY_REDIRECTS','La fuente excedió el máximo de redirecciones');
}

const RESULT_SOURCE_PREVIEW_TTL_MS=10*60*1000;
const resultSourcePreviewCache=new Map();
const DEFAULT_SOURCE_BLOCKED_WORDS=['publicidad','anuncio','patrocinado','sponsored','promo','promoción','oferta','banner','ejemplo','sample','demo','placeholder','prueba','teléfono','telefono','whatsapp','copyright'];
function clampNumber(value,min,max,fallback){const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback}
function normalizeSourceMapping(value={},type='json'){
  const v=value&&typeof value==='object'&&!Array.isArray(value)?value:{};const t=String(type||'json').toLowerCase();
  const defaults=t==='xml'?{rowSelector:'resultado|result|item',lottery:'loteria|lottery|nombre',date:'fecha|date',time:'hora|time',first:'primero|first|numero1',second:'segundo|second|numero2',third:'tercero|third|numero3',drawName:'sorteo|drawName'}:
    t==='web'?{rowSelector:'',lottery:'.lottery|.loteria|[data-lottery]',date:'.date|.fecha|[data-date]',time:'.time|.hora|[data-time]',first:'.first|.primero|[data-first]',second:'.second|.segundo|[data-second]',third:'.third|.tercero|[data-third]',drawName:'.draw|.sorteo'}:
    {rowsPath:'',rowSelector:'',lottery:'lotteryId|loteriaId|lottery|loteria|lotteryName|nombreLoteria',date:'date|fecha|drawDate',time:'time|hora|drawTime|sorteo_hora',first:'first|primero|numero1|number1|n1|resultado|result|numeroGanador',second:'second|segundo|numero2|number2|n2',third:'third|tercero|numero3|number3|n3',drawName:'drawName|sorteo_nombre|sorteo'};
  const text=(x,max=500)=>String(x??'').trim().slice(0,max);
  return {rowsPath:text(v.rowsPath??defaults.rowsPath??'',300),rowSelector:text(v.rowSelector??v.rowTag??defaults.rowSelector??'',300),rowPattern:text(v.rowPattern||'',600),lottery:text(v.lottery??v.lotteryField??defaults.lottery??'',300),date:text(v.date??v.dateField??defaults.date??'',300),time:text(v.time??v.timeField??defaults.time??'',300),first:text(v.first??v.firstField??defaults.first??'',300),second:text(v.second??v.secondField??defaults.second??'',300),third:text(v.third??v.thirdField??defaults.third??'',300),drawName:text(v.drawName??v.drawField??defaults.drawName??'',300)};
}
function normalizeSourceValidation(value={}){
  const v=value&&typeof value==='object'&&!Array.isArray(value)?value:{};const blocked=Array.isArray(v.blockedWords)?v.blockedWords:String(v.blockedWords||'').split(/[,;\n]+/);
  return {requireThreeNumbers:v.requireThreeNumbers!==false,requireTime:v.requireTime===true,maxAgeDays:Math.round(clampNumber(v.maxAgeDays,0,365,10)),futureGraceMinutes:Math.round(clampNumber(v.futureGraceMinutes,0,180,10)),allowFutureDate:v.allowFutureDate===true,allowServerDateFallback:v.allowServerDateFallback===true,dateFormat:['auto','ymd','dmy','mdy'].includes(String(v.dateFormat||'').toLowerCase())?String(v.dateFormat).toLowerCase():'auto',blockedWords:[...new Set([...DEFAULT_SOURCE_BLOCKED_WORDS,...blocked.map(x=>String(x||'').trim().toLowerCase()).filter(Boolean)])].slice(0,80)};
}
function normalizeResultSourceConfig(raw={},current={}){
  const b={...current,...(raw&&typeof raw==='object'?raw:{})};const type=String(b.type||'json').trim().toLowerCase();
  return {...b,name:String(b.name||'').trim().slice(0,100),url:String(b.url||'').trim().slice(0,2000),type:['json','csv','xml','web','dgii-rd'].includes(type)?type:'json',active:b.active===true,priority:Math.round(clampNumber(b.priority,1,999,1)),lotteryId:b.lotteryId?Number(b.lotteryId):null,defaultLottery:String(b.defaultLottery||'').trim().slice(0,100),autoCreateLotteries:b.autoCreateLotteries!==false,simpleMode:b.simpleMode===true,liveRefreshSeconds:Math.round(clampNumber(b.liveRefreshSeconds,10,300,20)),mapping:normalizeSourceMapping(b.mapping||b,type),validation:normalizeSourceValidation(b.validation||b),requirePreviewApproval:b.requirePreviewApproval!==false};
}
function ensureResultSourceSettings(db){
  db.settings ||= {};db.settings.autoImportEverySeconds=Math.round(clampNumber(db.settings.autoImportEverySeconds,15,3600,Number(db.settings.autoImportEveryMinutes||0)*60||30));db.settings.autoImportEveryMinutes=Number((db.settings.autoImportEverySeconds/60).toFixed(2));db.settings.lastResultSyncAt=db.settings.lastResultSyncAt||null;db.settings.lastResultSyncAttemptAt=db.settings.lastResultSyncAttemptAt||null;db.settings.lastResultSyncError=String(db.settings.lastResultSyncError||'');db.settings.lastResultSourceUsed=String(db.settings.lastResultSourceUsed||'');db.settings.resultSyncState=String(db.settings.resultSyncState||'idle');
  db.resultSources=(db.resultSources||[]).map(source=>{const clean=normalizeResultSourceConfig(source,source);clean.id=source.id;clean.createdAt=source.createdAt||now();clean.mappingApprovedAt=source.mappingApprovedAt||source.createdAt||now();clean.mappingApprovedBy=source.mappingApprovedBy||'migración V183';clean.active=source.active!==false;return {...source,...clean}});return db.resultSources;
}
function sourceConfigFingerprint(source){const clean=normalizeResultSourceConfig(source,source);const stable={name:clean.name,url:clean.url,type:clean.type,lotteryId:clean.lotteryId,defaultLottery:clean.defaultLottery,autoCreateLotteries:clean.autoCreateLotteries,simpleMode:clean.simpleMode,liveRefreshSeconds:clean.liveRefreshSeconds,mapping:clean.mapping,validation:clean.validation};return crypto.createHash('sha256').update(JSON.stringify(stable)).digest('hex')}
function cleanupSourcePreviewCache(){const cutoff=Date.now()-RESULT_SOURCE_PREVIEW_TTL_MS;for(const [key,val] of resultSourcePreviewCache)if(Number(val.createdMs||0)<cutoff)resultSourcePreviewCache.delete(key)}
function parseDateValue(v,format='auto'){
  if(v===undefined||v===null||String(v).trim()==='')return '';const s=String(v).trim().replace(/[.]/g,'/');if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;
  let m=s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(m){let a=Number(m[1]),b=Number(m[2]),y=Number(m[3]),day,month;if(format==='mdy'){month=a;day=b}else{day=a;month=b}const d=new Date(Date.UTC(y,month-1,day));if(d.getUTCFullYear()===y&&d.getUTCMonth()===month-1&&d.getUTCDate()===day)return `${y}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;}
  m=s.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);if(m){const y=Number(m[1]),month=Number(m[2]),day=Number(m[3]);const d=new Date(Date.UTC(y,month-1,day));if(d.getUTCFullYear()===y&&d.getUTCMonth()===month-1&&d.getUTCDate()===day)return `${y}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;}
  const d=new Date(s);if(!Number.isNaN(d.getTime()))return d.toISOString().slice(0,10);return '';
}
function lotteryByAny(db,raw){if(!raw)return null;const s=String(raw).trim().toLowerCase();return (db.lotteries||[]).find(l=>String(l.id)===s||String(l.name||'').toLowerCase()===s||String(l.code||'').toLowerCase()===s)}
function normalizeDrawTime(value){
  const s=String(value??'').trim();
  const m=s.match(/\b([01]?\d|2[0-3]):([0-5]\d)\s*(a\.?m\.?|p\.?m\.?)?\b/i);
  if(!m)return '';
  let hour=Number(m[1]);const suffix=String(m[3]||'').toLowerCase().replace(/\./g,'');
  if(suffix==='pm'&&hour<12)hour+=12;
  if(suffix==='am'&&hour===12)hour=0;
  if(hour>23)return '';
  return `${String(hour).padStart(2,'0')}:${m[2]}`;
}
function normalizeResultRow(db,row,source,evidence=''){
  const configuredLottery=(source?.lotteryId?lotteryByAny(db,source.lotteryId):null)||lotteryByAny(db,source?.defaultLottery||'');const rawLottery=row.lotteryId??row.loteriaId??row.idLoteria??row.lottery??row.loteria??row.name??row.nombre;const rowLottery=lotteryByAny(db,rawLottery);let lottery=rowLottery||configuredLottery;
  if(!lottery&&source?.autoCreateLotteries!==false){const candidateName=row.lotteryName??row.nombreLoteria??row.loteriaNombre??row.lottery??row.loteria??row.sorteo_nombre??row.drawName??row.name??row.nombre;lottery=ensureSourceLottery(db,candidateName,source)}
  if(!lottery||lottery.active===false)return null;const first=row.first??row.primero??row.numero1??row.number1??row.n1??row.resultado??row.result??row.numero??row.numeroGanador;if(first===undefined||first===null||String(first).trim()==='')return null;
  let date=parseDateValue(row.date??row.fecha??row.drawDate,source?.validation?.dateFormat||'auto');if(!date&&source?.validation?.allowServerDateFallback)date=systemDateKey(now(),db);if(!date)return null;const secondRaw=row.second??row.segundo??row.numero2??row.number2??row.n2;const thirdRaw=row.third??row.tercero??row.numero3??row.number3??row.n3;
  return {id:uid(),lotteryId:lottery.id,lottery:lottery.name,date,first:formatNumber(first,'directo'),second:secondRaw!==undefined&&secondRaw!==null&&String(secondRaw).trim()!==''?formatNumber(secondRaw,'directo'):'',third:thirdRaw!==undefined&&thirdRaw!==null&&String(thirdRaw).trim()!==''?formatNumber(thirdRaw,'directo'):'',drawTime:normalizeDrawTime(row.time??row.hora??row.drawTime??row.sorteo_hora),drawName:String(row.drawName??row.sorteo_nombre??row.sorteo??'').trim().slice(0,100),source:source.name||source.url||'api',sourceId:source.id!==undefined&&source.id!==null?String(source.id):null,sourceIds:source.id!==undefined&&source.id!==null?[String(source.id)]:[],sourceName:source.name||source.url||'api',sourceNames:[source.name||source.url||'api'],sourceType:String(source.type||'json'),sourceImportedAt:now(),sourceEvidence:String(evidence||'').replace(/\s+/g,' ').trim().slice(0,800),createdAt:now(),userId:1};
}
function getObjectPath(obj,pathText){for(const candidate of String(pathText||'').split('|').map(x=>x.trim()).filter(Boolean)){if(candidate.startsWith('fixed:'))return candidate.slice(6);const parts=candidate.replace(/\[(\d+)\]/g,'.$1').split('.').filter(Boolean);let cur=obj;for(const part of parts){if(cur===undefined||cur===null){cur=undefined;break}cur=cur[part]}if(cur!==undefined&&cur!==null&&String(cur).trim()!=='')return cur}return ''}
function stripMarkup(value){return String(value||'').replace(/<!--[\s\S]*?-->/g,' ').replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;/gi,"'").replace(/\s+/g,' ').trim()}
function safeUserRegex(pattern,flags='i'){const p=String(pattern||'').slice(0,600);if(!p||/(\([^)]*[+*][^)]*\))[+*{]/.test(p))return null;try{return new RegExp(p,flags)}catch{return null}}
function regexSpecValue(text,spec){let raw=String(spec||'');if(!raw.startsWith('re:'))return '';raw=raw.slice(3);let flags='i';const del=raw.match(/^\/(.*)\/([gimsuy]*)$/);if(del){raw=del[1];flags=del[2].replace('g','')||'i'}const rx=safeUserRegex(raw,flags);if(!rx)return '';const m=String(text||'').slice(0,50000).match(rx);return m?(m[1]??m[0]):''}
function selectorParts(selector){const s=String(selector||'').trim();const m=s.match(/^([a-zA-Z][\w:-]*)?(?:#([\w:-]+))?(?:\.([\w:-]+))?$/);if(!m)return null;return {tag:m[1]||'[a-zA-Z][\\w:-]*',id:m[2]||'',cls:m[3]||''}}
function elementRegexForSelector(selector,global=true){const p=selectorParts(selector);if(!p)return null;const esc=x=>String(x||'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const checks=(p.id?`(?=[^>]*\\bid=["']${esc(p.id)}["'])`:'')+(p.cls?`(?=[^>]*\\bclass=["'][^"']*\\b${esc(p.cls)}\\b[^"']*["'])`:'');try{return new RegExp(`<(${p.tag})\\b${checks}[^>]*>[\\s\\S]*?<\\/\\1\\s*>`,global?'gi':'i')}catch{return null}}
function extractElementsBySelector(text,selector){const out=[];for(const alt of String(selector||'').split('|').map(x=>x.trim()).filter(Boolean)){if(alt.startsWith('re:')){let raw=alt.slice(3),rx=safeUserRegex(raw,'gi');if(rx){let m;while((m=rx.exec(String(text)))&&out.length<500){out.push(m[1]??m[0]);if(!m[0])rx.lastIndex++}}continue}const rx=elementRegexForSelector(alt,true);if(!rx)continue;const matches=String(text||'').match(rx)||[];out.push(...matches.slice(0,500-out.length))}return out}
function markupFieldValue(block,spec){for(const alt of String(spec||'').split('|').map(x=>x.trim()).filter(Boolean)){if(alt.startsWith('fixed:'))return alt.slice(6);if(alt.startsWith('re:')){const v=regexSpecValue(block,alt);if(String(v).trim())return stripMarkup(v)}let selector=alt,attr='';const at=alt.lastIndexOf('@');if(at>0){selector=alt.slice(0,at);attr=alt.slice(at+1)}if(selector.startsWith('@')){attr=selector.slice(1);selector=''}let target=selector?extractElementsBySelector(block,selector)[0]:String(block||'');if(!target)continue;if(attr){const m=String(target).match(new RegExp(`\\b${attr.replace(/[^a-zA-Z0-9_:-]/g,'')}=["']([^"']*)["']`,'i'));if(m&&m[1])return m[1]}else{const v=stripMarkup(target);if(v)return v}}return ''}
function mappedRow(row,mapping,type,evidence=''){
  const value=(spec)=>type==='json'||type==='csv'?getObjectPath(row,spec):markupFieldValue(String(row||''),spec);return {lottery:value(mapping.lottery),date:value(mapping.date),time:value(mapping.time),first:value(mapping.first),second:value(mapping.second),third:value(mapping.third),drawName:value(mapping.drawName),_evidence:evidence||String(row||'')};
}
function rowsAtPath(json,pathText){if(pathText){const v=getObjectPath(json,pathText);if(Array.isArray(v))return v}if(Array.isArray(json))return json;for(const key of ['results','data','loterias','resultados','items','draws'])if(Array.isArray(json?.[key]))return json[key];return [json]}
function parseDelimitedLine(line,sep){const out=[];let cur='',quoted=false;for(let i=0;i<String(line).length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){cur+='"';i++}else quoted=!quoted}else if(ch===sep&&!quoted){out.push(cur.trim());cur=''}else cur+=ch}out.push(cur.trim());return out}
function simpleNumberAfterLabel(text,labels){for(const label of labels){const rx=new RegExp(`(?:^|[^0-9a-z])(?:${label})(?![0-9a-z])\\s*(?:premio|lugar|número|numero)?\\s*[:#\\-]?\\s*(\\d{1,2})(?!\\d)`,'i');const m=String(text||'').match(rx);if(m)return m[1]}return ''}
function simpleTwoDigitTokens(text){const out=[];const rx=/(?:^|[^0-9])(\d{1,2})(?![0-9])/g;let m;while((m=rx.exec(String(text||'')))&&out.length<30){const value=String(m[1]).padStart(2,'0');if(!out.includes(value))out.push(value);if(!m[0])rx.lastIndex++}return out}
function simpleSourceDate(text,source,db){const values=String(text||'').match(/\b(?:20\d{2}[-\/]\d{1,2}[-\/]\d{1,2}|\d{1,2}[-\/]\d{1,2}[-\/]20\d{2})\b/g)||[];for(const value of values){const d=parseDateValue(value,source?.validation?.dateFormat||'auto');if(d)return d}return source?.validation?.allowServerDateFallback?systemDateKey(now(),db):''}
function autoDetectSimpleSourceRows(db,text,source){const visible=stripMarkup(text).slice(0,250000);if(!visible)return [];const configured=source?.lotteryId?lotteryByAny(db,source.lotteryId):null;const lotteries=configured?[configured]:(db.lotteries||[]).filter(l=>l.active!==false).sort((a,b)=>String(b.name||'').length-String(a.name||'').length);const rows=[];const lower=visible.toLowerCase();for(const lottery of lotteries){const name=String(lottery?.name||'').trim();if(!name)continue;let index=lower.indexOf(name.toLowerCase());if(index<0&&configured)index=0;if(index<0)continue;const start=Math.max(0,index-80),window=visible.slice(start,Math.min(visible.length,index+850));let first=simpleNumberAfterLabel(window,['1(?:ro|er|º)?','primero','primera']);let second=simpleNumberAfterLabel(window,['2(?:do|º)?','segundo','segunda']);let third=simpleNumberAfterLabel(window,['3(?:ro|er|º)?','tercero','tercera']);if(!first||!second||!third){const tokens=simpleTwoDigitTokens(window.replace(/\b20\d{2}\b/g,' ').replace(/\b\d{1,2}:\d{2}\b/g,' ').replace(/\b[123](?:ro|er|do|º)\b/gi,' '));if(!first)first=tokens[0]||'';if(!second)second=tokens[1]||'';if(!third)third=tokens[2]||''}if(!first)continue;const time=(window.match(/\b(?:[01]?\d|2[0-3]):[0-5]\d\b/)||[])[0]||'';rows.push({lottery:lottery.id,date:simpleSourceDate(window,source,db),time,first,second,third,drawName:name,_evidence:window.slice(0,800)});if(configured)break}return rows}

function htmlEscapeServer(value){return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function sanitizeLiveSourceHtml(raw,urlText,contentType=''){const text=String(raw||'').slice(0,900000);if(!/html/i.test(contentType)&&!/<html|<body|<div|<table/i.test(text)){return `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;padding:22px;background:#0b1220;color:#e5edf8;font:14px/1.55 ui-monospace,Consolas,monospace;white-space:pre-wrap}pre{white-space:pre-wrap;word-break:break-word}</style></head><body><pre>${htmlEscapeServer(text)}</pre></body></html>`}let clean=text.replace(/<script\b[\s\S]*?<\/script>/gi,'').replace(/<iframe\b[\s\S]*?<\/iframe>/gi,'').replace(/<(?:object|embed)\b[^>]*>[\s\S]*?<\/(?:object|embed)>/gi,'').replace(/<meta\b[^>]*http-equiv=["']?refresh["']?[^>]*>/gi,'').replace(/\son[a-z]+\s*=\s*(["']).*?\1/gi,'').replace(/\son[a-z]+\s*=\s*[^\s>]+/gi,'').replace(/javascript:/gi,'');clean=clean.replace(/<form\b[^>]*>/gi,'<div class="vf184-disabled-form">').replace(/<\/form>/gi,'</div>').replace(/<(input|button|select|textarea)\b[^>]*>/gi,'');const base=`<base href="${htmlEscapeServer(urlText)}"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src http: https: data:; style-src 'unsafe-inline' http: https:; font-src http: https: data:; connect-src 'none'; frame-src 'none'; media-src 'none'"><style>html,body{min-height:100%;background:#fff;color:#111}body{margin:0;padding:12px;font-family:Arial,sans-serif}.vf184-disabled-form{pointer-events:none}</style>`;if(/<head\b[^>]*>/i.test(clean))clean=clean.replace(/<head\b[^>]*>/i,m=>m+base);else clean='<!doctype html><html><head>'+base+'</head><body>'+clean+'</body></html>';return clean}

function parseSourcePayload(db,text,source){const type=String(source.type||'json').toLowerCase(),mapping=normalizeSourceMapping(source.mapping,type);let rawRows=[],simpleRows=false;
  if(type==='json'){const json=JSON.parse(text);rawRows=rowsAtPath(json,mapping.rowsPath)}else if(type==='csv'){const lines=String(text||'').split(/\r?\n/).filter(x=>x.trim());if(lines.length){const sep=lines[0].includes(';')?';':',';const headers=parseDelimitedLine(lines[0],sep);rawRows=lines.slice(1).map(line=>{const vals=parseDelimitedLine(line,sep),row={};headers.forEach((h,i)=>row[h]=vals[i]);return row})}}
  else{let clean=String(text||'').replace(/<!--[\s\S]*?-->/g,' ').replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ');if(source.simpleMode===true){rawRows=autoDetectSimpleSourceRows(db,clean,source);simpleRows=rawRows.length>0}if(!rawRows.length&&mapping.rowPattern){const rx=safeUserRegex(mapping.rowPattern,'gi');if(rx){let m;while((m=rx.exec(clean))&&rawRows.length<500){rawRows.push(m[1]??m[0]);if(!m[0])rx.lastIndex++}}}if(!rawRows.length&&mapping.rowSelector)rawRows=extractElementsBySelector(clean,mapping.rowSelector);if(!rawRows.length&&mapping.first&&(mapping.date||source?.validation?.allowServerDateFallback))rawRows=[clean]}
  const results=[],rejected=[];for(let i=0;i<rawRows.length&&i<500;i++){const raw=rawRows[i];const evidence=typeof raw==='string'?stripMarkup(raw).slice(0,800):String(raw?._evidence||JSON.stringify(raw)).slice(0,800);const mapped=simpleRows?raw:mappedRow(raw,mapping,type,evidence);const candidate=normalizeResultRow(db,mapped,source,evidence);if(!candidate){rejected.push({row:i+1,reason:'No se pudieron identificar lotería, fecha o primer premio',evidence});continue}const check=validateImportedResult(db,candidate,source,evidence);if(!check.ok){rejected.push({row:i+1,reason:check.reason,evidence,candidate});continue}candidate.validationWarnings=check.warnings;results.push(candidate)}return {results,rejected,totalRows:rawRows.length,mapping,simpleMode:simpleRows};
}
function parseResultsFromJson(db,json,source){return parseSourcePayload(db,JSON.stringify(json),normalizeResultSourceConfig({...source,type:'json'},source)).results}
function parseResultsFromCsv(db,text,source){return parseSourcePayload(db,text,normalizeResultSourceConfig({...source,type:'csv'},source)).results}
function validateImportedResult(db,result,source,evidence=''){
  const v=normalizeSourceValidation(source.validation||{}),warnings=[];if(!/^\d{4}-\d{2}-\d{2}$/.test(String(result.date||'')))return {ok:false,reason:'Fecha ausente o inválida'};const today=systemDateKey(now(),db);if(!v.allowFutureDate&&String(result.date)>today)return {ok:false,reason:'Fecha futura bloqueada'};
  const age=Math.floor((new Date(today+'T00:00:00Z')-new Date(result.date+'T00:00:00Z'))/86400000);if(v.maxAgeDays>=0&&age>v.maxAgeDays)return {ok:false,reason:`Fecha demasiado antigua (${age} días; máximo ${v.maxAgeDays})`};
  const nums=[result.first,result.second,result.third];if(!/^\d{2}$/.test(String(result.first||'')))return {ok:false,reason:'Primer premio inválido: debe tener 2 dígitos'};if(v.requireThreeNumbers&&(!/^\d{2}$/.test(String(result.second||''))||!/^\d{2}$/.test(String(result.third||''))))return {ok:false,reason:'Se requieren primero, segundo y tercero con 2 dígitos'};
  if(result.drawTime&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(result.drawTime))return {ok:false,reason:'Hora inválida'};if(v.requireTime&&!result.drawTime)return {ok:false,reason:'La fuente exige hora y no fue encontrada'};
  if(result.date===today&&result.drawTime){const [h,m]=result.drawTime.split(':').map(Number),offset=systemUtcOffsetMinutes(db),shifted=new Date(Date.now()+offset*60000),serverMinutes=shifted.getUTCHours()*60+shifted.getUTCMinutes();if(h*60+m>serverMinutes+v.futureGraceMinutes)return {ok:false,reason:'Hora futura bloqueada'}}
  const context=String(evidence||result.sourceEvidence||'').toLowerCase();const hit=v.blockedWords.find(w=>w&&context.includes(w));if(hit)return {ok:false,reason:`Contenido sospechoso bloqueado: “${hit}”`};if(!lotteryByAny(db,result.lotteryId))return {ok:false,reason:'Lotería no válida'};if(nums.filter(Boolean).length<3)warnings.push('Resultado incompleto');return {ok:true,warnings};
}
function publicPreviewCandidate(result){return {lotteryId:result.lotteryId,lottery:result.lottery,date:result.date,drawTime:result.drawTime||'',drawName:result.drawName||'',first:result.first,second:result.second,third:result.third,evidence:result.sourceEvidence||'',warnings:result.validationWarnings||[]}}
function collectDgiiPreviewCandidates(db,json,source){const rows=(json.resultados||json||[]).filter(isQuinielaSorteo),results=[],rejected=[];for(let i=0;i<rows.length;i++){const x=rows[i],slug=String(x.sorteo_slug||'').toLowerCase(),name=String(x.sorteo_nombre||x.name||'').toLowerCase().trim(),company=String(x.compania||'').toLowerCase(),numbers=Array.isArray(x.numeros)?x.numeros:[],date=String(x.fecha||x.date||'').slice(0,10);let matchName=DGII_LOTTERY_MAP[slug]||DGII_LOTTERY_MAP[name];if(!matchName){const lot=(db.lotteries||[]).find(l=>name.includes(String(l.name||'').toLowerCase())||company.includes(String(l.name||'').toLowerCase()));if(lot)matchName=lot.name}const row={lottery:matchName||x.sorteo_nombre||slug.replace(/-/g,' '),date,time:x.hora||x.sorteo_hora||x.draw_time,first:numbers[0],second:numbers[1],third:numbers[2],drawName:x.sorteo_nombre||slug};const evidence=JSON.stringify(x).slice(0,800),candidate=normalizeResultRow(db,row,source,evidence);if(!candidate){rejected.push({row:i+1,reason:'Sorteo sin mapeo o incompleto',evidence});continue}const check=validateImportedResult(db,candidate,source,evidence);if(!check.ok)rejected.push({row:i+1,reason:check.reason,evidence,candidate});else results.push(candidate)}return {results,rejected,totalRows:rows.length}}
async function fetchSourcePreviewData(db,sourceDraft){const source=normalizeResultSourceConfig(sourceDraft,sourceDraft);if(!source.name)return {ok:false,message:'Nombre requerido'};if(source.type!=='dgii-rd'&&!source.url)return {ok:false,message:'URL requerida'};const urlText=source.type==='dgii-rd'?'https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest':source.url;let fetched;try{fetched=await fetchText(urlText,10000)}catch(e){return {ok:false,message:'No pude conectar: '+e.message}}if(!fetched.ok)return {ok:false,message:'La fuente respondió HTTP '+fetched.status,status:fetched.status};const clone=JSON.parse(JSON.stringify(db));clone.__vfPreview=true;let parsed;try{parsed=source.type==='dgii-rd'?collectDgiiPreviewCandidates(clone,JSON.parse(fetched.text),source):parseSourcePayload(clone,fetched.text,source)}catch(e){return {ok:false,message:'No se pudo procesar: '+e.message,status:fetched.status,contentType:fetched.contentType}}const contentHash=crypto.createHash('sha256').update(fetched.text).digest('hex');return {ok:true,source,contentHash,status:fetched.status,contentType:fetched.contentType,candidates:parsed.results.map(publicPreviewCandidate),rejected:parsed.rejected.slice(0,80),totalRows:parsed.totalRows,previewText:fetched.text.slice(0,1200)}}
async function buildSourcePreview(db,sourceDraft,auth){cleanupSourcePreviewCache();const preview=await fetchSourcePreviewData(db,sourceDraft);if(!preview.ok)return preview;const token=crypto.randomBytes(24).toString('hex');resultSourcePreviewCache.set(token,{createdMs:Date.now(),fingerprint:sourceConfigFingerprint(preview.source),contentHash:preview.contentHash,source:preview.source,userId:auth?.user?.id||0});db.resultPreviewAudit ||= [];db.resultPreviewAudit.unshift({id:uid(),tokenHash:crypto.createHash('sha256').update(token).digest('hex'),sourceName:preview.source.name,sourceType:preview.source.type,candidates:preview.candidates.length,rejected:preview.rejected.length,previewedAt:now(),previewedBy:auth?.user?.username||'sistema'});db.resultPreviewAudit=db.resultPreviewAudit.slice(0,500);return {...preview,previewToken:token,expiresInSeconds:Math.floor(RESULT_SOURCE_PREVIEW_TTL_MS/1000)}}
async function verifySourcePreview(db,sourceDraft,token,auth){cleanupSourcePreviewCache();const cached=resultSourcePreviewCache.get(String(token||''));if(!cached)return {ok:false,code:'SOURCE_PREVIEW_REQUIRED',message:'Debe generar una vista previa nueva antes de aceptar'};if(cached.userId&&Number(cached.userId)!==Number(auth?.user?.id))return {ok:false,code:'SOURCE_PREVIEW_OWNER_MISMATCH',message:'La vista previa pertenece a otra sesión'};const source=normalizeResultSourceConfig(sourceDraft,sourceDraft);if(sourceConfigFingerprint(source)!==cached.fingerprint)return {ok:false,code:'SOURCE_CONFIG_CHANGED',message:'La configuración cambió. Genere una vista previa nueva'};const fresh=await fetchSourcePreviewData(db,source);if(!fresh.ok)return fresh;if(fresh.contentHash!==cached.contentHash)return {ok:false,code:'SOURCE_CONTENT_CHANGED',message:'La página cambió desde la vista previa. Revísela otra vez antes de aceptar'};resultSourcePreviewCache.delete(String(token));return fresh}
async function importFromSource(db,source,authUser){
  if(!source.active)return {source:source.name,imported:0,touched:0,skipped:true,message:'Fuente inactiva'};if(source.requirePreviewApproval!==false&&!source.mappingApprovedAt)return {source:source.name,imported:0,touched:0,ok:false,code:'SOURCE_PREVIEW_REQUIRED',message:'Fuente pendiente de vista previa y aprobación Master'};
  if(String(source.type||'').toLowerCase()==='dgii-rd')return await importFromDgiiRd(db,source,authUser);const fetched=await fetchText(source.url);if(!fetched.ok)return {source:source.name,imported:0,touched:0,ok:false,message:'HTTP '+fetched.status};let parsed;try{parsed=parseSourcePayload(db,fetched.text,source)}catch(e){return {source:source.name,imported:0,touched:0,ok:false,message:'No se pudo procesar: '+e.message}}let imported=0,corrected=0,conflicts=0,touched=0;const recognized=parsed.results.length;db.results ||= [];
  for(const r of parsed.results){r.userId=authUser?.id||1;const up=upsertOfficialResult(db,r,authUser?.username||'source-import');if(up.action==='inserted')imported++;if(up.action==='corrected')corrected++;if(up.action==='conflict')conflicts++;touched+=Number(up.touched||0)}source.lastRunAt=now();source.lastStatus=conflicts?'CONFLICTO':(recognized?'OK':(parsed.rejected.length?'PROTEGIDO':'SIN_RESULTADOS'));source.lastImported=imported;source.lastCorrected=corrected;source.lastConflicts=conflicts;source.lastRejected=parsed.rejected.length;source.lastError='';source.lastContentHash=crypto.createHash('sha256').update(fetched.text).digest('hex');return {source:source.name,imported,corrected,conflicts,rejected:parsed.rejected.length,rejectedDetails:parsed.rejected.slice(0,20),recognized,touched,ok:true,message:conflicts?`${conflicts} resultado(s) diferente(s) enviados a Revisión Master`:(recognized?`${imported} nuevo(s); ${parsed.rejected.length} bloqueado(s)`:`Sin resultados válidos; ${parsed.rejected.length} bloqueado(s)`) };
}

// Mapeo slug/nombre API dgiiapicloud → loterías del sistema
const DGII_LOTTERY_MAP = {
  'loteria-nacional': 'Nacional',
  'gana-mas': 'Gana Más',
  'lotería nacional noche': 'Nacional',
  'loteria nacional noche': 'Nacional',
  'gana más': 'Gana Más',
  'gana mas': 'Gana Más',
  'leidsa-quiniela': 'Leidsa',
  'quiniela leidsa': 'Leidsa',
  'real-quiniela': 'Real',
  'quiniela real': 'Real',
  'loteka-quiniela': 'Loteka',
  'quiniela loteka': 'Loteka',
  'primera-quiniela': 'La Primera',
  'la primera día': 'La Primera',
  'la primera dia': 'La Primera',
};

function isQuinielaSorteo(s){
  const slug=String(s.sorteo_slug||'').toLowerCase();
  const nombre=String(s.sorteo_nombre||s.name||'').toLowerCase();
  if(slug.includes('quiniela')||nombre.includes('quiniela')) return true;
  if(slug==='gana-mas'||slug==='loteria-nacional') return true;
  if(nombre.includes('gana más')||nombre.includes('gana mas')) return true;
  if(nombre.includes('nacional noche')||nombre.includes('lotería nacional')) return true;
  return false;
}

async function importFromDgiiRd(db, source, authUser){
  const apiUrl = 'https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest';
  let fetched;
  try{ fetched = await fetchText(apiUrl, 10000); }
  catch(e){ return {source:source.name, imported:0, touched:0, ok:false, message:'No se pudo conectar a dgiiapicloud: '+e.message}; }
  if(!fetched.ok) return {source:source.name, imported:0, touched:0, ok:false, message:'API respondio HTTP '+fetched.status};

  let apiData;
  try{ apiData = JSON.parse(fetched.text); }
  catch(e){ return {source:source.name, imported:0, touched:0, ok:false, message:'Respuesta no es JSON valido'}; }

  const sorteos = (apiData.resultados || apiData || []).filter(isQuinielaSorteo);
  if(!sorteos.length) return {source:source.name, imported:0, touched:0, ok:true, message:'Sin sorteos de quiniela en la API'};

  let imported=0, corrected=0, conflicts=0, touched=0, skipped=0, recognized=0;
  db.results ||= [];

  for(const s of sorteos){
    const slug = String(s.sorteo_slug||'').toLowerCase();
    const nombre = String(s.sorteo_nombre||s.name||'').toLowerCase().trim();
    const compania = String(s.compania||'').toLowerCase();
    const numeros = Array.isArray(s.numeros) ? s.numeros : [];
    const fecha = String(s.fecha||s.date||'').slice(0,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || numeros.length < 3) continue;

    const first = String(numeros[0]).padStart(2,'0');
    const second = String(numeros[1]).padStart(2,'0');
    const third  = String(numeros[2]).padStart(2,'0');

    let matchName = DGII_LOTTERY_MAP[slug] || DGII_LOTTERY_MAP[nombre];
    if(!matchName){
      const lot = (db.lotteries||[]).find(l=>
        nombre.includes(l.name.toLowerCase()) ||
        compania.includes(l.name.toLowerCase())
      );
      if(lot) matchName = lot.name;
    }
    if(!matchName){ skipped++; continue; }

    let lottery = matchName ? (db.lotteries||[]).find(l=>l.name.toLowerCase()===matchName.toLowerCase() && l.active!==false) : null;
    if(!lottery){
      const importedName=matchName||s.sorteo_nombre||s.name||slug.replace(/-/g,' ');
      lottery=ensureSourceLottery(db,importedName,source);
    }
    if(!lottery){ skipped++; continue; }

    const result = {id:uid(), lotteryId:lottery.id, lottery:lottery.name, date:fecha, first, second, third, drawTime:normalizeDrawTime(s.hora||s.sorteo_hora||s.draw_time||''), drawName:s.sorteo_nombre||slug, source:source.name||'dgiiapicloud-rd', sourceId:source.id!==undefined&&source.id!==null?String(source.id):null, sourceIds:source.id!==undefined&&source.id!==null?[String(source.id)]:[], sourceName:source.name||'dgiiapicloud-rd', sourceNames:[source.name||'dgiiapicloud-rd'], sourceType:'dgii-rd', sourceImportedAt:now(), sourceEvidence:JSON.stringify(s).slice(0,800), createdAt:now(), userId:authUser?.id||1};
    const validation=validateImportedResult(db,result,source,result.sourceEvidence);if(!validation.ok){skipped++;continue}recognized++;
    const up=upsertOfficialResult(db,result,authUser?.username||'dgiiapicloud-rd');
    if(up.action==='inserted') imported++;
    if(up.action==='corrected') corrected++;
    if(up.action==='conflict') conflicts++;
    touched += Number(up.touched||0);
  }

  source.lastRunAt=now(); source.lastStatus=conflicts?'CONFLICTO':(recognized?'OK':'SIN_RESULTADOS'); source.lastImported=imported; source.lastCorrected=corrected; source.lastConflicts=conflicts; source.lastError='';
  const msg = conflicts ? `${conflicts} conflicto(s) pendiente(s) de revisión` : (recognized ? `${imported} nuevo(s), ${corrected} corrección(es)` : `Sin resultados reconocibles (${sorteos.length} sorteos revisados${skipped?', '+skipped+' sin mapeo':''})`);
  return {source:source.name, imported, corrected, conflicts, recognized, touched, ok:true, message: msg};
}

async function importFromSourcesWithFallback(db,sources,authUser){
  const ordered=[...(sources||[])].filter(source=>source.active).sort((a,b)=>Number(a.priority||1)-Number(b.priority||1));
  const details=[],usedSourceIds=[],usedSourceNames=[];
  let imported=0,corrected=0,conflicts=0,recognized=0,touched=0;
  for(const source of ordered){
    const result=await synchronizeSingleResultSource(db,source,authUser);
    details.push({...result,sourceId:source.id,sourceName:source.name});
    imported+=Number(result?.imported||0);corrected+=Number(result?.corrected||0);
    conflicts+=Number(result?.conflicts||0);recognized+=Number(result?.recognized||0);touched+=Number(result?.touched||0);
    if(result?.ok!==false&&Number(result?.recognized||0)>0){usedSourceIds.push(source.id);usedSourceNames.push(source.name);}
  }
  const ok=recognized>0;
  return {ok,usedSourceId:usedSourceIds[0]||null,usedSourceIds,usedSourceName:usedSourceNames.join(', ')||null,usedSourceNames,imported,corrected,conflicts,recognized,touched,details,message:ok?`${usedSourceNames.length} fuente(s) sincronizada(s)`:'Ninguna fuente activa entregó resultados reconocibles'};
}

ensureDb();
{ const db=readDb(); const mig=migrateLegacyResultMappings(db); if(mig.remapped||mig.deduped||mig.recalculated){ audit(db,'RESULT_MIGRATION_V169',`Remapeados ${mig.remapped}, duplicados ${mig.deduped}, tickets ${mig.recalculated}`,'sistema'); writeDb(db); console.log(`[V169] Migración resultados: ${JSON.stringify(mig)}`); } }

// ==================== LIZLOTTERY V5 · V185 ====================
// Correcciones conservadoras: confirmación desde la misma vista, detección más estricta,
// análisis integral y limpieza general con backup obligatorio.
const SYSTEM_CLEAN_CONFIRM_PHRASE='LIMPIAR LIZLOTTERY';
const SYSTEM_CLEAN_PREVIEW_TTL_MS=5*60*1000;
const systemCleanPreviewCache=new Map();

function normalizeResultSourceConfig(raw={},current={}){
  const b={...current,...(raw&&typeof raw==='object'?raw:{})};const type=String(b.type||'json').trim().toLowerCase();
  const clean={...b,name:String(b.name||'').trim().slice(0,100),url:String(b.url||'').trim().slice(0,2000),type:['json','csv','xml','web','dgii-rd'].includes(type)?type:'json',active:b.active===true,priority:Math.round(clampNumber(b.priority,1,999,1)),lotteryId:b.lotteryId?Number(b.lotteryId):null,defaultLottery:String(b.defaultLottery||'').trim().slice(0,100),autoCreateLotteries:b.autoCreateLotteries!==false,simpleMode:b.simpleMode===true,liveRefreshSeconds:Math.round(clampNumber(b.liveRefreshSeconds,10,300,20)),mapping:normalizeSourceMapping(b.mapping||b,type),validation:normalizeSourceValidation(b.validation||b),requirePreviewApproval:b.requirePreviewApproval!==false};
  delete clean.previewToken;delete clean.approvedCandidates;delete clean.confirmedCandidates;delete clean.patch;
  return clean;
}
function sourceSearchKey(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim()}
function sourceResultBlocks(raw){
  const html=String(raw||'').replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ')
    .replace(/<br\s*\/?>/gi,'\n').replace(/<\/(?:tr|li|article|section|header|footer|h[1-6]|p|td|th|div)>/gi,'\n');
  const lines=html.split(/\r?\n/).map(stripMarkup).map(x=>x.trim()).filter(x=>x.length>=3&&x.length<=1600);
  const joined=stripMarkup(html).slice(0,250000);return {lines:[...new Set(lines)].slice(0,5000),joined};
}
function cleanResultNumberContext(value){return String(value||'')
  .replace(/\b20\d{2}[-\/]\d{1,2}[-\/]\d{1,2}\b/g,' ')
  .replace(/\b\d{1,2}[-\/]\d{1,2}[-\/]20\d{2}\b/g,' ')
  .replace(/\b(?:[01]?\d|2[0-3]):[0-5]\d(?:\s*(?:am|pm))?\b/gi,' ')
  .replace(/\b(?:809|829|849)[\s.-]?\d{3}[\s.-]?\d{4}\b/g,' ')
  .replace(/(?:RD\$|US\$|\$)\s*\d+(?:[.,]\d+)?/gi,' ')
  .replace(/\b20\d{2}\b/g,' ');
}
function resultTripletFromContext(context){
  const text=cleanResultNumberContext(context);const lower=sourceSearchKey(text);
  if(/\b(?:publicidad|anuncio|patrocinado|promo|oferta|whatsapp|telefono|contacto|seguidores|visitas|precio)\b/.test(lower)&&!/\b(?:resultado|premio|ganador|quiniela|sorteo|1ro|primero)\b/.test(lower))return null;
  let first=simpleNumberAfterLabel(text,['1(?:ro|er|º)?','primero','primera']);let second=simpleNumberAfterLabel(text,['2(?:do|º)?','segundo','segunda']);let third=simpleNumberAfterLabel(text,['3(?:ro|er|º)?','tercero','tercera']);
  if(first&&second&&third)return {first,second,third,score:130,method:'etiquetas'};
  const patterns=[
    /(?:resultados?|premios?|ganadores?|quiniela|numeros?\s+ganadores?)[^0-9]{0,80}(\d{1,2})(?!\d)[^0-9]{1,24}(\d{1,2})(?!\d)[^0-9]{1,24}(\d{1,2})(?!\d)/i,
    /(?:1(?:ro|er|º)|primero)[^0-9]{0,30}(\d{1,2})(?!\d)[\s\S]{0,80}?(?:2(?:do|º)|segundo)[^0-9]{0,30}(\d{1,2})(?!\d)[\s\S]{0,80}?(?:3(?:ro|er|º)|tercero)[^0-9]{0,30}(\d{1,2})(?!\d)/i,
    /(?:sorteo|loteria|lottery)[^0-9]{0,120}(\d{1,2})(?!\d)[\s|,;:\-–—]{1,12}(\d{1,2})(?!\d)[\s|,;:\-–—]{1,12}(\d{1,2})(?!\d)/i
  ];
  for(let i=0;i<patterns.length;i++){const m=text.match(patterns[i]);if(m)return {first:m[1],second:m[2],third:m[3],score:110-i*10,method:'secuencia'}}
  if(!/\b(?:resultado|premio|ganador|quiniela|sorteo|1ro|primero|2do|segundo|3ro|tercero)\b/.test(lower))return null;
  const tokens=simpleTwoDigitTokens(text);if(tokens.length>=3&&tokens.length<=8)return {first:tokens[0],second:tokens[1],third:tokens[2],score:55,method:'contexto'};
  return null;
}
function sourceBlockedOnlyLine(value){
  const key=sourceSearchKey(value),hasBlocked=/\b(?:publicidad|anuncio|patrocinado|promo|oferta|whatsapp|telefono|contacto|seguidores|visitas|precio)\b/.test(key),hasResult=/\b(?:resultado|premio|ganador|quiniela|sorteo|1ro|primero|2do|segundo|3ro|tercero)\b/.test(key);return hasBlocked&&!hasResult;
}
function trimResultEvidence(value){
  let text=String(value||'').replace(/\s+/g,' ').trim();if(!text)return '';
  const lower=sourceSearchKey(text),markers=[' publicidad ',' anuncio ',' patrocinado ',' promo ',' oferta ',' whatsapp ',' telefono ',' contacto ',' seguidores ',' visitas ',' precio '];let cut=-1;
  for(const marker of markers){const i=(' '+lower+' ').indexOf(marker);if(i>=0&&(cut<0||i<cut))cut=Math.max(0,i-1)}
  if(cut>0&&/\b(?:resultado|premio|ganador|quiniela|sorteo|1ro|primero)\b/.test(sourceSearchKey(text.slice(0,cut))))text=text.slice(0,cut).trim();
  return text.slice(0,800);
}
function sourceGroupedContexts(lines,configured,keys){
  const out=[];for(let i=0;i<lines.length;i++){
    const key=sourceSearchKey(lines[i]);const relevant=/\b(?:resultado|premio|ganador|quiniela|sorteo|1ro|primero|2do|segundo|3ro|tercero)\b/.test(key);if(!relevant)continue;
    const nearStart=Math.max(0,i-3),parts=[];for(let j=nearStart;j<Math.min(lines.length,i+8);j++){if(j>i&&sourceBlockedOnlyLine(lines[j]))break;parts.push(lines[j])}
    const grouped=trimResultEvidence(parts.join(' '));if(!grouped)continue;const groupedKey=sourceSearchKey(grouped);if(configured||keys.some(k=>groupedKey.includes(k)))out.push(grouped);
  }return out;
}
function autoDetectSimpleSourceRows(db,text,source){
  const blocks=sourceResultBlocks(text);if(!blocks.joined)return [];const configured=source?.lotteryId?lotteryByAny(db,source.lotteryId):null;
  const lotteries=configured?[configured]:(db.lotteries||[]).filter(l=>l.active!==false).sort((a,b)=>String(b.name||'').length-String(a.name||'').length);const rows=[];
  const joinedKey=sourceSearchKey(blocks.joined);
  for(const lottery of lotteries){
    const name=String(lottery?.name||'').trim();if(!name)continue;const keys=[sourceSearchKey(name),sourceSearchKey(lottery.code||'')].filter(Boolean);const contexts=sourceGroupedContexts(blocks.lines,configured,keys);
    for(const key of keys){let from=0;while(key&&from<joinedKey.length){const idx=joinedKey.indexOf(key,from);if(idx<0)break;const rawIdx=Math.max(0,idx-100),candidate=trimResultEvidence(blocks.joined.slice(rawIdx,Math.min(blocks.joined.length,idx+1100)));if(candidate)contexts.push(candidate);from=idx+key.length}}
    if(configured&&!contexts.length){for(const line of blocks.lines)if(/\b(?:resultado|premio|ganador|quiniela|sorteo|1ro|primero)\b/.test(sourceSearchKey(line)))contexts.push(trimResultEvidence(line))}
    let best=null;for(const context of [...new Set(contexts)].slice(0,120)){const trip=resultTripletFromContext(context);if(!trip)continue;let score=trip.score;if(keys.some(k=>sourceSearchKey(context).includes(k)))score+=30;if(!best||score>best.score)best={...trip,score,context:trimResultEvidence(context)}}
    if(!best)continue;const rawTime=(String(best.context).match(/\b(?:[01]?\d|2[0-3]):[0-5]\d\s*(?:a\.?m\.?|p\.?m\.?)?/i)||[])[0]||'',time=normalizeDrawTime(rawTime);
    rows.push({lottery:lottery.id,date:simpleSourceDate(best.context,source,db),time,first:best.first,second:best.second,third:best.third,drawName:name,_evidence:best.context,_confidence:best.score,_method:best.method});if(configured)break;
  }
  return rows;
}
function validateImportedResult(db,result,source,evidence='',options={}){
  const v=normalizeSourceValidation(source.validation||{}),warnings=[];if(!/^\d{4}-\d{2}-\d{2}$/.test(String(result.date||'')))return {ok:false,reason:'Fecha ausente o inválida'};const today=systemDateKey(now(),db);if(!v.allowFutureDate&&String(result.date)>today)return {ok:false,reason:'Fecha futura bloqueada'};
  const age=Math.floor((new Date(today+'T00:00:00Z')-new Date(result.date+'T00:00:00Z'))/86400000);if(v.maxAgeDays>=0&&age>v.maxAgeDays)return {ok:false,reason:`Fecha demasiado antigua (${age} días; máximo ${v.maxAgeDays})`};
  const nums=[result.first,result.second,result.third];if(!/^\d{2}$/.test(String(result.first||'')))return {ok:false,reason:'Primer premio inválido: debe tener 2 dígitos'};if(v.requireThreeNumbers&&(!/^\d{2}$/.test(String(result.second||''))||!/^\d{2}$/.test(String(result.third||''))))return {ok:false,reason:'Se requieren primero, segundo y tercero con 2 dígitos'};
  if(result.drawTime&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(result.drawTime))return {ok:false,reason:'Hora inválida'};if(v.requireTime&&!result.drawTime)return {ok:false,reason:'La fuente exige hora y no fue encontrada'};
  if(result.date===today&&result.drawTime){const [h,m]=result.drawTime.split(':').map(Number),offset=systemUtcOffsetMinutes(db),shifted=new Date(Date.now()+offset*60000),serverMinutes=shifted.getUTCHours()*60+shifted.getUTCMinutes();if(h*60+m>serverMinutes+v.futureGraceMinutes)return {ok:false,reason:'Hora futura bloqueada'}}
  if(!options.masterConfirmed){const context=String(evidence||result.sourceEvidence||'').toLowerCase();const hit=v.blockedWords.find(w=>w&&context.includes(w));if(hit)return {ok:false,reason:`Contenido sospechoso bloqueado: “${hit}”`}}
  if(!lotteryByAny(db,result.lotteryId))return {ok:false,reason:'Lotería no válida'};if(nums.filter(Boolean).length<3)warnings.push('Resultado incompleto');return {ok:true,warnings};
}
function publicPreviewCandidate(result){return {lotteryId:result.lotteryId,lottery:result.lottery,date:result.date,drawTime:result.drawTime||'',drawName:result.drawName||'',first:result.first,second:result.second,third:result.third,evidence:result.sourceEvidence||'',warnings:result.validationWarnings||[],confidence:Number(result._confidence||0),method:result._method||''}}
function cacheSourcePreview(db,preview,auth){
  cleanupSourcePreviewCache();const token=crypto.randomBytes(24).toString('hex');const cached={createdMs:Date.now(),fingerprint:sourceConfigFingerprint(preview.source),contentHash:preview.contentHash,source:preview.source,userId:auth?.user?.id||0,candidates:JSON.parse(JSON.stringify(preview.candidates||[])),rejected:JSON.parse(JSON.stringify(preview.rejected||[])),totalRows:Number(preview.totalRows||0),previewText:String(preview.previewText||''),status:preview.status,contentType:preview.contentType};resultSourcePreviewCache.set(token,cached);
  db.resultPreviewAudit ||= [];db.resultPreviewAudit.unshift({id:uid(),tokenHash:crypto.createHash('sha256').update(token).digest('hex'),sourceName:preview.source.name,sourceType:preview.source.type,candidates:cached.candidates.length,rejected:cached.rejected.length,previewedAt:now(),previewedBy:auth?.user?.username||'sistema'});db.resultPreviewAudit=db.resultPreviewAudit.slice(0,500);
  return {...preview,previewToken:token,expiresInSeconds:Math.floor(RESULT_SOURCE_PREVIEW_TTL_MS/1000)};
}
async function buildSourcePreview(db,sourceDraft,auth){const preview=await fetchSourcePreviewData(db,sourceDraft);if(!preview.ok)return preview;return cacheSourcePreview(db,preview,auth)}
async function verifySourcePreview(db,sourceDraft,token,auth){
  cleanupSourcePreviewCache();const cached=resultSourcePreviewCache.get(String(token||''));if(!cached)return {ok:false,code:'SOURCE_PREVIEW_REQUIRED',message:'Debe abrir la vista en vivo nuevamente antes de aceptar'};if(cached.userId&&Number(cached.userId)!==Number(auth?.user?.id))return {ok:false,code:'SOURCE_PREVIEW_OWNER_MISMATCH',message:'La vista previa pertenece a otra sesión'};const source=normalizeResultSourceConfig(sourceDraft,sourceDraft);if(sourceConfigFingerprint(source)!==cached.fingerprint)return {ok:false,code:'SOURCE_CONFIG_CHANGED',message:'La configuración cambió. Abra la vista en vivo nuevamente'};resultSourcePreviewCache.delete(String(token));return {ok:true,source,contentHash:cached.contentHash,status:cached.status,contentType:cached.contentType,candidates:cached.candidates||[],rejected:cached.rejected||[],totalRows:cached.totalRows||0,previewText:cached.previewText||''};
}
function prepareMasterConfirmedCandidates(db,rawCandidates,source,approved,auth){
  const base=Array.isArray(rawCandidates)&&rawCandidates.length?rawCandidates:(approved.candidates||[]);const results=[],rejected=[];
  for(let i=0;i<base.length&&i<100;i++){const item=base[i]||{};if(item.selected===false)continue;const evidence=String(item.evidence||approved.candidates?.[i]?.evidence||'Vista verificada por Master').slice(0,800);const candidate=normalizeResultRow(db,{lotteryId:item.lotteryId,lottery:item.lottery,date:item.date,time:item.drawTime||item.time,first:item.first,second:item.second,third:item.third,drawName:item.drawName},source,evidence);if(!candidate){rejected.push({row:i+1,reason:'No se pudo validar la lotería, fecha o primer premio'});continue}const check=validateImportedResult(db,candidate,source,evidence,{masterConfirmed:true});if(!check.ok){rejected.push({row:i+1,reason:check.reason,candidate:publicPreviewCandidate(candidate)});continue}candidate.validationWarnings=check.warnings;candidate.masterConfirmedAt=now();candidate.masterConfirmedBy=auth?.user?.username||'Master';candidate.sourceEvidence=('CONFIRMADO POR MASTER · '+evidence).slice(0,800);results.push(candidate)}
  if(!results.length)return {ok:false,message:rejected[0]?.reason||'No hay premios válidos seleccionados',rejected};return {ok:true,results,rejected};
}
function importMasterConfirmedCandidates(db,source,prepared,actor){
  let imported=0,corrected=0,conflicts=0,touched=0;for(const result of prepared.results){result.sourceId=String(source.id);result.sourceIds=[String(source.id)];result.source=source.name;result.sourceName=source.name;result.sourceNames=[source.name];result.sourceType=source.type;result.userId=actor?.id||1;const up=upsertOfficialResult(db,result,actor?.username||'Master');if(up.action==='inserted')imported++;if(up.action==='corrected')corrected++;if(up.action==='conflict')conflicts++;touched+=Number(up.touched||0)}source.lastRunAt=now();source.lastStatus=conflicts?'CONFLICTO':'OK';source.lastImported=imported;source.lastCorrected=corrected;source.lastConflicts=conflicts;source.lastRejected=prepared.rejected.length;source.lastError='';return {ok:true,source:source.name,imported,corrected,conflicts,rejected:prepared.rejected.length,rejectedDetails:prepared.rejected,recognized:prepared.results.length,touched,message:conflicts?`${conflicts} resultado(s) enviados a Revisión Master`:`${imported} resultado(s) confirmados por Master`};
}
function systemLogicAnalysis(db){
  const findings=[];const add=(level,code,message,count=1)=>findings.push({level,code,message,count});const branches=new Set((db.branches||[]).map(x=>Number(x.id))),users=new Set((db.users||[]).map(x=>Number(x.id))),tickets=new Set((db.tickets||[]).map(x=>String(x.id)));
  const ticketCodes=new Map();for(const t of (db.tickets||[])){const code=String(t.code||'');ticketCodes.set(code,(ticketCodes.get(code)||0)+1);if(!branches.has(Number(t.branchId)))add('warning','TICKET_BRANCH_ORPHAN',`Ticket ${code||t.id} apunta a una banca inexistente`);if(!users.has(Number(t.userId)))add('warning','TICKET_USER_ORPHAN',`Ticket ${code||t.id} apunta a un usuario inexistente`);if(!Number.isFinite(Number(t.total))||Number(t.total)<0)add('error','TICKET_TOTAL_INVALID',`Ticket ${code||t.id} tiene total inválido`)}
  const duplicateCodes=[...ticketCodes].filter(([k,v])=>k&&v>1);if(duplicateCodes.length)add('error','DUPLICATE_TICKET_CODES',`${duplicateCodes.length} código(s) de ticket duplicados`,duplicateCodes.length);
  const orphanPayments=(db.payments||[]).filter(p=>!tickets.has(String(p.ticketId))&&!(db.tickets||[]).some(t=>String(t.code)===String(p.ticketCode||p.code||'')));if(orphanPayments.length)add('error','ORPHAN_PAYMENTS',`${orphanPayments.length} pago(s) sin ticket`,orphanPayments.length);
  const exactResultKeys=new Map(),drawKeys=new Map();let invalidResults=0,missingRegisteredAt=0,missingLedger=0;
  const ledgerResultIds=new Set((db.resultLedger||[]).filter(x=>['REGISTERED','MIGRATED','MASTER_APPROVED'].includes(String(x.event||''))).map(x=>String(x.resultId)));
  for(const r of (db.results||[])){
    const drawKey=resultIdentityKey(r), exactKey=[drawKey,...resultNumbers(r),String(r.fourth||'')].join('|');
    exactResultKeys.set(exactKey,(exactResultKeys.get(exactKey)||0)+1);drawKeys.set(drawKey,(drawKeys.get(drawKey)||0)+1);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(r.date||''))||!/^\d{2}$/.test(String(r.first||''))||!/^\d{2}$/.test(String(r.second||''))||!/^\d{2}$/.test(String(r.third||'')))invalidResults++;
    if(!r.registeredAt||!r.registeredDate)missingRegisteredAt++;
    if(!ledgerResultIds.has(String(r.id)))missingLedger++;
  }
  const duplicateResults=[...exactResultKeys].filter(([k,v])=>v>1);if(duplicateResults.length)add('warning','DUPLICATE_RESULTS',`${duplicateResults.length} resultado(s) exactamente duplicados`,duplicateResults.length);if(invalidResults)add('error','INVALID_RESULTS',`${invalidResults} resultado(s) con formato inválido`,invalidResults);if(missingRegisteredAt)add('warning','RESULT_REGISTERED_DATE_MISSING',`${missingRegisteredAt} resultado(s) sin fecha independiente de registro`,missingRegisteredAt);if(missingLedger)add('warning','RESULT_LEDGER_MISSING',`${missingLedger} resultado(s) fuera del historial permanente`,missingLedger);
  const unresolvedSameDraw=[...drawKeys].filter(([key,count])=>count>1&&!duplicateResults.some(([exact])=>String(exact).startsWith(String(key)+'|')));if(unresolvedSameDraw.length)add('warning','MULTIPLE_VALUES_SAME_DRAW',`${unresolvedSameDraw.length} sorteo(s) tienen más de un valor oficial; deben revisarse`,unresolvedSameDraw.length);
  const expired=(db.sessions||[]).filter(s=>!sessionIsAlive(s)).length;if(expired)add('warning','EXPIRED_SESSIONS',`${expired} sesión(es) vencidas almacenadas`,expired);
  const invalidSources=(db.resultSources||[]).filter(s=>s.active&&s.type!=='dgii-rd'&&!String(s.url||'').trim()).length;if(invalidSources)add('error','ACTIVE_SOURCE_WITHOUT_URL',`${invalidSources} fuente(s) activa(s) sin URL`,invalidSources);
  const auditIntegrity=verifyAuditIntegrity(db);if(!auditIntegrity.ok)add('error','AUDIT_INTEGRITY_FAILED',`Cadena de auditoría inconsistente: ${auditIntegrity.code}`,auditIntegrity.checked);
  ensureAdminDesignSettings(db);if(!adminDesignById(db,db.settings.masterAdminDesignId))add('error','MASTER_DESIGN_MISSING','El diseño asignado al Master no existe');
  const masterCount=(db.users||[]).filter(u=>isSuperAdminRole(db,u.roleId)&&u.active!==false&&!u.blocked).length;if(masterCount!==1)add(masterCount?'warning':'error','MASTER_COUNT',`Administradores Master activos: ${masterCount}`,masterCount);
  const critical=findings.filter(x=>x.level==='error').length,warnings=findings.filter(x=>x.level==='warning').length;return {status:critical?'critical':warnings?'warning':'healthy',score:Math.max(0,100-critical*12-warnings*4),critical,warnings,findings,counts:{users:(db.users||[]).length,branches:(db.branches||[]).length,devices:(db.devices||[]).length,tickets:(db.tickets||[]).length,results:(db.results||[]).length,resultLedger:(db.resultLedger||[]).length,payments:(db.payments||[]).length,sources:(db.resultSources||[]).length,sessions:(db.sessions||[]).length},sync:{dataRevision:dataRevisionOf(db),settingsRevision:settingsRevisionOf(db),resultRevision:resultRevisionOf(db),lastResultSyncAt:db.settings?.lastResultSyncAt||null},generatedAt:now()};
}
function repairSafeSystemLogic(db,auth){
  const before=systemLogicAnalysis(db);let expiredSessions=0,duplicateResultsRemoved=0,sourcesDeactivated=0,ledgerMigrated=0,resultsNormalized=0;const oldSessions=(db.sessions||[]).length;db.sessions=(db.sessions||[]).filter(s=>sessionIsAlive(s));expiredSessions=oldSessions-db.sessions.length;
  ensureSubAdminRole(db);ensureSubAdminWorkspaceIsolation(db);ensureAdminDesignSettings(db);ensureResultSourceSettings(db);ensureUserPasswordHashes(db);if(!(db.branches||[]).length)db.branches=[{id:1,name:'Banca Principal',code:'BP01',active:true,licenseActive:true,licenseExpiresAt:null,licenseKey:'',address:'',phone:'',commissionPercent:0,canPayOtherBranches:false,createdAt:now()}];
  for(const source of (db.resultSources||[])){if(source.active&&source.type!=='dgii-rd'&&!String(source.url||'').trim()){source.active=false;source.lastStatus='CONFIGURACION_INVALIDA';source.lastError='Desactivada por análisis V189: URL ausente';sourcesDeactivated++}}
  // La reparación solo fusiona copias exactamente iguales del mismo sorteo. Nunca mezcla horarios diferentes.
  const seen=new Map(),kept=[];for(const r of (db.results||[])){const key=[resultIdentityKey(r),...resultNumbers(r),String(r.fourth||'')].join('|');if(!seen.has(key)){seen.set(key,r);kept.push(r);continue}const base=seen.get(key);base.sourceIds=uniqueStringList([...(base.sourceIds||[]),...(r.sourceIds||[]),r.sourceId]);base.sourceNames=uniqueStringList([...(base.sourceNames||[]),...(r.sourceNames||[]),r.sourceName]);pushResultHistory(db,r,'DUPLICATE_MERGED_V189',auth?.user?.username||'Master');appendResultLedger(db,r,'MERGED_DUPLICATE',auth?.user?.username||'Master',{keptResultId:base.id});duplicateResultsRemoved++}db.results=kept;
  db.settings ||= {};db.settings.resultLedgerVersion=0;const ledger=ensureResultLedgerV189(db);ledgerMigrated=ledger.migrated;resultsNormalized=ledger.normalized;if(duplicateResultsRemoved||ledgerMigrated||resultsNormalized)bumpResultRevision(db);
  const after=systemLogicAnalysis(db);return {before,after,repaired:{expiredSessions,duplicateResultsRemoved,sourcesDeactivated,ledgerMigrated,resultsNormalized}};
}
function normalizeSystemCleanSelection(value){const allowed=['sales','results','sources','customers','access','organization','audit','technical'];const input=Array.isArray(value)?value:[];return [...new Set(input.map(String).filter(x=>allowed.includes(x)))]}
function systemCleanCounts(db,selection){const c={};if(selection.includes('sales'))Object.assign(c,{tickets:(db.tickets||[]).length,payments:(db.payments||[]).length,cashMovements:(db.cashMovements||[]).length,cashSessions:(db.cashSessions||[]).length,dailyClosures:(db.dailyClosures||[]).length,printQueue:(db.printQueue||[]).length});if(selection.includes('results'))Object.assign(c,{results:(db.results||[]).length,resultLedger:(db.resultLedger||[]).length,resultHistory:(db.resultHistory||[]).length,resultConflicts:(db.resultConflicts||[]).length,resultPreviewAudit:(db.resultPreviewAudit||[]).length});if(selection.includes('sources'))Object.assign(c,{resultSources:(db.resultSources||[]).length,resultSourceLogs:(db.resultSourceLogs||[]).length});if(selection.includes('customers'))c.customers=(db.customers||[]).length;if(selection.includes('access'))Object.assign(c,{devices:(db.devices||[]).length,sessions:Math.max(0,(db.sessions||[]).length-1)});if(selection.includes('organization'))Object.assign(c,{nonMasterUsers:(db.users||[]).filter(u=>!isSuperAdminRole(db,u.roleId)).length,branches:(db.branches||[]).length,specialLimits:(db.specialLimits||[]).length});if(selection.includes('audit'))Object.assign(c,{audit:(db.audit||[]).length,auditArchive:(db.auditArchive||[]).length,deletedTicketsArchive:(db.deletedTicketsArchive||[]).length,recoveryLog:(db.recoveryLog||[]).length});if(selection.includes('technical'))Object.assign(c,{hardwareAcceptanceRuns:(db.hardwareAcceptanceRuns||[]).length,goLiveApprovals:(db.goLiveApprovals||[]).length,deploymentRollbackRequests:(db.deploymentRollbackRequests||[]).length});return c}
function applySystemClean(db,selection,auth){
  const removed=systemCleanCounts(db,selection),currentMaster=auth.user,currentSession=auth.session;const loggedOutUserIds=[...new Set((db.sessions||[]).filter(s=>Number(s.userId)!==Number(currentMaster.id)).map(s=>Number(s.userId)).filter(Boolean))];
  if(selection.includes('sales')){db.tickets=[];db.payments=[];db.cashMovements=[];db.cashSessions=[];db.dailyClosures=[];db.printQueue=[]}
  if(selection.includes('results')){db.results=[];db.resultLedger=[];db.resultHistory=[];db.resultConflicts=[];db.resultPreviewAudit=[];db.settings ||= {};db.settings.resultLedgerVersion=189;bumpResultRevision(db)}
  if(selection.includes('sources')){db.resultSources=[];db.resultSourceLogs=[];}
  if(selection.includes('customers'))db.customers=[];
  if(selection.includes('organization')){db.users=[currentMaster];db.branches=[{id:1,name:'Banca Principal',code:'BP01',active:true,licenseActive:true,licenseExpiresAt:null,licenseKey:'',address:'',phone:'',commissionPercent:0,canPayOtherBranches:false,createdAt:now()}];db.specialLimits=[];currentMaster.branchId=1;currentMaster.branchIds=[1];currentMaster.managedByUserId=null;db.printers=[{id:1,name:'Impresora principal',type:'browser',width:'58mm',branchId:1,deviceId:null,default:true,active:true,connection:{},createdAt:now()}]}
  if(selection.includes('access')||selection.includes('organization')){db.devices=[];db.sessions=currentSession?[currentSession]:[];currentMaster.lastDeviceCode='';currentMaster.lastDeviceId=null}
  if(selection.includes('audit')){const visible=[...(db.audit||[])];if(visible.length)archiveAuditEntries(db,visible,auth,'system-clean-protected');db.audit=[];}
  if(selection.includes('technical')){db.hardwareAcceptanceRuns=[];db.goLiveApprovals=[];db.deploymentRollbackRequests=[]}
  db.meta.deviceSeq=0;return {removed,loggedOutUserIds};
}
// ==================== FIN V185 HELPERS ====================

const coreRequestHandler=async(req,res)=>{
  securityHeaders(req,res);
  const requestOrigin=String(req.headers.origin||'').trim();
  if(requestOrigin&&!originAllowed(req,requestOrigin)) return send(res,403,{ok:false,code:'CORS_ORIGIN_DENIED',message:'Origen no autorizado'});
  if(req.method==='OPTIONS') return send(res,200,{ok:true});
  if(FORCE_HTTPS&&!isSecureRequest(req)){
    if(String(req.url||'').startsWith('/api/')) return send(res,426,{ok:false,code:'HTTPS_REQUIRED',message:'Este servidor exige HTTPS'});
    res.statusCode=308; res.setHeader('Location',publicRequestUrl(req)); return res.end();
  }
  const url=new URL(req.url,`${requestProto(req)}://localhost:${PORT}`); let db=readDb();
  db.settings ||= {};
  db.settings.apkRelease ||= {version:'',url:'',notes:'',mandatory:false,publishedAt:null,publishedBy:''};
  if(publicPathIsSensitive(url.pathname)||publicAssetOpenedAsDocument(req,url.pathname)) return sendPublicNotFound(res);
  if(url.pathname==='/sadmin'||url.pathname==='/sadmin/') return serveSadminMobile(res);
  if(url.pathname==='/sadmin/manifest.webmanifest') return serveSadminManifest(res);
  if(url.pathname==='/sadmin/icon-192.png') return serveSadminIcon(res,192);
  if(url.pathname==='/sadmin/icon-512.png') return serveSadminIcon(res,512);
  if(url.pathname.startsWith('/sadmin/')){
    const rel=decodeURIComponent(url.pathname.slice('/sadmin/'.length)).replace(/^\/+/, '');
    if(!rel||rel.includes('..')) return sendPublicNotFound(res);
    const adminAsset=path.join(ROOT,'admin',rel);
    const rootAsset=path.join(ROOT,rel);
    if(fs.existsSync(adminAsset)) return serveFile(req,res,adminAsset);
    if(fs.existsSync(rootAsset)) return serveFile(req,res,rootAsset);
    return sendPublicNotFound(res);
  }
  if(url.pathname==='/' ) return serveFile(req,res,path.join(ROOT,'admin','index.html'));
  if(url.pathname==='/pos'||url.pathname==='/pos/') return serveFile(req,res,path.join(ROOT,'pos','index.html'));
  if(url.pathname==='/favicon.ico'){res.writeHead(204);return res.end();}
  if(url.pathname.startsWith('/admin/')) return serveFile(req,res,path.join(ROOT,url.pathname));
  if(url.pathname.startsWith('/pos/')) return serveFile(req,res,path.join(ROOT,url.pathname));
  if(url.pathname.startsWith('/shared/')) return serveFile(req,res,path.join(ROOT,url.pathname));
  // La salud pública solo entrega la hora necesaria para sincronizar equipos.
  if(url.pathname==='/api/health') return send(res,200,{ok:true,time:now(),serverTime:now(),serverTimeEpochMs:Date.now(),clockSource:'SERVER',systemTimeZone:utcOffsetLabel(systemUtcOffsetMinutes(db)),systemUtcOffsetMinutes:systemUtcOffsetMinutes(db),version:BUILD_VERSION,buildId:BUILD_ID,serverReady:runtimeSchedulersStarted,storagePersistent:durableReady,storageMode:durableReady?'postgres':'json',storagePending:durablePendingJson!==null||durableDrainRunning,antiFraud:{idempotency:true,clientTxId:'uuid-v4',ticketEndpoint:'/api/v1/tickets',serverClockStrict:true,offlineBatchTickets:false},resultSync:resultSyncStatus(db),h43:{createdByHierarchy:true,activationRouting:'STRICT_CREATOR_SUBADMIN_HF2',subAdminRequestsOwnUsersOnly:true,masterDefaultActivationInbox:'MASTER_ONLY',masterForcedOverride:true,masterGlobalAudit:true,monitorLocalDeviceOnly:true,filtersLockedForVendor:true,usersTableColumn:'created_by_id',usersMirror:'UPSERT_PASSWORD_HASH_NO_DELETE_FAILSAFE',usernameScope:'OWNER_WORKSPACE_HF3',usernameScopeSqlFix:'DOLLAR_QUOTE_HF1',superPaleMode:'MANUAL_EXACT_TWO_LOTTERIES_SP_GEO1',locationMode:'NATIVE_SIGNED_REQUIRED_GEO1',locationRequired:true,ticketPrintMode:'UUID_V4_MONOCHROME_HF1',superPaleEntry:'TWO_DIGIT_PAIR_AUTO_ADVANCE_INLINE_HF3',printSessionMode:'NATIVE_WEB_SESSION_PRESERVED_INVISIBLE_OFFLINE_HF10',ticketPreviewMode:'SINGLE_SCROLL_TICKET_WORKSPACE_WITH_ARROW_FALLBACK_HF15',savePrintFlow:'PRINT_BUTTON_MANUAL_ONLY_IDEMPOTENT_HF10',networkMode:'STABLE_VISIBLE_SURFACE_NO_BLACK_FLICKER_HF15',scriptErrorMode:'NO_SYSTEM_NOT_STARTED_NO_FULLSCREEN_NETWORK_ERROR_HF10',subAdminDeviceRepairPermission:'MASTER_CONTROLLED_OWN_SCOPE_HF11',serverCompatibility:'H43_SP_GEO1_CAPABILITY_FAMILY_HF15'},websocket:{enabled:true,path:'/ws',clients:wsStats()}});
  if(url.pathname==='/api/pos/theme' && req.method==='GET') return send(res,200,{ok:true,version:BUILD_VERSION,buildId:BUILD_ID,revision:settingsRevisionOf(db),data:posDesignWsPayload(db.settings)});
  if(url.pathname==='/api/runtime' && req.method==='GET'){
    const runtimeAuth=getAuth(req,db);
    if(!runtimeAuth||!isSuperAdmin(runtimeAuth)) return send(res,404,{ok:false,message:'No encontrado'});
    return send(res,200,{ok:true,data:runtimeInfo(req)});
  }
  const timeGateExempt=new Set(['/api/health','/api/runtime','/api/auth/login','/api/auth/device-enroll','/api/auth/device-status','/api/auth/logout']);
  if(url.pathname.startsWith('/api/')&&!timeGateExempt.has(url.pathname)){
    const gateAuth=getAuth(req,db);
    // LIZLOTTERY_R47_H1_APK_AUTH_ME_GLOBAL_COMPAT
    // /api/auth/me es la única solicitud autenticada del canal nativo antiguo que
    // puede omitir X-Hardware-Id. Mantiene token + X-Device-Code obligatorios.
    const gateDeviceOptions=url.pathname==='/api/auth/me'?{requirePresentedHardware:false}:{};
    if(gateAuth&&rejectBlockedAuth(req,res,db,gateAuth,gateDeviceOptions)) return;
    const hasDeviceSignal=!!String(req.headers['x-device-code']||'').trim();
    const timeBlock=timeSyncBlockReason(db,req,{},hasDeviceSignal,gateAuth);
    if(timeBlock) return send(res,409,timeBlock);
    const serviceGate=serviceGateForRequest(url.pathname,req.method);
    if(gateAuth&&isSubAdmin(gateAuth)&&serviceGate&&!subAdminHasAnyService(gateAuth,serviceGate)) return subAdminDenied(res,serviceGate[0]);
  }
  if(url.pathname==='/api/auth/login' && req.method==='POST'){
    const body=await readBody(req);
    const clientType=String(body.clientType||body.origin||'web').toLowerCase();
    const deviceCode=String(req.headers['x-device-code']||body.deviceCode||'').trim();
    const apkVersion=String(body.apkVersion||'');
    const hwId=String(body.hardwareId||body.androidId||req.headers['x-hardware-id']||'').trim();
    const isWebSession=clientType==='web'||apkVersion.startsWith('WEB-')||hwId.startsWith('WEB-');
    const isNativeApkClient=['apk','android','sunmi'].includes(clientType);
    const isApkLogin=!isWebSession&&(isNativeApkClient||clientType==='pos'||!!deviceCode);
    const apkCtx=resolveApkDevice(db,req,body);
    if(isApkLogin){ const timeBlock=timeSyncBlockReason(db,req,body,true,null); if(timeBlock) return send(res,409,timeBlock); }

    if(isNativeApkClient && db.settings.requireMandatoryDeviceActivation!==false){
      const devByHw=apkCtx.device;
      if(!devByHw) return denyApkLoginAsUnknownUser(res);
      if(devByHw.blocked) return denyApkLoginAsUnknownUser(res);
      if(devByHw.authorized!==true) return denyApkLoginAsUnknownUser(res);
      if(isDeviceActivated(db,devByHw)){
        const hwGate=validateDeviceHardware(db,devByHw,apkCtx.hardwareId);
        if(!hwGate.ok) return denyApkLoginAsUnknownUser(res);
      }else if(!devByHw.userId){
        return denyApkLoginAsUnknownUser(res);
      }
    }

    // La política de versión se valida antes de las credenciales para que su respuesta
    // nunca confirme si el usuario escrito existe o si la contraseña fue correcta.
    const apkPolicy=isApkLogin?apkVersionPolicy(db.settings,body.apkVersion||req.headers['x-apk-version']||'0.0.0'):null;
    if(apkPolicy&&!apkPolicy.allowed) return send(res,426,{ok:false,code:'APK_VERSION_OLD',message:'Esta versión del APK debe actualizarse',apkPolicy});

    const username=String(body.username||'').trim();
    const password=String(body.password||'');
    const rate=loginRateState(req,username);
    if(rate.blocked){ res.setHeader('Retry-After',String(rate.retryAfterSeconds)); return send(res,429,{ok:false,code:'LOGIN_RATE_LIMIT',message:'No se pudo iniciar sesión. Intente nuevamente más tarde.',retryAfterSeconds:rate.retryAfterSeconds}); }
    const credentialResolution=h43ResolveCredentialUser(db,username,password,apkCtx?.device||null);
    const user=credentialResolution.user;
    if(!user){
      noteLoginFailure(req,username);
      return genericCredentialLoginFailure(res,db,credentialResolution.ambiguous?'USERNAME_SCOPE_AMBIGUOUS':(credentialResolution.usernameFound?'BAD_PASSWORD':'USER_NOT_FOUND'),username);
    }
    clearLoginFailures(req,username);
    if(user.active===false) return genericCredentialLoginFailure(res,db,'USER_INACTIVE',username);
    if(user.blocked) return genericCredentialLoginFailure(res,db,'USER_BLOCKED',username);

    const role=db.roles.find(r=>r.id===user.roleId);
    const isSuperAdmin=!!role && (String(role.code||'').toLowerCase()==='admin' || (role.permissions||[]).includes('*'));
    const isAdminWebSession=isWebSession && isSuperAdmin;

    // El superadministrador WEB debe poder entrar aunque una banca/licencia esté dañada o desactivada,
    // porque desde el panel es quien puede corregir esa configuración. Usuarios operativos y APK
    // continúan sujetos a las validaciones de banca/licencia.
    const branch=db.branches.find(b=>Number(b.id)===Number(user.branchId || (user.branchIds||[])[0] || 1));
    if(!isAdminWebSession){
      if(!branch || branch.active===false) return denyLogin(res,db,'BRANCH_INACTIVE','Banca desactivada o no asignada',user);
      const lic=branchLicenseOk(branch);
      if(!lic.ok) return denyLogin(res,db,lic.code,lic.message,user);
    }

    let device=null;
    let deviceProofCompatibility=false;
    if(isApkLogin){
      device=apkCtx.device;
      if(user.modulePermissions && user.modulePermissions.apk===false) return denyLogin(res,db,'APK_PERMISSION_DENIED','El usuario no tiene permiso para usar APK',user);
      if(!device){
        if(!deviceCode){
          const hw=apkCtx.hardwareId;
          const hwDevice=findDeviceByInstallation(db,{hardwareId:hw,publicKey:apkCtx.publicKey,deviceCode});
          if(hwDevice) device=hwDevice;
        }
        if(!deviceCode && !device) return denyApkLoginAsUnknownUser(res);
        const resolvedCode=deviceCode||device?.code||'';
        if(!device && resolvedCode) device=findDeviceByCode(db,resolvedCode);
      }
      if(!device || device.blocked) return denyApkLoginAsUnknownUser(res);
      const proofGate=validateDeviceProofWithCompatibility(db,req,body,'LOGIN',device,{allowBind:false});
      const proofCheck=proofGate.proof;
      if(!proofGate.ok){
        const proofCode=proofCheck.missing?'DEVICE_PROOF_REQUIRED':proofCheck.code;
        return denyLogin(res,db,proofCode,`Comprobación criptográfica rechazada: ${proofCode}`,user);
      }
      deviceProofCompatibility=!!proofGate.compatibility;
      if(device.authorized!==true){
        const request=h43RecordActivation(db,device,user,req,body,'APK_LOGIN');
        audit(db,'DEVICE_ACTIVATION_REQUEST',`${device.code} · ${user.username}`,user.username,{deviceCode:device.code,deviceId:device.id,userId:user.id,managedByUserId:request.owner?.id||null});
        writeDb(db);wsNotifyAdmins('device:activation-request',{id:device.id,code:device.code,userId:user.id,requestedUserId:user.id,workspaceOwnerId:request.owner?.id||null,managedByUserId:request.owner?.id||null,activationStatus:'PENDING_ACTIVATION',ownerOnly:!!request.owner});
        return send(res,403,{ok:false,code:'PENDING_ACTIVATION',message:request.owner?`Solicitud enviada a ${request.owner.name||request.owner.username}. Espere su aprobación.`:'Solicitud enviada al Administrador Master. Espere su aprobación.',activation:{status:'PENDING_ACTIVATION',deviceCode:device.code,enrollmentCode:ensureDeviceEnrollmentCode(device),ownerUserId:request.owner?.id||null}});
      }
      if(device.linked===false) return denyLogin(res,db,'DEVICE_UNLINKED','Este dispositivo fue desvinculado',user);
      if(device.userId && Number(device.userId)!==Number(user.id)) return denyLogin(res,db,'DEVICE_USER_MISMATCH','Este dispositivo está asignado a otro usuario',user);
      if(!device.userId) return denyLogin(res,db,'DEVICE_PENDING','El administrador debe activar y asignar usuario a este equipo',user);
      const assignedBranches=(user.branchIds||[user.branchId]).map(Number);
      if(device.branchId && !assignedBranches.includes(Number(device.branchId))) return denyLogin(res,db,'DEVICE_BRANCH_MISMATCH','Este dispositivo pertenece a una banca no asignada al usuario',user);
      const deviceBranch=db.branches.find(b=>Number(b.id)===Number(device.branchId));
      if(!deviceBranch || deviceBranch.active===false) return denyLogin(res,db,'DEVICE_BRANCH_INACTIVE','La banca del dispositivo está desactivada',user);
      if(!device.devicePublicKey && proofCheck.ok){
        device.devicePublicKey=proofCheck.publicKey;
        device.deviceProofBoundAt=now();
        device.deviceProofVersion='v1';
        device.deviceProofRebindRequired=false;
        audit(db,'DEVICE_PROOF_BIND',`${device.code} · clave de instalación vinculada`,user.username);
      }
      const hardwareId=hardwareFromRequest(req,body);
      if(!isDeviceActivated(db,device)){
        const act=activateDeviceOnFirstLogin(db,device,user,hardwareId,body,req);
        if(!act.ok) return denyLogin(res,db,act.code,act.message,user);
        audit(db,'DEVICE_ACTIVATE',`Primer login ${device.code} · ${user.username} · HW ${hardwareId}`,user.username);
      }else{
        const hwCheck=validateDeviceHardware(db,device,hardwareId);
        if(!hwCheck.ok) return denyLogin(res,db,hwCheck.code,hwCheck.message,user);
        updateDeviceTelemetry(device,body,req);
        if(body.imei) device.imei=body.imei;
        if(body.androidId && !device.androidId) device.androidId=normalizeHardwareId(body.androidId);
      }
      user.lastDeviceCode=device.code; user.lastDeviceId=device.id;
    }

    let acceptedLoginLocation=null;
    if(isNativeApkClient){
      const geoGate=validateNativeGeo(db,body,device,'LOGIN',apkCtx.hardwareId||hardwareFromRequest(req,body));
      if(!geoGate.ok)return send(res,geoGate.status,geoGate.body);
      acceptedLoginLocation=geoGate.location;
      recordGeoAudit(db,{purpose:'LOGIN',user,device,branchId:user.branchId,location:acceptedLoginLocation});
    }

    const session=createSession(db,user,req,{deviceCode:device?.code||'',hardwareId:device?normalizeHardwareId(device.androidId||device.imei||hardwareFromRequest(req,body)):hardwareFromRequest(req,body),clientType});
    user.lastLoginAt=now();
    audit(db,'LOGIN',`Inicio de sesión seguro ${user.username}${device?' desde '+device.code:''}`,user.username); writeDb(db);
    { const safe=safeUser(user); if(device) safe.modulePermissions=effectiveDeviceModulePermissions(db,{user,role,session},device); return send(res,200,{ok:true,version:BUILD_VERSION,buildId:BUILD_ID,token:session.token,user:safe,role,device,modulePermissions:safe.modulePermissions,policy:{secureLogin:true,sessionSecurity:'hashed-idle-v172',minVersion:db.settings.minimumApkVersion,requireHardwareBinding:!!db.settings.requireHardwareBinding,deviceProofBound:!!device?.devicePublicKey,deviceProofCompatibility,allowLegacyDeviceProofFallback:db.settings.allowLegacyDeviceProofFallback!==false,requireTimeSync:db.settings.requireTimeSync!==false,requireMatchingTimeZone:false,clockSource:'SERVER_ONLY',deviceClockIgnored:true,locationRequired:true,locationMode:'NATIVE_SIGNED_GEO1',locationPolicy:geoPolicy(db.settings),systemTimeZone:utcOffsetLabel(systemUtcOffsetMinutes(db)),systemUtcOffsetMinutes:systemUtcOffsetMinutes(db),activationUi:apkActivationUiPolicy(),...apkActivationUiPolicy()},serverTime:now(),timeSync:timeSyncPayload(db,req,body)}); }
  }
  if(url.pathname==='/api/auth/device-enroll' && req.method==='POST'){
    const body=await readBody(req);
    const h43Cred=h43ActivationCredentials(db,body,req);
    if(h43Cred.provided&&!h43Cred.user)return send(res,401,{ok:false,code:h43Cred.ambiguous?'ACTIVATION_WORKSPACE_AMBIGUOUS':'ACTIVATION_CREDENTIALS_INVALID',message:h43Cred.ambiguous?'Ese usuario existe en más de un espacio con la misma contraseña. Use una contraseña diferente para identificar correctamente su espacio.':'Usuario o contraseña incorrectos para solicitar la activación.'});
    const hardwareId=hardwareFromRequest(req,body);
    if(!hardwareId) return send(res,400,{ok:false,code:'HARDWARE_ID_REQUIRED',message:'No se pudo leer el identificador del equipo'});
    const apkPolicy=apkVersionPolicy(db.settings,apkVersionFromRequest(req,body));
    if(!apkPolicy.allowed) return send(res,426,{ok:false,code:'APK_VERSION_OLD',message:'Esta versión del APK debe actualizarse antes de activar el equipo',apkPolicy});
    console.log(`[APK-ENROLL-REQUEST] HW ${hardwareId} · APK ${body.apkVersion||req.headers['x-apk-version']||'?'} · IP ${requestIp(req)||'?'} · ${body.model||body.type||'ANDROID'}`);
    const incomingProof=incomingDeviceProof(req,body,'ENROLL');
    const requestedCode=String(req.headers['x-device-code']||body.deviceCode||'').trim();
    const pendingRepairDevice=findPendingDeviceRepairForRequest(db,req,body);
    const deviceByHardware=findDeviceByHardware(db,hardwareId);
    let device=pendingRepairDevice||deviceByHardware||findDeviceByInstallation(db,{hardwareId,publicKey:incomingProof.publicKey,deviceCode:requestedCode});
    const enrollmentGate=validateDeviceProofWithCompatibility(db,req,body,'ENROLL',device,{allowBind:!!device&&!isDeviceActivated(db,device),allowUnknownEnrollment:true});
    const enrollmentProof=enrollmentGate.proof;
    if(!enrollmentGate.ok){
      const bound=normalizeDevicePublicKey(device?.devicePublicKey||'');
      const incoming=normalizeDevicePublicKey(enrollmentProof.publicKey||incomingProof.publicKey||'');
      const sameHardware=!!device&&normalizeHardwareId(device.androidId||device.imei)===hardwareId;
      if(sameHardware&&bound&&incoming&&bound!==incoming){
        device.deviceProofRebindRequired=true;
        device.lastSeenAt=now();
        ensureDeviceEnrollmentCode(device);
        dedupePendingDevicesByHardware(db,hardwareId,device.id,incoming);
        audit(db,'DEVICE_REINSTALL_DETECTED',`${device.code} · mismo hardware · código conservado ${device.enrollmentCode}`,'APK');
        writeDb(db,{bumpRevision:false});
        wsNotifyAdmins('device:update',{id:device.id,code:device.code,enrollmentCode:device.enrollmentCode,deviceProofRebindRequired:true,reinstallDetected:true,hardwareId,serverTime:now()});
        return send(res,200,deviceReinstallPayload(db,device,hardwareId));
      }
      return send(res,401,deviceProofErrorBody(enrollmentProof.missing?'DEVICE_PROOF_REQUIRED':enrollmentProof.code));
    }
    if(device){
      const repairCompleted=completePendingDeviceRepair(db,device,req,body,hardwareId,enrollmentProof.publicKey||incomingProof.publicKey||'');
      updateDeviceTelemetry(device,body,req);
      if(body.model) device.model=body.model||device.model;
      if(body.androidVersion) device.androidVersion=body.androidVersion||device.androidVersion;
      if(!isDeviceActivated(db,device)){
        if(!device.androidId||normalizeHardwareId(device.androidId)!==hardwareId) device.androidId=hardwareId;
      } else if(!device.androidId) {
        device.androidId=hardwareId;
      }
      ensureDeviceInstallationId(device);
      ensureDeviceEnrollmentCode(device);
      dedupePendingDevicesByHardware(db,hardwareId,device.id,enrollmentProof.publicKey);
      device.lastSeenAt=now();
      if(h43Cred.user){
        const request=h43RecordActivation(db,device,h43Cred.user,req,body,'DEVICE_ENROLL');
        audit(db,'DEVICE_ACTIVATION_REQUEST',`${device.code} · ${h43Cred.user.username}`,'APK',{deviceCode:device.code,deviceId:device.id,userId:h43Cred.user.id,managedByUserId:request.owner?.id||null});
        wsNotifyAdmins('device:activation-request',{id:device.id,code:device.code,userId:h43Cred.user.id,requestedUserId:h43Cred.user.id,workspaceOwnerId:request.owner?.id||null,managedByUserId:request.owner?.id||null,activationStatus:'PENDING_ACTIVATION',ownerOnly:!!request.owner});
      }else if(device.authorized===false&&!device.blocked&&!device.authorizationRequestedAt){device.authorizationRequestedAt=now();device.activationStatus='PENDING_ACTIVATION';device.activationRequestedAt=device.activationRequestedAt||device.authorizationRequestedAt;}
      writeDb(db,{bumpRevision:false});
      // V190_FIX_NO_ENROLL_HEARTBEAT_FLICKER
      // La APK puede consultar su activación sin obligar al panel a redibujarse.
      const st=deviceStatusPayload(db,device,hardwareId);
      return send(res,200,deviceCompatEnvelope({
        enrolled:true,
        created:false,
        code:device.code,
        enrollmentCode:st.enrollmentCode,
        needsActivation:st.needsActivation,
        pendingApproval:st.pendingApproval,
        readyForLogin:st.readyForLogin,
        authorized:device.authorized===true,
        hardwareId,
        model:device.model||body.model||'',
        proofBound:!!device.devicePublicKey,
        repairCompleted,
        codePreserved:repairCompleted,
        apkPolicy,
        message:repairCompleted?'Reparación completada. Se conservaron el mismo código de equipo y el mismo código de activación.':(st.readyForLogin?'Equipo listo — inicie sesión con su usuario asignado':(st.pendingApproval?'Esperando activación del administrador':'Complete la activación con su usuario asignado'))
      }));
    }
    const enrollmentCode=enrollmentCodeFromIdentity(hardwareId,enrollmentProof.publicKey);
    if(!enrollmentCode) return send(res,400,{ok:false,code:'HARDWARE_ID_INVALID',message:'No se pudo generar el ID del equipo. Verifique la identidad de la instalación.'});
    device={id:uid(),name:body.deviceName||body.model||'Equipo nuevo APK',code:generateDeviceCode(db,body.type||body.model,body.model),branchId:Number(h43Cred.user?.branchId||body.branchId||1),userId:null,requestedUserId:h43Cred.user?Number(h43Cred.user.id):null,activationOwnerUserId:null,managedByUserId:null,activationStatus:'PENDING_ACTIVATION',activationRequestedAt:now(),type:String(body.type||'ANDROID').toUpperCase(),model:body.model||'',androidVersion:body.androidVersion||'',androidId:hardwareId,imei:body.imei||'',ip:requestIp(req),apkVersion:body.apkVersion||'',authorized:false,blocked:false,linked:true,activatedAt:null,lastSeenAt:now(),authorizationRequestedAt:now(),enrollmentCode,installationId:installationIdFromPublicKey(enrollmentProof.publicKey),devicePublicKey:enrollmentProof.ok?enrollmentProof.publicKey:'',deviceProofBoundAt:enrollmentProof.ok?now():null,deviceProofVersion:enrollmentProof.ok?'v1':'',createdAt:now()};
    db.devices.push(device);
    if(h43Cred.user){
      const request=h43RecordActivation(db,device,h43Cred.user,req,body,'DEVICE_ENROLL');
      audit(db,'DEVICE_ACTIVATION_REQUEST',`${device.code} · ${h43Cred.user.username}`,'APK',{deviceCode:device.code,deviceId:device.id,userId:h43Cred.user.id,managedByUserId:request.owner?.id||null});
    }
    dedupePendingDevicesByHardware(db,hardwareId,device.id,enrollmentProof.publicKey);
    audit(db,'DEVICE_ENROLL',`Equipo nuevo ${device.code} · ID ${enrollmentCode} · HW ${hardwareId}`,'APK');
    writeDb(db);
    console.log(`[APK-ENROLL] Nuevo ${device.code} · ${enrollmentCode} · IP ${requestIp(req)||'?'}`);
    wsNotifyAdmins('device:enroll',{id:device.id,code:device.code,enrollmentCode,hardwareId,model:device.model||'',pendingApproval:true,userId:device.requestedUserId||null,requestedUserId:device.requestedUserId||null,workspaceOwnerId:device.activationOwnerUserId||null,managedByUserId:device.activationOwnerUserId||null,activationStatus:'PENDING_ACTIVATION',ownerOnly:!!device.activationOwnerUserId,message:device.requestedUserId?'Solicitud enviada al subadministrador propietario':'Nuevo equipo APK — active con el ID del dispositivo'});
    const st=deviceStatusPayload(db,device,hardwareId);
    return send(res,201,deviceCompatEnvelope({
      enrolled:true,
      created:true,
      code:device.code,
      enrollmentCode:st.enrollmentCode,
      needsActivation:true,
      pendingApproval:true,
      readyForLogin:false,
      authorized:false,
      hardwareId,
      model:device.model||'',
      proofBound:!!device.devicePublicKey,
      apkPolicy,
      message:'Equipo registrado. Entregue el ID al administrador para activarlo.'
    }));
  }
  if(url.pathname==='/api/auth/device-status' && req.method==='GET'){
    const statusBody={hardwareId:url.searchParams.get('hardwareId')||url.searchParams.get('androidId')||'',apkVersion:req.headers['x-apk-version']||'',devicePublicKey:req.headers['x-device-public-key']||'',deviceProof:req.headers['x-device-proof']||'',deviceProofTs:req.headers['x-device-proof-ts']||''};
    const hardwareId=hardwareFromRequest(req,statusBody);
    const apkPolicy=apkVersionPolicy(db.settings,apkVersionFromRequest(req,statusBody));
    if(!apkPolicy.allowed) return send(res,426,{ok:false,code:'APK_VERSION_OLD',message:'Esta versión del APK debe actualizarse antes de continuar',apkPolicy});
    const deviceCode=String(req.headers['x-device-code']||url.searchParams.get('deviceCode')||'').trim();
    const statusPublicKey=normalizeDevicePublicKey(statusBody.devicePublicKey||'');
    const pendingRepairDevice=findPendingDeviceRepairForRequest(db,req,statusBody);
    const deviceByHardware=findDeviceByHardware(db,hardwareId);
    let device=pendingRepairDevice||deviceByHardware||findDeviceByInstallation(db,{hardwareId,publicKey:statusPublicKey,deviceCode});
    const statusGate=validateDeviceProofWithCompatibility(db,req,statusBody,'STATUS',device,{allowBind:!!device&&!isDeviceActivated(db,device)});
    const statusProof=statusGate.proof;
    if(!statusGate.ok){
      const bound=normalizeDevicePublicKey(device?.devicePublicKey||'');
      const incoming=normalizeDevicePublicKey(statusProof.publicKey||statusPublicKey||'');
      const sameHardware=!!device&&normalizeHardwareId(device.androidId||device.imei)===hardwareId;
      if(sameHardware&&bound&&incoming&&bound!==incoming){
        const firstDetection=device.deviceProofRebindRequired!==true;
        device.deviceProofRebindRequired=true;
        device.lastSeenAt=now();
        ensureDeviceEnrollmentCode(device);
        writeDb(db,{bumpRevision:false});
        if(firstDetection) wsNotifyAdmins('device:update',{id:device.id,code:device.code,enrollmentCode:device.enrollmentCode,deviceProofRebindRequired:true,reinstallDetected:true,hardwareId,serverTime:now()});
        return send(res,200,deviceReinstallPayload(db,device,hardwareId));
      }
      return send(res,401,deviceProofErrorBody(statusProof.missing?'DEVICE_PROOF_REQUIRED':statusProof.code));
    }
    let repairCompleted=false;
    if(device){
      repairCompleted=completePendingDeviceRepair(db,device,req,statusBody,hardwareId,statusProof.publicKey||statusPublicKey||'');
      updateDeviceTelemetry(device,{},req);
      device.lastSeenAt=now();
      if(device.authorized===false&&!device.blocked&&!device.authorizationRequestedAt) device.authorizationRequestedAt=now();
      writeDb(db,{bumpRevision:false});
      // V190_FIX_NO_ENROLL_HEARTBEAT_FLICKER
      // La APK puede consultar su activación sin obligar al panel a redibujarse.
    }
    const statusPayload=deviceStatusPayload(db,device,hardwareId);
    statusPayload.apkPolicy=apkPolicy;
    statusPayload.proofBound=!!device?.devicePublicKey;
    statusPayload.proofCompatibility=!!statusGate.compatibility;
    statusPayload.repairCompleted=!!repairCompleted;
    statusPayload.codePreserved=!!repairCompleted;
    if(repairCompleted) statusPayload.message='Reparación completada. El código del dispositivo y el código de activación se conservaron.';
    return send(res,200,deviceCompatEnvelope(statusPayload));
  }
  if(url.pathname==='/api/auth/me'){
    const auth=getAuth(req,db); if(!auth) return send(res,401,{ok:false,message:'Sesión inválida'});
    const deviceCode=req.headers['x-device-code']||'';
    // LIZLOTTERY_R47_H1_APK_AUTH_ME_COMPAT
    // La APK nativa actual valida la sesión con token + X-Device-Code. En esta llamada
    // no siempre reenvía X-Hardware-Id; la sesión y el dispositivo siguen comparándose
    // contra el hardware vinculado, y cualquier hardware presentado que no coincida se rechaza.
    const block=sessionBlockReason(db,auth,deviceCode,req.headers['x-hardware-id']||'',{requirePresentedHardware:false});
    if(block) return send(res,403,{ok:false,forceLogout:true,...block});
    return send(res,200,{ok:true,version:BUILD_VERSION,buildId:BUILD_ID,user:safeUser(auth.user),role:auth.role,session:auth.session});
  }
  if(url.pathname==='/api/auth/logout' && req.method==='POST'){
    const auth=getAuth(req,db); if(auth){ db.sessions=db.sessions.filter(s=>Number(s.id)!==Number(auth.session.id)); audit(db,'LOGOUT',auth.user.username,auth.user.username); writeDb(db); } return send(res,200,{ok:true});
  }
  if(url.pathname==='/api/master/security/password' && req.method==='POST'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Administrador Master puede cambiar esta contraseña'});
    const b=await readBody(req);
    const currentPassword=String(b.currentPassword||'');
    const newPassword=String(b.newPassword||'');
    const confirmation=String(b.confirmPassword||'');
    if(!verifyPassword(currentPassword,auth.user.password)) return send(res,401,{ok:false,code:'BAD_CURRENT_PASSWORD',message:'La contraseña actual no es correcta'});
    {const passwordError=passwordPolicyError(newPassword,auth.user.username,10);if(passwordError)return send(res,400,{ok:false,code:'WEAK_PASSWORD',message:passwordError});}
    if(newPassword!==confirmation) return send(res,400,{ok:false,code:'PASSWORD_CONFIRMATION_MISMATCH',message:'La confirmación no coincide con la nueva contraseña'});
    if(verifyPassword(newPassword,auth.user.password)) return send(res,400,{ok:false,code:'PASSWORD_REUSED',message:'La nueva contraseña debe ser diferente de la actual'});
    auth.user.password=hashPassword(newPassword);
    auth.user.passwordChangedAt=now();
    auth.user.passwordChangedBy=auth.user.username;
    const currentSessionId=Number(auth.session.id);
    const before=(db.sessions||[]).filter(s=>Number(s.userId)===Number(auth.user.id)).length;
    db.sessions=(db.sessions||[]).filter(s=>Number(s.userId)!==Number(auth.user.id)||Number(s.id)===currentSessionId);
    const closed=Math.max(0,before-1);
    auditAuth(db,'MASTER_PASSWORD_CHANGE',`Contraseña Master cambiada · sesiones cerradas ${closed}`,auth,{meta:{closedSessions:closed}});
    writeDb(db);
    return send(res,200,{ok:true,message:'Contraseña Master actualizada correctamente',closedSessions:closed,passwordChangedAt:auth.user.passwordChangedAt});
  }

  if(url.pathname==='/api/admin-designs' && req.method==='GET'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede administrar diseños'});
    ensureAdminDesignSettings(db);return send(res,200,{ok:true,data:db.settings.adminDesignTemplates,masterAdminDesignId:db.settings.masterAdminDesignId});
  }
  if(url.pathname==='/api/admin-designs' && req.method==='POST'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede crear diseños'});
    const b=await readBody(req);ensureAdminDesignSettings(db);const id=uniqueAdminDesignId(db,b.name||b.id);
    const item=normalizeAdminDesignTemplate({...b,id,builtIn:false,createdAt:now(),createdBy:auth.user.username},DEFAULT_ADMIN_DESIGN_TEMPLATES.find(x=>x.scope===(b.scope||'subadmin'))||DEFAULT_ADMIN_DESIGN_TEMPLATES[2]);
    db.settings.adminDesignTemplates.push(item);bumpSettingsRevision(db);auditAuth(db,'ADMIN_DESIGN_CREATE',item.name,auth,{target:item.id});writeDb(db);wsNotifyAdmins('settings:update',{adminDesignChanged:true});
    return send(res,201,{ok:true,data:item,settingsRevision:settingsRevisionOf(db)});
  }
  const adminDesignPatch=url.pathname.match(/^\/api\/admin-designs\/([a-zA-Z0-9_-]+)$/);
  if(adminDesignPatch && req.method==='PATCH'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede modificar diseños'});
    const current=adminDesignById(db,adminDesignPatch[1]);if(!current)return send(res,404,{ok:false,message:'Diseño no encontrado'});const b=await readBody(req);
    const updated=normalizeAdminDesignTemplate({...current,...b,id:current.id,builtIn:current.builtIn,updatedAt:now(),updatedBy:auth.user.username},current);const index=db.settings.adminDesignTemplates.findIndex(x=>x.id===current.id);db.settings.adminDesignTemplates[index]=updated;
    bumpSettingsRevision(db);auditAuth(db,'ADMIN_DESIGN_UPDATE',updated.name,auth,{target:updated.id});writeDb(db);wsNotifyAdmins('settings:update',{adminDesignChanged:true,designId:updated.id});return send(res,200,{ok:true,data:updated});
  }
  if(adminDesignPatch && req.method==='DELETE'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede eliminar diseños'});
    const current=adminDesignById(db,adminDesignPatch[1]);if(!current)return send(res,404,{ok:false,message:'Diseño no encontrado'});if(current.builtIn)return send(res,400,{ok:false,message:'Las plantillas incluidas no se eliminan; puede modificarlas o duplicarlas'});
    const assigned=(db.users||[]).filter(u=>String(u.adminDesignId||'')===current.id);if(assigned.length||db.settings.masterAdminDesignId===current.id)return send(res,409,{ok:false,message:'No se puede eliminar: el diseño está asignado',assigned:assigned.map(safeUser)});
    db.settings.adminDesignTemplates=db.settings.adminDesignTemplates.filter(x=>x.id!==current.id);bumpSettingsRevision(db);auditAuth(db,'ADMIN_DESIGN_DELETE',current.name,auth,{target:current.id});writeDb(db);return send(res,200,{ok:true,data:current});
  }
  const adminDesignAssign=url.pathname.match(/^\/api\/admin-designs\/([a-zA-Z0-9_-]+)\/assign$/);
  if(adminDesignAssign && req.method==='POST'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede asignar diseños'});
    const design=adminDesignById(db,adminDesignAssign[1]);if(!design)return send(res,404,{ok:false,message:'Diseño no encontrado'});const b=await readBody(req);
    if(String(b.target||'').toLowerCase()==='master'){
      db.settings.masterAdminDesignId=design.id;auth.user.adminDesignId=design.id;
    }else{
      const user=(db.users||[]).find(u=>Number(u.id)===Number(b.userId));if(!user||!isSubAdminRole(db,user.roleId))return send(res,404,{ok:false,message:'Subadministrador no encontrado'});if(!['subadmin','both'].includes(design.scope))return send(res,400,{ok:false,message:'Este diseño no está disponible para subadministradores'});user.adminDesignId=design.id;
    }
    bumpSettingsRevision(db);auditAuth(db,'ADMIN_DESIGN_ASSIGN',`${design.name} -> ${String(b.target||'').toLowerCase()==='master'?'Master':'usuario '+b.userId}`,auth,{target:design.id});writeDb(db);wsNotifyAdmins('settings:update',{adminDesignChanged:true,designId:design.id,userId:b.userId||auth.user.id});wsEmitSyncRefresh();
    return send(res,200,{ok:true,data:design,masterAdminDesignId:db.settings.masterAdminDesignId});
  }

  if(url.pathname==='/api/bootstrap'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,401,{ok:false,message:'Debes iniciar sesión'});
    const user=auth.user; const role=auth.role;
    const scope=scopedBootstrap(db,auth,req);
    const users=(scope?scope.users:db.users).map(safeUser);
    const branches=scope?scope.branches:db.branches;
    const devices=scope?scope.devices:db.devices;
    const tickets=scope?scope.tickets:db.tickets;
    const results=scope?scope.results:db.results;
    const payments=scope?scope.payments:db.payments;
    const sessions=scope?scope.sessions:(db.sessions||[]);
    const audit=scope?scope.audit:db.audit;
    const settings=effectiveSettingsForAuth(db,auth);
    const cashMovements=scope?scope.cashMovements:(db.cashMovements||[]);
    const cashSessions=scope?scope.cashSessions:(db.cashSessions||[]);
    const customers=scope?scope.customers:(db.customers||[]);
    const dailyClosures=scope?scope.dailyClosures:(db.dailyClosures||[]);
    const printers=scope?scope.printers:(db.printers||[]);
    const printQueue=scope?scope.printQueue:(db.printQueue||[]);
    const specialLimits=scope?scope.specialLimits:(db.specialLimits||[]);
    const lotteries=effectiveLotteriesForAuth(db,auth,{dedupeVisible:true});
    const visibleRoles=isSuperAdmin(auth)?db.roles:(db.roles||[]).filter(r=>Number(r.id)===2||Number(r.id)===Number(user.roleId));
    const visiblePermissions=isSuperAdmin(auth)?db.permissions:effectivePerms(auth);
    const visibleServices=isSuperAdmin(auth)?ADMIN_SERVICE_DEFS:ADMIN_SERVICE_DEFS.filter(d=>!d.masterOnly);
    const syncStatus=resultSyncStatus(db);
    if(isSubAdmin(auth)){syncStatus.wsClients=wsStatsForAuth(db,auth).total;syncStatus.activeSourceCount=undefined;syncStatus.lastSourceUsed='';}
    return send(res,200,{ok:true, dataRevision:dataRevisionOf(db), settingsRevision:settingsRevisionOf(db), resultRevision:resultRevisionOf(db), resultSync:syncStatus, syncToken:`${dataRevisionOf(db)}:${settingsRevisionOf(db)}:${resultRevisionOf(db)}`, serverTime:now(), settings, specialLimits, resultSources:isSuperAdmin(auth)?(db.resultSources||[]):[], resultSourceLogs:isSuperAdmin(auth)?(db.resultSourceLogs||[]).slice(0,100):[], adminDesign:effectiveAdminDesign(db,user), adminDesigns:isSuperAdmin(auth)?(db.settings.adminDesignTemplates||[]):[], resultConflicts:isSuperAdmin(auth)?(db.resultConflicts||[]).filter(x=>x.status==='PENDIENTE'):[], user:user?safeUser(user):null, role, permissions:visiblePermissions, roles:visibleRoles, adminServices:visibleServices, users, sessions:sessions.map(sessionPublicInfo), branches, devices, lotteries, tickets, results, payments, cashMovements, cashSessions, customers, dailyClosures, printers, printQueue, audit, stats:{tickets:tickets.length,sold:tickets.reduce((a,t)=>a+ticketSold(t),0), prizes:tickets.reduce((a,t)=>a+ticketPrize(t),0), paid:payments.reduce((a,p)=>a+Number(p.amount||0),0), canceled:tickets.filter(t=>t.status==='ANULADO').length, winners:tickets.filter(t=>t.status==='GANADOR').length, pending:tickets.filter(t=>t.status==='PENDIENTE').length, users:users.filter(u=>Number(u.id)!==Number(user.id)).length, activeUsers:users.filter(u=>Number(u.id)!==Number(user.id)&&u.active&&!u.blocked).length, branches:branches.length, devices:devices.length, lotteries:lotteries.length, results:results.length}, auditArchiveCount:isSuperAdmin(auth)?(db.auditArchive||[]).length:0, deletedTicketsArchiveCount:isSuperAdmin(auth)?(db.deletedTicketsArchive||[]).length:0, recoveryLogCount:isSuperAdmin(auth)?(db.recoveryLog||[]).length:0, limits:subAdminLimitState(db,auth), scope:{isSubAdmin:isSubAdmin(auth),branchIds:scopedBranchIds(auth),ownerUserId:isSubAdmin(auth)?auth.user.id:null,localDeviceOnly:!!scope?.localDeviceOnly,localDevice:scope?.localDevice||null,independentWorkspace:isSubAdmin(auth),cleanWorkspace:isSubAdmin(auth),interfaceTheme:isSubAdmin(auth)?normalizeSubAdminTheme(auth.user.adminTheme):'master',interfaceDesignId:effectiveAdminDesign(db,user)?.id||''}});
  }
  if(url.pathname==='/api/master/subadmins' && req.method==='GET'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el administrador principal puede ver todos los sub-administradores'});
    const rows=(db.users||[]).filter(u=>isSubAdminRole(db,u.roleId)).map(u=>{
      const territory=subAdminTerritorySnapshot(db,u);
      return {subadmin:territory.subadmin,summary:territory.summary,branches:territory.branches,deviceLimit:territory.deviceLimit,grants:territory.grants,recentMovements:territory.recentMovements.slice(0,8)};
    });
    return send(res,200,{ok:true,data:rows,serverTime:now()});
  }
  const masterSubadminOverview=url.pathname.match(/^\/api\/master\/subadmins\/(\d+)\/overview$/);
  if(masterSubadminOverview && req.method==='GET'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el administrador principal puede abrir este territorio'});
    const subadmin=(db.users||[]).find(u=>Number(u.id)===Number(masterSubadminOverview[1])&&isSubAdminRole(db,u.roleId));
    if(!subadmin) return send(res,404,{ok:false,message:'Sub-administrador no encontrado'});
    return send(res,200,{ok:true,data:subAdminTerritorySnapshot(db,subadmin),serverTime:now()});
  }

  if(url.pathname==='/api/permissions/granular' && req.method==='GET'){
    return send(res,200,{ok:true,data:GRANULAR_PERMISSION_DEFS});
  }
  if(url.pathname==='/api/permissions/admin-services' && req.method==='GET'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    return send(res,200,{ok:true,data:isSuperAdmin(auth)?ADMIN_SERVICE_DEFS:ADMIN_SERVICE_DEFS.filter(d=>!d.masterOnly)});
  }
  if(url.pathname==='/api/roles' && req.method==='GET') { const auth=requirePerm(req,res,db,'roles:read'); if(!auth) return; if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede consultar roles globales'}); return send(res,200,{ok:true,data:db.roles,permissions:db.permissions,granular:GRANULAR_PERMISSION_DEFS}); }
  if(url.pathname==='/api/users' && req.method==='GET') { if(!requirePerm(req,res,db,'users:read')) return; const auth=getAuth(req,db); const list=(db.users||[]).filter(u=>userInScope(auth,db,u)); return send(res,200,{ok:true,data:list.map(safeUser)}); }
  if(url.pathname==='/api/users/create-intent' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'users:create'); if(!auth) return;
    if(isSubAdmin(auth)&&!enforceSubAdminUserDeviceQuota(db,auth,res)) return;
    const b=await readBody(req);
    if(String(b.confirmation||'')!=='CREAR_USUARIO_MANUAL') return send(res,400,{ok:false,code:'USER_CREATE_CONFIRMATION_REQUIRED',message:'Debe confirmar manualmente la creación del usuario'});
    const intentToken=issueUserCreateIntent(auth,req);
    auditAuth(db,'USER_CREATE_INTENT','Autorización manual solicitada para crear un usuario',auth,{meta:{expiresInSeconds:60}});
    writeDb(db);
    return send(res,200,{ok:true,intentToken,expiresInSeconds:60});
  }
  if(url.pathname==='/api/users' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'users:create'); if(!auth) return;
    const b=await readBody(req);
    const createMode=String(b.creationMode||req.headers['x-vf-user-create-mode']||'').trim().toLowerCase();
    if(createMode!=='manual') return send(res,403,{ok:false,code:'USER_CREATE_MANUAL_ONLY',message:'Los usuarios solo pueden crearse manualmente desde el panel administrador'});
    const intentCheck=consumeUserCreateIntent(auth,req,b.creationIntentToken||req.headers['x-vf-user-create-intent']);
    if(!intentCheck.ok) return send(res,403,intentCheck);
    b.username=String(b.username||'').trim();
    b.name=String(b.name||'').trim();
    b.password=String(b.password||'');
    if(!b.name) return send(res,400,{ok:false,message:'Nombre del usuario requerido'});
    if(!b.username) return send(res,400,{ok:false,message:'Usuario requerido'});
    const targetRoleId=Number(b.roleId||2);
    {const passwordError=userPasswordPolicyError(b.password,b.username,targetRoleId);if(passwordError)return send(res,400,{ok:false,code:'WEAK_PASSWORD',message:passwordError});}
    if(!canAssignRole(auth,db,targetRoleId)) return send(res,403,{ok:false,code:'ROLE_ESCALATION',message:'No tienes permiso para asignar ese rol'});
    const creatingSubAdmin=isSubAdminRole(db,targetRoleId);
    if(isSubAdmin(auth)&&targetRoleId!==2) return send(res,403,{ok:false,code:'ROLE_ESCALATION',message:'El subadministrador solo puede crear vendedores'});
    if(creatingSubAdmin&&!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede crear subadministradores'});
    if(isSubAdmin(auth)&&!enforceSubAdminUserDeviceQuota(db,auth,res)) return;
    let branchId=0;
    if(!creatingSubAdmin){
      branchId=Number(b.branchId||0);
      if(!branchId&&b.branchName) branchId=resolveOrCreateBranchByName(db,auth,b.branchName)||0;
      if(!branchId) branchId=Number((scopedBranchIds(auth)||[])[0]||1);
      if(!assertBranchScope(auth,db,branchId,res)) return;
    }
    const managedByUserId=isSubAdmin(auth)?Number(auth.user.id):null;
    const createdByUserId=Number(auth.user.id);
    const usernameOwnerUserId=targetRoleId===2
      ?Number(managedByUserId||subAdminOwnerForBranch(db,branchId)?.id||0)
      :0;
    if(h43UsernameConflictInWorkspace(db,b.username,targetRoleId,usernameOwnerUserId)){
      return send(res,409,{ok:false,code:'USERNAME_EXISTS_IN_WORKSPACE',message:'Ese usuario ya existe dentro de este espacio administrativo'});
    }
    if(targetRoleId===2&&h43PasswordCollisionForUsername(db,b.username,b.password)){
      return send(res,409,{ok:false,code:'USERNAME_PASSWORD_SCOPE_COLLISION',message:'Puede usar ese mismo nombre, pero por seguridad debe elegir una contraseña diferente para distinguir este espacio.'});
    }
    let adminGrants=[];
    if(creatingSubAdmin) adminGrants=normalizeAdminGrants(b.adminGrants,targetRoleId);
    const adminServiceKeys=creatingSubAdmin?normalizeSubAdminServiceKeys(b.adminServiceKeys,b.adminGrants,targetRoleId):[];
    if(creatingSubAdmin) adminGrants=permissionsForSubAdminServiceKeys(adminServiceKeys);
    const user={id:uid(),username:b.username,password:hashPassword(b.password),name:b.name,roleId:targetRoleId,branchId,branchIds:branchId?[branchId]:[],managedByUserId,createdByUserId,created_by_id:createdByUserId,adminGrants,adminServiceKeys,adminTheme:creatingSubAdmin?normalizeSubAdminTheme(b.adminTheme):'master',adminDesignId:creatingSubAdmin?String(b.adminDesignId||LEGACY_ADMIN_THEME_DESIGN[normalizeSubAdminTheme(b.adminTheme)]||'sub-violeta'):db.settings.masterAdminDesignId,deviceLimit:creatingSubAdmin?normalizeSubAdminDeviceLimit(b.deviceLimit,-1):-1,vendorLimit:creatingSubAdmin?normalizeSubAdminCountLimit(b.vendorLimit,-1):-1,branchLimit:creatingSubAdmin?normalizeSubAdminCountLimit(b.branchLimit,-1):-1,workspaceLotteryOverrides:{},workspaceSettings:creatingSubAdmin?normalizeSubAdminWorkspaceSettings(b.workspaceSettings||{}):{},active:b.active!==false,blocked:false,tempPassword:b.tempPassword||'',lastLoginAt:null,lastDeviceCode:'',lastDeviceId:null,modulePermissions:defaultModulePermissions(b.modulePermissions||{}),superPalePairs:normalizeSuperPalePairs(b.superPalePairs||[]),superPaleBlockedPairs:normalizeSuperPalePairs(b.superPaleBlockedPairs||[]),lotteryAccessMode:(String(b.lotteryAccessMode||'').toLowerCase()==='selected'?'selected':'all'),allowedLotteryIds:normalizeAllowedLotteryIds(db,b.allowedLotteryIds||[]),createdAt:now()};
    db.users.push(user);
    if(creatingSubAdmin){
      const privateBranch=createSubAdminWorkspaceBranch(db,user);
      user.branchId=Number(privateBranch.id);
      user.branchIds=[Number(privateBranch.id)];
      branchId=Number(privateBranch.id);
    }
    auditAuth(db,'USER_CREATE',user.username,auth,{target:String(user.id),meta:{creationMode:'manual',roleId:targetRoleId,branchId,independentWorkspace:creatingSubAdmin}});
    writeDb(db);
    return send(res,201,{ok:true,data:safeUser(user),workspace:creatingSubAdmin?{clean:true,branchId}:null});
  }
  const userLotteriesRoute=url.pathname.match(/^\/api\/users\/(\d+)\/lotteries$/);
  if(userLotteriesRoute && req.method==='GET'){
    const auth=requirePerm(req,res,db,'users:read'); if(!auth) return;
    const u=(db.users||[]).find(x=>Number(x.id)===Number(userLotteriesRoute[1]));
    if(!u) return send(res,404,{ok:false,message:'Usuario no encontrado'});
    if(!userInScope(auth,db,u)) return send(res,403,{ok:false,message:'Usuario fuera de su alcance'});
    return send(res,200,{ok:true,data:{userId:u.id,username:u.username,mode:userLotteryAccessMode(u),allowedLotteryIds:userAllowedLotteryIds(db,u)}});
  }
  if(userLotteriesRoute && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'users:update'); if(!auth) return;
    const u=(db.users||[]).find(x=>Number(x.id)===Number(userLotteriesRoute[1]));
    if(!u) return send(res,404,{ok:false,message:'Usuario no encontrado'});
    if(!assertCanManageUser(auth,db,u,res)) return;
    if(Number(u.roleId)!==2) return send(res,400,{ok:false,code:'USER_NOT_VENDOR',message:'La asignación de loterías solo aplica a vendedores'});
    const b=await readBody(req);
    const mode=String(b.mode||b.lotteryAccessMode||'').trim().toLowerCase();
    if(!['all','selected'].includes(mode)) return send(res,400,{ok:false,code:'LOTTERY_ACCESS_MODE_INVALID',message:'Seleccione Todas o Solo seleccionadas'});
    const ids=normalizeAllowedLotteryIds(db,b.allowedLotteryIds||[]);
    if(mode==='selected'&&!ids.length) return send(res,400,{ok:false,code:'LOTTERY_SELECTION_REQUIRED',message:'Seleccione al menos una lotería'});
    u.lotteryAccessMode=mode;
    u.allowedLotteryIds=mode==='selected'?ids:[];
    auditAuth(db,'USER_LOTTERIES_UPDATE',`${u.username}: ${mode==='all'?'todas':ids.join(',')}`,auth,{target:String(u.id),meta:{mode,allowedLotteryIds:u.allowedLotteryIds}});
    writeDb(db);
    notifyPermissionChangeToAssignedDevices(db,u);
    wsEmitSyncRefresh(u.branchId);
    return send(res,200,{ok:true,data:{user:safeUser(u),mode:userLotteryAccessMode(u),allowedLotteryIds:userAllowedLotteryIds(db,u),savedAt:now()}});
  }
  const userPatch=url.pathname.match(/^\/api\/users\/(\d+)$/);
  if(userPatch && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'users:update'); if(!auth) return; const id=Number(userPatch[1]); const u=db.users.find(x=>x.id===id); if(!u) return send(res,404,{ok:false,message:'Usuario no encontrado'}); if(!assertCanManageUser(auth,db,u,res)) return; const b=await readBody(req);
    if(b.roleId!==undefined && !canAssignRole(auth,db,Number(b.roleId))) return send(res,403,{ok:false,code:'ROLE_ESCALATION',message:'No tienes permiso para asignar ese rol'});
    const proposedRoleId=Number(b.roleId!==undefined?b.roleId:u.roleId);
    const proposedUsername=String(b.username!==undefined?b.username:u.username||'').trim();
    if(!proposedUsername)return send(res,400,{ok:false,message:'Usuario requerido'});
    const proposedBranchId=Number(b.branchId!==undefined?b.branchId:u.branchId||1);
    const proposedOwnerUserId=proposedRoleId===2
      ?Number(u.managedByUserId||subAdminOwnerForBranch(db,proposedBranchId)?.id||0)
      :0;
    if(h43UsernameConflictInWorkspace(db,proposedUsername,proposedRoleId,proposedOwnerUserId,u.id)){
      return send(res,409,{ok:false,code:'USERNAME_EXISTS_IN_WORKSPACE',message:'Ese usuario ya existe dentro de este espacio administrativo'});
    }
    if(proposedRoleId===2&&b.password!==undefined&&h43PasswordCollisionForUsername(db,proposedUsername,String(b.password||''),u.id)){
      return send(res,409,{ok:false,code:'USERNAME_PASSWORD_SCOPE_COLLISION',message:'Puede usar ese mismo nombre, pero por seguridad debe elegir una contraseña diferente para distinguir este espacio.'});
    }
    if(isSubAdmin(auth)&&Number(u.id)===Number(auth.user.id)&&(b.roleId!==undefined||b.branchId!==undefined||b.branchIds!==undefined)) return send(res,403,{ok:false,code:'WORKSPACE_IDENTITY_LOCKED',message:'El subadministrador no puede cambiar su rol ni salir de su espacio independiente'});
    if(b.branchId!==undefined && !assertBranchScope(auth,db,Number(b.branchId),res)) return;
    if(b.branchIds!==undefined){
      for(const bid of (b.branchIds||[])) if(!assertBranchScope(auth,db,Number(bid),res)) return;
    }
    if(b.adminServiceKeys!==undefined||b.adminGrants!==undefined){
      if(!isSuperAdmin(auth)||!isSubAdminRole(db,u.roleId)) return send(res,403,{ok:false,message:'Solo el Master puede activar servicios del sub-administrador'});
      u.adminServiceKeys=normalizeSubAdminServiceKeys(b.adminServiceKeys,b.adminGrants,u.roleId);
      u.adminGrants=permissionsForSubAdminServiceKeys(u.adminServiceKeys);
    }
    if(b.adminTheme!==undefined){
      if(!isSuperAdmin(auth)||!isSubAdminRole(db,u.roleId)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede elegir el color del sub-administrador'});
      u.adminTheme=normalizeSubAdminTheme(b.adminTheme);
    }
    if(b.adminDesignId!==undefined){
      if(!isSuperAdmin(auth)||!isSubAdminRole(db,u.roleId)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede asignar diseños al sub-administrador'});
      const design=adminDesignById(db,String(b.adminDesignId||''));
      if(!design||!['subadmin','both'].includes(design.scope)) return send(res,400,{ok:false,code:'ADMIN_DESIGN_INVALID',message:'Diseño no válido para subadministradores'});
      u.adminDesignId=design.id;
    }
    if(b.deviceLimit!==undefined){
      const targetRoleId=Number(b.roleId!==undefined?b.roleId:u.roleId);
      if(!isSuperAdmin(auth)||!isSubAdminRole(db,targetRoleId)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede definir el límite de dispositivos del sub-administrador'});
      u.deviceLimit=normalizeSubAdminDeviceLimit(b.deviceLimit,-1);
    }
    if(b.vendorLimit!==undefined||b.branchLimit!==undefined){
      const targetRoleId=Number(b.roleId!==undefined?b.roleId:u.roleId);
      if(!isSuperAdmin(auth)||!isSubAdminRole(db,targetRoleId)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede definir los límites del subadministrador'});
      if(b.vendorLimit!==undefined) u.vendorLimit=normalizeSubAdminCountLimit(b.vendorLimit,-1);
      if(b.branchLimit!==undefined) u.branchLimit=normalizeSubAdminCountLimit(b.branchLimit,-1);
    }
    if(b.workspaceSettings!==undefined){
      const targetRoleId=Number(b.roleId!==undefined?b.roleId:u.roleId);
      if(!isSuperAdmin(auth)||!isSubAdminRole(db,targetRoleId)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede reemplazar la configuración independiente del sub-administrador'});
      u.workspaceSettings=normalizeSubAdminWorkspaceSettings(b.workspaceSettings||{});
    }
    if(b.lotteryAccessMode!==undefined){
      const mode=String(b.lotteryAccessMode||'').trim().toLowerCase();
      if(!['all','selected'].includes(mode)) return send(res,400,{ok:false,code:'LOTTERY_ACCESS_MODE_INVALID',message:'Modo de loterías inválido'});
      u.lotteryAccessMode=mode;
    }
    if(b.allowedLotteryIds!==undefined) u.allowedLotteryIds=normalizeAllowedLotteryIds(db,b.allowedLotteryIds);
    if(b.password!==undefined){
      if(isProtectedAdminUser(u)) return send(res,403,{ok:false,code:'MASTER_PASSWORD_ROUTE_REQUIRED',message:'La contraseña del Master solo puede cambiarse desde Seguridad Master'});
      const nextPassword=String(b.password||'');
      {const passwordError=userPasswordPolicyError(nextPassword,u.username,Number(b.roleId!==undefined?b.roleId:u.roleId));if(passwordError)return send(res,400,{ok:false,code:'WEAK_PASSWORD',message:passwordError});}
      u.password=hashPassword(nextPassword);
      u.passwordChangedAt=now();
      db.sessions=(db.sessions||[]).filter(s=>Number(s.userId)!==Number(u.id));
      delete b.password;
    }
    if(userLotteryAccessMode(u)==='all') u.allowedLotteryIds=[];
    if(userLotteryAccessMode(u)==='selected' && !userAllowedLotteryIds(db,u).length) return send(res,400,{ok:false,code:'LOTTERY_SELECTION_REQUIRED',message:'Seleccione al menos una lotería para el vendedor'});
    ['name','username','roleId','branchId','branchIds','active','blocked','tempPassword','modulePermissions','superPalePairs','superPaleBlockedPairs','lastDeviceCode','lastDeviceId'].forEach(k=>{
      if(b[k]===undefined) return;
      u[k]=(k==='roleId'||k==='branchId'||k==='lastDeviceId')?Number(b[k]):(k==='modulePermissions'?normalizeModulePermissions(b[k]):((k==='superPalePairs'||k==='superPaleBlockedPairs')?normalizeSuperPalePairs(b[k]):b[k]));
    });
    if(b.blocked===true||b.active===false) revokeSessions(db,{userId:u.id});
    audit(db,'USER_UPDATE',u.username,auth.user.username); writeDb(db);
    if(b.blocked===true || b.active===false) wsEmitForceLogout({ userId:u.id, code:b.blocked?'USER_BLOCKED':'USER_INACTIVE', message:b.blocked?'Usuario bloqueado por el administrador.':'Usuario inactivo.' });
    else if(b.modulePermissions!==undefined || b.superPalePairs!==undefined || b.superPaleBlockedPairs!==undefined || b.allowedLotteryIds!==undefined || b.lotteryAccessMode!==undefined){ notifyPermissionChangeToAssignedDevices(db,u); wsEmitSyncRefresh(u.branchId); }
    else wsEmitSyncRefresh(u.branchId);
    return send(res,200,{ok:true,data:safeUser(u)});
  }
  if(userPatch && req.method==='DELETE'){
    const auth=requirePerm(req,res,db,'users:update'); if(!auth) return; const id=Number(userPatch[1]);
    if(id===1) return send(res,400,{ok:false,message:'No puedes eliminar el administrador principal'});
    const u=db.users.find(x=>x.id===id); if(!u) return send(res,404,{ok:false,message:'Usuario no encontrado'}); if(!assertCanManageUser(auth,db,u,res)) return;
    revokeSessions(db,{userId:u.id});
    db.users=db.users.filter(x=>x.id!==id);
    audit(db,'USER_DELETE',u.username,auth.user.username); writeDb(db); wsEmitForceLogout({userId:u.id,code:'USER_DELETED',message:'Usuario eliminado por el administrador.'}); return send(res,200,{ok:true});
  }
  if(url.pathname==='/api/branches' && req.method==='GET'){ const auth=requirePerm(req,res,db,'branches:read'); if(!auth) return; return send(res,200,{ok:true,data:filterByBranchScope(auth,db.branches||[],'id')}); }
  if(url.pathname==='/api/branches' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'branches:create'); if(!auth) return; if(!enforceSubAdminCountLimit(db,auth,res,'branches')) return; const b=await readBody(req); if(!b.name) return send(res,400,{ok:false,message:'Nombre de banca requerido'});
    const item={id:uid(),name:b.name,code:b.code||('B'+uid()),active:b.active!==false,address:b.address||'',phone:b.phone||'',commissionPercent:Number(b.commissionPercent||0),canPayOtherBranches:!!b.canPayOtherBranches,managedByUserId:isSubAdmin(auth)?auth.user.id:null,createdAt:now()};
    db.branches.push(item);
    if(isSubAdmin(auth)){
      auth.user.branchIds=[...(auth.user.branchIds||[auth.user.branchId]).map(Number),Number(item.id)];
      auth.user.branchId=auth.user.branchIds[0]||Number(item.id);
      const dbUser=db.users.find(x=>Number(x.id)===Number(auth.user.id));
      if(dbUser){ dbUser.branchIds=auth.user.branchIds; dbUser.branchId=auth.user.branchId; }
    }
    audit(db,'BRANCH_CREATE',item.name,auth.user.username); writeDb(db); return send(res,201,{ok:true,data:item});
  }
  const branchPatch=url.pathname.match(/^\/api\/branches\/(\d+)$/);
  if(branchPatch && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'branches:update'); if(!auth) return; const item=db.branches.find(x=>x.id===Number(branchPatch[1])); if(!item) return send(res,404,{ok:false,message:'Banca no encontrada'}); if(!assertBranchScope(auth,db,item.id,res)) return; const b=await readBody(req);
    if(!isSuperAdmin(auth) && (b.licenseActive!==undefined || b.licenseExpiresAt!==undefined || b.licenseKey!==undefined)){
      return send(res,403,{ok:false,code:'LICENSE_PROTECTED',message:'Solo el administrador principal puede cambiar la licencia de la banca'});
    }
    ['name','code','active','address','phone','commissionPercent','canPayOtherBranches','licenseActive','licenseExpiresAt','licenseKey'].forEach(k=>{if(b[k]!==undefined)item[k]=k==='commissionPercent'?Number(b[k]):b[k]}); const branchLicense=branchLicenseOk(item); const branchBlocked=item.active===false||!branchLicense.ok; if(branchBlocked){const affectedUsers=new Set((db.users||[]).filter(u=>Number(u.branchId)===Number(item.id)||(u.branchIds||[]).map(Number).includes(Number(item.id))).map(u=>Number(u.id)));db.sessions=(db.sessions||[]).filter(session=>!affectedUsers.has(Number(session.userId)));} audit(db,'BRANCH_UPDATE',item.name,auth.user.username); writeDb(db); if(item.active===false) wsBroadcast('force_logout',{forceLogout:true,code:'BRANCH_INACTIVE',message:'Banca desactivada por el administrador.'},c=>Number(c.branchId)===Number(item.id)); else if(!branchLicense.ok) wsBroadcast('force_logout',{forceLogout:true,code:branchLicense.code,message:branchLicense.message},c=>Number(c.branchId)===Number(item.id)); else wsEmitSyncRefresh(item.id); return send(res,200,{ok:true,data:item});
  }
  if(branchPatch && req.method==='DELETE'){
    const auth=requirePerm(req,res,db,'branches:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el administrador principal puede eliminar una banca completa'});
    const id=Number(branchPatch[1]);
    if(id===1) return send(res,400,{ok:false,code:'PRIMARY_BRANCH_PROTECTED',message:'La Banca Principal no puede eliminarse. Puede desactivarla o suspender su licencia.'});
    const item=(db.branches||[]).find(x=>Number(x.id)===id); if(!item) return send(res,404,{ok:false,message:'Banca no encontrada'});
    const b=await readBody(req);
    if(!verifyPassword(String(b.password||''),auth.user.password)) return send(res,401,{ok:false,code:'BAD_ADMIN_PASSWORD',message:'Contraseña del administrador incorrecta'});
    if(String(b.confirmName||'').trim()!==String(item.name||'').trim()) return send(res,400,{ok:false,code:'CONFIRM_NAME_REQUIRED',message:'Escriba exactamente el nombre de la banca para confirmar'});
    const fallback=(db.branches||[]).find(x=>Number(x.id)!==id&&x.active!==false)||(db.branches||[]).find(x=>Number(x.id)!==id);
    const affectedUsers=(db.users||[]).filter(u=>Number(u.branchId)===id||(u.branchIds||[]).map(Number).includes(id));
    const affectedUserIds=new Set(affectedUsers.map(u=>Number(u.id)));
    for(const u of affectedUsers){
      u.branchIds=(u.branchIds||[u.branchId]).map(Number).filter(x=>x!==id);
      if(Number(u.branchId)===id) u.branchId=u.branchIds[0]||Number(fallback?.id||1);
      if(!u.branchIds.length) u.branchIds=[Number(u.branchId||fallback?.id||1)];
      u.updatedAt=now();
    }
    const removedDevices=(db.devices||[]).filter(d=>Number(d.branchId)===id).length;
    db.devices=(db.devices||[]).filter(d=>Number(d.branchId)!==id);
    db.sessions=(db.sessions||[]).filter(s=>!affectedUserIds.has(Number(s.userId)));
    db.specialLimits=(db.specialLimits||[]).filter(r=>String(r.branchId)!==String(id));
    db.cashSessions=(db.cashSessions||[]).filter(x=>Number(x.branchId)!==id);
    db.branches=(db.branches||[]).filter(x=>Number(x.id)!==id);
    audit(db,'BRANCH_DELETE_COMPLETE',`${item.name} · licencia/estado eliminados · usuarios reasignados ${affectedUsers.length} · dispositivos eliminados ${removedDevices}`,auth.user.username,{branchId:id});
    writeDb(db); wsBroadcast('force_logout',{forceLogout:true,code:'BRANCH_DELETED',message:'La banca fue eliminada por el administrador.'},c=>Number(c.branchId)===id); wsEmitSyncRefresh();
    return send(res,200,{ok:true,message:'Banca eliminada completamente junto con su estado y licencia',data:{id,name:item.name,affectedUsers:affectedUsers.length,removedDevices,fallbackBranchId:fallback?.id||1}});
  }
  if(url.pathname==='/api/devices' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'devices:read');if(!auth)return;
    const list=filterByBranchScope(auth,db.devices||[]).filter(d=>isSuperAdmin(auth)||!isSubAdmin(auth)||h43ActivationInScope(auth,db,d)||Number(d.managedByUserId||0)===Number(auth.user.id));
    return send(res,200,{ok:true,data:list.map(d=>h43ActivationPublic(db,d))});
  }
  if(url.pathname==='/api/device-activation-requests' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'devices:read');if(!auth)return;
    if(!isSuperAdmin(auth)&&!isSubAdmin(auth))return send(res,403,{ok:false,code:'ADMIN_REQUIRED',message:'Solo administradores pueden consultar solicitudes de activación.'});
    const masterForced=isSuperAdmin(auth)&&['all','forced','global'].includes(String(url.searchParams.get('scope')||'').toLowerCase());
    const rows=(db.devices||[]).filter(d=>{
      if(h43ActivationStatus(d)!=='PENDING_ACTIVATION')return false;
      if(isSubAdmin(auth))return h43ActivationOwnerId(db,d)===Number(auth.user.id);
      if(masterForced)return true;
      return !h43ActivationOwnerId(db,d);
    }).sort((x,y)=>String(y.activationRequestedAt||y.createdAt||'').localeCompare(String(x.activationRequestedAt||x.createdAt||''))).map(d=>h43ActivationPublic(db,d));
    return send(res,200,{ok:true,data:rows,global:isSuperAdmin(auth),forcedGlobal:masterForced,ownerUserId:isSubAdmin(auth)?auth.user.id:null,policy:{subadminOwnsApproval:true,masterDefaultInbox:'MASTER_ONLY',masterForcedScope:'?scope=all'}});
  }
  const h43ActivationRoute=url.pathname.match(/^\/api\/device-activation-requests\/(\d+)\/(approve|reject)$/);
  if(h43ActivationRoute&&req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:update');if(!auth)return;
    if(!isSuperAdmin(auth)&&!isSubAdmin(auth))return send(res,403,{ok:false,code:'ADMIN_REQUIRED',message:'Solo administradores pueden decidir activaciones.'});
    const d=(db.devices||[]).find(x=>Number(x.id)===Number(h43ActivationRoute[1]));if(!d)return send(res,404,{ok:false,message:'Solicitud no encontrada'});
    const body=await readBody(req);
    if(!h43CanDecideActivation(auth,db,d,body,res))return;
    if(h43ActivationRoute[2]==='reject'){
      const reason=String(body.reason||'Solicitud rechazada por el administrador').trim().slice(0,240);
      revokeSessions(db,{deviceCode:d.code});d.authorized=false;d.userId=null;d.activationStatus='REJECTED';d.authorizationRejectedAt=now();d.activationReviewedAt=d.authorizationRejectedAt;d.activationReviewedBy=auth.user.username;d.activationRejectedReason=reason;
      auditAuth(db,'DEVICE_ACTIVATION_REJECT',`${d.code} · ${reason}`,auth,{deviceCode:d.code,deviceId:d.id,userId:d.requestedUserId||null,managedByUserId:d.activationOwnerUserId||null});writeDb(db);
      wsNotifyDevice(d.code,'device:update',{code:d.code,authorized:false,activationStatus:'REJECTED',message:reason,serverTime:now()});
      return send(res,200,{ok:true,data:h43ActivationPublic(db,d)});
    }
    const userId=Number(body.userId||d.requestedUserId||0),vendor=(db.users||[]).find(u=>Number(u.id)===userId);
    if(!vendor||Number(vendor.roleId)!==2)return send(res,400,{ok:false,code:'VENDOR_NOT_FOUND',message:'La solicitud no tiene un vendedor válido.'});
    if(!userInScope(auth,db,vendor))return send(res,403,{ok:false,code:'VENDOR_OUT_OF_SCOPE',message:'Ese vendedor no pertenece a su espacio.'});
    if(isSubAdmin(auth)&&d.requestedUserId&&Number(d.requestedUserId)!==Number(vendor.id))return send(res,403,{ok:false,code:'REQUESTED_USER_LOCKED',message:'Solo puede aprobarse para el usuario que generó la solicitud.'});
    if(!enforceSubAdminOneDevicePerUser(db,auth,res,vendor.id,{excludeDeviceIds:[d.id]}))return;
    const branchId=Number(vendor.branchId||(vendor.branchIds||[])[0]||d.branchId||1);if(!assertBranchScope(auth,db,branchId,res))return;
    const owner=h43ActivationOwner(db,vendor);d.userId=vendor.id;d.requestedUserId=vendor.id;d.branchId=branchId;d.activationOwnerUserId=owner?owner.id:null;d.managedByUserId=owner?owner.id:(d.managedByUserId??null);
    d.authorized=true;d.blocked=false;d.linked=true;d.activatedAt=null;d.activationStatus='ACTIVE';d.activationReviewedAt=now();d.activationReviewedBy=auth.user.username;d.activationRejectedReason='';ensureDeviceEnrollmentCode(d);
    if(!enforceSubAdminDeviceLimit(db,auth,res,d,{excludeDeviceIds:[d.id]}))return;
    auditAuth(db,'DEVICE_ACTIVATION_APPROVE',`${d.code} -> ${vendor.username}`,auth,{deviceCode:d.code,deviceId:d.id,userId:vendor.id,managedByUserId:d.activationOwnerUserId||null});writeDb(db);
    wsNotifyDevice(d.code,'device:update',{code:d.code,authorized:true,userId:vendor.id,activationStatus:'ACTIVE',readyForLogin:true,enrollmentCode:d.enrollmentCode,serverTime:now()});
    return send(res,200,{ok:true,data:h43ActivationPublic(db,d),vendor:safeUser(vendor)});
  }
  if(url.pathname==='/api/devices/manage-state' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'devices:read'); if(!auth) return;
    const stored=filterByBranchScope(auth,db.devices||[]);
    const liveMap=new Map(devicesLiveStatus(db).map(x=>[String(x.id),x]));
    const sessionNow=Date.now();
    const devices=stored.map(x=>{
      const code=String(x.code||'').toLowerCase();
      const matches=(db.sessions||[]).filter(s=>String(s.deviceCode||'').toLowerCase()===code);
      const active=matches.filter(s=>sessionIsAlive(s,sessionNow));
      const latest=matches.slice().sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0))[0]||null;
      return {
        ...x,
        ...(liveMap.get(String(x.id))||{}),
        sessionCount:matches.length,
        activeSessionCount:active.length,
        lastSessionAt:latest?.createdAt||null,
        lastSessionExpiresAt:latest?.expiresAt||null,
        lastSessionClientType:latest?.clientType||'',
        lastSessionIp:latest?.ip||''
      };
    });
    const vendors=(db.users||[])
      .filter(u=>Number(u.roleId)===2&&u.active!==false&&!u.blocked&&userInScope(auth,db,u))
      .map(safeUser);
    const deviceLimit=subAdminDeviceLimitState(db,auth);
    return send(res,200,{ok:true,data:{devices,vendors},multiDevicePolicy:{enabled:true,identity:'CRYPTOGRAPHIC_INSTALLATION',sameVendorAllowed:!isSubAdmin(auth),oneDeviceOneUser:isSubAdmin(auth),repeatedAndroidIdAllowed:true,deviceLimit,userDeviceQuota:isSubAdmin(auth)?subAdminVendorDeviceQuotaState(db,auth):null},ws:wsStatsForAuth(db,auth),pendingLiveMs:DEVICE_PENDING_LIVE_MS,serverTime:now(),source:'SERVER_AUTHORITATIVE'});
  }
  if(url.pathname==='/api/devices' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:create'); if(!auth) return; const b=await readBody(req);
    if(db.devices.some(d=>String(d.code).toLowerCase()===String(b.code||'').toLowerCase())) return send(res,409,{ok:false,message:'Ese código de dispositivo ya existe'});
    const hasHw=!!normalizeHardwareId(b.androidId);
    const item={id:uid(),name:b.name||'Dispositivo',code:b.code||generateDeviceCode(db,b.type,b.model),branchId:Number(b.branchId||1),userId:b.userId?Number(b.userId):null,managedByUserId:isSubAdmin(auth)?Number(auth.user.id):null,type:b.type||'ANDROID',model:b.model||'',androidVersion:b.androidVersion||'',androidId:b.androidId||'',imei:b.imei||'',ip:b.ip||'',apkVersion:b.apkVersion||'',authorized:b.authorized!==false,blocked:!!b.blocked,linked:hasHw?b.linked!==false:false,activatedAt:hasHw?now():null,lastSeenAt:null,modulePermissions:b.modulePermissions?normalizeModulePermissions(b.modulePermissions):null,createdAt:now()};
    if(!assertBranchScope(auth,db,item.branchId,res)) return;
    if(item.userId){
      const vendor=(db.users||[]).find(u=>Number(u.id)===Number(item.userId));
      if(!vendor||Number(vendor.roleId)!==2) return send(res,400,{ok:false,code:'VENDOR_ROLE_INVALID',message:'Solo puede asignar un usuario vendedor válido'});
      if(!userInScope(auth,db,vendor)) return send(res,403,{ok:false,code:'VENDOR_OUT_OF_SCOPE',message:'Vendedor fuera de su alcance'});
      if(!enforceSubAdminOneDevicePerUser(db,auth,res,item.userId)) return;
    }
    if(!enforceSubAdminDeviceLimit(db,auth,res,item)) return;
    if(hasHw) ensureDeviceEnrollmentCode(item);
    db.devices.push(item); audit(db,'DEVICE_CREATE',`${item.code}${item.enrollmentCode?' ID:'+item.enrollmentCode:''}`,auth.user.username); writeDb(db); return send(res,201,{ok:true,data:item});
  }
  const devicePatch=url.pathname.match(/^\/api\/devices\/(\d+)$/);
  if(devicePatch && req.method==='GET'){
    const auth=requirePerm(req,res,db,'devices:read'); if(!auth) return;
    const item=(db.devices||[]).find(x=>Number(x.id)===Number(devicePatch[1]));
    if(!item) return send(res,404,{ok:false,code:'DEVICE_NOT_FOUND',message:'Dispositivo no encontrado'});
    if(!assertBranchScope(auth,db,item.branchId,res)) return;
    const live=(devicesLiveStatus(db)||[]).find(x=>Number(x.id)===Number(item.id));
    return send(res,200,{ok:true,data:{...item,...(live||{})},serverTime:now(),source:'SERVER_AUTHORITATIVE'});
  }
  if(devicePatch && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return; const item=db.devices.find(x=>x.id===Number(devicePatch[1])); if(!item) return send(res,404,{ok:false,message:'Dispositivo no encontrado'}); if(!assertBranchScope(auth,db,item.branchId,res)) return; const b=await readBody(req);
    if(b.branchId!==undefined && !assertBranchScope(auth,db,Number(b.branchId),res)) return;
    if(b.userId!==undefined&&b.userId){
      const vendor=db.users.find(u=>Number(u.id)===Number(b.userId));
      if(!vendor) return send(res,400,{ok:false,message:'Vendedor no encontrado. Cree el usuario en USUARIOS.'});
      if(Number(vendor.roleId)!==2) return send(res,400,{ok:false,message:'Solo puede asignar usuarios con rol vendedor.'});
      if(vendor.active===false||vendor.blocked) return send(res,400,{ok:false,message:'Ese vendedor está inactivo o bloqueado.'});
      if(!enforceSubAdminOneDevicePerUser(db,auth,res,vendor.id,{excludeDeviceIds:[item.id]})) return;
    }
    const previousDevice={code:String(item.code||''),userId:Number(item.userId||0),branchId:Number(item.branchId||0),authorized:item.authorized,blocked:item.blocked,linked:item.linked};
    const preview={...item};
    ['name','code','branchId','userId','type','model','androidVersion','androidId','imei','ip','apkVersion','authorized','blocked','linked','activatedAt','modulePermissions'].forEach(k=>{if(b[k]!==undefined)preview[k]=['branchId','userId'].includes(k)?(b[k]?Number(b[k]):null):(k==='modulePermissions'?(b[k]?normalizeModulePermissions(b[k]):null):b[k])});
    if(!enforceSubAdminDeviceLimit(db,auth,res,preview,{excludeDeviceIds:[item.id]})) return;
    Object.assign(item,preview);
    const deviceIdentityChanged=String(item.code||'')!==previousDevice.code||Number(item.userId||0)!==previousDevice.userId||Number(item.branchId||0)!==previousDevice.branchId;
    const deviceAccessRemoved=item.blocked===true||item.authorized===false||item.linked===false;
    if(deviceIdentityChanged||deviceAccessRemoved) revokeSessions(db,{deviceCode:previousDevice.code});
    audit(db,'DEVICE_UPDATE',item.code,auth.user.username); writeDb(db);
    wsNotifyAdmins('device:update',{id:item.id,code:item.code,branchId:item.branchId,userId:item.userId,authorized:item.authorized,blocked:item.blocked,linked:item.linked,lastSeenAt:item.lastSeenAt});
    if(deviceAccessRemoved||deviceIdentityChanged) wsEmitForceLogout({deviceCode:previousDevice.code,code:item.blocked?'DEVICE_BLOCKED':(item.linked===false?'DEVICE_UNLINKED':(item.authorized===false?'DEVICE_NOT_AUTHORIZED':'DEVICE_REASSIGNED')),message:item.blocked?'Dispositivo bloqueado por el administrador.':(item.linked===false?'Dispositivo desvinculado por el administrador.':(item.authorized===false?'Dispositivo no autorizado.':'La asignación del dispositivo cambió. Inicie sesión nuevamente.'))});
    else {
      ensureDeviceEnrollmentCode(item);
      wsNotifyDevice(item.code, 'device:update', { code:item.code, authorized:item.authorized, blocked:item.blocked, linked:item.linked, userId:item.userId, readyForLogin:item.authorized===true&&!!item.userId&&!item.activatedAt, enrollmentCode:item.enrollmentCode, permissionsUpdated:b.modulePermissions!==undefined, devicePermissions:item.modulePermissions||null });
      if(b.modulePermissions!==undefined){
        const devUser=(db.users||[]).find(u=>Number(u.id)===Number(item.userId));
        if(devUser) wsNotifyDevice(item.code, 'permissions:update', { userId:devUser.id, deviceCode:item.code, modulePermissions:effectiveDeviceModulePermissions(db,{user:devUser,role:roleById(db,devUser.roleId),session:null},item), devicePermissions:item.modulePermissions||null, forceApply:true, serverTime:now() });
      }
      wsEmitSyncRefresh(item.branchId);
    }
    return send(res,200,{ok:true,data:item});
  }
  const deviceAssignRoute=url.pathname.match(/^\/api\/devices\/(\d+)\/assign$/);
  if(deviceAssignRoute && req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return;
    const item=(db.devices||[]).find(x=>Number(x.id)===Number(deviceAssignRoute[1]));
    if(!item) return send(res,404,{ok:false,message:'Dispositivo no encontrado'});
    if(!assertBranchScope(auth,db,item.branchId,res)) return;
    if(h43ActivationStatus(item)==='PENDING_ACTIVATION'&&!h43AssertActivationScope(auth,db,item,res))return;
    const b=await readBody(req);
    const userId=Number(b.userId||0);
    const vendor=(db.users||[]).find(u=>Number(u.id)===userId);
    if(!vendor) return send(res,400,{ok:false,code:'VENDOR_NOT_FOUND',message:'Vendedor no encontrado'});
    if(Number(vendor.roleId)!==2) return send(res,400,{ok:false,code:'VENDOR_ROLE_INVALID',message:'Solo puede asignar vendedores'});
    if(vendor.active===false||vendor.blocked) return send(res,400,{ok:false,code:'VENDOR_INACTIVE_OR_BLOCKED',message:'Ese vendedor está inactivo o bloqueado'});
    if(!userInScope(auth,db,vendor)) return send(res,403,{ok:false,code:'VENDOR_OUT_OF_SCOPE',message:'Vendedor fuera de su alcance'});
    if(isSubAdmin(auth)&&item.requestedUserId&&Number(item.requestedUserId)!==Number(vendor.id))return send(res,403,{ok:false,code:'REQUESTED_USER_LOCKED',message:'Esta solicitud pertenece a otro usuario.'});
    if(!enforceSubAdminOneDevicePerUser(db,auth,res,vendor.id,{excludeDeviceIds:[item.id]})) return;
    const vendorBranch=Number(vendor.branchId||(vendor.branchIds||[])[0]||item.branchId||1);
    if(!assertBranchScope(auth,db,vendorBranch,res)) return;
    const previousUserId=Number(item.userId||0);
    const previousActivatedAt=item.activatedAt||null;
    const vendorChanged=previousUserId!==Number(vendor.id);
    const branchChanged=Number(item.branchId||0)!==Number(vendorBranch);
    const assignmentPreview={...item,userId:vendor.id,branchId:vendorBranch,authorized:true,blocked:false,linked:true};
    if(!enforceSubAdminDeviceLimit(db,auth,res,assignmentPreview,{excludeDeviceIds:[item.id]})) return;
    item.userId=vendor.id;item.requestedUserId=vendor.id;const h43Owner=h43ActivationOwner(db,vendor);item.activationOwnerUserId=h43Owner?h43Owner.id:null;item.managedByUserId=h43Owner?h43Owner.id:(item.managedByUserId??null);
    item.branchId=vendorBranch;
    item.authorized=true;
    item.blocked=false;
    item.linked=true;
    // Reasignar el MISMO vendedor no debe sacar de servicio un equipo ya activo.
    // Solo un cambio real de vendedor exige nuevo login en el APK.
    item.activatedAt=vendorChanged?null:previousActivatedAt;item.activationStatus='ACTIVE';item.activationReviewedAt=now();item.activationReviewedBy=auth.user.username;item.activationRejectedReason='';
    ensureDeviceEnrollmentCode(item);
    if(vendorChanged||branchChanged){
      revokeSessions(db,{deviceCode:item.code});
      wsEmitForceLogout({deviceCode:item.code,code:'DEVICE_REASSIGNED',message:'El administrador reasignó este dispositivo. Inicie sesión con el nuevo vendedor.'});
    }
    auditAuth(db,'DEVICE_ASSIGN_VENDOR',`${item.code} -> ${vendor.username}${vendorChanged?' (cambio)':' (confirmado)'}`,auth,{deviceCode:item.code,deviceId:item.id,branchId:item.branchId,target:String(vendor.id)});
    writeDb(db);
    wsNotifyDevice(item.code,'device:update',{code:item.code,authorized:true,blocked:false,linked:true,userId:item.userId,readyForLogin:!item.activatedAt,enrollmentCode:item.enrollmentCode,serverTime:now()});
    wsNotifyAdmins('device:update',{id:item.id,code:item.code,branchId:item.branchId,userId:item.userId,authorized:true,blocked:false,linked:true,activatedAt:item.activatedAt});
    wsEmitSyncRefresh(item.branchId);
    const assignedDeviceCount=(db.devices||[]).filter(d=>Number(d.userId)===Number(vendor.id)&&d.authorized===true&&d.linked!==false&&!d.blocked).length;
    return send(res,200,{ok:true,code:'DEVICE_ASSIGN_PERSISTED',data:item,vendor:safeUser(vendor),vendorChanged,branchChanged,persisted:true,persistedAt:now(),multiDevice:!isSubAdmin(auth),oneDeviceOneUser:isSubAdmin(auth),assignedDeviceCount,userDeviceQuota:isSubAdmin(auth)?subAdminVendorDeviceQuotaState(db,auth):null});
  }
  const deviceRepairApkRoute=url.pathname.match(/^\/api\/devices\/(\d+)\/repair-apk-access$/);
  if(deviceRepairApkRoute && req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:read'); if(!auth) return;
    const master=isSuperAdmin(auth);
    if(!master){
      if(!isSubAdmin(auth)||!subAdminHasService(auth,'devices_repair')||!hasPerm(auth,'devices:repair')) return send(res,403,{ok:false,code:'DEVICE_REPAIR_NOT_ALLOWED',message:'El Administrador Master no le ha permitido reparar dispositivos.'});
    }
    const item=(db.devices||[]).find(x=>Number(x.id)===Number(deviceRepairApkRoute[1]));
    if(!item) return send(res,404,{ok:false,message:'Dispositivo no encontrado'});
    if(!assertBranchScope(auth,db,item.branchId,res)) return;
    if(!master){
      const owner=subAdminOwnerById(db,item.managedByUserId)||subAdminOwnerForDevice(db,item);
      if(!owner||Number(owner.id)!==Number(auth.user.id)) return send(res,403,{ok:false,code:'DEVICE_OUT_OF_SUBADMIN_SCOPE',message:'Solo puede reparar dispositivos registrados dentro de su propio espacio.'});
    }
    const body=await readBody(req);
    const suppliedPassword=String(body.accountPassword||body.masterPassword||'');
    if(!verifyPassword(suppliedPassword,auth.user.password)) return send(res,401,{ok:false,code:master?'BAD_MASTER_PASSWORD':'BAD_SUBADMIN_PASSWORD',message:master?'Contraseña Master incorrecta':'Contraseña del subadministrador incorrecta'});
    const reason=String(body.reason||'').trim();
    if(reason.length<8) return send(res,400,{ok:false,code:'REPAIR_REASON_REQUIRED',message:'Escriba un motivo de al menos 8 caracteres'});
    const removed=revokeSessions(db,{deviceCode:item.code});
    ensureDeviceEnrollmentCode(item);
    const repairRequestedAt=now();
    item.deviceRepairClaimId=crypto.randomBytes(16).toString('hex');
    item.deviceRepairClaimRequestedAt=repairRequestedAt;
    item.deviceRepairClaimExpiresAt=new Date(Date.now()+DEVICE_REPAIR_REBIND_WINDOW_MS).toISOString();
    item.deviceRepairExpectedIp=normalizeDeviceRepairIp(item.ip||'');
    item.deviceRepairExpectedModel=String(item.model||'').trim().toUpperCase();
    item.deviceRepairExpectedAndroidVersion=String(item.androidVersion||'').trim().toUpperCase();
    item.deviceRepairExpectedImei=normalizeHardwareId(item.imei||'');
    item.deviceRepairPreviousHardwareId=normalizeHardwareId(item.androidId||item.imei||'');
    item.deviceRepairPreviousPublicKeyHash=item.devicePublicKey?crypto.createHash('sha256').update(String(item.devicePublicKey)).digest('hex'):'';
    item.devicePublicKey='';
    item.deviceProofBoundAt=null;
    item.deviceProofVersion='';
    item.installationId='';
    item.deviceProofRebindRequired=true;
    item.deviceProofCompatibilityMode=master?'MASTER_REPAIR_PENDING_REBIND':'SUBADMIN_REPAIR_PENDING_REBIND';
    item.deviceProofCompatibilityReason=master?'MASTER_REPAIR':'SUBADMIN_AUTHORIZED_REPAIR';
    item.deviceProofCompatibilityPurpose='ENROLL';
    item.deviceProofCompatibilityAt=now();
    item.deviceProofCompatibilityAuditDay=now().slice(0,10);
    item.blocked=false;
    item.linked=true;
    item.authorized=true;
    item.activatedAt=null;
    const auditAction=master?'DEVICE_APK_ACCESS_REPAIR':'SUBADMIN_DEVICE_APK_ACCESS_REPAIR';
    auditAuth(db,auditAction,`${item.code} · sesiones ${removed} · ${reason}`,auth,{deviceCode:item.code,deviceId:item.id,branchId:item.branchId,userId:item.userId||null,meta:{reason,repairRequestedByRole:master?'master':'subadmin'}});
    writeDb(db);
    wsEmitForceLogout({deviceCode:item.code,code:'DEVICE_IDENTITY_RESET',message:'La identidad de esta instalación fue reiniciada por el administrador. Abra nuevamente la APK.'});
    wsNotifyAdmins('device:update',{id:item.id,code:item.code,enrollmentCode:ensureDeviceEnrollmentCode(item),repairApkAccess:true,rebindExpiresAt:item.deviceRepairClaimExpiresAt,repairedBy:auth.user.username,repairedByRole:master?'master':'subadmin',serverTime:now()});
    wsEmitSyncRefresh(item.branchId,db,{source:'repair-apk-access',deviceCode:item.code});
    return send(res,200,{ok:true,message:'Reparación preparada. Abra la APK dentro de 15 minutos. Se conservarán exactamente el mismo código de equipo y el mismo código de activación.',removedSessions:removed,rebindExpiresAt:item.deviceRepairClaimExpiresAt,code:item.code,enrollmentCode:ensureDeviceEnrollmentCode(item),data:item});
  }
  const deviceRevokeSessionsRoute=url.pathname.match(/^\/api\/devices\/(\d+)\/revoke-sessions$/);
  if(deviceRevokeSessionsRoute && req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return;
    const item=(db.devices||[]).find(x=>Number(x.id)===Number(deviceRevokeSessionsRoute[1]));
    if(!item) return send(res,404,{ok:false,message:'Dispositivo no encontrado'});
    if(!assertBranchScope(auth,db,item.branchId,res)) return;
    const removed=revokeSessions(db,{deviceCode:item.code});
    wsEmitForceLogout({deviceCode:item.code,code:'DEVICE_SESSIONS_REVOKED',message:'Las sesiones de este dispositivo fueron cerradas por el administrador.'});
    auditAuth(db,'DEVICE_SESSIONS_REVOKE',`${item.code} · ${removed} sesiones`,auth,{deviceCode:item.code,deviceId:item.id,branchId:item.branchId,userId:item.userId||null});
    writeDb(db);
    wsNotifyAdmins('device:update',{id:item.id,code:item.code,sessionsRevoked:removed,serverTime:now()});
    return send(res,200,{ok:true,removed,data:{deviceId:item.id,deviceCode:item.code}});
  }
  const devicePermPatch=url.pathname.match(/^\/api\/devices\/(\d+)\/permissions$/);
  if(devicePermPatch && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return;
    const item=db.devices.find(x=>x.id===Number(devicePermPatch[1])); if(!item) return send(res,404,{ok:false,message:'Dispositivo no encontrado'});
    const b=await readBody(req);
    item.modulePermissions=b.modulePermissions?normalizeModulePermissions(b.modulePermissions):null;
    audit(db,'DEVICE_PERMISSIONS',item.code,auth.user.username); writeDb(db);
    const devUser=(db.users||[]).find(u=>Number(u.id)===Number(item.userId));
    if(devUser){
      const eff=effectiveDeviceModulePermissions(db,{user:devUser,role:roleById(db,devUser.roleId),session:null},item);
      wsNotifyDevice(item.code,'permissions:update',{userId:devUser.id,deviceCode:item.code,modulePermissions:eff,devicePermissions:item.modulePermissions||null,forceApply:true,serverTime:now()});
      wsNotifyUser(devUser.id,'permissions:update',{userId:devUser.id,modulePermissions:eff,devicePermissions:item.modulePermissions||null,forceApply:true,serverTime:now()});
    }
    wsNotifyDevice(item.code,'device:update',{code:item.code,permissionsUpdated:true,serverTime:now()});
    wsEmitSyncRefresh(item.branchId);
    return send(res,200,{ok:true,data:item});
  }
  const deviceReplace=url.pathname.match(/^\/api\/devices\/(\d+)\/replace$/);
  if(deviceReplace && req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return;
    const oldDevice=db.devices.find(x=>x.id===Number(deviceReplace[1])); if(!oldDevice) return send(res,404,{ok:false,message:'Dispositivo anterior no encontrado'});
    if(!assertBranchScope(auth,db,oldDevice.branchId,res)) return;
    const b=await readBody(req);
    let newDevice=null;
    let createdNewDevice=false;
    if(b.newDeviceId) newDevice=db.devices.find(x=>x.id===Number(b.newDeviceId));
    else if(b.code || b.androidId || b.hardwareId){
      const hw=normalizeHardwareId(b.hardwareId||b.androidId);
      if(hw) newDevice=findDeviceByHardware(db,hw);
      if(!newDevice && b.code) newDevice=db.devices.find(d=>String(d.code).toLowerCase()===String(b.code).toLowerCase());
      if(!newDevice){
        const code=b.code||generateDeviceCode(db, b.type||oldDevice.type, b.model||oldDevice.model);
        if(db.devices.some(d=>String(d.code).toLowerCase()===String(code).toLowerCase())) return send(res,409,{ok:false,message:'Código de dispositivo ya existe'});
        newDevice={id:uid(),name:b.name||oldDevice.name,code,branchId:oldDevice.branchId,userId:oldDevice.userId,type:b.type||oldDevice.type,model:b.model||'',androidVersion:b.androidVersion||'',androidId:hw,imei:b.imei||'',ip:'',apkVersion:b.apkVersion||'',authorized:true,blocked:false,linked:true,activatedAt:now(),lastSeenAt:null,createdAt:now()};
        db.devices.push(newDevice);
        createdNewDevice=true;
      }
    }
    if(!newDevice) return send(res,400,{ok:false,message:'Indica newDeviceId, code o hardwareId del equipo nuevo'});
    if(Number(newDevice.id)===Number(oldDevice.id)) return send(res,400,{ok:false,message:'El dispositivo nuevo debe ser diferente'});
    const replacementPreview={...newDevice,userId:oldDevice.userId,branchId:oldDevice.branchId,authorized:true,blocked:false,linked:true};
    if(!enforceSubAdminDeviceLimit(db,auth,res,replacementPreview,{excludeDeviceIds:[oldDevice.id,newDevice.id]})){
      if(createdNewDevice) db.devices=db.devices.filter(d=>Number(d.id)!==Number(newDevice.id));
      return;
    }
    newDevice.userId=oldDevice.userId; newDevice.branchId=oldDevice.branchId; newDevice.authorized=true; newDevice.blocked=false; newDevice.linked=true;
    if(b.model) newDevice.model=b.model;
    if(b.androidVersion) newDevice.androidVersion=b.androidVersion;
    if(b.apkVersion) newDevice.apkVersion=b.apkVersion;
    const hw=normalizeHardwareId(b.hardwareId||b.androidId); if(hw) newDevice.androidId=hw;
    revokeSessions(db,{deviceCode:oldDevice.code});
    oldDevice.linked=false; oldDevice.blocked=true; oldDevice.userId=null;
    audit(db,'DEVICE_REPLACE',`${oldDevice.code} -> ${newDevice.code}`,auth.user.username); writeDb(db);
    wsEmitForceLogout({ deviceCode:oldDevice.code, code:'DEVICE_REPLACED', message:'Equipo reemplazado por el administrador. Debe activar el nuevo dispositivo.' });
    return send(res,200,{ok:true,data:{old:oldDevice,new:newDevice}});
  }
  const deviceUnlink=url.pathname.match(/^\/api\/devices\/(\d+)\/unlink$/);
  if(deviceUnlink && req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return;
    const item=db.devices.find(x=>x.id===Number(deviceUnlink[1])); if(!item) return send(res,404,{ok:false,message:'Dispositivo no encontrado'});
    const code=item.code;
    revokeSessions(db,{deviceCode:code});
    item.linked=false; item.authorized=false; item.androidId=''; item.imei=''; item.userId=null;
    audit(db,'DEVICE_UNLINK',code,auth.user.username,{deviceCode:code,deviceId:item.id,branchId:item.branchId});
    writeDb(db);
    wsEmitForceLogout({ deviceCode:code, code:'DEVICE_UNLINKED', message:'Dispositivo desvinculado por el administrador. Debe activarse de nuevo.' });
    return send(res,200,{ok:true,data:item});
  }
  if(url.pathname==='/api/devices/live' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'devices:read');if(!auth)return;
    const allowedIds=new Set(filterByBranchScope(auth,db.devices||[]).map(d=>Number(d.id)));
    return send(res,200,{ok:true,data:devicesLiveStatus(db).filter(d=>allowedIds.has(Number(d.id))),ws:wsStatsForAuth(db,auth),pendingLiveMs:DEVICE_PENDING_LIVE_MS,staleEnrollMs:DEVICE_STALE_ENROLL_MS});
  }
  if(url.pathname==='/api/devices/purge-stale' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return;
    const result=purgeStaleEnrollments(db,{write:true,notify:true});
    audit(db,'DEVICE_PURGE_MANUAL',`${result.removed} equipos`,auth.user.username);
    return send(res,200,{ok:true,message:`Se eliminaron ${result.removed} equipo(s) sin conexión`,data:result});
  }
  if(devicePatch && req.method==='DELETE'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return;
    const id=Number(devicePatch[1]);
    const item=db.devices.find(x=>x.id===id);
    if(!item) return send(res,404,{ok:false,message:'Dispositivo no encontrado'});
    if(!assertBranchScope(auth,db,item.branchId,res)) return;
    const code=String(item.code||'');
    const body=await readBody(req);
    const confirmation=String(body.confirmation||'').trim().toUpperCase();
    if(!code || confirmation!==code.trim().toUpperCase()){
      return send(res,400,{ok:false,code:'DEVICE_DELETE_CONFIRMATION_MISMATCH',message:`Para eliminar este equipo escriba exactamente su código: ${code}`});
    }
    const vendor=item.userId?(db.users||[]).find(u=>Number(u.id)===Number(item.userId)):null;
    wsEmitForceLogout({deviceCode:code,code:'DEVICE_DELETED',message:'Dispositivo eliminado por el administrador. Debe registrarse de nuevo.'});
    revokeSessions(db,{deviceCode:code});
    (db.users||[]).forEach(u=>{
      if(Number(u.lastDeviceId)===Number(item.id) || String(u.lastDeviceCode||'').toLowerCase()===code.toLowerCase()){
        u.lastDeviceId=null; u.lastDeviceCode='';
      }
    });
    db.devices=db.devices.filter(x=>x.id!==id);
    audit(db,'DEVICE_DELETE',code,auth.user.username,{deviceCode:code,deviceId:item.id,branchId:item.branchId,userId:item.userId||null});
    writeDb(db);
    wsNotifyAdmins('devices:purge',{codes:[code],count:1,deleted:true});
    const msg=vendor
      ? `Equipo ${code} quitado de la banca. El vendedor ${vendor.username} permanece activo.`
      : `Equipo ${code} eliminado. Debe registrarse de nuevo en la APK.`;
    return send(res,200,{ok:true,message:msg,data:{id:item.id,code,userId:item.userId||null,vendorKept:!!vendor}});
  }
  if(url.pathname==='/api/lotteries/anguilla/sync' && req.method==='POST'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede cargar el catálogo de Anguilla'});
    const backup=createBackupSnapshot(db,{prefix:'pre-anguilla-catalog-v188'});const result=ensureAnguillaLotteriesV188(db,{force:true});
    audit(db,'ANGUILLA_CATALOG_SYNC',`Creadas ${result.created} · actualizadas ${result.updated}`,auth.user.username,{backup:backup.name,total:result.total});writeDb(db);wsEmitSyncRefresh();
    return send(res,200,{ok:true,message:'Catálogo completo de Anguilla actualizado',data:result,backup:{name:backup.name,sha256:backup.sha256},lotteries:activeLotteries(db).filter(l=>String(l.group||'').toLowerCase()==='anguilla')});
  }
  if(url.pathname==='/api/lotteries' && req.method==='GET'){const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});return send(res,200,{ok:true,data:effectiveLotteriesForAuth(db,auth,{dedupeVisible:true})});}
  if(url.pathname==='/api/lotteries' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'lotteries:create'); if(!auth) return; if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede crear loterías globales'}); const b=await readBody(req); if(!b.name) return send(res,400,{ok:false,message:'Nombre de lotería requerido'}); const item={id:uid(),name:b.name,group:b.group||'Dominicanas',active:b.active!==false,openTime:b.openTime||'08:00',closeTime:b.closeTime||'20:00',allowedTypes:b.allowedTypes||['directo','pale','superpale','tripleta'],maxByNumber:Number(b.maxByNumber||0),createdAt:now()}; db.lotteries.push(item); audit(db,'LOTTERY_CREATE',item.name,auth.user.username); writeDb(db); return send(res,201,{ok:true,data:item});
  }
  const lotteryPatch=url.pathname.match(/^\/api\/lotteries\/(\d+)$/);
  if(lotteryPatch && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'lotteries:update'); if(!auth) return; const globalItem=db.lotteries.find(x=>x.id===Number(lotteryPatch[1])); if(!globalItem) return send(res,404,{ok:false,message:'Lotería no encontrada'}); const b=await readBody(req);
    if(isSubAdmin(auth)){
      const owner=auth.user; owner.workspaceLotteryOverrides=normalizeWorkspaceLotteryOverrides(db,owner.workspaceLotteryOverrides||{});
      const current={...(owner.workspaceLotteryOverrides[String(globalItem.id)]||{})};
      for(const key of SUBADMIN_LOTTERY_OVERRIDE_KEYS){if(b[key]!==undefined)current[key]=b[key];}
      owner.workspaceLotteryOverrides[String(globalItem.id)]=current;
      owner.workspaceLotteryOverrides=normalizeWorkspaceLotteryOverrides(db,owner.workspaceLotteryOverrides);
      auditAuth(db,'SUBADMIN_LOTTERY_OVERRIDE',globalItem.name,auth,{target:String(globalItem.id),meta:{privateWorkspace:true,changes:Object.keys(b)}});
      writeDb(db);wsEmitSyncRefresh(null,db,{workspaceOwnerId:owner.id});
      return send(res,200,{ok:true,data:effectiveLotteryById(db,auth,globalItem.id),privateWorkspace:true,message:'Cambio guardado únicamente en su espacio independiente'});
    }
    const item=globalItem; ['name','group','active','openTime','closeTime','allowedTypes','maxByNumber','shortCode','shortCodes'].forEach(k=>{if(b[k]!==undefined)item[k]=k==='maxByNumber'?Number(b[k]):b[k]}); if(b.allowedTypes && Array.isArray(b.allowedTypes) && !b.allowedTypes.includes('superpale')){ db.settings.superPalePairs=(db.settings.superPalePairs||[]).filter(p=>Number(p.a??p[0])!==Number(item.id) && Number(p.b??p[1])!==Number(item.id)); } audit(db,'LOTTERY_UPDATE',item.name,auth.user.username); writeDb(db); wsEmitSyncRefresh(); return send(res,200,{ok:true,data:item});
  }
  if(lotteryPatch && req.method==='DELETE'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Administrador Master puede eliminar loterías'});
    const item=db.lotteries.find(x=>Number(x.id)===Number(lotteryPatch[1]));if(!item)return send(res,404,{ok:false,message:'Lotería no encontrada'});if((db.lotteries||[]).length<=1)return send(res,409,{ok:false,message:'No se puede eliminar la última lotería del sistema'});
    const b=await readBody(req);if(!verifyPassword(String(b.password||''),auth.user.password))return send(res,401,{ok:false,code:'BAD_MASTER_PASSWORD',message:'Contraseña Master incorrecta'});if(String(b.confirmation||'').trim()!==String(item.name||'').trim())return send(res,400,{ok:false,code:'LOTTERY_CONFIRMATION_MISMATCH',message:`Escriba exactamente el nombre: ${item.name}`});
    const backup=createBackupSnapshot(db,{prefix:'pre-lottery-delete-v188'}),id=Number(item.id);let userAssignments=0,pairs=0,limits=0,sources=0,aliases=0;
    for(const u of (db.users||[])){const before=(u.allowedLotteryIds||[]).length;u.allowedLotteryIds=(u.allowedLotteryIds||[]).map(Number).filter(x=>x!==id);userAssignments+=before-u.allowedLotteryIds.length;const cleanPairs=list=>(list||[]).filter(p=>Number(p.a??p[0])!==id&&Number(p.b??p[1])!==id);const a=(u.superPalePairs||[]).length,bp=(u.superPaleBlockedPairs||[]).length;u.superPalePairs=cleanPairs(u.superPalePairs);u.superPaleBlockedPairs=cleanPairs(u.superPaleBlockedPairs);pairs+=(a-u.superPalePairs.length)+(bp-u.superPaleBlockedPairs.length)}
    const cleanGlobal=list=>(list||[]).filter(p=>Number(p.a??p[0])!==id&&Number(p.b??p[1])!==id);pairs+=(db.settings.superPalePairs||[]).length-cleanGlobal(db.settings.superPalePairs).length;pairs+=(db.settings.superPaleBlockedPairs||[]).length-cleanGlobal(db.settings.superPaleBlockedPairs).length;db.settings.superPalePairs=cleanGlobal(db.settings.superPalePairs);db.settings.superPaleBlockedPairs=cleanGlobal(db.settings.superPaleBlockedPairs);
    const oldLimits=(db.specialLimits||[]).length;db.specialLimits=(db.specialLimits||[]).filter(r=>String(r.lotteryId||'all')==='all'||Number(r.lotteryId)!==id);limits=oldLimits-db.specialLimits.length;
    for(const src of (db.resultSources||[])){if(Number(src.lotteryId)===id){src.lotteryId=null;sources++}if(Number(src.defaultLottery)===id){src.defaultLottery=null;sources++}}
    const oldAliases=(db.resultLotteryAliases||[]).length;db.resultLotteryAliases=(db.resultLotteryAliases||[]).filter(a=>Number(a.lotteryId)!==id);aliases=oldAliases-db.resultLotteryAliases.length;
    db.lotteries=db.lotteries.filter(x=>Number(x.id)!==id);audit(db,'LOTTERY_DELETE',`${item.name} · historial conservado`,auth.user.username,{lotteryId:id,backup:backup.name,userAssignments,pairs,limits,sources,aliases});writeDb(db);wsEmitSyncRefresh();
    return send(res,200,{ok:true,message:'Lotería eliminada. Los tickets y resultados históricos se conservaron.',backup:{name:backup.name,sha256:backup.sha256},data:{id,name:item.name,userAssignments,pairs,limits,sources,aliases,historicalTickets:(db.tickets||[]).filter(t=>(t.plays||[]).some(p=>Number(p.lotteryId)===id||Number(p.linkedLotteryId||p.lotteryId2||0)===id)).length,historicalResults:(db.results||[]).filter(r=>Number(r.lotteryId)===id).length}});
  }
  if(url.pathname==='/api/schedules/apply-all' && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'schedules:update'); if(!auth) return; const b=await readBody(req);
    if(isSubAdmin(auth)){
      auth.user.workspaceLotteryOverrides=normalizeWorkspaceLotteryOverrides(db,auth.user.workspaceLotteryOverrides||{});
      for(const l of (db.lotteries||[])){const row={...(auth.user.workspaceLotteryOverrides[String(l.id)]||{})};if(b.openTime)row.openTime=b.openTime;if(b.closeTime)row.closeTime=b.closeTime;auth.user.workspaceLotteryOverrides[String(l.id)]=row;}
      auth.user.workspaceLotteryOverrides=normalizeWorkspaceLotteryOverrides(db,auth.user.workspaceLotteryOverrides);
      auditAuth(db,'SUBADMIN_SCHEDULE_APPLY_ALL',`${b.openTime||''}-${b.closeTime||''}`,auth,{meta:{privateWorkspace:true}});writeDb(db);wsEmitSyncRefresh(null,db,{workspaceOwnerId:auth.user.id});return send(res,200,{ok:true,data:effectiveLotteriesForAuth(db,auth,{dedupeVisible:true}),privateWorkspace:true});
    }
    db.lotteries.forEach(l=>{ if(b.openTime) l.openTime=b.openTime; if(b.closeTime) l.closeTime=b.closeTime; }); audit(db,'SCHEDULE_APPLY_ALL',`${b.openTime||''}-${b.closeTime||''}`,auth.user.username); writeDb(db); wsEmitSyncRefresh(); return send(res,200,{ok:true,data:activeLotteries(db)});
  }
  if(url.pathname==='/api/devices/ping' && req.method==='POST'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,401,{ok:false,code:'SESSION_REQUIRED',message:'El ping del dispositivo requiere una sesión activa'});
    if(rejectBlockedAuth(req,res,db,auth)) return;
    const b=await readBody(req);
    const code=String(req.headers['x-device-code']||'').trim();
    const device=findDeviceByCode(db,code);
    if(!device) return send(res,404,{ok:false,message:'Dispositivo no registrado'});
    device.lastSeenAt=now();
    device.ip=requestIp(req)||device.ip||'';
    ['model','androidVersion','apkVersion'].forEach(key=>{if(b[key])device[key]=String(b[key]).slice(0,120)});
    writeDb(db,{bumpRevision:false});
    return send(res,200,{ok:true,device:{id:device.id,code:device.code,lastSeenAt:device.lastSeenAt,model:device.model,androidVersion:device.androidVersion,apkVersion:device.apkVersion}});
  }
  if(url.pathname==='/api/tickets' && req.method==='GET') { const auth=requirePerm(req,res,db,'tickets:read'); if(!auth) return; const touched=recalcAllTicketsWithResults(db); if(touched) writeDb(db); return send(res,200,{ok:true,data:filterByBranchScope(auth,db.tickets||[]),touched}); }
  if(url.pathname==='/api/tickets/preview' && req.method==='POST'){
    const auth=requirePermModule(req,res,db,'sales:create','vender','No tienes permiso para vender'); if(!auth) return;
    const b=await readBody(req);
    const v=validateTicketPlays(db, auth, b);
    if(v.error) return send(res,v.error.status,v.error.body);
    const h43PreviewDevice=h43LocalDevice(db,auth,req); const ticket={id:0,code:'VISTA-PREVIA',branchId:Number(auth.user.branchId||b.branchId||1),userId:auth.user.id,deviceId:h43PreviewDevice?.id||null,deviceCode:h43PreviewDevice?.code||auth.session?.deviceCode||'',customerName:b.customerName||b.customer||'',plays:v.plays,total:v.total,status:'PENDIENTE',prize:0,paidAmount:0,createdAt:now()};
    const displayPlays=collapseTicketPlaysForDisplay(v.plays);
    return send(res,200,{ok:true,data:{code:ticket.code,thermal:ticketThermal(ticket,db),total:v.total,playCount:displayPlays.length,plays:v.plays,displayPlays}});
  }
  if((url.pathname==='/api/tickets'||url.pathname==='/api/v1/tickets') && req.method==='POST'){
    const auth=requirePermModule(req,res,db,'sales:create','vender','No tienes permiso para vender'); if(!auth) return;
    const b=await readBody(req);
    const h43SaleDevice=h43LocalDevice(db,auth,req);
    const h43NativeSaleRequest=['apk','android','sunmi'].includes(String(b.clientType||'').trim().toLowerCase())||/LizLotteryAndroid\//i.test(String(req.headers['user-agent']||''));
    const saleGeoGate=h43NativeSaleRequest
      ?validateNativeGeo(db,b,h43SaleDevice,'SALE',hardwareFromRequest(req,b)||h43SaleDevice?.androidId||h43SaleDevice?.imei||'')
      :{ok:true,location:null};
    if(!saleGeoGate.ok)return send(res,saleGeoGate.status,saleGeoGate.body);
    const tx=clientTxInfo(req,b);
    if(!tx.ok)return send(res,400,{ok:false,code:tx.code,message:tx.message});
    const clientTxId=tx.value;
    const requestHash=ticketIntentHash(auth,b);
    const branchId=Number(auth.user.branchId||b.branchId||1);
    const existing=(db.tickets||[]).find(t=>String(t.clientTxId||t.client_tx_id||t.clientSaleId||'').toLowerCase()===clientTxId);
    if(existing){
      if(Number(existing.userId)!==Number(auth.user.id)||String(existing.clientRequestHash||requestHash)!==String(requestHash))return send(res,409,{ok:false,code:'CLIENT_TX_ID_COLLISION',message:'Este client_tx_id ya fue usado para otra intención de venta'});
      existing.thermal=ticketThermal(existing,db);
      return send(res,200,{ok:true,data:{...existing,displayPlays:collapseTicketPlaysForDisplay(existing.plays||[])},idempotent:true,duplicateRequest:true,recovered:true,message:'Venta ya registrada; se recuperó el ticket existente'});
    }
    const reservation=await reserveTicketTx(clientTxId,requestHash,auth.user.id,branchId);
    if(reservation.error)return send(res,reservation.error.status,reservation.error.body);
    if(reservation.replay){const replay=replayTicketTxResponse(db,reservation.replay);return send(res,replay.status,replay.body);}
    let persisted=false;
    const rejectTx=async(status,body)=>{await finalizeTicketTx(clientTxId,'REJECTED',status,{...body,_httpStatus:status});return send(res,status,body)};
    try{
      if(b.offline && !userCan(auth.user,auth.role,'offline')) return await rejectTx(403,{ok:false,code:'OFFLINE_PERMISSION_DENIED',message:'No tienes permiso para vender offline'});
      if(b.offline && !sessionOfflineAllowed(auth.session)) return await rejectTx(403,{ok:false,code:'OFFLINE_EXPIRED',message:'Tiempo offline vencido. Debes reconectar para vender.'});
      if(b.offline && offlinePolicyMinutes(db.settings)===0) return await rejectTx(403,{ok:false,code:'OFFLINE_DISABLED',message:'Venta offline no permitida por el administrador.'});
      const serverAcceptedAtEpochMs=Date.now();
      const v=validateTicketPlays(db,auth,b,{strictSchedule:true,atEpochMs:serverAcceptedAtEpochMs});
      if(v.error)return await rejectTx(v.error.status,{...v.error.body,client_tx_id:clientTxId});
      const {plays,total}=v;
      const workspaceOwner=subAdminOwnerForUser(db,auth.user);
      b.managedByUserId=workspaceOwner?Number(workspaceOwner.id):null;
      const device=h43LocalDevice(db,auth,req);
      const customer=upsertCustomer(db,b);
      const ticket={id:uid(),code:generateTicketCode(db),clientTxId,client_tx_id:clientTxId,clientSaleId:clientTxId,clientRequestHash:requestHash,branchId,userId:auth.user.id,deviceId:device?.id||null,deviceCode:device?.code||auth.session?.deviceCode||'',managedByUserId:workspaceOwner?Number(workspaceOwner.id):null,customerId:customer?.id||null,customerName:b.customerName||b.customer||customer?.name||'',customerPhone:b.customerPhone||b.phone||customer?.phone||'',plays,total,location:saleGeoGate.location,status:'PENDIENTE',prize:0,paidAmount:0,cancelReason:'',createdAt:now(),updatedAt:now(),serverAcceptedAtEpochMs,clockSource:'SERVER'};
      ticket.thermal=ticketThermal(ticket,db);
      db.tickets.unshift(ticket);
      recordGeoAudit(db,{purpose:'SALE',user:auth.user,device,branchId,location:saleGeoGate.location,ticketCode:ticket.code});
      refreshCustomerTotals(db);
      audit(db,'TICKET_CREATE',`${ticket.code} RD$ ${ticket.total} · tx ${clientTxId}`,auth.user.username,{clientTxId,serverAcceptedAtEpochMs});
      const write=writeDb(db);
      const persistence=await verifyDurableStateWrite(write.revision,write.checksum);
      const context=requestPersistenceContext.getStore();if(context)context.persistenceRequested=false;
      persisted=true;
      const response={ok:true,data:{...ticket,displayPlays:collapseTicketPlaysForDisplay(ticket.plays)},idempotent:false,client_tx_id:clientTxId,serverTimeEpochMs:serverAcceptedAtEpochMs,persistence};
      await finalizeTicketTx(clientTxId,'COMPLETE',201,response,ticket);
      wsEmitTicket('created',ticket);
      return send(res,201,response);
    }catch(error){
      if(!persisted){try{await releaseTicketTx(clientTxId,requestHash,auth.user.id)}catch{}}
      throw error;
    }
  }
  // V156 — Vista previa exclusiva de Premios. No depende del permiso de Monitoreo.
  const prizeTicketPreview=url.pathname.match(/^\/api\/prizes\/tickets\/([^\/]+)\/preview$/);
  if(prizeTicketPreview && req.method==='GET'){
    const auth=requirePerm(req,res,db,'tickets:pay'); if(!auth) return;
    const code=decodeURIComponent(prizeTicketPreview[1]);
    const ticket=(db.tickets||[]).find(t=>String(t.id)===code || String(t.code)===code);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    if(!filterByBranchScope(auth,[ticket]).length) return send(res,403,{ok:false,message:'Ticket fuera de tu banca o alcance'});
    const data={...ticket,thermal:ticketThermal(ticket,db),pendingPrize:Math.max(0,Number(ticket.prize||0)-Number(ticket.paidAmount||0))};
    return send(res,200,{ok:true,data});
  }

  const ticketMatch=url.pathname.match(/^\/api\/tickets\/([^\/]+)$/);
  if(ticketMatch && req.method==='GET'){
    const auth=requirePermModule(req,res,db,'tickets:read','monitoreo','No tienes permiso para ver tickets en Monitoreo'); if(!auth) return;
    const code=ticketMatch[1]; const ticket=db.tickets.find(t=>String(t.id)===code || t.code===code);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    if(!filterByBranchScope(auth,[ticket]).length) return send(res,403,{ok:false,message:'Ticket fuera de tu banca o alcance'});
    ticket.thermal=ticketThermal(ticket,db); return send(res,200,{ok:true,data:ticket});
  }
  if(ticketMatch && req.method==='DELETE'){
    const auth=getAuth(req,db); if(!auth) return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede eliminar tickets definitivamente'});
    const code=decodeURIComponent(ticketMatch[1]);
    const idx=(db.tickets||[]).findIndex(t=>String(t.id)===code || String(t.code)===String(code));
    if(idx<0) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    const ticket=db.tickets[idx];
    const b=await readBody(req);
    if(!verifyPassword(String(b.masterPassword||''),auth.user.password)) return send(res,401,{ok:false,code:'MASTER_PASSWORD_INVALID',message:'Contraseña Master incorrecta'});
    if(String(b.confirmationCode||'').trim()!==String(ticket.code||'')) return send(res,400,{ok:false,code:'TICKET_CODE_CONFIRMATION_MISMATCH',message:'El código de confirmación debe coincidir exactamente con '+ticket.code});
    db.deletedTicketsArchive ||= [];
    const relatedPayments=(db.payments||[]).filter(p=>String(p.ticketId||'')===String(ticket.id)||String(p.code||'')===String(ticket.code||''));
    const deletedArchiveId=crypto.randomBytes(12).toString('hex');
    db.deletedTicketsArchive.unshift({archiveId:deletedArchiveId,deletedAt:now(),deletedBy:auth.user.username,deleteReason:adminDesignText(b.reason||'Eliminación confirmada por Master',300),branchId:ticket.branchId,ticket:JSON.parse(JSON.stringify(ticket)),payments:JSON.parse(JSON.stringify(relatedPayments))});
    db.deletedTicketsArchive=db.deletedTicketsArchive.slice(0,5000);
    const reversed=reverseTicketPayments(db,ticket,auth.user);
    db.tickets.splice(idx,1);
    refreshCustomerTotals(db);
    audit(db,'TICKET_DELETE',`${ticket.code} · Venta RD$ ${Number(ticket.total||0)}${reversed?` · Reversión RD$ ${reversed}`:''} · archivo ${deletedArchiveId}`,auth.user.username,{branchId:ticket.branchId,userId:ticket.userId||null,target:deletedArchiveId});
    writeDb(db); wsEmitTicket('deleted',ticket);
    return send(res,200,{ok:true,message:'Ticket eliminado definitivamente',data:{code:ticket.code,id:ticket.id},reversedPayment:reversed});
  }
  const ticketCancel=url.pathname.match(/^\/api\/tickets\/([^\/]+)\/cancel$/);
  if(ticketCancel && req.method==='PATCH'){
    const auth=requirePermModule(req,res,db,'tickets:cancel','anular','No tienes permiso para anular tickets'); if(!auth) return;
    const b=await readBody(req); const ticket=db.tickets.find(t=>String(t.id)===ticketCancel[1] || t.code===ticketCancel[1]);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    if(!filterByBranchScope(auth,[ticket]).length) return send(res,403,{ok:false,message:'Ticket fuera de tu banca o alcance'});
    if(ticket.status==='ANULADO') return send(res,400,{ok:false,message:'Este ticket ya está anulado'});
    const isAdmin=(auth.role?.permissions||[]).includes('*');
    const cancelLimit=Number(db.settings.cancelLimitMinutes||0);
    if(!isAdmin && cancelLimit>0 && ticket.createdAt){
      const ageMin=(Date.now()-new Date(ticket.createdAt).getTime())/60000;
      if(ageMin>cancelLimit) return send(res,400,{ok:false,message:`Tiempo límite vencido. Solo podía anularse durante ${cancelLimit} minuto(s) después de la venta.`});
    }
    const reversed=reverseTicketPayments(db,ticket,auth.user);
    ticket.status='ANULADO';
    ticket.prize=0;
    ticket.paidAmount=0;
    ticket.cancelReason=b.reason||'Anulado por usuario';
    ticket.updatedAt=now();
    refreshCustomerTotals(db);
    audit(db,'TICKET_CANCEL',`${ticket.code} ${ticket.cancelReason}${reversed?` · Reversión pago RD$ ${reversed}`:''} · Venta RD$ ${Number(ticket.total||0)}`,auth.user.username);
    writeDb(db);
    wsEmitTicket('cancelled', ticket);
    return send(res,200,{ok:true,data:ticket,reversedPayment:reversed});
  }
  const ticketDup=url.pathname.match(/^\/api\/tickets\/([^\/]+)\/duplicate$/);
  if(ticketDup && req.method==='POST'){
    const auth=requirePerm(req,res,db,'tickets:duplicate'); if(!auth) return;
    const b=await readBody(req);
    const reprint=!!b.reprint;
    const moduleKey=reprint?'reimprimir':'copiar';
    if(!userCan(auth.user,auth.role,moduleKey)) return denyModule(res,reprint?'No tienes permiso para reimprimir':'No tienes permiso para copiar tickets');
    const oldTicket=db.tickets.find(t=>String(t.id)===ticketDup[1] || t.code===ticketDup[1]);
    if(!oldTicket) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    if(!filterByBranchScope(auth,[oldTicket]).length) return send(res,403,{ok:false,message:'Ticket fuera de tu banca o alcance'});
    if(reprint) return send(res,400,{ok:false,code:'USE_REPRINT_ROUTE',message:'Para reimprimir use la opción Reimprimir. Copiar crea una venta nueva y vuelve a validar cierres y límites.'});
    const validation=validateTicketPlays(db,auth,{plays:oldTicket.plays||[],branchId:auth.user.branchId});
    if(validation.error) return send(res,validation.error.status,{...validation.error.body,code:validation.error.body.code||'DUPLICATE_REVALIDATION_FAILED',copiedFrom:oldTicket.code});
    const {plays,total}=validation;
    const branchId=Number(auth.user.branchId||1);
    const h43DupDevice=h43LocalDevice(db,auth,req); const ticket={id:uid(),code:generateTicketCode(db),clientSaleId:null,branchId,userId:auth.user.id,deviceId:h43DupDevice?.id||oldTicket.deviceId||null,deviceCode:h43DupDevice?.code||oldTicket.deviceCode||auth.session?.deviceCode||'',customerId:oldTicket.customerId||null,customerName:oldTicket.customerName||'',customerPhone:oldTicket.customerPhone||'',plays,total,status:'PENDIENTE',prize:0,paidAmount:0,cancelReason:'',createdAt:now(),updatedAt:now(),duplicatedFrom:oldTicket.code};
    ticket.thermal=ticketThermal(ticket,db);
    db.tickets.unshift(ticket); refreshCustomerTotals(db);
    audit(db,'TICKET_DUPLICATE',`${oldTicket.code} -> ${ticket.code} · revalidado RD$ ${ticket.total}`,auth.user.username);
    writeDb(db); wsEmitTicket('duplicated', ticket);
    return send(res,201,{ok:true,data:ticket,revalidated:true});
  }
  const ticketReprint=url.pathname.match(/^\/api\/tickets\/([^\/]+)\/reprint$/);
  if(ticketReprint && req.method==='POST'){
    const auth=requirePermModule(req,res,db,'tickets:duplicate','reimprimir','No tienes permiso para reimprimir'); if(!auth) return;
    const t=db.tickets.find(x=>String(x.id)===ticketReprint[1] || x.code===ticketReprint[1]);
    if(!t) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    if(!filterByBranchScope(auth,[t]).length) return send(res,403,{ok:false,message:'Ticket fuera de tu banca o alcance'});
    let thermal=ticketThermal(t,db);
    const marker='*** COPIA · REIMPRESIÓN ***';
    if(!thermal.includes(marker)){
      if(thermal.includes('Ticket: '+t.code)) thermal=thermal.replace('Ticket: '+t.code,'Ticket: '+t.code+'\n'+marker);
      else thermal=marker+'\n'+thermal;
    }
    audit(db,'TICKET_REPRINT',`Reimpresión copia ${t.code}`,auth.user.username); writeDb(db);
    return send(res,200,{ok:true,data:{code:t.code,thermal,reprintOnly:true}});
  }

  if(url.pathname==='/api/results/search' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'results:read'); if(!auth)return;
    const filters=resultSearchFiltersFromUrl(url);const data=filterCurrentResultsV189(db,filters);const ledger=filters.includeHistory?filterResultLedgerV189(db,filters):[];
    return send(res,200,{ok:true,data,ledger,filters,total:data.length,historyTotal:ledger.length,dataRevision:dataRevisionOf(db),resultRevision:resultRevisionOf(db),serverTime:now()});
  }
  if(url.pathname==='/api/results' && req.method==='GET') { const auth=requirePerm(req,res,db,'results:read'); if(!auth) return; const filters=resultSearchFiltersFromUrl(url); return send(res,200,{ok:true,data:filterCurrentResultsV189(db,filters),ledger:filters.includeHistory?filterResultLedgerV189(db,filters):[],conflicts:(db.resultConflicts||[]).filter(x=>x.status==='PENDIENTE').length,dataRevision:dataRevisionOf(db),resultRevision:resultRevisionOf(db)}); }
  if(url.pathname==='/api/results/conflicts' && req.method==='GET'){ const auth=requirePerm(req,res,db,'results:read'); if(!auth)return; return send(res,200,{ok:true,data:(db.resultConflicts||[]).filter(x=>x.status==='PENDIENTE')}); }
  const resultConflictAction=url.pathname.match(/^\/api\/results\/conflicts\/([^/]+)\/(approve|reject)$/);
  if(resultConflictAction && req.method==='POST'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede decidir resultados en revisión'});
    const item=(db.resultConflicts||[]).find(x=>String(x.id)===String(resultConflictAction[1]));if(!item)return send(res,404,{ok:false,message:'Revisión no encontrada'});if(item.status!=='PENDIENTE')return send(res,409,{ok:false,message:'Esta revisión ya fue procesada'});const b=await readBody(req);
    if(resultConflictAction[2]==='reject'){
      item.status='RECHAZADO';item.resolvedAt=now();item.resolvedBy=auth.user.username;item.resolutionNote=adminDesignText(b.note||'Candidato rechazado por Master',500);auditAuth(db,'RESULT_CONFLICT_REJECT',`${item.key} · ${item.resolutionNote}`,auth,{target:String(item.id)});writeDb(db);wsNotifyAdmins('sync:refresh',{source:'result-review',action:'rejected',conflictId:item.id});return send(res,200,{ok:true,data:item});
    }
    if(!verifyPassword(String(b.masterPassword||''),auth.user.password))return send(res,401,{ok:false,code:'MASTER_PASSWORD_INVALID',message:'Contraseña Master incorrecta'});
    const expected=String(item.key||'');if(String(b.confirmationCode||'').trim()!==expected)return send(res,400,{ok:false,code:'RESULT_CONFIRMATION_MISMATCH',message:'Confirme exactamente: '+expected});
    const candidate={...(item.candidate||{})};const paid=paidTicketsDependingOnResult(db,candidate);if(paid.length&&b.confirmPaidImpact!==true)return send(res,409,{ok:false,code:'RESULT_PAID_IMPACT_CONFIRM_REQUIRED',message:`${paid.length} ticket(s) pagado(s) dependen del resultado actual. Confirme el impacto para continuar.`,paidTickets:paid.slice(0,20).map(t=>t.code)});
    const lid=Number(candidate.lotteryId),date=String(candidate.date||'');candidate.drawTime=normalizeDrawTime(candidate.drawTime||'');const previous=(db.results||[]).filter(x=>Number(x.lotteryId)===lid&&String(x.date||'')===date&&sameResultDraw(x,candidate));previous.forEach(x=>pushResultHistory(db,x,'RESULT_REPLACED_BY_MASTER_REVIEW',auth.user.username));db.results=(db.results||[]).filter(x=>!(Number(x.lotteryId)===lid&&String(x.date||'')===date&&sameResultDraw(x,candidate)));
    candidate.id=previous[0]?.id||candidate.id||uid();candidate.requiresMasterReview=false;candidate.reviewApprovedAt=now();candidate.reviewApprovedBy=auth.user.username;candidate.revision=Number(previous[0]?.revision||0)+1;candidate.createdAt=candidate.createdAt||now();candidate.registeredAt=previous[0]?.registeredAt||candidate.registeredAt||candidate.createdAt;candidate.registeredDate=previous[0]?.registeredDate||systemDateKey(candidate.registeredAt,db);candidate.publishedAt=candidate.publishedAt||now();candidate.lastSeenAt=now();candidate.drawKey=resultDrawIdentity(candidate);db.results.unshift(candidate);appendResultLedger(db,candidate,'MASTER_APPROVED',auth.user.username,{conflictId:item.id,replaced:previous.length});bumpResultRevision(db);const touched=recalcTickets(db,candidate);
    item.status='APROBADO';item.resolvedAt=now();item.resolvedBy=auth.user.username;item.resolutionNote=adminDesignText(b.note||'Resultado aprobado por Master',500);item.approvedResultId=candidate.id;item.touchedTickets=touched;auditAuth(db,'RESULT_CONFLICT_APPROVE',`${item.key} · tickets ${touched} · pagados afectados ${paid.length}`,auth,{target:String(item.id)});writeDb(db);wsNotifyPos('results:update',{reviewApproved:true,date,drawTime:candidate.drawTime||'',lottery:candidate.lottery,touched,dataRevision:dataRevisionOf(db),resultRevision:resultRevisionOf(db)});wsEmitSyncRefresh(null,db,{source:'result-review',action:'approved',conflictId:item.id,touched});return send(res,200,{ok:true,data:item,result:candidate,touched,paidAffected:paid.length});
  }

  if(url.pathname==='/api/results' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'results:create'); if(!auth) return;
    const b=await readBody(req); const lotteryId=Number(b.lotteryId||1); const lottery=db.lotteries.find(l=>l.id===lotteryId);
    if(!lottery) return send(res,404,{ok:false,message:'Lotería no encontrada'});
    if(!b.first) return send(res,400,{ok:false,message:'Debes indicar por lo menos el primer premio'});
    let dates=parseDatesFromBody(b,'dates','date');
    if(!dates.length) dates=[systemDateKey(now(),db)];
    const registeredAt=now();const drawTime=normalizeDrawTime(b.drawTime||b.time||'');
    const candidates=dates.map(date=>({id:uid(),lotteryId,lottery:lottery.name,date,drawTime,drawName:String(b.drawName||lottery.name),first:formatNumber(b.first,'directo'),second:b.second?formatNumber(b.second,'directo'):'',third:b.third?formatNumber(b.third,'directo'):'',fourth:b.fourth?formatNumber(b.fourth,'directo'):'',source:b.source||'manual',createdAt:registeredAt,registeredAt,registeredDate:systemDateKey(registeredAt,db),userId:auth.user.id}));
    const blocked=[];
    for(const c of candidates){
      const existing=(db.results||[]).filter(r=>Number(r.lotteryId)===lotteryId&&String(r.date||'')===c.date&&sameResultDraw(r,c));
      if(existing.length && !existing.some(x=>sameResultNumbers(x,c))){
        const paid=paidTicketsDependingOnResult(db,c);
        if(paid.length) blocked.push({date:c.date,paidAffected:paid.length,codes:paid.slice(0,10).map(t=>t.code)});
      }
    }
    if(blocked.length) return send(res,409,{ok:false,code:'RESULT_CORRECTION_BLOCKED_PAID_TICKETS',message:'No se puede corregir el resultado porque existen tickets pagados dependientes',blocked});
    const applied=[]; let touched=0,inserted=0,corrected=0,duplicates=0;
    for(const c of candidates){
      const up=upsertOfficialResult(db,c,auth.user.username);
      applied.push({date:c.date,action:up.action,result:up.result||null});
      touched+=Number(up.touched||0); if(up.action==='inserted')inserted++; if(up.action==='corrected')corrected++; if(up.action==='duplicate')duplicates++;
    }
    audit(db,'RESULT_UPSERT_MANUAL',`${lottery.name} ${dates.join(', ')}${drawTime?' '+drawTime:''} · nuevos ${inserted} · corregidos ${corrected} · duplicados ${duplicates} · tickets ${touched}`,auth.user.username);
    writeDb(db);wsNotifyPos('results:update',{dates,lottery:lottery.name,drawTime,inserted,duplicates,touched,dataRevision:dataRevisionOf(db),resultRevision:resultRevisionOf(db)});wsEmitSyncRefresh(null,db,{source:'manual-result',lottery:lottery.name,dates,drawTime});
    return send(res,201,{ok:true,data:applied.length===1?applied[0]:applied,count:applied.length,dates,touched,inserted,corrected,duplicates});
  }
  const resultDelete=url.pathname.match(/^\/api\/results\/(\d+)$/);
  if(resultDelete && req.method==='DELETE'){
    const auth=requirePerm(req,res,db,'results:create'); if(!auth) return;
    const id=Number(resultDelete[1]); const item=(db.results||[]).find(r=>Number(r.id)===id); if(!item) return send(res,404,{ok:false,message:'Resultado no encontrado'});
    if(String(item.source||'manual').toLowerCase()!=='manual') return send(res,400,{ok:false,code:'ONLY_MANUAL_RESULT_DELETE',message:'Solo los resultados introducidos manualmente pueden eliminarse desde esta opción'});
    const paidAffected=(db.tickets||[]).filter(t=>ticketDateKey(t,db)===String(item.date||'')&&String(t.status||'').toUpperCase()==='PAGADO'&&(t.plays||[]).some(p=>Number(p.lotteryId)===Number(item.lotteryId)||Number(p.linkedLotteryId||p.lotteryId2||0)===Number(item.lotteryId)));
    if(paidAffected.length) return send(res,409,{ok:false,code:'RESULT_HAS_PAID_TICKETS',message:`No se puede eliminar: ${paidAffected.length} ticket(s) pagado(s) dependen de este resultado`});
    db.results=(db.results||[]).filter(r=>Number(r.id)!==id);appendResultLedger(db,item,'REMOVED',auth.user.username,{reason:'Resultado manual eliminado'});bumpResultRevision(db);
    const recalc=resetTicketsAfterResultRemoval(db,item);
    audit(db,'RESULT_DELETE_MANUAL',`${item.lottery} ${item.date}${item.drawTime?' '+item.drawTime:''} · reset ${recalc.reset} · recalculados ${recalc.recalculated}`,auth.user.username);
    writeDb(db); wsNotifyPos('results:update',{deleted:true,date:item.date,drawTime:item.drawTime||'',lottery:item.lottery,dataRevision:dataRevisionOf(db),resultRevision:resultRevisionOf(db)}); wsEmitSyncRefresh(null,db,{source:'manual-result-delete'});
    return send(res,200,{ok:true,message:'Resultado manual eliminado',data:item,recalc});
  }
  const prizePreview=url.pathname.match(/^\/api\/tickets\/([^\/]+)\/prize-preview$/);
  if(prizePreview && req.method==='GET'){
    const auth=requirePermModule(req,res,db,'tickets:pay','pagar','No tienes permiso para pagar premios'); if(!auth) return;
    const code=decodeURIComponent(prizePreview[1]);
    const ticket=db.tickets.find(t=>String(t.id)===code || t.code===code);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    const payScope=paymentScopeDecision(auth,db,ticket);
    if(!payScope.ok) return send(res,403,{ok:false,code:'PAYMENT_BRANCH_SCOPE',message:'Este ticket pertenece a otra banca y la banca actual no permite pagos externos'});
    const changed=recalcTicketWithAllResults(db,ticket); if(changed) writeDb(db);
    const detail=ticketWinningDetail(db,ticket);
    const pending=Number(ticket.prize||0)-Number(ticket.paidAmount||0);
    return send(res,200,{ok:true,data:{code:ticket.code,status:ticket.status,total:Number(ticket.total||0),prize:Number(ticket.prize||0),paidAmount:Number(ticket.paidAmount||0),pending:pending>0?pending:0,wins:detail.wins}});
  }
  const ticketPay=url.pathname.match(/^\/api\/tickets\/([^\/]+)\/pay$/);
  if(ticketPay && req.method==='PATCH'){
    const auth=requirePermModule(req,res,db,'tickets:pay','pagar','No tienes permiso para pagar premios'); if(!auth) return;
    const ticket=db.tickets.find(t=>String(t.id)===ticketPay[1] || t.code===ticketPay[1]);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    const payScope=paymentScopeDecision(auth,db,ticket);
    if(!payScope.ok) return send(res,403,{ok:false,code:'PAYMENT_BRANCH_SCOPE',message:'Este ticket pertenece a otra banca y la banca actual no permite pagos externos'});
    recalcTicketWithAllResults(db,ticket);
    if(ticket.status==='FRAUDE') return send(res,403,{ok:false,code:'FRAUD',message:'Ticket marcado como FRAUDE (creado después del sorteo). No se puede pagar.'});
    if(ticket.status!=='GANADOR') return send(res,400,{ok:false,message:'Solo se puede pagar un ticket ganador'});
    const pending=Number(ticket.prize||0)-Number(ticket.paidAmount||0);
    if(pending<=0) return send(res,400,{ok:false,message:'Ese ticket no tiene monto pendiente'});
    const payment={id:uid(),ticketId:ticket.id,code:ticket.code,branchId:ticket.branchId,ticketBranchId:ticket.branchId,paidAtBranchId:payScope.payerBranchId,crossBranch:payScope.crossBranch,userId:auth.user.id,amount:pending,createdAt:now()};
    db.payments.unshift(payment); db.cashMovements ||= []; db.cashMovements.unshift({id:uid(),type:'egreso',amount:pending,concept:'Pago premio '+ticket.code,branchId:payScope.payerBranchId,userId:auth.user.id,createdAt:now()}); ticket.paidAmount=Number(ticket.paidAmount||0)+pending; ticket.status='PAGADO'; ticket.updatedAt=now(); ticket.lastPaymentBranchId=payScope.payerBranchId; audit(db,'TICKET_PAY',`${ticket.code} RD$ ${pending}${payScope.crossBranch?' · pago cruzado':''}`,auth.user.username); writeDb(db); wsEmitTicket('paid', ticket); return send(res,200,{ok:true,data:{ticket,payment}});
  }

  const ticketCancelPrize=url.pathname.match(/^\/api\/tickets\/([^\/]+)\/cancel-prize$/);
  if(ticketCancelPrize && req.method==='PATCH'){
    const auth=requirePermModule(req,res,db,'tickets:pay','cancelarPremios','No tienes permiso para cancelar premios'); if(!auth) return;
    const b=await readBody(req);
    const code=decodeURIComponent(ticketCancelPrize[1]);
    const ticket=db.tickets.find(t=>String(t.id)===code || t.code===code);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket no encontrado'});
    if(ticket.status==='ANULADO') return send(res,400,{ok:false,message:'No se puede cancelar premio de un ticket anulado'});
    const reversed=reverseTicketPayments(db,ticket,auth.user);
    const oldPrize=Number(ticket.prize||0);
    ticket.prize=0;
    ticket.paidAmount=0;
    ticket.status='PERDEDOR';
    ticket.prizeCanceled=true;
    ticket.prizeCancelReason=b.reason||'Premio cancelado por usuario';
    ticket.prizeCanceledAt=now();
    ticket.prizeCanceledBy=auth.user.id;
    ticket.updatedAt=now();
    refreshCustomerTotals(db);
    audit(db,'TICKET_PRIZE_CANCEL',`${ticket.code} premio RD$ ${oldPrize} cancelado${reversed?` · pago revertido RD$ ${reversed}`:''}`,auth.user.username);
    writeDb(db);
    wsEmitTicket('prize_cancelled', ticket);
    return send(res,200,{ok:true,data:ticket,reversedPayment:reversed,oldPrize});
  }
  if(url.pathname==='/api/payments' && req.method==='GET') { const auth=requirePerm(req,res,db,'payments:read'); if(!auth) return; return send(res,200,{ok:true,data:filterPaymentsByScope(auth,db.payments||[])}); }

  if(url.pathname==='/api/results/by-date' && req.method==='GET'){
    if(!requirePerm(req,res,db,'results:read')) return;
    const date=url.searchParams.get('date') || new Date().toISOString().slice(0,10);
    return send(res,200,{ok:true,date,data:canonicalResultsList(db).filter(r=>r.date===date)});
  }
  if(url.pathname==='/api/tickets/recalculate' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'results:create'); if(!auth) return;
    // Recalcular desde cero: PENDIENTE solo si faltan resultados; PERDEDOR si ya salió y no ganó.
    (db.tickets||[]).forEach(t=>{
      if(!['PAGADO','ANULADO','CANCELADO','FRAUDE'].includes(String(t.status||'').toUpperCase()) && t.prizeCanceled!==true){
        t.status='PENDIENTE';
        t.prize=0;
        t.paidAmount=Number(t.paidAmount||0);
      }
    });
    let touched=recalcAllTicketsWithResults(db);
    audit(db,'TICKETS_RECALCULATE',`Recalculados con resultados cargados: ${touched}`,auth.user.username);
    writeDb(db);
    return send(res,200,{ok:true,touched,tickets:db.tickets});
  }
  if(url.pathname==='/api/reports/balance' && req.method==='GET'){
    if(!requirePerm(req,res,db,'reports:read')) return;
    const date=url.searchParams.get('date');
    const tickets=(db.tickets||[]).filter(t=>!date || String(t.createdAt||'').slice(0,10)===date);
    const sold=tickets.reduce((a,t)=>a+ticketSold(t),0);
    const prizes=tickets.reduce((a,t)=>a+ticketPrize(t),0);
    const paid=tickets.reduce((a,t)=>a+ticketPaidOnTicket(t),0);
    const pending=Math.max(0,prizes-paid);
    const net=sold-paid;
    return send(res,200,{ok:true,date:date||'todos',data:{sold,prizes,paid,pending,net,tickets:tickets.length,winners:tickets.filter(t=>t.status==='GANADOR').length,paidTickets:tickets.filter(t=>t.status==='PAGADO').length,pendingTickets:tickets.filter(t=>t.status==='PENDIENTE').length}});
  }

  if(url.pathname==='/api/dashboard/advanced' && req.method==='GET'){
    if(!requirePerm(req,res,db,'dashboard:read')) return;
    const auth=getAuth(req,db);
    const byBranch={}; const byLottery={}; const byStatus={};
    const dashboardTickets=filterByBranchScope(auth,db.tickets||[]);
    dashboardTickets.forEach(t=>{
      const branch=(db.branches.find(b=>b.id===t.branchId)?.name)||String(t.branchId);
      byBranch[branch] ||= {sold:0,tickets:0,prizes:0,paid:0};
      byBranch[branch].tickets += 1;
      if(!isCanceledTicket(t)){
        byBranch[branch].sold += ticketSold(t); byBranch[branch].prizes += ticketPrize(t); byBranch[branch].paid += ticketPaidOnTicket(t);
        (t.plays||[]).forEach(p=>{ const l=p.lottery||String(p.lotteryId); byLottery[l] ||= {sold:0,plays:0}; byLottery[l].sold += Number(p.amount||0); byLottery[l].plays += 1; });
      }
      byStatus[t.status] = (byStatus[t.status]||0)+1;
    });
    return send(res,200,{ok:true,data:{byBranch,byLottery,byStatus,lastTickets:dashboardTickets.slice(0,15),onlineDevices:filterByBranchScope(auth,db.devices||[]).filter(d=>d.lastSeenAt).length}});
  }
  if(url.pathname==='/api/cash/session/current' && req.method==='GET'){
    const auth=getAuth(req,db); if(!auth) return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    db.cashSessions ||= [];
    const session=db.cashSessions.find(x=>Number(x.userId)===Number(auth.user.id)&&Number(x.branchId)===Number(auth.user.branchId||1)&&!x.closedAt)||null;
    return send(res,200,{ok:true,data:session?{...session,summary:cashSessionSummary(db,session)}:null,serverTime:now()});
  }
  if(url.pathname==='/api/cash/open' && req.method==='POST'){
    const auth=getAuth(req,db); if(!auth) return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    db.cashSessions ||= [];
    const active=db.cashSessions.find(x=>Number(x.userId)===Number(auth.user.id)&&Number(x.branchId)===Number(auth.user.branchId||1)&&!x.closedAt);
    if(active) return send(res,409,{ok:false,code:'CASH_ALREADY_OPEN',message:'Ya existe una caja abierta para este usuario',data:{...active,summary:cashSessionSummary(db,active)}});
    const b=await readBody(req); const openingAmount=Math.max(0,Number(b.openingAmount||0));
    const session={id:uid(),branchId:Number(auth.user.branchId||1),userId:Number(auth.user.id),username:auth.user.username,openingAmount,openedAt:now(),closedAt:null,closingAmount:null,note:'',createdAt:now()};
    db.cashSessions.unshift(session); auditAuth(db,'CASH_OPEN',`Apertura RD$ ${openingAmount}`,auth,{branchId:session.branchId}); writeDb(db); wsEmitSyncRefresh(session.branchId);
    return send(res,201,{ok:true,message:'Caja abierta correctamente',data:{...session,summary:cashSessionSummary(db,session)}});
  }
  if(url.pathname==='/api/cash/close' && req.method==='POST'){
    const auth=getAuth(req,db); if(!auth) return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    db.cashSessions ||= [];
    const session=db.cashSessions.find(x=>Number(x.userId)===Number(auth.user.id)&&Number(x.branchId)===Number(auth.user.branchId||1)&&!x.closedAt);
    if(!session) return send(res,404,{ok:false,code:'CASH_NOT_OPEN',message:'No hay una caja abierta para este usuario'});
    const b=await readBody(req); const summary=cashSessionSummary(db,session); const closingAmount=Math.max(0,Number(b.closingAmount||0));
    session.closedAt=now(); session.closingAmount=closingAmount; session.note=String(b.note||'').trim(); session.summary={...summary}; session.difference=closingAmount-summary.expectedCash; session.updatedAt=now();
    auditAuth(db,'CASH_CLOSE',`Cierre · vendido RD$ ${summary.sold} · pagado RD$ ${summary.paid} · entrega banquero RD$ ${summary.bankerSettlement} · diferencia RD$ ${session.difference}`,auth,{branchId:session.branchId}); writeDb(db); wsEmitSyncRefresh(session.branchId);
    return send(res,200,{ok:true,message:'Caja cerrada correctamente',data:session});
  }
  if(url.pathname==='/api/cash/movements' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'reports:read'); if(!auth) return;
    const b=await readBody(req); const amount=Number(b.amount||0);
    if(!amount || amount<=0) return send(res,400,{ok:false,message:'Monto inválido'});
    const movement={id:uid(),type:b.type==='egreso'?'egreso':'ingreso',amount,concept:b.concept||'Movimiento de caja',branchId:Number(auth.user.branchId||1),userId:auth.user.id,createdAt:now()};
    db.cashMovements.unshift(movement); audit(db,'CASH_MOVEMENT',`${movement.type} RD$ ${movement.amount} ${movement.concept}`,auth.user.username); writeDb(db); return send(res,201,{ok:true,data:movement});
  }
  if(url.pathname==='/api/backups/export' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el administrador principal puede exportar la base completa'});
    const filename=`valeriofix_backup_${new Date().toISOString().slice(0,10)}.json`;
    auditAuth(db,'BACKUP_EXPORT',filename,auth); writeDb(db);
    res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Content-Disposition':'attachment; filename="'+filename+'"'});
    return res.end(JSON.stringify(db,null,2));
  }



  const verifyMatch=url.pathname.match(/^\/api\/tickets\/verify\/([^\/]+)$/);
  if(verifyMatch && req.method==='GET'){
    const auth=requirePermModule(req,res,db,'tickets:read','validar','No tienes permiso para validar tickets');if(!auth)return;
    const code=decodeURIComponent(verifyMatch[1]).trim().toUpperCase();
    const t=(db.tickets||[]).find(x=>String(x.code||'').toUpperCase()===code);
    if(!t) return send(res,404,{ok:false,message:'Ticket no encontrado',valid:false});
    if(!filterByBranchScope(auth,[t]).length)return send(res,403,{ok:false,code:'TICKET_OUT_OF_SCOPE',message:'Ticket fuera de tu banca o alcance',valid:false});
    const branch=db.branches.find(b=>b.id===t.branchId);
    const canPay=t.status==='GANADOR' && Number(t.prize||0)>Number(t.paidAmount||0);
    const ticketDate=ticketDateKey(t,db);
    const hasOfficialResults=(t.plays||[]).some(play=>(db.results||[]).some(result=>String(result.lotteryId)===String(play.lotteryId)&&String(result.date||'')===ticketDate));
    return send(res,200,{ok:true,valid:true,hasOfficialResults,data:{code:t.code,status:t.status,total:t.total,prize:t.prize||0,paidAmount:t.paidAmount||0,pendingPrize:Math.max(0,Number(t.prize||0)-Number(t.paidAmount||0)),canPay,branch:vf224StableBranchName(branch,t.branchId),createdAt:t.createdAt}});
  }

  if(url.pathname==='/api/customers' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'tickets:read'); if(!auth) return;
    refreshCustomerTotals(db); writeDb(db); return send(res,200,{ok:true,data:scopedCustomerList(db,auth)});
  }
  if(url.pathname==='/api/customers' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'sales:create'); if(!auth) return;
    const b=await readBody(req); const c=upsertCustomer(db,{...b,branchId:Number(b.branchId||auth.user.branchId||1),managedByUserId:isSubAdmin(auth)?auth.user.id:(auth.user.managedByUserId||null)}); if(!c) return send(res,400,{ok:false,message:'Escribe nombre o teléfono del cliente'});
    audit(db,'CUSTOMER_SAVE',`Cliente ${c.name}`,auth.user.username); writeDb(db); return send(res,200,{ok:true,data:c});
  }
  const customerDelete=url.pathname.match(/^\/api\/customers\/(\d+)$/);
  if(customerDelete && req.method==='DELETE'){
    const auth=requirePerm(req,res,db,'users:update'); if(!auth) return;
    const id=Number(customerDelete[1]); const c=(db.customers||[]).find(x=>Number(x.id)===id); if(!c) return send(res,404,{ok:false,message:'Cliente no encontrado'}); if(!scopedCustomerList(db,auth).some(x=>Number(x.id)===id)) return send(res,403,{ok:false,code:'CUSTOMER_OUT_OF_SCOPE',message:'Cliente fuera de su territorio'});
    let detached=0; for(const t of (db.tickets||[])){ if(Number(t.customerId)===id){t.customerId=null;detached++;} }
    db.customers=(db.customers||[]).filter(x=>Number(x.id)!==id);
    audit(db,'CUSTOMER_DELETE',`${c.name} · tickets históricos conservados ${detached}`,auth.user.username); writeDb(db); wsEmitSyncRefresh();
    return send(res,200,{ok:true,message:'Cliente eliminado. Los tickets históricos se conservaron.',data:{id,name:c.name,detachedTickets:detached}});
  }

  if(url.pathname==='/api/special-limits' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    return send(res,200,{ok:true,data:scopedSpecialLimits(db,auth),lotteries:db.lotteries,branches:filterByBranchScope(auth,db.branches||[],'id'),settings:effectiveSettingsForAuth(db,auth)});
  }
  if(url.pathname==='/api/special-limits' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    const b=await readBody(req); db.specialLimits ||= [];
    let ruleBranchId=b.branchId||'all'; if(!isSuperAdmin(auth)){ if(String(ruleBranchId)==='all') ruleBranchId=Number((scopedBranchIds(auth)||[])[0]||auth.user.branchId||1); if(!assertBranchScope(auth,db,ruleBranchId,res)) return; }
    const rule={id:uid(),name:b.name||'Límite especial',lotteryId:b.lotteryId||'all',branchId:ruleBranchId,type:b.type||'all',number:String(b.number||'').replace(/[^0-9]/g,''),maxAmount:Number(b.maxAmount||0),active:b.active!==false,managedByUserId:isSubAdmin(auth)?auth.user.id:null,createdAt:now(),createdBy:auth.user.username};
    db.specialLimits.unshift(rule); audit(db,'LIMIT_CREATE',JSON.stringify(rule),auth.user.username); writeDb(db); wsEmitSyncRefresh(); return send(res,201,{ok:true,data:rule});
  }
  const specialLimitPatch=url.pathname.match(/^\/api\/special-limits\/(\d+)$/);
  if(specialLimitPatch && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    const b=await readBody(req); const rule=(db.specialLimits||[]).find(x=>Number(x.id)===Number(specialLimitPatch[1]));
    if(!rule) return send(res,404,{ok:false,message:'Límite no encontrado'});
    if(!isSuperAdmin(auth)&&!scopedSpecialLimits(db,auth).some(x=>Number(x.id)===Number(rule.id))) return send(res,403,{ok:false,code:'LIMIT_OUT_OF_SCOPE',message:'Límite fuera de su territorio'});
    if(b.branchId!==undefined&&!isSuperAdmin(auth)&&!assertBranchScope(auth,db,b.branchId,res)) return;
    Object.assign(rule,b,{updatedAt:now(),updatedBy:auth.user.username}); audit(db,'LIMIT_UPDATE',JSON.stringify(rule),auth.user.username); writeDb(db); wsEmitSyncRefresh(); return send(res,200,{ok:true,data:rule});
  }

  if(url.pathname==='/api/master/location-audit' && req.method==='GET'){
    const auth=getAuth(req,db);
    if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});
    if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Administrador Master puede consultar ubicaciones'});
    const limit=Math.round(clampNumber(url.searchParams.get('limit'),1,500,100));
    return send(res,200,{ok:true,data:(db.locationAudit||[]).slice(0,limit),policy:geoPolicy(db.settings)});
  }

  if(url.pathname==='/api/settings' && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    const b=await readBody(req);
    if(isSubAdmin(auth)){
      const forbiddenVisual=Object.keys(b||{}).find(key=>VISUAL_DESIGN_SETTING_KEYS.has(key));
      if(forbiddenVisual) return send(res,403,{ok:false,code:'MASTER_DESIGN_ONLY',message:'Solo el Master puede modificar diseños visuales y asignarlos.'});
      const neededServices=requiredSettingsServiceKeys(b);
      const deniedService=neededServices.find(key=>!subAdminHasService(auth,key));
      if(deniedService) return subAdminDenied(res,deniedService);
      const clean=normalizeSubAdminWorkspaceSettings(b);
      const current=normalizeSubAdminWorkspaceSettings(auth.user.workspaceSettings||{});
      auth.user.workspaceSettings=mergeSettingsObjects(current,clean);
      auth.user.workspaceSettings=normalizeSubAdminWorkspaceSettings(auth.user.workspaceSettings);
      auth.user.workspaceSettings.updatedAt=undefined;
      bumpSettingsRevision(db);
      auditAuth(db,'SUBADMIN_WORKSPACE_SETTINGS_UPDATE','Configuración independiente del territorio actualizada',auth,{meta:{keys:Object.keys(clean)}});
      writeDb(db);
      const effective=effectiveSettingsForAuth(db,auth);
      const settingsSyncMeta={dataRevision:dataRevisionOf(db),settingsRevision:settingsRevisionOf(db),serverTime:now(),scopeUserId:auth.user.id,scopeBranchIds:scopedBranchIds(auth)||[]};
      wsNotifyAdmins('settings:update',{scopeUserId:auth.user.id,scopeBranchIds:scopedBranchIds(auth)||[],...settingsSyncMeta});
      for(const branchId of (scopedBranchIds(auth)||[])) wsEmitSyncRefresh(branchId);
      return send(res,200,{ok:true,data:effective,workspaceSettings:auth.user.workspaceSettings,...settingsSyncMeta});
    }
    if(!isSuperAdmin(auth)){
      for(const key of Object.keys(b)){
        if(SUPER_ONLY_SETTINGS_KEYS.has(key)) delete b[key];
      }
    }
    if(b.superPalePairs!==undefined){ db.settings.superPalePairs=normalizeSuperPalePairs(b.superPalePairs); delete b.superPalePairs; }
    if(b.superPaleBlockedPairs!==undefined){ db.settings.superPaleBlockedPairs=normalizeSuperPalePairs(b.superPaleBlockedPairs); delete b.superPaleBlockedPairs; }
    if(b.ticketPrintFontSize!==undefined){ b.ticketPrintFontSize = normalizeTicketPrintFontSize(b.ticketPrintFontSize); }
    if(b.ticketFontSizes!==undefined){
      db.settings.ticketFontSizes = mergeTicketFontSizesPatch(db.settings.ticketFontSizes, b.ticketFontSizes);
      delete b.ticketFontSizes;
    }
    ['salesPermissions','limits','screenPermissions','modulePermissions'].forEach(k=>{
      if(b[k] && typeof b[k]==='object' && !Array.isArray(b[k])){
        db.settings[k] = {...(db.settings[k]||{}), ...b[k]};
        delete b[k];
      }
    });
    db.settings = {...db.settings, ...b};
    db.settings.requireLocation=true;
    db.settings.locationRequiredForLogin=true;
    db.settings.locationRequiredForSales=true;
    db.settings.blockMockLocation=true;
    db.settings.locationMaxAccuracyMeters=Math.round(clampNumber(db.settings.locationMaxAccuracyMeters,25,5000,250));
    db.settings.locationMaxAgeSeconds=Math.round(clampNumber(db.settings.locationMaxAgeSeconds,15,600,120));
    db.settings.ticketFontSizes = normalizeTicketFontSizes(db.settings);
    db.settings.updatedAt=now(); db.settings.updatedBy=auth.user.username;
    bumpSettingsRevision(db);
    audit(db,'SETTINGS_UPDATE','Configuración actualizada',auth.user.username); writeDb(db);
    const settingsSyncMeta={dataRevision:dataRevisionOf(db),settingsRevision:settingsRevisionOf(db),serverTime:now()};
    wsNotifyPos('settings:update',{...posDesignWsPayload(db.settings),salesPermissions:db.settings.salesPermissions,limits:db.settings.limits,screenPermissions:db.settings.screenPermissions,requireLocation:true,locationMaxAccuracyMeters:db.settings.locationMaxAccuracyMeters,locationMaxAgeSeconds:db.settings.locationMaxAgeSeconds,blockMockLocation:true,ticketPrintFontSize:db.settings.ticketPrintFontSize,ticketFontSizes:db.settings.ticketFontSizes,...settingsSyncMeta});
    wsNotifyAdmins('settings:update',{...posDesignWsPayload(db.settings),salesPermissions:db.settings.salesPermissions,limits:db.settings.limits,screenPermissions:db.settings.screenPermissions,...settingsSyncMeta});
    wsEmitSyncRefresh();
    return send(res,200,{ok:true,data:db.settings,...settingsSyncMeta});
  }




  // V185: análisis integral y limpieza general segura (solo Master).
  if(url.pathname==='/api/master/system-analysis' && req.method==='GET'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede analizar el sistema'});return send(res,200,{ok:true,data:systemLogicAnalysis(db)});
  }
  if(url.pathname==='/api/master/system-analysis/repair' && req.method==='POST'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede reparar el sistema'});const b=await readBody(req);if(!verifyPassword(String(b.password||''),auth.user.password))return send(res,401,{ok:false,code:'BAD_MASTER_PASSWORD',message:'Contraseña Master incorrecta'});const backup=createBackupSnapshot(db,{prefix:'pre-safe-repair-v185'});const report=repairSafeSystemLogic(db,auth);audit(db,'SYSTEM_SAFE_REPAIR',`Sesiones ${report.repaired.expiredSessions} · duplicados ${report.repaired.duplicateResultsRemoved} · fuentes ${report.repaired.sourcesDeactivated}`,auth.user.username);db.recoveryLog ||= [];db.recoveryLog.unshift({id:uid(),type:'SYSTEM_SAFE_REPAIR',backup:backup.name,sha256:backup.sha256,actor:auth.user.username,report:report.repaired,createdAt:now()});writeDb(db);wsEmitSyncRefresh();return send(res,200,{ok:true,message:'Reparaciones seguras aplicadas',backup:{name:backup.name,sha256:backup.sha256},data:report});
  }
  if(url.pathname==='/api/master/system-clean/preview' && req.method==='POST'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede limpiar el sistema'});const b=await readBody(req);const selection=normalizeSystemCleanSelection(b.selection);if(!selection.length)return send(res,400,{ok:false,message:'Seleccione al menos una categoría'});for(const [k,v] of systemCleanPreviewCache)if(Date.now()-Number(v.createdMs||0)>SYSTEM_CLEAN_PREVIEW_TTL_MS)systemCleanPreviewCache.delete(k);const token=crypto.randomBytes(24).toString('hex');const fingerprint=crypto.createHash('sha256').update(JSON.stringify(selection)).digest('hex');systemCleanPreviewCache.set(token,{createdMs:Date.now(),userId:auth.user.id,sessionId:auth.session.id,fingerprint,selection});return send(res,200,{ok:true,previewToken:token,expiresInSeconds:300,selection,counts:systemCleanCounts(db,selection),confirmationPhrase:SYSTEM_CLEAN_CONFIRM_PHRASE,preserved:['Contraseña y usuario del Master actual','Roles y permisos esenciales','Catálogo de loterías y horarios','Diseños visuales y configuración del POS/APK','Backups locales']});
  }
  if(url.pathname==='/api/master/system-clean/execute' && req.method==='POST'){
    const auth=getAuth(req,db);if(!auth)return send(res,401,{ok:false,message:'Sesión inválida o vencida'});if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede limpiar el sistema'});const b=await readBody(req),cached=systemCleanPreviewCache.get(String(b.previewToken||''));if(!cached||Date.now()-Number(cached.createdMs||0)>SYSTEM_CLEAN_PREVIEW_TTL_MS)return send(res,409,{ok:false,code:'CLEAN_PREVIEW_EXPIRED',message:'La preparación venció. Revise nuevamente lo que se va a borrar'});if(Number(cached.userId)!==Number(auth.user.id)||String(cached.sessionId)!==String(auth.session.id))return send(res,403,{ok:false,message:'La preparación pertenece a otra sesión'});if(String(b.confirmation||'').trim()!==SYSTEM_CLEAN_CONFIRM_PHRASE)return send(res,400,{ok:false,code:'CONFIRMATION_MISMATCH',message:`Escriba exactamente: ${SYSTEM_CLEAN_CONFIRM_PHRASE}`});if(!verifyPassword(String(b.password||''),auth.user.password))return send(res,401,{ok:false,code:'BAD_MASTER_PASSWORD',message:'Contraseña Master incorrecta'});const selection=normalizeSystemCleanSelection(b.selection),fingerprint=crypto.createHash('sha256').update(JSON.stringify(selection)).digest('hex');if(fingerprint!==cached.fingerprint)return send(res,409,{ok:false,message:'La selección cambió. Prepare la limpieza nuevamente'});systemCleanPreviewCache.delete(String(b.previewToken));const backup=createBackupSnapshot(db,{prefix:'pre-system-clean-v185'});const clean=applySystemClean(db,selection,auth);db.recoveryLog ||= [];db.recoveryLog.unshift({id:uid(),type:'SYSTEM_CLEAN',selection,removed:clean.removed,backup:backup.name,sha256:backup.sha256,actor:auth.user.username,createdAt:now()});audit(db,'SYSTEM_CLEAN',`Categorías ${selection.join(', ')} · backup ${backup.name}`,auth.user.username);writeDb(db);for(const userId of clean.loggedOutUserIds)wsEmitForceLogout({userId,message:'El Master realizó una limpieza general del sistema.',code:'SYSTEM_CLEAN'});wsBroadcast('sync:refresh',{source:'system-clean'});return send(res,200,{ok:true,message:'Limpieza completada correctamente',selection,removed:clean.removed,backup:{name:backup.name,sha256:backup.sha256},analysis:systemLogicAnalysis(db)});
  }

  // V185: la vista en vivo crea el token de confirmación usando exactamente la misma lectura mostrada.
  if(url.pathname==='/api/result-sources/live-view' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:read');if(!auth)return;const b=await readBody(req);if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede confirmar resultados desde URL'});const checked=validatePublicSourceUrl(b.url||b.draft?.url);if(!checked.ok)return send(res,400,{ok:false,message:checked.message});let fetched;try{fetched=await fetchText(checked.url,12000)}catch(e){return send(res,502,{ok:false,message:'No pude abrir la página: '+String(e?.message||e)})}if(!fetched.ok)return send(res,502,{ok:false,message:'La página respondió HTTP '+fetched.status,status:fetched.status});const draft=normalizeResultSourceConfig({...b.draft,url:checked.url,name:b.draft?.name||'Vista URL'},b.draft||{});let parsed;try{const clone=JSON.parse(JSON.stringify(db));clone.__vfPreview=true;parsed=draft.type==='dgii-rd'?collectDgiiPreviewCandidates(clone,JSON.parse(fetched.text),draft):parseSourcePayload(clone,fetched.text,draft)}catch(e){parsed={results:[],rejected:[{row:0,reason:'No se pudo detectar automáticamente: '+String(e?.message||e),evidence:''}],totalRows:0}}const preview={ok:true,source:draft,contentHash:crypto.createHash('sha256').update(fetched.text).digest('hex'),status:fetched.status,contentType:fetched.contentType,candidates:(parsed.results||[]).map(publicPreviewCandidate),rejected:(parsed.rejected||[]).slice(0,80),totalRows:Number(parsed.totalRows||0),previewText:stripMarkup(fetched.text).slice(0,2500)};const cached=cacheSourcePreview(db,preview,auth);writeDb(db,{bumpRevision:false});return send(res,200,{ok:true,url:checked.url,status:fetched.status,contentType:fetched.contentType,fetchedAt:now(),html:sanitizeLiveSourceHtml(fetched.text,checked.url,fetched.contentType),textPreview:preview.previewText,candidates:cached.candidates,rejected:cached.rejected,totalRows:cached.totalRows,previewToken:cached.previewToken,expiresInSeconds:cached.expiresInSeconds});
  }
  if(url.pathname==='/api/result-sources/preview' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede aceptar configuraciones de fuentes'});const b=await readBody(req);const preview=await buildSourcePreview(db,normalizeResultSourceConfig(b,b),auth);writeDb(db,{bumpRevision:false});return send(res,preview.ok?200:400,preview);
  }
  if(url.pathname==='/api/result-sources' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede crear y activar fuentes'});const b=await readBody(req);if(!String(b.name||'').trim())return send(res,400,{ok:false,message:'Nombre requerido'});db.resultSources ||= [];const draft=normalizeResultSourceConfig(b,b);const dup=db.resultSources.find(x=>String(x.name||'').trim().toLowerCase()===draft.name.toLowerCase()&&String(x.url||'').trim()===draft.url);if(dup)return send(res,409,{ok:false,message:'Ya existe una fuente con ese nombre y URL',data:dup});let approved=null;if(b.previewToken){approved=await verifySourcePreview(db,draft,b.previewToken,auth);if(!approved.ok)return send(res,409,approved)}const source={...draft,id:uid(),active:!!approved,mappingApprovedAt:approved?now():null,mappingApprovedBy:approved?auth.user.username:'',createdAt:now()};let sync=null;if(approved){const prepared=prepareMasterConfirmedCandidates(db,b.approvedCandidates,source,approved,auth);if(!prepared.ok)return send(res,400,{ok:false,message:prepared.message,rejected:prepared.rejected});db.resultSources.unshift(source);sync=importMasterConfirmedCandidates(db,source,prepared,auth.user);db.settings.lastResultSyncAt=now()}else db.resultSources.unshift(source);audit(db,'RESULT_SOURCE_CREATE',`Fuente ${source.name} · ${approved?'premios confirmados por Master':'borrador'}`,auth.user.username);writeDb(db);if(sync){wsNotifyPos('results:update',{sourceId:source.id,imported:Number(sync.imported||0),conflicts:Number(sync.conflicts||0),rejected:Number(sync.rejected||0),touched:Number(sync.touched||0)});wsEmitSyncRefresh()}return send(res,201,{ok:true,data:source,sync,needsPreview:!approved,message:approved?'Fuente activada con los premios confirmados':'Fuente guardada como borrador'});
  }
  const sourcePreviewV185=url.pathname.match(/^\/api\/result-sources\/([^/]+)\/preview$/);
  if(sourcePreviewV185 && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede aceptar configuraciones de fuentes'});const current=(db.resultSources||[]).find(x=>String(x.id)===String(sourcePreviewV185[1]));if(!current)return send(res,404,{ok:false,message:'Fuente no encontrada'});const b=await readBody(req);const draft=normalizeResultSourceConfig({...current,...b,id:current.id},current);const preview=await buildSourcePreview(db,draft,auth);writeDb(db,{bumpRevision:false});return send(res,preview.ok?200:400,preview);
  }
  const sourceAcceptV185=url.pathname.match(/^\/api\/result-sources\/([^/]+)\/accept-preview$/);
  if(sourceAcceptV185 && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede aceptar números y configuración'});const source=(db.resultSources||[]).find(x=>String(x.id)===String(sourceAcceptV185[1]));if(!source)return send(res,404,{ok:false,message:'Fuente no encontrada'});const b=await readBody(req),draft=normalizeResultSourceConfig({...source,...(b.patch||{}),id:source.id},source),approved=await verifySourcePreview(db,draft,b.previewToken,auth);if(!approved.ok)return send(res,409,approved);const prepared=prepareMasterConfirmedCandidates(db,b.approvedCandidates,draft,approved,auth);if(!prepared.ok)return send(res,400,{ok:false,message:prepared.message,rejected:prepared.rejected});Object.assign(source,draft,{active:true,mappingApprovedAt:now(),mappingApprovedBy:auth.user.username,updatedAt:now()});const sync=importMasterConfirmedCandidates(db,source,prepared,auth.user);db.settings.lastResultSyncAt=now();audit(db,'RESULT_SOURCE_PREVIEW_ACCEPT',`Fuente ${source.name} · confirmados ${prepared.results.length} · rechazados ${prepared.rejected.length}`,auth.user.username);writeDb(db);wsNotifyPos('results:update',{sourceId:source.id,imported:Number(sync.imported||0),conflicts:Number(sync.conflicts||0),rejected:Number(sync.rejected||0),touched:Number(sync.touched||0)});wsEmitSyncRefresh();return send(res,200,{ok:true,data:source,sync,previewSummary:{candidates:prepared.results.length,rejected:prepared.rejected.length}});
  }

  if(url.pathname==='/api/result-sources' && req.method==='GET'){
    if(!requirePerm(req,res,db,'resultSources:read')) return;
    return send(res,200,{ok:true,data:db.resultSources||[]});
  }
  if(url.pathname==='/api/result-sources/live-view' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:read');if(!auth)return;const b=await readBody(req);const checked=validatePublicSourceUrl(b.url||b.draft?.url);if(!checked.ok)return send(res,400,{ok:false,message:checked.message});let fetched;try{fetched=await fetchText(checked.url,12000)}catch(e){return send(res,502,{ok:false,message:'No pude abrir la página: '+String(e?.message||e)})}if(!fetched.ok)return send(res,502,{ok:false,message:'La página respondió HTTP '+fetched.status,status:fetched.status});let candidates=[],rejected=[],totalRows=0;try{const draft=normalizeResultSourceConfig({...b.draft,url:checked.url,name:b.draft?.name||'Vista URL'},b.draft||{}),clone=JSON.parse(JSON.stringify(db));const parsed=draft.type==='dgii-rd'?collectDgiiPreviewCandidates(clone,JSON.parse(fetched.text),draft):parseSourcePayload(clone,fetched.text,draft);candidates=parsed.results.map(publicPreviewCandidate);rejected=parsed.rejected.slice(0,80);totalRows=parsed.totalRows}catch(e){rejected=[{row:0,reason:'No se pudo detectar automáticamente: '+String(e?.message||e),evidence:''}]}return send(res,200,{ok:true,url:checked.url,status:fetched.status,contentType:fetched.contentType,fetchedAt:now(),html:sanitizeLiveSourceHtml(fetched.text,checked.url,fetched.contentType),textPreview:stripMarkup(fetched.text).slice(0,2500),candidates,rejected,totalRows});
  }
  if(url.pathname==='/api/result-sources/preview' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede aceptar configuraciones de fuentes'});const b=await readBody(req);const preview=await buildSourcePreview(db,normalizeResultSourceConfig(b,b),auth);writeDb(db,{bumpRevision:false});return send(res,preview.ok?200:400,preview);
  }
  if(url.pathname==='/api/result-sources' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;const b=await readBody(req);if(!String(b.name||'').trim())return send(res,400,{ok:false,message:'Nombre requerido'});db.resultSources ||= [];const draft=normalizeResultSourceConfig(b,b);const dup=db.resultSources.find(x=>String(x.name||'').trim().toLowerCase()===draft.name.toLowerCase()&&String(x.url||'').trim()===draft.url);if(dup)return send(res,409,{ok:false,message:'Ya existe una fuente con ese nombre y URL',data:dup});
    let approved=null;if(b.previewToken){if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede aceptar la vista previa'});approved=await verifySourcePreview(db,draft,b.previewToken,auth);if(!approved.ok)return send(res,409,approved)}
    const source={...draft,id:uid(),active:!!approved,mappingApprovedAt:approved?now():null,mappingApprovedBy:approved?auth.user.username:'',createdAt:now()};db.resultSources.unshift(source);const sync=approved?await synchronizeSingleResultSource(db,source,auth.user):null;db.settings.lastResultSyncAt=approved?now():(db.settings.lastResultSyncAt||null);audit(db,'RESULT_SOURCE_CREATE',`Fuente ${source.name} · ${approved?'vista previa aceptada':'guardada como borrador'}`,auth.user.username);writeDb(db);if(sync){wsNotifyPos('results:update',{sourceId:source.id,imported:Number(sync.imported||0),conflicts:Number(sync.conflicts||0),rejected:Number(sync.rejected||0),touched:Number(sync.touched||0)});wsEmitSyncRefresh()}return send(res,201,{ok:true,data:source,sync,needsPreview:!approved,message:approved?'Fuente aceptada, activada y sincronizada':'Fuente guardada como borrador. Genere la vista previa para activarla'});
  }
  if(url.pathname==='/api/result-sources/test' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;const b=await readBody(req);const preview=await buildSourcePreview(db,normalizeResultSourceConfig(b,b),auth);writeDb(db,{bumpRevision:false});return send(res,preview.ok?200:400,preview);
  }
  if(url.pathname==='/api/results/import-demo' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'results:create'); if(!auth) return;
    if(RUNTIME_ENV==='production') return send(res,403,{ok:false,code:'DEMO_RESULTS_DISABLED',message:'Los resultados demo están desactivados en producción para impedir números falsos.'});
    const today=systemDateKey(now(),db);
    const lot=db.lotteries.find(l=>l.active) || db.lotteries[0];
    if(!lot) return send(res,400,{ok:false,message:'No hay loterías configuradas'});
    const result={id:uid(),lotteryId:lot.id,lottery:lot.name,date:today,first:'12',second:'34',third:'56',source:'api-demo',createdAt:now(),userId:auth.user.id};
    const up=upsertOfficialResult(db,result,auth.user.username);
    audit(db,'RESULT_IMPORT_DEMO',`${result.lottery} ${today} · ${up.action}`,auth.user.username); writeDb(db);
    return send(res,201,{ok:up.ok!==false,data:up.result||result,touched:Number(up.touched||0),action:up.action,conflict:up.conflict||false});
  }

  if(url.pathname==='/api/results/import-sources' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'results:create'); if(!auth) return;
    const sources=(db.resultSources||[]).filter(source=>source.active&&(source.requirePreviewApproval===false||source.mappingApprovedAt)).sort((a,b)=>Number(a.priority||1)-Number(b.priority||1));
    if(!sources.length) return send(res,400,{ok:false,message:'No hay fuentes activas configuradas'});
    const run=await importFromSourcesWithFallback(db,sources,auth.user);
    db.settings.lastResultSyncAt=now();
    audit(db,'RESULT_IMPORT_SOURCES',`Fuentes ${run.usedSourceName||'ninguna'} · nuevos ${run.imported} · corregidos ${run.corrected} · conflictos ${run.conflicts} · tickets ${run.touched}`,auth.user.username);
    writeDb(db);
    wsNotifyPos('results:update',{imported:run.imported,corrected:run.corrected,conflicts:run.conflicts,touched:run.touched});
    wsNotifyAdmins('sync:refresh',{source:'result-sources',...run});
    wsEmitSyncRefresh();
    return send(res,run.ok?200:502,{ok:run.ok,...run,lastResultSyncAt:db.settings.lastResultSyncAt});
  }
  if(url.pathname==='/api/results/cleanup-orphans' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update'); if(!auth) return;
    const cleanup=cleanupOrphanResults(db,auth.user.username);
    audit(db,'RESULT_ORPHAN_CLEANUP',`Encontrados ${cleanup.found} · eliminados ${cleanup.removedResults} · protegidos ${cleanup.protectedPaidResults} · loterías ${cleanup.removedLotteries}`,auth.user.username);
    writeDb(db);wsNotifyPos('results:update',{cleanup});wsNotifyAdmins('sync:refresh',{source:'orphan-cleanup',cleanup});wsEmitSyncRefresh();
    return send(res,200,{ok:true,message:'Limpieza de resultados fantasma terminada',cleanup});
  }
  const sourcePreview=url.pathname.match(/^\/api\/result-sources\/([^/]+)\/preview$/);
  if(sourcePreview && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede aceptar configuraciones de fuentes'});const current=(db.resultSources||[]).find(x=>String(x.id)===String(sourcePreview[1]));if(!current)return send(res,404,{ok:false,message:'Fuente no encontrada'});const b=await readBody(req);const draft=normalizeResultSourceConfig({...current,...b,id:current.id},current);const preview=await buildSourcePreview(db,draft,auth);writeDb(db,{bumpRevision:false});return send(res,preview.ok?200:400,preview);
  }
  const sourceAccept=url.pathname.match(/^\/api\/result-sources\/([^/]+)\/accept-preview$/);
  if(sourceAccept && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede aceptar números y configuración'});const source=(db.resultSources||[]).find(x=>String(x.id)===String(sourceAccept[1]));if(!source)return send(res,404,{ok:false,message:'Fuente no encontrada'});const b=await readBody(req);const draft=normalizeResultSourceConfig({...source,...(b.patch||{}),id:source.id},source);const approved=await verifySourcePreview(db,draft,b.previewToken,auth);if(!approved.ok)return send(res,409,approved);Object.assign(source,draft,{active:true,mappingApprovedAt:now(),mappingApprovedBy:auth.user.username,updatedAt:now()});const sync=await synchronizeSingleResultSource(db,source,auth.user);db.settings.lastResultSyncAt=now();audit(db,'RESULT_SOURCE_PREVIEW_ACCEPT',`Fuente ${source.name} · candidatos ${approved.candidates.length} · bloqueados ${approved.rejected.length}`,auth.user.username);writeDb(db);wsNotifyPos('results:update',{sourceId:source.id,imported:Number(sync.imported||0),conflicts:Number(sync.conflicts||0),rejected:Number(sync.rejected||0),touched:Number(sync.touched||0)});wsEmitSyncRefresh();return send(res,sync.ok===false?502:200,{ok:sync.ok!==false,data:source,sync,previewSummary:{candidates:approved.candidates.length,rejected:approved.rejected.length}});
  }
  const sourceSync=url.pathname.match(/^\/api\/result-sources\/([^/]+)\/sync$/);
  if(sourceSync && req.method==='POST'){
    const auth=requirePerm(req,res,db,'resultSources:update'); if(!auth) return;
    const source=(db.resultSources||[]).find(item=>String(item.id)===String(sourceSync[1]));
    if(!source) return send(res,404,{ok:false,message:'Fuente no encontrada'});
    if(source.active===false) return send(res,400,{ok:false,message:'Active la fuente antes de sincronizarla'});
    if(source.requirePreviewApproval!==false&&!source.mappingApprovedAt) return send(res,409,{ok:false,code:'SOURCE_PREVIEW_REQUIRED',message:'La fuente necesita vista previa y aprobación Master'});
    const sync=await synchronizeSingleResultSource(db,source,auth.user);
    db.settings.lastResultSyncAt=now();
    audit(db,'RESULT_SOURCE_SYNC',`Fuente ${source.name} · nuevos ${Number(sync.imported||0)} · corregidos ${Number(sync.corrected||0)} · conflictos ${Number(sync.conflicts||0)}`,auth.user.username);
    writeDb(db);wsNotifyPos('results:update',{sourceId:source.id,imported:Number(sync.imported||0),corrected:Number(sync.corrected||0),conflicts:Number(sync.conflicts||0),touched:Number(sync.touched||0)});wsEmitSyncRefresh();
    return send(res,sync.ok===false?502:200,{ok:sync.ok!==false,data:source,sync,lastResultSyncAt:db.settings.lastResultSyncAt});
  }
  const sourcePatch=url.pathname.match(/^\/api\/result-sources\/([^/]+)$/);
  if(sourcePatch && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'resultSources:update');if(!auth)return;const id=sourcePatch[1],b=await readBody(req);const source=(db.resultSources||[]).find(item=>String(item.id)===String(id));if(!source)return send(res,404,{ok:false,message:'Fuente no encontrada'});const before=sourceConfigFingerprint(source);const next=normalizeResultSourceConfig({...source,...b,id:source.id},source);const after=sourceConfigFingerprint(next);const configChanged=before!==after;Object.assign(source,next,{id:source.id,updatedAt:now()});if(configChanged){source.active=false;source.mappingApprovedAt=null;source.mappingApprovedBy='';source.lastStatus='PENDIENTE_PREVIEW';source.lastError='Configuración modificada: requiere vista previa Master'}else if(b.active!==undefined){if(b.active===true&&!source.mappingApprovedAt)return send(res,409,{ok:false,code:'SOURCE_PREVIEW_REQUIRED',message:'Genere y acepte una vista previa antes de activar'});source.active=b.active===true}audit(db,'RESULT_SOURCE_UPDATE',`Fuente ${source.name} · ${configChanged?'pendiente de vista previa':'actualización operativa'}`,auth.user.username);writeDb(db);wsEmitSyncRefresh();return send(res,200,{ok:true,data:source,needsPreview:configChanged,message:configChanged?'Cambios guardados. Revise la vista previa para activar':'Fuente actualizada'});
  }
  if(sourcePatch && req.method==='DELETE'){
    const auth=requirePerm(req,res,db,'resultSources:update'); if(!auth) return;
    const id=sourcePatch[1];
    const index=(db.resultSources||[]).findIndex(source=>String(source.id)===String(id));
    if(index===-1) return send(res,404,{ok:false,message:'Fuente no encontrada'});
    const [removed]=db.resultSources.splice(index,1);
    const cleanup=cleanupDeletedResultSource(db,removed,auth.user.username);
    audit(db,'RESULT_SOURCE_DELETE',`Fuente ${removed.name} · resultados eliminados ${cleanup.removedResults} · protegidos ${cleanup.protectedPaidResults} · loterías eliminadas ${cleanup.removedLotteries}`,auth.user.username);
    writeDb(db);
    wsNotifyPos('results:update',{sourceDeletedId:removed.id,cleanup});
    wsNotifyAdmins('sync:refresh',{source:'result-source-delete',sourceId:removed.id,cleanup});
    wsEmitSyncRefresh();
    return send(res,200,{ok:true,message:'Fuente eliminada y datos huérfanos limpiados',removed,cleanup});
  }

  if(url.pathname==='/api/reports/summary' && req.method==='GET'){
    if(!requirePerm(req,res,db,'reports:read')) return;
    const sold=db.tickets.reduce((a,t)=>a+ticketSold(t),0); const prizes=db.tickets.reduce((a,t)=>a+ticketPrize(t),0); const paid=db.payments.reduce((a,p)=>a+Number(p.amount||0),0);
    return send(res,200,{ok:true,data:{sold,prizes,paid,balance:sold-paid,pendingPrizes:prizes-paid,tickets:db.tickets.length,results:db.results.length,payments:db.payments.length}});
  }


  if(url.pathname==='/api/sync/ws-info' && req.method==='GET'){
    return send(res,200,{ok:true,data:{wsEnabled:true,wsPath:'/ws',version:db.meta?.version||'1.0.68',serverTime:now()}});
  }
  if(url.pathname==='/api/sync/ws-stats' && req.method==='GET'){
    if(!requirePerm(req,res,db,'sync:admin')) return;
    return send(res,200,{ok:true,data:wsStats()});
  }
  if(url.pathname==='/api/apk/release' && req.method==='GET'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,200,{ok:true,data:currentApkRelease(db.settings)});
    if(!hasPerm(auth,'settings:update') && !hasPerm(auth,'devices:read')) return send(res,403,{ok:false,message:'No tienes permiso para esta acción'});
    return send(res,200,{ok:true,data:currentApkRelease(db.settings)});
  }
  if(url.pathname==='/api/apk/release' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,message:'Solo el administrador principal puede publicar versiones APK'});
    const b=await readBody(req);
    const version=String(b.version||'').trim();
    const urlFile=String(b.url||'').trim();
    if(!version) return send(res,400,{ok:false,message:'Versión requerida'});
    if(!urlFile) return send(res,400,{ok:false,message:'URL de APK requerida'});
    db.settings.apkRelease={version,url:urlFile,notes:String(b.notes||''),mandatory:!!b.mandatory,publishedAt:now(),publishedBy:auth.user.username};
    if(compareVersions(version,db.settings.minimumApkVersion)>0 && b.setMinimum===true) db.settings.minimumApkVersion=version;
    audit(db,'APK_RELEASE_PUBLISH',`${version} ${urlFile}`,auth.user.username);
    writeDb(db);
    wsNotifyPos('apk:update',{release:db.settings.apkRelease,message:'Nueva versión APK disponible'});
    wsNotifyAdmins('apk:update',{release:db.settings.apkRelease});
    return send(res,200,{ok:true,data:db.settings.apkRelease});
  }
  if(url.pathname==='/api/apk/release/notify' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'apk:remote-block'); if(!auth) return;
    const b=await readBody(req);
    const rel=currentApkRelease(db.settings);
    if(!rel.version) return send(res,400,{ok:false,message:'No hay versión publicada'});
    const payload={release:rel,message:String(b.message||'Nueva actualización requerida por el administrador'),force:!!b.force};
    wsNotifyPos('apk:update',payload);
    if(payload.force) wsNotifyPos('force_logout',{message:payload.message,code:'APK_UPDATE_REQUIRED'});
    audit(db,'APK_RELEASE_NOTIFY',`${rel.version} force=${payload.force}`,auth.user.username);
    return send(res,200,{ok:true,data:payload});
  }

  // LIZLOTTERY_R47_H2_SYNC_HARDWARE_FORWARDING
  if(url.pathname==='/api/sync/status' && req.method==='GET'){
    const {device, code:deviceCode, legacyFallback}=resolveSyncDeviceV189(db,req,url.searchParams.get('device')||url.searchParams.get('deviceCode')||'');
    const onlineSinceMinutes = (db.devices||[]).filter(d=>d.lastSeenAt && (Date.now()-new Date(d.lastSeenAt).getTime()) < 1000*60*5).length;
    const auth=getAuth(req,db);
    const timeBlock=timeSyncBlockReason(db,req,{},!!deviceCode,auth); if(timeBlock) return send(res,409,timeBlock);
    const block=auth?sessionBlockReason(db,auth,deviceCode,req.headers['x-hardware-id']||''):null;
    if(block) return send(res,403,{ok:false,forceLogout:true,authorized:false,...block,data:{serverTime:now(),device:device||null,adminActive:adminPanelActive()}});
    return send(res,200,{ok:true,data:{serverTime:now(),version:db.meta?.version||BUILD_VERSION,adminActive:adminPanelActive(),requiresAdminLogin:false,offlineSalesEnabled:!!db.settings.offlineSalesEnabled,device:device||null,authorized:device?device.authorized&&!device.blocked&&device.linked!==false:!db.settings.requireAuthorizedDevice,onlineDevices:onlineSinceMinutes,wsClients:wsStats().total,lastSyncAt:db.settings.lastSyncAt||null,forceLogout:false,wsEnabled:true,wsPath:'/ws',dataRevision:dataRevisionOf(db),settingsRevision:settingsRevisionOf(db),resultRevision:resultRevisionOf(db),systemTimeZone:utcOffsetLabel(systemUtcOffsetMinutes(db)),systemUtcOffsetMinutes:systemUtcOffsetMinutes(db),timeSync:timeSyncPayload(db,req,{}),legacyDeviceFallback:!!legacyFallback,resultSync:resultSyncStatus(db)}});
  }

  if(url.pathname==='/api/sync/revision' && req.method==='GET'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,401,{ok:false,message:'Sin sesión'});
    return send(res,200,{ok:true,data:{dataRevision:dataRevisionOf(db),settingsRevision:settingsRevisionOf(db),resultRevision:resultRevisionOf(db),syncToken:`${dataRevisionOf(db)}-${settingsRevisionOf(db)}-${resultRevisionOf(db)}`,posUiVersion:posUiVersion(),serverTime:now()}});
  }

  if(url.pathname==='/api/sync/admin-apk' && req.method==='GET'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,401,{ok:false,code:'SYNC_AUTH_REQUIRED',message:'La sincronización requiere una sesión válida'});
    const {device, code, legacyFallback}=resolveSyncDeviceV189(db,req,url.searchParams.get('deviceCode')||url.searchParams.get('device')||'');
    const timeBlock=timeSyncBlockReason(db,req,{},!!code,auth); if(timeBlock) return send(res,409,timeBlock);
    const block=sessionBlockReason(db,auth,code,req.headers['x-hardware-id']||'');if(block) return send(res,403,{ok:false,forceLogout:true,...block});
    if(db.settings.requireAuthorizedDevice && code && (!device || !device.authorized || device.blocked || device.linked===false)) return send(res,403,{ok:false,forceLogout:true,message:'APK/POS no autorizado o bloqueado'});
    if(device){device.lastSeenAt=now();device.ip=req.socket.remoteAddress||device.ip||'';}
    db.settings.lastSyncAt=now();writeDb(db,{bumpRevision:false});
    const payload=buildSyncPayloadV189(db,auth,device,req,{resultDays:Number(url.searchParams.get('resultDays')||45),resultLimit:Number(url.searchParams.get('resultLimit')||1000),ticketLimit:Number(url.searchParams.get('ticketLimit')||250)});payload.legacyDeviceFallback=!!legacyFallback;
    return send(res,200,{ok:true,data:payload});
  }
  if(url.pathname==='/api/settings/screen-permissions' && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    const b=await readBody(req); db.settings.screenPermissions ||= {resumen:true,detalle:true};
    if(b.resumen!==undefined) db.settings.screenPermissions.resumen=!!b.resumen;
    if(b.detalle!==undefined) db.settings.screenPermissions.detalle=!!b.detalle;
    bumpSettingsRevision(db); audit(db,'SCREEN_PERMISSIONS',JSON.stringify(db.settings.screenPermissions),auth.user.username); writeDb(db); wsEmitSyncRefresh();
    return send(res,200,{ok:true,data:db.settings.screenPermissions,dataRevision:dataRevisionOf(db),settingsRevision:settingsRevisionOf(db),serverTime:now()});
  }
  if(url.pathname==='/api/results/auto-rd-status' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'results:read'); if(!auth) return;
    const active=(db.resultSources||[]).filter(s=>s.active).sort((a,b)=>Number(a.priority||1)-Number(b.priority||1));
    const runtime=resultSyncStatus(db);
    return send(res,200,{ok:true,data:{...runtime,enabled:db.settings.resultAutoSyncEnabled!==false,intervalSeconds:Number(db.settings.autoImportEverySeconds||30),intervalMinutes:Number(db.settings.autoImportEveryMinutes||0.5),activeSources:active.map(s=>({id:s.id,name:s.name,type:s.type,priority:Number(s.priority||1),lastStatus:s.lastStatus||'—',lastRunAt:s.lastRunAt||null,lastImported:Number(s.lastImported||0),lastError:s.lastError||''})),activeSourceCount:active.length,lastResultSyncAt:db.settings.lastResultSyncAt||null,mode:active.length?'FUENTES_BACKEND':'SIN_FUENTES',serverTime:now()}});
  }
  if(url.pathname==='/api/results/import-rd' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'results:create'); if(!auth) return;
    let imported=0,corrected=0,conflicts=0,touched=0,details=[]; let usedSourceName=null;
    const activeSources=(db.resultSources||[]).filter(s=>s.active).sort((a,b)=>Number(a.priority||1)-Number(b.priority||1));
    if(activeSources.length){
      const run=await importFromSourcesWithFallback(db,activeSources,auth.user);
      imported=run.imported; corrected=run.corrected; conflicts=run.conflicts; touched=run.touched; details=run.details; usedSourceName=run.usedSourceName;
      if(!run.ok){db.settings.lastResultSyncAt=now();audit(db,'RESULTS_AUTO_RD_ERROR','Ninguna fuente activa entregó resultados reconocibles',auth.user.username);writeDb(db);return send(res,502,{ok:false,code:'ALL_RESULT_SOURCES_FAILED',message:'Ninguna fuente activa entregó resultados reconocibles. Revise Fuentes de resultados.',imported:0,corrected:0,conflicts:0,touched:0,details,lastResultSyncAt:db.settings.lastResultSyncAt});}
    } else {
      db.settings.lastResultSyncAttemptAt=now();db.settings.lastResultSyncError='No hay fuentes activas y aprobadas';db.settings.resultSyncState='waiting-source';
      writeDb(db,{bumpRevision:false});
      wsEmitSyncRefresh(null,db,{source:'manual-source-sync',usedSourceName:null});
      return send(res,409,{ok:false,code:'NO_ACTIVE_RESULT_SOURCES',message:'No hay fuentes activas y aprobadas. Configure y acepte una vista previa antes de sincronizar.',imported:0,corrected:0,conflicts:0,touched:0,details:[]});
    }
    db.settings.lastResultSyncAt=now();db.settings.lastResultSyncAttemptAt=db.settings.lastResultSyncAt;db.settings.lastResultSyncError='';db.settings.lastResultSourceUsed=String(usedSourceName||'');db.settings.resultSyncState='ok'; audit(db,'RESULTS_AUTO_RD',`Fuente ${usedSourceName||'sin fuente reconocida'} · nuevos ${imported} · corregidos ${corrected} · conflictos ${conflicts} · tickets ${touched}`,auth.user.username); writeDb(db); wsNotifyPos('results:update',{imported,corrected,conflicts,touched,dataRevision:dataRevisionOf(db),resultRevision:resultRevisionOf(db)}); wsEmitSyncRefresh(null,db,{source:'manual-source-sync',usedSourceName});
    return send(res,200,{ok:true,imported,corrected,conflicts,touched,details,usedSourceName,mode:'FUENTES_BACKEND_FALLBACK',lastResultSyncAt:db.settings.lastResultSyncAt});
  }
  if(url.pathname==='/api/sync/pull' && req.method==='GET'){
    const auth=getAuth(req,db);
    if(!auth) return send(res,401,{ok:false,code:'SYNC_SESSION_REQUIRED',message:'La sincronización requiere una sesión activa'});
    if(rejectBlockedAuth(req,res,db,auth)) return;
    const deviceCode=String(req.headers['x-device-code']||'').trim();
    const device=deviceCode?findDeviceByCode(db,deviceCode):null;
    if(device){device.lastSeenAt=now();device.ip=requestIp(req)||device.ip||'';}
    db.settings.lastSyncAt=now();writeDb(db,{bumpRevision:false});
    const payload=buildSyncPayloadV189(db,auth,device,req,{includeTickets:true,resultDays:Number(url.searchParams.get('resultDays')||45),resultLimit:Number(url.searchParams.get('resultLimit')||1000),ticketLimit:Number(url.searchParams.get('ticketLimit')||250)});
    payload.legacyDeviceFallback=false;
    return send(res,200,{ok:true,data:payload});
  }
  if(url.pathname==='/api/sync/push' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'sales:create'); if(!auth) return;
    const b=await readBody(req);
    const received={tickets:0,errors:[]};
    if(Array.isArray(b.tickets)&&b.tickets.length){
      return send(res,409,{ok:false,code:'OFFLINE_BATCH_TICKETS_DISABLED',message:'Por seguridad anti-fraude, los tickets no se aceptan por lotes offline. Cada venta debe enviarse a /api/v1/tickets con el mismo client_tx_id en cada reintento.',serverTimeEpochMs:Date.now()});
    }
    db.settings.lastSyncAt=now(); writeDb(db,{bumpRevision:false}); return send(res,200,{ok:true,data:received});
  }



  if(url.pathname==='/api/system/status' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'reports:read'); if(!auth) return;
    const scope=scopedBootstrap(db,auth);
    const devices=scope?scope.devices:(db.devices||[]);
    const tickets=scope?scope.tickets:(db.tickets||[]);
    const users=scope?scope.users:(db.users||[]);
    const branches=scope?scope.branches:(db.branches||[]);
    const lotteries=effectiveLotteriesForAuth(db,auth,{dedupeVisible:true});
    const onlineDevices=devices.filter(d=>d.lastSeenAt && (Date.now()-new Date(d.lastSeenAt).getTime()) < 1000*60*5);
    return send(res,200,{ok:true,data:{
      project:isSuperAdmin(auth)?db.meta:{name:'LIZLOTTERY',version:BUILD_VERSION,workspace:'independent'},
      serverTime:now(),
      tickets:tickets.length,
      users:users.filter(u=>Number(u.id)!==Number(auth.user.id)).length,
      branches:branches.length,
      lotteries:lotteries.length,
      onlineDevices:onlineDevices.length,
      ws:wsStatsForAuth(db,auth),
      offlineSalesEnabled:!!effectiveSettingsForAuth(db,auth).offlineSalesEnabled,
      requireAuthorizedDevice:!!db.settings.requireAuthorizedDevice,
      lastSyncAt:db.settings.lastSyncAt||null
    }});
  }

  if(url.pathname==='/api/closures' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'reports:read'); if(!auth) return;
    const rows=isSuperAdmin(auth)?(db.dailyClosures||[]):(db.dailyClosures||[]).filter(c=>(scopedBranchIds(auth)||[]).includes(Number(c.branchId))||Number(c.managedByUserId)===Number(auth.user.id)); return send(res,200,{ok:true,data:rows});
  }
  if(url.pathname==='/api/closures/create' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'reports:read'); if(!auth) return;
    const b=await readBody(req);
    let dates=parseDatesFromBody(b,'dates','date');
    if(!dates.length) dates=[new Date().toISOString().slice(0,10)];
    let branchId=b.branchId==='all' ? 'all' : Number(b.branchId||auth.user.branchId||1); if(!isSuperAdmin(auth)){ if(branchId==='all') return send(res,403,{ok:false,code:'CLOSURE_SCOPE_REQUIRED',message:'El sub-administrador debe elegir una banca de su territorio'}); if(!assertBranchScope(auth,db,branchId,res)) return; }
    db.dailyClosures ||= [];
    const closures=[];
    for(const date of dates){
      const tickets=(db.tickets||[]).filter(t=>String(t.createdAt||'').slice(0,10)===date && (branchId==='all' || Number(t.branchId)===Number(branchId)));
      const sold=tickets.reduce((a,t)=>a+ticketSold(t),0);
      const prize=tickets.reduce((a,t)=>a+ticketPrize(t),0);
      const paid=tickets.reduce((a,t)=>a+ticketPaidOnTicket(t),0);
      const pending=Math.max(0,prize-paid);
      const cash=(db.cashMovements||[]).filter(m=>String(m.createdAt||'').slice(0,10)===date && (branchId==='all' || Number(m.branchId)===Number(branchId)));
      const income=cash.filter(m=>m.type==='ingreso').reduce((a,m)=>a+Number(m.amount||0),0);
      const expenses=cash.filter(m=>m.type==='egreso').reduce((a,m)=>a+Number(m.amount||0),0);
      const closure={id:uid(),date,branchId,tickets:tickets.length,sold,prize,paid,pending,income,expenses,net:sold+income-paid-expenses,managedByUserId:isSubAdmin(auth)?auth.user.id:null,createdBy:auth.user.username,createdAt:now()};
      db.dailyClosures=db.dailyClosures.filter(c=>!(c.date===date && String(c.branchId)===String(branchId)));
      db.dailyClosures.unshift(closure);
      closures.push(closure);
      audit(db,'DAILY_CLOSURE',`Cierre ${date} banca ${branchId} neto RD$ ${closure.net}`,auth.user.username);
    }
    writeDb(db);
    return send(res,201,{ok:true,data:closures.length===1?closures[0]:closures,count:closures.length,dates});
  }



  if(url.pathname==='/api/reports/advanced' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'reports:read'); if(!auth) return;
    const dateFrom=url.searchParams.get('from') || '';
    const dateTo=url.searchParams.get('to') || '';
    const branchId=url.searchParams.get('branchId') || 'all';
    const lotteryId=url.searchParams.get('lotteryId') || 'all';
    const status=url.searchParams.get('status') || 'all';
    const inRange=(d)=>{
      const day=String(d||'').slice(0,10);
      if(dateFrom && day<dateFrom) return false;
      if(dateTo && day>dateTo) return false;
      return true;
    };
    const tickets=(db.tickets||[]).filter(t=>{
      if(!inRange(t.createdAt)) return false;
      if(branchId!=='all' && Number(t.branchId)!==Number(branchId)) return false;
      if(status!=='all' && String(t.status)!==String(status)) return false;
      if(lotteryId!=='all' && !(t.plays||[]).some(p=>Number(p.lotteryId)===Number(lotteryId))) return false;
      return true;
    });
    const summary={
      tickets:tickets.length,
      sold:tickets.reduce((a,t)=>a+ticketSold(t),0),
      prize:tickets.reduce((a,t)=>a+ticketPrize(t),0),
      paid:tickets.reduce((a,t)=>a+ticketPaidOnTicket(t),0),
      pendingPrize:tickets.reduce((a,t)=>a+(isCanceledTicket(t)?0:Math.max(0,Number(t.prize||0)-Number(t.paidAmount||0))),0),
      canceled:tickets.filter(t=>['ANULADO','CANCELADO'].includes(t.status)).length,
      winners:tickets.filter(t=>t.status==='GANADOR').length,
      paidTickets:tickets.filter(t=>t.status==='PAGADO').length,
      net:0
    };
    summary.net=summary.sold-summary.paid;
    const byBranch={};
    tickets.forEach(t=>{
      const br=db.branches.find(b=>Number(b.id)===Number(t.branchId));
      const key=t.branchId||'sin-banca';
      byBranch[key] ||= {branchId:t.branchId, branch:br?.name||('Banca '+key), tickets:0, sold:0, prize:0, paid:0, net:0};
      byBranch[key].tickets++; byBranch[key].sold+=ticketSold(t); byBranch[key].prize+=ticketPrize(t); byBranch[key].paid+=ticketPaidOnTicket(t); byBranch[key].net=byBranch[key].sold-byBranch[key].paid;
    });
    const byLottery={};
    tickets.forEach(t=>{ if(isCanceledTicket(t)) return; (t.plays||[]).forEach(play=>{
      const key=play.lotteryId||'sin-loteria';
      byLottery[key] ||= {lotteryId:play.lotteryId, lottery:play.lottery||'Lotería', plays:0, sold:0};
      byLottery[key].plays++; byLottery[key].sold+=Number(play.amount||0);
    });});
    return send(res,200,{ok:true,filters:{from:dateFrom,to:dateTo,branchId,lotteryId,status},summary,byBranch:Object.values(byBranch),byLottery:Object.values(byLottery),tickets});
  }

  if(url.pathname==='/api/exports/tickets.csv' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'reports:read'); if(!auth) return;
    const rows=[['codigo','fecha','banca','usuario','estado','total','premio','pagado','jugadas']];
    filterByBranchScope(auth,db.tickets||[]).forEach(t=>{
      const branch=db.branches.find(b=>Number(b.id)===Number(t.branchId));
      const user=db.users.find(u=>Number(u.id)===Number(t.userId));
      const plays=(t.plays||[]).map(p=>`${p.lottery} ${p.type} ${p.number} RD$${p.amount}`).join(' | ');
      rows.push([t.code,String(t.createdAt||'').slice(0,19),branch?.name||'',user?.username||'',t.status,t.total||0,t.prize||0,t.paidAmount||0,plays]);
    });
    const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');
    res.writeHead(200, {'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="tickets-valeriofix.csv"'});
    return res.end(csv);
  }



  if(url.pathname==='/api/print/ticket-preview' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'tickets:read'); if(!auth) return;
    const b=await readBody(req);
    const code=String(b.code||'').trim();
    const ticket=db.tickets.find(t=>String(t.code||'').toUpperCase()===code.toUpperCase() || String(t.id)===code);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket no encontrado para imprimir'});
    if(!filterByBranchScope(auth,[ticket]).length) return send(res,403,{ok:false,code:'PRINT_TICKET_SCOPE',message:'Ticket fuera de tu banca o alcance'});
    ticket.thermal=ticketThermal(ticket,db);
    audit(db,'PRINT_PREVIEW',`Vista de impresión ${ticket.code}`,auth.user.username);
    writeDb(db);
    return send(res,200,{ok:true,data:{code:ticket.code,thermal:ticket.thermal,printerMode:effectiveSettingsForAuth(db,auth).printerMode||'sunmi'}});
  }
  if(url.pathname==='/api/print/test' && req.method==='POST'){
    const auth=getAuth(req,db); if(!auth) return send(res,401,{ok:false,message:'Sesión inválida'});
    if(!hasPerm(auth,'settings:update') && !hasPerm(auth,'printers:read')) return send(res,403,{ok:false,message:'No tienes permiso para esta acción'});
    if(!userCan(auth.user,auth.role,'imprimir')) return denyModule(res,'No tienes permiso para imprimir');
    const sample={id:0,code:'VF-TEST',branchId:auth.user.branchId||1,userId:auth.user.id,customerName:'Cliente prueba',plays:[{lottery:'Nacional',type:'directo',number:'12',amount:10}],total:10,status:'PRUEBA',prize:0,paidAmount:0,createdAt:now()};
    const thermal=ticketThermal(sample,db);
    audit(db,'PRINT_TEST','Prueba de impresión térmica',auth.user.username);
    writeDb(db);
    return send(res,200,{ok:true,data:{thermal,printerMode:effectiveSettingsForAuth(db,auth).printerMode||'sunmi',note:'Vista previa generada. Compatible con Sunmi, ESC/POS, Bluetooth, USB, Red/IP y navegador según configuración.'}});
  }


  if(url.pathname==='/api/print/diagnostics' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'printers:read'); if(!auth) return;
    return send(res,200,{ok:true,data:printDiagnosticSnapshot(db)});
  }
  if(url.pathname==='/api/release/acceptance' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    return send(res,200,{ok:true,data:releaseAcceptanceSnapshot(db,req)});
  }

  if(url.pathname==='/api/hardware/acceptance/report' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'printers:read'); if(!auth) return;
    const clientType=String(auth.session?.clientType||'').toLowerCase();
    if(!['apk','android','sunmi','pos'].includes(clientType)) return send(res,403,{ok:false,code:'PHYSICAL_APK_REQUIRED',message:'La aceptación física debe enviarse desde la aplicación del equipo'});
    const deviceCode=String(auth.session?.deviceCode||'').trim();
    const device=(db.devices||[]).find(d=>String(d.code||'')===deviceCode);
    if(!device||device.authorized!==true||device.blocked===true||device.linked===false) return send(res,403,{ok:false,code:'PHYSICAL_DEVICE_NOT_READY',message:'El equipo no está autorizado para aceptación física'});
    if(Number(device.userId||0)!==Number(auth.user.id)) return send(res,403,{ok:false,code:'PHYSICAL_DEVICE_USER_MISMATCH',message:'El equipo no corresponde al usuario autenticado'});
    const b=await readBody(req);
    const clientRunId=String(b.clientRunId||'').trim().slice(0,160);
    if(!clientRunId) return send(res,400,{ok:false,code:'PHYSICAL_RUN_ID_REQUIRED',message:'Falta identificador único de la prueba física'});
    db.hardwareAcceptanceRuns ||= [];
    const existing=db.hardwareAcceptanceRuns.find(r=>String(r.clientRunId)===clientRunId&&String(r.deviceCode)===deviceCode);
    if(existing) return send(res,200,{ok:true,duplicateRequest:true,data:existing});
    const report=normalizeHardwareAcceptanceReport(b.report||{});
    const result=hardwareAcceptanceChecks(report,b,device);
    const record={id:uid(),clientRunId,deviceId:device.id,deviceCode:device.code,branchId:device.branchId,userId:auth.user.id,username:auth.user.username,testCode:String(b.testCode||'').trim().slice(0,120),report,confirmations:{printed:b.confirmations?.printed===true,qrScanned:b.confirmations?.qrScanned===true,textReadable:b.confirmations?.textReadable===true,paperFeed:b.confirmations?.paperFeed===true},autoPrintOk:b.autoPrintOk===true,checks:result.checks,score:result.score,criticalFailed:result.criticalFailed,passed:result.passedPhysical,status:result.passedPhysical?'PENDING_REVIEW':'FAILED',submittedAt:now(),approvedAt:null,approvedBy:'',rejectedAt:null,rejectedBy:'',reviewNote:''};
    db.hardwareAcceptanceRuns.unshift(record); db.hardwareAcceptanceRuns=db.hardwareAcceptanceRuns.slice(0,1000);
    auditAuth(db,'PHYSICAL_ACCEPTANCE_SUBMIT',`${device.code} · ${record.status} · ${record.score}%`,auth,{deviceCode:device.code,deviceId:device.id,branchId:device.branchId,target:String(record.id),meta:{clientRunId,testCode:record.testCode,criticalFailed:record.criticalFailed}});
    writeDb(db);
    return send(res,201,{ok:true,data:record});
  }
  if(url.pathname==='/api/hardware/acceptance' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'devices:read'); if(!auth) return;
    return send(res,200,{ok:true,data:hardwareAcceptanceList(db,auth),summary:{total:hardwareAcceptanceList(db,auth).length,approved:hardwareAcceptanceList(db,auth).filter(r=>r.status==='APPROVED').length,pending:hardwareAcceptanceList(db,auth).filter(r=>r.status==='PENDING_REVIEW').length,failed:hardwareAcceptanceList(db,auth).filter(r=>r.status==='FAILED').length}});
  }
  const physicalReview=url.pathname.match(/^\/api\/hardware\/acceptance\/(\d+)\/(approve|reject)$/);
  if(physicalReview && req.method==='POST'){
    const auth=requirePerm(req,res,db,'devices:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede aprobar la aceptación física final'});
    const item=(db.hardwareAcceptanceRuns||[]).find(r=>Number(r.id)===Number(physicalReview[1]));
    if(!item) return send(res,404,{ok:false,message:'Prueba física no encontrada'});
    const b=await readBody(req); const action=physicalReview[2];
    if(action==='approve'){
      if(item.passed!==true||Number(item.criticalFailed||0)!==0) return send(res,409,{ok:false,code:'PHYSICAL_ACCEPTANCE_FAILED',message:'No se puede aprobar una prueba física con fallos críticos'});
      item.status='APPROVED'; item.approvedAt=now(); item.approvedBy=auth.user.username; item.reviewNote=String(b.note||'').trim().slice(0,500); item.rejectedAt=null; item.rejectedBy='';
      auditAuth(db,'PHYSICAL_ACCEPTANCE_APPROVE',`${item.deviceCode} · ${item.score}%`,auth,{deviceCode:item.deviceCode,deviceId:item.deviceId,branchId:item.branchId,target:String(item.id)});
    }else{
      item.status='REJECTED'; item.rejectedAt=now(); item.rejectedBy=auth.user.username; item.reviewNote=String(b.note||'').trim().slice(0,500); item.approvedAt=null; item.approvedBy='';
      auditAuth(db,'PHYSICAL_ACCEPTANCE_REJECT',`${item.deviceCode} · ${item.reviewNote||'sin nota'}`,auth,{deviceCode:item.deviceCode,deviceId:item.deviceId,branchId:item.branchId,target:String(item.id)});
    }
    writeDb(db); return send(res,200,{ok:true,data:item});
  }
  if(url.pathname==='/api/deployment/status' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    return send(res,200,{ok:true,data:deploymentStatusSnapshotV179(db)});
  }
  if(url.pathname==='/api/deployment/rollback/history' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    return send(res,200,{ok:true,data:(db.deploymentRollbackRequests||[]).slice().sort((a,b)=>new Date(b.requestedAt||0)-new Date(a.requestedAt||0)).slice(0,100)});
  }
  if(url.pathname==='/api/deployment/rollback/request' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede solicitar rollback'});
    const b=await readBody(req);
    if(!verifyPassword(String(b.password||''),auth.user.password)) return send(res,401,{ok:false,code:'BAD_ADMIN_PASSWORD',message:'Contraseña Master incorrecta'});
    const approvals=(db.goLiveApprovals||[]).filter(a=>a.sourceDigest).slice().sort((a,b)=>new Date(b.approvedAt||0)-new Date(a.approvedAt||0));
    const targetId=b.targetApprovalId?String(b.targetApprovalId):'';
    const target=targetId?approvals.find(a=>String(a.id)===targetId):(approvals[1]||approvals.find(a=>a.revokedAt)||null);
    if(!target) return send(res,409,{ok:false,code:'ROLLBACK_TARGET_UNAVAILABLE',message:'No existe una aprobación anterior con huella de código para preparar rollback'});
    const current=sourceIntegritySnapshotV179();
    const targetMap=new Map((target.sourceFiles||[]).map(x=>[String(x.path||''),x]));
    const changedFiles=current.files.filter(x=>{const e=targetMap.get(x.path);return !e||String(e.sha256||'')!==String(x.sha256||'')||!!e.exists!==!!x.exists}).map(x=>({path:x.path,currentSha256:x.sha256,targetSha256:String(targetMap.get(x.path)?.sha256||''),exists:x.exists}));
    const request={id:uid(),status:'PLAN_CREATED',requestedAt:now(),requestedBy:auth.user.username,reason:String(b.reason||'Rollback operativo').trim().slice(0,500),currentSourceDigest:current.digest,targetApprovalId:target.id,targetVersion:target.version,targetBuildId:target.buildId,targetSourceDigest:target.sourceDigest,changedFiles,requiresOfflineApply:true,hotRewritePerformed:false};
    db.deploymentRollbackRequests ||= []; db.deploymentRollbackRequests.unshift(request); db.deploymentRollbackRequests=db.deploymentRollbackRequests.slice(0,200);
    auditAuth(db,'DEPLOYMENT_ROLLBACK_REQUEST',`${target.version||''} · ${String(target.sourceDigest||'').slice(0,12)} · ${request.reason}`,auth,{target:String(request.id),meta:{targetApprovalId:target.id,changedFiles:changedFiles.length}});
    writeDb(db);
    return send(res,201,{ok:true,data:request,message:'Plan creado. El backend no reescribe código en caliente; aplique un paquete verificado fuera del proceso y vuelva a validar hashes.'});
  }
  if(url.pathname==='/api/go-live/readiness' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    return send(res,200,{ok:true,data:goLiveReadinessSnapshot(db,req)});
  }
  if(url.pathname==='/api/go-live/approve' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede autorizar la salida final'});
    const b=await readBody(req);
    if(!verifyPassword(String(b.password||''),auth.user.password)) return send(res,401,{ok:false,code:'BAD_ADMIN_PASSWORD',message:'Contraseña Master incorrecta'});
    const readiness=goLiveReadinessSnapshot(db,req);
    if(readiness.criticalFailed>0) return send(res,409,{ok:false,code:'GO_LIVE_BLOCKED',message:'El sistema aún tiene requisitos críticos pendientes',data:readiness});
    const digest=readiness.currentDigest;
    db.goLiveApprovals ||= [];
    const approval={id:uid(),version:BUILD_VERSION,buildId:BUILD_ID,digest,sourceDigest:readiness.sourceIntegrity?.digest||'',sourceFiles:(readiness.sourceIntegrity?.files||[]).map(x=>({path:x.path,exists:!!x.exists,sha256:x.sha256||''})),approvedAt:now(),approvedBy:auth.user.username,publicUrl:PUBLIC_URL,physicalDevices:readiness.physical.devices,apkSha256:readiness.apkArtifact?.sha256||'',snapshotScore:readiness.score};
    db.goLiveApprovals.unshift(approval); db.goLiveApprovals=db.goLiveApprovals.slice(0,100);
    auditAuth(db,'GO_LIVE_APPROVE',`V179 · ${digest.slice(0,12)}`,auth,{target:String(approval.id),meta:{publicUrl:PUBLIC_URL,physicalApproved:readiness.physical.approved,physicalTotal:readiness.physical.total}});
    writeDb(db); return send(res,201,{ok:true,data:approval,readiness:goLiveReadinessSnapshot(db,req)});
  }

  if(url.pathname==='/api/go-live/revoke' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede revocar la salida final'});
    const b=await readBody(req);
    if(!verifyPassword(String(b.password||''),auth.user.password)) return send(res,401,{ok:false,code:'BAD_ADMIN_PASSWORD',message:'Contraseña Master incorrecta'});
    const targetId=b.approvalId?String(b.approvalId):'';
    const approval=(db.goLiveApprovals||[]).find(a=>!a.revokedAt&&(!targetId||String(a.id)===targetId));
    if(!approval) return send(res,404,{ok:false,code:'GO_LIVE_APPROVAL_NOT_FOUND',message:'No hay aprobación Go-Live activa para revocar'});
    approval.revokedAt=now(); approval.revokedBy=auth.user.username; approval.revokeReason=String(b.reason||'Revocación administrativa').trim().slice(0,500);
    auditAuth(db,'GO_LIVE_REVOKE',`V179 · ${String(approval.digest||'').slice(0,12)} · ${approval.revokeReason}`,auth,{target:String(approval.id),meta:{digest:approval.digest||''}});
    writeDb(db); return send(res,200,{ok:true,data:approval,readiness:goLiveReadinessSnapshot(db,req)});
  }

  if(url.pathname==='/api/printers' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'printers:read'); if(!auth) return;
    db.printers ||= [];
    return send(res,200,{ok:true,data:filterByBranchScope(auth,db.printers||[]),queue:scopedPrintQueue(db,auth)});
  }
  if(url.pathname==='/api/printers' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'printers:update'); if(!auth) return;
    const b=await readBody(req);
    const printer={id:uid(),...normalizePrinter(b),branchId:Number(b.branchId||auth.user.branchId||1),managedByUserId:isSubAdmin(auth)?auth.user.id:null,createdAt:now()}; if(!assertBranchScope(auth,db,printer.branchId,res)) return;
    db.printers ||= [];
    if(printer.default) db.printers.forEach(p=>p.default=false);
    db.printers.unshift(printer);
    audit(db,'PRINTER_CREATE',`Impresora ${printer.name} (${printer.type})`,auth.user.username);
    writeDb(db);
    return send(res,201,{ok:true,data:printer});
  }
  if(url.pathname.startsWith('/api/printers/') && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'printers:update'); if(!auth) return;
    const id=Number(url.pathname.split('/').pop());
    const printer=(db.printers||[]).find(p=>Number(p.id)===id);
    if(!printer) return send(res,404,{ok:false,message:'Impresora no encontrada'}); if(!filterByBranchScope(auth,[printer]).length) return send(res,403,{ok:false,code:'PRINTER_OUT_OF_SCOPE',message:'Impresora fuera de su territorio'});
    const b=await readBody(req); if(b.branchId!==undefined&&!assertBranchScope(auth,db,b.branchId,res)) return;
    Object.assign(printer, normalizePrinter({...printer,...b, connection:{...printer.connection,...(b.connection||{})}}), {updatedAt:now()});
    if(printer.default) db.printers.forEach(p=>{ if(p.id!==printer.id) p.default=false; });
    audit(db,'PRINTER_UPDATE',`Impresora ${printer.name}`,auth.user.username);
    writeDb(db);
    return send(res,200,{ok:true,data:printer});
  }
  if(url.pathname==='/api/print/queue' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'printers:read'); if(!auth) return;
    return send(res,200,{ok:true,data:scopedPrintQueue(db,auth)});
  }
  if(url.pathname==='/api/print/job' && req.method==='POST'){
    const auth=requirePermModule(req,res,db,'printers:update','imprimir','No tienes permiso para imprimir'); if(!auth) return;
    const b=await readBody(req);
    const code=String(b.code||'').trim();
    const ticket=db.tickets.find(t=>String(t.code||'').toUpperCase()===code.toUpperCase() || String(t.id)===code);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket no encontrado para cola de impresión'});
    if(!filterByBranchScope(auth,[ticket]).length) return send(res,403,{ok:false,code:'PRINT_TICKET_SCOPE',message:'Ticket fuera de tu banca o alcance'});
    const clientPrintId=String(b.clientPrintId||'').trim().slice(0,160);
    if(clientPrintId){
      const existing=(db.printQueue||[]).find(j=>String(j.clientPrintId||'')===clientPrintId);
      if(existing){
        if(!printJobVisibleToAuth(db,auth,existing)) return send(res,403,{ok:false,code:'PRINT_JOB_SCOPE',message:'Trabajo de impresión fuera de tu alcance'});
        return send(res,200,{ok:true,data:existing,idempotent:true});
      }
    }
    const printer=(db.printers||[]).find(p=>Number(p.id)===Number(b.printerId)) || defaultPrinter(db);
    const job=createPrintJob(db,ticket,printer,auth.user,{clientPrintId});
    audit(db,'PRINT_JOB_CREATE',`Cola de impresión ${ticket.code}`,auth.user.username,{clientPrintId:clientPrintId||null});
    writeDb(db);
    return send(res,201,{ok:true,data:job,idempotent:false});
  }
  if(url.pathname.startsWith('/api/print/queue/') && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'printers:update'); if(!auth) return;
    const id=Number(url.pathname.split('/').pop());
    const job=(db.printQueue||[]).find(j=>Number(j.id)===id);
    if(!job) return send(res,404,{ok:false,message:'Trabajo de impresión no encontrado'});
    if(!printJobVisibleToAuth(db,auth,job)) return send(res,403,{ok:false,code:'PRINT_JOB_SCOPE',message:'Trabajo de impresión fuera de tu alcance'});
    const b=await readBody(req);
    const transition=updatePrintJobStatus(job,b.status,b.error||b.message||'');
    if(!transition.ok) return send(res,transition.status,{ok:false,code:transition.code,message:transition.message,currentStatus:job.status,requestedStatus:String(b.status||'').toUpperCase()});
    audit(db,'PRINT_QUEUE_UPDATE',`${job.code} -> ${job.status}`,auth.user.username);
    writeDb(db);
    return send(res,200,{ok:true,data:job});
  }

  if(url.pathname==='/api/backups/create' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    const info=createBackupSnapshot(db,{prefix:'backup'});
    auditAuth(db,'BACKUP_CREATE',`${info.name} · ${info.sha256.slice(0,12)}`,auth,{meta:{sha256:info.sha256,size:info.size}}); writeDb(db);
    const {file,...publicInfo}=info;
    return send(res,200,{ok:true,message:'Backup creado y verificado',data:publicInfo});
  }
  if(url.pathname==='/api/backups' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    const dir=backupDirPath();
    const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>backupFileInfo(path.join(dir,f))).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    return send(res,200,{ok:true,data:files});
  }
  const backupPreview=url.pathname.match(/^\/api\/backups\/([^\/]+)\/preview$/);
  if(backupPreview && req.method==='GET'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo Master puede previsualizar restauraciones'});
    const name=safeBackupName(decodeURIComponent(backupPreview[1]));
    if(!name) return send(res,400,{ok:false,message:'Nombre de backup inválido'});
    const file=path.join(backupDirPath(),name);
    if(!fs.existsSync(file)) return send(res,404,{ok:false,message:'Backup no encontrado'});
    return send(res,200,{ok:true,data:backupFileInfo(file)});
  }
  const backupRestore=url.pathname.match(/^\/api\/backups\/([^\/]+)\/restore$/);
  if(backupRestore && req.method==='POST'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo Master puede restaurar backups'});
    const body=await readBody(req);
    if(!verifyPassword(body.password,auth.user.password)) return send(res,401,{ok:false,code:'BAD_ADMIN_PASSWORD',message:'Contraseña del administrador incorrecta'});
    const name=safeBackupName(decodeURIComponent(backupRestore[1]));
    if(!name) return send(res,400,{ok:false,message:'Nombre de backup inválido'});
    const file=path.join(backupDirPath(),name);
    if(!fs.existsSync(file)) return send(res,404,{ok:false,message:'Backup no encontrado'});
    const info=backupFileInfo(file);
    if(!info.validJson) return send(res,400,{ok:false,code:'BACKUP_INVALID',message:info.parseError||'Backup JSON inválido'});
    if(info.integrity===false) return send(res,409,{ok:false,code:'BACKUP_INTEGRITY_MISMATCH',message:'El SHA256 del backup no coincide. Restauración bloqueada',data:info});
    let restored;
    try{restored=JSON.parse(fs.readFileSync(file,'utf8'))}catch(e){return send(res,400,{ok:false,code:'BACKUP_INVALID',message:String(e?.message||e)})}
    const validation=validateBackupPayload(restored);
    if(!validation.ok) return send(res,400,{ok:false,code:'BACKUP_INVALID',message:validation.message});
    const pre=createBackupSnapshot(db,{prefix:'pre-restore'});
    restored.meta ||= {};
    restored.meta.version=BUILD_VERSION;
    restored.meta.recoveredAt=now();
    restored.meta.recoveredFrom=name;
    restored.meta.recoveredBy=auth.user.username;
    restored.sessions=[];
    restored.audit ||= [];
    restored.auditArchive ||= [];
    restored.deletedTicketsArchive ||= [];
    restored.recoveryLog ||= [];
    restored.recoveryLog.unshift({id:uid(),type:'BACKUP_RESTORE',backup:name,sha256:info.sha256,preRestoreBackup:pre.name,actor:auth.user.username,createdAt:now()});
    audit(restored,'BACKUP_RESTORE',`${name} · pre ${pre.name}`,auth.user.username,{meta:{sha256:info.sha256,preRestoreBackup:pre.name}});
    writeDb(restored);
    wsBroadcast('force_logout',{forceLogout:true,code:'BACKUP_RESTORED',message:'La base fue restaurada. Inicie sesión nuevamente.'});
    return send(res,200,{ok:true,message:'Backup restaurado. Todas las sesiones fueron cerradas.',data:{restored:name,sha256:info.sha256,preRestoreBackup:pre.name,summary:validation.summary}});
  }

  if(url.pathname==='/api/recovery/status' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo Master puede ver recuperación operativa'});
    const dir=backupDirPath();
    const backups=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>backupFileInfo(path.join(dir,f))).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    return send(res,200,{ok:true,data:{generatedAt:now(),backups:backups.length,latestBackup:backups[0]||null,auditArchive:(db.auditArchive||[]).length,deletedTicketsArchive:(db.deletedTicketsArchive||[]).length,recoveryLog:(db.recoveryLog||[]).length,database:{tickets:(db.tickets||[]).length,users:(db.users||[]).length,payments:(db.payments||[]).length,results:(db.results||[]).length}}});
  }
  if(url.pathname==='/api/recovery/deleted-tickets' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'tickets:read'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo Master puede ver tickets eliminados archivados'});
    const data=(db.deletedTicketsArchive||[]).slice(0,500).map(x=>({archiveId:x.archiveId,deletedAt:x.deletedAt,deletedBy:x.deletedBy,branchId:x.branchId,code:x.ticket?.code||'',total:Number(x.ticket?.total||0),status:x.ticket?.status||'',paymentCount:(x.payments||[]).length}));
    return send(res,200,{ok:true,data});
  }

  if(url.pathname==='/api/audit/integrity' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'audit:read');if(!auth)return;if(!isSuperAdmin(auth))return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el Master puede verificar la integridad de la auditoría'});
    const result=verifyAuditIntegrity(db);writeDb(db,{bumpRevision:false});return send(res,result.ok?200:409,{ok:result.ok,data:result,code:result.code,message:result.ok?'Cadena de auditoría íntegra':'La cadena de auditoría presenta una inconsistencia'});
  }
  if(url.pathname==='/api/audit/archive' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'audit:read'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo Master puede ver el archivo recuperable de auditoría'});
    const q=String(url.searchParams.get('q')||'').trim().toLowerCase();
    let rows=[...(db.auditArchive||[])];
    if(q) rows=rows.filter(x=>JSON.stringify(x).toLowerCase().includes(q));
    return send(res,200,{ok:true,data:rows.slice(0,1000),total:rows.length});
  }
  if(url.pathname==='/api/audit/archive/restore' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'audit:read'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo Master puede recuperar auditoría archivada'});
    const body=await readBody(req);
    if(!verifyPassword(body.password,auth.user.password)) return send(res,401,{ok:false,code:'BAD_ADMIN_PASSWORD',message:'Contraseña del administrador incorrecta'});
    const result=restoreAuditArchive(db,body,auth);
    if(!result.restored) return send(res,404,{ok:false,message:'No se encontraron registros archivados para restaurar'});
    auditAuth(db,'AUDIT_RESTORE',`${result.restored} registro(s) restaurado(s)`,auth,{meta:{mode:body.mode||'one',archiveId:body.archiveId||''}});
    writeDb(db);
    return send(res,200,{ok:true,restored:result.restored,message:'Auditoría restaurada'});
  }
  if(url.pathname==='/api/audit/clear' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'audit:read'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,code:'MASTER_REQUIRED',message:'Solo el administrador principal puede limpiar la auditoría'});
    const b=await readBody(req);
    if(!verifyPassword(b.password,auth.user.password)) return send(res,401,{ok:false,code:'BAD_ADMIN_PASSWORD',message:'Contraseña del administrador incorrecta'});
    const mode=String(b.mode||'all').toLowerCase();
    if(mode==='one'){
      const id=Number(b.id); const item=(db.audit||[]).find(x=>Number(x.id)===id);
      if(!item) return send(res,404,{ok:false,message:'Registro de auditoría no encontrado'});
      const archived=archiveAuditEntries(db,[item],auth,'one');
      db.audit=(db.audit||[]).filter(x=>Number(x.id)!==id);
      auditAuth(db,'AUDIT_ARCHIVE_ONE',`Registro ${id} archivado · lote ${archived.batchId}`,auth,{target:String(id),meta:{batchId:archived.batchId}});
      writeDb(db); return send(res,200,{ok:true,removed:1,archived:1,batchId:archived.batchId,message:'Registro movido al archivo recuperable'});
    }
    const records=[...(db.audit||[])];
    const archived=archiveAuditEntries(db,records,auth,'all');
    db.audit=[];
    auditAuth(db,'AUDIT_ARCHIVE_ALL',`${records.length} registro(s) archivados · lote ${archived.batchId}`,auth,{meta:{batchId:archived.batchId,count:records.length}});
    writeDb(db); return send(res,200,{ok:true,removed:records.length,archived:archived.count,batchId:archived.batchId,message:'Auditoría movida al archivo recuperable'});
  }

  if(url.pathname==='/api/sessions' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'users:read'); if(!auth) return;
    const sessions=(db.sessions||[])
      .filter(s=>{
        const user=(db.users||[]).find(u=>Number(u.id)===Number(s.userId));
        return !user ? isSuperAdmin(auth) : userInScope(auth,db,user);
      })
      .map(s=>({
        id:s.id,
        username:s.username,
        userId:s.userId,
        deviceCode:s.deviceCode||'',
        clientType:s.clientType||'web',
        ip:s.ip||'',
        offlineUntil:s.offlineUntil||null,
        createdAt:s.createdAt,
        expiresAt:s.expiresAt,
        active:sessionIsAlive(s)
      }));
    return send(res,200,{ok:true,data:sessions.map(sessionPublicInfo)});
  }
  const sessionRevokeRoute=url.pathname.match(/^\/api\/sessions\/(\d+)\/revoke$/);
  if(sessionRevokeRoute && req.method==='POST'){
    const auth=requirePerm(req,res,db,'users:update'); if(!auth) return;
    const item=(db.sessions||[]).find(s=>Number(s.id)===Number(sessionRevokeRoute[1]));
    if(!item) return send(res,404,{ok:false,message:'Sesión no encontrada'});
    const user=(db.users||[]).find(u=>Number(u.id)===Number(item.userId));
    if(user && !userInScope(auth,db,user)) return send(res,403,{ok:false,message:'Sesión fuera de su alcance'});
    const removed=revokeSessions(db,{sessionId:item.id});
    if(item.deviceCode) wsEmitForceLogout({deviceCode:item.deviceCode,code:'SESSION_REVOKED',message:'Esta sesión fue cerrada por el administrador.'});
    else if(item.userId) wsEmitForceLogout({userId:Number(item.userId),code:'SESSION_REVOKED',message:'Esta sesión fue cerrada por el administrador.'});
    auditAuth(db,'SESSION_REVOKE',`${item.username||item.userId} · ${item.deviceCode||item.clientType||'web'}`,auth,{deviceCode:item.deviceCode||'',userId:item.userId||null,target:String(item.id)});
    writeDb(db);
    return send(res,200,{ok:true,removed});
  }
  if(url.pathname==='/api/sessions/clear-expired' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'users:update'); if(!auth) return;
    const before=(db.sessions||[]).length;
    db.sessions=(db.sessions||[]).filter(s=>sessionIsAlive(s));
    audit(db,'SESSIONS_CLEAR_EXPIRED',`Sesiones limpiadas: ${before-db.sessions.length}`,auth.user.username);
    writeDb(db);
    return send(res,200,{ok:true,removed:before-db.sessions.length,data:db.sessions.map(sessionPublicInfo)});
  }
  if(url.pathname==='/api/settings/device-security' && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,message:'Solo el administrador principal puede cambiar la seguridad de dispositivos'});
    const b=await readBody(req);
    db.settings.requireAuthorizedDevice=!!b.requireAuthorizedDevice;
    audit(db,'DEVICE_SECURITY',`requireAuthorizedDevice=${db.settings.requireAuthorizedDevice}`,auth.user.username);
    writeDb(db);
    return send(res,200,{ok:true,data:db.settings});
  }




  // =============================
  // Avance / checklist de producción
  // =============================
  if(url.pathname==='/api/progreso' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    const checks=[
      {modulo:'Login y sesión', estado:'ok', detalle:'Acceso administrativo activo'},
      {modulo:'POS / venta', estado:'ok', detalle:'Venta y guardado de tickets disponible'},
      {modulo:'Monitoreo', estado:'ok', detalle:'Tickets visibles y consultables'},
      {modulo:'Resultados y premios', estado:'ok', detalle:'Recalcular y pagar premios disponible'},
      {modulo:'Caja y reportes', estado:'ok', detalle:'Movimientos y reportes básicos activos'},
      {modulo:'Impresión', estado:'parcial', detalle:'Vista térmica, cola y modos configurables; Sunmi nativo pendiente de APK'},
      {modulo:'APK nativa', estado:'pendiente', detalle:'Pendiente generar APK Flutter/Android final'},
      {modulo:'Instalador producción', estado:'pendiente', detalle:'Pendiente instalador Windows final'}
    ];
    return send(res,200,{ok:true,version:db.meta?.version||'0.39.0',avance:95,checks,updatedAt:now()});
  }

  // =============================
  if(url.pathname==='/api/monitoring/financial' && req.method==='GET'){
    const auth=requirePermModule(req,res,db,'reports:read','monitoreo','No tienes permiso para ver auditoría financiera'); if(!auth) return;
    const data=financialMonitoringSnapshot(db,auth,{from:url.searchParams.get('from')||'',to:url.searchParams.get('to')||''});
    return send(res,200,{ok:true,data});
  }

  // Realtime / Sync status seguro
  // =============================
  if(url.pathname==='/api/realtime/status' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    const lastMinutes=5;
    const since=Date.now()-(lastMinutes*60*1000);
    const onlineDevices=(db.devices||[]).filter(d=>d.lastSeenAt && new Date(d.lastSeenAt).getTime()>=since);
    const today=new Date().toISOString().slice(0,10);
    const ticketsToday=(db.tickets||[]).filter(t=>String(t.createdAt||'').slice(0,10)===today);
    const salesToday=ticketsToday.reduce((a,t)=>a+ticketSold(t),0);
    const prizesToday=ticketsToday.reduce((a,t)=>a+ticketPrize(t),0);
    const paidToday=(db.payments||[]).filter(p=>String(p.createdAt||'').slice(0,10)===today).reduce((a,p)=>a+Number(p.amount||0),0);
    return send(res,200,{ok:true,data:{
      serverOnline:true,
      time:now(),
      version:db.meta?.version||'0.38.0',
      today,
      devices:{total:(db.devices||[]).length,online:onlineDevices.length,offline:Math.max(0,(db.devices||[]).length-onlineDevices.length),list:(db.devices||[]).map(d=>({...d,online:!!(d.lastSeenAt && new Date(d.lastSeenAt).getTime()>=since)}))},
      tickets:{today:ticketsToday.length,total:(db.tickets||[]).length,salesToday,prizesToday,paidToday,netToday:salesToday-paidToday},
      lastTickets:(db.tickets||[]).slice(0,10),
      lastAudit:(db.audit||[]).slice(0,12)
    }});
  }
  if(url.pathname==='/api/realtime/events' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    return send(res,200,{ok:true,data:(db.audit||[]).slice(0,50)});
  }

  if(url.pathname==='/api/observability/metrics' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    evaluateRuntimeAlerts();
    return send(res,200,{ok:true,data:observabilitySnapshot()});
  }
  if(url.pathname==='/api/observability/alerts' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    const activeOnly=url.searchParams.get('active')==='1';
    const data=(activeOnly?operationalAlerts.filter(a=>!a.acknowledgedAt):operationalAlerts).slice().reverse().slice(0,200);
    return send(res,200,{ok:true,data});
  }
  if(url.pathname==='/api/observability/alerts/ack' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'audit:read'); if(!auth) return;
    const b=await readBody(req); const at=now(); let changed=0;
    for(const a of operationalAlerts){if(a.acknowledgedAt)continue;if(b.all===true||String(a.id)===String(b.id||'')){a.acknowledgedAt=at;a.acknowledgedBy=auth.user.username;changed++}}
    audit(db,'OBS_ALERT_ACK',`alertas=${changed}`,auth.user.username,{meta:{all:b.all===true,id:b.id||null}}); writeDb(db);
    return send(res,200,{ok:true,changed});
  }
  if(url.pathname==='/api/diagnostics/run' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    return send(res,200,{ok:true,data:diagnosticSnapshot(db,req)});
  }
  if(url.pathname==='/api/production/checklist' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    return send(res,200,{ok:true,data:productionChecklistSnapshot(db,req)});
  }
  if(url.pathname==='/api/production/health' && req.method==='GET'){
    const auth=requirePerm(req,res,db,'dashboard:read'); if(!auth) return;
    const diag=diagnosticSnapshot(db,req);
    return send(res,200,{ok:true,data:{version:BUILD_VERSION,buildId:BUILD_ID,status:diag.status,checklistScore:diag.checklist.score,database:diag.database,backups:diag.backups,counts:diag.data,metrics:{window:diag.metrics.window,memory:diag.metrics.memory,alerts:diag.metrics.alertCounts},concurrency:diag.concurrency,generatedAt:now()}});
  }


  if(url.pathname==='/api/apk/monitor' && req.method==='GET'){
    const autoTouched=recalcAllTicketsWithResults(db); if(autoTouched) writeDb(db);
    const auth=requirePermModule(req,res,db,'tickets:read','monitoreo','No tienes permiso para ver monitoreo'); if(!auth) return;
    let dates=parseDatesFromQuery(url,'dates','date');
    if(!dates.length) dates=[systemDateKey(now(),db)];
    const lotteryId=url.searchParams.get('lotteryId')||'all';
    const h43Local=h43LocalScope(db,auth,req);if(h43Local&&!h43Local.ok)return send(res,403,{ok:false,code:h43Local.code,message:h43Local.message});
    const localOnly=!!h43Local?.ok,branchId=localOnly?String(h43Local.device.branchId):(url.searchParams.get('branchId')||'all'),userId=localOnly?String(auth.user.id):(url.searchParams.get('userId')||'all');
    const status=(url.searchParams.get('status')||'all').toUpperCase(),q=(url.searchParams.get('q')||'').trim().toLowerCase();
    let tickets=localOnly?[...h43Local.tickets]:filterByBranchScope(auth,[...(db.tickets||[])]);
    if(!localOnly&&branchId!=='all')tickets=tickets.filter(t=>String(t.branchId)===String(branchId));
    if(!localOnly&&userId!=='all')tickets=tickets.filter(t=>String(t.userId)===String(userId));
    if(dates.length) tickets=tickets.filter(t=>ticketOnDates(t,dates,db));
    if(status!=='ALL') tickets=tickets.filter(t=>{
      const st=String(t.status||'').toUpperCase();
      if(status==='ANULADO') return st==='ANULADO'||st==='CANCELADO';
      if(status==='SACADO') return st==='SACADO'||st==='GANADOR';
      if(status==='VENDIDO') return st==='VENDIDO'||st==='PENDIENTE';
      return st===status;
    });
    if(lotteryId!=='all') tickets=tickets.filter(t=>(t.plays||[]).some(p=>String(p.lotteryId)===String(lotteryId)));
    if(q) tickets=tickets.filter(t=>{
      const branch=(db.branches||[]).find(b=>String(b.id)===String(t.branchId));
      const user=(db.users||[]).find(u=>String(u.id)===String(t.userId));
      return String(t.code||'').toLowerCase().includes(q)
        || String(branch?.name||branch?.code||'').toLowerCase().includes(q)
        || String(user?.username||user?.name||'').toLowerCase().includes(q)
        || (t.plays||[]).some(p=>String(p.number||'').toLowerCase().includes(q) || String(p.lottery||'').toLowerCase().includes(q) || String(p.type||'').toLowerCase().includes(q));
    });
    tickets=tickets.sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))).map(t=>{
      const branch=(db.branches||[]).find(b=>String(b.id)===String(t.branchId));
      const user=(db.users||[]).find(u=>String(u.id)===String(t.userId));
      return {...t,branchName:vf224StableBranchName(branch,t.branchId),userName:user?.username||user?.name||''};
    });
    const scopedBranchIds=new Set(tickets.map(t=>String(t.branchId)));
    const results=(db.results||[]).filter(r=>resultOnDates(r,dates) && (lotteryId==='all' || String(r.lotteryId)===String(lotteryId)));
    const byType={directo:0,pale:0,superpale:0,tripleta:0};
    for(const t of tickets){ for(const p of (t.plays||[])){ const k=String(p.type||'').toLowerCase(); if(byType[k]!==undefined) byType[k]+=Number(p.amount||0); }}
    const vendido=tickets.reduce((a,t)=>a+ticketSold(t),0);
    const premios=tickets.reduce((a,t)=>a+ticketPrize(t),0);
    const pagado=tickets.reduce((a,t)=>a+ticketPaidOnTicket(t),0);
    const summary={
      tickets:tickets.length,
      vendido,
      premios,
      pagado,
      neto:vendido-pagado,
      pendientes:tickets.filter(t=>String(t.status||'').toUpperCase()==='PENDIENTE').length,
      ganadores:tickets.filter(t=>['GANADOR','SACADO'].includes(String(t.status||'').toUpperCase())).length,
      pagados:tickets.filter(t=>String(t.status||'').toUpperCase()==='PAGADO').length,
      perdedores:tickets.filter(t=>String(t.status||'').toUpperCase()==='PERDEDOR').length,
      cancelados:tickets.filter(t=>['ANULADO','CANCELADO'].includes(String(t.status||'').toUpperCase())).length,
      fraudes:tickets.filter(t=>String(t.status||'').toUpperCase()==='FRAUDE').length,
      byType
    };
    const aggregate=(key,defs)=>{
      const map=new Map();
      for(const t of tickets){
        const id=String(t[key]??'');
        if(!map.has(id)) map.set(id,{id,tickets:0,vendido:0,premios:0,pagado:0,pendientes:0,ganadores:0,anulados:0});
        const x=map.get(id),st=String(t.status||'').toUpperCase();
        x.tickets++; x.vendido+=ticketSold(t); x.premios+=ticketPrize(t); x.pagado+=ticketPaidOnTicket(t);
        if(st==='PENDIENTE')x.pendientes++; if(st==='GANADOR'||st==='SACADO')x.ganadores++; if(st==='ANULADO'||st==='CANCELADO')x.anulados++;
      }
      return [...map.values()].map(x=>({...x,name:defs(x.id)})).sort((a,b)=>b.vendido-a.vendido);
    };
    const branches=localOnly?(h43Local.branch?[h43Local.branch]:[]):filterByBranchScope(auth,db.branches||[]);
    const users=localOnly?[safeUser(auth.user)]:(db.users||[]).filter(u=>filterByBranchScope(auth,[{branchId:u.branchId}]).length).map(safeUser);
    const byBranch=aggregate('branchId',id=>branches.find(b=>String(b.id)===String(id))?.name||('Banca '+id));
    const byUser=aggregate('userId',id=>users.find(u=>String(u.id)===String(id))?.username||users.find(u=>String(u.id)===String(id))?.name||('Usuario '+id));
    return send(res,200,{ok:true,data:{tickets,results,summary,lotteries:activeLotteries(db),branches,users,byBranch,byUser,dates,branchIds:[...scopedBranchIds],localOnly,filtersLocked:localOnly,device:localOnly?h43Local.device:null}});
  }

  if(url.pathname==='/api/apk/sales-breakdown' && req.method==='GET'){
    const auth=requirePermModule(req,res,db,'reports:read','reportes','No tienes permiso para ver ventas por banca/usuario'); if(!auth) return;
    let dates=parseDatesFromQuery(url,'dates','date');
    if(!dates.length) dates=[systemDateKey(now(),db)];
    const branchId=url.searchParams.get('branchId')||'all';
    const userId=url.searchParams.get('userId')||'all';
    let tickets=filterByBranchScope(auth,[...(db.tickets||[])]).filter(t=>ticketOnDates(t,dates,db));
    if(branchId!=='all') tickets=tickets.filter(t=>String(t.branchId)===String(branchId));
    if(userId!=='all') tickets=tickets.filter(t=>String(t.userId)===String(userId));
    const branches=filterByBranchScope(auth,db.branches||[]);
    const users=(db.users||[]).filter(u=>filterByBranchScope(auth,[{branchId:u.branchId}]).length).map(safeUser);
    const group=(key,lookup)=>{
      const m=new Map();
      for(const t of tickets){
        const id=String(t[key]??'');
        if(!m.has(id))m.set(id,{id,name:lookup(id),tickets:0,vendido:0,premios:0,pagado:0,neto:0,pendientes:0,ganadores:0,perdedores:0,anulados:0});
        const x=m.get(id),st=String(t.status||'').toUpperCase();
        x.tickets++; x.vendido+=ticketSold(t); x.premios+=ticketPrize(t); x.pagado+=ticketPaidOnTicket(t);
        if(st==='PENDIENTE')x.pendientes++; if(st==='GANADOR'||st==='SACADO')x.ganadores++; if(st==='PERDEDOR')x.perdedores++; if(st==='ANULADO'||st==='CANCELADO')x.anulados++;
      }
      return [...m.values()].map(x=>({...x,neto:x.vendido-x.pagado})).sort((a,b)=>b.vendido-a.vendido);
    };
    const byBranch=group('branchId',id=>branches.find(b=>String(b.id)===String(id))?.name||('Banca '+id));
    const byUser=group('userId',id=>users.find(u=>String(u.id)===String(id))?.username||users.find(u=>String(u.id)===String(id))?.name||('Usuario '+id));
    const summary={tickets:tickets.length,vendido:tickets.reduce((a,t)=>a+ticketSold(t),0),premios:tickets.reduce((a,t)=>a+ticketPrize(t),0),pagado:tickets.reduce((a,t)=>a+ticketPaidOnTicket(t),0)};
    summary.neto=summary.vendido-summary.pagado;
    return send(res,200,{ok:true,data:{dates,summary,byBranch,byUser,branches,users}});
  }

  if(url.pathname==='/api/apk/report' && req.method==='GET'){
    const autoTouched=recalcAllTicketsWithResults(db); if(autoTouched) writeDb(db);
    const auth=requirePermModule(req,res,db,'reports:read','reportes','No tienes permiso para ver reportes'); if(!auth) return;
    let dates=parseDatesFromQuery(url,'dates','date');
    if(!dates.length) dates=[new Date().toISOString().slice(0,10)];
    const branchId=url.searchParams.get('branchId')||'all';
    let tickets=(db.tickets||[]).filter(t=>ticketOnDates(t,dates,db));
    if(branchId!=='all') tickets=tickets.filter(t=>String(t.branchId)===String(branchId));
    const sold=tickets.reduce((a,t)=>a+ticketSold(t),0);
    const prizes=tickets.reduce((a,t)=>a+ticketPrize(t),0);
    const paid=(db.payments||[]).filter(p=>dates.includes(String(p.createdAt||'').slice(0,10)) && (branchId==='all'||String(p.branchId)===String(branchId))).reduce((a,p)=>a+Number(p.amount||0),0);
    const byLottery={};
    for(const t of tickets){ if(isCanceledTicket(t)) continue; for(const p of (t.plays||[])){ const k=p.lottery||p.lotteryId; byLottery[k] ||= {loteria:k, venta:0, premios:0, neto:0}; byLottery[k].venta+=Number(p.amount||0); }}
    for(const t of tickets.filter(t=>!isCanceledTicket(t)&&Number(t.prize||0)>0)){ const k=(t.plays&&t.plays[0]&&(t.plays[0].lottery||t.plays[0].lotteryId))||'Premios'; byLottery[k] ||= {loteria:k, venta:0, premios:0, neto:0}; byLottery[k].premios+=Number(t.prize||0); }
    Object.values(byLottery).forEach(x=>x.neto=x.venta-x.premios);
    const results=(db.results||[]).filter(r=>dates.includes(r.date));
    const winners=tickets.filter(t=>['GANADOR','PAGADO'].includes(t.status));
    const branch=db.branches.find(b=>String(b.id)===String(branchId)) || db.branches[0] || {};
    const dateLabel=dates.length===1?dates[0]:dates[0]+' … '+dates[dates.length-1]+' ('+dates.length+' días)';
    return send(res,200,{ok:true,data:{date:dateLabel,dates,branch,summary:{fondo:0,vendido:sold,sacado:prizes,pagado:paid,neto:sold-paid,balanceMasVentas:sold-paid},metrics:{ticketsPendientes:tickets.filter(t=>t.status==='PENDIENTE').length,ticketsGanadores:tickets.filter(t=>t.status==='GANADOR').length,ticketsPerdedores:tickets.filter(t=>t.status==='PERDEDOR').length,ventasTotales:sold,premiosNetos:prizes,balance:sold-paid},byLottery:Object.values(byLottery),results,winners}});
  }

  const securePay=url.pathname.match(/^\/api\/tickets\/([^\/]+)\/secure-pay$/);
  if(securePay && req.method==='PATCH'){
    const auth=requirePermModule(req,res,db,'tickets:pay','pagar','No tienes permiso para pagar premios'); if(!auth) return;
    const code=decodeURIComponent(securePay[1]);
    const ticket=db.tickets.find(t=>String(t.id)===code || t.code===code);
    if(!ticket) return send(res,404,{ok:false,message:'Ticket Inválido'});
    const payScope=paymentScopeDecision(auth,db,ticket);
    if(!payScope.ok) return send(res,403,{ok:false,code:'PAYMENT_BRANCH_SCOPE',message:'Este ticket pertenece a otra banca y la banca actual no permite pagos externos'});
    const ticketDate=ticketDateKey(ticket,db);
    const hasOfficial=(ticket.plays||[]).some(p=>(db.results||[]).some(r=>String(r.lotteryId)===String(p.lotteryId) && r.date===ticketDate));
    if(!hasOfficial) return send(res,400,{ok:false,message:'Ticket Inválido: no existen resultados oficiales para ese sorteo'});
    recalcTicketWithAllResults(db,ticket);
    if(ticket.status!=='GANADOR') return send(res,400,{ok:false,message:'Ticket Inválido'});
    const pending=Number(ticket.prize||0)-Number(ticket.paidAmount||0);
    if(pending<=0) return send(res,400,{ok:false,message:'Ticket Inválido'});
    const payment={id:uid(),ticketId:ticket.id,code:ticket.code,branchId:ticket.branchId,ticketBranchId:ticket.branchId,paidAtBranchId:payScope.payerBranchId,crossBranch:payScope.crossBranch,userId:auth.user.id,amount:pending,createdAt:now()};
    db.payments.unshift(payment); db.cashMovements ||= []; db.cashMovements.unshift({id:uid(),type:'egreso',amount:pending,concept:'Pago seguro premio '+ticket.code,branchId:payScope.payerBranchId,userId:auth.user.id,createdAt:now()}); ticket.paidAmount=Number(ticket.paidAmount||0)+pending; ticket.status='PAGADO'; ticket.updatedAt=now(); ticket.lastPaymentBranchId=payScope.payerBranchId; audit(db,'TICKET_SECURE_PAY',`${ticket.code} RD$ ${pending}${payScope.crossBranch?' · pago cruzado':''}`,auth.user.username); writeDb(db); return send(res,200,{ok:true,data:{ticket,payment}});
  }

  if(url.pathname==='/api/settings/offline' && req.method==='PATCH'){
    const auth=requirePerm(req,res,db,'settings:update'); if(!auth) return;
    if(!isSuperAdmin(auth)) return send(res,403,{ok:false,message:'Solo el administrador principal puede cambiar el modo offline'}); const b=await readBody(req);
    if(b.policy!==undefined) db.settings.offlinePolicy=String(b.policy);
    if(b.enabled!==undefined) { db.settings.offlineSalesEnabled=!!b.enabled; if(b.enabled && db.settings.offlinePolicy==='never') db.settings.offlinePolicy='always'; if(!b.enabled) db.settings.offlinePolicy='never'; }
    audit(db,'SETTINGS_OFFLINE',`policy=${db.settings.offlinePolicy}`,auth.user.username); writeDb(db);
    wsNotifyPos('settings:update',{offlinePolicy:db.settings.offlinePolicy}); wsNotifyAdmins('settings:update',{offlinePolicy:db.settings.offlinePolicy});
    return send(res,200,{ok:true,data:{offlinePolicy:db.settings.offlinePolicy,offlineSalesEnabled:db.settings.offlinePolicy!=='never'}});
  }
  if(url.pathname==='/api/remote/force-logout' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'apk:remote-block'); if(!auth) return; const b=await readBody(req);
    const removed=revokeSessions(db,{userId:b.userId,deviceCode:b.deviceCode,token:b.token,sessionId:b.sessionId});
    const message=b.message||'Sesión cerrada remotamente por el administrador.';
    if(b.userId) wsEmitForceLogout({ userId:Number(b.userId), message, code:'REMOTE_LOGOUT' });
    if(b.deviceCode) wsEmitForceLogout({ deviceCode:b.deviceCode, message, code:'REMOTE_LOGOUT' });
    audit(db,'REMOTE_FORCE_LOGOUT',`${removed} sesiones · ${message}`,auth.user.username,{meta:b});
    writeDb(db);
    return send(res,200,{ok:true,removed,message});
  }
  if(url.pathname==='/api/remote/force-sync' && req.method==='POST'){
    const auth=requirePerm(req,res,db,'sync:admin'); if(!auth) return; const b=await readBody(req);
    wsEmitSyncRefresh(b.branchId?Number(b.branchId):null);
    audit(db,'REMOTE_FORCE_SYNC',`branch=${b.branchId||'all'}`,auth.user.username);
    return send(res,200,{ok:true,message:'Sincronización forzada enviada por WebSocket'});
  }
  return send(res,404,{ok:false,message:'Ruta no encontrada'});
};
function requestErrorResponse(res,error,requestId){
  console.error(`[V175][REQUEST-ERROR] ${requestId} · ${String(error?.stack||error?.message||error)}`);
  if(res.headersSent||res.writableEnded) return;
  const status=Math.max(400,Math.min(599,Number(error?.statusCode||500)));
  const safeMessage=status<500?String(error?.message||'Solicitud inválida'):'Error interno procesando la solicitud';
  return send(res,status,{ok:false,code:String(error?.code||(status===413?'REQUEST_TOO_LARGE':'INTERNAL_ERROR')),message:safeMessage,requestId});
}
const requestHandler=(req,res)=>{
  const requestId=crypto.randomBytes(8).toString('hex');
  req.vfRequestId=requestId;
  res.setHeader('X-Request-Id',requestId);
  observeRequestLifecycle(req,res,requestId);
  const execute=()=>requestPersistenceContext.run({method:String(req.method||'GET').toUpperCase(),path:String(req.url||''),requestId,persistenceRequested:false,expectedRevision:0,expectedChecksum:''},()=>coreRequestHandler(req,res));
  const promise=requestNeedsMutationLock(req)
    ? enqueueSerializedMutation(execute,{method:req.method,path:req.url,requestId})
    : Promise.resolve().then(execute);
  return promise.catch(error=>requestErrorResponse(res,error,requestId));
};

function createRuntimeServer(){
  const hasKey=!!HTTPS_KEY_FILE, hasCert=!!HTTPS_CERT_FILE;
  if(hasKey!==hasCert) throw new Error('VF_HTTPS_KEY y VF_HTTPS_CERT deben configurarse juntos');
  if(hasKey&&hasCert){
    return https.createServer({key:fs.readFileSync(HTTPS_KEY_FILE),cert:fs.readFileSync(HTTPS_CERT_FILE)},requestHandler);
  }
  if(REQUIRE_TLS&&!TRUST_PROXY) throw new Error('VF_REQUIRE_TLS=true exige certificado directo o VF_TRUST_PROXY=true');
  return http.createServer(requestHandler);
}
const server=createRuntimeServer();
const runtimeScheme=(HTTPS_KEY_FILE&&HTTPS_CERT_FILE)?'https':'http';
async function startRuntimeServer(){
  await initializePostgres();
  await initializeDurableState();
  server.listen(PORT,HOST,()=>{
    startPostRestoreSchedulers();
    console.log(`LOTERIAS DOMINICANAS v${BUILD_VERSION} en ${runtimeScheme}://${HOST}:${PORT}`);
    console.log(`[V175] env=${RUNTIME_ENV} · forceHttps=${FORCE_HTTPS} · trustProxy=${TRUST_PROXY} · mutationLock=${MUTATION_LOCK_ENABLED} · publicUrl=${PUBLIC_URL||'(no configurada)'}`);
    console.log(`[R50 H9][DURABLE] almacenamiento=${durableReady?'PostgreSQL permanente':'JSON local'} · pendiente=${durablePendingJson!==null}`);
    if(RUNTIME_ENV==='production'&&!FORCE_HTTPS&&runtimeScheme!=='https')console.warn('[R48][TLS] Producción está funcionando sin VF_FORCE_HTTPS. Se conserva HTTP por compatibilidad local; active HTTPS/WSS antes de publicar fuera de la red privada.');
  });
}
startRuntimeServer().catch((error)=>{
  console.error('[R50][POSTGRES] Inicio detenido:',String(error?.message||error));
  process.exit(1);
});
const observabilityTimer=setInterval(()=>{try{evaluateRuntimeAlerts()}catch(e){console.error('[V175][OBSERVABILITY]',String(e?.message||e))}},30000);
observabilityTimer.unref?.();
let shutdownStarted=false;
async function gracefulShutdown(signal){
  if(shutdownStarted) return; shutdownStarted=true;
  console.log(`[V175] Cierre ordenado solicitado: ${signal}`);
  clearTimeout(autoImportTimer);if(localBackupTimer)clearInterval(localBackupTimer);if(durableBackupTimer)clearInterval(durableBackupTimer);
  server.close(()=>{});
  try{await mutationTail}catch{}
  try{await closeDurableState()}catch(error){console.error('[R50 H2][DURABLE] Error al cerrar:',String(error?.message||error))}
  try{await closePostgres()}catch(error){console.error('[R50][POSTGRES] Error al cerrar:',String(error?.message||error))}
  const timeout=setTimeout(()=>process.exit(1),5000); timeout.unref?.();
  server.close(()=>{clearTimeout(timeout);process.exit(0)});
}
process.on('SIGINT',()=>gracefulShutdown('SIGINT'));
process.on('SIGTERM',()=>gracefulShutdown('SIGTERM'));

const wss = new WebSocketServer({ noServer: true });
// H33: una conexión lenta no se elimina por uno o dos pings demorados.
// Se conserva heartbeat, pero la desconexión solo se confirma tras 180 segundos.
const WS_PING_MS = 45000;
const WS_STALE_MS = 180000;
setInterval(()=>{
  let liveDb=null;
  try{liveDb=readDb()}catch{}
  for(const client of wsClients){
    if(client.ws.readyState!==1) continue;
    if(Date.now()-client.lastPongAt>WS_STALE_MS){try{client.ws.terminate()}catch{}continue;}
    const liveAuth=liveDb?wsAuthFromTokenHash(liveDb,client.tokenHash):null;
    const block=liveAuth?sessionBlockReason(liveDb,liveAuth,client.deviceCode,'',{requirePresentedHardware:false}):{code:'SESSION_INVALID',message:'Sesión inválida o vencida'};
    if(block){
      wsSend(client,'force_logout',{forceLogout:true,...block});
      try{client.ws.close(4403,'Forbidden')}catch{}
      continue;
    }
    wsSend(client,'ping',{serverTime:now()});
  }
},WS_PING_MS);

server.on('upgrade', (req, socket, head)=>{
  let pathname = '/';
  try{ pathname = new URL(req.url, `${requestProto(req)}://localhost:${PORT}`).pathname; }catch{}
  if(pathname !== '/ws'){ socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, (ws)=> wss.emit('connection', ws, req));
});

wss.on('connection', (ws, req)=>{
  const url = new URL(req.url, `${requestProto(req)}://localhost:${PORT}`);
  const token = url.searchParams.get('token') || '';
  const deviceCode = url.searchParams.get('deviceCode') || '';
  const clientType = (url.searchParams.get('client') || 'pos').toLowerCase();
  const db = readDb();
  const auth = wsAuthFromToken(db, token);
  const client = { ws, tokenHash:sessionTokenHash(token), deviceCode, clientType, userId:null, username:'', branchId:null, authenticated:false, connectedAt:now(), lastPongAt:Date.now() };
  wsClients.add(client);

  if(!auth){
    wsSend(client,'error',{message:'Sesión inválida o vencida'});
    ws.close(4401,'Unauthorized');
    wsClients.delete(client);
    return;
  }
  const initialBlock=sessionBlockReason(db,auth,deviceCode,'',{requirePresentedHardware:false});
  if(initialBlock){
    revokeSessions(db,{sessionId:auth.session.id});
    writeDb(db,{bumpRevision:false});
    wsSend(client,'force_logout',{forceLogout:true,...initialBlock});
    ws.close(4403,'Forbidden');
    wsClients.delete(client);
    return;
  }

  client.authenticated = true;
  client.userId = auth.user.id;
  client.username = auth.user.username;
  client.roleId = auth.user.roleId;
  client.ownerUserId = Number((isSubAdmin(auth)?auth.user:subAdminOwnerForUser(db,auth.user))?.id||0)||null;
  const wsDevice=deviceCode?findDeviceByCode(db,deviceCode):null;
  client.branchId = Number(wsDevice?.branchId||auth.user.branchId || (auth.user.branchIds||[])[0] || 1);
  wsSend(client, 'connected', { ok:true, clientType, userId:client.userId, deviceCode, branchId:client.branchId, serverTime:now(), version:db.meta?.version||BUILD_VERSION, dataRevision:dataRevisionOf(db), settingsRevision:settingsRevisionOf(db), resultRevision:resultRevisionOf(db), resultSync:resultSyncStatus(db), recoveryPull:'/api/sync/pull', activationUi:apkActivationUiPolicy(), ...apkActivationUiPolicy() });
  wsNotifyAdmins('client:join', { clientType, userId:client.userId, username:client.username, deviceCode, branchId:client.branchId, workspaceOwnerId:client.ownerUserId });

  ws.on('message',(raw)=>{
    client.lastPongAt=Date.now();
    let msg={};
    try{msg=JSON.parse(String(raw))}catch{return}
    const liveDb=readDb();
    const liveAuth=wsAuthFromTokenHash(liveDb,client.tokenHash);
    const block=liveAuth?sessionBlockReason(liveDb,liveAuth,deviceCode,'',{requirePresentedHardware:false}):{code:'SESSION_INVALID',message:'Sesión inválida o vencida'};
    if(block){
      wsSend(client,'force_logout',{forceLogout:true,...block});
      try{ws.close(4403,'Forbidden')}catch{}
      return;
    }
    if(msg.type==='ping'){wsSend(client,'pong',{serverTime:now()});return}
    if(msg.type==='pong') return;
    if(msg.type==='sync_request') wsSend(client,'sync:refresh',{reason:'manual',serverTime:now(),dataRevision:dataRevisionOf(liveDb),settingsRevision:settingsRevisionOf(liveDb),resultRevision:resultRevisionOf(liveDb),lastResultSyncAt:liveDb.settings?.lastResultSyncAt||null,resultSync:resultSyncStatus(liveDb),recoveryPull:'/api/sync/pull'});
  });

  ws.on('close', ()=>{
    wsClients.delete(client);
    wsNotifyAdmins('client:leave', { clientType, userId:client.userId, username:client.username, deviceCode, branchId:client.branchId, workspaceOwnerId:client.ownerUserId });
  });
});

// ─── Auto-backup diario ────────────────────────────────────────────────────
function runAutoBackup(){
  try{
    const db=JSON.parse(fs.readFileSync(DB_FILE,'utf8'));
    const dir=backupDirPath();
    const dateStr=new Date().toISOString().slice(0,10);
    const file=path.join(dir,`db-backup-${dateStr}.json`);
    fs.writeFileSync(file,JSON.stringify(db,null,2));
    const sha256=sha256File(file);
    fs.writeFileSync(file+'.sha256',sha256+'\n');
    // Mantener solo los ultimos 30 backups automáticos y sus hashes.
    const files=fs.readdirSync(dir).filter(f=>f.startsWith('db-backup-')&&f.endsWith('.json')).sort();
    if(files.length>30) files.slice(0,files.length-30).forEach(f=>{ try{fs.unlinkSync(path.join(dir,f))}catch{} try{fs.unlinkSync(path.join(dir,f+'.sha256'))}catch{} });
    console.log(`[BACKUP] Auto-backup guardado: ${file} · SHA256 ${sha256.slice(0,12)}`);
  }catch(e){ console.error('[BACKUP] Error en auto-backup:',e.message); }
}
// R50 H3 inicia backups únicamente después de restaurar PostgreSQL.
let localBackupTimer=null,durableBackupTimer=null;

// ─── Auto-import de resultados casi en tiempo real ─────────────────────────
let autoImportTimer=null,autoImportRunning=false;
function autoImportDelayMs(db){return Math.round(clampNumber(db?.settings?.autoImportEverySeconds,15,3600,30)*1000)}
async function runAutoImport(){
  if(autoImportRunning)return;autoImportRunning=true;try{const db=readDb();ensureResultSourceSettings(db);if(!db.settings.resultAutoSyncEnabled)return;const sources=(db.resultSources||[]).filter(source=>source.active&&(source.requirePreviewApproval===false||source.mappingApprovedAt)).sort((a,b)=>Number(a.priority||1)-Number(b.priority||1));if(!sources.length)return;const run=await importFromSourcesWithFallback(db,sources,{id:0,username:'auto-import'});db.settings.lastResultSyncAt=now();const {imported,corrected,conflicts,touched}=run;const rejected=(run.details||[]).reduce((a,x)=>a+Number(x.rejected||0),0);if(imported>0||corrected>0||conflicts>0||touched>0||rejected>0){audit(db,'AUTO_IMPORT_RESULTS',`Fuentes ${run.usedSourceName||'ninguna'} · nuevos ${imported} · revisión ${conflicts} · bloqueados ${rejected} · tickets ${touched}`,'sistema');wsNotifyPos('results:update',{imported,corrected,conflicts,rejected,touched});wsNotifyAdmins('sync:refresh',{source:'auto-import',usedSourceName:run.usedSourceName,imported,corrected,conflicts,rejected,touched});wsBroadcast('sync:refresh',{source:'auto-import'});console.log(`[AUTO-IMPORT] ${run.usedSourceName||'sin fuente'} · nuevos ${imported} · revisión ${conflicts} · bloqueados ${rejected}`)}writeDb(db)}catch(error){console.error('[AUTO-IMPORT] Error:',error.message)}finally{autoImportRunning=false;scheduleAutoImport()}}
function scheduleAutoImport(){
  clearTimeout(autoImportTimer);
  if(!runtimeSchedulersStarted)return;
  let delay=30000;try{delay=autoImportDelayMs(readDb())}catch{}
  resultSyncRuntime.nextSyncAt=new Date(Date.now()+delay).toISOString();
  autoImportTimer=setTimeout(()=>runAutoImport().catch(e=>console.error('[AUTO-IMPORT H3] Scheduler:',e.message)),delay);
  autoImportTimer.unref?.();
}
let runtimeSchedulersStarted=false;
const resultSyncRuntime={state:'starting',schedulerStarted:false,startedAt:null,lastAttemptAt:null,lastSuccessAt:null,nextSyncAt:null,lastError:'',lastSourceUsed:'',lastSummary:null,wakeRecoveryAt:null};
function resultSyncStatus(dbSnapshot=null){
  let db=dbSnapshot;if(!db){try{db=readDb()}catch{db=null}}
  const active=(db?.resultSources||[]).filter(source=>source.active&&(source.requirePreviewApproval===false||source.mappingApprovedAt));
  const durable=durableStateStatus();
  return {serverConnected:true,serverReady:runtimeSchedulersStarted,schedulerStarted:resultSyncRuntime.schedulerStarted,state:resultSyncRuntime.state||db?.settings?.resultSyncState||'idle',enabled:db?.settings?.resultAutoSyncEnabled!==false,intervalSeconds:Number(db?.settings?.autoImportEverySeconds||30),lastAttemptAt:resultSyncRuntime.lastAttemptAt||db?.settings?.lastResultSyncAttemptAt||null,lastSyncAt:resultSyncRuntime.lastSuccessAt||db?.settings?.lastResultSyncAt||null,nextSyncAt:resultSyncRuntime.nextSyncAt||null,lastError:resultSyncRuntime.lastError||db?.settings?.lastResultSyncError||'',lastSourceUsed:resultSyncRuntime.lastSourceUsed||db?.settings?.lastResultSourceUsed||'',lastSummary:resultSyncRuntime.lastSummary||db?.settings?.lastResultSyncSummary||null,activeSourceCount:active.length,wsClients:wsStats().total,storageReady:durable.ready,storageMode:durable.mode,wakeRecoveryAt:resultSyncRuntime.wakeRecoveryAt,serverTime:now()};
}
function broadcastResultSyncStatus(dbSnapshot=null){
  const payload=resultSyncStatus(dbSnapshot);wsNotifyPos('result-sync:status',payload);wsNotifyAdmins('result-sync:status',payload);return payload;
}
function startPostRestoreSchedulers(){
  if(runtimeSchedulersStarted)return;
  runtimeSchedulersStarted=true;resultSyncRuntime.schedulerStarted=true;resultSyncRuntime.startedAt=now();resultSyncRuntime.wakeRecoveryAt=resultSyncRuntime.startedAt;resultSyncRuntime.state='starting';
  try{seedDominicanSources()}catch(error){console.error('[R50 H3][SEED]',String(error?.message||error))}
  try{const db=readDb();const mig=migrateLegacyResultMappings(db);if(mig.remapped||mig.deduped||mig.recalculated){audit(db,'RESULT_MIGRATION_H3',`Remapeados ${mig.remapped}, duplicados ${mig.deduped}, tickets ${mig.recalculated}`,'sistema');writeDb(db)}}catch(error){console.error('[R50 H3][MIGRATION]',String(error?.message||error))}
  runAutoBackup();
  localBackupTimer=setInterval(runAutoBackup,1000*60*60*6);localBackupTimer.unref?.();
  durableBackupTimer=setInterval(()=>{createDurableBackup('scheduled').catch(error=>console.error('[R50 H3][DURABLE] Backup PostgreSQL:',String(error?.message||error)))},DURABLE_BACKUP_INTERVAL_MS);durableBackupTimer.unref?.();
  const startupTimer=setTimeout(()=>runAutoImport().catch(error=>console.error('[AUTO-IMPORT H3] Recuperación inicial:',String(error?.message||error))),1000);startupTimer.unref?.();
  console.log('[R50 H8] Restauración PostgreSQL confirmada; espacios independientes, permisos y límites listos.');
}
// R50 H3 programa la primera sincronización después de restaurar PostgreSQL y abrir el servidor.

// ─── Fuentes preconfiguradas de loterías dominicanas ──────────────────────
function seedDominicanSources(){
  try{
    const db=readDb();
    if(!db.resultSources) db.resultSources=[];
    const existingNames=db.resultSources.map(s=>s.name.toLowerCase());
    const sources=[
      {
        name:'Loterías RD — dgiiapicloud (GRATIS)',
        url:'https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest',
        type:'dgii-rd',
        active:true,
        priority:1,
        notes:'API gratuita con Nacional, Leidsa, Real, Loteka, La Primera, Anguila, King Lottery, NY, Florida. Se actualiza 3 veces al día.'
      },
    ];
    let added=0;
    sources.forEach(s=>{
      if(!existingNames.includes(s.name.toLowerCase())){
        db.resultSources.push({id:uid(),...s,createdAt:now()});
        added++;
      }
    });
    if(added>0){ writeDb(db); console.log(`[SEED] ${added} fuentes de resultados agregadas (dgiiapicloud RD)`); }
    // Desactivar fuentes demo obsoletas
    (db.resultSources||[]).forEach(s=>{
      if(String(s.url||'').includes('localhost')||String(s.name||'').toLowerCase().includes('demo')){
        if(s.active){ s.active=false; s.notes=(s.notes||'')+' [desactivada automáticamente]'; }
      }
    });
    writeDb(db);
  }catch(e){ console.error('[SEED] Error en seedDominicanSources:',e.message); }
}
// R50 H3 ejecuta el seed después de restaurar PostgreSQL.



// ==================== LIZLOTTERY V5 · V186 SCRAPER ROBUSTO ====================
const VF186_ENLOTERIA_URL='https://enloteria.com/resultados-loterias-hoy';
const VF186_DOMINICAN_DRAWS=[
  'La Primera','El Quinielón Día','La Primera Noche','Loto 5','El Quinielón Noche',
  'LoteDom','El Quemaito Mayor','Gana Más','Nacional Noche',
  'Real','Rapidita Extraordinaria','Loto Pool Real','Chance Real','Loto Real',
  'Leidsa','Loto','Loto Pool','Super Kino TV',
  'La Suerte','La Suerte 6PM',
  'Loteka','Chance Express','Chance Express Extraordinario','MegaChance',
  'Repartidera del MegaChance','Toca 3','Lotto Loteka'
];
const VF186_SPANISH_MONTHS={enero:1,febrero:2,marzo:3,abril:4,mayo:5,junio:6,julio:7,agosto:8,septiembre:9,setiembre:9,octubre:10,noviembre:11,diciembre:12};
function vf186Fold(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function vf186DecodeEntities(value){return String(value||'').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&#(\d+);/g,(_,n)=>{try{return String.fromCodePoint(Number(n))}catch{return ''}}).replace(/&#x([0-9a-f]+);/gi,(_,n)=>{try{return String.fromCodePoint(parseInt(n,16))}catch{return ''}})}
function vf186HtmlLines(raw){
  let text=String(raw||'').slice(0,2000000);
  text=text.replace(/<!--[\s\S]*?-->/g,' ').replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ');
  text=text.replace(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi,(_,inside)=>`\n[HEAD:${vf186DecodeEntities(String(inside).replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim()}]\n`);
  text=text.replace(/<img\b[^>]*\balt\s*=\s*(["'])(.*?)\1[^>]*>/gi,(_,q,alt)=>`\n[IMG:${vf186DecodeEntities(alt)}]\n`);
  text=text.replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/(?:div|section|article|li|tr|td|th|p|a|button|span)>/gi,'\n');
  text=text.replace(/<[^>]+>/g,' ');text=vf186DecodeEntities(text);
  return text.split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,25000);
}
function vf186SpanishDate(value){
  const raw=String(value||'').trim();let d=parseDateValue(raw,'auto');if(d)return d;
  const f=vf186Fold(raw),m=f.match(/\b(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(?:\s+de|,)?\s+(20\d{2})\b/);
  if(!m)return '';const day=Number(m[1]),month=VF186_SPANISH_MONTHS[m[2]],year=Number(m[3]);const dt=new Date(Date.UTC(year,month-1,day));
  return dt.getUTCFullYear()===year&&dt.getUTCMonth()===month-1&&dt.getUTCDate()===day?`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`:'';
}
function vf186NumberLine(value){const m=String(value||'').trim().match(/^(?:resultado\s*[123]\s*)?(\d{1,2})$/i);return m?String(m[1]).padStart(2,'0'):''}
function vf186IsDominicanDrawName(value){const folded=vf186Fold(value);return VF186_DOMINICAN_DRAWS.some(name=>{const allowed=vf186Fold(name);return folded===allowed||folded.startsWith(allowed+' ')||allowed.startsWith(folded+' ')})}
function vf188IsAnguillaDrawName(value){return /^anguilla(?:\s+|$)/.test(vf186Fold(value))}
function vf188SourceAllowsDraw(value,source){if(source?.onlyDominican===false)return true;return vf186IsDominicanDrawName(value)||(source?.includeAnguilla!==false&&vf188IsAnguillaDrawName(value))}
function vf186KnownDrawName(line,db,source){
  const clean=String(line||'').replace(/^\[HEAD:/i,'').replace(/\]$/,'').replace(/^[-–—•#\s]+/,'').trim();if(!clean||clean.length>80)return '';
  const folded=vf186Fold(clean);if(!folded||/^(hoy|ayer|anteayer|todas|dominicanas|extranjeras|loterias|lottos|confirmacion|estado de la suscripcion|ver todas)$/.test(folded))return '';
  if(!vf188SourceAllowsDraw(clean,source))return '';
  const dbNames=(db.lotteries||[]).filter(l=>l.active!==false).map(l=>String(l.name||''));
  const candidates=[...VF186_DOMINICAN_DRAWS,...ANGUILLA_LOTTERIES_V188.map(x=>x.name),...dbNames].filter(Boolean).sort((a,b)=>b.length-a.length);
  const exact=candidates.find(name=>vf186Fold(name)===folded);if(exact)return clean;
  const prefix=candidates.find(name=>folded.startsWith(vf186Fold(name)+' ')||vf186Fold(name).startsWith(folded+' '));return prefix?clean:'';
}
// V187: identificación automática por alias, nombre y horario.
const VF187_ALIAS_TARGETS={
  'la primera':['La Primera'], 'la primera dia':['La Primera Día','La Primera'], 'primera dia':['La Primera Día','La Primera'],
  'la primera noche':['La Primera Noche'], 'primera noche':['La Primera Noche'],
  'el quinielon dia':['El Quinielón Día'], 'quinielon dia':['El Quinielón Día'],
  'el quinielon noche':['El Quinielón Noche'], 'quinielon noche':['El Quinielón Noche'],
  'lotedom':['LoteDom'], 'lote dom':['LoteDom'], 'gana mas':['Gana Más'], 'ganamas':['Gana Más'],
  'loteria nacional':['Nacional'], 'loteria nacional noche':['Nacional Noche','Nacional'], 'nacional noche':['Nacional Noche','Nacional'],
  'quiniela leidsa':['Leidsa'], 'leidsa quiniela':['Leidsa'], 'leidsa':['Leidsa'],
  'quiniela real':['Real'], 'real quiniela':['Real'], 'quiniela loteka':['Loteka'], 'loteka quiniela':['Loteka'],
  'suerte dominicana':['La Suerte'], 'la suerte dominicana':['La Suerte'], 'la suerte 6pm':['La Suerte 6PM'], 'la suerte 6 pm':['La Suerte 6PM'],
  'loto 5':['Loto 5'], 'el quemaito mayor':['El Quemaito Mayor'], 'rapidita extraordinaria':['Rapidita Extraordinaria'],
  'loto pool real':['Loto Pool Real'], 'chance real':['Chance Real'], 'loto real':['Loto Real'], 'loto pool':['Loto Pool'],
  'super kino tv':['Super Kino TV'], 'chance express':['Chance Express'], 'chance express extraordinario':['Chance Express Extraordinario'],
  'megachance':['MegaChance'], 'mega chance':['MegaChance'], 'repartidera del megachance':['Repartidera del MegaChance'],
  'toca 3':['Toca 3'], 'lotto loteka':['Lotto Loteka']
};
for(const def of ANGUILLA_LOTTERIES_V188){const key=vf186Fold(def.name);VF187_ALIAS_TARGETS[key]=[def.name];VF187_ALIAS_TARGETS[key.replace('anguilla ','anguilla ')]=[def.name]}
const VF187_GENERIC_WORDS=new Set(['loteria','lottery','quiniela','sorteo','resultados','resultado','dominicana','dominicanas','anguilla','de','del','el','la','los','las']);
function vf187SourceKey(source){try{return new URL(String(source?.url||'')).hostname.toLowerCase()}catch{return String(source?.id||source?.name||'fuente').toLowerCase()}}
function vf187AliasKey(name,time=''){return `${vf186Fold(name)}|${normalizeDrawTime(time)||''}`}
function vf187MeaningfulTokens(value){return vf186Fold(value).split(' ').filter(x=>x&&!VF187_GENERIC_WORDS.has(x)&&!/^\d{1,2}(?:am|pm)?$/.test(x))}
function vf187Variant(value){const f=vf186Fold(value);if(/\bnoche\b/.test(f))return 'noche';if(/\b(dia|mediodia|manana)\b/.test(f))return 'dia';if(/\btarde\b/.test(f))return 'tarde';return ''}
function vf187Minutes(value){const t=normalizeDrawTime(value);if(!t)return null;const [h,m]=t.split(':').map(Number);return h*60+m}
function vf187TimeFromLottery(lottery){return normalizeDrawTime(String(lottery?.name||''))||normalizeDrawTime(lottery?.drawTime||lottery?.closeTime||'')}
function vf187MinuteDistance(a,b){const x=vf187Minutes(a),y=vf187Minutes(b);if(x===null||y===null)return null;const d=Math.abs(x-y);return Math.min(d,1440-d)}
function vf187LotteryAliasLookup(db,source,name,drawTime){
  const sourceKey=vf187SourceKey(source),normalizedTime=normalizeDrawTime(drawTime)||'',full=vf187AliasKey(name,normalizedTime),plain=vf187AliasKey(name,''),aliases=(db.resultLotteryAliases||[]).filter(x=>String(x.sourceKey||'')===sourceKey),found=aliases.find(x=>String(x.aliasKey||'')===full)||(!normalizedTime?aliases.find(x=>String(x.aliasKey||'')===plain):null);
  if(!found)return null;const lottery=(db.lotteries||[]).find(l=>Number(l.id)===Number(found.lotteryId)&&l.active!==false);if(!lottery)return null;if(!db.__vfPreview){found.lastUsedAt=now();found.useCount=Number(found.useCount||0)+1}return lottery;
}
function vf187RememberLotteryAlias(db,source,rawName,drawTime,lottery,actor='automatic'){
  if(!lottery||!rawName||db.__vfPreview)return;db.resultLotteryAliases ||= [];const sourceKey=vf187SourceKey(source),normalizedTime=normalizeDrawTime(drawTime)||'',keys=normalizedTime?[vf187AliasKey(rawName,normalizedTime)]:[vf187AliasKey(rawName,'')];
  for(const key of [...new Set(keys)]){let rec=db.resultLotteryAliases.find(x=>String(x.sourceKey||'')===sourceKey&&String(x.aliasKey||'')===key);if(!rec){rec={id:uid(),sourceKey,aliasKey:key,rawName:String(rawName).slice(0,100),drawTime:normalizeDrawTime(drawTime)||'',lotteryId:lottery.id,lotteryName:lottery.name,createdAt:now(),createdBy:actor,useCount:0};db.resultLotteryAliases.unshift(rec)}else{rec.lotteryId=lottery.id;rec.lotteryName=lottery.name;rec.updatedAt=now();rec.updatedBy=actor}rec.lastUsedAt=now();rec.useCount=Number(rec.useCount||0)+1}db.resultLotteryAliases=db.resultLotteryAliases.slice(0,2000);
}
function vf187LotteryScore(lottery,rawName,drawTime,targets){
  const raw=vf186Fold(rawName),name=vf186Fold(lottery?.name||'');if(!raw||!name||lottery?.active===false)return -9999;let score=0;if(name===raw)score+=1400;const targetIndex=targets.findIndex(x=>vf186Fold(x)===name);if(targetIndex>=0)score+=1250-targetIndex*60;
  const rt=vf187MeaningfulTokens(raw),nt=vf187MeaningfulTokens(name),common=rt.filter(x=>nt.includes(x)),union=new Set([...rt,...nt]);if(union.size)score+=Math.round((common.length/union.size)*520);if(common.length&&common.length===Math.min(rt.length,nt.length))score+=180;if(name.includes(raw)||raw.includes(name))score+=220;
  const rv=vf187Variant(rawName),nv=vf187Variant(lottery?.name);if(rv&&nv&&rv!==nv)score-=700;else if(rv&&rv===nv)score+=180;if(rt.length>nt.length+1&&nt.length<=1)score-=180;const distance=vf187MinuteDistance(drawTime,vf187TimeFromLottery(lottery));if(distance!==null){if(distance<=10)score+=260;else if(distance<=30)score+=190;else if(distance<=60)score+=110;else if(distance<=120)score+=35;else score-=80}return score;
}
function vf187ResolveLotteryInfo(db,name,source,drawTime=''){
  const clean=String(name||'').replace(/\s+/g,' ').trim();if(!clean)return {lottery:null,matchType:'empty',confidence:0};if(!vf188SourceAllowsDraw(clean,source))return {lottery:null,matchType:'foreign',confidence:0};
  const stored=vf187LotteryAliasLookup(db,source,clean,drawTime);if(stored)return {lottery:stored,matchType:'saved-alias',confidence:100};const folded=vf186Fold(clean),targets=VF187_ALIAS_TARGETS[folded]||[],scored=(db.lotteries||[]).filter(l=>l.active!==false).map(l=>({lottery:l,score:vf187LotteryScore(l,clean,drawTime,targets)})).sort((a,b)=>b.score-a.score),best=scored[0],second=scored[1];
  if(best&&best.score>=720&&(!second||best.score-second.score>=70||best.score>=1250)){vf187RememberLotteryAlias(db,source,clean,drawTime,best.lottery,'automatic');return {lottery:best.lottery,matchType:targets.some(x=>vf186Fold(x)===vf186Fold(best.lottery.name))?'known-alias':'name-time',confidence:Math.min(99,Math.round(best.score/14))}}
  if(source?.autoCreateLotteries===false)return {lottery:null,matchType:'unresolved',confidence:0};const lottery=ensureSourceLottery(db,clean,source);if(!lottery)return {lottery:null,matchType:'unresolved',confidence:0};vf187RememberLotteryAlias(db,source,clean,drawTime,lottery,'automatic-create');return {lottery,matchType:db.__vfPreview?'auto-create-preview':'auto-created',confidence:88,pendingCreate:!!db.__vfPreview};
}
function vf186ResolveLottery(db,name,source,drawTime=''){return vf187ResolveLotteryInfo(db,name,source,drawTime).lottery}

function vf186ExtractNumbersFromLines(lines,start,end){
  const out={first:'',second:'',third:'',method:''};
  for(let i=start;i<end;i++){
    const img=String(lines[i]||'').match(/^\[IMG:(.+)\]$/i);if(!img)continue;const alt=vf186Fold(img[1]);let pos=0;if(/resultado 1|premio 1|primer/.test(alt))pos=1;else if(/resultado 2|premio 2|segund/.test(alt))pos=2;else if(/resultado 3|premio 3|tercer/.test(alt))pos=3;if(!pos)continue;
    for(let j=i+1;j<Math.min(end,i+5);j++){const n=vf186NumberLine(lines[j]);if(n){out[pos===1?'first':pos===2?'second':'third']=n;break}}
  }
  if(out.first&&out.second&&out.third){out.method='etiquetas de premios';return out}
  const tokens=[];
  for(let i=start;i<end;i++){const line=String(lines[i]||'');if(/avisame cuando salga|notificado cuando salga|publicidad|anuncio|telefono|whatsapp/i.test(vf186Fold(line)))continue;const n=vf186NumberLine(line);if(n)tokens.push(n);if(tokens.length>=8)break}
  if(!out.first)out.first=tokens[0]||'';if(!out.second)out.second=tokens[1]||'';if(!out.third)out.third=tokens[2]||'';if(out.first&&out.second&&out.third)out.method=out.method||'orden visual del bloque';return out;
}
function vf186ParseOrderedCards(db,text,source,profile='generic'){
  const lines=vf186HtmlLines(text),results=[],rejected=[],boundaries=[];const headings=[];
  for(let i=0;i<lines.length;i++){if(/^\[HEAD:/i.test(lines[i]))boundaries.push(i);const name=vf186KnownDrawName(lines[i],db,source);if(name)headings.push({i,name})}
  for(let h=0;h<headings.length;h++){
    const item=headings[h],nextBoundary=boundaries.find(x=>x>item.i),end=Math.min(lines.length,nextBoundary??item.i+45,item.i+60),block=lines.slice(item.i,end);let date='',drawTime='';
    for(const line of block){if(!date)date=vf186SpanishDate(line);if(!drawTime)drawTime=normalizeDrawTime(line)}
    if(!date&&source?.validation?.allowServerDateFallback)date=systemDateKey(now(),db);
    const nums=vf186ExtractNumbersFromLines(lines,item.i,end);
    if(!nums.first||!nums.second||!nums.third){if(block.some(x=>/avisame cuando salga|notificado cuando salga/i.test(vf186Fold(x))))continue;rejected.push({row:h+1,reason:`${item.name}: todavía no tiene tres premios publicados`,evidence:block.join(' · ').slice(0,800)});continue}
    const resolution=vf187ResolveLotteryInfo(db,item.name,source,drawTime),lottery=resolution.lottery;if(!lottery){rejected.push({row:h+1,reason:`Lotería no permitida o sin mapeo: ${item.name}`,evidence:block.join(' · ').slice(0,800)});continue}
    const evidence=[item.name,date,drawTime,`1ro ${nums.first}`,`2do ${nums.second}`,`3ro ${nums.third}`,`método ${nums.method}`,`lotería ${resolution.matchType}`].filter(Boolean).join(' · ').slice(0,800);const candidate=normalizeResultRow(db,{lotteryId:lottery.id,lottery:lottery.name,date,time:drawTime,first:nums.first,second:nums.second,third:nums.third,drawName:item.name},source,evidence);if(candidate){candidate._lotteryMatchType=resolution.matchType;candidate._lotteryConfidence=resolution.confidence;candidate._lotteryPendingCreate=!!resolution.pendingCreate;candidate._detectedLotteryName=lottery.name}
    if(!candidate){rejected.push({row:h+1,reason:`No se pudo normalizar ${item.name}`,evidence});continue}
    const check=validateImportedResult(db,candidate,source,evidence);if(!check.ok){rejected.push({row:h+1,reason:check.reason,evidence,candidate:publicPreviewCandidate(candidate)});continue}
    candidate.validationWarnings=check.warnings;candidate.scraperProfile=profile;candidate.detectionMethod=nums.method;results.push(candidate);
  }
  const unique=[];const seen=new Set();for(const r of results){const key=[r.lotteryId,r.date,r.drawTime,r.first,r.second,r.third].join('|');if(seen.has(key))continue;seen.add(key);unique.push(r)}
  return {results:unique,rejected,totalRows:headings.length,scraperProfile:profile};
}
function vf186ProfileForSource(source){
  const explicit=String(source?.scraperProfile||'auto').toLowerCase();if(explicit!=='auto')return explicit;
  try{const host=new URL(String(source?.url||'')).hostname.toLowerCase();if(host==='enloteria.com'||host.endsWith('.enloteria.com'))return 'enloteria'}catch{}
  return 'generic';
}
const vf186LegacyNormalizeResultSourceConfig=normalizeResultSourceConfig;
normalizeResultSourceConfig=function(raw={},current={}){
  const clean=vf186LegacyNormalizeResultSourceConfig(raw,current),b={...current,...(raw&&typeof raw==='object'?raw:{})};let profile=String(b.scraperProfile||'auto').toLowerCase();if(!['auto','enloteria','generic'].includes(profile))profile='auto';
  const scheduleMode=String(b.scheduleMode||'interval').toLowerCase()==='scheduled'?'scheduled':'interval';const times=Array.isArray(b.scheduleTimes)?b.scheduleTimes:String(b.scheduleTimes||'').split(/[,;\s]+/);
  clean.scraperProfile=profile;clean.pollEverySeconds=Math.round(clampNumber(b.pollEverySeconds,60,3600,300));clean.scheduleMode=scheduleMode;clean.scheduleTimes=[...new Set(times.map(x=>normalizeDrawTime(x)).filter(Boolean))].slice(0,40);clean.scheduleWindowMinutes=Math.round(clampNumber(b.scheduleWindowMinutes,5,120,30));clean.onlyDominican=b.onlyDominican!==false;clean.includeAnguilla=b.includeAnguilla!==false;
  if(vf186ProfileForSource(clean)==='enloteria'){clean.type='web';clean.simpleMode=true;clean.validation.allowServerDateFallback=true;clean.pollEverySeconds=Math.round(clampNumber(b.pollEverySeconds,60,3600,300));}
  return clean;
};
sourceConfigFingerprint=function(source){const clean=normalizeResultSourceConfig(source,source);const stable={name:clean.name,url:clean.url,type:clean.type,lotteryId:clean.lotteryId,defaultLottery:clean.defaultLottery,autoCreateLotteries:clean.autoCreateLotteries,simpleMode:clean.simpleMode,liveRefreshSeconds:clean.liveRefreshSeconds,scraperProfile:clean.scraperProfile,pollEverySeconds:clean.pollEverySeconds,scheduleMode:clean.scheduleMode,scheduleTimes:clean.scheduleTimes,scheduleWindowMinutes:clean.scheduleWindowMinutes,onlyDominican:clean.onlyDominican,includeAnguilla:clean.includeAnguilla,mapping:clean.mapping,validation:clean.validation};return crypto.createHash('sha256').update(JSON.stringify(stable)).digest('hex')};
const vf186LegacyParseSourcePayload=parseSourcePayload;
parseSourcePayload=function(db,text,source){
  const clean=normalizeResultSourceConfig(source,source),profile=vf186ProfileForSource(clean);
  if(String(clean.type||'').toLowerCase()==='web'&&profile==='enloteria')return vf186ParseOrderedCards(db,text,clean,'enloteria');
  const legacy=vf186LegacyParseSourcePayload(db,text,clean);if((legacy.results||[]).length)return {...legacy,scraperProfile:profile};
  if(String(clean.type||'').toLowerCase()==='web'){const generic=vf186ParseOrderedCards(db,text,clean,'generic');if(generic.results.length||generic.totalRows)return generic}
  return legacy;
};
function vf186WriteSourceLog(db,source,result,durationMs){db.resultSourceLogs ||= [];db.resultSourceLogs.unshift({id:uid(),sourceId:source?.id??null,sourceName:source?.name||'',url:String(source?.url||'').slice(0,1000),profile:vf186ProfileForSource(source),status:result?.ok===false?'ERROR':String(source?.lastStatus||'OK'),recognized:Number(result?.recognized||0),imported:Number(result?.imported||0),conflicts:Number(result?.conflicts||0),rejected:Number(result?.rejected||0),message:String(result?.message||source?.lastError||'').slice(0,500),durationMs:Number(durationMs||0),createdAt:now()});db.resultSourceLogs=db.resultSourceLogs.slice(0,1000)}
const vf186LegacySynchronizeSingleResultSource=synchronizeSingleResultSource;
synchronizeSingleResultSource=async function(db,source,authUser){const started=Date.now();const result=await vf186LegacySynchronizeSingleResultSource(db,source,authUser);source.lastAttemptAt=now();source.failureCount=result?.ok===false?Number(source.failureCount||0)+1:0;if(result?.ok===false)source.lastErrorAt=now();vf186WriteSourceLog(db,source,result,Date.now()-started);return result};
function vf186SourceDue(db,source){
  const last=new Date(source.lastAttemptAt||source.lastRunAt||0).getTime();const elapsed=Date.now()-(Number.isFinite(last)?last:0);
  if(String(source.scheduleMode||'interval')==='scheduled'&&Array.isArray(source.scheduleTimes)&&source.scheduleTimes.length){const offset=systemUtcOffsetMinutes(db),local=new Date(Date.now()+offset*60000),minute=local.getUTCHours()*60+local.getUTCMinutes(),window=Number(source.scheduleWindowMinutes||30);for(const t of source.scheduleTimes){const [h,m]=String(t).split(':').map(Number),target=h*60+m;if(minute>=target&&minute<=target+window&&elapsed>=60000)return true}return false}
  return elapsed>=Number(source.pollEverySeconds||300)*1000;
}
runAutoImport=async function(){
  if(autoImportRunning)return;autoImportRunning=true;try{const db=readDb();ensureResultSourceSettings(db);if(!db.settings.resultAutoSyncEnabled)return;const sources=(db.resultSources||[]).filter(source=>source.active&&(source.requirePreviewApproval===false||source.mappingApprovedAt)&&vf186SourceDue(db,source)).sort((a,b)=>Number(a.priority||1)-Number(b.priority||1));if(!sources.length)return;const run=await importFromSourcesWithFallback(db,sources,{id:0,username:'auto-import'});db.settings.lastResultSyncAt=now();const {imported,corrected,conflicts,touched}=run;const rejected=(run.details||[]).reduce((a,x)=>a+Number(x.rejected||0),0);audit(db,'AUTO_IMPORT_RESULTS',`Fuentes ${run.usedSourceName||sources.map(x=>x.name).join(', ')} · nuevos ${imported} · revisión ${conflicts} · bloqueados ${rejected} · tickets ${touched}`,'sistema');if(imported>0||corrected>0||conflicts>0||touched>0){wsNotifyPos('results:update',{imported,corrected,conflicts,rejected,touched});wsNotifyAdmins('sync:refresh',{source:'auto-import',usedSourceName:run.usedSourceName,imported,corrected,conflicts,rejected,touched});wsBroadcast('sync:refresh',{source:'auto-import'})}console.log(`[AUTO-IMPORT V186] ${sources.map(x=>x.name).join(', ')} · reconocidos ${run.recognized} · nuevos ${imported} · revisión ${conflicts} · bloqueados ${rejected}`);writeDb(db)}catch(error){console.error('[AUTO-IMPORT V186] Error:',error.message)}finally{autoImportRunning=false;scheduleAutoImport()}
};


// ==================== LIZLOTTERY V5 · V187 MAPEO AUTOMÁTICO ====================
publicPreviewCandidate=function(result){return {lotteryId:result._lotteryPendingCreate?null:result.lotteryId,lottery:result.lottery,detectedLotteryName:result._detectedLotteryName||result.lottery||result.drawName||'',lotteryMatchType:result._lotteryMatchType||'',lotteryConfidence:Number(result._lotteryConfidence||0),lotteryPendingCreate:!!result._lotteryPendingCreate,date:result.date,drawTime:result.drawTime||'',drawName:result.drawName||'',first:result.first,second:result.second,third:result.third,evidence:result.sourceEvidence||'',warnings:result.validationWarnings||[],confidence:Number(result._confidence||0),method:result._method||result.detectionMethod||''}};
prepareMasterConfirmedCandidates=function(db,rawCandidates,source,approved,auth){const base=Array.isArray(rawCandidates)&&rawCandidates.length?rawCandidates:(approved.candidates||[]),results=[],rejected=[];for(let i=0;i<base.length&&i<100;i++){const item=base[i]||{};if(item.selected===false)continue;const evidence=String(item.evidence||approved.candidates?.[i]?.evidence||'Vista verificada por Master').slice(0,800);let lottery=item.lotteryId?lotteryByAny(db,item.lotteryId):null;const rawDrawName=String(item.drawName||item.detectedLotteryName||item.lottery||approved.candidates?.[i]?.drawName||approved.candidates?.[i]?.detectedLotteryName||'').trim();if(!lottery&&rawDrawName){lottery=vf187ResolveLotteryInfo(db,rawDrawName,source,item.drawTime||item.time||'').lottery}if(!lottery){rejected.push({row:i+1,reason:`No se pudo identificar automáticamente la lotería${rawDrawName?': '+rawDrawName:''}`});continue}vf187RememberLotteryAlias(db,source,rawDrawName||lottery.name,item.drawTime||item.time||'',lottery,auth?.user?.username||'Master');const candidate=normalizeResultRow(db,{lotteryId:lottery.id,lottery:lottery.name,date:item.date,time:item.drawTime||item.time,first:item.first,second:item.second,third:item.third,drawName:rawDrawName||lottery.name},source,evidence);if(!candidate){rejected.push({row:i+1,reason:'No se pudo validar la lotería, fecha o primer premio'});continue}const check=validateImportedResult(db,candidate,source,evidence,{masterConfirmed:true});if(!check.ok){rejected.push({row:i+1,reason:check.reason,candidate:publicPreviewCandidate(candidate)});continue}candidate.validationWarnings=check.warnings;candidate.masterConfirmedAt=now();candidate.masterConfirmedBy=auth?.user?.username||'Master';candidate.sourceEvidence=('CONFIRMADO POR MASTER · '+evidence).slice(0,800);results.push(candidate)}if(!results.length)return {ok:false,message:rejected[0]?.reason||'No hay premios válidos seleccionados',rejected};return {ok:true,results,rejected}};
// ==================== FIN V187 MAPEO AUTOMÁTICO ====================

// ==================== FIN V186 SCRAPER ====================

// ==================== LIZLOTTERY V5 · V189 RESULTADOS POR FECHA + SYNC APK ====================
async function vf189FetchSourcePayload(source){
  const url=String(source?.type||'').toLowerCase()==='dgii-rd'
    ? 'https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest'
    : String(source?.url||'');
  const startedAt=Date.now();
  if(!url) return {sourceId:source?.id,ok:false,message:'Fuente sin URL',durationMs:0};
  try{
    const fetched=await fetchText(url,10000);
    return {sourceId:source.id,ok:fetched.ok,status:fetched.status,text:fetched.text,contentType:fetched.contentType,durationMs:Date.now()-startedAt,message:fetched.ok?'':`HTTP ${fetched.status}`};
  }catch(error){
    return {sourceId:source?.id,ok:false,status:0,text:'',durationMs:Date.now()-startedAt,message:String(error?.message||error)};
  }
}
function vf189ApplyFetchedSource(db,source,fetched,authUser){
  const startedAt=Date.now();
  source.lastAttemptAt=now();
  if(!fetched?.ok){
    source.lastRunAt=now();source.lastStatus='ERROR';source.lastError=String(fetched?.message||'No se pudo conectar');source.lastErrorAt=now();source.failureCount=Number(source.failureCount||0)+1;
    const result={ok:false,source:source.name,recognized:0,imported:0,corrected:0,conflicts:0,rejected:0,touched:0,message:source.lastError};
    vf186WriteSourceLog(db,source,result,Number(fetched?.durationMs||Date.now()-startedAt));return result;
  }
  let parsed;
  try{
    if(String(source.type||'').toLowerCase()==='dgii-rd') parsed=collectDgiiPreviewCandidates(db,JSON.parse(fetched.text),source);
    else parsed=parseSourcePayload(db,fetched.text,source);
  }catch(error){
    source.lastRunAt=now();source.lastStatus='ERROR';source.lastError='No se pudo procesar: '+String(error?.message||error);source.lastErrorAt=now();source.failureCount=Number(source.failureCount||0)+1;
    const result={ok:false,source:source.name,recognized:0,imported:0,corrected:0,conflicts:0,rejected:0,touched:0,message:source.lastError};
    vf186WriteSourceLog(db,source,result,Number(fetched.durationMs||Date.now()-startedAt));return result;
  }
  let imported=0,corrected=0,conflicts=0,touched=0;
  const results=Array.isArray(parsed?.results)?parsed.results:[],rejected=Array.isArray(parsed?.rejected)?parsed.rejected:[];
  for(const candidate of results){
    candidate.userId=authUser?.id||0;
    const up=upsertOfficialResult(db,candidate,authUser?.username||'auto-import');
    if(up.action==='inserted') imported++;
    if(up.action==='corrected') corrected++;
    if(up.action==='conflict') conflicts++;
    touched+=Number(up.touched||0);
  }
  source.lastRunAt=now();source.lastImported=imported;source.lastCorrected=corrected;source.lastConflicts=conflicts;source.lastRejected=rejected.length;source.lastStatus=conflicts?'CONFLICTO':(results.length?'OK':(rejected.length?'PROTEGIDO':'SIN_RESULTADOS'));source.lastError='';source.failureCount=0;source.lastContentHash=crypto.createHash('sha256').update(String(fetched.text||'')).digest('hex');
  const result={ok:true,source:source.name,recognized:results.length,imported,corrected,conflicts,rejected:rejected.length,rejectedDetails:rejected.slice(0,20),touched,message:conflicts?`${conflicts} resultado(s) enviados a Revisión Master`:(results.length?`${imported} nuevo(s); ${rejected.length} bloqueado(s)`:`Sin resultados válidos; ${rejected.length} bloqueado(s)`)};
  vf186WriteSourceLog(db,source,result,Number(fetched.durationMs||Date.now()-startedAt));return result;
}
runAutoImport=async function(){
  if(autoImportRunning)return resultSyncStatus();
  autoImportRunning=true;
  const attemptAt=now();
  resultSyncRuntime.state='running';resultSyncRuntime.lastAttemptAt=attemptAt;resultSyncRuntime.lastError='';
  broadcastResultSyncStatus();
  try{
    const snapshot=readDb();ensureResultSourceSettings(snapshot);
    if(snapshot.settings.resultAutoSyncEnabled===false){resultSyncRuntime.state='disabled';return resultSyncStatus(snapshot)}
    const approved=(snapshot.resultSources||[]).filter(source=>source.active&&(source.requirePreviewApproval===false||source.mappingApprovedAt));
    if(!approved.length){resultSyncRuntime.state='waiting-source';resultSyncRuntime.lastError='No hay fuentes activas y aprobadas';return resultSyncStatus(snapshot)}
    const due=approved.filter(source=>vf186SourceDue(snapshot,source)).sort((a,b)=>Number(a.priority||1)-Number(b.priority||1));
    if(!due.length){resultSyncRuntime.state='idle';return resultSyncStatus(snapshot)}
    // La red se consulta fuera de la cola de mutaciones para no detener ventas ni operaciones.
    const fetched=await Promise.all(due.map(source=>vf189FetchSourcePayload(JSON.parse(JSON.stringify(source)))));
    const summary=await enqueueSerializedMutation(async()=>{
      const db=readDb();ensureResultSourceSettings(db);ensureResultLedgerV189(db);
      const details=[];let imported=0,corrected=0,conflicts=0,rejected=0,recognized=0,touched=0;const used=[];
      for(const payload of fetched){
        const source=(db.resultSources||[]).find(x=>String(x.id)===String(payload.sourceId));
        if(!source||!source.active)continue;
        const result=vf189ApplyFetchedSource(db,source,payload,{id:0,username:'auto-import'});
        details.push({...result,sourceId:source.id,sourceName:source.name});
        imported+=Number(result.imported||0);corrected+=Number(result.corrected||0);conflicts+=Number(result.conflicts||0);rejected+=Number(result.rejected||0);recognized+=Number(result.recognized||0);touched+=Number(result.touched||0);
        if(result.ok!==false&&Number(result.recognized||0)>0)used.push(source.name);
      }
      const completedAt=now();
      const errors=details.filter(x=>x.ok===false||x.lastError||x.error).map(x=>String(x.message||x.lastError||x.error||'Error de fuente')).filter(Boolean);
      const success=used.length>0||details.some(x=>x.ok!==false);
      db.settings.lastResultSyncAttemptAt=attemptAt;
      if(success)db.settings.lastResultSyncAt=completedAt;
      db.settings.lastResultSourceUsed=used.join(', ')||due.map(x=>x.name).join(', ');
      db.settings.lastResultSyncError=success?'':errors.join(' | ').slice(0,1000);
      db.settings.resultSyncState=success?'ok':'error';
      db.settings.lastResultSyncSummary={at:completedAt,imported,corrected,conflicts,rejected,recognized,touched,source:used.join(', ')};
      audit(db,'AUTO_IMPORT_RESULTS',`Fuentes ${used.join(', ')||due.map(x=>x.name).join(', ')} · reconocidos ${recognized} · nuevos ${imported} · revisión ${conflicts} · bloqueados ${rejected} · tickets ${touched}`,'sistema');
      // Primero se guarda de forma atómica; después se avisa a WebSocket. Así la APK nunca lee la versión anterior.
      writeDb(db);
      return {db,details,imported,corrected,conflicts,rejected,recognized,touched,usedSourceName:used.join(', ')||due.map(x=>x.name).join(', '),success,error:db.settings.lastResultSyncError};
    },{method:'AUTO',path:'/internal/results/auto-import-h3'});
    const {db,imported,corrected,conflicts,rejected,recognized,touched,usedSourceName,success,error}=summary;
    resultSyncRuntime.state=success?'ok':'error';resultSyncRuntime.lastSuccessAt=success?db.settings.lastResultSyncAt:resultSyncRuntime.lastSuccessAt;resultSyncRuntime.lastError=error||'';resultSyncRuntime.lastSourceUsed=usedSourceName||'';resultSyncRuntime.lastSummary={imported,corrected,conflicts,rejected,recognized,touched};
    if(imported>0||corrected>0||conflicts>0||rejected>0||recognized>0||touched>0){
      wsNotifyPos('results:update',{imported,corrected,conflicts,rejected,recognized,touched,dataRevision:dataRevisionOf(db),resultRevision:resultRevisionOf(db),lastResultSyncAt:db.settings.lastResultSyncAt,resultSync:resultSyncStatus(db)});
    }
    wsEmitSyncRefresh(null,db,{source:'auto-import',usedSourceName,imported,corrected,conflicts,rejected,recognized,touched});
    broadcastResultSyncStatus(db);
    console.log(`[AUTO-IMPORT H3] ${usedSourceName||due.map(x=>x.name).join(', ')} · reconocidos ${recognized} · nuevos ${imported} · revisión ${conflicts} · bloqueados ${rejected}`);
    return summary;
  }catch(error){
    const message=String(error?.message||error);
    resultSyncRuntime.state='error';resultSyncRuntime.lastError=message;
    try{const db=readDb();ensureResultSourceSettings(db);db.settings.lastResultSyncAttemptAt=attemptAt;db.settings.lastResultSyncError=message.slice(0,1000);db.settings.resultSyncState='error';writeDb(db,{bumpRevision:false});wsEmitSyncRefresh(null,db,{source:'auto-import-error'})}catch{}
    broadcastResultSyncStatus();
    console.error('[AUTO-IMPORT H3] Error:',message);
    return {ok:false,error:message};
  }finally{
    autoImportRunning=false;scheduleAutoImport();
  }
};
// ==================== FIN V189 ====================
// V190: compatibilidad de prueba criptográfica por hardware autorizado y sincronización visual estable.

// LIZLOTTERY_H43_HF2_SUBADMIN_OWNS_DEVICE_APPROVAL

// LIZLOTTERY_H43_HF3_USERNAME_UNIQUE_PER_WORKSPACE

// LIZLOTTERY_H43_HF3_HF1_POSTGRES_DOLLAR_QUOTE
