'use strict';
const fs=require('fs');
const path=require('path');
const {spawnSync}=require('child_process');
const ROOT=path.join(__dirname,'..');
const OUT=path.join(ROOT,'DEPLOYMENT_DRIFT_V179.json');
function readJson(f){try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}}
spawnSync(process.execPath,[path.join(ROOT,'scripts','deployment-fingerprint-v179.js')],{cwd:ROOT,encoding:'utf8',windowsHide:true});
const current=readJson(path.join(ROOT,'DEPLOYMENT_FINGERPRINT_V179.json'))||{};
const manifest=readJson(path.join(ROOT,'RELEASE_MANIFEST_V179.json'))||{};
const expected=manifest.sourceFingerprint||{};
const expMap=new Map((expected.files||[]).map(x=>[x.path,x]));
const changed=(current.files||[]).filter(x=>{const e=expMap.get(x.path);return!e||e.sha256!==x.sha256||!!e.exists!==!!x.exists}).map(x=>({path:x.path,currentSha256:x.sha256,expectedSha256:expMap.get(x.path)?.sha256||'',exists:x.exists}));
const report={schema:'valeriofix-deployment-drift-v179',version:'1.0.179',buildId:'V179-DESPLIEGUE-INMUTABLE-ROLLBACK',generatedAt:new Date().toISOString(),baselinePresent:!!expected.digest,currentDigest:current.digest||'',expectedDigest:expected.digest||'',drift:!!expected.digest&&current.digest!==expected.digest,changedFiles:changed};
fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));if(process.argv.includes('--strict')&&(!report.baselinePresent||report.drift))process.exit(2);
