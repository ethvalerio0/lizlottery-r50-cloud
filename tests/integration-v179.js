'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const SOURCE_DB = path.join(ROOT, 'database', 'db.json');
const TEST_PASSWORD = 'V179-Test-Only-Password!';
const TEST_USERNAME = `v179_test_${process.pid}`;
const SCOPED_USERNAME = `v179_scoped_${process.pid}`;
const SCOPED_PASSWORD = 'V179-Scoped-Test-Only!';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function santoDomingoDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santo_Domingo', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

async function request(base, pathname, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const response = await fetch(base + pathname, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const text = await response.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = { raw: text }; }
  return { status: response.status, headers: response.headers, json };
}

async function waitForServer(base, child, timeoutMs = 15000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) throw new Error(`Servidor terminó antes de iniciar: ${child.exitCode}`);
    try {
      const r = await request(base, '/api/health');
      if (r.status === 200 && r.json?.buildVersion === '1.0.179') return r;
    } catch {}
    await sleep(120);
  }
  throw new Error('Timeout esperando V179');
}

function prepareDb(tempDb) {
  const db = JSON.parse(fs.readFileSync(SOURCE_DB, 'utf8'));
  db.sessions = [];
  db.audit = [];
  db.results = [];
  db.resultConflicts = [];
  db.specialLimits = [];
  db.settings ||= {};
  db.settings.limits ||= {};
  db.settings.limits.blockClosedLotteries = false;
  db.settings.limits.maxDirecto = 0;
  db.settings.limits.maxPale = 0;
  db.settings.limits.maxSuperpale = 0;
  db.settings.limits.maxTripleta = 0;
  db.settings.limits.maxPlayAmount = 0;
  db.settings.limits.maxTicketAmount = 0;
  db.settings.requireAuthorizedDevice = false;
  db.settings.requireMandatoryDeviceActivation = false;
  db.settings.minimumApkVersion = '1.0.0';
  const branch = (db.branches || []).find(b => b.active !== false) || db.branches?.[0];
  assert(branch, 'La base de prueba no tiene banca');
  const lottery = (db.lotteries || []).find(l => l.active !== false) || db.lotteries?.[0];
  assert(lottery, 'La base de prueba no tiene lotería');
  lottery.active = true;
  lottery.openTime = '00:00';
  lottery.closeTime = '23:59';
  lottery.allowedTypes = ['directo', 'pale', 'superpale', 'tripleta'];
  const adminRole = (db.roles || []).find(r => (r.permissions || []).includes('*')) || db.roles?.[0];
  assert(adminRole, 'La base de prueba no tiene rol administrador');
  const testUserId = 917400000 + process.pid;
  db.users = (db.users || []).filter(u => u.username !== TEST_USERNAME);
  db.users.push({
    id: testUserId,
    username: TEST_USERNAME,
    password: TEST_PASSWORD,
    name: 'V179 Integration Test',
    roleId: adminRole.id,
    branchId: branch.id,
    branchIds: [branch.id],
    active: true,
    blocked: false,
    modulePermissions: { vender:true, imprimir:true, pagar:true, anular:true, modificarTicket:true, copiar:true, reportes:true, monitoreo:true, sincronizar:true, camara:true, qr:true, offline:true, diseno:true, reimprimir:true, cancelarPremios:true, editarJugadas:true, ligar:true, apk:true },
    createdAt: new Date().toISOString()
  });
  let otherBranch = (db.branches || []).find(b => Number(b.id) !== Number(branch.id));
  if (!otherBranch) {
    otherBranch = { id: 917500000 + process.pid, name: 'Banca V179 Scope', active: true, createdAt: new Date().toISOString() };
    db.branches.push(otherBranch);
  }
  const scopedRoleId = 917510000 + process.pid;
  db.roles = (db.roles || []).filter(r => Number(r.id) !== scopedRoleId);
  db.roles.push({ id: scopedRoleId, name: 'V179 Scoped QA', code: `v179_scope_${process.pid}`, permissions: ['tickets:read','printers:read','printers:update','dashboard:read'], active: true });
  db.users = (db.users || []).filter(u => u.username !== SCOPED_USERNAME);
  db.users.push({
    id: 917520000 + process.pid,
    username: SCOPED_USERNAME,
    password: SCOPED_PASSWORD,
    name: 'V179 Scoped User',
    roleId: scopedRoleId,
    branchId: otherBranch.id,
    branchIds: [otherBranch.id],
    active: true,
    blocked: false,
    modulePermissions: { vender:false, imprimir:true, pagar:false, anular:false, modificarTicket:false, copiar:false, reportes:false, monitoreo:false, sincronizar:false, camara:false, qr:false, offline:false, diseno:false, reimprimir:false, cancelarPremios:false, editarJugadas:false, ligar:false, apk:false },
    createdAt: new Date().toISOString()
  });
  db.goLiveApprovals = [{ id: 917900000 + process.pid, version:'1.0.179', buildId:'V179-DESPLIEGUE-INMUTABLE-ROLLBACK', digest:'STALE-DIGEST-V179', approvedAt:new Date(Date.now()-60000).toISOString(), approvedBy:'qa-stale' }];
  db.meta ||= {};
  db.meta.version = '1.0.179-test';
  fs.writeFileSync(tempDb, JSON.stringify(db, null, 2));
  return { branchId: Number(branch.id), lotteryId: Number(lottery.id), testUserId };
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'valeriofix-v179-'));
  const tempDb = path.join(tmpDir, 'db.json');
  const { lotteryId } = prepareDb(tempDb);
  const port = 39000 + Math.floor(Math.random() * 1500);
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [path.join(ROOT, 'backend', 'server.js')], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      VF_DB_FILE: tempDb,
      VF_ENV: 'test',
      VF_MUTATION_LOCK_ENABLED: 'true',
      VF_LOGIN_MAX_FAILURES: '50',
      VF_FORCE_HTTPS: 'false',
      VF_REQUIRE_TLS: 'false',
      VF_TRUST_PROXY: 'false',
      VF_OBS_LATENCY_WARN_MS: '1',
      VF_OBS_MUTATION_QUEUE_WARN: '1',
      VF_OBS_ERROR_RATE_WARN_PCT: '1',
      VF_OBS_ALERT_DEDUPE_MS: '1000'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let stdout = '', stderr = '';
  child.stdout.on('data', d => { stdout += d.toString(); });
  child.stderr.on('data', d => { stderr += d.toString(); });

  try {
    const health = await waitForServer(base, child);
    assert(health.headers.get('x-request-id'), 'Health no devolvió X-Request-Id');

    const login = await request(base, '/api/auth/login', {
      method: 'POST',
      body: { username: TEST_USERNAME, password: TEST_PASSWORD, clientType: 'web', apkVersion: 'WEB-V179' }
    });
    assert(login.status === 200 && login.json?.token, `Login V179 falló: ${login.status} ${JSON.stringify(login.json)}`);
    const auth = { Authorization: `Bearer ${login.json.token}` };

    // 1) Idempotencia concurrente: 12 reintentos exactos deben producir un único ticket.
    const duplicateId = `v173-dup-${Date.now()}`;
    const duplicateBody = {
      clientSaleId: duplicateId,
      plays: [{ lotteryId, type: 'directo', number: '77', amount: 1 }]
    };
    const duplicateResponses = await Promise.all(Array.from({ length: 12 }, () =>
      request(base, '/api/tickets', { method: 'POST', headers: auth, body: duplicateBody })
    ));
    const duplicateStatuses = duplicateResponses.map(r => r.status);
    assert(duplicateStatuses.filter(x => x === 201).length === 1, `Se esperaba 1 creación, estados=${duplicateStatuses}`);
    assert(duplicateStatuses.every(x => x === 201 || x === 200), `Reintento idempotente devolvió error: ${duplicateStatuses}`);
    const duplicateCodes = new Set(duplicateResponses.map(r => r.json?.data?.code).filter(Boolean));
    assert(duplicateCodes.size === 1, `Los reintentos devolvieron tickets distintos: ${[...duplicateCodes]}`);

    // 2) 20 ventas distintas en paralelo: ninguna debe perderse por sobrescritura de db.json.
    const uniquePrefix = `v173-unique-${Date.now()}-`;
    const uniqueResponses = await Promise.all(Array.from({ length: 20 }, (_, i) =>
      request(base, '/api/tickets', {
        method: 'POST', headers: auth,
        body: { clientSaleId: uniquePrefix + i, plays: [{ lotteryId, type: 'directo', number: String(10 + i).padStart(2, '0'), amount: 1 }] }
      })
    ));
    assert(uniqueResponses.every(r => r.status === 201), `Ventas paralelas fallaron: ${uniqueResponses.map(r => r.status)}`);

    // 3) Crear ganador, publicar resultado y pagar ocho veces en paralelo: un solo pago.
    const winnerSaleId = `v173-winner-${Date.now()}`;
    const winnerCreate = await request(base, '/api/tickets', {
      method: 'POST', headers: auth,
      body: { clientSaleId: winnerSaleId, plays: [{ lotteryId, type: 'directo', number: '88', amount: 10 }] }
    });
    assert(winnerCreate.status === 201, `No se creó ticket ganador de prueba: ${winnerCreate.status}`);
    const winner = winnerCreate.json.data;

    const result = await request(base, '/api/results', {
      method: 'POST', headers: auth,
      body: { lotteryId, date: santoDomingoDate(), first: '88', second: '01', third: '02', source: 'manual' }
    });
    assert(result.status === 201, `No se publicó resultado de prueba: ${result.status} ${JSON.stringify(result.json)}`);

    const payResponses = await Promise.all(Array.from({ length: 8 }, () =>
      request(base, `/api/tickets/${encodeURIComponent(winner.code)}/pay`, { method: 'PATCH', headers: auth, body: {} })
    ));
    const payStatuses = payResponses.map(r => r.status);
    assert(payStatuses.filter(x => x === 200).length === 1, `Pago concurrente produjo más/menos de un éxito: ${payStatuses}`);

    // 4) Verificación directa del archivo final de prueba.
    const finalDb = JSON.parse(fs.readFileSync(tempDb, 'utf8'));
    const duplicateTickets = finalDb.tickets.filter(t => t.clientSaleId === duplicateId);
    const uniqueTickets = finalDb.tickets.filter(t => String(t.clientSaleId || '').startsWith(uniquePrefix));
    const winnerTicket = finalDb.tickets.find(t => t.clientSaleId === winnerSaleId);
    const winnerPayments = finalDb.payments.filter(p => String(p.ticketId) === String(winnerTicket?.id));
    assert(duplicateTickets.length === 1, `DB contiene ${duplicateTickets.length} tickets para el mismo clientSaleId`);
    assert(uniqueTickets.length === 20, `Se perdieron ventas paralelas: esperadas 20, encontradas ${uniqueTickets.length}`);
    assert(winnerPayments.length === 1, `DB contiene ${winnerPayments.length} pagos para ticket concurrente`);
    assert(String(winnerTicket?.status) === 'PAGADO', `Ticket ganador no terminó PAGADO: ${winnerTicket?.status}`);

    // 5) No deben quedar temporales de escritura atómica.
    const tmpResidue = fs.readdirSync(path.dirname(tempDb)).filter(n => n.includes('.db.json.tmp-'));
    assert(tmpResidue.length === 0, `Quedaron temporales atómicos: ${tmpResidue.join(', ')}`);

    // 6) Runtime expone estado de concurrencia y confirma exclusión.
    const runtime = await request(base, '/api/runtime');
    assert(runtime.status === 200, 'Runtime V173 no respondió');
    assert(runtime.json?.data?.concurrency?.enabled === true, 'Mutation lock no está habilitado');
    assert(runtime.json?.data?.storage?.databaseFileMode === 'atomic-temp-rename', 'Modo de escritura atómica no reportado');
    assert(Number(runtime.json?.data?.concurrency?.completed || 0) >= 40, 'Contador de mutaciones no refleja la prueba');

    // 7) Endpoints de observabilidad y diagnóstico deben estar protegidos.
    const noAuthMetrics = await request(base, '/api/observability/metrics');
    assert(noAuthMetrics.status === 401, `Métricas sin sesión debieron ser 401: ${noAuthMetrics.status}`);
    const noAuthChecklist = await request(base, '/api/production/checklist');
    assert(noAuthChecklist.status === 401, `Checklist sin sesión debió ser 401: ${noAuthChecklist.status}`);

    // 8) Métricas deben reflejar tráfico real y no exponer secretos.
    const metrics = await request(base, '/api/observability/metrics', { headers: auth });
    assert(metrics.status === 200 && metrics.json?.data, `Métricas V179 fallaron: ${metrics.status}`);
    assert(Number(metrics.json.data.totals?.requests || 0) >= 40, 'Contador de solicitudes V174 no refleja la prueba');
    assert(Number(metrics.json.data.window?.p95Ms || 0) >= 0, 'p95 no está disponible');
    const metricsText = JSON.stringify(metrics.json);
    assert(!metricsText.includes(TEST_PASSWORD), 'Métricas expusieron contraseña');
    assert(!metricsText.includes(login.json.token), 'Métricas expusieron Bearer token');

    // 9) Diagnóstico dinámico y checklist real.
    const diagnostics = await request(base, '/api/diagnostics/run', { headers: auth });
    assert(diagnostics.status === 200 && diagnostics.json?.data, `Diagnóstico V179 falló: ${diagnostics.status}`);
    assert(diagnostics.json.data.database?.parseable === true, 'Diagnóstico no confirma JSON válido');
    assert(diagnostics.json.data.database?.rawSessions === 0, 'Diagnóstico detectó sesiones con token crudo');
    assert(diagnostics.json.data.checklist?.total >= 10, 'Checklist diagnóstico incompleto');

    const checklist = await request(base, '/api/production/checklist', { headers: auth });
    assert(checklist.status === 200 && checklist.json?.data, `Checklist V179 falló: ${checklist.status}`);
    assert(Number(checklist.json.data.score) >= 0 && Number(checklist.json.data.score) <= 100, 'Score de checklist inválido');
    assert(Array.isArray(checklist.json.data.checks) && checklist.json.data.checks.length >= 10, 'Checks dinámicos faltantes');

    // 10) Alertas operativas: la prueba usa umbrales mínimos para forzar al menos una alerta real.
    const alerts = await request(base, '/api/observability/alerts?active=1', { headers: auth });
    assert(alerts.status === 200 && Array.isArray(alerts.json?.data), `Alertas V179 fallaron: ${alerts.status}`);
    assert(alerts.json.data.length >= 1, 'Se esperaba al menos una alerta operativa con umbrales de prueba');
    const alertsText = JSON.stringify(alerts.json);
    assert(!alertsText.includes(TEST_PASSWORD) && !alertsText.includes(login.json.token), 'Alertas expusieron secretos');

    // 11) Reconocimiento de alertas y health dinámico.
    const ack = await request(base, '/api/observability/alerts/ack', { method:'POST', headers:auth, body:{ all:true } });
    assert(ack.status === 200 && Number(ack.json?.changed || 0) >= 1, `ACK de alertas falló: ${ack.status}`);
    const activeAfterAck = await request(base, '/api/observability/alerts?active=1', { headers: auth });
    assert(activeAfterAck.status === 200 && activeAfterAck.json.data.length === 0, 'Quedaron alertas activas tras ACK total');

    const prodHealth = await request(base, '/api/production/health', { headers: auth });
    assert(prodHealth.status === 200 && prodHealth.json?.data?.version === '1.0.179', 'Health de producción V174 inválido');
    assert(prodHealth.json.data.metrics?.window, 'Health de producción no incluye métricas');

    // 12) Diagnóstico de impresión y zona operativa.
    const printDiag = await request(base, '/api/print/diagnostics', { headers: auth });
    assert(printDiag.status === 200 && printDiag.json?.data?.ok === true, `Diagnóstico de impresión V179 falló: ${printDiag.status} ${JSON.stringify(printDiag.json)}`);
    assert(printDiag.json.data.checks?.timezone === true, `Hora térmica no usa zona operativa: ${JSON.stringify(printDiag.json.data.thermal)}`);
    assert(printDiag.json.data.android?.bridgeVersion >= 5, 'Bridge Android de impresión menor a 5');

    // 13) Cola de impresión idempotente bajo reintentos simultáneos.
    const printClientId = `v179-print-${Date.now()}`;
    const printableCode = [...duplicateCodes][0];
    const printResponses = await Promise.all(Array.from({ length: 10 }, () =>
      request(base, '/api/print/job', { method:'POST', headers:auth, body:{ code:printableCode, clientPrintId:printClientId } })
    ));
    assert(printResponses.filter(r=>r.status===201).length===1, `Se esperaba 1 creación de impresión: ${printResponses.map(r=>r.status)}`);
    assert(printResponses.every(r=>r.status===201||r.status===200), `Reintento de impresión devolvió error: ${printResponses.map(r=>r.status)}`);
    const printJobIds = new Set(printResponses.map(r=>String(r.json?.data?.id||'')).filter(Boolean));
    assert(printJobIds.size===1, `Se crearon trabajos de impresión distintos: ${[...printJobIds]}`);
    const printJobId=[...printJobIds][0];

    // 14) Máquina de estados de impresión controlada.
    const invalidTransition = await request(base, `/api/print/queue/${printJobId}`, { method:'PATCH', headers:auth, body:{status:'DESCONOCIDO'} });
    assert(invalidTransition.status===400 && invalidTransition.json?.code==='PRINT_STATUS_INVALID', `Estado inválido no fue bloqueado: ${invalidTransition.status}`);
    const processing = await request(base, `/api/print/queue/${printJobId}`, { method:'PATCH', headers:auth, body:{status:'PROCESANDO'} });
    assert(processing.status===200 && processing.json?.data?.attempts===1, 'No se inició procesamiento de impresión');
    const printed = await request(base, `/api/print/queue/${printJobId}`, { method:'PATCH', headers:auth, body:{status:'IMPRESO'} });
    assert(printed.status===200 && printed.json?.data?.status==='IMPRESO' && printed.json?.data?.printedAt, 'No se completó impresión');

    // 15) Candidato a release protegido y calculado dinámicamente.
    const noAuthRelease = await request(base, '/api/release/acceptance');
    assert(noAuthRelease.status===401, `Release acceptance sin sesión debió ser 401: ${noAuthRelease.status}`);
    const release = await request(base, '/api/release/acceptance', { headers:auth });
    assert(release.status===200 && release.json?.data?.version==='1.0.179', `Release acceptance V179 inválido: ${release.status}`);
    assert(release.json.data.criticalFailed===0, `Release V179 tiene críticos fallidos: ${JSON.stringify(release.json.data.checks)}`);
    assert(['candidate-ready','candidate-warning'].includes(release.json.data.status), `Estado release inesperado: ${release.json.data.status}`);

    // 16) Alcance de banca en impresión.
    const scopedLogin = await request(base, '/api/auth/login', { method:'POST', body:{ username:SCOPED_USERNAME, password:SCOPED_PASSWORD, clientType:'web', apkVersion:'WEB-V179' } });
    assert(scopedLogin.status===200 && scopedLogin.json?.token, `Login usuario con alcance falló: ${scopedLogin.status}`);
    const scopedAuth={ Authorization:`Bearer ${scopedLogin.json.token}` };
    const foreignPreview = await request(base, '/api/print/ticket-preview', { method:'POST', headers:scopedAuth, body:{code:printableCode} });
    assert(foreignPreview.status===403 && foreignPreview.json?.code==='PRINT_TICKET_SCOPE', `Vista previa ajena no fue bloqueada: ${foreignPreview.status}`);
    const foreignJob = await request(base, '/api/print/job', { method:'POST', headers:scopedAuth, body:{code:printableCode,clientPrintId:`foreign-${Date.now()}`} });
    assert(foreignJob.status===403 && foreignJob.json?.code==='PRINT_TICKET_SCOPE', `Cola ajena no fue bloqueada: ${foreignJob.status}`);


    // 17) La fuente Android debe estar alineada con el candidato V179.
    const androidGradle = fs.readFileSync(path.join(ROOT, 'APK-WebView-v129-LimpiaEstable', 'app', 'build.gradle'), 'utf8');
    const androidManifest = fs.readFileSync(path.join(ROOT, 'APK-WebView-v129-LimpiaEstable', 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8');
    const androidMain = fs.readFileSync(path.join(ROOT, 'APK-WebView-v129-LimpiaEstable', 'app', 'src', 'main', 'java', 'com', 'valeriofix', 'loteria', 'MainActivity.java'), 'utf8');
    const androidBoot = fs.readFileSync(path.join(ROOT, 'APK-WebView-v129-LimpiaEstable', 'app', 'src', 'main', 'assets', 'vf_boot.html'), 'utf8');
    assert(/versionCode\s+179/.test(androidGradle), 'Android versionCode no es 179');
    assert(/versionName\s+['\"]1\.0\.179['\"]/.test(androidGradle), 'Android versionName no es 1.0.179');
    assert(androidGradle.includes('ValerioFix-Loteria-v179-'), 'Nombre de salida APK no está alineado con V179');
    assert(androidManifest.includes('${usesCleartextTraffic}'), 'Manifest Android no usa política cleartext por build type');
    assert(/release\s*\{[\s\S]*?usesCleartextTraffic[^\n]*false/.test(androidGradle), 'Release Android no bloquea cleartext');
    assert(/debug\s*\{[\s\S]*?usesCleartextTraffic[^\n]*true/.test(androidGradle), 'Debug Android no conserva HTTP local');
    assert(androidMain.includes('V179-DESPLIEGUE-INMUTABLE-ROLLBACK'), 'MainActivity no carga build V179');
    assert(androidMain.includes('vf_device_signing_v171'), 'Se rompió continuidad del alias criptográfico del equipo');
    assert(androidBoot.includes('APK V179'), 'Boot Android no muestra V179');

    // 18) Acceptance debe considerar la alineación Android como requisito crítico.
    const releaseV179 = await request(base, '/api/release/acceptance', { headers: auth });
    assert(releaseV179.status === 200 && releaseV179.json?.data?.version === '1.0.179', `Release V179 inválido: ${releaseV179.status}`);
    const sourceCritical = ['android-source-version','android-output-version','android-build-id','android-key-continuity','android-release-cleartext','source-integrity'];
    for (const id of sourceCritical) {
      const check = (releaseV179.json.data.checks || []).find(c => c.id === id);
      assert(check?.ok === true, `Check crítico Android V179 falló: ${id} ${JSON.stringify(check)}`);
    }
    assert(releaseV179.json.data.androidSource?.versionCode === 179, 'Acceptance no reporta versionCode 179');
    assert(releaseV179.json.data.androidSource?.versionName === '1.0.179', 'Acceptance no reporta versionName 1.0.179');

    // 19) Herramientas de cierre deben existir y no depender de secretos guardados en el repo.
    assert(fs.existsSync(path.join(ROOT, 'scripts', 'android-doctor-v179.js')), 'Falta doctor Android V179');
    assert(fs.existsSync(path.join(ROOT, 'scripts', 'release-manifest-v179.js')), 'Falta generador de manifiesto V179');
    assert(fs.existsSync(path.join(ROOT, 'COMPILAR_APK_V179.ps1')), 'Falta compilador APK V179');
    const projectText = [androidGradle, androidMain].join('\n');
    assert(!/VF_STORE_PASSWORD\s*=\s*['\"][^'\"]+/.test(projectText), 'Se detectó contraseña de firma embebida');

    // 20) Aceptación física V179: simular sesión de equipo autorizado y reporte idempotente.
    const physicalDeviceCode=`V179-SUNMI-${process.pid}`;
    const physicalUser=(JSON.parse(fs.readFileSync(tempDb,'utf8')).users||[]).find(u=>u.username===TEST_USERNAME);
    const physicalDb=JSON.parse(fs.readFileSync(tempDb,'utf8'));
    physicalDb.devices=(physicalDb.devices||[]).filter(d=>d.code!==physicalDeviceCode);
    physicalDb.devices.push({id:917700000+process.pid,name:'Sunmi V179 QA',code:physicalDeviceCode,branchId:physicalUser.branchId,userId:physicalUser.id,type:'SUNMI',model:'SUNMI V2_PRO',androidVersion:'7.1.2',androidId:'V179HW'+process.pid,apkVersion:'1.0.179',authorized:true,blocked:false,linked:true,activatedAt:new Date().toISOString(),lastSeenAt:new Date().toISOString(),createdAt:new Date().toISOString()});
    // La base temporal se escribe fuera del servidor solo antes de crear una nueva sesión física.
    fs.writeFileSync(tempDb,JSON.stringify(physicalDb,null,2));
    const physicalHardwareId=('V179HW'+process.pid).toUpperCase();
    const physicalKeyPair=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'});
    const physicalProofTs=Date.now();
    const physicalPayload=['LOGIN',physicalHardwareId,'1.0.179',String(physicalProofTs)].join('|');
    const physicalPublicKey=physicalKeyPair.publicKey.export({type:'spki',format:'der'}).toString('base64');
    const physicalProof=crypto.sign('sha256',Buffer.from(physicalPayload,'utf8'),physicalKeyPair.privateKey).toString('base64');
    const physicalLogin=await request(base,'/api/auth/login',{method:'POST',body:{username:TEST_USERNAME,password:TEST_PASSWORD,clientType:'pos',deviceCode:physicalDeviceCode,hardwareId:physicalHardwareId,apkVersion:'1.0.179',devicePublicKey:physicalPublicKey,deviceProofTs:physicalProofTs,deviceProof:physicalProof}});
    assert(physicalLogin.status===200&&physicalLogin.json?.token,`Login físico V179 falló: ${physicalLogin.status} ${JSON.stringify(physicalLogin.json)}`);
    const physicalAuth={Authorization:`Bearer ${physicalLogin.json.token}`};
    const physicalRunId=`v179-physical-${Date.now()}`;
    const physicalBody={clientRunId:physicalRunId,testCode:'VF179-TEST',autoPrintOk:true,report:{reportVersion:'v179',apkVersion:'1.0.179',versionCode:179,buildId:'V179-DESPLIEGUE-INMUTABLE-ROLLBACK',manufacturer:'SUNMI',model:'V2_PRO',device:'V2_PRO',sdkInt:25,isSunmi:true,printerStatus:'ready',canNativePrint:true,printBridgeVersion:6,printMode:'sunmi',networkConnected:true,serverUrl:base,secureTransport:false,deviceCode:physicalDeviceCode,capturedAtEpochMs:Date.now()},confirmations:{printed:true,qrScanned:true,textReadable:true,paperFeed:true}};
    const physicalSubmit=await request(base,'/api/hardware/acceptance/report',{method:'POST',headers:physicalAuth,body:physicalBody});
    assert(physicalSubmit.status===201&&physicalSubmit.json?.data?.status==='PENDING_REVIEW'&&physicalSubmit.json.data.passed===true,`Aceptación física V179 falló: ${physicalSubmit.status} ${JSON.stringify(physicalSubmit.json)}`);
    const physicalDuplicate=await request(base,'/api/hardware/acceptance/report',{method:'POST',headers:physicalAuth,body:physicalBody});
    assert(physicalDuplicate.status===200&&physicalDuplicate.json?.duplicateRequest===true,'Aceptación física idempotente falló');
    const physicalId=physicalSubmit.json.data.id;
    const approvePhysical=await request(base,`/api/hardware/acceptance/${physicalId}/approve`,{method:'POST',headers:auth,body:{note:'QA automatizada V179'}});
    assert(approvePhysical.status===200&&approvePhysical.json?.data?.status==='APPROVED',`Aprobación física falló: ${approvePhysical.status}`);
    const hardwareList=await request(base,'/api/hardware/acceptance',{headers:auth});
    assert(hardwareList.status===200&&hardwareList.json?.summary?.approved>=1,'Listado de aceptación física no refleja aprobación');

    // 21) Go-live debe ser honesto: en HTTP local sin APK compilada queda bloqueado.
    const goLive=await request(base,'/api/go-live/readiness',{headers:auth});
    assert(goLive.status===200&&goLive.json?.data?.version==='1.0.179',`Go-live readiness V179 inválido: ${goLive.status}`);
    assert(goLive.json.data.status==='blocked','Go-live local debió quedar bloqueado por infraestructura/artefacto físico');
    const secureCheck=(goLive.json.data.checks||[]).find(c=>c.id==='secure-runtime');
    const apkBinaryCheck=(goLive.json.data.checks||[]).find(c=>c.id==='apk-artifact-verified');
    assert(secureCheck?.ok===false,'Go-live local no detectó ausencia de HTTPS');
    assert(apkBinaryCheck?.ok===false,'Go-live local no detectó ausencia de APK V179 firmada/verificada');

    // 22) Bridge Android V179 debe exponer reporte de hardware y versión 6.
    assert(androidMain.includes('getHardwareAcceptanceReport'), 'MainActivity no expone reporte de hardware V179');
    assert(/getPrintBridgeVersion\(\)[\s\S]*?return\s+6\s*;/.test(androidMain), 'Bridge Android no es versión 6');

    // 23) V179: el validador de artefacto no confía en el nombre del archivo y, sin APK release firmada, debe quedar pendiente.
    const artifactRun=spawnSync(process.execPath,[path.join(ROOT,'scripts','apk-artifact-validator-v179.js'),'--json-stdout'],{cwd:ROOT,encoding:'utf8'});
    assert(artifactRun.status===0,`Validador APK V179 falló: ${artifactRun.status} ${artifactRun.stderr||''}`);
    const artifactReport=JSON.parse(String(artifactRun.stdout||'{}'));
    assert(artifactReport.sourceAligned===true,'Validador APK no reconoce fuente V179 alineada');
    assert(artifactReport.readyForGoLive===false,'Sin APK release firmada no debe quedar readyForGoLive');

    // 23b) Un archivo con nombre correcto pero contenido inválido jamás debe ser aceptado como APK verificada.
    const fakeApkDir=path.join(ROOT,'_APK_SALIDA_V179');
    const fakeApk=path.join(fakeApkDir,'ValerioFix-Loteria-v179-release.apk');
    fs.mkdirSync(fakeApkDir,{recursive:true});
    fs.writeFileSync(fakeApk,Buffer.from('FAKE-APK-V179-NOT-SIGNED'));
    const fakeArtifactRun=spawnSync(process.execPath,[path.join(ROOT,'scripts','apk-artifact-validator-v179.js'),'--json-stdout'],{cwd:ROOT,encoding:'utf8'});
    assert(fakeArtifactRun.status===0,`Validador de APK falsa falló inesperadamente: ${fakeArtifactRun.status}`);
    const fakeArtifact=JSON.parse(String(fakeArtifactRun.stdout||'{}'));
    assert(fakeArtifact.readyForGoLive===false,'APK falsa fue aceptada por nombre');
    assert(fakeArtifact.structureValid===false||fakeArtifact.signatureVerified===false,'APK falsa superó estructura y firma');
    try{fs.rmSync(fakeApkDir,{recursive:true,force:true});}catch{}

    // 23c) Incluso un JAR firmado con nombre .apk debe quedar bloqueado: V179 exige apksigner + metadatos Android reales.
    const signedFakeDir=path.join(tmpDir,'signed-fake-apk');
    fs.mkdirSync(signedFakeDir,{recursive:true});
    fs.writeFileSync(path.join(signedFakeDir,'AndroidManifest.xml'),'<manifest package="com.valeriofix.loteria"/>');
    fs.writeFileSync(path.join(signedFakeDir,'classes.dex'),Buffer.from('NOT-A-REAL-DEX-V179'));
    const signedFakeApk=path.join(signedFakeDir,'ValerioFix-Loteria-v179-release.apk');
    const jarBuild=spawnSync('jar',['cf',signedFakeApk,'AndroidManifest.xml','classes.dex'],{cwd:signedFakeDir,encoding:'utf8'});
    assert(jarBuild.status===0,`No se pudo crear APK falsa firmable: ${jarBuild.stderr||''}`);
    const ks=path.join(signedFakeDir,'qa.jks');
    const keytool=spawnSync('keytool',['-genkeypair','-alias','qa','-keystore',ks,'-storepass','changeit','-keypass','changeit','-dname','CN=ValerioFix V179 QA','-keyalg','RSA','-validity','2','-storetype','JKS'],{encoding:'utf8'});
    assert(keytool.status===0,`keytool falló: ${keytool.stderr||''}`);
    const signJar=spawnSync('jarsigner',['-keystore',ks,'-storepass','changeit','-keypass','changeit',signedFakeApk,'qa'],{encoding:'utf8'});
    assert(signJar.status===0,`jarsigner falló: ${signJar.stderr||''}`);
    fs.mkdirSync(fakeApkDir,{recursive:true});
    fs.copyFileSync(signedFakeApk,path.join(fakeApkDir,'ValerioFix-Loteria-v179-release.apk'));
    const signedFakeRun=spawnSync(process.execPath,[path.join(ROOT,'scripts','apk-artifact-validator-v179.js'),'--json-stdout'],{cwd:ROOT,encoding:'utf8'});
    assert(signedFakeRun.status===0,`Validador de APK JAR-firmada falló: ${signedFakeRun.status} ${signedFakeRun.stderr||''}`);
    const signedFakeReport=JSON.parse(String(signedFakeRun.stdout||'{}'));
    assert(signedFakeReport.jarSignatureVerified===true,'La prueba no logró producir un JAR firmado verificable');
    assert(signedFakeReport.apkSchemeVerified===false,'Un JAR firmado fue confundido con APK verificada por apksigner');
    assert(signedFakeReport.packageVerified===false,'APK falsa obtuvo metadatos Android válidos');
    assert(signedFakeReport.readyForGoLive===false,'JAR firmado con nombre APK fue aceptado para Go-Live');
    try{fs.rmSync(fakeApkDir,{recursive:true,force:true});}catch{}

    // 24) Una aprobación antigua con digest distinto debe marcarse obsoleta, nunca live-approved.
    assert(goLive.json.data.staleApproval===true,'Aprobación con digest antiguo no fue marcada como obsoleta');
    assert(goLive.json.data.approvalValid===false,'Aprobación antigua fue considerada válida');
    assert(goLive.json.data.status!=='live-approved','Go-Live quedó aprobado con digest obsoleto');

    // 25) El Master puede revocar la aprobación obsoleta sin borrar el historial.
    const revoke=await request(base,'/api/go-live/revoke',{method:'POST',headers:auth,body:{password:TEST_PASSWORD,reason:'QA V179 digest obsoleto'}});
    assert(revoke.status===200&&revoke.json?.data?.revokedAt,`Revocación Go-Live V179 falló: ${revoke.status} ${JSON.stringify(revoke.json)}`);
    const afterRevoke=await request(base,'/api/go-live/readiness',{headers:auth});
    assert(afterRevoke.status===200&&afterRevoke.json?.data?.latestApproval===null,'Aprobación revocada siguió activa');
    const dbAfterRevoke=JSON.parse(fs.readFileSync(tempDb,'utf8'));
    const revokedHistory=(dbAfterRevoke.goLiveApprovals||[]).find(a=>String(a.id)===String(revoke.json.data.id));
    assert(revokedHistory?.revokedAt,'La revocación no quedó preservada en historial');

    // 26) Huella de despliegue: baseline aprobado, drift real y recuperación al restaurar archivo.
    const depInitial=await request(base,'/api/deployment/status',{headers:auth});
    assert(depInitial.status===200&&depInitial.json?.data?.source?.digest,'Estado de despliegue V179 no disponible');
    const baselineSource=depInitial.json.data.source;
    const depDb=JSON.parse(fs.readFileSync(tempDb,'utf8'));
    const nowIso=new Date().toISOString();
    const currentApproval={id:917920000+process.pid,version:'1.0.179',buildId:'V179-DESPLIEGUE-INMUTABLE-ROLLBACK',digest:'QA-CURRENT-GOLIVE-DIGEST',sourceDigest:baselineSource.digest,sourceFiles:baselineSource.files.map(x=>({path:x.path,exists:x.exists,sha256:x.sha256})),approvedAt:nowIso,approvedBy:TEST_USERNAME};
    const oldFiles=baselineSource.files.map(x=>({path:x.path,exists:x.exists,sha256:x.sha256}));
    oldFiles[0]={...oldFiles[0],sha256:'0'.repeat(64)};
    const olderApproval={id:917910000+process.pid,version:'1.0.178',buildId:'V178-GOLIVE-VERIFICABLE',digest:'QA-OLDER-GOLIVE-DIGEST',sourceDigest:'1'.repeat(64),sourceFiles:oldFiles,approvedAt:new Date(Date.now()-3600000).toISOString(),approvedBy:TEST_USERNAME,revokedAt:new Date(Date.now()-1800000).toISOString(),revokedBy:TEST_USERNAME};
    depDb.goLiveApprovals=[currentApproval,olderApproval,...(depDb.goLiveApprovals||[]).filter(a=>String(a.id)!==String(currentApproval.id)&&String(a.id)!==String(olderApproval.id))];
    fs.writeFileSync(tempDb,JSON.stringify(depDb,null,2));
    const depAligned=await request(base,'/api/deployment/status',{headers:auth});
    assert(depAligned.status===200&&depAligned.json?.data?.drift===false&&depAligned.json.data.status==='aligned',`Baseline V179 no quedó alineado: ${JSON.stringify(depAligned.json?.data)}`);
    const driftFile=path.join(ROOT,'shared','ticket-font-sizes.js');
    const driftOriginal=fs.readFileSync(driftFile,'utf8');
    try{
      fs.writeFileSync(driftFile,driftOriginal+'\n// V179-DRIFT-QA-'+process.pid+'\n');
      const depDrift=await request(base,'/api/deployment/status',{headers:auth});
      assert(depDrift.status===200&&depDrift.json?.data?.drift===true,'Cambio de archivo crítico no generó drift');
      assert((depDrift.json.data.changedFiles||[]).some(x=>x.path==='shared/ticket-font-sizes.js'),'Drift no identificó el archivo modificado');
    }finally{fs.writeFileSync(driftFile,driftOriginal)}
    const depRestored=await request(base,'/api/deployment/status',{headers:auth});
    assert(depRestored.status===200&&depRestored.json?.data?.drift===false,'Restaurar archivo no eliminó drift');

    // 27) Rollback planificado: crea trazabilidad pero jamás reescribe código en caliente.
    const rollbackPlan=await request(base,'/api/deployment/rollback/request',{method:'POST',headers:auth,body:{password:TEST_PASSWORD,targetApprovalId:olderApproval.id,reason:'QA V179 rollback verificable'}});
    assert(rollbackPlan.status===201,`Plan de rollback V179 falló: ${rollbackPlan.status} ${JSON.stringify(rollbackPlan.json)}`);
    assert(rollbackPlan.json?.data?.hotRewritePerformed===false&&rollbackPlan.json.data.requiresOfflineApply===true,'Rollback intentó reescritura caliente');
    assert((rollbackPlan.json.data.changedFiles||[]).length>=1,'Plan de rollback no reportó diferencias');
    const rollbackHistory=await request(base,'/api/deployment/rollback/history',{headers:auth});
    assert(rollbackHistory.status===200&&(rollbackHistory.json?.data||[]).some(x=>String(x.id)===String(rollbackPlan.json.data.id)),'Solicitud de rollback no quedó en historial');
    const dbAfterRollback=JSON.parse(fs.readFileSync(tempDb,'utf8'));
    assert((dbAfterRollback.deploymentRollbackRequests||[]).some(x=>String(x.id)===String(rollbackPlan.json.data.id)),'Rollback no quedó persistido');

    console.log('V179_INTEGRATION_OK');
    console.log(JSON.stringify({
      buildVersion: health.json.buildVersion,
      duplicateRequests: duplicateResponses.length,
      duplicateTickets: duplicateTickets.length,
      parallelUniqueSales: uniqueTickets.length,
      concurrentPayAttempts: payResponses.length,
      successfulPayments: winnerPayments.length,
      mutationCompleted: runtime.json.data.concurrency.completed,
      mutationMaxQueueDepth: runtime.json.data.concurrency.maxQueueDepth,
      observabilityRequests: metrics.json.data.totals.requests,
      observabilityP95Ms: metrics.json.data.window.p95Ms,
      diagnosticStatus: diagnostics.json.data.status,
      checklistScore: checklist.json.data.score,
      alertsAcknowledged: ack.json.changed,
      printJobRetries: printResponses.length,
      printJobsCreated: printJobIds.size,
      printTimezoneOk: printDiag.json.data.checks.timezone,
      releaseStatus: release.json.data.status,
      releaseScore: release.json.data.score,
      foreignPrintPreviewStatus: foreignPreview.status,
      foreignPrintJobStatus: foreignJob.status,
      physicalAcceptanceStatus: physicalSubmit.json.data.status,
      physicalAcceptanceApproved: approvePhysical.json.data.status,
      goLiveStatus: goLive.json.data.status,
      staleApprovalDetected: goLive.json.data.staleApproval,
      apkArtifactStatus: artifactReport.status,
      signedJarRejected: signedFakeReport.readyForGoLive===false,
      approvalRevoked: !!revoke.json.data.revokedAt,
      deploymentDriftRecovered: depRestored.json.data.drift===false,
      rollbackPlanCreated: rollbackPlan.json.data.status,
      rollbackHotRewrite: rollbackPlan.json.data.hotRewritePerformed,
      dataRevision: finalDb.meta?.dataRevision
    }, null, 2));
  } finally {
    if (child.exitCode === null) {
      child.kill('SIGTERM');
      await Promise.race([
        new Promise(resolve => child.once('exit', resolve)),
        sleep(6000).then(() => { if (child.exitCode === null) child.kill('SIGKILL'); })
      ]);
    }
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    if (stderr.trim()) process.stderr.write(stderr);
    if (process.env.VF_TEST_VERBOSE === 'true' && stdout.trim()) process.stdout.write(stdout);
  }
}

main().catch(err => {
  console.error('V179_INTEGRATION_FAILED');
  console.error(err?.stack || err);
  process.exit(1);
});
