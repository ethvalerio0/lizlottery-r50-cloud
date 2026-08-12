'use strict';

const DATE_PARAM_NAMES = Object.freeze([
  'date','fecha','drawdate','draw_date','resultdate','result_date',
  'drawingdate','drawing_date','fechasorteo','fecha_sorteo','day'
]);

const MONTHS = Object.freeze({
  enero:1, febrero:2, marzo:3, abril:4, mayo:5, junio:6,
  julio:7, agosto:8, septiembre:9, setiembre:9, octubre:10, noviembre:11, diciembre:12,
  january:1, february:2, march:3, april:4, may:5, june:6,
  july:7, august:8, september:9, october:10, november:11, december:12
});

function pad2(v){ return String(v).padStart(2,'0'); }

function validDateParts(y,m,d){
  y=Number(y);m=Number(m);d=Number(d);
  if(!Number.isInteger(y)||!Number.isInteger(m)||!Number.isInteger(d))return false;
  const x=new Date(Date.UTC(y,m-1,d));
  return x.getUTCFullYear()===y&&x.getUTCMonth()===m-1&&x.getUTCDate()===d;
}

function normalizeDateValue(value){
  const raw=String(value??'').trim();
  if(!raw)return '';

  let m=raw.match(/\b(20\d{2})[-\/](\d{1,2})[-\/](\d{1,2})\b/);
  if(m&&validDateParts(m[1],m[2],m[3]))return `${m[1]}-${pad2(m[2])}-${pad2(m[3])}`;

  m=raw.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](20\d{2})\b/);
  if(m&&validDateParts(m[3],m[2],m[1]))return `${m[3]}-${pad2(m[2])}-${pad2(m[1])}`;

  const plain=raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,' ');
  m=plain.match(/\b(\d{1,2})\s+(?:de\s+)?([a-z]+)\s+(?:de\s+)?(20\d{2})\b/);
  if(m&&MONTHS[m[2]]&&validDateParts(m[3],MONTHS[m[2]],m[1]))return `${m[3]}-${pad2(MONTHS[m[2]])}-${pad2(m[1])}`;

  m=plain.match(/\b([a-z]+)\s+(\d{1,2})(?:,)?\s+(20\d{2})\b/);
  if(m&&MONTHS[m[1]]&&validDateParts(m[3],MONTHS[m[1]],m[2]))return `${m[3]}-${pad2(MONTHS[m[1]])}-${pad2(m[2])}`;

  return '';
}

function dateVariants(iso){
  const normalized=normalizeDateValue(iso);
  if(!normalized)return [];
  const [y,m,d]=normalized.split('-');
  return [
    normalized,
    `${d}/${m}/${y}`,
    `${d}-${m}-${y}`,
    `${y}/${m}/${d}`
  ];
}

function dateEvidenceFromUrl(value){
  let u;
  try{u=new URL(String(value||''));}catch{return null}
  for(const [key,val] of u.searchParams.entries()){
    if(!DATE_PARAM_NAMES.includes(String(key).toLowerCase()))continue;
    const date=normalizeDateValue(val);
    if(date)return {date,evidence:`url-param:${key}`};
  }
  const pathDate=normalizeDateValue(decodeURIComponent(u.pathname));
  return pathDate?{date:pathDate,evidence:'url-path'}:null;
}

