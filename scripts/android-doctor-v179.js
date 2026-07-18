'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const ANDROID = path.join(ROOT, 'APK-WebView-v129-LimpiaEstable');
const APP_GRADLE = path.join(ANDROID, 'app', 'build.gradle');
const MANIFEST = path.join(ANDROID, 'app', 'src', 'main', 'AndroidManifest.xml');
const MAIN = path.join(ANDROID, 'app', 'src', 'main', 'java', 'com', 'valeriofix', 'loteria', 'MainActivity.java');
const BOOT = path.join(ANDROID, 'app', 'src', 'main', 'assets', 'vf_boot.html');
const OUT = path.join(ROOT, 'ANDROID_DOCTOR_V179.json');
const strict = process.argv.includes('--strict');

function read(file) { try { return fs.readFileSync(file, 'utf8'); } catch { return ''; } }
function exists(file) { try { return fs.existsSync(file); } catch { return false; } }
function run(cmd, args = []) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true });
  return { ok: r.status === 0, status: r.status, text: String(r.stdout || r.stderr || '').trim().slice(0, 1200) };
}
function listApks(dir, depth = 0, out = []) {
  if (depth > 7 || !exists(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    let st; try { st = fs.statSync(p); } catch { continue; }
    if (st.isDirectory()) listApks(p, depth + 1, out);
    else if (/\.apk$/i.test(name)) out.push(path.relative(ROOT, p));
  }
  return out;
}
function highestBuildTools(sdkRoot) {
  const dir = sdkRoot ? path.join(sdkRoot, 'build-tools') : '';
  if (!dir || !exists(dir)) return '';
  return fs.readdirSync(dir).filter(n => exists(path.join(dir, n))).sort((a,b) => a.localeCompare(b, undefined, { numeric: true })).pop() || '';
}

const gradle = read(APP_GRADLE);
const manifest = read(MANIFEST);
const main = read(MAIN);
const boot = read(BOOT);
const versionCode = Number((gradle.match(/versionCode\s+(\d+)/) || [])[1] || 0);
const versionName = String((gradle.match(/versionName\s+['"]([^'"]+)['"]/) || [])[1] || '');
const sdkRoot = String(process.env.ANDROID_SDK_ROOT || process.env.ANDROID_HOME || '').trim();
const java = run(process.platform === 'win32' ? 'java.exe' : 'java', ['-version']);
const buildToolsVersion = highestBuildTools(sdkRoot);
const apksigner = buildToolsVersion ? path.join(sdkRoot, 'build-tools', buildToolsVersion, process.platform === 'win32' ? 'apksigner.bat' : 'apksigner') : '';
const gradleCache = path.join(os.homedir(), '.gradle', 'wrapper', 'dists', 'gradle-8.9-bin');
const apks = [...new Set([...listApks(ANDROID), ...listApks(path.join(ROOT, '_APK_SALIDA_V179'))])];

const staticChecks = {
  projectPresent: exists(ANDROID),
  gradleWrapperPresent: exists(path.join(ANDROID, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew')) || exists(path.join(ANDROID, 'gradlew.bat')),
  versionAligned: versionCode === 179 && versionName === '1.0.179',
  outputAligned: gradle.includes('ValerioFix-Loteria-v179-'),
  bootAligned: boot.includes('APK V179'),
  buildIdAligned: main.includes('V179-DESPLIEGUE-INMUTABLE-ROLLBACK'),
  stableDeviceKeyAlias: main.includes('vf_device_signing_v171'),
  noPasswordPersistencePolicy: /nunca persistir ni reutilizar contraseñas|nunca conservar ni reutilizar contraseñas/i.test(main),
  releaseCleartextDisabled: manifest.includes('${usesCleartextTraffic}') && /release\s*\{[\s\S]*?usesCleartextTraffic[^\n]*false/.test(gradle),
  debugCleartextAllowed: /debug\s*\{[\s\S]*?usesCleartextTraffic[^\n]*true/.test(gradle),
  allowBackupDisabled: manifest.includes('android:allowBackup="false"')
};
const staticOk = Object.values(staticChecks).every(Boolean);
const environment = {
  javaAvailable: java.ok,
  javaVersion: java.text.split(/\r?\n/)[0] || '',
  sdkRootConfigured: !!sdkRoot,
  sdkRootExists: !!sdkRoot && exists(sdkRoot),
  platform35Installed: !!sdkRoot && exists(path.join(sdkRoot, 'platforms', 'android-35', 'android.jar')),
  buildToolsVersion,
  apksignerAvailable: !!apksigner && exists(apksigner),
  gradle89Cached: exists(gradleCache),
  signingEnvironmentComplete: ['VF_KEYSTORE_FILE','VF_STORE_PASSWORD','VF_KEY_ALIAS','VF_KEY_PASSWORD'].every(k => !!process.env[k]),
  keystoreFileExists: !!process.env.VF_KEYSTORE_FILE && exists(process.env.VF_KEYSTORE_FILE)
};
const compileReady = staticOk && environment.javaAvailable && environment.sdkRootExists && environment.platform35Installed;
const report = {
  version: '1.0.179',
  buildId: 'V179-DESPLIEGUE-INMUTABLE-ROLLBACK',
  generatedAt: new Date().toISOString(),
  staticOk,
  compileReady,
  physicalValidationReady: apks.some(x => /v179.*\.apk$/i.test(x)),
  source: { versionCode, versionName, staticChecks },
  environment,
  apks,
  limitations: {
    androidSdkMissing: !environment.sdkRootExists,
    platform35Missing: !environment.platform35Installed,
    gradleMayNeedNetwork: !environment.gradle89Cached,
    signedReleaseNeedsSecretEnv: !environment.signingEnvironmentComplete
  }
};
fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (strict && !compileReady) process.exit(2);
if (!staticOk) process.exit(3);
