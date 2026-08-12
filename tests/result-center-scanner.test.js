'use strict';

const {
  isPrivateIp,
  assertPublicHttpUrl
} = require('../backend/result-center/scanner/url-safety');
const {
  extractJsonCandidates,
  extractSimpleHubHtml,
  discoverApiUrls
} = require('../backend/result-center/scanner/extractors');
const {
  normalizeDateValue,
  discoverDateSearchUrls
} = require('../backend/result-center/scanner/date-discovery');
const { approvedHubResults, fetchHubResults } = require('../backend/result-center/hub-adapter');
const { normalizeInputUrl } = require('../backend/result-center/scanner/url-scanner');

function assert(value, message) {
  if (!value) throw new Error(message);
}

(async()=>{
  assert(isPrivateIp('127.0.0.1') === true, 'Loopback debe bloquearse');
  assert(isPrivateIp('192.168.1.10') === true, 'LAN debe bloquearse');
  assert(isPrivateIp('169.254.169.254') === true, 'Metadata/link-local debe bloquearse');
  assert(isPrivateIp('8.8.8.8') === false, 'IP pública debe permitirse');

  const easyUrl=normalizeInputUrl('resultados.example.com/hoy');
  assert(easyUrl.normalizedUrl==='https://resultados.example.com/hoy','Dominio sin esquema debe aceptar https automático');
  assert(easyUrl.candidates.length===2&&easyUrl.candidates[1].startsWith('http://'),'Debe dejar fallback HTTP solo si el usuario omitió esquema');

  await assertPublicHttpUrl('https://example.com/resultados',{
    resolver: async()=>[{address:'93.184.216.34',family:4}]
  });

  let blocked=false;
  try{
    await assertPublicHttpUrl('http://localhost/test',{resolver:async()=>[{address:'127.0.0.1',family:4}]});
  }catch{blocked=true}
  assert(blocked,'localhost debe bloquearse');

  const json = {
    date:'2026-08-11',
    data:[
      { lotteryName:'Real', first:3, second:'07', third:15 },
      { draw:'MegaLotto', date:'2026-08-11', numbers:['07','30','02','28','17','14','04','09'] }
    ]
  };
  const jc=extractJsonCandidates(json,{});
  assert(jc.length===2,'Debe detectar dos resultados JSON');
  assert(jc.every(x=>x.date==='2026-08-11'&&x.dateConfirmed),'Fecha padre JSON debe heredarse');
  assert(jc[0].numbers.every(x=>typeof x==='string'),'Números JSON deben ser strings');

  const jsonNoDate={data:[{lotteryName:'Real',first:3,second:7,third:15}]};
  const nd=extractJsonCandidates(jsonNoDate,{date:'2026-08-10'});
  assert(nd.length===1&&!nd[0].date,'Fecha solicitada NO debe inventarse como detectada');

  const html=`<h2>Real</h2><p>Fecha: 11/08/2026</p><p>1:00 PM</p><p>1ro: 15</p><p>2do: 27</p><p>3ro: 03</p>
<h2>Leidsa</h2><p>Fecha: 11/08/2026</p><p>8:55 PM</p><p>1ro: 22</p><p>2do: 31</p><p>3ro: 48</p>
<form method="get" action="/resultados"><input type="date" name="fecha"></form>
<script>fetch('/api/resultados?date=2026-08-11')</script>`;
  const hc=extractSimpleHubHtml(html,{});
  assert(hc.length===2,'HTML simple debe detectar dos sorteos');
  assert(hc[0].date==='2026-08-11'&&hc[0].dateConfirmed,'HTML debe confirmar fecha local');
  assert(hc[0].numbers[2]==='03','Debe preservar 03');
  const apis=discoverApiUrls(html,'https://example.com/');
  assert(apis.some(x=>x.includes('/api/resultados')),'Debe descubrir fetch/API');

  const dateUrls=discoverDateSearchUrls(html,'https://example.com/resultados','2026-08-10');
  assert(dateUrls.some(x=>x.includes('fecha=2026-08-10')),'Debe construir consulta desde formulario fecha');
  assert(normalizeDateValue('12 de agosto de 2026')==='2026-08-12','Debe entender fecha española');

  const hub=approvedHubResults({
    date:'2026-08-11',
    results:[
      {draw:'Real',date:'2026-08-11',numbers:['15','27','03'],state:'approved',published:true},
      {draw:'Loteka',date:'2026-08-11',numbers:['08','77','39'],state:'conflict',published:false}
    ]
  });
  assert(hub.length===1,'Hub solo debe aceptar approved+published');
  assert(hub[0].metadata.hubApproved===true,'Hub debe marcar final confiable');

  let calls=0;
  const mockAxios={get:async(url)=>{
    calls++;
    if(calls===1) throw new Error('json temporalmente no disponible');
    return {data:'<h2>Real</h2><p>Fecha: 11/08/2026</p><p>1:00 PM</p><p>1ro: 15</p><p>2do: 27</p><p>3ro: 03</p>'};
  }};
  const fallback=await fetchHubResults('2026-08-11',{axios:mockAxios});
  assert(fallback.mode==='hub-html-final','Hub debe caer a HTML simple si falla JSON');
  assert(fallback.results.length===1 && fallback.results[0].metadata.hubApproved===true,'Fallback HTML debe seguir siendo final aprobado');

  console.log('HF81_RESULT_CENTER_SCANNER_TEST=OK');
  console.log('SSRF_GUARD=OK');
  console.log('URL_FACIL_SIN_HTTPS=OK');
  console.log('JSON_DATE_INHERITANCE=OK');
  console.log('NO_REQUESTED_DATE_FALLBACK=OK');
  console.log('HTML_DATE_CONFIRMED=OK');
  console.log('SOURCE_DATE_SEARCH_URLS=OK');
  console.log('SPANISH_DATE_PARSE=OK');
  console.log('API_DISCOVERY=OK');
  console.log('HUB_APPROVED_ONLY=OK');
  console.log('HUB_HTML_FALLBACK=OK');
})().catch(error=>{console.error(error);process.exit(1)});