function htmlDecode(value){
  return String(value||'')
    .replace(/&amp;/gi,'&')
    .replace(/&quot;/gi,'"')
    .replace(/&#39;/gi,"'")
    .replace(/&lt;/gi,'<')
    .replace(/&gt;/gi,'>');
}

function attr(tag,name){
  const re=new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`,'i');
  const m=String(tag||'').match(re);
  return m?htmlDecode(m[1]):'';
}

function isDateFieldName(name){
  const k=String(name||'').toLowerCase().replace(/[^a-z_]/g,'');
  return DATE_PARAM_NAMES.includes(k)||/(^|_)(date|fecha|day)($|_)/.test(k);
}

function setRequestedDateOnUrl(value, requestedDate, options={}){
  const date=normalizeDateValue(requestedDate);
  if(!date)return [];
  let u;
  try{u=new URL(String(value||''));}catch{return []}
  if(!['http:','https:'].includes(u.protocol))return [];

  const out=[];
  let replaced=false;
  for(const key of [...u.searchParams.keys()]){
    if(!isDateFieldName(key))continue;
    const current=u.searchParams.get(key)||'';
    const style=current.includes('/')?dateVariants(date)[1]:current.match(/^\d{2}-\d{2}-\d{4}$/)?dateVariants(date)[2]:date;
    u.searchParams.set(key,style);
    replaced=true;
  }
  if(replaced)out.push(u.toString());

  if(options.appendCommon!==false){
    for(const key of ['date','fecha']){
      const copy=new URL(u.toString());
      if(!copy.searchParams.has(key))copy.searchParams.set(key,date);
      out.push(copy.toString());
    }
  }
  return [...new Set(out)];
}

function discoverDateSearchUrls(html, baseUrl, requestedDate){
  const date=normalizeDateValue(requestedDate);
  if(!date)return [];
  const out=new Set();

  for(const v of setRequestedDateOnUrl(baseUrl,date,{appendCommon:true}))out.add(v);

  const text=String(html||'');
  const formRe=/<form\b([^>]*)>([\s\S]*?)<\/form>/gi;
  let fm, guard=0;
  while((fm=formRe.exec(text))&&guard++<100){
    const formTag=fm[1]||'';
    const body=fm[2]||'';
    const method=(attr(formTag,'method')||'GET').toUpperCase();
    if(method!=='GET')continue;
    const action=attr(formTag,'action')||baseUrl;
    let formUrl;
    try{formUrl=new URL(action,baseUrl);}catch{continue}
    const inputRe=/<input\b([^>]*)>/gi;
    let im, hasDate=false, ig=0;
    while((im=inputRe.exec(body))&&ig++<100){
      const tag=im[1]||'';
      const name=attr(tag,'name');
      if(!name)continue;
      const type=(attr(tag,'type')||'text').toLowerCase();
      const value=attr(tag,'value');
      if(isDateFieldName(name)||type==='date'){
        hasDate=true;
        const formatted=type==='date'?date:(value.includes('/')?dateVariants(date)[1]:date);
        formUrl.searchParams.set(name,formatted);
      }else if(value&&value.length<200){
        formUrl.searchParams.set(name,value);
      }
    }
    if(hasDate)out.add(formUrl.toString());
  }

  const linkRe=/\bhref\s*=\s*["']([^"']+)["']/gi;
  let lm, lg=0;
  const variants=dateVariants(date);
  while((lm=linkRe.exec(text))&&lg++<1000){
    const href=htmlDecode(lm[1]);
    if(!variants.some(v=>href.includes(v))&&!/(date|fecha|day)=/i.test(href))continue;
    let target;
    try{target=new URL(href,baseUrl).toString();}catch{continue}
    const adjusted=setRequestedDateOnUrl(target,date,{appendCommon:false});
    if(adjusted.length)adjusted.forEach(x=>out.add(x));
    else if(variants.some(v=>target.includes(v)))out.add(target);
  }

  return [...out].filter(x=>x!==String(baseUrl||'')).slice(0,12);
}

function inferDocumentDate(html, url=''){
  const fromUrl=dateEvidenceFromUrl(url);
  if(fromUrl)return fromUrl;
  const text=String(html||'').replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ');
  const dates=new Map();

  const patterns=[
    /\b20\d{2}[-\/]\d{1,2}[-\/]\d{1,2}\b/g,
    /\b\d{1,2}[\/\-]\d{1,2}[\/\-]20\d{2}\b/g,
    /\b\d{1,2}\s+(?:de\s+)?[A-Za-zÁÉÍÓÚáéíóúÑñ]+\s+(?:de\s+)?20\d{2}\b/g
  ];
  for(const re of patterns){
    const matches=text.match(re)||[];
    for(const raw of matches.slice(0,200)){
      const date=normalizeDateValue(raw);
      if(date)dates.set(date,(dates.get(date)||0)+1);
    }
  }
  if(dates.size===1)return {date:[...dates.keys()][0],evidence:'document-single-date'};
  return null;
}

module.exports={
  DATE_PARAM_NAMES,
  normalizeDateValue,
  dateVariants,
  dateEvidenceFromUrl,
  setRequestedDateOnUrl,
  discoverDateSearchUrls,
  inferDocumentDate,
  isDateFieldName
};
