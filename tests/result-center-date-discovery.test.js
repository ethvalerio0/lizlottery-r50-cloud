'use strict';

const {
  normalizeDateValue,
  dateEvidenceFromUrl,
  setRequestedDateOnUrl,
  discoverDateSearchUrls,
  inferDocumentDate
}=require('../backend/result-center/scanner/date-discovery');
const {annotateRequestedDate,dedupeCandidates}=require('../backend/result-center/scanner/extractors');

function assert(v,m){if(!v)throw new Error(m)}

assert(normalizeDateValue('2026-08-09')==='2026-08-09','ISO');
assert(normalizeDateValue('09/08/2026')==='2026-08-09','DMY slash');
assert(normalizeDateValue('9 agosto 2026')==='2026-08-09','Mes español');
assert(dateEvidenceFromUrl('https://x.test/r?fecha=2026-08-08').date==='2026-08-08','Fecha URL');

const replaced=setRequestedDateOnUrl('https://x.test/api/results?date=2026-08-11','2026-08-07');
assert(replaced.some(x=>x.includes('date=2026-08-07')),'Debe sustituir date');

const html='<form method="GET" action="/history"><input name="fecha" type="date"></form>';
const urls=discoverDateSearchUrls(html,'https://x.test/results','2026-08-07');
assert(urls.some(x=>x.includes('/history')&&x.includes('fecha=2026-08-07')),'Debe descubrir formulario');

const doc=inferDocumentDate('<h1>Resultados 07/08/2026</h1><p>Real</p>','https://x.test/');
assert(doc&&doc.date==='2026-08-07','Fecha única documento');

const annotated=annotateRequestedDate([
 {draw:'Real',date:'2026-08-07',time:'13:00',numbers:['01']},
 {draw:'Real',date:'2026-08-06',time:'13:00',numbers:['02']},
 {draw:'Real',date:'',time:'18:00',numbers:['03']}
],'2026-08-07');
assert(annotated[0].dateStatus==='confirmed'&&annotated[0].requestedDateMatch,'Coincidencia');
assert(annotated[1].dateStatus==='other_date','Otra fecha');
assert(annotated[2].dateStatus==='unconfirmed','Sin fecha');

const twoTimes=dedupeCandidates([
 {draw:'Real',date:'2026-08-07',time:'1:00 PM',numbers:['15'],confidence:90},
 {draw:'Real',date:'2026-08-07',time:'6:00 PM',numbers:['15'],confidence:90}
]);
assert(twoTimes.length===2,'Dedup debe respetar hora');

console.log('HF81_DATE_DISCOVERY_TEST=OK');
console.log('DATE_FROM_URL=OK');
console.log('DATE_FORM_DISCOVERY=OK');
console.log('DOCUMENT_DATE=OK');
console.log('DATE_STATUS=OK');
console.log('DEDUP_HORA=OK');
