'use strict';
const fs=require('fs');
const path=require('path');
const crypto=require('crypto');
const {spawnSync}=require('child_process');
const ROOT=path.join(__dirname,'..');
const APK_ROOT=path.join(ROOT,'APK-WebView-v129-LimpiaEstable');
const OUT_DIR=path.join(ROOT,'_APK_SALIDA_V179');
const OUT=path.join(ROOT,'APK_ARTIFACT_V179.json');
const strict=process.argv.includes('--strict');
const jsonStdout=process.argv.includes('--json-stdout');
const noWrite=process.env.VF_APK_VALIDATOR_NO_WRITE==='1';
function read(f){try{return fs.readFileSync(f,'utf8')}catch{return''}}
function exists(f){try{return fs.existsSync(f)}catch{return false}}
function sha256(f){const h=crypto.createHash('sha256');h.update(fs.readFileSync(f));return h.digest('hex').toUpperCase()}
function rel(f){return path.relative(ROOT,f).replace(/\\/g,'/')}
function run(cmd,args=[]){try{const r=spawnSync(cmd,args,{encoding:'utf8',windowsHide:true,timeout:30000});return{ok:r.status===0,status:r.status,text:String(r.stdout||r.stderr||'').trim().slice(0,5000)}}catch(e){return{ok:false,status:null,text:String(e?.message||e).slice(0,1000)}}}
function collect(dir,depth=0,out=[]){if(depth>8||!exists(dir))return out;for(const n of fs.readdirSync(dir)){const p=path.join(dir,n);let s;try{s=fs.statSync(p)}catch{continue}if(s.isDirectory())collect(p,depth+1,out);else if(/\.apk$/i.test(n))out.push(p)}return out}
function zipEntryNames(file){const b=fs.readFileSync(file);let e=-1;for(let i=Math.max(0,b.length-65557);i<=b.length-22;i++)if(b.readUInt32LE(i)===0x06054b50)e=i;if(e<0)return[];const total=b.readUInt16LE(e+10);let off=b.readUInt32LE(e+16);const names=[];for(let i=0;i<total&&off+46<=b.length;i++){if(b.readUInt32LE(off)!==0x02014b50)break;const fn=b.readUInt16LE(off+28),ex=b.readUInt16LE(off+30),cm=b.readUInt16LE(off+32),st=off+46;names.push(b.slice(st,st+fn).toString('utf8'));off=st+fn+ex+cm}return names}
function highestBuildTools(sdk){const d=sdk?path.join(sdk,'build-tools'):'';if(!d||!exists(d))return'';return fs.readdirSync(d).filter(n=>exists(path.join(d,n))).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).pop()||''}
const gradle=read(path.join(APK_ROOT,'app','build.gradle'));
const main=read(path.join(APK_ROOT,'app','src','main','java','com','valeriofix','loteria','MainActivity.java'));
const boot=read(path.join(APK_ROOT,'app','src','main','assets','vf_boot.html'));
const versionCode=Number((gradle.match(/versionCode\s+(\d+)/)||[])[1]||0);
const versionName=String((gradle.match(/versionName\s+['"]([^'"]+)['"]/)||[])[1]||'');
const sourceAligned=versionCode===179&&versionName==='1.0.179'&&gradle.includes('ValerioFix-Loteria-v179-')&&main.includes('V179-DESPLIEGUE-INMUTABLE-ROLLBACK')&&boot.includes('APK V179');
const candidates=[...new Set([...collect(OUT_DIR),...collect(path.join(APK_ROOT,'app','build','outputs','apk'))])].filter(p=>/v179/i.test(path.basename(p))).sort((a,b)=>Number(/release/i.test(path.basename(b)))-Number(/release/i.test(path.basename(a)))||fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs);
const apk=candidates[0]||'';
let entries=[],structureValid=false,variant='',jarSignatureVerified=false,apkSchemeVerified=false,verifier='',verifierDetail='',packageVerified=false,packageName='',artifactVersionCode=0,artifactVersionName='';
if(apk){
 try{entries=zipEntryNames(apk)}catch{}
 structureValid=entries.includes('AndroidManifest.xml')&&entries.some(x=>/^classes\d*\.dex$/.test(x));
 variant=/release/i.test(path.basename(apk))?'release':(/debug/i.test(path.basename(apk))?'debug':'unknown');
 const sdk=String(process.env.ANDROID_SDK_ROOT||process.env.ANDROID_HOME||'').trim();
 const bt=highestBuildTools(sdk);
 const ext=process.platform==='win32'?'.bat':'';
 const apksigner=bt?path.join(sdk,'build-tools',bt,'apksigner'+ext):'';
 const aapt=bt?path.join(sdk,'build-tools',bt,process.platform==='win32'?'aapt.exe':'aapt'):'';
 if(apksigner&&exists(apksigner)){
   const r=run(apksigner,['verify','--verbose','--print-certs',apk]);apkSchemeVerified=r.ok;verifier='apksigner';verifierDetail=r.text;
 }else{
   const r=run(process.platform==='win32'?'jarsigner.exe':'jarsigner',['-verify','-certs',apk]);jarSignatureVerified=r.ok;verifier=r.ok?'jarsigner-insufficient':'none';verifierDetail=r.text;
 }
 if(aapt&&exists(aapt)){
   const r=run(aapt,['dump','badging',apk]);
   if(r.ok){
     const m=r.text.match(/package:\s+name='([^']+)'\s+versionCode='([^']+)'\s+versionName='([^']*)'/);
     if(m){packageName=m[1];artifactVersionCode=Number(m[2]||0);artifactVersionName=m[3]||'';packageVerified=packageName==='com.valeriofix.loteria'&&artifactVersionCode===179&&artifactVersionName==='1.0.179'}
   }
 }
}
const readyForGoLive=!!apk&&sourceAligned&&structureValid&&variant==='release'&&apkSchemeVerified&&packageVerified;
const report={schema:'valeriofix-apk-artifact-v179',version:'1.0.179',versionCode:179,buildId:'V179-DESPLIEGUE-INMUTABLE-ROLLBACK',generatedAt:new Date().toISOString(),status:!apk?'missing':(readyForGoLive?'verified':'unverified'),variant,sourceAligned,structureValid,jarSignatureVerified,apkSchemeVerified,signatureVerified:apkSchemeVerified,packageVerified,packageName,artifactVersionCode,artifactVersionName,verifier,verifierDetail:verifierDetail.slice(0,2000),apk:apk?{path:rel(apk),size:fs.statSync(apk).size,sha256:sha256(apk),entriesChecked:entries.length}:null,readyForGoLive,limitations:{apksignerRequired:true,aaptMetadataRequired:true,jarsignerAloneInsufficient:true,physicalInstallStillRequired:true}};
if(!noWrite)fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n');
if(jsonStdout)process.stdout.write(JSON.stringify(report));else console.log(JSON.stringify(report,null,2));
if(strict&&!report.readyForGoLive)process.exit(2);if(!sourceAligned)process.exit(3);
