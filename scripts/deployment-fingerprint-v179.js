'use strict';
const fs=require('fs');
const path=require('path');
const crypto=require('crypto');
const ROOT=path.join(__dirname,'..');
const OUT=path.join(ROOT,'DEPLOYMENT_FINGERPRINT_V179.json');
const FILES=[
 'backend/server.js','admin/app.js','package.json','package-lock.json','VERSION.txt',
 'shared/multi-date-picker.js','shared/ticket-font-sizes.js',
 'APK-WebView-v129-LimpiaEstable/app/build.gradle',
 'APK-WebView-v129-LimpiaEstable/app/src/main/AndroidManifest.xml',
 'APK-WebView-v129-LimpiaEstable/app/src/main/java/com/valeriofix/loteria/MainActivity.java',
 'APK-WebView-v129-LimpiaEstable/app/src/main/assets/vf_boot.html',
 'scripts/android-doctor-v179.js','scripts/apk-artifact-validator-v179.js','scripts/release-manifest-v179.js','scripts/go-live-preflight-v179.js','scripts/deployment-fingerprint-v179.js','scripts/deployment-drift-v179.js','tests/integration-v179.js'
];
function sha(file){const h=crypto.createHash('sha256');h.update(fs.readFileSync(file));return h.digest('hex').toUpperCase()}
const files=FILES.map(rel=>{const p=path.join(ROOT,rel);return{path:rel,exists:fs.existsSync(p),sha256:fs.existsSync(p)?sha(p):''}}).sort((a,b)=>a.path.localeCompare(b.path));
const digest=crypto.createHash('sha256').update(JSON.stringify(files.map(x=>({path:x.path,exists:x.exists,sha256:x.sha256})))).digest('hex').toUpperCase();
const report={schema:'valeriofix-deployment-fingerprint-v179',version:'1.0.179',buildId:'V179-DESPLIEGUE-INMUTABLE-ROLLBACK',generatedAt:new Date().toISOString(),digest,files,allPresent:files.every(x=>x.exists)};
fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({digest,files:files.length,allPresent:report.allPresent},null,2));if(!report.allPresent)process.exit(2);
