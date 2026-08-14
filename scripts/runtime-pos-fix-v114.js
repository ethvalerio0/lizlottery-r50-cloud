'use strict';

const fs = require('fs');
const path = require('path');

const MARKER = 'LIZLOTTERY_POS_V114_ES_CATALOGO_PRINT';
const POS_PATH = path.join(__dirname, '..', 'pos', 'index.html');

function replaceRequired(text, from, to, label) {
  if (text.includes(to)) return text;
  if (!text.includes(from)) throw new Error(`[POS V1.14] No se encontró ${label}`);
  return text.replace(from, to);
}

function repairSpanishMojibake(text) {
  const replacements = [
    ['Ã¡','á'],['Ã©','é'],['Ã­','í'],['Ã³','ó'],['Ãº','ú'],['Ã¼','ü'],['Ã±','ñ'],
    ['Ã','Á'],['Ã‰','É'],['Ã','Í'],['Ã“','Ó'],['Ãš','Ú'],['Ãœ','Ü'],['Ã‘','Ñ'],
    ['Â¿','¿'],['Â¡','¡'],['Â°','°'],['Âº','º'],['Âª','ª'],['Â·','·'],
    ['â€“','–'],['â€”','—'],['â€˜','‘'],['â€™','’'],['â€œ','“'],['â€','”'],['â€¦','…'],
    ['â†’','→'],['âœ“','✓'],['âœ”','✔'],['âš ','⚠']
  ];
  let out = text;
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (const [bad, good] of replacements) {
      if (out.includes(bad)) {
        out = out.split(bad).join(good);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return out;
}

function patchPos() {
  let html = fs.readFileSync(POS_PATH, 'utf8');
  html = repairSpanishMojibake(html);

  if (!html.includes(MARKER)) {
    const oldDedupe = "function lotDedupeKey(l){if(!l)return''; if(l.shortCode)return String(l.shortCode).trim().toLowerCase(); let n=String(l.name||'').trim().toLowerCase(); n=n.replace(/^loter[ií]as?\\s+/,'').replace(/^loto\\s+/,'').replace(/^la\\s+/,'').replace(/\\s+rd$/,'').trim(); return n}\nfunction dedupeLots(list){const byId=new Set(),byKey=new Map(),out=[]; for(const l of (list||[])){const id=Number(l.id); if(byId.has(id))continue; byId.add(id); const key=lotDedupeKey(l)||('id:'+id); const prev=byKey.get(key); if(!prev){byKey.set(key,l); out.push(l); continue} const idx=out.indexOf(prev); const keepPrev=Number(prev.id)<Number(l.id)||(prev.shortCode&&!l.shortCode)||String(prev.name||'').length>=String(l.name||'').length; if(keepPrev)continue; if(idx>=0)out[idx]=l; byKey.set(key,l)} return out}";
    const newDedupe = `// ${MARKER}\nfunction lotDedupeKey(l){\n if(!l)return '';\n const clean=v=>String(v??'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();\n const name=clean(l.name||l.displayName||l.title||'');\n const draw=clean(l.drawName||l.draw||l.sorteo||l.modality||l.modalidad||l.type||'');\n const time=clean(l.drawTime||l.time||l.hora||l.closeTime||'');\n let schedule='';\n try{schedule=Array.isArray(l.schedule)?JSON.stringify(l.schedule):clean(l.schedule||'')}catch(_){schedule=''}\n // No usar shortCode para deduplicar: dos sorteos distintos pueden compartir abreviatura.\n if(name||draw||time||schedule)return [name,draw,time,schedule].join('|');\n const id=Number(l.id);return id?('id:'+id):'';\n}\nfunction dedupeLots(list){\n const byId=new Set(),byKey=new Map(),out=[];\n for(const l of (list||[])){\n  if(!l)continue;\n  const id=Number(l.id);if(id&&byId.has(id))continue;if(id)byId.add(id);\n  const key=lotDedupeKey(l)||('id:'+String(l.id||out.length));\n  const prev=byKey.get(key);\n  if(!prev){byKey.set(key,l);out.push(l);continue}\n  const score=x=>(x.active===false?0:16)+(x.enabled===false?0:8)+(String(x.name||'').trim()?4:0)+(String(x.shortCode||'').trim()?2:0)+(Array.isArray(x.schedule)?1:0);\n  if(score(l)>score(prev)){const idx=out.indexOf(prev);if(idx>=0)out[idx]=l;byKey.set(key,l)}\n }\n return out;\n}`;
    html = replaceRequired(html, oldDedupe, newDedupe, 'la deduplicación de loterías');

    const oldLocation = `async function vf180GetRequiredLocation(){\n  if(data.settings?.requireLocation!==true) return null;\n  if(!navigator.geolocation) throw new Error('Este equipo no ofrece geolocalización. La ubicación activa es obligatoria para vender.');\n  return await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(\n    p=>resolve({lat:Number(p.coords.latitude),lng:Number(p.coords.longitude),accuracy:Number(p.coords.accuracy||0),capturedAt:new Date().toISOString()}),\n    e=>reject(new Error(e?.code===1?'Permiso de ubicación denegado. Actívelo para vender.':'No se pudo obtener la ubicación activa.')),\n    {enableHighAccuracy:true,timeout:12000,maximumAge:30000}\n  ));\n}`;
    const newLocation = `let vf180LastLocation=null;\nlet vfServerKeepAliveTimer=null;\nfunction vfLocationIsFresh(x,maxAgeMs=90000){const t=Date.parse(x?.capturedAt||'');return Number.isFinite(t)&&Date.now()-t>=0&&Date.now()-t<=maxAgeMs&&Number.isFinite(Number(x?.lat))&&Number.isFinite(Number(x?.lng))}\nasync function vf180GetRequiredLocation(){\n  if(data.settings?.requireLocation!==true) return null;\n  if(vfLocationIsFresh(vf180LastLocation)) return {...vf180LastLocation};\n  if(!navigator.geolocation) throw new Error('Este equipo no ofrece geolocalización. La ubicación activa es obligatoria para vender.');\n  return await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(\n    p=>{vf180LastLocation={lat:Number(p.coords.latitude),lng:Number(p.coords.longitude),accuracy:Number(p.coords.accuracy||0),capturedAt:new Date().toISOString()};resolve({...vf180LastLocation})},\n    e=>reject(new Error(e?.code===1?'Permiso de ubicación denegado. Actívelo para vender.':'No se pudo obtener la ubicación activa.')),\n    {enableHighAccuracy:true,timeout:5000,maximumAge:90000}\n  ));\n}\nfunction startPosServerKeepAlive(){\n if(vfServerKeepAliveTimer)return;\n const ping=()=>{if(document.visibilityState!=='visible')return;fetch('/health?pos=1',{method:'GET',cache:'no-store',credentials:'same-origin'}).catch(()=>{})};\n setTimeout(ping,1200);vfServerKeepAliveTimer=setInterval(ping,45000);\n}`;
    html = replaceRequired(html, oldLocation, newLocation, 'la función de ubicación requerida');

    html = replaceRequired(
      html,
      "    connectWs();\n    updateClockBanner();",
      "    connectWs();\n    startPosServerKeepAlive();\n    updateClockBanner();",
      'el inicio del mantenimiento de conexión'
    );

    html = html.replace("setSavePrintBtn('Guardando ticket...',true);", "setSavePrintBtn('Confirmando ticket...',true);");
  }

  html = repairSpanishMojibake(html);
  fs.writeFileSync(POS_PATH, html, 'utf8');

  if (!html.includes(MARKER)) throw new Error('[POS V1.14] El marcador final no quedó aplicado.');
  if (html.includes("if(l.shortCode)return String(l.shortCode).trim().toLowerCase()")) throw new Error('[POS V1.14] Sigue activa la deduplicación incorrecta por shortCode.');
  if (!html.includes('startPosServerKeepAlive();')) throw new Error('[POS V1.14] No quedó activo el mantenimiento de conexión.');
  if (!html.includes('timeout:5000,maximumAge:90000')) throw new Error('[POS V1.14] No quedó activa la ubicación reutilizable.');

  const suspicious = ['Ã¡','Ã©','Ã­','Ã³','Ãº','Ã±','Ã','Ã‰','Ã','Ã“','Ãš','Ã‘','Â¿','Â¡','â€“','â€”','â€™'];
  const remaining = suspicious.filter(x=>html.includes(x));
  if (remaining.length) throw new Error('[POS V1.14] Quedaron caracteres dañados: '+remaining.join(', '));

  console.log('[POS V1.14] Español UTF-8 + catálogo completo + preparación rápida de impresión: OK');
}

patchPos();

module.exports = { patchPos, repairSpanishMojibake, MARKER };
