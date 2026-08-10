// LIZLOTTERY_FASES_6_Y_7_SESION_WEB_CIERRE_FINAL_V1
// LIZLOTTERY_FASES_2_Y_3_MENU_VENTAS_PRO_V1
// LIZLOTTERY_MASTER_USER_QUOTA_UI_FINAL_HF4
// LIZLOTTERY_ROLE_ISOLATION_UI_HF5
// LIZLOTTERY_FASE_1_SEGURIDAD_MASTER_V1
// LIZLOTTERY_H43_SP_GEO1_HF15_TICKET_WORKSPACE_STABLE_NETWORK_ADMIN
// LIZLOTTERY_R50_H43_CREATED_BY_ACTIVACIONES_MONITOREO_LOCAL
// LIZLOTTERY_H43_SP_GEO1_HF11_SCROLL_ANDROID7_SUBADMIN_DEVICE_REPAIR_PERMISSION_UI
// LIZLOTTERY_H43_SP_GEO1_HF12_NATIVE_APK_SCROLL_LONG_TICKET_REBRAND_UI
// LIZLOTTERY_H43_SP_GEO1_HF14_LOGIN_RELIABLE_NATIVE_TOUCH_NORMAL_UI
// LIZLOTTERY_SECURITY_ROUNDS_1_2_R47_EXACT
// LIZLOTTERY_R50_H8_SUBADMIN_ESPACIO_INDEPENDIENTE_UI
// LIZLOTTERY_R50_H9_ANTIFRAUDE_IDEMPOTENCIA_UI
// LIZLOTTERY_R50_H12_HORARIOS_COMPACTOS_UI
// LIZLOTTERY_SADMIN_WEB_MOVIL_INDEPENDIENTE_UI_V1
// LIZLOTTERY_R50_H31_UN_DISPOSITIVO_UN_USUARIO_REFRESCO_SUAVE_UI
// LIZLOTTERY_R50_H32_CONEXION_ESTABLE_SIN_PARPADEO_UI
// LIZLOTTERY_R50_H33_SIN_FALSOS_CORTES_NI_PARPADEO_UI
// LIZLOTTERY_R50_H36_LIMPIAR_CONFIRMACION_APK_OFFLINE_RESPONSIVO_UI
// LIZLOTTERY_R50_H37_LOGIN_UNICO_NATIVO_SIN_SEGUNDO_LOGIN_UI
// LIZLOTTERY_R50_H38_LOGIN_UNICO_CALENDARIO_RETROCESO_MONITOREO_ESTABLE_UI
// LIZLOTTERY_R50_H39_LOGIN_NATIVO_SESION_DISPOSITIVO_ESTABLE_UI
const ADMIN_BUILD_VERSION='1.0.233-hf14-login-reliable-native-touch-normal';
// LIZLOTTERY_SUBADMIN_DEVICE_LIMIT_UI_V1
// LIZLOTTERY_SUBADMIN_TERRITORY_UI_V1
// LIZLOTTERY_SUBADMIN_SECURITY_THEME_UI_V2
// LIZLOTTERY_SOURCES_RESULTS_FIX_UI_V3
const ADMIN_BUILD_ID='LIZLOTTERY-R50-H43-SP-GEO1-HF14-LOGIN-RELIABLE-NATIVE-TOUCH-NORMAL-TICKET-SCROLL';
let vf172Runtime=null;
const VF_SADMIN_MODE=!!window.__VF_SADMIN_MODE__||location.pathname==='/sadmin'||location.pathname.startsWith('/sadmin/');
const ADMIN_TOKEN_KEY=VF_SADMIN_MODE?'vf_sadmin_token':'vf_token';
const ADMIN_TAB_KEY=VF_SADMIN_MODE?'vf_sadmin_tab':'vf_admin_tab';
const SADMIN_REMEMBER_KEY='vf_sadmin_remember_access';
const SADMIN_SAVED_USER_KEY='vf_sadmin_saved_username';
function vf215SadminRememberEnabled(){try{return VF_SADMIN_MODE&&localStorage.getItem(SADMIN_REMEMBER_KEY)==='1'}catch{return false}}
function vf215SadminSavedUsername(){try{return VF_SADMIN_MODE?String(localStorage.getItem(SADMIN_SAVED_USER_KEY)||''):''}catch{return''}}
function vf215PersistSadminAccess(_tokenValue,username,remember){
  if(!VF_SADMIN_MODE)return;
  try{
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    if(remember){
      localStorage.setItem(SADMIN_REMEMBER_KEY,'1');
      localStorage.setItem(SADMIN_SAVED_USER_KEY,String(username||'').trim());
    }else{
      localStorage.removeItem(SADMIN_REMEMBER_KEY);
      localStorage.removeItem(SADMIN_SAVED_USER_KEY);
    }
  }catch(e){console.warn('[SADMIN RECORDAR USUARIO]',e)}
}
function vf215ClearSadminSavedAccess(){
  if(!VF_SADMIN_MODE)return;
  try{
    localStorage.removeItem(SADMIN_REMEMBER_KEY);
    localStorage.removeItem(SADMIN_SAVED_USER_KEY);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }catch(e){console.warn('[SADMIN LIMPIAR]',e)}
}
if(VF_SADMIN_MODE){document.documentElement.classList.add('vf-sadmin-mobile-root');document.title='Sadmin';}
const vf215InitialRemember=vf215SadminRememberEnabled();
let token=sessionStorage.getItem(ADMIN_TOKEN_KEY)||'';
try{
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  if(token)sessionStorage.setItem(ADMIN_TOKEN_KEY,token);
}catch(e){console.warn('[SESION WEB SEGURA]',e)}
const ADMIN_NAV_TABS=['dashboard','subadmins','seguridad','equipos','control','usuarios','lotuser','superpale','roles','bancas','dispositivos','loterias','horarios','ventas','recargas','ventasgeneral','tickets','validar','clientes','resultados','fuentes','premios','monitoreo','caja','cierre','reportes','auditoria','impresion','ticketdiseno','compatibilidad','syncapk','limites','diseno','ajustes'];
function loadSavedAdminTab(){
  try{
    const hash=String(location.hash||'').replace(/^#/,'').trim();
    if(hash&&ADMIN_NAV_TABS.includes(hash)) return hash;
  }catch(e){ console.warn('[MENU] no se pudo leer hash',e); }
  try{
    const saved=localStorage.getItem(ADMIN_TAB_KEY)||'';
    if(saved&&ADMIN_NAV_TABS.includes(saved)) return saved;
  }catch(e){ console.warn('[MENU] no se pudo leer pestaña guardada',e); }
  return 'dashboard';
}
function saveAdminTab(tab){
  if(!tab||!ADMIN_NAV_TABS.includes(tab)) return;
  try{ localStorage.setItem(ADMIN_TAB_KEY,tab); }
  catch(e){ console.warn('[MENU] no se pudo guardar pestaña',e); }
  try{
    const h='#'+tab;
    if(location.hash!==h) history.replaceState(null,'',location.pathname+location.search+h);
  }catch(e){ console.warn('[MENU] navegación URL no disponible',e); }
}
function resolveAdminTab(tab){
  tab=String(tab||'dashboard').trim().toLowerCase();
  if(!ADMIN_NAV_TABS.includes(tab)) return 'dashboard';
  if(!state.user) return tab;
  if(tab==='ajustes'&&!isSuperAdmin()) return 'dashboard';
  if(!hasAdminTab(tab)) return 'dashboard';
  return tab;
}
function setAdminTab(tab){state.tab=resolveAdminTab(tab); saveAdminTab(state.tab)}
let state={user:null,role:null,tab:loadSavedAdminTab(),data:null,adminServiceDefs:[],granularDefs:[
  {key:'vender',label:'Puede vender',group:'Ventas'},{key:'imprimir',label:'Puede imprimir',group:'Ventas'},{key:'pagar',label:'Puede pagar',group:'Ventas'},{key:'anular',label:'Puede anular',group:'Ventas'},{key:'modificarTicket',label:'Puede modificar ticket',group:'Ventas'},{key:'copiar',label:'Puede copiar',group:'Ventas'},{key:'reimprimir',label:'Puede reimprimir',group:'Ventas'},{key:'editarJugadas',label:'Puede editar jugadas',group:'Ventas'},{key:'ligar',label:'Puede usar Ligar',group:'Ventas'},{key:'cancelarPremios',label:'Puede cancelar premios',group:'Ventas'},{key:'reportes',label:'Puede ver reportes',group:'Consultas'},{key:'monitoreo',label:'Puede ver monitoreo',group:'Consultas'},{key:'sincronizar',label:'Puede sincronizar',group:'Sistema'},{key:'camara',label:'Puede usar cámara',group:'Herramientas'},{key:'qr',label:'Puede usar QR',group:'Herramientas'},{key:'offline',label:'Puede usar offline',group:'Sistema'},{key:'diseno',label:'Puede cambiar diseño',group:'Sistema'},{key:'apk',label:'Puede usar APK/POS',group:'Sistema'}
]};

// V163: protección global contra respuestas viejas y sobrescrituras tardías.
let vf163HighestDataRevision=0;
let vf163HighestSettingsRevision=0;
let vf163ConfigReloadTimer=null;
let vf163ConfigReloadBusy=false;
function vf163DataRevisionOf(x){const n=Number(x?.dataRevision??x?.data?.dataRevision??x?.meta?.dataRevision??0);return Number.isFinite(n)?n:0}
function vf163SettingsRevisionOf(x){const n=Number(x?.settingsRevision??x?.data?.settingsRevision??x?.meta?.settingsRevision??0);return Number.isFinite(n)?n:0}
function vf163RememberRevisions(x){const d=vf163DataRevisionOf(x),s=vf163SettingsRevisionOf(x);if(d>vf163HighestDataRevision)vf163HighestDataRevision=d;if(s>vf163HighestSettingsRevision)vf163HighestSettingsRevision=s;state._dataRevision=vf163HighestDataRevision;state._settingsRevision=vf163HighestSettingsRevision}
function vf163IsStalePayload(x){const d=vf163DataRevisionOf(x),s=vf163SettingsRevisionOf(x);return (d>0&&vf163HighestDataRevision>0&&d<vf163HighestDataRevision)||(s>0&&vf163HighestSettingsRevision>0&&s<vf163HighestSettingsRevision)}
function vf163ApplyBootstrap(next,source='bootstrap'){if(!next||next.ok===false)return false;if(vf163IsStalePayload(next)){console.warn('[V163 STALE IGNORADO]',source,vf163DataRevisionOf(next),vf163HighestDataRevision);return false}vf163RememberRevisions(next);state.data=vf224MergeMonitoringBootstrap(next,state.data);if(next.user)state.user=next.user;if(next.role)state.role=next.role;if(Array.isArray(next.adminServices))state.adminServiceDefs=next.adminServices;return true}
function vf163IsConfigMutation(path,opt={}){const m=String(opt.method||'GET').toUpperCase();if(!['POST','PATCH','PUT','DELETE'].includes(m))return false;const p=String(path||'').split('?')[0];return /^\/api\/(settings(?:\/|$)|lotteries(?:\/|$)|branches(?:\/|$)|result-sources(?:\/|$)|special-limits(?:\/|$)|schedules(?:\/|$)|printers(?:\/|$)|apk\/release(?:\/|$)|users\/[^/]+\/(?:permissions|lotteries|superpale)|devices(?:\/|$))/.test(p)}
function vf217EnsureSmoothRefreshStyle(){
  if(document.getElementById('vf217-smooth-refresh-style'))return;
  const st=document.createElement('style');st.id='vf217-smooth-refresh-style';st.textContent=`
    #vf217SyncPill{transition:background .2s ease,border-color .2s ease,color .2s ease,opacity .2s ease;white-space:nowrap}
    #vf217SyncPill.vf217-syncing{background:rgba(14,116,144,.24)!important;border-color:#38bdf8!important;color:#bae6fd!important}
    #vf217SyncPill.vf217-slow{background:rgba(146,64,14,.24)!important;border-color:#f59e0b!important;color:#fde68a!important}
    #vf217SyncPill.vf217-ok{background:rgba(22,101,52,.2)!important;border-color:#22c55e!important;color:#bbf7d0!important}
    #vf217RefreshButton.vf217-spinning{animation:vf217Spin .9s linear infinite;pointer-events:none;opacity:.78}
    .vf217-page-stable{animation:none!important;transition:none!important}
    @keyframes vf217Spin{to{transform:rotate(360deg)}}
  `;document.head.appendChild(st);
}
let vf217SyncDepth=0;
let vf217SyncSlowTimer=null;
let vf217SyncResetTimer=null;
let vf217RefreshPromise=null;
let vf217NetworkFailures=0;
function vf217SetSyncUi(mode,textValue){
  vf217EnsureSmoothRefreshStyle();
  const pill=document.getElementById('vf217SyncPill');
  const btn=document.getElementById('vf217RefreshButton');
  if(pill){pill.classList.remove('vf217-syncing','vf217-slow','vf217-ok');if(mode)pill.classList.add('vf217-'+mode);pill.innerHTML='<i></i> '+String(textValue||'Sistema conectado');}
  if(btn)btn.classList.toggle('vf217-spinning',mode==='syncing');
}
function vf217BeginSmoothSync(source='manual',delayMs=700){
  vf217SyncDepth++;
  clearTimeout(vf217SyncResetTimer);
  if(vf217SyncDepth===1){
    clearTimeout(vf217SyncSlowTimer);
    vf217SyncSlowTimer=setTimeout(()=>vf217SetSyncUi('syncing',source==='background'?'Sincronizando en segundo plano…':'Actualizando sin interrumpir…'),Math.max(200,Number(delayMs||700)));
  }
  return {source,ended:false};
}
function vf217EndSmoothSync(handle,ok=true,message=''){
  if(handle?.ended)return; if(handle)handle.ended=true;
  vf217SyncDepth=Math.max(0,vf217SyncDepth-1);
  if(vf217SyncDepth>0)return;
  clearTimeout(vf217SyncSlowTimer);
  if(ok){vf217NetworkFailures=0;vf217SetSyncUi('ok',message||'Datos al día');vf217SyncResetTimer=setTimeout(()=>vf217SetSyncUi('',adminWsConnected?'Sistema conectado':'Últimos datos visibles'),1800)}
  else{vf217NetworkFailures++;vf217SetSyncUi('slow',message||'Conexión lenta · mostrando últimos datos');vf217SyncResetTimer=setTimeout(()=>vf217SetSyncUi('',adminWsConnected?'Sistema conectado':'Últimos datos visibles'),5000)}
}
function vf217CaptureInteraction(){
  const el=document.activeElement;
  if(!el||!el.id||!['INPUT','TEXTAREA','SELECT'].includes(el.tagName))return null;
  return {id:el.id,value:el.value,start:Number.isFinite(el.selectionStart)?el.selectionStart:null,end:Number.isFinite(el.selectionEnd)?el.selectionEnd:null};
}
function vf217RestoreInteraction(info){
  if(!info)return;const el=document.getElementById(info.id);if(!el)return;
  try{if(String(el.value)!==String(info.value))el.value=info.value;el.focus({preventScroll:true});if(info.start!==null&&typeof el.setSelectionRange==='function')el.setSelectionRange(info.start,info.end??info.start)}catch{}
}
function vf217IsEditing(){const el=document.activeElement;return !!(el&&['INPUT','TEXTAREA','SELECT'].includes(el.tagName))}
function vf217SmoothRender(){state._vf217Interaction=vf217CaptureInteraction();state._vf217SmoothRender=true;render()}
function vf163ScheduleAuthoritativeReload(){clearTimeout(vf163ConfigReloadTimer);vf163ConfigReloadTimer=setTimeout(async()=>{if(vf163ConfigReloadBusy||!token)return;vf163ConfigReloadBusy=true;try{const next=await api('/api/bootstrap?vf163_confirm='+Date.now(),{__vf163Internal:true});if(next?.ok!==false)vf163ApplyBootstrap(next,'post-config-save')}catch(e){console.warn('[V163 CONFIRM]',e)}finally{vf163ConfigReloadBusy=false}},80)}
function granularPermHtml(userId,mp){const groups={};(state.granularDefs||[]).forEach(d=>{(groups[d.group]||(groups[d.group]=[])).push(d)});return Object.entries(groups).map(([g,items])=>`<div class="permGroup"><b class="small">${g}</b><br>${items.map(d=>`<label class="small permItem"><input type="checkbox" id="perm_${userId}_${d.key}" ${mp[d.key]!==false?'checked':''}> ${d.label}</label>`).join('')}</div>`).join('')}
function spLotName(lotteries,id){const l=(lotteries||[]).find(x=>Number(x.id)===Number(id)); return l?l.name:('Lotería '+id)}
function spPairLabel(lotteries,p){const a=Number(p.a??p[0]),b=Number(p.b??p[1]); return spLotName(lotteries,a)+' + '+spLotName(lotteries,b)}
function branchNameEsc(v){return String(v||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function branchManageCardHtml(d,idPrefix='usr'){
  const branches=d.branches||[];
  return `<div class="card" style="border-color:#38bdf8;max-width:900px"><h2>🏪 Bancas — nombre manual</h2><p class="small">Cree o edite el <b>nombre de cada banca</b>. Ese nombre sale en tickets, reportes y al asignar vendedores.</p><div class="row" style="gap:8px;align-items:flex-end;flex-wrap:wrap;margin-top:8px"><div style="flex:1;min-width:180px"><label class="small">Nombre nueva banca</label><input id="${idPrefix}BranchName" class="inp" placeholder="Ej: Banca Centro, La Fe…"></div><div style="flex:1;min-width:120px"><label class="small">Código (opcional)</label><input id="${idPrefix}BranchCode" class="inp" placeholder="BP02"></div><button type="button" class="btn" onclick="createBranchQuick('${idPrefix}')">Crear banca</button></div><table class="table" style="margin-top:12px"><tr><th>ID</th><th>Nombre (editable)</th><th>Código</th><th>Estado</th><th>Acción</th></tr>${branches.length?branches.map(b=>`<tr><td>${b.id}</td><td><input id="branchName_${b.id}" class="inp" value="${branchNameEsc(b.name)}"></td><td><input id="branchCode_${b.id}" class="inp" value="${branchNameEsc(b.code||'')}" placeholder="Código"></td><td class="small" style="color:${b.active!==false?'#22c55e':'#ef4444'}">${b.active!==false?'Activa':'Inactiva'}</td><td><button type="button" class="btn smallbtn" onclick="saveBranchDetails(${b.id})">Guardar nombre</button></td></tr>`).join(''):'<tr><td colspan="5">Sin bancas — cree una arriba.</td></tr>'}</table></div>`;
}
function branchSelectHtml(branches,selectedId){
  return (branches||[]).map(b=>`<option value="${b.id}" ${Number(b.id)===Number(selectedId)?'selected':''}>${branchNameEsc(b.name)}</option>`).join('');
}
const TFS=()=>window.TicketFontSizes||{};
function ticketPrintFontOpts(settings){return TFS().sizeOptions?TFS().sizeOptions(settings?.ticketPrintFontSize??settings?.ticketFontSize??24):''}
function ticketFontPartRowsHtml(settings,prefix='ticketFs_'){
  const fs=TFS().normalizeFontSizes?TFS().normalizeFontSizes(settings||{}):{};
  const parts=TFS().PARTS||[];
  return parts.map(p=>`<div class="row" style="align-items:end;margin:6px 0"><div><label class="small"><b>${p.label}</b><br><span style="color:#64748b">${p.hint||''}</span></label></div><div><select id="${prefix}${p.key}" class="inp">${TFS().sizeOptions(fs[p.key]||24)}</select></div></div>`).join('');
}
function ticketFontSizeCardHtml(settings,selectId='ticketPrintFontSizeMain',prefix='ticketFs_'){
  const fs=TFS().normalizeFontSizes?TFS().normalizeFontSizes(settings||{}):{};
  const cur=fs.header||24;
  return `<h2>Tamaño del texto del ticket</h2><p class="small">Configure el tamaño de <b>cada parte</b> del ticket térmico (impresión Sunmi / Bluetooth). Los cambios se aplican al sincronizar o en vivo vía WebSocket.</p>
<label class="small">Tamaño global (base para nuevas partes)</label>
<select id="${selectId}" class="inp">${ticketPrintFontOpts(settings)}</select>
<p class="small">Use el tamaño global como referencia o aplíquelo a todas las partes con un clic.</p>
<button type="button" class="btn ghost" onclick="applyGlobalTicketFontToParts('${selectId}','${prefix}')">Aplicar global a todas las partes</button>
<hr style="border-color:#28415f;margin:14px 0">
<h3 style="margin:0 0 8px;font-size:15px">Tamaño por sección</h3>
${ticketFontPartRowsHtml(settings,prefix)}
<p class="small">Tamaños: 18 · 20 · 22 · 24 · 26 · 28 px</p>
<br><button class="btn" onclick="saveTicketFontSizes('${selectId}','${prefix}')">Guardar tamaños del ticket</button>`;
}
function applyGlobalTicketFontToParts(selectId,prefix){
  const el=document.getElementById(selectId||'ticketPrintFontSizeMain');
  const size=Number(el?.value||24);
  (TFS().PARTS||[]).forEach(p=>{const s=document.getElementById((prefix||'ticketFs_')+p.key); if(s) s.value=String(size)});
}
function readTicketFontSizesPayload(selectId,prefix){
  const global=Number(document.getElementById(selectId||'ticketPrintFontSizeMain')?.value||24);
  const collected=TFS().collectFromForm?TFS().collectFromForm(prefix||'ticketFs_'):{};
  return {ticketPrintFontSize:global,ticketFontSizes:collected};
}
async function saveTicketFontSizes(selectId,prefix){
  const body=readTicketFontSizesPayload(selectId,prefix);
  const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify(body)});
  if(!r.ok) return alert(r.message||'No se pudo guardar');
  alert('Tamaños del ticket guardados. Los POS/APK los reciben al sincronizar (o en vivo si están conectados).');
  refresh();
}
async function saveTicketFontSize(selectId){await saveTicketFontSizes(selectId,'ticketFs_')}
function superPaleUserHtml(userId,user,lotteries){const blocked=user.superPaleBlockedPairs||[]; const allowed=user.superPalePairs||[]; const blkList=blocked.length?blocked.map(p=>`<div class="small" style="color:#fca5a5">🚫 ${spPairLabel(lotteries,p)}</div>`).join(''):'<div class="small" style="color:#64748b">Sin bloqueos</div>'; const allowList=allowed.length?allowed.map(p=>`<div class="small" style="color:#86efac">✅ ${spPairLabel(lotteries,p)}</div>`).join(''):'<div class="small" style="color:#64748b">Sin lista blanca (usa reglas generales)</div>'; return `<div class="superPaleUserBox" style="margin-top:8px;padding-top:6px;border-top:1px dashed #28415f"><span class="small">Súper Palé: <b style="color:#ef4444">${blocked.length} bloqueados</b> · <b style="color:#22c55e">${allowed.length} permitidos</b></span>${blkList}${allowList}<button type="button" class="btn smallbtn" onclick="go('superpale')">Editar en SUPER PALE</button></div>`}
function lizRoleNeutralText(value){
  let text=String(value??'');
  if(isSuperAdmin())return text;
  const replacements=[
    [/\bAdministrador Master\b/gi,'Administración'],
    [/\bAdministrador principal\b/gi,'Administración'],
    [/\bEl Master\b/g,'La administración'],
    [/\bel Master\b/g,'la administración'],
    [/\bdel Master\b/gi,'de administración'],
    [/\bpor el Master\b/gi,'por administración'],
    [/\bal Master\b/gi,'a administración'],
    [/\bRevisión Master\b/gi,'Revisión pendiente'],
    [/\bREVISIÓN MASTER\b/g,'REVISIÓN PENDIENTE']
  ];
  for(const [pattern,replacement] of replacements)text=text.replace(pattern,replacement);
  const codeMap={
    MASTER_REQUIRED:'ROLE_RESTRICTED',
    MASTER_SERVICE_BLOCKED:'SERVICE_NOT_AVAILABLE',
    MASTER_ASSIGNED_USER_LIMIT:'WORKSPACE_USER_LIMIT',
    MASTER_SECURITY_SESSION_REVOKED:'SESSION_REVOKED'
  };
  return codeMap[text]||text;
}
function lizRoleNeutralPayload(value){
  if(isSuperAdmin()||value===null||value===undefined)return value;
  if(Array.isArray(value))return value.map(lizRoleNeutralPayload);
  if(typeof value==='string')return lizRoleNeutralText(value);
  if(typeof value!=='object')return value;
  const out={};
  for(const [key,item] of Object.entries(value)){
    if(
      key==='createdByUserId'||
      key==='created_by_id'||
      key==='mappingApprovedBy'||
      key==='masterConfirmedBy'||
      /^master(?:User|Device|Admin|Force|Confirmed)/i.test(key)
    )continue;
    out[key]=lizRoleNeutralPayload(item);
  }
  return out;
}
async function api(path,opt={}){
  const headers={'Content-Type':'application/json',...(opt.headers||{})}; if(token) headers.Authorization='Bearer '+token;
  const reqOpt={...opt,cache:'no-store',headers};
  const timeoutMs=Math.max(0,Number(reqOpt.timeoutMs||0));
  delete reqOpt.__vf163Internal;
  delete reqOpt.timeoutMs;
  let timeoutId=null;
  let controller=null;
  if(timeoutMs>0&&!reqOpt.signal&&typeof AbortController!=='undefined'){
    controller=new AbortController();
    reqOpt.signal=controller.signal;
    timeoutId=setTimeout(()=>controller.abort(),timeoutMs);
  }
  try{
    const r=await fetch(path,reqOpt); let j={}; try{j=await r.json()}catch{}
    if(r.status===401){sessionStorage.removeItem(ADMIN_TOKEN_KEY);localStorage.removeItem(ADMIN_TOKEN_KEY); token=''; state.user=null; state.role=null; state.data=null;}
    if(!r.ok&&j.ok!==false) j={ok:false,message:j.message||('Error servidor ('+r.status+')'),...j};
    if(state.user&&!isSuperAdmin())j=lizRoleNeutralPayload(j);
    const cleanPath=String(path||'').split('?')[0];
    if(cleanPath==='/api/bootstrap'&&j?.ok!==false){
      if(vf163IsStalePayload(j)&&state.data){console.warn('[V163 BOOTSTRAP VIEJO IGNORADO]',vf163DataRevisionOf(j),vf163HighestDataRevision);return {...state.data,ok:true,dataRevision:vf163HighestDataRevision,settingsRevision:vf163HighestSettingsRevision,__vf163StaleIgnored:true}}
      vf163RememberRevisions(j);
    }
    if(j?.ok!==false){
      vf163RememberRevisions(j);
      if(cleanPath==='/api/settings'&&String(opt.method||'GET').toUpperCase()==='PATCH'&&j.data&&typeof j.data==='object'){
        state.data ||= {}; state.data.settings={...j.data};
      }
      if(cleanPath==='/api/settings/screen-permissions'&&String(opt.method||'GET').toUpperCase()==='PATCH'&&j.data){
        state.data ||= {}; state.data.settings ||= {}; state.data.settings.screenPermissions={...j.data};
      }
      if(vf163IsConfigMutation(path,opt)&&!opt.__vf163Internal) vf163ScheduleAuthoritativeReload();
    }
    return j;
  }catch(e){
    const timedOut=e?.name==='AbortError';
    return {ok:false,code:timedOut?'REQUEST_TIMEOUT':'NETWORK_ERROR',message:timedOut?'La conexión está lenta. Se mantienen visibles los últimos datos guardados.':(e.message||'Sin conexión al servidor')};
  }finally{
    if(timeoutId)clearTimeout(timeoutId);
  }
}
function el(html){document.getElementById('app').innerHTML=html}
/* VF194_R45_ADMIN_TIME_HELPERS_START */
function formatAdminClock12(value,withSeconds=false){
  const raw=String(value==null?'':value).trim();
  if(!raw)return '—';

  const normalized=raw
    .replace(/\./g,'')
    .replace(/\s+/g,' ')
    .toUpperCase();

  const match=normalized.match(
    /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/
  );

  if(!match)return raw;

  let hour=Number(match[1]);
  const minute=Number(match[2]);
  const second=Number(match[3]||0);
  const suppliedPeriod=match[4]||'';

  if(
    !Number.isFinite(hour)||
    !Number.isFinite(minute)||
    !Number.isFinite(second)||
    minute<0||minute>59||
    second<0||second>59
  ){
    return raw;
  }

  if(suppliedPeriod){
    if(hour<1||hour>12)return raw;
    hour=hour%12+(suppliedPeriod==='PM'?12:0);
  }else if(hour<0||hour>23){
    return raw;
  }

  const period=hour>=12?'PM':'AM';
  const displayHour=hour%12||12;

  return String(displayHour).padStart(2,'0')+
    ':'+String(minute).padStart(2,'0')+
    (withSeconds
      ?':'+String(second).padStart(2,'0')
      :'')+
    ' '+period;
}

function parseAdminClock24(value){
  const raw=String(value==null?'':value)
    .trim()
    .replace(/\./g,'')
    .replace(/\s+/g,' ')
    .toUpperCase();

  const match=raw.match(
    /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/
  );

  if(!match)return '';

  let hour=Number(match[1]);
  const minute=Number(match[2]);
  const period=match[3]||'';

  if(
    !Number.isFinite(hour)||
    !Number.isFinite(minute)||
    minute<0||minute>59
  ){
    return '';
  }

  if(period){
    if(hour<1||hour>12)return '';
    hour=hour%12+(period==='PM'?12:0);
  }else if(hour<0||hour>23){
    return '';
  }

  return String(hour).padStart(2,'0')+
    ':'+String(minute).padStart(2,'0');
}

function formatAdminDateTime12(value,includeSeconds=true){
  if(!value)return '—';

  try{
    const date=new Date(value);

    if(isNaN(date.getTime())){
      return String(value);
    }

    const z=n=>String(n).padStart(2,'0');
    const hour=date.getHours();
    const period=hour>=12?'PM':'AM';
    const displayHour=hour%12||12;

    return z(date.getDate())+
      '/'+z(date.getMonth()+1)+
      '/'+date.getFullYear()+
      ' '+z(displayHour)+
      ':'+z(date.getMinutes())+
      (includeSeconds
        ?':'+z(date.getSeconds())
        :'')+
      ' '+period;
  }catch(error){
    return String(value);
  }
}

function fmtDt(v){
  return formatAdminDateTime12(v,true);
}
/* VF194_R45_ADMIN_TIME_HELPERS_END */
function tSold(t){return String(t.status||'')==='ANULADO'?0:Number(t.total||0)}
function tPrize(t){return String(t.status||'')==='ANULADO'?0:Number(t.prize||0)}
function tPaid(t){return String(t.status||'')==='ANULADO'?0:Number(t.paidAmount||0)}
function uniqueResultsDisplay(results,limit=60){
  const seenId=new Set();
  const seenName=new Set();
  const rows=[];
  const normName=(r)=>String(r.lottery||'').trim().toLowerCase();
  const drawId=(r)=>String(r.drawTime||'').slice(0,5)||String(r.drawSlug||'').trim().toLowerCase()||String(r.drawName||'').trim().toLowerCase();
  const softKey=(r)=>[r.lotteryId,r.date,drawId(r),r.first,r.second,r.third].join('|');
  const nameKey=(r)=>[normName(r),r.date,drawId(r),r.first,r.second,r.third].join('|');
  const score=(r)=>(r.drawTime?4:0)+(r.drawName?2:0)+(r.drawSlug?1:0);
  const sorted=[...(results||[])].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(a.drawTime||'').localeCompare(String(b.drawTime||''))||score(b)-score(a));
  for(const r of sorted){
    const manual=String(r.source||'').toLowerCase()==='manual';
    if(manual){ rows.push(r); if(rows.length>=limit) break; continue; }
    const sk=softKey(r), nk=nameKey(r);
    if(seenId.has(sk)||seenName.has(nk)) continue;
    seenId.add(sk); seenName.add(nk);
    rows.push(r);
    if(rows.length>=limit) break;
  }
  return rows;
}

function resultSourceLabel(result){
  const names=[];
  const add=value=>{
    if(Array.isArray(value)){value.forEach(add);return;}
    const clean=String(value??'').trim();
    if(clean&&clean.toLowerCase()!=='manual'&&!names.includes(clean)) names.push(clean);
  };
  add(result?.sourceName);add(result?.sourceNames||[]);add(result?.source);
  return names.length?names.join(' + '):'Automático';
}
function resultSourceBadge(result){
  if(String(result?.source||'').toLowerCase()==='manual') return '<span class="vf155-state warn">✍️ MANUAL</span>';
  const label=vf152Esc(resultSourceLabel(result));
  if(result?.requiresMasterReview||result?.sourceOrphaned) return `<span class="vf155-state off">⚠️ REVISIÓN PENDIENTE</span><br><span class="small">${label}</span>`;
  const count=Array.isArray(result?.sourceIds)?result.sourceIds.length:1;
  return `<span class="vf155-state ok">🔄 ${label}</span>${count>1?`<br><span class="small">${count} fuentes confirman</span>`:''}`;
}

function adminToday(){return new Date().toISOString().slice(0,10)}
function filterResultsByDates(results, dates){
  if(!dates||!dates.length) return results||[];
  return (results||[]).filter(r=>dates.includes(String(r.date||'')));
}
function resultsViewList(results, limit){
  const dates=state.resultFilterDates;
  return uniqueResultsDisplay(filterResultsByDates(results, dates), limit);
}
function resultFilterBarHtml(){
  const today=adminToday();
  const dates=state.resultFilterDates!==undefined?state.resultFilterDates:[today];
  return `<div class="card row" style="align-items:flex-end;gap:8px;flex-wrap:wrap">
    <div><div class="small">Buscar resultados por fecha</div>
    <input id="resFilterDate" class="inp multi-date" type="date" data-multi-date value="${dates.join(',')}" placeholder="Desde — Hasta" onchange="state.resultFilterDates=MultiDatePicker.getDates(this);render()"></div>
    <button class="btn ghost" onclick="state.resultFilterDates=['${today}'];render()">Hoy</button>
    <button class="btn ghost" onclick="const d=new Date();d.setDate(d.getDate()-1);state.resultFilterDates=[d.toISOString().slice(0,10)];render()">Ayer</button>
    <button class="btn ghost" onclick="state.resultFilterDates=[];render()">Todas las fechas</button>
    <span class="small">${dates.length?dates.length===1?'Mostrando: '+dates[0]:'Rango: '+dates.length+' días':'Sin filtro de fecha'}</span>
  </div>`;
}
/* LIZLOTTERY_R49_DEVICE_REINSTALL_UI */
function deviceHw(d){return d.androidId||d.imei||'—'}
function isDeviceActivatedRow(x){return !!(x.activatedAt&&x.linked!==false)}
function isDeviceLiveRow(x){return !!(x.wsOnline||x.seenOnline||x.isLive)}
function isDevicePendingAuth(x){return x.authorized===false&&!x.blocked&&!!x.pendingLive}
function vf151Array(value){
  if(Array.isArray(value)) return value;
  if(Array.isArray(value?.data)) return value.data;
  if(Array.isArray(value?.items)) return value.items;
  if(Array.isArray(value?.users)) return value.users;
  if(Array.isArray(value?.devices)) return value.devices;
  return [];
}
function isDeviceOrphanAssignment(x,users){
  if(!x?.userId) return false;
  const list=vf151Array(users!==undefined?users:state.data?.users);
  return !list.some(u=>Number(u?.id)===Number(x.userId));
}
function isDevicePendingAuthStored(x,users){
  if(x.blocked) return false;
  if(x.authorized!==true) return true;
  if(isDeviceOrphanAssignment(x,users)) return true;
  return false;
}
function isDevicePendingLoginStored(x,users){
  if(x.blocked) return false;
  if(x.authorized!==true) return false;
  if(x.activatedAt) return false;
  if(isDeviceOrphanAssignment(x,users)) return false;
  return true;
}
function isDeviceRecentlySeenClient(d,maxMs){const ms=maxMs||(state.pendingLiveMs||600000); const t=d.lastSeenAt||d.createdAt; if(!t)return false; return Date.now()-new Date(t).getTime()<=ms}
function equiposPendingDevices(d){
  const liveMap=new Map((state.liveDevices||[]).map(x=>[Number(x.id),x]));
  const byId=new Map();
  (d.devices||[]).filter(x=>isDevicePendingAuthStored(x,d.users)).forEach(x=>byId.set(Number(x.id),x));
  (state.liveDevices||[]).filter(x=>isDevicePendingAuthStored(x,d.users)).forEach(x=>{if(!byId.has(Number(x.id)))byId.set(Number(x.id),x)});
  return [...byId.values()].map(x=>{
    const live=liveMap.get(Number(x.id));
    if(live) return live;
    const recent=isDeviceRecentlySeenClient(x);
    const justCreated=x.createdAt&&Date.now()-new Date(x.createdAt).getTime()<900000;
    const online=recent||justCreated;
    return {...x,wsOnline:false,seenOnline:online,pendingLive:online,isLive:online};
  }).sort((a,b)=>{
    const liveDiff=Number(!!(b.wsOnline||b.seenOnline||b.pendingLive))-Number(!!(a.wsOnline||a.seenOnline||a.pendingLive));
    if(liveDiff) return liveDiff;
    return new Date(b.lastSeenAt||b.createdAt||0)-new Date(a.lastSeenAt||a.createdAt||0);
  });
}
function equiposPendingLoginDevices(d){
  const liveMap=new Map((state.liveDevices||[]).map(x=>[Number(x.id),x]));
  return (d.devices||[]).filter(x=>isDevicePendingLoginStored(x,d.users)).map(x=>{
    const live=liveMap.get(Number(x.id));
    if(live) return live;
    const recent=isDeviceRecentlySeenClient(x);
    return {...x,wsOnline:false,seenOnline:recent,pendingLive:recent,isLive:recent};
  }).sort((a,b)=>Number(!!(b.seenOnline||b.pendingLive))-Number(!!(a.seenOnline||a.pendingLive)));
}
function equiposRecentContacts(d,maxMs=900000){
  return (d.devices||[]).filter(x=>!x.blocked&&isDeviceRecentlySeenClient(x,maxMs)).sort((a,b)=>new Date(b.lastSeenAt||0)-new Date(a.lastSeenAt||0));
}
function deviceEquiposStatusLabel(x,d){
  if(x.deviceProofRebindRequired) return '<span style="color:#fb923c">Reinstalación detectada — reparar acceso APK</span>';
  if(isDeviceOrphanAssignment(x,d?.users)) return '<span style="color:#fca5a5">Vendedor inválido — reactive</span>';
  if(x.authorized!==true) return '<span style="color:#fca5a5">Espera activación admin</span>';
  if(!x.activatedAt) return '<span style="color:#facc15">Activado — falta login en APK</span>';
  return '<span style="color:#22c55e">Operativo</span>';
}
function reinstallDevicesCardHtml(d){
  const list=(d.devices||[]).filter(x=>x.deviceProofRebindRequired===true);
  if(!list.length)return '';
  return `<div class="card" style="border-color:#f97316;background:#2b1609"><h2 style="color:#fdba74">♻ ${list.length} equipo(s) reinstalado(s) — mismo código conservado</h2><p class="small">El hardware ya existía y no se creó otro código. Para vincular la nueva instalación, pulse <b>Reparar acceso APK</b> en el mismo equipo.</p>${list.map(x=>{const ec=deviceEnrollmentCode(x);const codeEsc=String(x.code||'').replace(/'/g,"\\'");const repairBtn=canRepairRegisteredDevices()?`<button class="btn smallbtn ghost" onclick="repairApkAccess(${x.id},'${codeEsc}')">Reparar acceso APK</button>`:'';return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;padding:10px;background:#1f1108;border-radius:8px;border:1px solid #9a3412"><div style="flex:1;min-width:210px"><b style="font-family:monospace;color:#38bdf8;font-size:19px">${ec||'—'}</b><br><span class="small">${x.model||x.name||'Equipo'} · ${x.code} · el código no cambió</span></div>${repairBtn}<button class="btn smallbtn danger" onclick="deviceDelete(${x.id},'${codeEsc}')">Eliminar</button></div>`}).join('')}</div>`;
}
function pendingLoginDevicesCardHtml(d){
  const list=equiposPendingLoginDevices(d);
  if(!list.length) return '';
  const vendors=equiposAssignableVendors(d);
  return `<div class="card" style="border-color:#facc15;background:#2a2410"><h2 style="color:#fde68a">⏳ ${list.length} equipo(s) ya activados — falta login en el Sunmi</h2><p class="small">Estos equipos ya tienen vendedor asignado. En la APK debe aparecer pantalla de <b>usuario y contraseña</b>, no de activación. Si sigue pidiendo ID VF, pulse <b>Resetear</b> y vuelva a activar.</p>${list.map(x=>{const ec=deviceEnrollmentCode(x); const vendor=vf151Array(d.users).find(u=>Number(u.id)===Number(x.userId)); const online=x.wsOnline||x.seenOnline?'<b style="color:#22c55e">● en línea</b>':'<span style="color:#64748b">○ offline</span>'; const selId='pendLoginUser_'+x.id; return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;padding:10px;background:#1a1608;border-radius:8px;border:1px solid #854d0e"><div style="flex:1;min-width:200px"><b style="font-family:monospace;color:#fde68a">${ec||x.code}</b> · ${x.model||x.name||'Equipo'}<br><span class="small">Vendedor: <b>${vendor?.username||'—'}</b> · ${x.code} · ${online}</span></div><select id="${selId}" class="inp" style="max-width:180px"><option value="">Cambiar vendedor…</option>${vendors.map(u=>`<option value="${u.id}"${Number(x.userId)===Number(u.id)?' selected':''}>${u.username}</option>`).join('')}</select><button class="btn smallbtn" onclick="deviceActivateWithUser(${x.id},0,this)">Reasignar</button><button class="btn ghost" onclick="deviceResetActivation(${x.id})">🔄 Resetear</button><button class="btn smallbtn danger" onclick="deviceDelete(${x.id},'${String(x.code||'').replace(/'/g,"\\'")}')">Eliminar</button></div>`}).join('')}</div>`;
}
function equiposDiagnosticHtml(d){
  const pending=equiposPendingDevices(d);
  const pendingLogin=equiposPendingLoginDevices(d);
  const recent=equiposRecentContacts(d);
    const noContact=!pending.length&&!pendingLogin.length&&!recent.length;
  return `<div class="card" style="border-color:#64748b;background:#0f172a"><h2>🔍 ¿Por qué no aparece mi Sunmi?</h2>
  <ol class="small" style="line-height:1.9;margin:8px 0;padding-left:18px">
    <li>En la APK debe verse un ID <b style="font-family:monospace;color:#38bdf8">VF-XXXXXXXX</b>. Si dice <b>Conectando…</b> o error rojo, el Sunmi <b>no llega al PC</b>.</li>
    <li>La APK usa el servidor configurado internamente. La URL y la opción de cambiar servidor permanecen ocultas.</li>
    <li>Solo aparecen aquí los equipos que <b>contactaron este servidor</b>. Instalar la APK sin abrirla no basta.</li>
  </ol>
  <p class="small">Pendientes de activar: <b>${pending.length}</b> · Falta login en APK: <b>${pendingLogin.length}</b> · Contactos últimos 15 min: <b>${recent.length}</b></p>
  ${noContact?'<p class="small" style="color:#fca5a5;margin-top:8px"><b>0 contactos recientes.</b> El dispositivo no está hablando con este PC. Revise IP, Wi‑Fi y que <code>node backend/server.js</code> esté corriendo.</p>':''}
  ${recent.length?`<table class="table" style="margin-top:10px"><tr><th>ID VF</th><th>Código</th><th>Modelo / IP</th><th>Último contacto</th><th>Estado</th></tr>${recent.map(x=>`<tr><td style="font-family:monospace;color:#38bdf8">${deviceEnrollmentCode(x)||'—'}</td><td>${x.code}</td><td>${x.model||'—'}<br><span class="small">${x.ip||'—'}</span></td><td>${fmtDt(x.lastSeenAt)}</td><td>${deviceEquiposStatusLabel(x,d)}</td></tr>`).join('')}</table>`:''}
  </div>`;
}
function isDevicePendingApk(x){return x.authorized!==false&&!isDeviceActivatedRow(x)&&!x.blocked}
function devicesUiList(d){return vf151Array(d?.devices).map(x=>({...x}))}
function countPendingAuthLive(list){return list.filter(isDevicePendingAuth).length}
function filterDevicesList(list,mode){if(mode==='pending_auth')return list.filter(isDevicePendingAuth); if(mode==='pending_login')return list.filter(isDevicePendingApk); if(mode==='active')return list.filter(isDeviceActivatedRow); if(mode==='live')return list.filter(isDeviceLiveRow); return list}
function deviceEnrollmentCode(d){return String(d?.enrollmentCode||'').toUpperCase()}
function isEquiposFormFocused(){
  if(state.tab!=='equipos') return false;
  const ae=document.activeElement;
  if(!ae||typeof ae.closest!=='function') return false;
  if(!ae.closest('#app')) return false;
  const tag=String(ae.tagName||'').toLowerCase();
  return tag==='input'||tag==='select'||tag==='textarea';
}
function captureEquiposUiState(){
  if(state.tab!=='equipos') return;
  const pend={};
  document.querySelectorAll('[id^="pendUser_"]').forEach(el=>{pend[el.id]=el.value});
  state.equiposUi={pendUser:pend};
}
function restoreEquiposUiState(){
  if(state.tab!=='equipos') return;
  const pend=state.equiposUi?.pendUser||{};
  Object.entries(pend).forEach(([id,v])=>{const el=document.getElementById(id); if(el&&v!=null) el.value=v});
}
function queueEquiposRender(){
  if(isEquiposFormFocused()){state.equiposRenderQueued=true; updateEquiposPendingBanner(); return}
  state.equiposRenderQueued=false;
  render();
}
function updateEquiposPendingBanner(){
  const el=document.getElementById('equiposPendingBanner');
  if(!el) return;
  el.style.display=state.equiposRenderQueued?'block':'none';
}
function bindEquiposFocusGuard(){
  const root=document.getElementById('app');
  if(!root||root.dataset.equiposFocusGuard) return;
  root.dataset.equiposFocusGuard='1';
  root.addEventListener('focusout',()=>{
    if(!state.equiposRenderQueued||state.tab!=='equipos') return;
    setTimeout(()=>{if(!isEquiposFormFocused()) queueEquiposRender()},180);
  },true);
}
function pendingEquiposLinkHtml(d){const n=countPendingAuthLive(devicesUiList(d)); if(!n)return ''; return `<div class="card" style="border-color:#ef4444;background:#2a1215;padding:12px 14px"><span class="small" style="color:#fca5a5"><b>${n} equipo(s)</b> en línea esperando activación.</span> <button class="btn smallbtn" onclick="go('equipos')">Ir a ★ Activar equipos</button></div>`}
function vf243CreatorName(user,d=state.data||{}){const id=Number(user?.created_by_id??user?.createdByUserId??0),c=(d.users||[]).find(x=>Number(x.id)===id);return c?(c.name||c.username):'Administración'}
async function vf243RejectActivation(id){const reason=String(prompt('Motivo del rechazo:','Solicitud rechazada por el administrador')||'').trim();if(!reason)return;const r=await api('/api/device-activation-requests/'+id+'/reject',{method:'POST',body:JSON.stringify({reason})});if(!r.ok)return alert(r.message||'No se pudo rechazar');await refreshEquiposTab()}
function pendingDevicesCardHtml(d){const allPending=equiposPendingDevices(d);const list=Number(state.user?.roleId)===3?allPending.filter(x=>{const owner=Number(x.activationOwnerUserId||x.managedByUserId||0);if(owner===Number(state.user.id))return true;const u=(d.users||[]).find(v=>Number(v.id)===Number(x.requestedUserId));return !!u&&Number(u.created_by_id??u.createdByUserId??u.managedByUserId??0)===Number(state.user.id)}):allPending.filter(x=>!Number(x.activationOwnerUserId||x.managedByUserId||0)); const liveN=list.filter(x=>x.wsOnline||x.seenOnline||x.pendingLive).length; const total=(d.devices||[]).length; const vendors=equiposAssignableVendors(d); const savedSel=state.equiposUi?.pendUser||{}; if(!list.length)return `<div class="card" style="border-color:#334155;background:#0f172a"><p class="small" style="margin:0;color:#94a3b8">No hay equipos esperando activación (${total} registrados en total). Instale y abra la APK en el Sunmi; el servidor ya está configurado internamente. Espere el ID <b>VF-…</b>. Pulse <b>Actualizar</b> cada pocos segundos.</p></div>`; return `<div class="card" style="border-color:#ef4444;background:#2a1215"><h2 style="color:#fca5a5">⚠ ${list.length} equipo(s) pendientes de activar${liveN?` · ${liveN} en línea`:''}</h2><p class="small">El <b>ID VF-…</b> grande debe ser <b>idéntico</b> al de la APK. Elija vendedor y pulse Activar.</p>${!vendors.length?'<p class="small" style="color:#fca5a5"><b>Sin vendedores.</b> Cree uno en <button type="button" class="btn smallbtn" onclick="go(\'usuarios\')">USUARIOS</button> antes de activar.</p>':''}${list.length>1?'<p class="small" style="color:#fca5a5">Varios equipos: active el que tenga <b>● en línea</b> y el mismo VF que el Sunmi.</p>':''}${list.map(x=>{const ec=deviceEnrollmentCode(x); const online=x.wsOnline?'<b style="color:#22c55e">● en línea</b>':(x.seenOnline?'<span style="color:#facc15">● reciente</span>':'<span style="color:#64748b">○ sin conexión reciente</span>'); const selId='pendUser_'+x.id; const selVal=String(savedSel[selId]||x.requestedUserId||''); const hwTail=String(deviceHw(x)).slice(-6); return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;padding:10px;background:#1a0d0f;border-radius:8px;border:1px solid #7f1d1d"><div style="flex:1;min-width:200px"><div style="font-family:monospace;font-size:22px;color:#38bdf8;font-weight:bold">${ec||'—'}</div><span class="small">${x.model||x.name||'Equipo APK'} · ref. ${x.code} · HW …${hwTail} · ${online}</span><br><span class="small">Usuario solicitante: <b>${vf152Esc((d.users||[]).find(u=>Number(u.id)===Number(x.requestedUserId))?.username||'Sin asociar')}</b></span></div><select id="${selId}" class="inp" style="max-width:180px"${vendors.length?'':' disabled'}><option value="">Usuario vendedor…</option>${vendors.map(u=>`<option value="${u.id}"${selVal===String(u.id)?' selected':''}>${u.username}</option>`).join('')}</select><button class="btn" onclick="deviceActivateWithUser(${x.id},0,this)" ${vendors.length?'':'disabled title="Cree un vendedor primero"'}>✅ Aprobar y activar</button> <button class="btn ghost danger" onclick="vf243RejectActivation(${x.id})">Rechazar</button> <button class="btn smallbtn" onclick="copyText('${String(ec||'').replace(/'/g,"\\'")}')">Copiar VF</button> <button class="btn smallbtn danger" onclick="deviceDelete(${x.id},'${String(x.code).replace(/'/g,"\\'")}')">Eliminar</button></div>`}).join('')}</div>`}
function devicesRows(d){
  const all=devicesUiList(d); const list=filterDevicesList(all,state.deviceFilter||'all'); const vendors=equiposAssignableVendors(d);
  return list.map(x=>{
    const br=(d.branches.find(b=>Number(b.id)===Number(x.branchId))||{}).name||('Banca '+x.branchId);
    const online=x.wsOnline?'<b style="color:#22c55e">● WS live</b>':(x.seenOnline?'<span style="color:#facc15">● reciente</span>':'<span style="color:#64748b">○ offline</span>');
    const enrollId=deviceEnrollmentCode(x); const idBadge=enrollId?`<br><span class="small" style="background:#0f2c1b;color:#a7f3d0;padding:2px 5px;border-radius:4px;font-family:monospace">ID: ${enrollId}</span> <button class="btn smallbtn" onclick="copyText('${String(enrollId).replace(/'/g,"\\'")}')">Copiar</button>`:'';
    const actState=x.deviceProofRebindRequired?'<span style="color:#fb923c">Reinstalación · reparar acceso APK</span>':(x.activatedAt&&x.linked!==false?'<span style="color:#22c55e">Operativo</span>':(x.authorized===true&&x.userId?'<span style="color:#fbbf24">Asignado · falta login</span>':(x.authorized===false?'<span style="color:#ef4444">Sin autorizar</span>':'<span style="color:#fbbf24">Sin vendedor</span>')));
    const codeEsc=String(x.code||'').replace(/'/g,"\\'"); const sel='deviceVendor_'+x.id;
    const vendor=vf151Array(d.users).find(u=>Number(u.id)===Number(x.userId));
    const activeSessions=Number(x.activeSessionCount||0); const totalSessions=Number(x.sessionCount||0);
    const sessionState=activeSessions?`<b style="color:#22c55e">${activeSessions} activa(s)</b>`:`<span style="color:#64748b">0 activas</span>`;
    const compat=x.deviceProofCompatibilityMode?`<br><span class="small" style="color:#facc15">Compatibilidad APK activa</span>`:'';
    const rebind=x.deviceProofRebindRequired?'<br><span class="small" style="color:#fb923c"><b>Nueva instalación pendiente de reparar</b></span>':'';
    const sessionMeta=`${sessionState}<br><span class="small">Histórico: ${totalSessions}${x.lastSessionClientType?' · '+x.lastSessionClientType:''}</span>${compat}${rebind}`;
    const vendorCtl=`<select id="${sel}" class="inp" style="min-width:150px;max-width:210px"><option value="">Vendedor…</option>${vendors.map(u=>`<option value="${u.id}" ${Number(u.id)===Number(x.userId)?'selected':''}>${u.username}</option>`).join('')}</select><button class="btn smallbtn" onclick="assignDeviceVendor(${x.id},this)">${x.userId?'Reasignar':'Asignar'}</button>`;
    const repairBtn=canRepairRegisteredDevices()?`<button class="btn smallbtn ghost" onclick="repairApkAccess(${x.id},'${codeEsc}')">Reparar acceso APK</button>`:'';
    return `<tr><td><b>${x.code}</b><br><span class="small">${br}</span>${idBadge}<br><span class="small">${actState}</span></td><td>${x.name||''}<br><span class="small">${x.type||''}</span></td><td>${x.model||'—'}<br><span class="small">Android ${x.androidVersion||'—'}</span></td><td><span class="small">${deviceHw(x)}</span></td><td>${x.ip||'—'}</td><td>${x.apkVersion||'—'}</td><td>${fmtDt(x.lastSeenAt)}</td><td>${online}</td><td>${x.authorized===true?'Sí':'No'}</td><td>${x.blocked?'Sí':'No'}</td><td>${x.linked!==false?'Sí':'No'}</td><td>${sessionMeta}</td><td><div class="small" style="margin-bottom:6px">Vendedor: <b>${vendor?.username||'—'}</b></div>${vendorCtl}<div style="margin-top:6px"><button class="btn smallbtn" onclick="deviceSet(${x.id},{authorized:true,blocked:false,linked:true},this)">Autorizar</button><button class="btn smallbtn" onclick="deviceSet(${x.id},{authorized:false},this)">Quitar auth</button><button class="btn smallbtn" onclick="deviceSet(${x.id},{blocked:true},this)">Bloquear</button><button class="btn smallbtn" onclick="deviceSet(${x.id},{blocked:false},this)">Desbloq.</button><button class="btn smallbtn" onclick="deviceUnlink(${x.id})">Desvincular</button><button class="btn smallbtn" onclick="deviceReplace(${x.id})">Cambiar</button><button class="btn smallbtn" onclick="revokeDeviceSessions(${x.id},'${codeEsc}')">Cerrar sesiones</button>${repairBtn}<button class="btn smallbtn danger" onclick="deviceDelete(${x.id},'${codeEsc}')">Eliminar</button></div></td></tr>`;
  }).join('')||'<tr><td colspan="13">Sin dispositivos en este filtro</td></tr>'
}
function auditRows(a){return (a||[]).slice(0,100).map(x=>`<tr><td>${fmtDt(x.createdAt)}</td><td>${x.username||x.user||''}</td><td>${x.deviceCode||'—'}</td><td>${x.action}</td><td>${x.detail||''}</td></tr>`).join('')||'<tr><td colspan="5">Sin registros</td></tr>'}
async function boot(){
  try{
    state.data=await api('/api/bootstrap?_='+Date.now());
    if(!state.data||!state.data.user){
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);localStorage.removeItem(ADMIN_TOKEN_KEY);token='';
      state.user=null;state.data=null;
      render();
      return;
    }
    state.user=state.data.user; state.role=state.data.role;
    if(VF_SADMIN_MODE&&!((Number(state.user?.roleId)===3)||String(state.role?.code||'').toLowerCase()==='subadmin')){
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);localStorage.removeItem(ADMIN_TOKEN_KEY);token='';
      state.user=null;state.role=null;state.data=null;render();
      alert('Sadmin es exclusivo para usuarios Subadministradores.');
      return;
    }
    if(Array.isArray(state.data.adminServices)) state.adminServiceDefs=state.data.adminServices;
    const g=await api('/api/permissions/granular'); if(g.ok&&g.data) state.granularDefs=g.data;
    setAdminTab(state.tab);
    if(state.tab==='dashboard'){const h=await api('/api/health?_='+Date.now());if(h?.ok&&h.serverTime)state.vf153ServerTime=h.serverTime;}
    if(LIVE_DEVICE_TABS.includes(state.tab)) await refreshLiveDevices();
    connectAdminWs(); startDeviceLivePoll(); render();
  }catch(e){
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);localStorage.removeItem(ADMIN_TOKEN_KEY);token='';state.user=null;state.data=null;
    render();
    alert('No se pudo cargar el panel. Verifique que el servidor esté corriendo (node backend/server.js).\n\n'+((e&&e.message)||'Error de conexión'));
  }
}
function clearAdminSession(){
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_TAB_KEY);
  vf215ClearSadminSavedAccess();
  token='';
  state.user=null; state.role=null; state.data=null; state.tab='dashboard';
  if(location.hash) history.replaceState(null,'',location.pathname+location.search);
  render();
}
async function login(){
  const uEl=document.getElementById('u'),pEl=document.getElementById('p');
  const username=String(uEl?.value||'').trim(),password=String(pEl?.value||'');
  const remember=VF_SADMIN_MODE&&!!document.getElementById('vf215SadminRemember')?.checked;
  if(!username||!password) return alert('Escriba el usuario y la contraseña');
  // Login del panel: siempre se identifica como WEB para no caer en validaciones de APK/dispositivo.
  const previousToken=token;
  token='';
  const r=await api('/api/auth/login',{method:'POST',body:JSON.stringify({username,password,clientType:'web',origin:VF_SADMIN_MODE?'sadmin-web':'web',apkVersion:VF_SADMIN_MODE?'WEB-SADMIN-1.0.215':'WEB-ADMIN-1.0.215'})});
  if(!r.ok){ token=previousToken; return alert(r.message||'No se pudo iniciar sesión'); }
  if(VF_SADMIN_MODE&&!((Number(r.user?.roleId)===3)||String(r.role?.code||'').toLowerCase()==='subadmin')){
    token=previousToken;
    return alert('Acceso exclusivo para Subadministradores. Use el panel principal para otros roles.');
  }
  token=r.token;
  sessionStorage.setItem(ADMIN_TOKEN_KEY,token);
  if(VF_SADMIN_MODE)vf215PersistSadminAccess(token,username,remember);
  state.user=r.user; state.role=r.role;
  await boot();
}
async function logout(){
  await api('/api/auth/logout',{method:'POST'});
  const defs=state.granularDefs;
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_TAB_KEY);
  token='';
  state={user:null,role:null,tab:'dashboard',data:null,adminServiceDefs:[],granularDefs:defs||[]};
  if(location.hash) history.replaceState(null,'',location.pathname+location.search);
  render();
}

let vf152MonitorOpenSeq=0;
function vf152Esc(v){return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function vf152MonitorStatusMeta(status){
  const raw=String(status||'PENDIENTE').trim().toUpperCase();
  if(raw==='PENDIENTE') return {key:'pendiente',label:'Pendiente',icon:'🔵',color:'#60a5fa',bg:'rgba(37,99,235,.14)',border:'#3b82f6'};
  if(raw==='VENDIDO') return {key:'vendido',label:'Vendido',icon:'🔷',color:'#38bdf8',bg:'rgba(14,165,233,.14)',border:'#0ea5e9'};
  if(raw==='GANADOR'||raw==='SACADO') return {key:'ganador',label:'Ganador / Sacado',icon:'🟠',color:'#fb923c',bg:'rgba(249,115,22,.15)',border:'#f97316'};
  if(raw==='PAGADO') return {key:'pagado',label:'Pagado',icon:'🟢',color:'#4ade80',bg:'rgba(34,197,94,.14)',border:'#22c55e'};
  if(raw==='ANULADO'||raw==='CANCELADO') return {key:'anulado',label:'Anulado',icon:'🔴',color:'#f87171',bg:'rgba(239,68,68,.14)',border:'#ef4444'};
  if(raw==='PERDEDOR') return {key:'perdedor',label:'Perdedor',icon:'⚫',color:'#cbd5e1',bg:'rgba(15,23,42,.65)',border:'#475569'};
  if(raw==='FRAUDE'||raw==='SOSPECHOSO') return {key:'fraude',label:'Fraude',icon:'🟣',color:'#c084fc',bg:'rgba(147,51,234,.15)',border:'#a855f7'};
  return {key:'otro',label:raw||'Sin estado',icon:'⚪',color:'#cbd5e1',bg:'rgba(100,116,139,.12)',border:'#64748b'};
}
function vf152MonitorStatusBadge(status){const m=vf152MonitorStatusMeta(status);return `<span class="vf152-status-badge vf152-${m.key}" style="--st:${m.color};--stbg:${m.bg};--stbd:${m.border}"><span>${m.icon}</span><b>${vf152Esc(m.label)}</b></span>`}
function vf152Utc4Date(iso){
  const ms=Date.parse(iso||''); if(!Number.isFinite(ms)) return '';
  const d=new Date(ms-4*60*60*1000);
  return d.toISOString().slice(0,10);
}
function vf152Utc4DateTime(iso){
  const ms=Date.parse(iso||'');

  if(!Number.isFinite(ms)){
    return String(iso||'—');
  }

  const d=new Date(ms-4*60*60*1000);
  const z=n=>String(n).padStart(2,'0');
  const hour=d.getUTCHours();
  const period=hour>=12?'PM':'AM';
  const displayHour=hour%12||12;

  return `${z(d.getUTCDate())}/${z(d.getUTCMonth()+1)}/${d.getUTCFullYear()} ${z(displayHour)}:${z(d.getUTCMinutes())}:${z(d.getUTCSeconds())} ${period}`;
}
// H38: conserva el último nombre válido de cada banca durante refrescos parciales.
const vf224BranchNameCache=new Map();
function vf224StableBranchName(branch,id){
  const branchId=Number(branch?.id??id);
  const current=String(branch?.name||branch?.code||'').trim();
  if(current){vf224BranchNameCache.set(String(branchId),current);return current;}
  const cached=String(vf224BranchNameCache.get(String(branchId))||'').trim();
  if(cached)return cached;
  return branchId===1?'Banca Principal':(Number.isFinite(branchId)&&branchId>0?'Banca '+branchId:'Banca');
}
function vf224MergeMonitoringBootstrap(next,previous){
  if(!next||typeof next!=='object')return next;
  const oldById=new Map(((previous&&previous.branches)||[]).map(b=>[String(b.id),b]));
  next.branches=Array.isArray(next.branches)?next.branches.map(b=>{
    const old=oldById.get(String(b?.id))||{};
    const name=String(b?.name||b?.code||old?.name||old?.code||'').trim()||vf224StableBranchName(b,b?.id);
    const merged={...old,...b,name};vf224BranchNameCache.set(String(merged.id),name);return merged;
  }):Array.from(oldById.values());
  next.branches.forEach(b=>vf224StableBranchName(b,b.id));
  return next;
}
function vf152MonitorFilters(){
  state.vf152MonitorFilters ||= {q:'',status:'all',branch:'all',from:'',to:''};
  return state.vf152MonitorFilters;
}
function vf152FilteredMonitorTickets(d){
  const f=vf152MonitorFilters();
  return (d.tickets||[]).filter(t=>{
    const q=String(f.q||'').trim().toLowerCase();
    const br=(d.branches||[]).find(b=>Number(b.id)===Number(t.branchId));
    const u=(d.users||[]).find(x=>Number(x.id)===Number(t.userId));
    if(q){const hay=[t.code,vf224StableBranchName(br,t.branchId),br?.code,u?.name,u?.username,t.status].map(x=>String(x||'').toLowerCase()).join(' ');if(!hay.includes(q))return false;}
    if(f.status!=='all'&&vf152MonitorStatusMeta(t.status).key!==f.status)return false;
    if(f.branch!=='all'&&String(t.branchId)!==String(f.branch))return false;
    const day=vf152Utc4Date(t.createdAt);
    if(f.from&&day&&day<f.from)return false;
    if(f.to&&day&&day>f.to)return false;
    return true;
  });
}
function vf152MonitorTicketRow(t,d){
  const m=vf152MonitorStatusMeta(t.status);const br=(d.branches||[]).find(b=>Number(b.id)===Number(t.branchId));const u=(d.users||[]).find(x=>Number(x.id)===Number(t.userId));
  return `<article class="vf152-monitor-ticket" style="--ticket-accent:${m.border};--ticket-bg:${m.bg}">
    <div class="vf152-ticket-status-icon" title="${vf152Esc(m.label)}">${m.icon}</div>
    <div class="vf152-ticket-main"><div class="vf152-ticket-head"><b class="vf152-ticket-code">${vf152Esc(t.code)}</b>${vf152MonitorStatusBadge(t.status)}</div>
    <div class="vf152-ticket-meta"><span>🏪 ${vf152Esc(vf224StableBranchName(br,t.branchId))}</span><span>👤 ${vf152Esc(u?.name||u?.username||('Usuario '+(t.userId??'—')))}</span><span>🕒 ${vf152Esc(vf152Utc4DateTime(t.createdAt))}</span></div></div>
    <div class="vf152-ticket-money"><span>Venta <b>RD$ ${Number(t.total||0).toLocaleString('es-DO')}</b></span><span>Premio <b>RD$ ${Number(t.prize||0).toLocaleString('es-DO')}</b></span></div>
    <button type="button" class="btn vf152-view-ticket" onclick="vf152OpenTicketPreview('${vf152Esc(String(t.code||'')).replace(/&#39;/g,"\\'")}')">👁 VER TICKET</button>
  </article>`;
}
function vf152MonitoringHtml(d){
  const f=vf152MonitorFilters(),rows=vf152FilteredMonitorTickets(d);const localOnly=!!d?.scope?.localDeviceOnly;const localDevice=d?.scope?.localDevice||null;const counts={};rows.forEach(t=>{const k=vf152MonitorStatusMeta(t.status).key;counts[k]=(counts[k]||0)+1});
  const legend=['PENDIENTE','VENDIDO','GANADOR','PAGADO','ANULADO','PERDEDOR','FRAUDE'].map(st=>{const m=vf152MonitorStatusMeta(st);return `<div class="vf152-legend-item" style="--lg:${m.border};--lgbg:${m.bg}"><span>${m.icon}</span><div><b>${vf152Esc(m.label)}</b><small>${counts[m.key]||0} ticket(s)</small></div></div>`}).join('');
  return `<section class="vf152-monitor-shell">
    <div class="vf152-monitor-hero"><div><span class="vf152-eyebrow">CENTRO DE CONTROL</span><h1>${localOnly?'Monitoreo de este dispositivo':'Monitoreo profesional de tickets'}</h1><p>${localOnly?'Vista protegida: solo '+vf152Esc(localDevice?.code||'el dispositivo asignado')+'.':'Vista en vivo por estado, banca, fecha y código. Hora operativa UTC−4 del sistema.'}</p></div><button type="button" class="btn vf152-refresh" onclick="vf152RefreshMonitoring()">🔄 Actualizar ahora</button></div>
    <div class="vf152-status-legend">${legend}</div>
    <div class="card vf152-monitor-filters">
      <div><label class="small">Buscar ticket, banca o usuario</label><input id="vf152MonQ" class="inp" value="${vf152Esc(f.q)}" placeholder="Ej: VF-AB12CD, Banca Centro…"></div>
      <div><label class="small">Estado</label><select id="vf152MonStatus" class="inp"><option value="all">Todos</option>${['pendiente','vendido','ganador','pagado','anulado','perdedor','fraude'].map(k=>{const x={pendiente:'Pendiente',vendido:'Vendido',ganador:'Ganador / Sacado',pagado:'Pagado',anulado:'Anulado',perdedor:'Perdedor',fraude:'Fraude'}[k];return `<option value="${k}" ${f.status===k?'selected':''}>${x}</option>`}).join('')}</select></div>
      <div${localOnly?' style="display:none"':''}><label class="small">Banca</label><select id="vf152MonBranch" class="inp" ${localOnly?'disabled':''}><option value="all">Todas las bancas</option>${(d.branches||[]).map(b=>`<option value="${b.id}" ${String(f.branch)===String(b.id)?'selected':''}>${vf152Esc(vf224StableBranchName(b,b.id))}</option>`).join('')}</select></div>
      <div><label class="small">Desde</label><input id="vf152MonFrom" class="inp" type="date" value="${vf152Esc(f.from)}"></div>
      <div><label class="small">Hasta</label><input id="vf152MonTo" class="inp" type="date" value="${vf152Esc(f.to)}"></div>
      <div class="vf152-filter-actions"><button type="button" class="btn" onclick="vf152ApplyMonitorFilters()">🔎 Buscar</button><button type="button" class="btn ghost" onclick="vf152ClearMonitorFilters()">Limpiar</button></div>
    </div>
    <div class="vf152-monitor-summary"><div><small>Mostrados</small><b>${rows.length}</b></div><div><small>Venta</small><b>RD$ ${rows.reduce((a,t)=>a+Number(t.total||0),0).toLocaleString('es-DO')}</b></div><div><small>Premios</small><b>RD$ ${rows.reduce((a,t)=>a+Number(t.prize||0),0).toLocaleString('es-DO')}</b></div></div>
    <div id="vf170FinancialMonitor" class="card" style="border-color:#38bdf8"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><b>💹 Auditoría financiera V170</b><p class="small">Cruza tickets, pagos, premios y bancas para detectar inconsistencias.</p></div><button type="button" class="btn ghost" onclick="vf170LoadFinancialMonitor()">🔎 Analizar</button></div><div id="vf170FinancialMonitorBody" class="small">Pulsa Analizar para revisar integridad financiera.</div></div>
    <div class="vf152-ticket-list">${rows.length?rows.map(t=>vf152MonitorTicketRow(t,d)).join(''):'<div class="card vf152-empty"><b>No hay tickets para estos filtros.</b><span>Prueba otra fecha, estado o banca.</span></div>'}</div>
    <div id="vf152TicketPreviewModal" class="vf152-preview-overlay" aria-hidden="true">
      <div class="vf152-preview-window" role="dialog" aria-modal="true" aria-labelledby="vf152PreviewTitle">
        <div class="vf152-preview-top"><div><span class="vf152-eyebrow">VISTA PREVIA</span><h2 id="vf152PreviewTitle">Ticket</h2></div><button type="button" class="vf152-close" onclick="vf152CloseTicketPreview()" aria-label="Cerrar">✕</button></div>
        <div id="vf152PreviewStatus" class="vf152-preview-status"></div>
        <div class="vf152-preview-body"><div id="vf152PreviewInfo" class="vf152-preview-info"></div><div class="vf152-paper-wrap"><div class="vf152-paper-head">TICKET TÉRMICO</div><pre id="vf152PreviewThermal" class="vf152-ticket-paper">Cargando…</pre></div></div>
        <div id="vf152PreviewActions" class="vf152-preview-actions"><button type="button" class="btn ghost" onclick="vf152CloseTicketPreview()">Cerrar</button></div>
      </div>
    </div>
  </section>`;
}
async function vf152OpenMonitoringModule(ev){
  if(ev){try{ev.preventDefault()}catch(e){}try{ev.stopPropagation()}catch(e){}try{ev.stopImmediatePropagation()}catch(e){}}
  if(!state.user){alert('La sesión no está activa.');return false;}
  if(!isSuperAdmin()&&!hasAdminTab('monitoreo')){alert('Su usuario no tiene permiso para abrir MONITOREO.');return false;}
  const seq=++vf152MonitorOpenSeq;const reqId=++adminNavRequestId;state.tab='monitoreo';state._resetScrollOnNextRender=true;saveAdminTab('monitoreo');stopDeviceLivePoll();
  try{render()}catch(e){console.warn('[V152 MONITOREO] render inmediato',e)}
  try{
    const next=await api('/api/bootstrap?_='+Date.now());
    if(seq!==vf152MonitorOpenSeq||reqId!==adminNavRequestId)return false;
    if(!next||next.ok===false)throw new Error(next?.message||'No se pudo cargar Monitoreo');
    state.data=vf224MergeMonitoringBootstrap(next,state.data);if(next.user)state.user=next.user;if(next.role)state.role=next.role;if(Array.isArray(next.adminServices))state.adminServiceDefs=next.adminServices;render();setTimeout(()=>void vf170LoadFinancialMonitor(),0);return true;
  }catch(e){console.error('[V152 MONITOREO]',e);if(seq!==vf152MonitorOpenSeq)return false;state.tab='monitoreo';saveAdminTab('monitoreo');try{render();const main=document.querySelector('.main');if(main){const box=document.createElement('div');box.className='card';box.style.borderColor='#ef4444';box.innerHTML='<b style="color:#fca5a5">No se pudo cargar Monitoreo</b><div class="small" style="margin-top:6px"></div><button id="vf152MonitorRetryButton" type="button" class="btn" style="margin-top:8px">Reintentar</button>';box.querySelector('.small').textContent=String(e?.message||e);main.prepend(box)}}catch(_){}return false;}
}
function vf152BindMonitoringButton(){
  if(window.__vf152MonitorBound)return;window.__vf152MonitorBound=true;
  document.addEventListener('click',ev=>{const t=ev.target;const btn=t&&t.closest?t.closest('#vf152MonitoringMenuButton,#vf152MonitorRetryButton'):null;if(!btn)return;ev.preventDefault();ev.stopPropagation();if(typeof ev.stopImmediatePropagation==='function')ev.stopImmediatePropagation();void vf152OpenMonitoringModule(ev)},true);
}
vf152BindMonitoringButton();
function vf152ApplyMonitorFilters(){const f=vf152MonitorFilters();f.q=String(document.getElementById('vf152MonQ')?.value||'').trim();f.status=String(document.getElementById('vf152MonStatus')?.value||'all');f.branch=state.data?.scope?.localDeviceOnly?String(state.data?.scope?.localDevice?.branchId||'all'):String(document.getElementById('vf152MonBranch')?.value||'all');f.from=String(document.getElementById('vf152MonFrom')?.value||'');f.to=String(document.getElementById('vf152MonTo')?.value||'');render();setTimeout(()=>void vf170LoadFinancialMonitor(),0)}
function vf152ClearMonitorFilters(){state.vf152MonitorFilters={q:'',status:'all',branch:'all',from:'',to:''};render();setTimeout(()=>void vf170LoadFinancialMonitor(),0)}
async function vf152RefreshMonitoring(){const r=await api('/api/bootstrap?_='+Date.now());if(!r||r.ok===false)return alert(r?.message||'No se pudo actualizar Monitoreo');state.data=vf224MergeMonitoringBootstrap(r,state.data);if(r.user)state.user=r.user;if(r.role)state.role=r.role;render();setTimeout(()=>void vf170LoadFinancialMonitor(),0)}
async function vf170LoadFinancialMonitor(){
  const body=document.getElementById('vf170FinancialMonitorBody');if(!body)return;
  const f=vf152MonitorFilters();const qs=new URLSearchParams();if(f.from)qs.set('from',f.from);if(f.to)qs.set('to',f.to);
  body.innerHTML='<span class="small">Analizando tickets, pagos y premios…</span>';
  const r=await api('/api/monitoring/financial?'+qs.toString());if(!r.ok){body.innerHTML='<span style="color:#fca5a5">'+vf152Esc(r.message||'No se pudo analizar')+'</span>';return;}
  const x=r.data||{},s=x.summary||{},a=x.anomalyCounts||{};const alertas=Number(s.anomalies||0);
  const rows=(x.byBranch||[]).map(b=>`<tr><td>${vf152Esc(String(b.branch||'').trim()||vf224StableBranchName((state.data?.branches||[]).find(x=>Number(x.id)===Number(b.branchId)),b.branchId))}</td><td>${Number(b.tickets||0)}</td><td>RD$ ${Number(b.sold||0).toLocaleString('es-DO')}</td><td>RD$ ${Number(b.prizes||0).toLocaleString('es-DO')}</td><td>RD$ ${Number(b.paidAtBranch||0).toLocaleString('es-DO')}</td><td>RD$ ${Number(b.crossBranchPaid||0).toLocaleString('es-DO')}</td></tr>`).join('');
  body.innerHTML=`<div class="vf152-monitor-summary" style="margin:12px 0"><div><small>Integridad</small><b style="color:${alertas?'#facc15':'#22c55e'}">${Number(s.integrityScore??100)}%</b></div><div><small>Alertas</small><b>${alertas}</b></div><div><small>Pagos cruzados</small><b>${Number(s.crossBranchPayments||0)}</b></div><div><small>Premios pendientes</small><b>RD$ ${Number(s.pendingPrizes||0).toLocaleString('es-DO')}</b></div></div><div class="small" style="margin-bottom:10px">Huérfanos: <b>${Number(a.orphanPayments||0)}</b> · Descuadre pago/ticket: <b>${Number(a.paymentMismatch||0)}</b> · Pagado sobre premio: <b>${Number(a.paidOverPrize||0)}</b> · Anulados con pagos: <b>${Number(a.canceledWithPayments||0)}</b> · IDs de venta duplicados: <b>${Number(a.duplicateClientSaleIds||0)}</b></div><div class="vf155-table-scroll"><table class="table"><tr><th>Banca</th><th>Tickets</th><th>Vendido</th><th>Premios</th><th>Pagado aquí</th><th>Pago cruzado</th></tr>${rows||'<tr><td colspan="6">Sin datos.</td></tr>'}</table></div>`;
}
let vf152PreviewTicket=null;
function vf152CloseTicketPreview(){const m=document.getElementById('vf152TicketPreviewModal');if(m){m.classList.remove('show');m.setAttribute('aria-hidden','true')}document.body.classList.remove('vf152-preview-open');vf152PreviewTicket=null}
async function vf152OpenTicketPreview(code){
  const modal=document.getElementById('vf152TicketPreviewModal');if(!modal)return alert('La vista previa de Monitoreo no está disponible. Actualiza la página.');
  modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.classList.add('vf152-preview-open');
  const title=document.getElementById('vf152PreviewTitle'),status=document.getElementById('vf152PreviewStatus'),info=document.getElementById('vf152PreviewInfo'),thermal=document.getElementById('vf152PreviewThermal'),actions=document.getElementById('vf152PreviewActions');
  if(title)title.textContent=String(code||'Ticket');if(status)status.innerHTML='<span class="small">Cargando estado…</span>';if(info)info.innerHTML='<div class="vf152-loading">Cargando información del ticket…</div>';if(thermal)thermal.textContent='Cargando ticket térmico…';if(actions)actions.innerHTML='<button type="button" class="btn ghost" onclick="vf152CloseTicketPreview()">Cerrar</button>';
  const r=await api('/api/tickets/'+encodeURIComponent(code)+'?_='+Date.now());if(!r||r.ok===false){if(info)info.innerHTML='<div class="vf152-preview-error">'+vf152Esc(r?.message||'No se pudo cargar el ticket')+'</div>';return;}
  const t=r.data||{};vf152PreviewTicket=t;const m=vf152MonitorStatusMeta(t.status);const d=state.data||{};const br=(d.branches||[]).find(b=>Number(b.id)===Number(t.branchId));const u=(d.users||[]).find(x=>Number(x.id)===Number(t.userId));
  if(title)title.textContent=t.code||code;if(status)status.innerHTML=vf152MonitorStatusBadge(t.status);
  if(info)info.innerHTML=`<div class="vf152-info-grid"><div><small>Código</small><b>${vf152Esc(t.code||code)}</b></div><div><small>Estado</small><b style="color:${m.color}">${m.icon} ${vf152Esc(m.label)}</b></div><div><small>Banca</small><b>${vf152Esc(vf224StableBranchName(br,t.branchId))}</b></div><div><small>Usuario</small><b>${vf152Esc(u?.name||u?.username||('Usuario '+(t.userId??'—')))}</b></div><div><small>Fecha sistema UTC−4</small><b>${vf152Esc(vf152Utc4DateTime(t.createdAt))}</b></div><div><small>Jugadas</small><b>${Array.isArray(t.plays)?t.plays.length:0}</b></div><div><small>Total vendido</small><b>RD$ ${Number(t.total||0).toLocaleString('es-DO')}</b></div><div><small>Premio</small><b>RD$ ${Number(t.prize||0).toLocaleString('es-DO')}</b></div><div><small>Pagado</small><b>RD$ ${Number(t.paidAmount||0).toLocaleString('es-DO')}</b></div></div>`;
  if(thermal)thermal.textContent=String(t.thermal||'Ticket térmico no disponible');
  const st=String(t.status||'').toUpperCase();let btn='<button type="button" class="btn ghost" onclick="vf152CloseTicketPreview()">Cerrar</button><button type="button" class="btn vf152-reprint" onclick="vf152ReprintMonitorTicket()">🖨 Reimprimir</button>';
  if(st!=='ANULADO')btn+='<button type="button" class="btn vf152-cancel" onclick="vf152CancelMonitorTicket()">🚫 Anular</button>';
  btn+='<button type="button" class="btn vf152-delete" onclick="vf152DeleteMonitorTicket()">🗑 Eliminar</button>';if(actions)actions.innerHTML=btn;
}
async function vf152ReprintMonitorTicket(){const t=vf152PreviewTicket;if(!t?.code)return;const r=await api('/api/tickets/'+encodeURIComponent(t.code)+'/reprint',{method:'POST',body:'{}'});if(!r.ok)return alert(r.message||'No se pudo reimprimir');alert('Reimpresión solicitada para '+t.code+'. No se crea una venta nueva.')}
async function vf152CancelMonitorTicket(){const t=vf152PreviewTicket;if(!t?.code)return;if(!confirm('¿Anular el ticket '+t.code+'?\n\nEl ticket conservará su registro con estado ANULADO.'))return;const r=await api('/api/tickets/'+encodeURIComponent(t.code)+'/cancel',{method:'PATCH',body:JSON.stringify({reason:'Anulado desde Monitoreo profesional V152'})});if(!r.ok)return alert(r.message||'No se pudo anular');await vf152RefreshMonitoring();setTimeout(()=>vf152OpenTicketPreview(t.code),20)}
async function vf152DeleteMonitorTicket(){const t=vf152PreviewTicket;if(!t?.code)return;if(!confirm('¿ELIMINAR DEFINITIVAMENTE el ticket '+t.code+'?\n\nEsta acción lo quita del sistema y puede revertir pagos asociados.'))return;const r=await api('/api/tickets/'+encodeURIComponent(t.code),{method:'DELETE'});if(!r.ok)return alert(r.message||'No se pudo eliminar');vf152CloseTicketPreview();await vf152RefreshMonitoring();alert('Ticket '+t.code+' eliminado correctamente.')}


// V153 — Dashboard Calendario independiente. Toda la vista usa un mismo período UTC−4 del servidor.
let vf153DashboardOpenSeq=0;
function vf153DateKeyFromIso(iso){return vf152Utc4Date(iso)}
function vf153ServerToday(){
  const key=vf153DateKeyFromIso(state.vf153ServerTime||'');
  if(key)return key;
  // Fallback solo mientras /api/health responde; se corrige al abrir/actualizar el módulo.
  const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
}
function vf153ValidDateKey(v){return /^\d{4}-\d{2}-\d{2}$/.test(String(v||''))}
function vf153ValidMonthKey(v){return /^\d{4}-\d{2}$/.test(String(v||''))}
function vf153MonthBounds(month){
  const m=vf153ValidMonthKey(month)?month:vf153ServerToday().slice(0,7);const [y,mo]=m.split('-').map(Number);
  const last=new Date(Date.UTC(y,mo,0)).getUTCDate();return {from:`${m}-01`,to:`${m}-${String(last).padStart(2,'0')}`};
}
function vf153DashboardFilter(){
  const today=vf153ServerToday();
  if(!state.vf153DashboardFilter||typeof state.vf153DashboardFilter!=='object')state.vf153DashboardFilter={mode:'day',from:today,to:today,calendarMonth:today.slice(0,7),autoServerDay:true,branchId:'',userId:'',lotteryId:'',status:'',query:''};
  const f=state.vf153DashboardFilter;
  if(!['day','month','range','all'].includes(f.mode))f.mode='day';
  if(!vf153ValidMonthKey(f.calendarMonth))f.calendarMonth=(vf153ValidDateKey(f.from)?f.from:today).slice(0,7);
  for(const k of ['branchId','userId','lotteryId','status','query'])if(f[k]===undefined||f[k]===null)f[k]='';
  return f;
}
function vf153DashboardPeriodLabel(){
  const f=vf153DashboardFilter();
  if(f.mode==='all'||(!f.from&&!f.to))return 'Todo el historial';
  if(f.mode==='day'&&f.from===f.to)return `Día ${f.from}`;
  if(f.mode==='month'&&f.from&&f.to)return `Mes completo ${f.from.slice(0,7)}`;
  return `${f.from||'Inicio'} → ${f.to||'Hoy'}`;
}
function vf153TicketDay(t){return vf153DateKeyFromIso(t?.createdAt)}
function vf153InDashboardPeriod(day){
  const f=vf153DashboardFilter();if(!day)return false;if(f.mode==='all'||(!f.from&&!f.to))return true;if(f.from&&day<f.from)return false;if(f.to&&day>f.to)return false;return true;
}
function vf153DashboardTickets(d){
  const f=vf153DashboardFilter();const q=String(f.query||'').trim().toLowerCase();const status=String(f.status||'').toUpperCase();
  return (Array.isArray(d.tickets)?d.tickets:[]).filter(t=>{
    if(!vf153InDashboardPeriod(vf153TicketDay(t)))return false;
    if(f.branchId&&String(t.branchId)!==String(f.branchId))return false;
    if(f.userId&&String(t.userId)!==String(f.userId))return false;
    if(status&&vf152MonitorStatusMeta(t.status).key!==vf152MonitorStatusMeta(status).key)return false;
    if(f.lotteryId){const plays=Array.isArray(t.plays)?t.plays:[];if(!plays.some(p=>String(p.lotteryId??p.lottery??'')===String(f.lotteryId)))return false;}
    if(q){const b=(Array.isArray(d.branches)?d.branches:[]).find(x=>String(x.id)===String(t.branchId));const u=(Array.isArray(d.users)?d.users:[]).find(x=>String(x.id)===String(t.userId));const hay=[t.code,t.validationCode,b?.name,u?.name,u?.username].map(x=>String(x||'').toLowerCase()).join(' ');if(!hay.includes(q))return false;}
    return true;
  });
}
function vf153DashboardResults(d){
  const f=vf153DashboardFilter();return (Array.isArray(d.results)?d.results:[]).filter(r=>{if(!vf153InDashboardPeriod(String(r.date||'')))return false;if(f.lotteryId&&String(r.lotteryId??'')!==String(f.lotteryId))return false;return true;});
}
function vf154ShiftDateKey(day,delta){if(!vf153ValidDateKey(day))return vf153ServerToday();const [y,m,d]=day.split('-').map(Number);const x=new Date(Date.UTC(y,m-1,d+Number(delta||0)));return `${x.getUTCFullYear()}-${String(x.getUTCMonth()+1).padStart(2,'0')}-${String(x.getUTCDate()).padStart(2,'0')}`}
function vf154SetQuickPeriod(mode){const f=vf153DashboardFilter();const today=vf153ServerToday();if(mode==='today'){f.mode='day';f.from=today;f.to=today;}else if(mode==='yesterday'){const y=vf154ShiftDateKey(today,-1);f.mode='day';f.from=y;f.to=y;}else if(mode==='7d'){f.mode='range';f.from=vf154ShiftDateKey(today,-6);f.to=today;}else if(mode==='30d'){f.mode='range';f.from=vf154ShiftDateKey(today,-29);f.to=today;}else if(mode==='month'){const b=vf153MonthBounds(today.slice(0,7));f.mode='month';f.from=b.from;f.to=b.to;f.calendarMonth=today.slice(0,7);}else if(mode==='lastmonth'){const [y,m]=today.slice(0,7).split('-').map(Number);const dt=new Date(Date.UTC(y,m-2,1));const mk=`${dt.getUTCFullYear()}-${String(dt.getUTCMonth()+1).padStart(2,'0')}`;const b=vf153MonthBounds(mk);f.mode='month';f.from=b.from;f.to=b.to;f.calendarMonth=mk;}f.autoServerDay=false;render()}
function vf154SetDashboardFilter(key,value){const f=vf153DashboardFilter();if(!['branchId','userId','lotteryId','status','query'].includes(key))return;f[key]=String(value??'');render()}
function vf154ApplySearch(){const el=document.getElementById('vf154DashQuery');vf154SetDashboardFilter('query',el?.value||'')}
function vf154ClearDashboardFilters(){const f=vf153DashboardFilter();f.branchId='';f.userId='';f.lotteryId='';f.status='';f.query='';render()}
function vf153SetDashboardToday(){const day=vf153ServerToday();state.vf153DashboardFilter={mode:'day',from:day,to:day,calendarMonth:day.slice(0,7),autoServerDay:false};render()}
function vf153SelectDashboardDay(day){if(!vf153ValidDateKey(day))return;const f=vf153DashboardFilter();f.mode='day';f.from=day;f.to=day;f.calendarMonth=day.slice(0,7);f.autoServerDay=false;render()}
function vf153SelectDashboardMonth(month){const f=vf153DashboardFilter();const m=vf153ValidMonthKey(month)?month:f.calendarMonth;const b=vf153MonthBounds(m);f.mode='month';f.from=b.from;f.to=b.to;f.calendarMonth=m;f.autoServerDay=false;render()}
function vf153CalendarMonthChanged(month){if(!vf153ValidMonthKey(month))return;vf153DashboardFilter().calendarMonth=month;render()}
function vf153ShiftCalendarMonth(delta){const f=vf153DashboardFilter();const [y,m]=f.calendarMonth.split('-').map(Number);const d=new Date(Date.UTC(y,m-1+Number(delta||0),1));f.calendarMonth=`${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}`;render()}
function vf153ApplyDashboardRange(){
  const from=String(document.getElementById('vf153DashFrom')?.value||'');const to=String(document.getElementById('vf153DashTo')?.value||'');
  if(from&&to&&from>to)return alert('La fecha Desde no puede ser mayor que Hasta.');if(!from&&!to)return alert('Seleccione al menos una fecha.');
  const f=vf153DashboardFilter();f.mode=(from&&to&&from===to)?'day':'range';f.from=from;f.to=to;f.autoServerDay=false;if(from)f.calendarMonth=from.slice(0,7);render();
}
function vf153ShowAllDashboard(){const f=vf153DashboardFilter();f.mode='all';f.from='';f.to='';f.autoServerDay=false;render()}
function vf153DashboardDayStats(rows){const map=new Map();for(const t of rows||[]){const day=vf153TicketDay(t);if(!day)continue;const x=map.get(day)||{tickets:0,sold:0,prizes:0,paid:0};x.tickets++;x.sold+=tSold(t);x.prizes+=tPrize(t);x.paid+=tPaid(t);map.set(day,x)}return map}
function vf153CalendarHtml(d){
  const f=vf153DashboardFilter();const month=f.calendarMonth;const [y,m]=month.split('-').map(Number);const first=new Date(Date.UTC(y,m-1,1));const days=new Date(Date.UTC(y,m,0)).getUTCDate();const blanks=(first.getUTCDay()+6)%7;const stats=vf153DashboardDayStats(d.tickets||[]);const cells=[];
  for(let i=0;i<blanks;i++)cells.push('<div class="vf153-cal-cell vf153-empty-cell"></div>');
  for(let n=1;n<=days;n++){const day=`${month}-${String(n).padStart(2,'0')}`;const s=stats.get(day)||{tickets:0,sold:0};const selected=(f.mode!=='all'&&(!f.from||day>=f.from)&&(!f.to||day<=f.to));const today=day===vf153ServerToday();cells.push(`<button type="button" class="vf153-cal-cell ${selected?'selected':''} ${today?'today':''}" onclick="vf153SelectDashboardDay('${day}')"><span class="vf153-day-num">${n}</span><span class="vf153-day-tickets">${s.tickets?s.tickets+' ticket'+(s.tickets===1?'':'s'):'Sin tickets'}</span><span class="vf153-day-money">${s.sold?'RD$ '+Number(s.sold).toLocaleString('es-DO'):'—'}</span></button>`)}
  return `<div class="vf153-calendar-card card"><div class="vf153-calendar-head"><button type="button" class="btn ghost" onclick="vf153ShiftCalendarMonth(-1)">←</button><div><span class="small">MES DEL CALENDARIO</span><input id="vf153DashMonth" class="inp vf153-month-input" type="month" value="${month}" onchange="vf153CalendarMonthChanged(this.value)"></div><button type="button" class="btn ghost" onclick="vf153ShiftCalendarMonth(1)">→</button><button type="button" class="btn" onclick="vf153SelectDashboardMonth(document.getElementById('vf153DashMonth')?.value)">Ver mes completo</button></div><div class="vf153-weekdays">${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(x=>`<b>${x}</b>`).join('')}</div><div class="vf153-calendar-grid">${cells.join('')}</div></div>`;
}
function vf153Aggregate(rows,keyFn,labelFn){
  const map=new Map();for(const t of rows||[]){const k=String(keyFn(t));const x=map.get(k)||{key:k,label:labelFn(t),tickets:0,sold:0,prizes:0,paid:0};x.tickets++;x.sold+=tSold(t);x.prizes+=tPrize(t);x.paid+=tPaid(t);map.set(k,x)}return [...map.values()].map(x=>({...x,net:x.sold-x.paid})).sort((a,b)=>b.sold-a.sold||b.tickets-a.tickets);
}
function vf153LotteryAggregate(rows,d){
  const map=new Map();for(const t of rows||[]){const canceled=String(t.status||'').toUpperCase()==='ANULADO';for(const p of (Array.isArray(t.plays)?t.plays:[])){const id=String(p.lotteryId??p.lottery??'sin');const lot=(d.lotteries||[]).find(l=>String(l.id)===id);const x=map.get(id)||{key:id,label:lot?.name||p.lottery||('Lotería '+id),plays:0,sold:0};x.plays++;x.sold+=canceled?0:Number(p.amount||0);map.set(id,x)}}return [...map.values()].sort((a,b)=>b.sold-a.sold||b.plays-a.plays);
}
function vf153SummaryTable(title,rows,kind){
  if(!rows.length)return `<div class="card"><h2>${title}</h2><div class="small">Sin movimiento en el período.</div></div>`;
  if(kind==='lottery')return `<div class="card vf153-summary-card"><h2>${title}</h2><div class="vf153-table-wrap"><table class="table"><tr><th>Lotería</th><th>Jugadas</th><th>Vendido</th></tr>${rows.slice(0,20).map(x=>`<tr><td><b>${vf152Esc(x.label)}</b></td><td>${x.plays}</td><td>RD$ ${Number(x.sold).toLocaleString('es-DO')}</td></tr>`).join('')}</table></div></div>`;
  return `<div class="card vf153-summary-card"><h2>${title}</h2><div class="vf153-table-wrap"><table class="table"><tr><th>Nombre</th><th>Tickets</th><th>Vendido</th><th>Premios</th><th>Pagado</th><th>Neto</th></tr>${rows.slice(0,20).map(x=>`<tr><td><b>${vf152Esc(x.label)}</b></td><td>${x.tickets}</td><td>RD$ ${Number(x.sold).toLocaleString('es-DO')}</td><td>RD$ ${Number(x.prizes).toLocaleString('es-DO')}</td><td>RD$ ${Number(x.paid).toLocaleString('es-DO')}</td><td style="color:${x.net>=0?'#22c55e':'#ef4444'}"><b>RD$ ${Number(x.net).toLocaleString('es-DO')}</b></td></tr>`).join('')}</table></div></div>`;
}
function vf153DashboardHtml(d){
  const f=vf153DashboardFilter();const rows=vf153DashboardTickets(d);const results=vf153DashboardResults(d);const sold=rows.reduce((a,t)=>a+tSold(t),0);const prizes=rows.reduce((a,t)=>a+tPrize(t),0);const paid=rows.reduce((a,t)=>a+tPaid(t),0);const net=sold-paid;const statusOrder=['PENDIENTE','VENDIDO','GANADOR','PAGADO','ANULADO','PERDEDOR','FRAUDE'];const statusCards=statusOrder.map(st=>{const m=vf152MonitorStatusMeta(st);const n=rows.filter(t=>vf152MonitorStatusMeta(t.status).key===m.key).length;return `<div class="vf153-status-card" style="--v153st:${m.border};--v153bg:${m.bg}"><span>${m.icon}</span><div><small>${vf152Esc(m.label)}</small><b>${n}</b></div></div>`}).join('');
  const branches=Array.isArray(d.branches)?d.branches:[];const users=Array.isArray(d.users)?d.users:[];const lotteries=Array.isArray(d.lotteries)?d.lotteries:[];
  const branchRows=vf153Aggregate(rows,t=>t.branchId,t=>{const b=branches.find(x=>Number(x.id)===Number(t.branchId));return b?.name||('Banca '+(t.branchId??'—'))});
  const userRows=vf153Aggregate(rows,t=>t.userId,t=>{const u=users.find(x=>Number(x.id)===Number(t.userId));return u?.name||u?.username||('Usuario '+(t.userId??'—'))});
  const lotRows=vf153LotteryAggregate(rows,d);const latest=[...rows].sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))).slice(0,12);const filteredDays=new Set(rows.map(vf153TicketDay).filter(Boolean));
  const branchOpts=branches.map(x=>`<option value="${vf152Esc(x.id)}" ${String(f.branchId)===String(x.id)?'selected':''}>${vf152Esc(x.name||('Banca '+x.id))}</option>`).join('');
  const userOpts=users.map(x=>`<option value="${vf152Esc(x.id)}" ${String(f.userId)===String(x.id)?'selected':''}>${vf152Esc(x.name||x.username||('Usuario '+x.id))}</option>`).join('');
  const lotOpts=lotteries.map(x=>`<option value="${vf152Esc(x.id)}" ${String(f.lotteryId)===String(x.id)?'selected':''}>${vf152Esc(x.name||('Lotería '+x.id))}</option>`).join('');
  const statusOpts=statusOrder.map(st=>{const m=vf152MonitorStatusMeta(st);return `<option value="${st}" ${String(f.status).toUpperCase()===st?'selected':''}>${m.icon} ${vf152Esc(m.label)}</option>`}).join('');
  return `<section class="vf153-dashboard-shell vf154-dashboard-compact">
    <div class="vf153-dashboard-hero vf154-dashboard-hero"><div><span class="vf153-eyebrow">CONTROL GENERAL COMPACTO</span><h1>Dashboard Pro</h1><p>Día, mes, rango y filtros avanzados en una sola vista. Hora oficial UTC−4.</p></div><button type="button" class="btn vf154-mini-btn" onclick="vf153RefreshDashboard()">🔄 Actualizar</button></div>
    <div class="card vf154-control-card">
      <div class="vf154-quick-row"><b>${vf152Esc(vf153DashboardPeriodLabel())}</b><div class="vf154-quick-actions"><button class="btn ghost" onclick="vf154SetQuickPeriod('today')">Hoy</button><button class="btn ghost" onclick="vf154SetQuickPeriod('yesterday')">Ayer</button><button class="btn ghost" onclick="vf154SetQuickPeriod('7d')">7 días</button><button class="btn ghost" onclick="vf154SetQuickPeriod('30d')">30 días</button><button class="btn ghost" onclick="vf154SetQuickPeriod('month')">Este mes</button><button class="btn ghost" onclick="vf154SetQuickPeriod('lastmonth')">Mes anterior</button><button class="btn ghost" onclick="vf153ShowAllDashboard()">Todo</button></div></div>
      <div class="vf154-filter-grid">
        <div><label class="small">Desde</label><input id="vf153DashFrom" class="inp" type="date" value="${vf152Esc(f.from||'')}"></div>
        <div><label class="small">Hasta</label><input id="vf153DashTo" class="inp" type="date" value="${vf152Esc(f.to||'')}"></div>
        <div><label class="small">Banca</label><select class="inp" onchange="vf154SetDashboardFilter('branchId',this.value)"><option value="">Todas</option>${branchOpts}</select></div>
        <div><label class="small">Usuario / vendedor</label><select class="inp" onchange="vf154SetDashboardFilter('userId',this.value)"><option value="">Todos</option>${userOpts}</select></div>
        <div><label class="small">Lotería</label><select class="inp" onchange="vf154SetDashboardFilter('lotteryId',this.value)"><option value="">Todas</option>${lotOpts}</select></div>
        <div><label class="small">Estado ticket</label><select class="inp" onchange="vf154SetDashboardFilter('status',this.value)"><option value="">Todos</option>${statusOpts}</select></div>
        <div class="vf154-search-box"><label class="small">Código / validación / banca / usuario</label><input id="vf154DashQuery" class="inp" value="${vf152Esc(f.query||'')}" placeholder="Buscar..." onkeydown="if(event.key==='Enter')vf154ApplySearch()"></div>
        <div class="vf154-filter-actions"><button class="btn" onclick="vf153ApplyDashboardRange()">🔎 Aplicar fechas</button><button class="btn ghost" onclick="vf154ApplySearch()">Buscar</button><button class="btn ghost" onclick="vf154ClearDashboardFilters()">Limpiar filtros</button></div>
      </div>
    </div>
    <div class="vf154-kpi-strip"><div class="vf153-kpi"><small>Tickets</small><b>${rows.length}</b><span>${filteredDays.size} día(s)</span></div><div class="vf153-kpi"><small>Vendido</small><b>RD$ ${sold.toLocaleString('es-DO')}</b><span>Período filtrado</span></div><div class="vf153-kpi"><small>Premios</small><b>RD$ ${prizes.toLocaleString('es-DO')}</b><span>Calculados</span></div><div class="vf153-kpi"><small>Pagado</small><b>RD$ ${paid.toLocaleString('es-DO')}</b><span>Tickets pagados</span></div><div class="vf153-kpi vf153-net"><small>Neto</small><b style="color:${net>=0?'#22c55e':'#ef4444'}">RD$ ${net.toLocaleString('es-DO')}</b><span>Vendido − Pagado</span></div><div class="vf153-kpi"><small>Resultados</small><b>${results.length}</b><span>Mismo período</span></div></div>
    <div class="vf154-main-grid"><div>${vf153CalendarHtml(d)}</div><div class="vf154-side-panel"><div class="vf153-status-row">${statusCards}</div><details class="vf154-collapse" open><summary>Opciones activas <span>${[f.branchId,f.userId,f.lotteryId,f.status,f.query].filter(Boolean).length}</span></summary><div class="vf154-active-filters">${f.branchId?`<span>🏪 ${vf152Esc(branches.find(x=>String(x.id)===String(f.branchId))?.name||f.branchId)}</span>`:''}${f.userId?`<span>👤 ${vf152Esc(users.find(x=>String(x.id)===String(f.userId))?.name||users.find(x=>String(x.id)===String(f.userId))?.username||f.userId)}</span>`:''}${f.lotteryId?`<span>🎰 ${vf152Esc(lotteries.find(x=>String(x.id)===String(f.lotteryId))?.name||f.lotteryId)}</span>`:''}${f.status?`<span>📌 ${vf152Esc(vf152MonitorStatusMeta(f.status).label)}</span>`:''}${f.query?`<span>🔎 ${vf152Esc(f.query)}</span>`:''}${![f.branchId,f.userId,f.lotteryId,f.status,f.query].some(Boolean)?'<span>Sin filtros adicionales</span>':''}</div></details></div></div>
    <div class="vf154-collapsible-grid">
      <details class="vf154-collapse" open><summary>🏪 Ventas por banca <span>${branchRows.length}</span></summary>${vf153SummaryTable('Ventas por banca',branchRows,'general')}</details>
      <details class="vf154-collapse"><summary>👤 Ventas por usuario / vendedor <span>${userRows.length}</span></summary>${vf153SummaryTable('Ventas por usuario / vendedor',userRows,'general')}</details>
      <details class="vf154-collapse"><summary>🎰 Ventas por lotería <span>${lotRows.length}</span></summary>${vf153SummaryTable('Ventas por lotería',lotRows,'lottery')}</details>
      <details class="vf154-collapse"><summary>🎟 Tickets del período <span>${rows.length}</span></summary><div class="card"><div class="vf153-card-head"><span class="small">Últimos 12 del filtro activo</span><button type="button" class="btn ghost vf154-mini-btn" onclick="go('tickets')">Abrir Tickets</button></div><div class="vf153-table-wrap"><table class="table"><tr><th>Código</th><th>Estado</th><th>Banca</th><th>Usuario</th><th>Vendido</th><th>Premio</th><th>Fecha UTC−4</th></tr>${latest.map(t=>{const m=vf152MonitorStatusMeta(t.status),b=branches.find(x=>Number(x.id)===Number(t.branchId)),u=users.find(x=>Number(x.id)===Number(t.userId));return `<tr><td><b>${vf152Esc(t.code)}</b></td><td><span style="color:${m.color}">${m.icon} ${vf152Esc(m.label)}</span></td><td>${vf152Esc(b?.name||String(t.branchId??'—'))}</td><td>${vf152Esc(u?.name||u?.username||String(t.userId??'—'))}</td><td>RD$ ${Number(tSold(t)).toLocaleString('es-DO')}</td><td>RD$ ${Number(tPrize(t)).toLocaleString('es-DO')}</td><td>${vf152Esc(vf152Utc4DateTime(t.createdAt))}</td></tr>`}).join('')||'<tr><td colspan="7">Sin tickets en este período.</td></tr>'}</table></div></div></details>
      <details class="vf154-collapse"><summary>🎯 Resultados del período <span>${results.length}</span></summary><div class="card"><div class="vf153-card-head"><span class="small">Mismo período y lotería seleccionada</span><button type="button" class="btn ghost vf154-mini-btn" onclick="go('resultados')">Abrir Resultados</button></div><div class="vf153-table-wrap"><table class="table"><tr><th>Lotería</th><th>Fecha</th><th>1ro</th><th>2do</th><th>3ro</th><th>Hora</th><th>Fuente</th></tr>${uniqueResultsDisplay(results,30).map(r=>`<tr><td><b>${vf152Esc(r.lottery||String(r.lotteryId||'—'))}</b></td><td>${vf152Esc(r.date||'—')}</td><td style="color:#22c55e;font-weight:900">${vf152Esc(r.first||'—')}</td><td>${vf152Esc(r.second||'—')}</td><td>${vf152Esc(r.third||'—')}</td><td>${vf152Esc(formatAdminClock12(r.drawTime))}</td><td class="small">${vf152Esc(r.source||'manual')}</td></tr>`).join('')||'<tr><td colspan="7">Sin resultados en este período.</td></tr>'}</table></div></div></details>
    </div>
  </section>`;
}
async function vf153OpenDashboardModule(ev){
  if(ev){try{ev.preventDefault()}catch(e){}try{ev.stopPropagation()}catch(e){}try{ev.stopImmediatePropagation()}catch(e){}}
  if(!state.user){alert('La sesión no está activa.');return false;}if(!isSuperAdmin()&&!hasAdminTab('dashboard')){alert('Su usuario no tiene permiso para abrir DASHBOARD.');return false;}
  const seq=++vf153DashboardOpenSeq;const reqId=++adminNavRequestId;state.tab='dashboard';state._resetScrollOnNextRender=true;saveAdminTab('dashboard');stopDeviceLivePoll();try{render()}catch(e){console.warn('[V154 DASHBOARD] render inmediato',e)}
  try{const [next,health]=await Promise.all([api('/api/bootstrap?_='+Date.now()),api('/api/health?_='+Date.now())]);if(seq!==vf153DashboardOpenSeq||reqId!==adminNavRequestId)return false;if(!next||next.ok===false)throw new Error(next?.message||'No se pudo cargar Dashboard');if(health?.ok&&health.serverTime)state.vf153ServerTime=health.serverTime;const autoF=vf153DashboardFilter();if(autoF.autoServerDay===true){const sd=vf153ServerToday();autoF.mode='day';autoF.from=sd;autoF.to=sd;autoF.calendarMonth=sd.slice(0,7);}state.data=next;if(next.user)state.user=next.user;if(next.role)state.role=next.role;if(Array.isArray(next.adminServices))state.adminServiceDefs=next.adminServices;vf153DashboardFilter();return true}catch(e){console.error('[V154 DASHBOARD]',e);if(seq!==vf153DashboardOpenSeq)return false;state.tab='dashboard';saveAdminTab('dashboard');try{render();const main=document.querySelector('.main');if(main){const box=document.createElement('div');box.className='card';box.style.borderColor='#ef4444';box.innerHTML='<b style="color:#fca5a5">No se pudo cargar Dashboard Pro</b><div class="small" style="margin-top:6px"></div><button id="vf153DashboardRetryButton" type="button" class="btn" style="margin-top:8px">Reintentar</button>';box.querySelector('.small').textContent=String(e?.message||e);main.prepend(box)}}catch(_){}return false;}
}
function vf153BindDashboardButton(){if(window.__vf153DashboardBound)return;window.__vf153DashboardBound=true;document.addEventListener('click',ev=>{const t=ev.target;const btn=t&&t.closest?t.closest('#vf153DashboardMenuButton,#vf153DashboardRetryButton'):null;if(!btn)return;ev.preventDefault();ev.stopPropagation();if(typeof ev.stopImmediatePropagation==='function')ev.stopImmediatePropagation();void vf153OpenDashboardModule(ev)},true)}
vf153BindDashboardButton();
async function vf153RefreshDashboard(){try{const [next,health]=await Promise.all([api('/api/bootstrap?_='+Date.now()),api('/api/health?_='+Date.now())]);if(!next||next.ok===false)return alert(next?.message||'No se pudo actualizar Dashboard');if(health?.ok&&health.serverTime)state.vf153ServerTime=health.serverTime;state.data=next;if(next.user)state.user=next.user;if(next.role)state.role=next.role;render()}catch(e){alert(e?.message||'No se pudo actualizar Dashboard')}}

let vf151DevicesOpenSeq=0;
async function vf151OpenDevicesModule(ev){
  if(ev){
    try{ev.preventDefault()}catch(e){}
    try{ev.stopPropagation()}catch(e){}
    try{ev.stopImmediatePropagation()}catch(e){}
  }
  const target='dispositivos';
  if(!state.user){ alert('La sesión no está activa. Inicie sesión nuevamente.'); return false; }
  if(!isSuperAdmin()&&!hasAdminTab(target)){ alert('Su usuario no tiene permiso para abrir DISPOSITIVOS.'); return false; }

  const seq=++vf151DevicesOpenSeq;
  const reqId=++adminNavRequestId;
  state.tab=target;
  state._resetScrollOnNextRender=true;
  saveAdminTab(target);
  stopDeviceLivePoll();

  // V160: Dispositivos carga primero el estado fresco y luego hace UN solo render.
  // Así aparecen solicitudes nuevas de autorización sin reintroducir parpadeos.
  try{
    const [next,snap]=await Promise.all([
      api('/api/bootstrap?_='+Date.now()),
      api('/api/devices/manage-state?_='+Date.now())
    ]);
    if(seq!==vf151DevicesOpenSeq||reqId!==adminNavRequestId) return false;
    if(!next||next.ok===false) throw new Error(next?.message||'No se pudo cargar el panel');
    if(!snap||snap.ok===false) throw new Error(snap?.message||'No se pudo cargar Dispositivos');

    state.data=next;
    if(next.user) state.user=next.user;
    if(next.role) state.role=next.role;
    if(Array.isArray(next.adminServices)) state.adminServiceDefs=next.adminServices;

    const devices=Array.isArray(snap.data?.devices)?snap.data.devices:[];
    state.data.devices=devices.map(x=>({...x}));
    state.liveDevices=[]; // V151: no mezclar otra fuente en la pantalla DISPOSITIVOS.
    state.wsStats=snap.ws||state.wsStats;
    if(snap.pendingLiveMs) state.pendingLiveMs=snap.pendingLiveMs;
    state.deviceSnapshotAt=snap.serverTime||new Date().toISOString();
    state.deviceSnapshotSource=snap.source||'SERVER_AUTHORITATIVE';
    state.deviceLimitPolicy=snap.multiDevicePolicy?.deviceLimit||null;

    // V160: un único render con la instantánea autoritativa ya cargada.
    try{render()}catch(e){console.error('[V160 DISPOSITIVOS] render fresco',e);throw e}
    startDeviceLivePoll();
    return true;
  }catch(e){
    console.error('[V151 DISPOSITIVOS] apertura',e);
    if(seq!==vf151DevicesOpenSeq) return false;
    state.tab=target;
    saveAdminTab(target);
    const msg=String(e?.message||e||'Error desconocido');
    try{
      render();
      const main=document.querySelector('.main');
      if(main){
        const box=document.createElement('div');
        box.className='card';
        box.style.borderColor='#ef4444';
        box.innerHTML='<b style="color:#fca5a5">No se pudo cargar Dispositivos</b><div class="small" style="margin-top:6px"></div><button id="vf151DevicesRetryButton" type="button" class="btn" style="margin-top:8px">Reintentar</button>';
        box.querySelector('.small').textContent=msg;
        main.prepend(box);
      }
    }catch(renderErr){console.error('[V151 DISPOSITIVOS] recuperación',renderErr)}
    return false;
  }
}
function vf151BindDevicesMenuButton(){
  if(window.__vf151DevicesMenuBound) return;
  window.__vf151DevicesMenuBound=true;
  document.addEventListener('click',ev=>{
    const target=ev.target;
    const btn=target&&target.closest?target.closest('#vf151DevicesMenuButton,#vf151DevicesRetryButton'):null;
    if(!btn) return;
    ev.preventDefault();
    ev.stopPropagation();
    if(typeof ev.stopImmediatePropagation==='function') ev.stopImmediatePropagation();
    void vf151OpenDevicesModule(ev);
  },true);
}
vf151BindDevicesMenuButton();
function bindAdminMenu(){
  const nav=document.querySelector('.nav');
  if(!nav||nav.dataset.menuBound==='1') return;
  nav.dataset.menuBound='1';
  nav.addEventListener('click',ev=>{
    const btn=ev.target?.closest?.('button[data-admin-tab],button[data-vf-tab]');
    if(!btn) return;
    const target=String(btn.dataset.adminTab||btn.dataset.vfTab||'').trim();
    if(!target)return;
    ev.preventDefault();
    ev.stopPropagation();
    void go(target);
  });
}
function captureAdminScroll(){
  const doc=document.scrollingElement||document.documentElement;
  return {windowY:Number(window.scrollY||doc?.scrollTop||0),mainY:Number(document.querySelector('.main')?.scrollTop||0),sideY:Number(document.querySelector('.side')?.scrollTop||0)};
}
function restoreAdminScroll(pos){
  if(!pos)return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    try{window.scrollTo(0,Math.max(0,Number(pos.windowY||0)))}catch(e){}
    const main=document.querySelector('.main'),side=document.querySelector('.side');
    if(main)main.scrollTop=Math.max(0,Number(pos.mainY||0));
    if(side)side.scrollTop=Math.max(0,Number(pos.sideY||0));
  }));
}
const VF159_NAV_ICONS={
  dashboard:'📊',subadmins:'🧩',seguridad:'🔐',equipos:'⭐',control:'🛡️',usuarios:'👤',lotuser:'🎯',superpale:'🔗',roles:'🔐',bancas:'🏪',dispositivos:'📱',loterias:'🎰',horarios:'🕒',ventas:'💵',ventasgeneral:'📈',tickets:'🎟️',validar:'✅',clientes:'👥',resultados:'🎯',fuentes:'🌐',premios:'🏆',monitoreo:'👁️',caja:'💰',cierre:'🔒',reportes:'📊',auditoria:'📜',impresion:'🖨️',ticketdiseno:'🧾',compatibilidad:'🔧',syncapk:'🔄',limites:'🎚️',diseno:'🎨',ajustes:'⚙️'
};
function vf159NavContent(t,label){const icon=VF159_NAV_ICONS[t]||'•';return `<span class="vf159-nav-icon" aria-hidden="true">${icon}</span><span class="vf159-nav-label">${vf152Esc(label)}</span>`}
function vf157NavButtonHtml(t,lbl,cls){
  const safeTab=vf152Esc(t);
  const tabAttr=`data-vf-tab="${safeTab}" data-admin-tab="${safeTab}"`;
  if(t==='dashboard')return `<button id="vf156DashboardMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir Dashboard Analítico V156">${vf159NavContent(t,'DASHBOARD ANALÍTICO')}</button>`;
  if(t==='dispositivos')return `<button id="vf151DevicesMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir gestión de dispositivos">${vf159NavContent(t,lbl)}</button>`;
  if(t==='monitoreo')return `<button id="vf152MonitoringMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir monitoreo profesional">${vf159NavContent(t,'MONITOREO PRO')}</button>`;
  if(t==='bancas')return `<button id="vf155BranchesMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir Bancas Pro">${vf159NavContent(t,'BANCAS PRO')}</button>`;
  if(t==='loterias')return `<button id="vf155LotteriesMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir Loterías Pro">${vf159NavContent(t,'LOTERÍAS PRO')}</button>`;
  if(t==='tickets')return `<button id="vf156TicketsMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir Centro de Tickets V156">${vf159NavContent(t,'CENTRO DE TICKETS')}</button>`;
  if(t==='clientes')return `<button id="vf155CustomersMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir Clientes Pro">${vf159NavContent(t,'CLIENTES PRO')}</button>`;
  if(t==='premios')return `<button id="vf156PrizesMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir Premios Profesional V156">${vf159NavContent(t,'PREMIOS PRO')}</button>`;
  if(t==='limites')return `<button id="vf155LimitsMenuButton" type="button" class="${cls}" ${tabAttr} aria-label="Abrir Límites Pro">${vf159NavContent(t,'LÍMITES PRO')}</button>`;
  const label=t==='equipos'?'ACTIVAR EQUIPOS':lbl;
  return `<button type="button" class="${cls}" ${tabAttr} data-admin-tab="${vf152Esc(t)}">${vf159NavContent(t,label)}</button>`;
}
function vf157ShellSignature(nav,roleLabel,scopeHint){
  return JSON.stringify({
    build:ADMIN_BUILD_ID,
    userId:Number(state.user?.id||0),
    userName:String(state.user?.name||''),
    roleLabel:String(roleLabel||''),
    scopeHint:String(scopeHint||''),
    nav:[...nav]
  });
}
function vf157UpdateNavActive(){
  document.querySelectorAll('.nav button[data-vf-tab]').forEach(btn=>{
    const tab=String(btn.dataset.vfTab||'');
    btn.classList.toggle('on',tab===state.tab);
    // ACTIVAR EQUIPOS conserva su resaltado especial exactamente como antes.
    if(tab==='equipos')btn.classList.add('nav-highlight');
  });
}
function vf157AfterContentRender(scrollSnapshot){
  setTimeout(()=>{
    if(window.MultiDatePicker) MultiDatePicker.init(document.querySelector('.main')||document.getElementById('app'));
    if(state.tab==='usuarios'){
      toggleNewUserGrantsBox();
      if(state.highlightUserId)setTimeout(()=>document.getElementById('user-row-'+state.highlightUserId)?.scrollIntoView({behavior:'smooth',block:'center'}),80);
    }
    if(state.tab==='equipos'){restoreEquiposUiState();bindEquiposFocusGuard();updateEquiposPendingBanner()}
    if(state.tab==='lotuser'){const m=document.getElementById('lotUserMode')?.value||'all';setLotUserMode(m)}
    if(state.tab==='syncapk')setTimeout(vf155LoadRdStatus,40);
    if(state.tab==='seguridad')setTimeout(()=>{vfSecLoadStatus();vf245LoadWorkspaceAudit();vf260LoadFinalReadiness()},40);
    if(state.tab==='ajustes'&&isSuperAdmin())setTimeout(vf230LoadSettingsCards,50);
    if(state.tab==='ventasgeneral')setTimeout(()=>vf230LoadSalesPro(false),40);
    restoreAdminScroll(scrollSnapshot);
    const interaction=state._vf217Interaction;state._vf217Interaction=null;vf217RestoreInteraction(interaction);
  },0);
}
const VF_SUBADMIN_THEMES={
  violeta:{accent:'#a855f7',accent2:'#7c3aed',side:'#1b1030',main:'#120b22',card:'#21143a',soft:'#ede9fe'},
  esmeralda:{accent:'#10b981',accent2:'#047857',side:'#06251b',main:'#031a13',card:'#0b3023',soft:'#d1fae5'},
  naranja:{accent:'#f97316',accent2:'#c2410c',side:'#301407',main:'#211006',card:'#3b1a0a',soft:'#ffedd5'},
  petroleo:{accent:'#06b6d4',accent2:'#0e7490',side:'#06242c',main:'#041a20',card:'#0b303a',soft:'#cffafe'}
};
function normalizeAdminThemeClient(value){const key=String(value||'violeta').toLowerCase();return VF_SUBADMIN_THEMES[key]?key:'violeta'}
function ensureRoleThemeStyle(){
  if(document.getElementById('vf-subadmin-theme-v2'))return;
  const style=document.createElement('style');style.id='vf-subadmin-theme-v2';style.textContent=`
  body.vf-role-subadmin{background:var(--vf-sub-main)!important}
  body.vf-role-subadmin .side{background:linear-gradient(180deg,var(--vf-sub-side),#070b14)!important;border-right:2px solid var(--vf-sub-accent)!important;box-shadow:8px 0 28px rgba(0,0,0,.28)}
  body.vf-role-subadmin .main{background:radial-gradient(circle at top right,color-mix(in srgb,var(--vf-sub-accent) 12%,transparent),transparent 35%),var(--vf-sub-main)!important}
  body.vf-role-subadmin .card{border-color:color-mix(in srgb,var(--vf-sub-accent) 38%,#334155)!important;background:color-mix(in srgb,var(--vf-sub-card) 88%,#07111f)!important}
  body.vf-role-subadmin .btn:not(.danger){border-color:var(--vf-sub-accent)!important}
  body.vf-role-subadmin .btn:not(.ghost):not(.danger){background:linear-gradient(135deg,var(--vf-sub-accent),var(--vf-sub-accent2))!important;color:white!important}
  body.vf-role-subadmin .nav button.on{background:linear-gradient(90deg,var(--vf-sub-accent2),var(--vf-sub-accent))!important;color:white!important;border-color:var(--vf-sub-accent)!important}
  body.vf-role-subadmin .brand{color:var(--vf-sub-soft)!important}
  .vf-role-label{font-size:11px!important;line-height:1.15!important;display:inline-block;max-width:170px;overflow-wrap:anywhere;color:#cbd5e1}
  .nav button[data-vf-tab="subadmins"] .vf159-nav-label{font-size:10px!important;letter-spacing:-.15px;white-space:normal!important;overflow-wrap:anywhere;line-height:1.05}
  .vf-subadmin-session-banner{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--vf-sub-accent);border-radius:12px;margin:0 0 12px;background:color-mix(in srgb,var(--vf-sub-accent) 18%,#07111f);color:var(--vf-sub-soft);font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.4px}
  .vf-master-security-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,.75fr);gap:14px;align-items:start}
  .vf-subadmin-control-panel{border:2px solid #f59e0b!important;background:#241706!important}
  .vf-subadmin-control-panel h3{color:#fde68a!important}
  .vf-subadmin-control-panel .vf-service-group{padding:8px;border:1px solid #5b4214;border-radius:10px;background:#171005}
  @media(max-width:900px){.vf-master-security-grid{grid-template-columns:1fr}.vf-role-label{max-width:140px}}
  `;document.head.appendChild(style);
}
function applyRoleInterfaceTheme(){
  ensureRoleThemeStyle();
  const sub=isSubAdmin();
  document.body.classList.toggle('vf-role-subadmin',sub);
  document.body.classList.toggle('vf-role-master',isSuperAdmin());
  if(!sub){['--vf-sub-accent','--vf-sub-accent2','--vf-sub-side','--vf-sub-main','--vf-sub-card','--vf-sub-soft'].forEach(k=>document.body.style.removeProperty(k));return;}
  const key=normalizeAdminThemeClient(state.user?.adminTheme);
  const t=VF_SUBADMIN_THEMES[key];
  document.body.dataset.subadminTheme=key;
  document.body.style.setProperty('--vf-sub-accent',t.accent);
  document.body.style.setProperty('--vf-sub-accent2',t.accent2);
  document.body.style.setProperty('--vf-sub-side',t.side);
  document.body.style.setProperty('--vf-sub-main',t.main);
  document.body.style.setProperty('--vf-sub-card',t.card);
  document.body.style.setProperty('--vf-sub-soft',t.soft);
}
function subAdminSessionBannerHtml(){return isSubAdmin()?`<div class="vf-subadmin-session-banner"><span>◈ Panel Subadministrador</span><span>Solo sus bancas y movimientos autorizados</span></div>`:''}
/* LIZLOTTERY_WEB_UI_INTERNA_V2 */
function lizV2Esc(value){
  return String(value??'').replace(/[&<>"']/g,ch=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));
}

function lizV2Icon(tab){
  const icons={
    dashboard:'⌂',control:'◫',subadmins:'♙',seguridad:'◇',
    usuarios:'♙',lotuser:'◉',bancas:'▦',dispositivos:'▣',equipos:'▣',
    loterias:'◉',horarios:'◷',ventas:'◆',ventasgeneral:'◆',
    tickets:'▤',validar:'✓',premios:'★',resultados:'♛',fuentes:'⌁',
    monitoreo:'⌁',reportes:'▥',caja:'▰',cierre:'◫',auditoria:'◇',
    superpale:'∞',limites:'⌁',ticketdiseno:'✦',diseno:'✦',
    impresion:'▣',ajustes:'⚙',syncapk:'↻',compatibilidad:'▦'
  };
  return icons[tab]||'•';
}

function lizV2Label(tab){
  const labels={
    dashboard:'Inicio',
    control:'Centro de control',
    subadmins:'Subadministradores',
    seguridad:'Seguridad Master',
    usuarios:'Usuarios',
    lotuser:'Loterías por vendedor',
    bancas:'Bancas',
    dispositivos:'Dispositivos',
    equipos:'Activar equipos',
    loterias:'Loterías',
    horarios:'Horarios',
    ventas:'Ventas',
    ventasgeneral:'Ventas por banca',
    tickets:'Tickets',
    validar:'Validar tickets',
    premios:'Premios',
    resultados:'Resultados',
    fuentes:'Fuentes de resultados',
    monitoreo:'Monitoreo',
    reportes:'Reportes',
    caja:'Caja',
    cierre:'Cierre diario',
    auditoria:'Auditoría',
    superpale:'Súper Palé',
    limites:'Límites de venta',
    ticketdiseno:'Diseño del ticket',
    diseno:'Diseños visuales',
    impresion:'Impresión',
    ajustes:'Configuración',
    syncapk:'Sincronización APK',
    compatibilidad:'Compatibilidad'
  };
  return labels[tab]||String(tab||'').replace(/[_-]+/g,' ');
}

function lizV2PageTitle(content,tab){
  const match=String(content||'').match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if(match){
    const tmp=document.createElement('div');
    tmp.innerHTML=match[1];
    const text=String(tmp.textContent||'').replace(/\s+/g,' ').trim();
    if(text)return text.replace(/^[^\p{L}\p{N}]+/u,'').trim();
  }
  return lizV2Label(tab);
}

function lizV2PageSubtitle(tab){
  const subtitles={
    dashboard:'Resumen general de la actividad del sistema.',
    control:'Supervisa el estado operativo y los accesos.',
    subadmins:'Administra espacios, permisos y dispositivos asignados.',
    seguridad:'Controles exclusivos de protección del Administrador Master.',
    usuarios:'Gestiona usuarios, accesos, permisos y sesiones.',
    lotuser:'Define las loterías disponibles para cada vendedor.',
    bancas:'Organiza sucursales, responsables y configuraciones.',
    dispositivos:'Revisa dispositivos registrados, estados y asignaciones.',
    equipos:'Autoriza y asigna los dispositivos que solicitan acceso.',
    loterias:'Administra loterías, sorteos y disponibilidad.',
    horarios:'Configura horarios de operación y cierre.',
    ventas:'Consulta y administra las operaciones de venta.',
    ventasgeneral:'Analiza las ventas por banca y usuario.',
    tickets:'Consulta, valida y gestiona los tickets.',
    validar:'Confirma el estado y autenticidad de los tickets.',
    premios:'Gestiona premios, pagos y pendientes.',
    resultados:'Administra y publica resultados de loterías.',
    fuentes:'Configura fuentes oficiales y de respaldo.',
    monitoreo:'Observa ventas, tickets y actividad en tiempo real.',
    reportes:'Genera reportes claros para la toma de decisiones.',
    caja:'Controla aperturas, cierres y movimientos de caja.',
    cierre:'Revisa y crea cierres operativos diarios.',
    auditoria:'Consulta acciones y eventos importantes del sistema.',
    superpale:'Configura combinaciones y reglas de Súper Palé.',
    limites:'Define límites por lotería, jugada y monto.',
    ticketdiseno:'Personaliza la presentación del ticket impreso.',
    diseno:'Administra las opciones visuales permitidas.',
    impresion:'Configura impresoras y preferencias de impresión.',
    ajustes:'Ajusta el comportamiento general del sistema.',
    syncapk:'Supervisa la sincronización entre servidor y APK.',
    compatibilidad:'Revisa dispositivos y plataformas compatibles.'
  };
  return subtitles[tab]||'Gestión administrativa del sistema LIZ.';
}

function lizV2CleanPageContent(content){
  return String(content||'').replace(/<h1[^>]*>[\s\S]*?<\/h1>/i,'').trim();
}

function lizV2GroupForTab(tab){
  const groups={
    dashboard:'Panel',control:'Panel',subadmins:'Panel',seguridad:'Panel',
    usuarios:'Personal',lotuser:'Personal',
    bancas:'Operación',dispositivos:'Operación',equipos:'Operación',
    loterias:'Operación',horarios:'Operación',compatibilidad:'Operación',
    ventas:'Ventas',ventasgeneral:'Ventas',tickets:'Ventas',validar:'Ventas',premios:'Ventas',
    resultados:'Resultados',fuentes:'Resultados',
    monitoreo:'Reportes',reportes:'Reportes',caja:'Reportes',cierre:'Reportes',
    auditoria:'Sistema',syncapk:'Sistema',
    superpale:'Configuración',limites:'Configuración',ticketdiseno:'Configuración',
    diseno:'Configuración',impresion:'Configuración',ajustes:'Configuración'
  };
  return groups[tab]||'Más';
}

function lizV2NavHtml(nav){
  const order=['Panel','Personal','Operación','Ventas','Resultados','Reportes','Sistema','Configuración','Más'];
  const byGroup={};
  nav.forEach(tab=>{
    const group=lizV2GroupForTab(tab);
    (byGroup[group]||(byGroup[group]=[])).push(tab);
  });

  return order.filter(group=>byGroup[group]?.length).map(group=>`
    <section class="liz-v2-nav-group" data-group="${lizV2Esc(group)}">
      <div class="liz-v2-nav-caption">${lizV2Esc(group)}</div>
      <div class="liz-v2-nav-list">
        ${byGroup[group].map(tab=>`
          <button type="button"
            class="liz-v2-nav-item ${state.tab===tab?'is-active':''}"
            data-liz-tab="${lizV2Esc(tab)}"
            onclick="go('${String(tab).replace(/'/g,"\\'")}');lizV2ToggleSidebar(false)">
            <span class="liz-v2-nav-icon" aria-hidden="true">${lizV2Icon(tab)}</span>
            <span class="liz-v2-nav-label">${lizV2Esc(lizV2Label(tab))}</span>
            <span class="liz-v2-nav-arrow" aria-hidden="true">›</span>
          </button>`).join('')}
      </div>
    </section>`).join('');
}

function lizV2ClockText(){
  try{
    return new Intl.DateTimeFormat('es-DO',{
      hour:'numeric',minute:'2-digit',hour12:true
    }).format(new Date());
  }catch{
    return new Date().toLocaleTimeString();
  }
}

function lizV2DateText(){
  try{
    return new Intl.DateTimeFormat('es-DO',{
      day:'2-digit',month:'long',year:'numeric'
    }).format(new Date());
  }catch{
    return new Date().toLocaleDateString();
  }
}

function lizV2UpdateClock(){
  const time=document.querySelector('[data-liz-clock]');
  const date=document.querySelector('[data-liz-date]');
  if(time)time.textContent=lizV2ClockText();
  if(date)date.textContent=lizV2DateText();
}

function lizV2EnsureClock(){
  lizV2UpdateClock();
  if(window.__lizV2ClockTimer)return;
  window.__lizV2ClockTimer=setInterval(lizV2UpdateClock,30000);
}

function lizV2ToggleSidebar(force){
  const open=typeof force==='boolean'?force:!document.body.classList.contains('liz-v2-sidebar-open');
  document.body.classList.toggle('liz-v2-sidebar-open',open);
}

function lizV2EnhancePage(main){
  if(!main)return;

  main.querySelectorAll('.card').forEach(card=>{
    card.classList.add('liz-v2-content-card');
  });

  main.querySelectorAll('table').forEach(table=>{
    table.classList.add('liz-v2-data-table');
    if(!table.parentElement?.classList.contains('liz-v2-table-scroll')){
      const wrapper=document.createElement('div');
      wrapper.className='liz-v2-table-scroll';
      table.parentNode.insertBefore(wrapper,table);
      wrapper.appendChild(table);
    }
  });

  main.querySelectorAll('input,select,textarea').forEach(control=>{
    control.classList.add('liz-v2-form-control');
  });

  main.querySelectorAll('button').forEach(button=>{
    if(button.closest('.liz-v2-topbar')||button.closest('.liz-v2-sidebar'))return;
    button.classList.add('liz-v2-action-control');
  });

  main.querySelectorAll('.grid').forEach(grid=>{
    grid.classList.add('liz-v2-content-grid');
  });

  main.querySelectorAll('[style*="background:#2a2410"],[style*="background:#2a1215"],[style*="background:#241b08"],[style*="background:#0b2118"],[style*="background:#1a1608"],[style*="background:#1a0d0f"],[style*="background:#0f2c1b"],[style*="background:#241706"],[style*="background:#171005"],[style*="background:#1b1030"],[style*="background:#0f2a1a"]').forEach(node=>{
    node.classList.add('liz-v2-neutralized-panel');
  });
}

window.lizV2ToggleSidebar=lizV2ToggleSidebar;

function layout(content){
  document.body.classList.remove("liz-v2-auth-mode");
  document.body.classList.add("liz-v2-admin-mode");

  if(typeof applyRoleInterfaceTheme==='function')applyRoleInterfaceTheme();
  if(typeof vf184EnsureCompleteUiStyle==='function')vf184EnsureCompleteUiStyle();

  content=(typeof subAdminSessionBannerHtml==='function'?subAdminSessionBannerHtml():'')+String(content||'');

  const existingSide=document.querySelector('.liz-v2-sidebar');
  const scrollSnapshot=state._resetScrollOnNextRender
    ? {windowY:0,mainY:0,sideY:Number(existingSide?.scrollTop||0)}
    : (typeof captureAdminScroll==='function'
        ? captureAdminScroll()
        : {windowY:window.scrollY||0,mainY:0,sideY:Number(existingSide?.scrollTop||0)});

  state._resetScrollOnNextRender=false;

  const superOnly=new Set(['ajustes','subadmins','seguridad']);
  const nav=(ADMIN_NAV_TABS||[]).filter(tab=>
    isSuperAdmin()?true:(!superOnly.has(tab)&&hasAdminTab(tab))
  );

  const roleLabel=String(state.role?.name||'Administrador');
  const userName=String(state.user?.name||state.user?.username||'Usuario');
  const userInitial=(userName.trim().charAt(0)||'U').toUpperCase();
  const pageTitle=lizV2PageTitle(content,state.tab);
  const pageSubtitle=lizV2PageSubtitle(state.tab);
  const pageBody=lizV2CleanPageContent(content);
  const signature=[
    nav.join('|'),
    state.user?.id||'',
    state.role?.id||state.role?.name||'',
    'LIZ-INTERNAL-V2'
  ].join('::');

  const app=document.getElementById('app');
  let shell=app?.querySelector('.liz-v2-admin-shell');
  let side=shell?.querySelector('.liz-v2-sidebar');
  let main=shell?.querySelector('.liz-v2-admin-main');
  let page=shell?.querySelector('.liz-v2-page-content');

  const stable=!!(
    shell&&side&&main&&page&&
    shell.dataset.lizShellSignature===signature
  );

  const topbar=`
    <header class="liz-v2-topbar">
      <div class="liz-v2-topbar-start">
        <button type="button" class="liz-v2-menu-toggle" onclick="lizV2ToggleSidebar()" aria-label="Abrir menú">☰</button>
        <div class="liz-v2-page-heading">
          <span class="liz-v2-page-eyebrow">Panel administrativo</span>
          <h1>${lizV2Esc(pageTitle)}</h1>
          <p>${lizV2Esc(pageSubtitle)}</p>
        </div>
      </div>
      <div class="liz-v2-topbar-end">
        <div class="liz-v2-date-block">
          <span class="liz-v2-time" data-liz-clock>${lizV2Esc(lizV2ClockText())}</span>
          <span class="liz-v2-date" data-liz-date>${lizV2Esc(lizV2DateText())}</span>
        </div>
        <div class="liz-v2-user-chip">
          <span class="liz-v2-user-avatar">${lizV2Esc(userInitial)}</span>
          <span class="liz-v2-user-copy">
            <strong>${lizV2Esc(userName)}</strong>
            <small>${lizV2Esc(roleLabel)}${isSuperAdmin()?' · Master':(isSubAdmin()?' · Espacio propio':'')}</small>
          </span>
        </div>
      </div>
    </header>`;

  if(!stable){
    el(`
      <div class="liz-v2-admin-shell" data-liz-shell-signature="${lizV2Esc(signature)}">
        <button type="button" class="liz-v2-mobile-backdrop" onclick="lizV2ToggleSidebar(false)" aria-label="Cerrar menú"></button>

        <aside class="liz-v2-sidebar">
          <div class="liz-v2-admin-brand">
            <span class="liz-v2-admin-brand-symbol" aria-hidden="true">
              <i></i><i></i><i></i><i></i>
            </span>
            <span class="liz-v2-admin-brand-copy">
              <strong>LIZ</strong>
              <small>Sistema de Loterías Dominicanas</small>
            </span>
          </div>

          <div class="liz-v2-sidebar-profile">
            <span class="liz-v2-sidebar-avatar">${lizV2Esc(userInitial)}</span>
            <span>
              <strong>${lizV2Esc(userName)}</strong>
              <small>${lizV2Esc(roleLabel)}</small>
            </span>
          </div>

          <nav class="liz-v2-sidebar-nav" aria-label="Navegación principal">
            ${lizV2NavHtml(nav)}
          </nav>

          <a class="liz-v2-support-card" href="https://wa.me/18292705829" target="_blank" rel="noopener noreferrer">
            <span class="liz-v2-support-badge">WA</span>
            <span><strong>Soporte por WhatsApp</strong><small>¿Necesitas ayuda?</small></span>
            <span aria-hidden="true">›</span>
          </a>

          <div class="liz-v2-sidebar-actions">
            <button type="button" class="liz-v2-open-pos" onclick="location.href='/pos'">
              <span aria-hidden="true">▣</span> Abrir POS
            </button>
            <button type="button" class="liz-v2-logout" onclick="logout()">
              <span aria-hidden="true">↪</span> Cerrar sesión
            </button>
          </div>
        </aside>

        <main class="liz-v2-admin-main tab-${lizV2Esc(state.tab)}">
          ${topbar}
          <section class="liz-v2-page-scroll">
            <div class="liz-v2-page-content">${pageBody}</div>
          </section>
        </main>
      </div>`);

    shell=document.querySelector('.liz-v2-admin-shell');
    side=shell?.querySelector('.liz-v2-sidebar');
    main=shell?.querySelector('.liz-v2-admin-main');
    page=shell?.querySelector('.liz-v2-page-content');
  }else{
    main.className='liz-v2-admin-main tab-'+String(state.tab||'dashboard');
    const oldTopbar=main.querySelector('.liz-v2-topbar');
    if(oldTopbar)oldTopbar.outerHTML=topbar;
    page.innerHTML=pageBody;

    side.querySelectorAll('.liz-v2-nav-item').forEach(button=>{
      button.classList.toggle('is-active',button.dataset.lizTab===state.tab);
    });
  }

  requestAnimationFrame(()=>{
    lizV2EnhancePage(main);
    lizV2EnsureClock();

    if(typeof restoreAdminScroll==='function'){
      try{restoreAdminScroll(scrollSnapshot)}catch{}
    }else{
      if(side)side.scrollTop=Number(scrollSnapshot?.sideY||0);
      window.scrollTo(0,Number(scrollSnapshot?.windowY||0));
    }
  });
}
function isSuperAdmin(){const r=state.role||{};return (r.permissions||[]).includes('*')||Number(state.user?.roleId)===1||String(r.code||'').toLowerCase()==='admin'}
function isSubAdmin(){if(isSuperAdmin())return false;return Number(state.user?.roleId)===3||String(state.role?.code||'').toLowerCase()==='subadmin'}
function effectiveAdminPerms(){if(isSuperAdmin())return['*']; if(isSubAdmin())return Array.isArray(state.user?.adminGrants)?state.user.adminGrants:[]; return state.role?.permissions||[]}
function effectiveAdminServiceKeys(){if(isSuperAdmin())return['*'];if(!isSubAdmin())return[];const list=Array.isArray(state.user?.adminServiceKeys)?state.user.adminServiceKeys:[];if(list.length)return list;const perms=new Set(effectiveAdminPerms());return (state.adminServiceDefs||[]).filter(d=>!d.masterOnly&&perms.has(d.perm)).map(d=>d.key)}
function canRepairRegisteredDevices(){return isSuperAdmin()||(isSubAdmin()&&effectiveAdminServiceKeys().includes('devices_repair'))}
function hasAdminPerm(perm){const p=effectiveAdminPerms(); if(p.includes('*'))return true; return p.includes(perm)}
function hasAdminTab(tab){if(isSuperAdmin())return true;if(isSubAdmin()){const def=(state.adminServiceDefs||[]).find(d=>d.tab===tab);return !!def&&effectiveAdminServiceKeys().includes(def.key)}const p=adminTabPermMap[tab]; if(!p)return false; return hasAdminPerm(p)}
const adminTabPermMap={dashboard:'dashboard:read',subadmins:'*',seguridad:'*',equipos:'users:read',control:'devices:read',usuarios:'users:read',lotuser:'users:update',superpale:'settings:update',roles:'roles:read',bancas:'branches:read',dispositivos:'devices:read',loterias:'lotteries:read',horarios:'schedules:read',ventas:'sales:create',ventasgeneral:'reports:read',tickets:'tickets:read',validar:'tickets:read',clientes:'users:read',resultados:'results:read',fuentes:'resultSources:read',premios:'tickets:pay',monitoreo:'reports:read',caja:'payments:read',cierre:'reports:read',reportes:'reports:read',auditoria:'audit:read',impresion:'printers:read',ticketdiseno:'settings:update',compatibilidad:'devices:read',syncapk:'sync:admin',limites:'settings:update',diseno:'settings:update',ajustes:'settings:update'};
const LIVE_DEVICE_TABS=['dispositivos','control','dashboard','equipos'];
function assignableRoles(roles){return (roles||[]).filter(r=>{if(isSuperAdmin())return Number(r.id)===2||Number(r.id)===3;return Number(r.id)===2})}
function canManageUserRow(u){if(Number(u?.id)===1)return isSuperAdmin(); if(isSuperAdmin())return true; if(isSubAdmin())return Number(u?.roleId)===2&&Number(u?.managedByUserId)===Number(state.user?.id); return false}
function isSubAdminUser(u){return Number(u?.roleId)===3||String((state.data?.roles||[]).find(r=>Number(r.id)===Number(u?.roleId))?.code||'').toLowerCase()==='subadmin'}
function adminGrantsFormHtml(prefix,selectedKeys){
  const defs=state.adminServiceDefs||[];
  const currentUser=(state.data?.users||[]).find(u=>String('u'+u.id)===String(prefix));
  let keys=Array.isArray(selectedKeys)?selectedKeys:[];
  if(!keys.length&&Array.isArray(currentUser?.adminServiceKeys))keys=currentUser.adminServiceKeys;
  if(!keys.length){const legacy=new Set(currentUser?.adminGrants||[]);keys=defs.filter(d=>!d.masterOnly&&legacy.has(d.perm)).map(d=>d.key)}
  if(!keys.length&&prefix==='newUser')keys=defs.filter(d=>!d.masterOnly&&d.defaultEnabled!==false).map(d=>d.key);
  const sel=new Set(keys.map(String));
  const groups={};
  defs.filter(d=>!d.masterOnly&&d.key).forEach(d=>{(groups[d.group]||(groups[d.group]=[])).push(d)});
  return `<div id="${prefix}GrantsBox" class="card vf-subadmin-control-panel" style="grid-column:1/-1;margin-top:4px"><h3>🔒 Control y restricciones del subadministrador</h3><p class="small">Este panel solo lo controla el Master. Las opciones desmarcadas desaparecen del menú y el servidor bloquea el acceso directo.</p>${Object.entries(groups).map(([g,items])=>`<div class="vf-service-group" style="margin-top:8px"><b class="small">${g}</b><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:5px;margin-top:5px">${items.map(d=>`<label class="small"><input type="checkbox" class="${prefix}GrantChk" data-service="${d.key}" ${sel.has(d.key)?'checked':''}> ${d.label}</label>`).join('')}</div></div>`).join('')}<div style="margin-top:10px"><button type="button" class="btn smallbtn" onclick="applyFullSubAdminPanel('${prefix}')">Panel completo</button> <button type="button" class="btn ghost smallbtn" onclick="toggleAllGrants('${prefix}',true)">Permitir todo</button> <button type="button" class="btn ghost smallbtn" onclick="toggleAllGrants('${prefix}',false)">Bloquear todo</button></div><p class="small" style="margin-top:8px;color:#fbbf24">El subadministrador no puede cambiar estas restricciones.</p></div>`;
}
function readGrantsFromForm(prefix){
  return [...document.querySelectorAll('.'+prefix+'GrantChk')].filter(el=>el.checked).map(el=>el.getAttribute('data-service')).filter(Boolean);
}
function fullSubAdminGrantList(){return [...new Set((state.adminServiceDefs||[]).filter(d=>!d.masterOnly&&d.perm&&d.perm!=='*').map(d=>d.key))]}
function applyFullSubAdminPanel(prefix){const full=new Set(fullSubAdminGrantList());document.querySelectorAll('.'+prefix+'GrantChk').forEach(el=>{el.checked=full.has(el.getAttribute('data-service'))})}
function subAdminSummaryMoney(n){return 'RD$ '+Number(n||0).toLocaleString('es-DO',{minimumFractionDigits:0,maximumFractionDigits:2})}
async function loadSubAdminOverview(id){
  const r=await api('/api/master/subadmins/'+id+'/overview?_='+Date.now());
  if(!r.ok)return alert(r.message||'No se pudo abrir el territorio');
  state.subadminOverview=r.data;
  render();
}
function closeSubAdminOverview(){state.subadminOverview=null;render()}
function subAdminTerritoryHtml(){
  if(!isSuperAdmin())return '<div class="card">Esta sección no está disponible para su perfil.</div>';
  const all=(state.data?.users||[]).filter(isSubAdminUser);
  const selected=state.subadminOverview;
  if(selected){
    const s=selected.summary||{},u=selected.subadmin||{};
    const branchRows=(selected.branches||[]).map(b=>`<tr><td><b>${vf152Esc(b.name||'')}</b></td><td>${vf152Esc(b.code||'—')}</td><td>${b.active===false?'Bloqueada':'Activa'}</td><td>${vf152Esc(b.phone||'—')}</td></tr>`).join('')||'<tr><td colspan="4">Sin bancas.</td></tr>';
    const userRows=(selected.users||[]).filter(x=>Number(x.id)!==Number(u.id)).map(x=>`<tr><td>${vf152Esc(x.name||'')}</td><td>${vf152Esc(x.username||'')}</td><td>${Number(x.roleId)===2?'Vendedor':'Rol '+x.roleId}</td><td>${x.active!==false&&!x.blocked?'Activo':'Bloqueado'}</td></tr>`).join('')||'<tr><td colspan="4">Sin vendedores.</td></tr>';
    const movementRows=(selected.recentMovements||[]).map(m=>`<tr><td>${fmtDt(m.createdAt)}</td><td>${vf152Esc(m.type||'')}</td><td>${vf152Esc(m.detail||'')}</td><td>${vf152Esc((selected.branches||[]).find(b=>Number(b.id)===Number(m.branchId))?.name||'—')}</td></tr>`).join('')||'<tr><td colspan="4">Sin movimientos.</td></tr>';
    return `<h1>Territorio de ${vf152Esc(u.name||u.username||'Subadministrador')}</h1><div class="row"><button class="btn ghost" onclick="closeSubAdminOverview()">← Volver</button><button class="btn" onclick="state.highlightUserId=${Number(u.id)||0};go('usuarios')">Editar permisos y límites</button><button class="btn ghost" onclick="go('bancas')">Ver todas las bancas</button></div><div class="grid"><div class="card"><div class="small">Bancas</div><div class="kpi">${Number(s.branches||0)}</div></div><div class="card"><div class="small">Usuarios / cupo Master</div><div class="kpi">${Number(s.vendors||0)} / ${selected.userDeviceQuota?.unlimited?'∞':Number(selected.userDeviceQuota?.limit||0)}</div></div><div class="card"><div class="small">Dispositivos registrados</div><div class="kpi">${Number(selected.userDeviceQuota?.registeredDevices||s.devices||0)} / ${selected.deviceLimit<0?'∞':selected.deviceLimit}</div></div><div class="card"><div class="small">Tickets</div><div class="kpi">${Number(s.tickets||0)}</div></div><div class="card"><div class="small">Vendido</div><div class="kpi">${subAdminSummaryMoney(s.sold)}</div></div><div class="card"><div class="small">Neto</div><div class="kpi">${subAdminSummaryMoney(s.net)}</div></div></div><div class="card"><h2>Bancas registradas</h2><div style="overflow:auto"><table class="table"><tr><th>Banca</th><th>Código</th><th>Estado</th><th>Teléfono</th></tr>${branchRows}</table></div></div><div class="card"><h2>Personal del territorio</h2><div style="overflow:auto"><table class="table"><tr><th>Nombre</th><th>Usuario</th><th>Tipo</th><th>Estado</th></tr>${userRows}</table></div></div><div class="card"><h2>Movimientos recientes</h2><div style="overflow:auto"><table class="table"><tr><th>Fecha</th><th>Tipo</th><th>Detalle</th><th>Banca</th></tr>${movementRows}</table></div></div>`;
  }
  const rows=all.map(u=>{
    const branchCount=(state.data?.branches||[]).filter(b=>Number(b.managedByUserId)===Number(u.id)||(u.branchIds||[]).map(Number).includes(Number(b.id))).length;
    const vendorCount=(state.data?.users||[]).filter(x=>Number(x.managedByUserId)===Number(u.id)&&Number(x.roleId)===2).length;
    const deviceCount=(state.data?.devices||[]).filter(d=>{const vendor=(state.data?.users||[]).find(x=>Number(x.id)===Number(d.userId));const branch=(state.data?.branches||[]).find(b=>Number(b.id)===Number(d.branchId));return Number(vendor?.managedByUserId)===Number(u.id)||Number(branch?.managedByUserId)===Number(u.id)}).length;
    return `<tr><td><b>${vf152Esc(u.name||'')}</b><br><span class="small">${vf152Esc(u.username||'')}</span></td><td>${branchCount}</td><td>${vendorCount}</td><td>${deviceCount}</td><td>${normalizedDeviceLimitValue(u.deviceLimit)<0?'Ilimitado':normalizedDeviceLimitValue(u.deviceLimit)}</td><td>${vf152Esc(vf183DesignName(u.adminDesignId||'sub-violeta'))}</td><td>${u.active!==false&&!u.blocked?'<span style="color:#22c55e">Activo</span>':'<span style="color:#ef4444">Bloqueado</span>'}</td><td><button class="btn smallbtn" onclick="loadSubAdminOverview(${u.id})">Abrir territorio</button><button class="btn smallbtn ghost" onclick="state.highlightUserId=${u.id};go('usuarios')">Permisos</button></td></tr>`;
  }).join('')||'<tr><td colspan="8">No hay subadministradores creados.</td></tr>';
  return `<h1>Subadministradores</h1><p class="small">Control jerárquico del Master. Desde aquí puede ver las bancas, vendedores, dispositivos, ventas, caja, auditoría y movimientos de cada territorio.</p><div class="card"><div style="overflow:auto"><table class="table"><tr><th>Subadministrador</th><th>Bancas</th><th>Vendedores</th><th>Dispositivos</th><th>Límite</th><th>Diseño</th><th>Estado</th><th>Acciones</th></tr>${rows}</table></div></div>`;
}
function normalizedDeviceLimitValue(value){const n=Math.floor(Number(value));return Number.isFinite(n)?Math.max(-1,n):-1}
function subAdminThemeFormHtml(prefix,user={},withButton=true){
  const value=normalizeAdminThemeClient(user.adminTheme||'violeta');
  const options=[['violeta','Violeta'],['esmeralda','Esmeralda'],['naranja','Naranja'],['petroleo','Azul petróleo']];
  return `<div class="card" style="grid-column:1/-1;border-color:#a855f7;margin-top:8px;background:#1b1030"><h3 style="color:#e9d5ff">Color de la interfaz</h3><p class="small">El color identifica visualmente este panel y lo diferencia del Administrador Master.</p><select id="${prefix}AdminTheme" class="inp" style="max-width:240px">${options.map(([k,l])=>`<option value="${k}" ${value===k?'selected':''}>${l}</option>`).join('')}</select>${withButton?` <button type="button" class="btn smallbtn" onclick="saveSubAdminTheme(${Number(user.id)||0},'${prefix}')">Guardar color</button>`:''}</div>`;
}
function readSubAdminTheme(prefix){return normalizeAdminThemeClient(document.getElementById(prefix+'AdminTheme')?.value)}
function subAdminDeviceLimitFormHtml(prefix,user={},withButton=true){
  const value=normalizedDeviceLimitValue(user.deviceLimit);
  return `<div class="card" style="grid-column:1/-1;border-color:#f59e0b;margin-top:8px;background:#241b08"><h3 style="color:#fde68a">Cupo de usuarios y dispositivos</h3><p class="small">El Master autoriza directamente cuántos usuarios y cuántos dispositivos puede administrar este subadministrador. <b>No necesita registrar un dispositivo antes de crear el usuario.</b> Los equipos se registran y se asignan después. Use <b>-1</b> para ilimitado, <b>0</b> para ninguno o un número positivo.</p><input id="${prefix}DeviceLimit" class="inp" type="number" min="-1" step="1" value="${value}" style="max-width:220px">${withButton?`<button type="button" class="btn smallbtn" style="margin-left:6px" onclick="saveSubAdminDeviceLimit(${Number(user.id)||0},'${prefix}')">Guardar cupo</button>`:''}<div class="small" style="margin-top:6px">Cupo actual: <b>${value<0?'Ilimitado':value+' usuario(s) y '+value+' dispositivo(s)'}</b></div></div>`;
}
function readSubAdminDeviceLimit(prefix){return normalizedDeviceLimitValue(document.getElementById(prefix+'DeviceLimit')?.value)}
function deviceLimitPolicyHtml(){
  const p=state.deviceLimitPolicy;
  if(!p)return '';
  if(p.role==='master'||p.unlimited)return `<div class="card" style="border-color:#22c55e;background:#0b2118"><b style="color:#86efac">Cupo de dispositivos: ILIMITADO</b><div class="small">${p.role==='master'?'Administrador principal sin límite.':'Este sub-administrador tiene cupo ilimitado.'} Activos contabilizados: ${Number(p.used||0)}.</div></div>`;
  return `<div class="card" style="border-color:${Number(p.remaining||0)>0?'#f59e0b':'#ef4444'};background:#241b08"><b style="color:#fde68a">Cupo del sub-administrador: ${Number(p.used||0)} / ${Number(p.limit||0)}</b><div class="small">Disponibles: <b>${Number(p.remaining||0)}</b>. El servidor bloquea equipos adicionales.</div></div>`;
}
function subAdminUserDeviceQuota(d=state.data||{}){
  if(!isSubAdmin())return null;
  return d?.limits?.userDeviceQuota||d?.limits?.users||d?.limits?.vendors||null;
}
function subAdminCanCreateVendor(d=state.data||{}){
  if(!isSubAdmin())return true;
  const q=subAdminUserDeviceQuota(d);
  return !!q&&(q.unlimited===true||Number(q.remaining||0)>0);
}
function subAdminUserDeviceQuotaMessage(d=state.data||{}){
  const q=subAdminUserDeviceQuota(d);
  if(!q)return 'No se pudo consultar el cupo de usuarios de este espacio.';
  if(q.unlimited===true)return `Cupo ilimitado · Usuarios creados: ${Number(q.used||0)}.`;
  return `Usuarios creados: ${Number(q.used||0)} · Cupo total: ${Number(q.limit||0)} · Disponibles: ${Number(q.remaining||0)}.`;
}
function subAdminUserDeviceQuotaCardHtml(d=state.data||{}){
  if(!isSubAdmin())return '';
  const q=subAdminUserDeviceQuota(d);
  if(!q)return `<div class="card" style="border:2px solid #ef4444;background:#2b1116"><h2 style="margin-bottom:6px">👥 Cupo de usuarios</h2><p class="small" style="color:#fecaca">No se pudo consultar el cupo de este espacio. Recargue la página.</p></div>`;

  const unlimited=q.unlimited===true;
  const remaining=unlimited?null:Number(q.remaining||0);
  const over=!!q.overLimit;
  const available=unlimited||remaining>0;
  const color=over||!available?'#ef4444':'#22c55e';
  const limitText=unlimited?'Ilimitado':String(Number(q.limit||0));
  const remainingText=unlimited?'Ilimitado':String(remaining);
  const status=over
    ?'Tiene más usuarios que el cupo actual. No se eliminará ninguno automáticamente, pero se bloquearán nuevas creaciones hasta aumentar el cupo o eliminar una cuenta.'
    :available
      ?'Puede crear usuarios ahora. Los dispositivos pueden registrarse y asignarse después.'
      :'Alcanzó el cupo disponible. Elimine un usuario o solicite una ampliación del cupo.';

  return `<div class="card" style="border:2px solid ${color};background:${over||!available?'#2b1116':'#0b2118'}"><h2 style="margin-bottom:6px">👥 Cupo de usuarios</h2><div class="grid"><div><span class="small">Usuarios creados</span><div class="kpi">${Number(q.used||0)}</div></div><div><span class="small">Cupo total</span><div class="kpi">${limitText}</div></div><div><span class="small">Cupos disponibles</span><div class="kpi">${remainingText}</div></div><div><span class="small">Dispositivos registrados</span><div class="kpi">${Number(q.registeredDevices||0)}</div></div></div><p class="small" style="margin:8px 0 0;color:${over||!available?'#fecaca':'#bbf7d0'}">${status}</p></div>`;
}
function toggleAllGrants(prefix,on){document.querySelectorAll('.'+prefix+'GrantChk').forEach(el=>{el.checked=!!on})}
function toggleNewUserGrantsBox(){const roleEl=document.getElementById('newUserRole'); const box=document.getElementById('newUserGrantsBox'); if(!box||!roleEl)return; box.style.display=Number(roleEl.value)===3?'block':'none'}
function userPermColumnHtml(u,d){
  const mp=u.modulePermissions||{};
  if(isSubAdminUser(u)&&isSuperAdmin()) return adminGrantsFormHtml('u'+u.id,u.adminServiceKeys||[])+subAdminDeviceLimitFormHtml('u'+u.id,u,true)+subAdminThemeFormHtml('u'+u.id,u,true);
  if(!canManageUserRow(u)) return '<span class="small">—</span>';
  return granularPermHtml(u.id,mp)+superPaleUserHtml(u.id,u,d.lotteries);
}
function isVendorUser(u){return Number(u?.roleId)===2}
function userDevices(u,d){return (d.devices||[]).filter(x=>Number(x.userId)===Number(u.id))}
function adminServerUrl(){
  const h=window.location.hostname||'localhost';
  const port=window.location.port||(window.location.protocol==='https:'?'443':'3000');
  if((port==='443'&&window.location.protocol==='https:')||(port==='80'&&window.location.protocol==='http:'&&!window.location.port)) return window.location.protocol+'//'+h+':3000';
  return 'http://'+h+':'+port;
}
function vendorApkStatus(u,d){
  if(!isVendorUser(u)) return {key:'na',label:'—',cls:'status-off'};
  if(u.blocked||u.active===false) return {key:'blocked',label:'🚫 Sin acceso',cls:'status-block'};
  const devs=userDevices(u,d);
  const active=devs.find(x=>x.activatedAt&&x.linked!==false);
  if(active){
    const live=(state.liveDevices||d.devices||[]).find(x=>Number(x.id)===Number(active.id));
    if(live&&(live.wsOnline||live.seenOnline)) return {key:'live',label:'✅ Conectado al POS',cls:'status-ok',dev:active};
    return {key:'active',label:'✅ Activado (offline)',cls:'status-ok',dev:active};
  }
  const pending=devs.find(x=>!(x.activatedAt&&x.linked!==false));
  if(pending){
    if(pending.authorized===false) return {key:'auth',label:'⏳ Falta autorizar equipo',cls:'status-wait',dev:pending};
    return {key:'pending',label:'⏳ Falta conectar en Sunmi',cls:'status-wait',dev:pending};
  }
  return {key:'nodev',label:'⏳ Instale APK en Sunmi',cls:'status-wait'};
}
function vendorApkStatusBadge(u,d){const s=vendorApkStatus(u,d); return `<span class="status-pill ${s.cls}">${s.label}</span>`;}
function vendorAccessBundleText(u,password){
  return ['Usuario: '+(u?.username||''),'Contraseña: '+(password||'(la que usted puso)'),'','El servidor está configurado internamente y no puede cambiarse desde el equipo.'].join('\n');
}
function vendorDeviceActionsHtml(u,d){
  const devs=userDevices(u,d);
  if(!devs.length){
    return `<div class="vendor-device-actions" style="margin-top:10px;padding-top:10px;border-top:1px solid #334155">
      <span class="small" style="color:#94a3b8">📱 Sin Sunmi asignado</span>
      <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">
        <button type="button" class="btn" onclick="assignPendingDeviceToVendor(${u.id})">➕ Asignar equipo Sunmi</button>
      </div>
    </div>`;
  }
  const codes=devs.map(x=>x.code).join(', ');
  return `<div class="vendor-device-actions" style="margin-top:10px;padding-top:10px;border-top:1px solid #334155">
    <span class="small"><b>📱 Equipo Sunmi</b></span>
    ${devs.map(dv=>{
      const ec=deviceEnrollmentCode(dv);
      return `<div class="small" style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><b>${dv.code}</b>${ec?` · ID: <span style="color:#86efac;font-family:monospace">${ec}</span>`:''}</div>`;
    }).join('')}
    <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">
      <button type="button" class="btn ghost danger" onclick="removeVendorDevice(${u.id})">🗑️ Eliminar Sunmi</button>
      <button type="button" class="btn ghost" onclick="replaceVendorDevice(${u.id})">🔄 Cambiar Sunmi</button>
      <button type="button" class="btn ghost" onclick="assignPendingDeviceToVendor(${u.id})">➕ Asignar otro</button>
    </div>
    <p class="small" style="margin:6px 0 0;color:#64748b">Quitar/Cambiar solo libera el equipo — el vendedor <b>${u.username}</b> no se borra.</p>
  </div>`;
}
function vendorSimpleListHtml(d){
  const vendors=vf151Array(d.users).filter(u=>isVendorUser(u)&&canManageUserRow(u));
  if(!vendors.length) return `<p class="small">Aún no hay vendedores. Créelos en el menú <button type="button" class="btn smallbtn" onclick="go('usuarios')">USUARIOS</button>.</p>`;
  return vendors.map(u=>{
    const st=vendorApkStatus(u,d);
    const dev=st.dev||userDevices(u,d)[0];
    const branch=(d.branches.find(b=>Number(b.id)===Number(u.branchId||(u.branchIds||[])[0]))||{}).name||'Banca';
    return `<div class="vendor-simple-card" id="user-row-${u.id}">
      <div class="meta">
        <b style="font-size:17px">${u.name}</b> · ${branch}<br>
        <span class="small">Usuario: <b>${u.username}</b></span><br>
        ${vendorApkStatusBadge(u,d)}
        ${vendorDeviceActionsHtml(u,d)}
      </div>
      <div class="row" style="justify-content:flex-end;align-items:flex-start">
        <button class="btn ghost" onclick="copyUserAccessBundle(${u.id})">Copiar acceso</button>
        ${dev&&dev.authorized===false?`<button class="btn" onclick="deviceActivateWithUser(${dev.id},${u.id})">✅ Activar equipo</button>`:''}
        ${u.blocked?`<button class="btn" onclick="toggleUser(${u.id},true,false)">Desbloquear</button>`:`<button class="btn ghost" onclick="toggleUser(${u.id},${!u.active},false)">${u.active===false?'Activar':'Desactivar'}</button><button class="btn danger" onclick="toggleUser(${u.id},true,true)">Bloquear</button>`}
        <button class="btn ghost" onclick="changeUserPassword(${u.id})">Cambiar clave</button>
        <button class="btn ghost" onclick="editVendorBranch(${u.id})">Cambiar banca</button>
        <button class="btn ghost danger" onclick="deleteVendor(${u.id})" title="Elimina la cuenta del vendedor (no el Sunmi)">Eliminar vendedor</button>
      </div>
    </div>`;
  }).join('');
}
async function copyUserAccessBundle(userId){
  const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(userId));
  if(!u) return alert('Usuario no encontrado');
  const txt=vendorAccessBundleText(u,'(la contraseña que usted asignó)');
  try{await navigator.clipboard.writeText(txt); alert('✅ Datos copiados para el vendedor.');}catch{prompt('Copie manualmente:',txt)}
}
async function createVendorQuick(){
  // V144: ruta rápida desactivada. La creación solo se permite desde USUARIOS
  // con confirmación manual y autorización de un solo uso del servidor.
  setAdminTab('usuarios');
  await refresh();
  alert('Por seguridad, los usuarios solo se crean manualmente desde USUARIOS → Crear usuario.');
}
function userRowHighlight(u){return state.highlightUserId&&Number(state.highlightUserId)===Number(u.id)?' style="background:#0f2a1a;outline:2px solid #22c55e" id="user-row-'+u.id+'"':' id="user-row-'+u.id+'"'}
function managedByLabel(u,d){
  if(!u.managedByUserId||!isSuperAdmin()) return '';
  const mgr=(d.users||[]).find(x=>Number(x.id)===Number(u.managedByUserId));
  return `<br><span class="small">Perfil de: <b>${mgr?.name||('#'+u.managedByUserId)}</b></span>`;
}
function userActionButtons(u){
  if(!canManageUserRow(u)) return '<span class="small">Protegido · solo Master</span>';
  if(isSubAdminUser(u)&&isSuperAdmin()){
    return `<button class="btn smallbtn" onclick="saveSubAdminGrants(${u.id})">Guardar servicios</button><button class="btn smallbtn" onclick="editUser(${u.id})">Editar</button><button class="btn smallbtn" onclick="changeUserPassword(${u.id})">Cambiar clave</button><button class="btn ghost smallbtn" onclick="toggleUser(${u.id},${!u.active},false)">${u.active?'Desactivar':'Activar'}</button><button class="btn danger smallbtn" onclick="toggleUser(${u.id},true,${!u.blocked})">${u.blocked?'Desbloquear':'Bloquear'}</button><button class="btn danger smallbtn" onclick="deleteUser(${u.id})">Eliminar</button>`;
  }
  return `<button class="btn smallbtn" onclick="saveUserPerms(${u.id})">Guardar permisos</button><button class="btn smallbtn" onclick="editUser(${u.id})">Editar</button><button class="btn smallbtn" onclick="changeUserPassword(${u.id})">Cambiar clave</button><button class="btn smallbtn" onclick="generateTempPassword(${u.id})">Clave temporal</button><button class="btn ghost smallbtn" onclick="toggleUser(${u.id},${!u.active},false)">${u.active?'Desactivar':'Activar'}</button><button class="btn danger smallbtn" onclick="toggleUser(${u.id},true,${!u.blocked})">${u.blocked?'Desbloquear':'Bloquear'}</button><button class="btn danger smallbtn" onclick="deleteUser(${u.id})">Eliminar</button>`;
}
function userLotMode(user){const raw=String(user?.lotteryAccessMode||'').toLowerCase();if(raw==='selected'||raw==='all')return raw;return Array.isArray(user?.allowedLotteryIds)&&user.allowedLotteryIds.length?'selected':'all'}
function userLotSummary(user,lotteries){const mode=userLotMode(user);const ids=(user.allowedLotteryIds||[]).map(Number).filter(x=>x>0); if(mode==='all')return 'Todas las loterías'; return ids.length?ids.map(id=>(lotteries.find(l=>Number(l.id)===id)||{}).name||('#'+id)).join(', '):'Sin selección válida'}
function lotuserChecksHtml(userId,user,lotteries){const allowed=(user.allowedLotteryIds||[]).map(Number); const mode=userLotMode(user); const groups={}; (lotteries||[]).filter(l=>l.active!==false).forEach(l=>{const g=l.group||'Otras'; if(!groups[g])groups[g]=[]; groups[g].push(l)}); return Object.entries(groups).map(([g,lots])=>`<div style="margin-top:10px"><b class="small">${g}</b><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:4px;margin-top:4px">${lots.map(l=>`<label class="small"><input type="checkbox" class="userLot_${userId}" value="${l.id}" ${mode==='selected'&&allowed.includes(Number(l.id))?'checked':''}> ${l.name}</label>`).join('')}</div></div>`).join('')}
function setLotUserMode(mode){const sel=document.getElementById('lotUserMode');if(sel)sel.value=mode;document.querySelectorAll('[class^="userLot_"]').forEach(el=>{el.disabled=mode!=='selected'});const box=document.getElementById('lotUserModeHint');if(box)box.textContent=mode==='all'?'El vendedor puede usar todas las loterías activas.':'Solo podrá usar las loterías marcadas abajo.'}
function toggleAllUserLots(userId,on){document.querySelectorAll('.userLot_'+userId).forEach(el=>{if(!el.disabled)el.checked=!!on})}
function spPairRow(lotteries,p,extraCols,removeFn){const a=Number(p.a??p[0]),b=Number(p.b??p[1]); return `<tr>${extraCols||''}<td><b>${spLotName(lotteries,a)}</b></td><td><b>${spLotName(lotteries,b)}</b></td><td><button class="btn smallbtn danger" onclick="${removeFn}">Eliminar / Permitir de nuevo</button></td></tr>`}
function applyUserSuperPaleFromResponse(userId,r){const cur=(state.data?.users||[]).find(u=>Number(u.id)===Number(userId)); if(cur&&r?.data){cur.superPalePairs=r.data.superPalePairs||[]; cur.superPaleBlockedPairs=r.data.superPaleBlockedPairs||[]}}
async function refreshEquiposTab(){
  const sync=vf217BeginSmoothSync('manual',650);
  try{
    const next=await api('/api/bootstrap?_='+Date.now(),{timeoutMs:30000});
    if(next?.ok===false){vf217EndSmoothSync(sync,false,next.message);return next}
    if(!vf163ApplyBootstrap(next,'equipos-refresh')){vf217EndSmoothSync(sync,true);return next}
    const snap=await refreshLiveDevices();
    if(snap?.ok===false){vf217EndSmoothSync(sync,false,snap.message);return snap}
    state.equiposRenderQueued=false;
    if(!isEquiposFormFocused())vf217SmoothRender();else state.equiposRenderQueued=true;
    vf217EndSmoothSync(sync,true);
    return snap;
  }catch(e){vf217EndSmoothSync(sync,false,String(e?.message||e));return {ok:false,message:String(e?.message||e)}}
}
let adminNavRequestId=0;
async function go(t){
  if(VF_SADMIN_MODE&&document.body)document.body.classList.remove('vf-sadmin-menu-open');
  const target=resolveAdminTab(t);
  state.tab=target;
  state._resetScrollOnNextRender=true;
  saveAdminTab(target);
  // Muestra de inmediato la última vista válida. La red nunca deja la pantalla vacía.
  try{render()}catch(e){console.error('[H31 MENU] render local',e)}
  const requestId=++adminNavRequestId;
  const sync=vf217BeginSmoothSync('background',900);
  try{
    const next=await api('/api/bootstrap?_='+Date.now(),{timeoutMs:30000});
    if(requestId!==adminNavRequestId){vf217EndSmoothSync(sync,true);return}
    if(next?.ok===false)throw new Error(next.message||'No se pudo sincronizar el panel');
    if(next)vf163ApplyBootstrap(next,'navigation');
    if(LIVE_DEVICE_TABS.includes(target)){
      const snap=await refreshLiveDevices();
      if(requestId!==adminNavRequestId){vf217EndSmoothSync(sync,true);return}
      if(snap?.ok===false)console.warn('[H31 MENU] dispositivos no sincronizados',snap.message||'');
    }
    if(state.tab===target){
      if(target==='equipos'&&isEquiposFormFocused())state.equiposRenderQueued=true;
      else vf217SmoothRender();
    }
    vf217EndSmoothSync(sync,true);
  }catch(e){
    console.error('[H31 MENU] sincronización',target,e);
    vf217EndSmoothSync(sync,false,'Conexión lenta · la pantalla continúa disponible');
  }
  if(state.tab==='syncapk')setTimeout(loadWsStats,50);
  startDeviceLivePoll();
}
async function refresh(){
  if(vf217RefreshPromise)return vf217RefreshPromise;
  const sync=vf217BeginSmoothSync('manual',650);
  vf217RefreshPromise=(async()=>{
    const beforeData=Number(state._dataRevision||vf163HighestDataRevision||0);
    const beforeSettings=Number(state._settingsRevision||vf163HighestSettingsRevision||0);
    const next=await api('/api/bootstrap?_='+Date.now(),{timeoutMs:30000});
    if(next?.ok===false){console.warn('[H31 REFRESH]',next.message||'Error');vf217EndSmoothSync(sync,false,next.message);return next}
    if(!vf163ApplyBootstrap(next,'refresh')){vf217EndSmoothSync(sync,true);return next}
    if(state.tab==='dashboard'){
      const h=await api('/api/health?_='+Date.now(),{timeoutMs:15000});
      if(h?.ok&&h.serverTime)state.vf153ServerTime=h.serverTime;
    }
    if(LIVE_DEVICE_TABS.includes(state.tab))await refreshLiveDevices();
    const changed=beforeData!==Number(state._dataRevision||0)||beforeSettings!==Number(state._settingsRevision||0)||LIVE_DEVICE_TABS.includes(state.tab);
    if(changed){
      if(state.tab==='equipos'&&isEquiposFormFocused())state.equiposRenderQueued=true;
      else vf217SmoothRender();
    }
    vf217EndSmoothSync(sync,true,changed?'Datos actualizados':'Ya estaba actualizado');
    return next;
  })().catch(e=>{vf217EndSmoothSync(sync,false,String(e?.message||e));return {ok:false,message:String(e?.message||e)}}).finally(()=>{vf217RefreshPromise=null});
  return vf217RefreshPromise;
}
let vf159BackgroundSyncInFlight=false;
async function vf159BackgroundSync(){
  if(vf159BackgroundSyncInFlight||!token||!state.user||document.visibilityState==='hidden')return null;
  vf159BackgroundSyncInFlight=true;
  const sync=vf217BeginSmoothSync('background',1600);
  try{
    const next=await api('/api/bootstrap?_='+Date.now(),{timeoutMs:30000});
    if(next?.ok===false){vf217EndSmoothSync(sync,false,next.message);return next}
    if(!vf163ApplyBootstrap(next,'background-sync')){vf217EndSmoothSync(sync,true);return next}
    if(state.tab==='dashboard'){
      const h=await api('/api/health?_='+Date.now(),{timeoutMs:12000});
      if(h?.ok&&h.serverTime)state.vf153ServerTime=h.serverTime;
    }
    if(LIVE_DEVICE_TABS.includes(state.tab))await refreshLiveDevices();
    // Los datos cambian en memoria; el DOM no se reemplaza mientras el usuario trabaja.
    vf217EndSmoothSync(sync,true);
    return next;
  }catch(e){console.warn('[H31 BG SYNC]',e);vf217EndSmoothSync(sync,false,'Conexión lenta · últimos datos visibles');return null}
  finally{vf159BackgroundSyncInFlight=false}
}
async function refreshLiveDevices(){
  // V148: UNA sola fuente. La instantánea del servidor reemplaza el estado de Dispositivos.
  const snap=await api('/api/devices/manage-state?_='+Date.now());
  if(snap.ok){
    const devices=Array.isArray(snap.data?.devices)?snap.data.devices:[];
    state.data ||= {};
    state.data.devices=devices.map(x=>({...x}));
    // liveDevices queda solo como espejo de compatibilidad; nunca se mezcla ni tiene prioridad.
    state.liveDevices=state.data.devices.map(x=>({...x}));
    state.wsStats=snap.ws||state.wsStats;
    if(snap.pendingLiveMs)state.pendingLiveMs=snap.pendingLiveMs;
    state.deviceSnapshotAt=snap.serverTime||new Date().toISOString();
    state.deviceSnapshotSource=snap.source||'SERVER_AUTHORITATIVE';
    state.deviceLimitPolicy=snap.multiDevicePolicy?.deviceLimit||null;
    return snap;
  }
  console.warn('[DEVICES SNAPSHOT]',snap.message||'No disponible');
  return snap;
}
let deviceLiveTimer=null;
function startDeviceLivePoll(){clearInterval(deviceLiveTimer); const ms=state.tab==='equipos'?5000:12000; deviceLiveTimer=setInterval(async()=>{if(!state.user||!LIVE_DEVICE_TABS.includes(state.tab))return; if(state.tab==='equipos'){const next=await api('/api/bootstrap?_='+Date.now()); if(next?.ok===false)return; state.data=next; if(next?.user)state.user=next.user; const snap=await refreshLiveDevices(); if(!snap?.ok)return; queueEquiposRender(); return} await refreshLiveDevices(); /* V159: sin render automático */},ms)}
function stopDeviceLivePoll(){clearInterval(deviceLiveTimer); deviceLiveTimer=null}
async function purgeStaleDevices(){if(!confirm('¿Eliminar equipos sin autorizar que llevan más de 15 min sin conexión?'))return; const r=await api('/api/devices/purge-stale',{method:'POST',body:'{}'}); if(!r.ok)return alert(r.message); alert(r.message||'Limpieza completada'); await refresh()}
// LIZLOTTERY_WEB_LOGIN_MODERNO_MASTER_SUBADMIN_V1
function vf347ToggleLoginPassword(){
  const input=document.getElementById('p');
  const button=document.getElementById('vf347PasswordToggle');
  if(!input)return;
  const visible=input.type==='text';
  input.type=visible?'password':'text';
  if(button){
    button.textContent=visible?'MOSTRAR':'OCULTAR';
    button.setAttribute('aria-pressed',visible?'false':'true');
  }
}

function vf347OpenLoginWhatsApp(){
  const message=encodeURIComponent('Hola, necesito ayuda con el acceso a LIZ Sistema de Loterias.');
  const url='https://wa.me/18292705829?text='+message;
  const opened=window.open(url,'_blank','noopener,noreferrer');
  if(!opened)location.href=url;
}

// LIZLOTTERY_WEB_UI_LIMPIA_V2
function lizV2TogglePassword(){
  const input=document.getElementById("p");
  if(!input)return;
  const show=input.type==="password";
  input.type=show?"text":"password";
  const button=document.querySelector(".liz-v2-password-toggle");
  if(button)button.setAttribute("aria-label",show?"Ocultar contraseña":"Mostrar contraseña");
}

function loginView(){
  try{localStorage.removeItem("liz_admin_web_theme_v1")}catch{}
  document.body.classList.add("liz-v2-auth-mode");
  el(`<main class="liz-v2-login-page" data-liz-ui="clean-v2">
  <section class="liz-v2-story" aria-label="Presentación del sistema">
    <div class="liz-v2-story-orb liz-v2-story-orb-a" aria-hidden="true"></div>
    <div class="liz-v2-story-orb liz-v2-story-orb-b" aria-hidden="true"></div>

    <div class="liz-v2-story-content">
      <div class="liz-v2-story-kicker">LIZ · ADMINISTRACIÓN WEB</div>
      <h2>Impulsa tu negocio con <span>tecnología confiable</span></h2>
      <div class="liz-v2-accent-line" aria-hidden="true"></div>
      <p class="liz-v2-story-lead">
        Una plataforma moderna y segura para gestionar tus operaciones de loterías
        de manera clara, rápida y organizada.
      </p>

      <div class="liz-v2-feature-list">
        <article class="liz-v2-feature">
          <span class="liz-v2-feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M12 3 4.8 6v5.2c0 4.6 3 8.4 7.2 9.8 4.2-1.4 7.2-5.2 7.2-9.8V6L12 3Z"/><path d="m8.8 12 2.1 2.1 4.5-4.7"/></svg>
          </span>
          <span><strong>Seguridad avanzada</strong><small>Protección de accesos, sesiones y operaciones.</small></span>
        </article>

        <article class="liz-v2-feature">
          <span class="liz-v2-feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 19V9"/><path d="M9 19V5"/><path d="M14 19v-7"/><path d="M19 19V3"/><path d="M2 21h20"/></svg>
          </span>
          <span><strong>Información en tiempo real</strong><small>Monitoreo, resultados y reportes actualizados.</small></span>
        </article>

        <article class="liz-v2-feature">
          <span class="liz-v2-feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 13v-2a8 8 0 0 1 16 0v2"/><path d="M4 13H2v5h4v-5H4Z"/><path d="M20 13h2v5h-4v-5h2Z"/><path d="M18 19c-1.3 1.3-3.2 2-5.5 2"/></svg>
          </span>
          <span><strong>Soporte técnico</strong><small>Acompañamiento cuando realmente lo necesitas.</small></span>
        </article>
      </div>
    </div>

    <div class="liz-v2-lottery-scene" aria-hidden="true">
      <div class="liz-v2-mini-ball liz-v2-mini-ball-03">03</div>
      <div class="liz-v2-mini-ball liz-v2-mini-ball-15">15</div>
      <div class="liz-v2-stage">
        <div class="liz-v2-main-ball">17</div>
      </div>
      <div class="liz-v2-wave liz-v2-wave-one"></div>
      <div class="liz-v2-wave liz-v2-wave-two"></div>
      <div class="liz-v2-wave liz-v2-wave-three"></div>
    </div>
  </section>

  <section class="liz-v2-auth-panel" aria-label="Acceso administrativo">
    <div class="liz-v2-auth-card">
      <header class="liz-v2-brand">
        <span class="liz-v2-brand-symbol" aria-hidden="true">
          <i></i><i></i><i></i><i></i>
        </span>
        <span class="liz-v2-brand-copy">
          <strong>LIZ</strong>
          <small>Sistema de Loterías Dominicanas</small>
        </span>
      </header>

      <div class="liz-v2-auth-heading">
        <span class="liz-v2-auth-kicker">ADMINISTRADOR MASTER</span>
        <h1>Bienvenido de nuevo</h1>
        <p>Inicia sesión para continuar gestionando tu negocio.</p>
      </div>

      <div class="liz-v2-field">
        <label for="u">Usuario</label>
        <div class="liz-v2-control">
          <span class="liz-v2-control-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
          </span>
          <input id="u" type="text" placeholder="Ingresa tu usuario" autocomplete="username" spellcheck="false">
        </div>
      </div>

      <div class="liz-v2-field">
        <label for="p">Contraseña</label>
        <div class="liz-v2-control">
          <span class="liz-v2-control-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
          </span>
          <input id="p" type="password" placeholder="Ingresa tu contraseña" autocomplete="current-password" onkeydown="if(event.key==='Enter')login()">
          <button type="button" class="liz-v2-password-toggle" onclick="lizV2TogglePassword()" aria-label="Mostrar u ocultar contraseña">
            <svg viewBox="0 0 24 24"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>
          </button>
        </div>
      </div>

      <button type="button" class="liz-v2-submit" onclick="login()">
        <span class="liz-v2-submit-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
        </span>
        Acceder al sistema
        <span class="liz-v2-submit-arrow" aria-hidden="true">→</span>
      </button>

      <div class="liz-v2-divider"><span>o</span></div>

      <div class="liz-v2-help-grid">
        <a class="liz-v2-help-item" href="https://wa.me/18292705829" target="_blank" rel="noopener noreferrer">
          <span class="liz-v2-help-icon liz-v2-whatsapp" aria-hidden="true">WA</span>
          <span><strong>Soporte por WhatsApp</strong><small>829-270-5829</small></span>
        </a>

        <button type="button" class="liz-v2-help-item" onclick="clearAdminSession()">
          <span class="liz-v2-help-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="3"/><path d="m10.5 13 7-7 2 2-1.5 1.5 1.5 1.5-2 2-1.5-1.5-3.5 3.5"/></svg>
          </span>
          <span><strong>Restablecer acceso</strong><small>Limpiar una sesión bloqueada</small></span>
        </button>
      </div>

      <footer class="liz-v2-secure-note">
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24"><rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg>
        </span>
        <span><strong>Plataforma segura y confiable</strong><small>Solo usuarios autorizados pueden ingresar.</small></span>
      </footer>
    </div>
  </section>
</main>`);
  setTimeout(()=>{
    const user=document.getElementById("u");
    if(user&&!user.value)user.focus();
  },0);
}

// ==================== FASE 1 · SEGURIDAD MASTER ====================
function vfSecEsc(value){return vf152Esc(String(value==null?'':value))}
function vfSecDate(value){return value?fmtDt(value):'Sin registro'}
function vfSecTogglePassword(inputId,button){
  const input=document.getElementById(inputId);if(!input)return;
  const visible=input.type==='text';input.type=visible?'password':'text';
  if(button)button.textContent=visible?'MOSTRAR':'OCULTAR';
}
function vfSecPasswordScore(value){
  const text=String(value||'');let score=0;
  if(text.length>=12)score++;if(text.length>=16)score++;
  if(/[a-záéíóúüñ]/.test(text)&&/[A-ZÁÉÍÓÚÜÑ]/.test(text))score++;
  if(/\d/.test(text))score++;if(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/.test(text))score++;
  return Math.min(4,score);
}
function vfSecUpdateStrength(){
  const input=document.getElementById('vfSecNewPassword');
  const meter=document.getElementById('vfSecStrength');
  const label=document.getElementById('vfSecStrengthLabel');
  if(!input||!meter||!label)return;
  const score=vfSecPasswordScore(input.value);meter.dataset.score=String(score);
  label.textContent=['MUY DÉBIL','DÉBIL','ACEPTABLE','FUERTE','MUY FUERTE'][score];
}
function masterSecurityHtml(){
  if(!isSuperAdmin())return `<h1>Seguridad</h1><div class="card"><b>Acceso restringido</b><p class="small">Esta sección no está disponible para su perfil.</p></div>`;
  const changed=state.user?.passwordChangedAt;
  return `<section class="vf-sec-shell">
    <div class="vf-sec-heading"><div><span class="vf184-eyebrow">SOLO ADMINISTRADOR MASTER</span><h1>Seguridad Master</h1><p>Protege la cuenta principal, revisa las sesiones activas y cambia la contraseña sin afectar vendedores, dispositivos ni la APK.</p></div><span class="vf-sec-shield">🔐</span></div>
    <div id="vfSecStatus" class="vf-sec-status-grid" aria-live="polite">
      <article class="card vf-sec-status-card"><small>Protección de contraseña</small><b>Comprobando…</b></article>
      <article class="card vf-sec-status-card"><small>Sesiones activas</small><b>Comprobando…</b></article>
      <article class="card vf-sec-status-card"><small>Último cambio</small><b>${vfSecEsc(vfSecDate(changed))}</b></article>
      <article class="card vf-sec-status-card"><small>Protección de acceso</small><b>5 intentos / 15 min</b></article>
    </div>
    <div id="vf245WorkspaceAudit" class="card vf245-workspace-audit" aria-live="polite"><b>Comprobando aislamiento de subadministradores…</b><span>La verificación se realiza directamente en el servidor.</span></div>
    <div id="vf260FinalReadiness" class="card vf260-final-readiness" aria-live="polite"><div><small>FASE 7 · CIERRE FINAL</small><h2>Comprobando integridad general…</h2></div><span>La revisión es de solo lectura.</span></div>
    <div class="vf-master-security-grid">
      <article class="card vf-sec-main-card">
        <div class="vf-sec-card-title"><span>🔑</span><div><h2>Cambiar contraseña Master</h2><p class="small">La nueva contraseña cerrará automáticamente las demás sesiones administrativas.</p></div></div>
        <form id="vfSecPasswordForm" class="vf-sec-form" onsubmit="event.preventDefault();vfSecChangeMasterPassword()">
          <label>Contraseña actual<div class="vf-sec-field"><input id="vfSecCurrentPassword" type="password" autocomplete="current-password" required><button type="button" onclick="vfSecTogglePassword('vfSecCurrentPassword',this)">MOSTRAR</button></div></label>
          <label>Nueva contraseña<div class="vf-sec-field"><input id="vfSecNewPassword" type="password" autocomplete="new-password" minlength="12" oninput="vfSecUpdateStrength()" required><button type="button" onclick="vfSecTogglePassword('vfSecNewPassword',this)">MOSTRAR</button></div></label>
          <div class="vf-sec-strength"><i id="vfSecStrength" data-score="0"></i><span id="vfSecStrengthLabel">MUY DÉBIL</span></div>
          <label>Confirmar nueva contraseña<div class="vf-sec-field"><input id="vfSecConfirmPassword" type="password" autocomplete="new-password" minlength="12" required><button type="button" onclick="vfSecTogglePassword('vfSecConfirmPassword',this)">MOSTRAR</button></div></label>
          <ul class="vf-sec-rules"><li>Mínimo 12 caracteres.</li><li>Debe incluir letras y números.</li><li>No puede contener el usuario ni ser una clave común.</li></ul>
          <button id="vfSecChangeButton" class="btn vf-sec-primary" type="submit">Actualizar contraseña de forma segura</button>
          <div id="vfSecMessage" class="vf-sec-message" role="status"></div>
        </form>
      </article>
      <aside class="card vf-sec-side-card">
        <div class="vf-sec-card-title"><span>🖥️</span><div><h2>Sesiones administrativas</h2><p class="small">La sesión que estás usando permanecerá abierta.</p></div></div>
        <div id="vfSecSessionDetail" class="vf-sec-session-detail">Consultando sesiones…</div>
        <button class="btn ghost" type="button" onclick="vfSecRevokeOtherSessions()">Cerrar las demás sesiones</button>
        <div class="vf-sec-note"><b>Importante</b><span>Esta acción no desactiva dispositivos, no elimina usuarios y no cambia permisos.</span></div>
      </aside>
    </div>
  </section>`;
}
async function vfSecLoadStatus(){
  if(state.tab!=='seguridad'||!isSuperAdmin())return;
  const host=document.getElementById('vfSecStatus');if(!host)return;
  const r=await api('/api/master/security/status?_='+Date.now(),{timeoutMs:20000});
  if(!r?.ok){host.innerHTML=`<article class="card vf-sec-status-card vf-sec-error"><small>Estado</small><b>${vfSecEsc(r?.message||'No se pudo consultar')}</b></article>`;return;}
  const d=r.data||{};
  host.innerHTML=`
    <article class="card vf-sec-status-card ${d.passwordProtected?'vf-sec-ok':'vf-sec-warn'}"><small>Protección de contraseña</small><b>${d.passwordProtected?'Scrypt activado':'Revisión necesaria'}</b></article>
    <article class="card vf-sec-status-card"><small>Sesiones activas</small><b>${Number(d.activeSessions||0)}</b><span>${Number(d.otherSessions||0)} adicional(es)</span></article>
    <article class="card vf-sec-status-card"><small>Último cambio</small><b>${vfSecEsc(vfSecDate(d.passwordChangedAt))}</b></article>
    <article class="card vf-sec-status-card"><small>Protección de acceso</small><b>${Number(d.loginProtection?.maximumFailures||5)} intentos / ${Number(d.loginProtection?.windowMinutes||15)} min</b></article>`;
  const detail=document.getElementById('vfSecSessionDetail');
  if(detail)detail.innerHTML=`<div><small>Sesión actual</small><b>${vfSecEsc(String(d.currentSession?.clientType||'web').toUpperCase())}</b></div><div><small>Última actividad</small><b>${vfSecEsc(vfSecDate(d.currentSession?.lastSeenAt))}</b></div><div><small>Vencimiento</small><b>${vfSecEsc(vfSecDate(d.currentSession?.expiresAt))}</b></div>`;
}
async function vf245LoadWorkspaceAudit(){
  if(state.tab!=='seguridad'||!isSuperAdmin())return;
  const host=document.getElementById('vf245WorkspaceAudit');if(!host)return;
  try{
    const r=await api('/api/master/security/workspace-audit?_='+Date.now(),{timeoutMs:20000});
    if(!r?.ok)throw new Error(r?.message||'No se pudo consultar el aislamiento');
    const d=r.data||{},summary=d.summary||{},rows=Array.isArray(d.rows)?d.rows:[];
    const table=rows.length?`<div class="vf245-audit-table"><div class="vf245-audit-row vf245-audit-head"><span>Subadministrador</span><span>Usuarios</span><span>Dispositivos</span><span>Reparación</span><span>Estado</span></div>${rows.map(row=>{const issues=Array.isArray(row.issues)?row.issues:[];return `<div class="vf245-audit-row"><span><b>${vfSecEsc(row.subadmin?.name||row.subadmin?.username||'—')}</b><small>${vfSecEsc(row.subadmin?.username||'')}</small></span><span>${Number(row.counts?.vendors||0)} / ${row.limits?.userDeviceQuota?.unlimited?'∞':Number(row.limits?.userDeviceQuota?.limit||0)}</span><span>${Number(row.counts?.devices||0)} / ${row.limits?.devices?.unlimited?'∞':Number(row.limits?.devices?.limit||0)}</span><span>${row.repairPermission?'Permitida':'Desactivada'}</span><span class="${issues.length?'warn':'ok'}">${issues.length?`${issues.length} revisión(es)`:'Correcto'}</span></div>`}).join('')}</div>`:'<p class="small">No hay subadministradores registrados.</p>';
    host.className='card vf245-workspace-audit '+(d.ok?'ok':'warn');
    host.innerHTML=`<div class="vf245-audit-title"><div><small>FASE 4 · AISLAMIENTO PROFUNDO</small><h2>${d.ok?'Espacios correctamente aislados':'Revisión de aislamiento necesaria'}</h2></div><b>${Number(summary.issues||0)} incidencia(s)</b></div><div class="vf245-audit-summary"><span>${Number(summary.subadmins||0)} subadministrador(es)</span><span>${Number(summary.repairPermissionEnabled||0)} con reparación habilitada</span><span>Regla 1 dispositivo = 1 usuario</span></div>${table}`;
  }catch(error){host.className='card vf245-workspace-audit warn';host.innerHTML=`<b>No se pudo verificar el aislamiento</b><span>${vfSecEsc(error?.message||error)}</span>`}
}
function vfSecShowMessage(message,ok=false){const box=document.getElementById('vfSecMessage');if(!box)return;box.textContent=String(message||'');box.className='vf-sec-message '+(ok?'ok':'error')}
async function vfSecChangeMasterPassword(){
  if(!isSuperAdmin())return alert('Solo el Administrador Master puede cambiar esta contraseña.');
  const currentPassword=String(document.getElementById('vfSecCurrentPassword')?.value||'');
  const newPassword=String(document.getElementById('vfSecNewPassword')?.value||'');
  const confirmPassword=String(document.getElementById('vfSecConfirmPassword')?.value||'');
  if(!currentPassword||!newPassword||!confirmPassword)return vfSecShowMessage('Complete los tres campos.');
  if(newPassword.length<12)return vfSecShowMessage('La nueva contraseña debe tener al menos 12 caracteres.');
  if(newPassword!==confirmPassword)return vfSecShowMessage('La confirmación no coincide.');
  const button=document.getElementById('vfSecChangeButton');if(button){button.disabled=true;button.textContent='Actualizando…'}
  try{
    const r=await api('/api/master/security/password',{method:'POST',body:JSON.stringify({currentPassword,newPassword,confirmPassword}),timeoutMs:30000});
    if(!r?.ok)return vfSecShowMessage(r?.message||'No se pudo cambiar la contraseña.');
    ['vfSecCurrentPassword','vfSecNewPassword','vfSecConfirmPassword'].forEach(id=>{const input=document.getElementById(id);if(input)input.value=''});vfSecUpdateStrength();
    if(state.user)state.user.passwordChangedAt=r.passwordChangedAt||new Date().toISOString();
    vfSecShowMessage(`${r.message||'Contraseña actualizada.'} Se cerraron ${Number(r.closedSessions||0)} sesión(es) adicional(es).`,true);
    await vfSecLoadStatus();
  }finally{if(button){button.disabled=false;button.textContent='Actualizar contraseña de forma segura'}}
}
async function vfSecRevokeOtherSessions(){
  if(!isSuperAdmin())return alert('Solo el Administrador Master puede realizar esta acción.');
  const currentPassword=prompt('SEGURIDAD MASTER\n\nEscriba su contraseña actual para cerrar las demás sesiones:');
  if(currentPassword===null)return;
  if(!currentPassword)return alert('Debe escribir la contraseña actual.');
  if(!confirm('Se cerrarán las demás sesiones del Administrador Master. La sesión actual permanecerá abierta. ¿Continuar?'))return;
  const r=await api('/api/master/security/revoke-other-sessions',{method:'POST',body:JSON.stringify({currentPassword}),timeoutMs:30000});
  if(!r?.ok)return alert(r?.message||'No se pudieron cerrar las sesiones.');
  alert(`${r.message}\nSesiones cerradas: ${Number(r.closedSessions||0)}`);await vfSecLoadStatus();
}
// ==================== FIN FASE 1 · SEGURIDAD MASTER ====================


// ==================== FASES 2 Y 3 · MENÚ + VENTAS PRO ====================
function vf230Money(value){return 'RD$ '+Number(value||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}
function vf230DateShift(dateKey,days){
  const base=new Date(String(dateKey||adminToday())+'T12:00:00Z');
  if(Number.isNaN(base.getTime()))return adminToday();
  base.setUTCDate(base.getUTCDate()+Number(days||0));
  return base.toISOString().slice(0,10);
}
function vf230CurrentDay(){try{return typeof vf153ServerToday==='function'?vf153ServerToday():adminToday()}catch{return adminToday()}}
function vf230SalesFilterState(){
  const today=vf230CurrentDay();
  const current=state.vf230SalesFilters&&typeof state.vf230SalesFilters==='object'?state.vf230SalesFilters:{};
  state.vf230SalesFilters={
    from:String(current.from||today),
    to:String(current.to||today),
    branchId:String(current.branchId||'all'),
    userId:String(current.userId||'all'),
    status:String(current.status||'all'),
    q:String(current.q||''),
    page:Math.max(1,Number(current.page||1)),
    pageSize:[10,20,50,100].includes(Number(current.pageSize))?Number(current.pageSize):20
  };
  return state.vf230SalesFilters;
}
function vf230RoleScopeText(){
  return isSubAdmin()
    ?'Solo se consultan bancas, vendedores y tickets pertenecientes a su espacio independiente.'
    :'El Administrador Master puede consultar todas las bancas y usuarios autorizados.';
}
function vf230SaleTypeOptions(d){
  const p=d.settings?.salesPermissions||{};
  const types=[
    ['auto','Automático',true],
    ['directo','Directo',p.showDirecto!==false],
    ['pale','Palé',p.showPale!==false],
    ['superpale','Súper Palé',p.showSuperpale!==false],
    ['tripleta','Tripleta',p.showTripleta!==false],
    ['pega4','Pega 4',p.showPega4!==false]
  ];
  return types.filter(x=>x[2]).map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('');
}
function vf230SaleHtml(d){
  const lotteries=(d.lotteries||[]).filter(l=>l.active!==false);
  return `<section class="vf230-sales-shell">
    <div class="vf230-sales-hero"><div><span class="vf184-eyebrow">VENTA ADMINISTRATIVA</span><h1>💵 Registrar venta</h1><p>Registre una venta manual con validación del servidor y dentro del alcance de su usuario.</p></div><button class="btn ghost" onclick="go('ventasgeneral')">📈 Abrir Ventas Pro</button></div>
    <div class="vf230-scope-note">${vf230RoleScopeText()}</div>
    <div class="card vf230-sale-form">
      <div class="vf230-sale-fields">
        <label>Lotería<select id="lottery" class="inp">${lotteries.map(l=>`<option value="${l.id}">${vf152Esc(l.name)}</option>`).join('')}</select></label>
        <label>Tipo<select id="ptype" class="inp">${vf230SaleTypeOptions(d)}</select></label>
        <label>Número<input id="num" class="inp" inputmode="numeric" autocomplete="off" placeholder="Ej.: 25, 2530 o 253075"></label>
        <label>Monto<input id="amount" class="inp" inputmode="decimal" type="number" min="0.01" step="0.01" placeholder="RD$"></label>
        <label class="vf230-sale-customer">Cliente opcional<input id="customer" class="inp" placeholder="Nombre del cliente"></label>
      </div>
      <div class="vf230-sale-actions"><button class="btn" onclick="addPlay()">➕ Agregar jugada</button><button id="vf230SaveTicketButton" class="btn" onclick="saveTicket()">💾 Guardar ticket</button><button class="btn danger" onclick="plays=[];playsView()">Limpiar</button></div>
    </div>
    <div id="plays" class="card vf230-plays-host">${vf230PlaysHtml()}</div>
  </section>`;
}
function vf230PlaysHtml(){
  const rows=Array.isArray(plays)?plays:[];
  const total=rows.reduce((a,p)=>a+Number(p.amount||0),0);
  return `<div class="vf230-plays-head"><div><span class="vf184-eyebrow">JUGADAS DEL TICKET</span><h2>${rows.length} jugada(s)</h2></div><b>${vf230Money(total)}</b></div>
  <div class="vf230-table-scroll"><table class="table"><tr><th>#</th><th>Lotería</th><th>Tipo</th><th>Número</th><th>Monto</th><th></th></tr>${rows.map((p,i)=>`<tr><td>${i+1}</td><td>${vf152Esc(p.lottery||p.lotteryId)}</td><td>${vf152Esc(p.type||'auto')}</td><td><b>${vf152Esc(p.number||'')}</b></td><td>${vf230Money(p.amount)}</td><td><button class="btn smallbtn danger" onclick="removePlay(${i})">Quitar</button></td></tr>`).join('')||'<tr><td colspan="6">Sin jugadas. Complete los campos y pulse Agregar jugada.</td></tr>'}</table></div>`;
}
function removePlay(index){plays.splice(Number(index),1);playsView()}
function vf230UuidV4(){
  if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();
  const bytes=new Uint8Array(16);
  if(!globalThis.crypto?.getRandomValues)throw new Error('El navegador no dispone de un generador seguro para la venta');
  globalThis.crypto.getRandomValues(bytes);bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
  const hex=[...bytes].map(x=>x.toString(16).padStart(2,'0')).join('');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}
function vf230SaleIntentKey(customerName,rows){
  return JSON.stringify({customerName:String(customerName||'').trim(),plays:(rows||[]).map(p=>({lotteryId:Number(p.lotteryId||0),number:String(p.number||''),amount:Number(p.amount||0),type:String(p.type||'auto')}))});
}
function vf230SalesProHtml(d){
  const f=vf230SalesFilterState();
  const branches=d.branches||[],users=d.users||[];
  if(f.branchId!=='all'&&!branches.some(b=>String(b.id)===f.branchId))f.branchId='all';
  if(f.userId!=='all'&&!users.some(u=>String(u.id)===f.userId))f.userId='all';
  return `<section class="vf230-sales-shell">
    <div class="vf230-sales-hero"><div><span class="vf184-eyebrow">VENTAS MASTER / SUBADMINISTRADOR</span><h1>📈 Ventas Pro</h1><p>Resumen, filtros, tickets y exportación dentro del alcance autorizado.</p></div><div class="vf230-sales-hero-actions"><button class="btn ghost" onclick="go('ventas')">💵 Registrar venta</button><button class="btn" onclick="vf230LoadSalesPro(true)">🔄 Actualizar</button></div></div>
    <div class="vf230-scope-note">${vf230RoleScopeText()}</div>
    <div class="card vf230-sales-filter">
      <div class="vf230-periods"><button onclick="vf230SetSalesPeriod('today')">Hoy</button><button onclick="vf230SetSalesPeriod('yesterday')">Ayer</button><button onclick="vf230SetSalesPeriod('7d')">7 días</button><button onclick="vf230SetSalesPeriod('30d')">30 días</button></div>
      <div class="vf230-filter-grid">
        <label>Desde<input id="vf230SalesFrom" class="inp" type="date" value="${vf152Esc(f.from)}"></label>
        <label>Hasta<input id="vf230SalesTo" class="inp" type="date" value="${vf152Esc(f.to)}"></label>
        <label>Banca<select id="vf230SalesBranch" class="inp"><option value="all">Todas las bancas</option>${branches.map(b=>`<option value="${b.id}" ${String(b.id)===f.branchId?'selected':''}>${vf152Esc(b.name||b.code||b.id)}</option>`).join('')}</select></label>
        <label>Usuario<select id="vf230SalesUser" class="inp"><option value="all">Todos los usuarios</option>${users.map(u=>`<option value="${u.id}" ${String(u.id)===f.userId?'selected':''}>${vf152Esc(u.username||u.name||u.id)}</option>`).join('')}</select></label>
        <label>Estado<select id="vf230SalesStatus" class="inp"><option value="all" ${f.status==='all'?'selected':''}>Todos</option><option value="pending" ${f.status==='pending'?'selected':''}>Pendientes</option><option value="winner" ${f.status==='winner'?'selected':''}>Ganadores</option><option value="paid" ${f.status==='paid'?'selected':''}>Pagados</option><option value="loser" ${f.status==='loser'?'selected':''}>Perdedores</option><option value="canceled" ${f.status==='canceled'?'selected':''}>Anulados</option><option value="fraud" ${f.status==='fraud'?'selected':''}>Fraude</option></select></label>
        <label>Buscar<input id="vf230SalesQuery" class="inp" value="${vf152Esc(f.q)}" placeholder="Ticket, cliente, banca o usuario" onkeydown="if(event.key==='Enter'){event.preventDefault();vf230LoadSalesPro(true)}"></label>
        <label>Filas<select id="vf230SalesPageSize" class="inp">${[10,20,50,100].map(n=>`<option value="${n}" ${n===f.pageSize?'selected':''}>${n}</option>`).join('')}</select></label>
      </div>
      <div class="vf230-filter-actions"><button class="btn" onclick="vf230LoadSalesPro(true)">🔎 Buscar ventas</button><button class="btn ghost" onclick="vf230ExportSalesCsv()">⬇ Exportar CSV</button><button class="btn ghost" onclick="go('tickets')">🎟 Centro de tickets</button></div>
    </div>
    <div id="vf230SalesResults" class="vf230-sales-results"><div class="card">Cargando ventas del servidor…</div></div>
  </section>`;
}
function vf230ReadSalesFilters(){
  const f=vf230SalesFilterState();
  f.from=String(document.getElementById('vf230SalesFrom')?.value||f.from);
  f.to=String(document.getElementById('vf230SalesTo')?.value||f.to);
  f.branchId=String(document.getElementById('vf230SalesBranch')?.value||'all');
  f.userId=String(document.getElementById('vf230SalesUser')?.value||'all');
  f.status=String(document.getElementById('vf230SalesStatus')?.value||'all');
  f.q=String(document.getElementById('vf230SalesQuery')?.value||'').trim();
  f.pageSize=Number(document.getElementById('vf230SalesPageSize')?.value||20);
  return f;
}
function vf230SetSalesPeriod(mode){
  const today=vf230CurrentDay();
  const map={today:[today,today],yesterday:[vf230DateShift(today,-1),vf230DateShift(today,-1)],'7d':[vf230DateShift(today,-6),today],'30d':[vf230DateShift(today,-29),today]};
  const pair=map[mode]||map.today;
  const from=document.getElementById('vf230SalesFrom'),to=document.getElementById('vf230SalesTo');
  if(from)from.value=pair[0];if(to)to.value=pair[1];
  void vf230LoadSalesPro(true);
}
async function vf230OpenSalesTicket(code){
  code=String(code||'').trim();if(!code)return;
  const r=await api('/api/apk/sales-ticket/'+encodeURIComponent(code));
  if(!r.ok)return alert(r.message||'No se pudo abrir el ticket');
  const host=vf156EnsureBodyHost('vf156TicketPreviewHost');
  host.innerHTML=vf156TicketPreviewHtml(r.data,'tickets');
  vf156SetModalOpen(true);
}
function vf230StatusText(value){
  const s=String(value||'').toUpperCase();
  return ({PENDIENTE:'Pendiente',GANADOR:'Ganador',SACADO:'Ganador',PAGADO:'Pagado',PERDEDOR:'Perdedor',ANULADO:'Anulado',CANCELADO:'Anulado',FRAUDE:'Fraude'})[s]||s||'—';
}
function vf230SummaryTable(title,rows){
  return `<details class="vf230-sales-breakdown" open><summary>${title} <span>${(rows||[]).length}</span></summary><div class="vf230-table-scroll"><table class="table"><tr><th>Nombre</th><th>Tickets</th><th>Vendido</th><th>Premios</th><th>Pagado</th><th>Neto</th><th>Pend.</th><th>Gan.</th><th>Perd.</th><th>Anul.</th></tr>${(rows||[]).map(x=>`<tr><td><b>${vf152Esc(x.name||x.id)}</b></td><td>${Number(x.tickets||0)}</td><td>${vf230Money(x.vendido)}</td><td>${vf230Money(x.premios)}</td><td>${vf230Money(x.pagado)}</td><td>${vf230Money(x.neto)}</td><td>${Number(x.pendientes||0)}</td><td>${Number(x.ganadores||0)}</td><td>${Number(x.perdedores||0)}</td><td>${Number(x.anulados||0)}</td></tr>`).join('')||'<tr><td colspan="10">Sin ventas para este filtro.</td></tr>'}</table></div></details>`;
}
function vf230SalesResultsHtml(d){
  const s=d.summary||{},p=d.pagination||{},rows=d.ticketRows||[];
  return `<div class="vf230-kpis"><article><small>Tickets</small><b>${Number(s.tickets||0)}</b></article><article><small>Vendido</small><b>${vf230Money(s.vendido)}</b></article><article><small>Premios</small><b>${vf230Money(s.premios)}</b></article><article><small>Pagado</small><b>${vf230Money(s.pagado)}</b></article><article><small>Neto</small><b>${vf230Money(s.neto)}</b></article></div>
  <div class="vf230-breakdown-grid">${vf230SummaryTable('🏪 Por banca',d.byBranch)}${vf230SummaryTable('👤 Por usuario',d.byUser)}</div>
  <div class="card vf230-ticket-card"><div class="vf230-ticket-head"><div><span class="vf184-eyebrow">TICKETS FILTRADOS</span><h2>${Number(p.total||0)} resultado(s)</h2></div><span>Página ${Number(p.page||1)} de ${Number(p.pages||1)}</span></div>
  <div class="vf230-table-scroll"><table class="table"><tr><th>Código</th><th>Fecha</th><th>Banca</th><th>Usuario</th><th>Cliente</th><th>Estado</th><th>Venta</th><th>Premio</th><th>Pagado</th><th>Acción</th></tr>${rows.map(t=>`<tr><td><b>${vf152Esc(t.code)}</b><br><small>${Number(t.playCount||0)} jugada(s)</small></td><td>${vf152Esc(vf152Utc4DateTime(t.createdAt))}</td><td>${vf152Esc(t.branchName||t.branchId||'—')}</td><td>${vf152Esc(t.userName||t.userId||'—')}</td><td>${vf152Esc(t.customerName||'—')}</td><td>${vf152MonitorStatusBadge(t.status)}</td><td>${vf230Money(t.total)}</td><td>${vf230Money(t.prize)}</td><td>${vf230Money(t.paidAmount)}</td><td><button class="btn smallbtn" onclick="vf230OpenSalesTicket('${vf152Esc(t.code)}')">Ver</button></td></tr>`).join('')||'<tr><td colspan="10">Sin tickets para este filtro.</td></tr>'}</table></div>
  <div class="vf230-pagination"><button class="btn ghost" ${Number(p.page||1)<=1?'disabled':''} onclick="vf230SalesPage(-1)">← Anterior</button><span>${Number(p.from||0)}–${Number(p.to||0)} de ${Number(p.total||0)}</span><button class="btn ghost" ${Number(p.page||1)>=Number(p.pages||1)?'disabled':''} onclick="vf230SalesPage(1)">Siguiente →</button></div></div>`;
}
async function vf230LoadSalesPro(resetPage=false){
  const host=document.getElementById('vf230SalesResults');if(!host)return;
  const f=vf230ReadSalesFilters();if(resetPage)f.page=1;
  const dates=adminDateRange(f.from,f.to);
  if(!dates.length)return alert('Seleccione un rango de fechas válido');
  if(dates.length>366)return alert('El rango máximo permitido es de 366 días');
  host.innerHTML='<div class="card">Consultando ventas en el servidor…</div>';
  const qs=new URLSearchParams({dates:dates.join(','),branchId:f.branchId,userId:f.userId,status:f.status,q:f.q,page:String(f.page),pageSize:String(f.pageSize),_:String(Date.now())});
  const r=await api('/api/apk/sales-breakdown?'+qs);
  if(!r.ok){host.innerHTML=`<div class="card dangerbox"><b>No se pudieron cargar las ventas</b><p>${vf152Esc(r.message||'Error del servidor')}</p><button class="btn" onclick="vf230LoadSalesPro(false)">Reintentar</button></div>`;return}
  state.vf230SalesLast=r.data||{};
  state.vf230SalesFilters={...f,page:Number(r.data?.pagination?.page||f.page)};
  host.innerHTML=vf230SalesResultsHtml(state.vf230SalesLast);
}
function vf230SalesPage(delta){
  const f=vf230SalesFilterState();f.page=Math.max(1,Number(f.page||1)+Number(delta||0));void vf230LoadSalesPro(false);
}
function vf230CsvCell(value){return '"'+String(value??'').replace(/"/g,'""')+'"'}
async function vf230ExportSalesCsv(){
  const f=vf230ReadSalesFilters(),dates=adminDateRange(f.from,f.to);
  if(!dates.length)return alert('Seleccione un rango de fechas válido');
  if(dates.length>366)return alert('El rango máximo permitido es de 366 días');
  const qs=new URLSearchParams({dates:dates.join(','),branchId:f.branchId,userId:f.userId,status:f.status,q:f.q,page:'1',pageSize:'5000',export:'1',_:String(Date.now())});
  const r=await api('/api/apk/sales-breakdown?'+qs);if(!r.ok)return alert(r.message||'No se pudo exportar');
  const rows=r.data?.ticketRows||[];
  const header=['Código','Fecha','Banca','Usuario','Cliente','Estado','Jugadas','Vendido','Premio','Pagado'];
  const body=rows.map(t=>[t.code,t.createdAt,t.branchName,t.userName,t.customerName,vf230StatusText(t.status),t.playCount,Number(t.total||0).toFixed(2),Number(t.prize||0).toFixed(2),Number(t.paidAmount||0).toFixed(2)]);
  const csv='\uFEFF'+[header,...body].map(row=>row.map(vf230CsvCell).join(';')).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=`ventas_${f.from}_${f.to}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  if(r.data?.pagination?.truncated)alert('La exportación alcanzó el máximo de 5,000 tickets. Reduzca el rango para exportar el resto.');
}
function vf177GoLiveCard(){return `<article class="card vf230-settings-card"><div class="vf230-settings-title"><span>🚀</span><div><h2>Preparación Go‑Live</h2><p class="small">Estado de requisitos críticos del servidor.</p></div></div><div id="vf230GoLiveStatus" class="vf230-settings-status">Comprobando…</div><button class="btn ghost" onclick="vf230LoadSettingsCards()">Actualizar estado</button></article>`}
function vf175ReleaseCard(){const r=state.data?.settings?.apkRelease||{};return `<article class="card vf230-settings-card"><div class="vf230-settings-title"><span>📦</span><div><h2>Versión APK publicada</h2><p class="small">Información de distribución configurada.</p></div></div><div class="vf230-settings-status"><b>${vf152Esc(r.version||'Sin versión publicada')}</b><small>${r.mandatory?'Actualización obligatoria':'Actualización opcional'}${r.publishedAt?' · '+vf152Esc(fmtDt(r.publishedAt)):''}</small></div><button class="btn ghost" onclick="go('syncapk')">Abrir publicación APK</button></article>`}
function vf172RuntimeCard(){return `<article class="card vf230-settings-card"><div class="vf230-settings-title"><span>🖥️</span><div><h2>Servidor y almacenamiento</h2><p class="small">Entorno, HTTPS y base de datos activa.</p></div></div><div id="vf230RuntimeStatus" class="vf230-settings-status">Comprobando…</div><button class="btn ghost" onclick="vf230LoadSettingsCards()">Actualizar servidor</button></article>`}
function vf174ObservabilityCard(){return `<article class="card vf230-settings-card"><div class="vf230-settings-title"><span>📡</span><div><h2>Observabilidad</h2><p class="small">Solicitudes, latencia, memoria y alertas.</p></div></div><div id="vf230ObservabilityStatus" class="vf230-settings-status">Comprobando…</div><button class="btn ghost" onclick="vf230LoadSettingsCards()">Actualizar métricas</button></article>`}
function vf260FinalReadinessCard(){return `<article class="card vf230-settings-card"><div class="vf230-settings-title"><span>✅</span><div><h2>Cierre final del sistema</h2><p class="small">Verificación de solo lectura sobre sesiones, aislamiento, dispositivos y respaldos.</p></div></div><div id="vf260FinalReadinessStatus" class="vf230-settings-status">Comprobando…</div><button class="btn ghost" onclick="vf230LoadSettingsCards()">Repetir verificación</button></article>`}
function vf260ReadinessStatusHtml(d){const s=d?.summary||{};return `<b>${d?.ok?'LISTO':'REVISAR'} · ${Number(s.passed||0)}/${Number(s.total||0)} controles</b><small>Críticos pendientes ${Number(s.criticalFailed||0)} · advertencias ${Number(s.warnings||0)} · sesiones web seguras ${d?.sessionSecurity?.webSocketTicketRequired?'sí':'revisar'}</small>`}
async function vf260LoadFinalReadiness(){
  if(state.tab!=='seguridad'||!isSuperAdmin())return;
  const host=document.getElementById('vf260FinalReadiness');if(!host)return;
  try{
    const r=await api('/api/master/final-readiness?_='+Date.now(),{timeoutMs:20000});
    if(!r?.ok)throw new Error(r?.message||'No se pudo completar la verificación final');
    const d=r.data||{},checks=Array.isArray(d.checks)?d.checks:[];
    host.className='card vf260-final-readiness '+(d.ok?'ok':'warn');
    host.innerHTML=`<div class="vf260-final-title"><div><small>FASE 7 · CIERRE FINAL</small><h2>${d.ok?'Sistema preparado para operación':'Revisión final necesaria'}</h2></div><b>${Number(d.summary?.passed||0)}/${Number(d.summary?.total||0)}</b></div><div class="vf260-final-checks">${checks.map(x=>`<div class="${x.ok?'ok':'warn'}"><span>${x.ok?'✓':'!'}</span><p><b>${vfSecEsc(x.label||x.id||'Control')}</b><small>${vfSecEsc(x.detail||'')}</small></p></div>`).join('')}</div><div class="vf260-final-foot"><span>Generado ${vfSecEsc(vfSecDate(d.generatedAt))}</span><button class="btn ghost" type="button" onclick="vf260LoadFinalReadiness()">Verificar nuevamente</button></div>`;
  }catch(error){host.className='card vf260-final-readiness warn';host.innerHTML=`<b>No se pudo completar la verificación final</b><span>${vfSecEsc(error?.message||error)}</span>`}
}
function vf245ProtectedHealthCard(){return `<article class="card vf230-settings-card"><div class="vf230-settings-title"><span>🛡️</span><div><h2>Diagnóstico protegido</h2><p class="small">Estado técnico visible solamente para el Administrador Master.</p></div></div><div id="vf245ProtectedHealthStatus" class="vf230-settings-status">Comprobando…</div><button class="btn ghost" onclick="vf230LoadSettingsCards()">Actualizar diagnóstico</button></article>`}
function vf230SettingsStatus(id,html,error=''){
  const el=document.getElementById(id);if(!el)return;
  el.innerHTML=error?`<b style="color:#fca5a5">No disponible</b><small>${vf152Esc(error)}</small>`:html;
}
async function vf230LoadSettingsCards(){
  if(state.tab!=='ajustes'||!isSuperAdmin())return;
  const tasks=[
    api('/api/go-live/readiness?_='+Date.now()).then(r=>{if(!r.ok)throw new Error(r.message);const x=r.data||{};vf230SettingsStatus('vf230GoLiveStatus',`<b>${vf152Esc(x.status||'—')} · ${Number(x.score||0)}%</b><small>${Number(x.criticalFailed||0)} requisito(s) crítico(s) pendiente(s)</small>`)}).catch(e=>vf230SettingsStatus('vf230GoLiveStatus','',e.message)),
    api('/api/runtime?_='+Date.now()).then(r=>{if(!r.ok)throw new Error(r.message);const x=r.data||{};vf172Runtime=x;vf230SettingsStatus('vf230RuntimeStatus',`<b>${vf152Esc(x.buildVersion||'—')} · ${x.secure?'HTTPS':'HTTP'}</b><small>${vf152Esc(x.environment||'—')} · almacenamiento ${vf152Esc(x.storage?.primary||'—')}</small>`)}).catch(e=>vf230SettingsStatus('vf230RuntimeStatus','',e.message)),
    api('/api/observability/metrics?_='+Date.now()).then(r=>{if(!r.ok)throw new Error(r.message);const x=r.data||{};vf230SettingsStatus('vf230ObservabilityStatus',`<b>${Number(x.window?.requests||0)} solicitudes · p95 ${Number(x.window?.p95Ms||0)} ms</b><small>Errores ${Number(x.window?.errorRatePct||0)}% · memoria ${Number(x.memory?.rssMb||0)} MB · alertas ${Number(x.alertCounts?.active||0)}</small>`)}).catch(e=>vf230SettingsStatus('vf230ObservabilityStatus','',e.message)),
    api('/api/master/diagnostics/health?_='+Date.now()).then(r=>{if(!r.ok)throw new Error(r.message);const x=r.data||{},dbState=x.database?.status||x.database?.mode||x.database?.provider||'activo';vf230SettingsStatus('vf245ProtectedHealthStatus',`<b>${vf152Esc(String(x.status||'—').toUpperCase())} · ${vf152Esc(x.version||'—')}</b><small>Base ${vf152Esc(dbState)} · aislamiento ${x.security?.workspaceIsolationOk?'correcto':'revisar'} · incidencias ${Number(x.security?.workspaceIssues||0)}</small>`)}).catch(e=>vf230SettingsStatus('vf245ProtectedHealthStatus','',e.message)),
    api('/api/master/final-readiness?_='+Date.now()).then(r=>{if(!r.ok)throw new Error(r.message);vf230SettingsStatus('vf260FinalReadinessStatus',vf260ReadinessStatusHtml(r.data||{}))}).catch(e=>vf230SettingsStatus('vf260FinalReadinessStatus','',e.message))
  ];
  await Promise.allSettled(tasks);
}
async function createSpecialLimit(){
  const button=document.activeElement?.tagName==='BUTTON'?document.activeElement:null;
  const maxAmount=Number(document.getElementById('limAmount')?.value||0);
  if(!Number.isFinite(maxAmount)||maxAmount<=0)return alert('Indique un monto máximo mayor que cero');
  const payload={
    name:String(document.getElementById('limName')?.value||'Límite especial').trim()||'Límite especial',
    lotteryId:document.getElementById('limLottery')?.value||'all',
    branchId:document.getElementById('limBranch')?.value||'all',
    type:document.getElementById('limType')?.value||'all',
    number:String(document.getElementById('limNumber')?.value||'').replace(/\D/g,''),
    maxAmount,
    active:true
  };
  if(button){button.disabled=true;button.textContent='Guardando…'}
  try{
    const r=await api('/api/special-limits',{method:'POST',body:JSON.stringify(payload)});
    if(!r.ok)return alert(r.message||'No se pudo crear el límite');
    alert('✅ Límite especial creado y verificado en el servidor');
    await refresh();
  }finally{if(button){button.disabled=false;button.textContent='Guardar límite'}}
}

function render(){if(!state.user)return loginView(); if(state.tab==='equipos') captureEquiposUiState(); const d=state.data||{}; d.tickets=vf151Array(d.tickets); d.stats=(d.stats&&typeof d.stats==='object'&&!Array.isArray(d.stats))?d.stats:{}; d.branches=vf151Array(d.branches); d.lotteries=vf151Array(d.lotteries); d.devices=vf151Array(d.devices); d.users=vf151Array(d.users); d.results=vf151Array(d.results); d.customers=vf151Array(d.customers); d.audit=vf151Array(d.audit); d.payments=vf151Array(d.payments); d.cashMovements=vf151Array(d.cashMovements); d.cashSessions=vf151Array(d.cashSessions); d.resultSources=vf151Array(d.resultSources); d.printers=vf151Array(d.printers); d.printQueue=vf151Array(d.printQueue); d.settings=(d.settings&&typeof d.settings==='object'&&!Array.isArray(d.settings))?d.settings:{};
if(state.tab==='dashboard')return layout(vf156DashboardHtml(d));
if(state.tab==='subadmins')return layout(subAdminTerritoryHtml());
if(state.tab==='seguridad')return layout(masterSecurityHtml());

if(state.tab==='equipos')return layout(`<h1>★ Activar equipos</h1>
<p class="small" style="font-size:15px;line-height:1.7">Abra primero la APK en el Sunmi para registrar el <b>ID VF-…</b>. Después cree un usuario disponible, asígnelo al equipo y pulse <b>Activar equipo</b>. Regla: 1 dispositivo = 1 usuario.</p>
<p class="small">${adminWsConnected?'<span style="color:#22c55e">● Tiempo real activo</span> — los equipos aparecen solos':'<span style="color:#facc15">○ Reconectando…</span> — pulse Actualizar si hace falta'} · sincronización silenciosa cada 8 s (se pausa mientras escribe)</p>
<div id="equiposPendingBanner" class="card" style="display:${state.equiposRenderQueued?'block':'none'};border-color:#facc15;background:#2a2410;padding:10px 14px;margin-bottom:10px"><span class="small" style="color:#fde68a">Hay equipos nuevos — suelte el campo o pulse <button type="button" class="btn smallbtn" onclick="state.equiposRenderQueued=false;render()">Actualizar ahora</button></span></div>

${equiposDiagnosticHtml(d)}
${deviceLimitPolicyHtml()}
${pendingDevicesCardHtml(d)}
${reinstallDevicesCardHtml(d)}
${pendingLoginDevicesCardHtml(d)}

<div class="card" style="border-color:#38bdf8;max-width:640px">
  <h2>📱 Flujo en 3 pasos</h2>
  <ol class="small" style="line-height:2;margin:0;padding-left:18px">
    <li>Instalar y abrir APK → registra el ID <b>VF-…</b></li>
    <li>Crear un usuario solo si existe un dispositivo disponible</li>
    <li>Elegir ese usuario → <b>Activar equipo</b> → iniciar sesión</li>
  </ol>
  <p class="small" style="margin:12px 0 0">¿Necesita crear un vendedor nuevo? Vaya a <button type="button" class="btn smallbtn" onclick="go('usuarios')">USUARIOS</button> (no se crea desde aquí).</p>
  <p class="small" style="margin:6px 0 0">Servidor fijado internamente. La URL y la opción de cambiar servidor están ocultas.</p>
</div>

<div class="card">
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
    <h2 style="margin:0">👥 Vendedores</h2>
    <button class="btn ghost" onclick="refreshEquiposTab()">🔄 Actualizar</button>
  </div>
  ${vendorSimpleListHtml(d)}
</div>`);

if(state.tab==='control'){const liveList=filterDevicesList(devicesUiList(d),'live'); return layout(`<h1>Centro de control</h1><div class="grid"><div class="card"><div class="small">Servidor</div><div class="kpi">EN LÍNEA</div></div><div class="card"><div class="small">Versión</div><div class="kpi">v167</div></div><div class="card"><div class="small">Dispositivos WS</div><div class="kpi">${(state.wsStats&&state.wsStats.pos)||0} / ${d.devices.length}</div></div><div class="card"><div class="small">Conectados ahora</div><div class="kpi">${liveList.length}</div></div></div><div class="card"><h2>Control remoto</h2><button class="btn" onclick="forceSyncAll()">Forzar sincronización APK</button> <button class="btn ghost" onclick="refreshLiveDevices().then(()=>render())">Actualizar panel</button><p class="small">Bloquear usuario/dispositivo/banca/licencia expulsa al POS al instante por WebSocket. Lista en tiempo real (actualiza cada 12 s).</p></div>${pendingEquiposLinkHtml(d)}<div class="card"><h2>Dispositivos en tiempo real</h2><div style="overflow:auto;max-width:100%"><table class="table"><tr><th>Código / Banca</th><th>Nombre</th><th>Modelo / Android</th><th>Android ID / IMEI</th><th>IP</th><th>APK</th><th>Última conexión</th><th>Online</th><th>Auth</th><th>Bloq</th><th>Vinc</th><th>Sesiones</th><th>Acciones</th></tr>${devicesRows({...d,devices:liveList.length?liveList:devicesUiList(d)})}</table></div></div>`)}
if(state.tab==='usuarios')return layout(`<h1>Gestión avanzada de usuarios</h1>${isSubAdmin()?'<p class="small">Vista de su perfil: solo ve y gestiona los vendedores de su espacio. Puede crear usuarios hasta completar su cupo y asignar los dispositivos después.</p>':(isSuperAdmin()?'<p class="small">Como <b>Master</b> puede crear Sub Administradores, darles un panel completo o personalizado, fijar límites de dispositivos y revisar todas sus bancas y movimientos.</p>':'')}${subAdminUserDeviceQuotaCardHtml(d)}${isSubAdmin()?`<div class="card" style="border-color:#38bdf8;background:#0b1f33"><h2 style="margin-bottom:4px">📱 Sus dispositivos pendientes</h2><p class="small" style="margin-top:0">Los equipos vinculados a sus usuarios llegan únicamente a este panel. Puede aprobarlos y asignarlos dentro de su propio espacio.</p></div>${pendingDevicesCardHtml(d)}`:''}
<div class="card" style="border-color:#22c55e">
  <h2>➕ Crear usuario nuevo</h2>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    <div style="grid-column:1/-1">
      <label class="small"><b>Banca</b> — nombre manual para identificar</label>
      <input id="newBranchName" class="inp" list="branchNameList" placeholder="Ej: Banca Centro, La Fe, Villa Mella…" value="${branchNameEsc((d.branches[0]||{}).name||'')}">
      <datalist id="branchNameList">${(d.branches||[]).map(b=>`<option value="${branchNameEsc(b.name)}">`).join('')}</datalist>
    </div>
    <input id="newUserName" class="inp" placeholder="Nombre completo">
    <input id="newUsername" class="inp" placeholder="Usuario (ej: vendedor1)">
    <input id="newUserPass" class="inp" placeholder="PIN numérico del vendedor (mínimo 4 dígitos)" type="password" inputmode="numeric" autocomplete="new-password">
    <input id="newUserPass2" class="inp" placeholder="Repetir PIN numérico" type="password" inputmode="numeric" autocomplete="new-password">
    <select id="newUserRole" class="inp" style="grid-column:1/-1" onchange="toggleNewUserGrantsBox();updateNewUserPasswordPolicy()">${assignableRoles(d.roles).map(r=>`<option value="${r.id}" ${Number(r.id)===2?'selected':''}>${r.name}</option>`).join('')}</select>
    ${isSuperAdmin()?`<div id="newUserGrantsBox" style="display:none;grid-column:1/-1">${adminGrantsFormHtml('newUser',[])}${subAdminDeviceLimitFormHtml('newUser',{deviceLimit:-1},false)}${subAdminThemeFormHtml('newUser',{adminTheme:'violeta'},false)}</div>`:''}
  </div>
  <br>
  <button type="button" id="createUserBtn" class="btn" onclick="createUser()" ${isSubAdmin()&&!subAdminCanCreateVendor(d)?'disabled title="Límite de usuarios alcanzado"':''}>${isSubAdmin()&&!subAdminCanCreateVendor(d)?'Límite de usuarios alcanzado':'Crear usuario'}</button>
  <p id="newUserPasswordHint" class="small" style="color:#86efac"><b>PIN vendedor:</b> solamente números, mínimo 4 dígitos y sin límite de 10. Para administradores se conserva la contraseña fuerte.<br><b>Seguridad V144:</b> ninguna cuenta se crea automáticamente. Cada alta exige confirmación manual y una autorización de un solo uso del servidor.</p>
  <p class="small">Escriba el nombre de la banca arriba del usuario. Si la banca no existe, se crea automáticamente al guardar. Para subadministradores, cada solicitud de activación de sus usuarios se recibe y se aprueba dentro de su propio panel.${isSuperAdmin()?' Para Sub Administrador marque los servicios del panel que podrá usar.':''} Para activar equipos Sunmi use <b>★ Activar equipos</b>.</p>
</div>
<div class="card vf-sadmin-users-card"><h2>Usuarios registrados</h2><p class="small vf-sadmin-users-help">Vista móvil simplificada: cada usuario aparece como una tarjeta completa, sin desplazamiento lateral.</p><div class="vf-sadmin-users-list"><table class="table vf-sadmin-users-table"><tr><th>Bancas</th><th>Usuario</th><th>Estado</th><th>${isSuperAdmin()?'Permisos / Servicios':'Permisos granulares'}</th><th>Acceso / Sesión</th><th>Acciones</th></tr>${d.users.map(u=>{const branchIds=(u.branchIds&&u.branchIds.length?u.branchIds:[u.branchId]).map(Number);const mainBranchId=branchIds[0]||u.branchId||1;const mainBranch=(d.branches.find(b=>Number(b.id)===Number(mainBranchId))||{});const branchDisplay=mainBranch.name||('Banca '+mainBranchId);const sessions=(d.sessions||[]).filter(s=>Number(s.userId)===Number(u.id));const dev=(d.devices||[]).find(x=>Number(x.id)===Number(u.lastDeviceId)||x.code===u.lastDeviceCode);return `<tr${userRowHighlight(u)}><td><label class="small">Nombre banca</label><input id="userBranchName_${u.id}" class="inp" value="${branchNameEsc(branchDisplay)}" placeholder="Nombre manual de la banca" data-branch-id="${mainBranchId}"><button type="button" class="btn smallbtn" style="margin-top:4px" onclick="saveUserBranchName(${u.id})">Guardar banca</button></td><td><b>${u.name}</b><br><span class="small">${u.username}</span><br><span class="small">Rol: ${(d.roles.find(r=>Number(r.id)===Number(u.roleId))||{}).name||u.roleId}</span>${managedByLabel(u,d)}</td><td>${u.active&&!u.blocked?'Activo':'Sin acceso'}<br><span class="small">${u.blocked?'Bloqueado':'No bloqueado'}</span></td><td class="permGroups">${userPermColumnHtml(u,d)}</td><td><span class="small">Último acceso:<br><b>${u.lastLoginAt||'Sin acceso'}</b></span><br><span class="small">Dispositivo:<br><b>${u.lastDeviceCode||dev?.code||'—'}</b></span><br><button class="btn smallbtn" onclick="showUserSessions(${u.id})">Historial sesiones</button><div id="sessions_${u.id}" class="small"></div></td><td>${userActionButtons(u)}</td></tr>`}).join('')}</table></div></div>`);
if(state.tab==='lotuser'){
  const lots=d.allLotteries||d.lotteries||[];
  const vendors=(d.users||[]).filter(u=>u.active!==false&&Number(u.roleId)===2);
  const selId=state.lotUserId||(vendors[0]&&vendors[0].id);
  const selUser=vendors.find(u=>Number(u.id)===Number(selId))||vendors[0];
  return layout(`<h1>Loterías por vendedor</h1>
<div class="card" style="border-color:#38bdf8"><h2>Asignar loterías</h2>
<p class="small">Por defecto cada vendedor puede vender <b>todas</b> las loterías activas. Marque <b>Restringir loterías</b> y seleccione solo las permitidas en el POS.</p>
<select id="lotUserPick" class="inp" onchange="state.lotUserId=Number(this.value);render()">${vendors.map(u=>`<option value="${u.id}" ${Number(u.id)===Number(selUser?.id)?'selected':''}>${u.name} (${u.username})</option>`).join('')}</select>
${selUser?`<div style="display:grid;grid-template-columns:minmax(220px,360px) 1fr;gap:10px;align-items:end;margin:12px 0"><div><label class="small">Modo de acceso</label><select id="lotUserMode" class="inp" onchange="setLotUserMode(this.value)"><option value="all" ${userLotMode(selUser)==='all'?'selected':''}>Todas las loterías activas</option><option value="selected" ${userLotMode(selUser)==='selected'?'selected':''}>Solo loterías seleccionadas</option></select></div><div id="lotUserModeHint" class="small" style="padding-bottom:8px">${userLotMode(selUser)==='all'?'El vendedor puede usar todas las loterías activas.':'Solo podrá usar las loterías marcadas abajo.'}</div></div>
<div style="margin-bottom:8px"><button type="button" class="btn ghost smallbtn" onclick="toggleAllUserLots(${selUser.id},true)">Marcar todas</button> <button type="button" class="btn ghost smallbtn" onclick="toggleAllUserLots(${selUser.id},false)">Quitar todas</button></div>
<div id="lotUserChecks" style="max-height:340px;overflow:auto;border:1px solid #28415f;border-radius:8px;padding:8px">${lotuserChecksHtml(selUser.id,selUser,lots)}</div>
<button class="btn" style="margin-top:10px" onclick="saveUserLotteries(${selUser.id},this)">Guardar y verificar</button>`:'<p class="small">No hay usuarios vendedores activos.</p>'}
</div>
<div class="card"><h2>Resumen por usuario</h2>
<table class="table"><tr><th>Vendedor</th><th>Usuario</th><th>Loterías permitidas</th><th>Acción</th></tr>
${(d.users||[]).filter(u=>Number(u.roleId)===2).map(u=>`<tr><td><b>${u.name}</b></td><td>${u.username}</td><td class="small">${userLotSummary(u,lots)}</td><td><button class="btn smallbtn" onclick="state.lotUserId=${u.id};go('lotuser')">Editar</button></td></tr>`).join('')}
</table></div>`);
}
if(state.tab==='superpale'){
  const lotOpts=(d.lotteries||[]).filter(l=>l.active!==false).map(l=>`<option value="${l.id}">${l.name}</option>`).join('');
  const userOpts=(d.users||[]).filter(u=>u.active!==false).map(u=>`<option value="${u.id}">${u.name} (${u.username})</option>`).join('');
  const globalBlocked=(d.settings.superPaleBlockedPairs||[]);
  const globalAllowed=(d.settings.superPalePairs||[]);
  const userBlockedRows=(d.users||[]).flatMap(u=>(u.superPaleBlockedPairs||[]).map(p=>({userId:u.id,username:u.username,name:u.name,p})));
  const userAllowedRows=(d.users||[]).flatMap(u=>(u.superPalePairs||[]).map(p=>({userId:u.id,username:u.username,name:u.name,p})));
  return layout(`<h1>Control Súper Palé</h1>
<p class="small">Seleccione vendedor y loterías en cada sección, luego pulse <b>Guardar cambios</b>. Los pares <b style="color:#ef4444">BLOQUEADOS</b> impiden jugar ese Súper Palé. Al eliminar un bloqueo, el vendedor puede volver a jugarlo.</p>
<div class="card" style="border-color:#ef4444"><h2>🚫 Pares BLOQUEADOS por vendedor</h2>
<p class="small">Estos son los Súper Palé que <b>NO</b> puede jugar cada usuario. Pulse <b>Eliminar / Permitir de nuevo</b> para quitar el bloqueo.</p>
<table class="table"><tr><th>Vendedor</th><th>Usuario</th><th>Lotería A</th><th>Lotería B</th><th>Acción</th></tr>
${userBlockedRows.length?userBlockedRows.map(r=>spPairRow(d.lotteries,r.p,`<td><b>${r.name}</b></td><td>${r.username}</td>`,`removeUserSuperPaleBlocked(${r.userId},${Number(r.p.a??r.p[0])},${Number(r.p.b??r.p[1])})`)).join(''):'<tr><td colspan="5">No hay pares bloqueados por vendedor. Todos pueden jugar según las reglas generales.</td></tr>'}
</table>
<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
  <select id="spBlockUser" class="inp">${userOpts}</select>
  <select id="spBlockA" class="inp">${lotOpts}</select>
  <select id="spBlockB" class="inp">${lotOpts}</select>
</div>
<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">
  <button class="btn danger" style="min-width:220px;font-weight:700" onclick="addUserSuperPaleBlocked()">💾 Guardar cambios — Bloquear par</button>
</div>
</div>
<div class="card" style="border-color:#ef4444"><h2>🚫 Pares BLOQUEADOS globales (todos los usuarios)</h2>
<table class="table"><tr><th>Lotería A</th><th>Lotería B</th><th>Acción</th></tr>
${globalBlocked.length?globalBlocked.map(p=>spPairRow(d.lotteries,p,'',`removeGlobalSuperPaleBlocked(${Number(p.a??p[0])},${Number(p.b??p[1])})`)).join(''):'<tr><td colspan="3">No hay pares bloqueados globales.</td></tr>'}
</table>
<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
  <select id="spGlobBlockA" class="inp">${lotOpts}</select>
  <select id="spGlobBlockB" class="inp">${lotOpts}</select>
</div>
<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">
  <button class="btn danger" style="min-width:220px;font-weight:700" onclick="addGlobalSuperPaleBlocked()">💾 Guardar cambios — Bloquear global</button>
</div>
</div>
<div class="card" style="border-color:#22c55e"><h2>✅ Pares PERMITIDOS por vendedor (lista blanca)</h2>
<p class="small">Si agrega pares aquí, el vendedor <b>solo</b> podrá jugar esos Súper Palé. Si la lista está vacía, no hay restricción extra (excepto bloqueados).</p>
<table class="table"><tr><th>Vendedor</th><th>Usuario</th><th>Lotería A</th><th>Lotería B</th><th>Acción</th></tr>
${userAllowedRows.length?userAllowedRows.map(r=>spPairRow(d.lotteries,r.p,`<td><b>${r.name}</b></td><td>${r.username}</td>`,`removeUserSuperPalePair(${r.userId},${Number(r.p.a??r.p[0])},${Number(r.p.b??r.p[1])})`)).join(''):'<tr><td colspan="5">Ningún vendedor tiene lista blanca propia.</td></tr>'}
</table>
<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
  <select id="spAllowUser" class="inp">${userOpts}</select>
  <select id="spAllowA" class="inp">${lotOpts}</select>
  <select id="spAllowB" class="inp">${lotOpts}</select>
</div>
<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">
  <button class="btn" style="min-width:220px;font-weight:700;background:#22c55e;border-color:#16a34a" onclick="addUserSuperPaleAllowed()">💾 Guardar cambios — Permitir par</button>
</div>
</div>
<div class="card" style="border-color:#22c55e"><h2>✅ Pares PERMITIDOS globales</h2>
<table class="table"><tr><th>Lotería A</th><th>Lotería B</th><th>Acción</th></tr>
${globalAllowed.length?globalAllowed.map(p=>spPairRow(d.lotteries,p,'',`removeSuperPalePair(${Number(p.a??p[0])},${Number(p.b??p[1])})`)).join(''):'<tr><td colspan="3">Sin lista blanca global — todas las combinaciones habilitadas pueden jugarse.</td></tr>'}
</table>
<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
  <select id="spGlobAllowA" class="inp">${lotOpts}</select>
  <select id="spGlobAllowB" class="inp">${lotOpts}</select>
</div>
<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">
  <button class="btn" style="min-width:220px;font-weight:700;background:#22c55e;border-color:#16a34a" onclick="addSuperPalePair()">💾 Guardar cambios — Permitir global</button>
  <button class="btn ghost" onclick="clearSuperPalePairs()">Quitar todos (permitir todos)</button>
</div>
</div>
<div class="card"><h2>ℹ️ Dónde se guarda</h2>
<p class="small">Los datos se guardan en la base de datos (<code>database/db.json</code>):</p>
<ul class="small"><li><b>Bloqueados globales:</b> settings.superPaleBlockedPairs</li><li><b>Permitidos globales:</b> settings.superPalePairs</li><li><b>Por vendedor bloqueados:</b> users[].superPaleBlockedPairs</li><li><b>Por vendedor permitidos:</b> users[].superPalePairs</li></ul>
</div>`);
}
if(state.tab==='roles')return layout(`<h1>Roles y permisos</h1>
${isSubAdmin()?'<div class="card"><p class="small">Usted es <b>Sub Administrador</b>: opera usuarios, bancas, dispositivos, ventas y reportes. No puede modificar al administrador principal, licencias de banca, seguridad global ni publicar APK.</p></div>':''}
<div class="card"><h2>Jerarquía</h2><ul class="small"><li><b>Administrador</b> — control total (usted principal)</li><li><b>Sub Administrador</b> — casi todo el panel, debajo del admin</li><li><b>Vendedor</b> — solo POS/APK según permisos</li></ul></div>
${table(d.roles,['id','name','code','active'])}
<div class="card"><b>Permisos disponibles:</b><br>${d.permissions.join(' · ')}</div>`);
if(state.tab==='bancas')return layout(`<h1>🏪 Bancas Pro</h1>
<div class="card vf155-info-card"><b>Gestión independiente de banca, estado y licencia</b><p class="small">La eliminación completa borra la banca, su estado/licencia, libera sus dispositivos, cierra sesiones y reasigna usuarios a otra banca disponible. Los tickets históricos se conservan.</p></div>
${branchManageCardHtml(d,'bnc')}
<div class="card"><h2>Licencias, estado y eliminación completa</h2>
<div class="vf155-table-scroll"><table class="table"><tr><th>ID</th><th>Nombre</th><th>Código</th><th>Activa</th><th>Licencia</th><th>Vence</th><th>Acciones</th></tr>
${d.branches.map(b=>`<tr><td>${b.id}</td><td><b>${vf152Esc(b.name)}</b></td><td>${vf152Esc(b.code||'—')}</td><td>${b.active!==false?'<span class="vf155-state ok">✅ Activa</span>':'<span class="vf155-state off">⛔ Inactiva</span>'}</td><td>${b.licenseActive!==false?'<span class="vf155-state ok">🔑 Activa</span>':'<span class="vf155-state warn">🔒 Suspendida</span>'}</td><td>${vf152Esc(b.licenseExpiresAt||'Sin vencimiento')}</td><td><div class="vf155-actions"><button class="btn smallbtn" onclick="branchLicense(${b.id},true)">Activar licencia</button><button class="btn smallbtn danger" onclick="branchLicense(${b.id},false)">Suspender licencia</button><button class="btn smallbtn ghost" onclick="toggleBranch(${b.id},${b.active===false})">${b.active===false?'Activar banca':'Desactivar banca'}</button>${isSuperAdmin()&&Number(b.id)!==1?`<button class="btn smallbtn vf155-delete-complete" onclick="vf155DeleteBranchComplete(${b.id})">🗑 Eliminar banca completa</button>`:''}</div></td></tr>`).join('')}
</table></div></div>
<div class="card"><h2>Guía de seguridad</h2><p class="small">Para eliminar una banca completa se solicitará: <b>1)</b> contraseña actual del administrador Master y <b>2)</b> escribir exactamente el nombre de la banca. La Banca Principal #1 queda protegida.</p></div>`);
if(state.tab==='dispositivos'){const ui=devicesUiList(d); const pendingAuthLive=countPendingAuthLive(ui); const pendingAuthStored=(d.devices||[]).filter(isDevicePendingAuthStored).length; const pendingApk=(d.devices||[]).filter(isDevicePendingApk).length; const activeDeviceSessions=ui.reduce((n,x)=>n+Number(x.activeSessionCount||0),0); const df=state.deviceFilter||'all'; return layout(`<h1>Gestión de dispositivos</h1>
<p class="small">Para <b>activar equipos nuevos</b> use el menú <button class="btn smallbtn" onclick="go('equipos')">★ Activar equipos</button>. Aquí administra bloqueos, desvincular y ver historial.</p>
<div class="grid">
  <div class="card"><h2>Anti-copia APK</h2><p>Cada equipo tiene código único (ej. SUNMI-001) y hardware vinculado. Si copian el APK a otro equipo, el login falla.</p><button class="btn" onclick="setDeviceSecurity(true)">Exigir autorización</button><button class="btn ghost" onclick="setDeviceSecurity(false)">Permitir todos</button><p>Estado: <b>${d.settings.requireAuthorizedDevice?'Solo autorizados':'Permitir todos'}</b> · Hardware: <b>${d.settings.requireHardwareBinding?'Obligatorio':'Opcional'}</b></p></div>
  <div class="card"><h2>Resumen en tiempo real</h2><p>Registrados: <b>${d.devices.length}</b> · <b style="color:#ef4444">En línea sin autorizar: ${pendingAuthLive}</b> · Pend. primer login: <b style="color:#fbbf24">${pendingApk}</b> · WS live: <b style="color:#22c55e">${(state.wsStats&&state.wsStats.pos)||0}</b> · Sesiones activas: <b style="color:#38bdf8">${activeDeviceSessions}</b> · Bloqueados: <b style="color:#ef4444">${d.devices.filter(x=>x.blocked).length}</b></p>
  <p class="small">La lista de espera solo muestra equipos <b>conectados ahora</b> (actualiza cada 12 s). Los que cierran la APK se borran solos tras 15 min sin conexión.${pendingAuthStored>pendingAuthLive?` · <span style="color:#64748b">${pendingAuthStored-pendingAuthLive} registro(s) antiguo(s) oculto(s)</span>`:''}</p>
  <button class="btn ghost" onclick="purgeStaleDevices()">🧹 Limpiar equipos offline</button> <button class="btn ghost" onclick="refreshDevicesModule()">↻ Actualizar ahora</button>
  </div>
</div>
<div class="card" style="border-color:#22c55e;background:#0b2118"><b style="color:#86efac">● Estado autoritativo del servidor</b><div class="small">Fuente: ${state.deviceSnapshotSource||'SERVER_AUTHORITATIVE'} · Última lectura: ${state.deviceSnapshotAt?fmtDt(state.deviceSnapshotAt):'—'}. Las acciones solo se muestran como aplicadas después de verificarse en el servidor.</div></div>
${deviceLimitPolicyHtml()}
${pendingDevicesCardHtml(d)}
${reinstallDevicesCardHtml(d)}
${pendingLoginDevicesCardHtml(d)}
${pendingEquiposLinkHtml(d)}
<div class="card"><h2>Dispositivos registrados</h2>
<div style="margin-bottom:10px;display:flex;flex-wrap:wrap;gap:8px">
  <button class="btn ${df==='all'?'':'ghost'}" onclick="setDeviceFilter('all')">Todos (${d.devices.length})</button>
  <button class="btn ${df==='pending_auth'?'':'ghost'}" onclick="setDeviceFilter('pending_auth')">En línea sin autorizar${pendingAuthLive?' ('+pendingAuthLive+')':''}</button>
  <button class="btn ${df==='pending_login'?'':'ghost'}" onclick="setDeviceFilter('pending_login')">Pendiente primer login${pendingApk?' ('+pendingApk+')':''}</button>
  <button class="btn ${df==='active'?'':'ghost'}" onclick="setDeviceFilter('active')">Activados</button>
</div>
<div style="overflow:auto;max-width:100%"><table class="table"><tr><th>Código / Banca</th><th>Nombre</th><th>Modelo / Android</th><th>Android ID / IMEI</th><th>IP</th><th>APK</th><th>Última conexión</th><th>Online</th><th>Auth</th><th>Bloq</th><th>Vinc</th><th>Sesiones</th><th>Acciones</th></tr>${devicesRows(d)}</table></div></div>
<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">🔐 Sesiones del sistema</h2><div><button class="btn ghost smallbtn" onclick="showSessions()">Actualizar sesiones</button> <button class="btn ghost smallbtn" onclick="clearExpiredSessions()">Limpiar vencidas</button></div></div><p class="small">Puede cerrar una sesión específica sin bloquear el usuario ni desvincular el equipo.</p><div id="sessionsBox" class="small">Pulse <b>Actualizar sesiones</b>.</div></div>`);}
if(state.tab==='loterias')return layout(`<h1>🎰 Loterías Pro (${d.lotteries.length})</h1>
<div class="card" style="border-color:#22c55e"><h2>Catálogo completo RD + Internacionales</h2>
<p class="small">El sistema incluye <b>${d.lotteries.length}</b> loterías en catálogo. Las 15 Anguilla se cargan con horarios desde 8:00 AM hasta 10:00 PM.</p>
<div class="row"><button class="btn" onclick="vf188SyncAnguillaCatalog()">🇦🇮 Añadir/actualizar todas las Anguilla</button><span class="small">La operación crea un respaldo automático y evita duplicados.</span></div>
</div>
<div class="card row"><input id="lname" class="inp" placeholder="Nombre lotería"><input id="lgroup" class="inp" placeholder="Grupo" value="Dominicanas"><input id="open" class="inp" type="text" inputmode="numeric" value="08:00 AM" placeholder="08:00 AM"><input id="close" class="inp" type="text" inputmode="numeric" value="08:00 PM" placeholder="08:00 PM"><button class="btn" onclick="createLottery()">Crear</button></div>
<div class="card" style="border-color:#38bdf8"><h2>Configuración por lotería</h2>
<p class="small">Tipos permitidos y abreviaturas de ticket en una sola tarjeta por lotería. Súper Palé siempre requiere <b>2 loterías diferentes</b> en el POS.</p>
${d.lotteries.map(l=>`<div class="card vf155-lottery-card" style="margin:8px 0"><div class="vf155-lottery-head"><div><h3>${vf152Esc(l.name)}</h3><p class="small">#${l.id} · ${vf152Esc(l.group||'—')} · ${formatAdminClock12(l.openTime)} → ${formatAdminClock12(l.closeTime)} · ${l.isOpen?'Abierta':'Cerrada'}</p></div><div class="vf155-lottery-toggle">${l.active!==false?'<span class="vf155-state ok">✅ ACTIVA</span>':'<span class="vf155-state off">⛔ DESACTIVADA</span>'}<button class="btn smallbtn ${l.active!==false?'danger':' '}" onclick="vf155ToggleLotteryActive(${l.id},${l.active===false})">${l.active!==false?'Desactivar':'Activar'}</button>${isSuperAdmin()?`<button class="btn smallbtn danger" onclick="vf188DeleteLottery(${l.id})">🗑 Eliminar</button>`:''}</div></div>
<div style="margin:8px 0"><b class="small">Tipos permitidos</b><br>
<label><input type="checkbox" id="lot${l.id}_directo" ${(!l.allowedTypes||l.allowedTypes.includes('directo'))?'checked':''}> Directo</label><br>
<label><input type="checkbox" id="lot${l.id}_pale" ${(!l.allowedTypes||l.allowedTypes.includes('pale'))?'checked':''}> Palé</label><br>
<label><input type="checkbox" id="lot${l.id}_superpale" ${(!l.allowedTypes||l.allowedTypes.includes('superpale'))?'checked':''}> Súper Palé</label><br>
<label><input type="checkbox" id="lot${l.id}_tripleta" ${(!l.allowedTypes||l.allowedTypes.includes('tripleta'))?'checked':''}> Tripleta</label><br>
<label><input type="checkbox" id="lot${l.id}_pega4" ${(!l.allowedTypes||l.allowedTypes.includes('pega4'))?'checked':''}> Pega 4</label><br>
<button class="btn" onclick="saveLotteryTypes(${l.id})">Guardar tipos</button></div>
<div style="margin:8px 0;border-top:1px dashed #334155;padding-top:8px"><b class="small">Abreviaturas en ticket</b>
<label class="small">Código ticket (todas las jugadas)<input id="lot${l.id}_shortCode" class="inp" value="${l.shortCode||l.shortCodes?.directo||''}" placeholder="NAC"></label>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px">
<label class="small">Directo<input id="lot${l.id}_sc_directo" class="inp" value="${l.shortCodes?.directo||l.shortCode||''}" placeholder="NAC"></label>
<label class="small">Palé<input id="lot${l.id}_sc_pale" class="inp" value="${l.shortCodes?.pale||l.shortCode||''}" placeholder="NAC"></label>
<label class="small">Tripleta<input id="lot${l.id}_sc_tripleta" class="inp" value="${l.shortCodes?.tripleta||l.shortCode||''}" placeholder="NAC"></label>
<label class="small">Pega 4<input id="lot${l.id}_sc_pega4" class="inp" value="${l.shortCodes?.pega4||l.shortCode||''}" placeholder="NAC"></label>
</div><button class="btn" onclick="saveLotteryShortCodes(${l.id})">Guardar abreviaturas</button></div></div>`).join('')}
</div>
${tableActions(d.lotteries,['id','name','group','openTime','closeTime','isOpen','active'],'lottery')}`);
if(state.tab==='horarios')return layout(`<h1>Horarios manuales</h1><div class="card vf202-schedule-all"><label>Apertura general<input id="allOpen" class="inp vf202-time-input" type="time" step="60" value="08:00"></label><label>Cierre general<input id="allClose" class="inp vf202-time-input" type="time" step="60" value="20:00"></label><button class="btn" onclick="applySchedules()">Aplicar a todas</button></div><div class="grid vf202-schedule-grid">${d.lotteries.map(l=>`<div class="card vf202-schedule-card ${l.isOpen?'vf202-open':'vf202-closed'}"><div class="vf202-schedule-head"><h3>${l.name}</h3><span class="vf202-schedule-state">${l.isOpen?'ABIERTA':'CERRADA'}</span></div><div class="vf202-schedule-times"><label>Apertura<input class="inp vf202-time-input" id="op${l.id}" type="time" step="60" value="${String(l.openTime||'08:00').slice(0,5)}"></label><label>Cierre<input class="inp vf202-time-input" id="cl${l.id}" type="time" step="60" value="${String(l.closeTime||'20:00').slice(0,5)}"></label></div><button class="btn vf202-save-schedule" onclick="updateLottery(${l.id})">Guardar horario</button></div>`).join('')}</div>`);
if(state.tab==='recargas')return layout(vf253TopupsHtml());
if(state.tab==='ventas')return layout(vf230SaleHtml(d));
if(state.tab==='ventasgeneral')return layout(vf230SalesProHtml(d));
if(state.tab==='tickets')return layout(vf156TicketsProHtml(d));


if(state.tab==='validar')return layout(`<h1>Validar ticket</h1><div class="card"><p>Busca un ticket por código de validación para verificar si existe, su estado, premio y si se puede pagar.</p><div class="row"><input id="vcode" class="inp" placeholder="Código ej: VF-ABC123"><button class="btn" onclick="verifyTicket()">Validar</button></div></div><div id="verifyResult"></div>`);

if(state.tab==='clientes')return layout(`<h1>👥 Clientes Pro</h1><div class="card row vf155-customer-create"><input id="cname" class="inp" placeholder="Nombre cliente"><input id="cphone" class="inp" placeholder="Teléfono"><button class="btn" onclick="saveCustomer()">➕ Guardar cliente</button></div><div class="card"><div class="vf155-table-scroll"><table class="table"><tr><th>ID</th><th>Nombre</th><th>Teléfono</th><th>Tickets</th><th>Vendido</th><th>Premio</th><th>Creado</th><th>Acción</th></tr>${d.customers.map(c=>`<tr><td>${c.id}</td><td><b>${vf152Esc(c.name||'')}</b></td><td>${vf152Esc(c.phone||'—')}</td><td>${Number(c.tickets||0)}</td><td>RD$ ${Number(c.sold||0).toLocaleString('es-DO')}</td><td>RD$ ${Number(c.prize||0).toLocaleString('es-DO')}</td><td>${fmtDt(c.createdAt)}</td><td><button class="btn smallbtn danger" onclick="vf155DeleteCustomer(${c.id})">🗑 Eliminar</button></td></tr>`).join('')||'<tr><td colspan="8">Sin clientes.</td></tr>'}</table></div></div>`);
if(state.tab==='resultados')return layout(vf183ResultsHtml(d));

if(state.tab==='fuentes')return layout(vf183SourcesHtml(d));
if(state.tab==='premios')return layout(vf156PrizesHtml(d));
if(state.tab==='monitoreo')return layout(vf152MonitoringHtml(d));
if(state.tab==='caja')return layout(`<h1>💵 Caja y sesiones APK</h1><div class="card vf155-info-card"><b>La apertura y cierre operativo se realiza también desde el dispositivo Android.</b><p class="small">Cada vendedor abre su caja, el sistema calcula lo vendido, premios pagados, entrega al banquero y efectivo esperado; luego registra el cierre y la diferencia.</p></div><div class="grid"><div class="card"><div class="small">Vendido</div><div class="kpi">RD$ ${d.stats.sold||0}</div></div><div class="card"><div class="small">Pagado</div><div class="kpi">RD$ ${d.stats.paid||0}</div></div><div class="card"><div class="small">Balance</div><div class="kpi">RD$ ${(d.stats.sold||0)-(d.stats.paid||0)}</div></div></div><div class="card row"><select id="ctype" class="inp"><option value="ingreso">Ingreso</option><option value="egreso">Egreso</option></select><input id="camount" class="inp" type="number" placeholder="Monto"><input id="cconcept" class="inp" placeholder="Concepto"><button class="btn" onclick="cashMovement()">Guardar movimiento</button><button class="btn" onclick="vf170ExportBackup()">Exportar backup</button></div><div class="card"><h2>Sesiones de caja Android</h2><div class="vf155-table-scroll"><table class="table"><tr><th>Usuario</th><th>Banca</th><th>Apertura</th><th>Cierre</th><th>Fondo</th><th>Diferencia</th><th>Estado</th></tr>${d.cashSessions.map(x=>`<tr><td>${vf152Esc(x.username||x.userId)}</td><td>${x.branchId}</td><td>${fmtDt(x.openedAt)}</td><td>${x.closedAt?fmtDt(x.closedAt):'—'}</td><td>RD$ ${Number(x.openingAmount||0).toLocaleString('es-DO')}</td><td>${x.difference==null?'—':'RD$ '+Number(x.difference).toLocaleString('es-DO')}</td><td>${x.closedAt?'<span class="vf155-state off">🔒 Cerrada</span>':'<span class="vf155-state ok">🟢 Abierta</span>'}</td></tr>`).join('')||'<tr><td colspan="7">Sin sesiones.</td></tr>'}</table></div></div><h2>Movimientos manuales</h2>${table(d.cashMovements||[],['createdAt','type','amount','concept','branchId','userId'])}`);

if(state.tab==='cierre')return layout(`<h1>Cierre diario</h1><div class="card"><h2>Crear cierre</h2><div class="row"><input id="closeDate" class="inp multi-date" type="date" data-multi-date value="${new Date().toISOString().slice(0,10)}" placeholder="Desde — Hasta"><select id="closeBranch" class="inp"><option value="all">Todas las bancas</option>${d.branches.map(b=>`<option value="${b.id}">${b.name}</option>`).join('')}</select><button class="btn" onclick="createClosure()">Generar cierre</button></div><p class="small">Calendario único: elija DESDE y HASTA para generar cierres de todo el rango.</p></div><div class="card"><h2>Cierres generados</h2><table class="table"><tr><th>Fecha</th><th>Banca</th><th>Tickets</th><th>Vendido</th><th>Premio</th><th>Pagado</th><th>Pendiente</th><th>Neto</th><th>Creado</th></tr>${(d.dailyClosures||[]).map(c=>`<tr><td>${c.date}</td><td>${c.branchId}</td><td>${c.tickets}</td><td>RD$ ${c.sold}</td><td>RD$ ${c.prize}</td><td>RD$ ${c.paid}</td><td>RD$ ${c.pending}</td><td>RD$ ${c.net}</td><td>${c.createdAt}</td></tr>`).join('')||'<tr><td colspan="9">Sin cierres generados.</td></tr>'}</table></div>`);

if(state.tab==='reportes'){
const today=new Date().toISOString().slice(0,10);
const reportDates=state.reportDates!==undefined?state.reportDates:[today];
const branchFilter=state.reportBranch||'all';
let tickets=d.tickets||[];
if(reportDates.length) tickets=tickets.filter(t=>reportDates.includes((t.createdAt||'').slice(0,10)));
if(branchFilter!=='all') tickets=tickets.filter(t=>String(t.branchId)===String(branchFilter));
const sold=tickets.reduce((a,t)=>a+tSold(t),0);
const prizes=tickets.reduce((a,t)=>a+tPrize(t),0);
const paid=tickets.filter(t=>t.status==='PAGADO').reduce((a,t)=>a+tPaid(t),0);
const canceled=tickets.filter(t=>t.status==='ANULADO').length;
const winners=tickets.filter(t=>t.status==='GANADOR').length;
// Por banca
const byBranch={};
tickets.forEach(t=>{const b=(d.branches.find(b=>Number(b.id)===Number(t.branchId))||{}).name||('Banca '+t.branchId);byBranch[b]=(byBranch[b]||{sold:0,tickets:0,prize:0,paid:0});byBranch[b].tickets++;byBranch[b].sold+=tSold(t);byBranch[b].prize+=tPrize(t);byBranch[b].paid+=tPaid(t)});
// Por lotería
const byLottery={};
tickets.forEach(t=>{if(String(t.status||'')==='ANULADO')return;(t.plays||[]).forEach(p=>{const ln=(d.lotteries.find(l=>Number(l.id)===Number(p.lotteryId||t.lotteryId))||{}).name||('Lotería '+p.lotteryId);byLottery[ln]=(byLottery[ln]||{sold:0,tickets:0});byLottery[ln].tickets++;byLottery[ln].sold+=Number(p.amount||0)})});
// Por dia
const byDay={};
tickets.forEach(t=>{const day=(t.createdAt||'').slice(0,10);if(!day)return;byDay[day]=(byDay[day]||{sold:0,tickets:0});byDay[day].tickets++;byDay[day].sold+=tSold(t)});
const maxSold=Math.max(...Object.values(byDay).map(x=>x.sold),1);
return layout(`<h1>Reportes y estadísticas</h1>
<div class="card">
  <div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end">
    <div><div class="small">Desde — Hasta (un calendario)</div><input class="inp multi-date" type="date" data-multi-date id="rptDates" value="${reportDates.join(',')}" placeholder="Desde — Hasta" onchange="state.reportDates=MultiDatePicker.getDates(this);render()"></div>
    <div><div class="small">Banca</div><select class="inp" id="rptBranch" onchange="state.reportBranch=this.value;render()"><option value="all">Todas</option>${d.branches.map(b=>`<option value="${b.id}" ${String(branchFilter)===String(b.id)?'selected':''}>${b.name}</option>`).join('')}</select></div>
    <button class="btn" onclick="state.reportDates=[new Date().toISOString().slice(0,10)];state.reportBranch='all';render()">Hoy</button>
    <button class="btn ghost" onclick="const m=new Date();m.setDate(1);const t=new Date().toISOString().slice(0,10);state.reportDates=MultiDatePicker.expandRange(m.toISOString().slice(0,10),t);render()">Este mes</button>
    <button class="btn ghost" onclick="state.reportDates=[];state.reportBranch='all';render()">Todo</button>
    <button class="btn ghost" onclick="exportReportPDF()">📄 Exportar PDF</button>
    <button class="btn ghost" onclick="exportCSV()">📊 Exportar CSV</button>
    <button class="btn ghost" onclick="createManualBackup()">💾 Backup ahora</button>
    <button class="btn ghost" onclick="vf170OpenRecoveryCenter()">🧰 Recuperación</button>
  </div>
</div>
<div class="grid">
  <div class="card"><div class="small">Tickets</div><div class="kpi">${tickets.length}</div></div>
  <div class="card"><div class="small">Vendido</div><div class="kpi">RD$ ${sold.toLocaleString()}</div></div>
  <div class="card"><div class="small">Premios calculados</div><div class="kpi">RD$ ${prizes.toLocaleString()}</div></div>
  <div class="card"><div class="small">Pagado</div><div class="kpi">RD$ ${paid.toLocaleString()}</div></div>
  <div class="card"><div class="small">Balance neto</div><div class="kpi" style="color:${sold-paid>=0?'#22c55e':'#ef4444'}">RD$ ${(sold-paid).toLocaleString()}</div></div>
  <div class="card"><div class="small">Ganadores pend.</div><div class="kpi" style="color:#facc15">${winners}</div></div>
  <div class="card"><div class="small">Anulados</div><div class="kpi">${canceled}</div></div>
  <div class="card"><div class="small">Margen</div><div class="kpi">${sold>0?Math.round((1-prizes/sold)*100):0}%</div></div>
</div>
<div class="card"><h2>Ventas por banca</h2>
<table class="table"><tr><th>Banca</th><th>Tickets</th><th>Vendido</th><th>Premio</th><th>Pagado</th><th>Neto</th></tr>
${Object.entries(byBranch).map(([name,s])=>`<tr><td><b>${name}</b></td><td>${s.tickets}</td><td>RD$ ${s.sold.toLocaleString()}</td><td>RD$ ${s.prize.toLocaleString()}</td><td>RD$ ${s.paid.toLocaleString()}</td><td style="color:${s.sold-s.paid>=0?'#22c55e':'#ef4444'}">RD$ ${(s.sold-s.paid).toLocaleString()}</td></tr>`).join('')||'<tr><td colspan="6">Sin datos</td></tr>'}
</table></div>
<div class="card"><h2>Ventas por día</h2>
<div style="display:flex;flex-direction:column;gap:4px;margin-top:8px">
${Object.entries(byDay).sort((a,b)=>a[0].localeCompare(b[0])).map(([day,s])=>{const pct=Math.round((s.sold/maxSold)*100);return`<div style="display:flex;align-items:center;gap:8px"><span class="small" style="width:90px;flex-shrink:0">${day}</span><div style="flex:1;background:#1e293b;border-radius:4px;height:18px"><div style="width:${pct}%;background:#22c55e;border-radius:4px;height:100%;min-width:2px"></div></div><span class="small" style="width:80px;text-align:right">RD$ ${s.sold.toLocaleString()}</span><span class="small" style="width:40px;text-align:right;color:#64748b">${s.tickets}t</span></div>`}).join('')||'<p class="small">Sin datos para este período</p>'}
</div></div>
<div class="card"><h2>Ventas por lotería</h2>
<table class="table"><tr><th>Lotería</th><th>Jugadas</th><th>Vendido</th></tr>
${Object.entries(byLottery).map(([name,s])=>`<tr><td>${name}</td><td>${s.tickets}</td><td>RD$ ${s.sold.toLocaleString()}</td></tr>`).join('')||'<tr><td colspan="3">Sin datos</td></tr>'}
</table></div>
<div class="card"><h2>Últimos tickets del período</h2>
<table class="table"><tr><th>Código</th><th>Banca</th><th>Vendido</th><th>Premio</th><th>Estado</th><th>Fecha</th></tr>
${tickets.slice(0,50).map(t=>`<tr><td>${t.code}</td><td>${(d.branches.find(b=>Number(b.id)===Number(t.branchId))||{}).name||t.branchId}</td><td>RD$ ${t.total}</td><td>RD$ ${t.prize||0}</td><td>${t.status}</td><td>${fmtDt(t.createdAt)}</td></tr>`).join('')||'<tr><td colspan="6">Sin tickets</td></tr>'}
</table></div>`)};

if(state.tab==='auditoria')return layout(`<h1>🛡 Auditoría completa</h1><div class="card vf155-audit-toolbar"><div><b>Archivo recuperable V170</b><p class="small">Al limpiar, los registros no se destruyen: pasan a un archivo recuperable. Archivados: <b>${Number(d.auditArchiveCount||0)}</b>.</p></div>${isSuperAdmin()?'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" onclick="vf170LoadAuditArchive()">📦 Ver archivo</button><button class="btn danger" onclick="vf155ClearAuditAll()">🧹 Archivar toda la auditoría</button><button class="btn" onclick="vf170OpenRecoveryCenter()">🧰 Recuperación</button></div>':'<span class="small">Solo Master administra archivo y recuperación</span>'}</div><div id="vf170AuditArchiveBox"></div><div class="card"><div class="vf155-table-scroll"><table class="table"><tr><th>Fecha</th><th>Usuario</th><th>Dispositivo</th><th>Acción</th><th>Detalle</th><th>Archivar</th></tr>${d.audit.slice(0,200).map(x=>`<tr><td>${fmtDt(x.createdAt)}</td><td>${vf152Esc(x.username||x.user||'')}</td><td>${vf152Esc(x.deviceCode||'—')}</td><td><b>${vf152Esc(x.action||'')}</b></td><td>${vf152Esc(x.detail||'')}</td><td>${isSuperAdmin()?`<button class="btn smallbtn danger" onclick="vf155ClearAuditOne(${x.id})">📦</button>`:'—'}</td></tr>`).join('')||'<tr><td colspan="6">Sin registros.</td></tr>'}</table></div></div><div id="vf170RecoveryModalHost"></div>`);
if(state.tab==='impresion')return layout(`<h1>Impresión universal</h1><div class="card" style="border-color:#38bdf8;max-width:560px">${ticketFontSizeCardHtml(d.settings,'ticketPrintFontSizeImp')}</div><div class="grid"><div class="card"><h2>Registrar impresora</h2><input id="prName" class="inp" placeholder="Nombre" value="Impresora principal"><select id="prType" class="inp"><option value="browser">Navegador</option><option value="sunmi">Sunmi nativo</option><option value="escpos">ESC/POS genérica</option><option value="bluetooth">Bluetooth</option><option value="usb">USB</option><option value="network">Red/IP</option></select><select id="prWidth" class="inp"><option>58mm</option><option>80mm</option></select><input id="prIp" class="inp" placeholder="IP opcional"><input id="prPort" class="inp" placeholder="Puerto" value="9100"><button class="btn" onclick="createPrinter()">Guardar impresora</button></div><div class="card"><h2>Prueba de impresión</h2><p>Genera vista previa y deja preparada la cola para Sunmi, ESC/POS, Bluetooth, USB, Red/IP o navegador.</p><button class="btn" onclick="printTest()">👁 Generar vista térmica flotante</button></div><div class="card"><h2>Imprimir ticket por código</h2><input id="printCode" class="inp" placeholder="Código de ticket"><button class="btn" onclick="printTicketPreview()">👁 Vista térmica flotante</button><button class="btn ghost" onclick="queuePrintJob()">Enviar a cola</button></div></div><div class="card"><h2>Impresoras registradas</h2><table class="table"><tr><th>Nombre</th><th>Tipo</th><th>Ancho</th><th>Principal</th><th>Activa</th></tr>${(d.printers||[]).map(p=>`<tr><td>${p.name}</td><td>${p.type}</td><td>${p.width}</td><td>${p.default?'Sí':'No'}</td><td>${p.active?'Sí':'No'}</td></tr>`).join('')||'<tr><td colspan="5">Sin impresoras.</td></tr>'}</table></div><div class="card"><h2>Cola de impresión</h2><table class="table"><tr><th>Código</th><th>Tipo</th><th>Ancho</th><th>Estado</th><th>Fecha</th></tr>${(d.printQueue||[]).slice(0,15).map(j=>`<tr><td>${j.code}</td><td>${j.printerType}</td><td>${j.width}</td><td>${j.status}</td><td>${j.createdAt}</td></tr>`).join('')||'<tr><td colspan="5">Cola vacía.</td></tr>'}</table></div><div class="card"><h2>Últimos tickets</h2><table class="table"><tr><th>Código</th><th>Total</th><th>Estado</th><th>Acción</th></tr>${d.tickets.slice(0,10).map(t=>`<tr><td>${t.code}</td><td>RD$ ${t.total}</td><td>${vf152MonitorStatusBadge(t.status)}</td><td><button class="btn smallbtn" onclick="previewCode('${t.code}')">👁 Ver térmico</button></td></tr>`).join('')||'<tr><td colspan="4">Sin tickets.</td></tr>'}</table></div><div id="vf155ThermalModalHost"></div>`);


if(state.tab==='ticketdiseno')return layout(`<h1>Diseño del ticket térmico</h1><div class="card" style="border-color:#38bdf8;max-width:720px">${ticketFontSizeCardHtml(d.settings,'ticketPrintFontSize')}</div><div class="grid"><div class="card"><h2>Encabezado</h2><input id="ticketHeaderTitle" class="inp" placeholder="Título principal" value="${d.settings.ticketHeaderTitle||'SISTEMA POS DE LOTERIA'}"><input id="ticketLogoText" class="inp" placeholder="Texto/logo" value="${d.settings.ticketLogoText||'LOTERIAS DOMINICANAS'}"><input id="ticketAddress" class="inp" placeholder="Dirección" value="${d.settings.ticketAddress||''}"><input id="ticketPhone" class="inp" placeholder="Teléfono" value="${d.settings.ticketPhone||''}"></div><div class="card"><h2>Formato compacto (ahorra papel)</h2><label><input id="ticketCompactFormat" type="checkbox" ${d.settings.ticketCompactFormat!==false?'checked':''}> Usar formato compacto (loterías agrupadas, sin repetir en cada línea)</label><br><br><label class="small">Separador compacto</label><input id="ticketSeparatorCompact" class="inp" placeholder="------------------------" value="${(d.settings.ticketSeparatorCompact||'------------------------').replace(/"/g,'&quot;')}"><label class="small">Mensaje de revisión (use Enter para segunda línea)</label><textarea id="ticketReviewMessage" class="inp" rows="2" placeholder="POR FAVOR REVISE SU TIKET">${(d.settings.ticketReviewMessage||'POR FAVOR REVISE SU TIKET\nAL RECIBIR').replace(/</g,'&lt;')}</textarea><label class="small">Código Súper Palé (SPL)</label><input id="ticketSuperPaleCode" class="inp" placeholder="SPL" value="${d.settings.ticketSuperPaleCode||'SPL'}">
<h3 style="margin:12px 0 6px">Abreviaturas de tipos de jugada</h3>
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
<label class="small">Quiniela / Directo<input id="pt_directo" class="inp" value="${d.settings.ticketPlayTypeCodes?.directo||'QN'}" placeholder="QN"></label>
<label class="small">Palé<input id="pt_pale" class="inp" value="${d.settings.ticketPlayTypeCodes?.pale||'PL'}" placeholder="PL"></label>
<label class="small">Tripleta<input id="pt_tripleta" class="inp" value="${d.settings.ticketPlayTypeCodes?.tripleta||'TR'}" placeholder="TR / TRIP"></label>
<label class="small">Pega 4<input id="pt_pega4" class="inp" value="${d.settings.ticketPlayTypeCodes?.pega4||'P4'}" placeholder="P4 / PEG"></label>
</div>
<p class="small">Formato en ticket: <b>LOT PL | 25-22 | RD$ 10.00</b> · Súper Palé: <b>SPL | 25-41 | RD$ 10.00</b></p>
<input id="ticketFooter2" class="inp" placeholder="Pie del ticket" value="${d.settings.ticketFooter||'GRACIAS POR PREFERIRNOS'}"></div><div class="card"><h2>Formato clásico</h2><select id="ticketWidth" class="inp"><option value="58mm" ${d.settings.ticketWidth!=='80mm'?'selected':''}>58mm</option><option value="80mm" ${d.settings.ticketWidth==='80mm'?'selected':''}>80mm</option></select><input id="ticketSeparator" class="inp" placeholder="Separador clásico" value="${d.settings.ticketSeparator||'------------------------------'}"><input id="ticketCopies" class="inp" type="number" min="1" max="3" value="${d.settings.ticketCopies||1}"><label><input id="ticketShowCustomer" type="checkbox" ${d.settings.ticketShowCustomer!==false?'checked':''}> Mostrar cliente (solo clásico)</label><br><label><input id="ticketShowValidation" type="checkbox" ${d.settings.ticketShowValidation!==false?'checked':''}> Mostrar código de validación (solo clásico)</label><br><label><input id="ticketShowQrText" type="checkbox" ${d.settings.ticketShowQrText!==false?'checked':''}> Mostrar texto QR (solo clásico)</label><br><br><button class="btn" onclick="saveTicketFormat()">Guardar diseño del ticket</button></div></div><div class="card"><h2>Vista previa rápida</h2><button class="btn" onclick="printTest()">Generar ticket de prueba</button><div id="printTestBox"></div></div><div class="card small">Formato compacto: loterías arriba y jugadas como <b>NAC QN | 25 | RD$ 10.00</b> · Palé <b>LOT PL | 25-22</b> · Súper Palé <b>SPL | 25-41</b></div>`);

if(state.tab==='compatibilidad')return layout(`<h1>Compatibilidad de dispositivos</h1><div class="grid"><div class="card"><h2>Android POS</h2><p>Preparado para Sunmi V2/V2 Pro/V2s/V3, iMin, PAX, Telpo, MoreFun y Android genérico.</p><p class="small">La compatibilidad real depende de la impresora/SDK disponible en el equipo.</p></div><div class="card"><h2>Impresoras</h2><p>Base compatible con navegador, Sunmi nativo, ESC/POS, Bluetooth, USB y Red/IP.</p><p>Formatos: <b>58mm</b> y <b>80mm</b>.</p></div><div class="card"><h2>Windows / Navegador</h2><p>Funciona desde navegador como modo de respaldo para pruebas y equipos sin SDK nativo.</p></div></div><div class="card"><h2>Reglas importantes</h2><ul><li>El POS no depende del teclado nativo Android.</li><li>El modo offline solo puede activarlo el administrador.</li><li>Los dispositivos pueden ser autorizados o bloqueados desde el panel.</li><li>El ticket térmico se adapta al ancho configurado.</li></ul></div><div class="card"><h2>Prueba recomendada</h2><p>1. Entra a POS. 2. Vende un ticket. 3. Revisa Monitoreo. 4. Ve a Impresión y genera la vista térmica del ticket.</p></div>`);

if(state.tab==='diseno')return layout(vf183DesignTabHtml(d));


if(state.tab==='syncapk')return layout(`<h1>Sincronización y Control APK</h1><div class="grid"><div class="card"><h2>Tiempo real WebSocket</h2><p>Conexiones activas: <b id="wsStatsBox">cargando...</b></p><p class="small">El POS/APK recibe cambios al instante (ventas, resultados, bloqueos, permisos). Si WS cae, usa polling cada 45 s.</p><button class="btn" onclick="loadWsStats()">Actualizar conexiones WS</button></div><div class="card"><h2>APK sincronizado</h2><p>Servidor central para ventas, tickets, resultados y reportes en tiempo real.</p><button class="btn" onclick="adminApkSync()">Probar sincronización admin ↔ APK</button><div id="syncApkBox" class="small"></div></div><div class="card"><h2>Permisos de pantallas APK</h2><label><input type="checkbox" id="permResumen" ${d.settings.screenPermissions?.resumen!==false?'checked':''}> Mostrar pantalla Resumen</label><br><label><input type="checkbox" id="permDetalle" ${d.settings.screenPermissions?.detalle!==false?'checked':''}> Mostrar pantalla Detalle</label><br><br><button class="btn" onclick="saveScreenPermissions()">Guardar permisos APK</button></div></div><div class="card"><h2>OTA / Actualización APK</h2><p class="small">Versión publicada: <b>${d.settings.apkRelease?.version||'Sin publicar'}</b> · Obligatoria: <b>${d.settings.apkRelease?.mandatory?'Sí':'No'}</b></p><input id="apkRelVersion" class="inp" placeholder="Versión ej: 1.0.69" value="${d.settings.apkRelease?.version||''}"><input id="apkRelVersionCode" class="inp" type="number" min="1"
       placeholder="versionCode ej: 3458"
       value="${Number(d.settings.apkRelease?.versionCode||0)||''}"><label>Archivo APK
  <input id="apkRelFile" class="inp" type="file"
         accept=".apk,application/vnd.android.package-archive">
</label>
<div id="otaUploadInfo" class="small" style="margin:6px 0 10px">
  Seleccione la APK firmada que desea publicar.
</div><input id="apkRelUrl" class="inp" placeholder="URL descarga APK" value="${d.settings.apkRelease?.url||''}"><input id="apkRelNotes" class="inp" placeholder="Notas de versión" value="${d.settings.apkRelease?.notes||''}"><label><input id="apkRelMandatory" type="checkbox" ${d.settings.apkRelease?.mandatory?'checked':''}> Actualización obligatoria</label><br><label><input id="apkSetMinVersion" type="checkbox"> También fijar como versión mínima</label><br><br><button class="btn" onclick="otaUploadApkV1()">Subir y publicar APK</button><button class="btn" onclick="publishApkRelease()">Publicar versión</button><button class="btn ghost" onclick="notifyApkUpdate(false)">Notificar actualización</button><button class="btn danger" onclick="notifyApkUpdate(true)">Forzar actualización</button></div><div class="card vf155-rd-sync-card"><h2>🇩🇴 Resultados automáticos RD</h2><p>Importa desde fuentes activas del backend. Si no existe ninguna fuente activa, usa Demo RD de prueba.</p><label><input type="checkbox" id="vf155AutoRdEnabled" ${d.settings.resultAutoSyncEnabled!==false?'checked':''}> Auto-importación habilitada</label><div class="vf155-actions" style="margin-top:10px"><button class="btn" onclick="importRDResults()">🔄 Importar ahora</button><button class="btn ghost" onclick="vf155LoadRdStatus()">📡 Actualizar estado</button><button class="btn ghost" onclick="vf155SaveAutoRd()">💾 Guardar automático</button></div><div id="vf155RdStatusBox" class="vf155-rd-status"><span class="small">Última sincronización: ${vf152Esc(d.settings.lastResultSyncAt||'Sin ejecutar')}</span></div></div><div class="card" style="border-color:#ef4444"><h2>🛡 Anti-fraude (reloj y validación)</h2><p class="small">Bloquea venta, validación y pago si el reloj del APK no coincide con el servidor.</p><label><input type="checkbox" id="reqTimeSync" ${d.settings.requireTimeSync!==false?'checked':''}> Exigir sincronía fecha/hora con servidor</label><br><label class="small">Tolerancia máxima (segundos)</label><input id="maxClockSkew" class="inp" type="number" min="30" max="600" value="${d.settings.maxClockSkewSeconds??120}"><br><button class="btn" onclick="saveAntiFraudSettings()">Guardar anti-fraude</button><p class="small">Recomendado: offline = Nunca · tolerancia 120 s · hora automática en Android.</p></div><div class="card"><h2>Control remoto</h2><p>Para bloquear un APK usa Dispositivos → Bloquear. El POS/APK recibirá <b>force_logout</b> por WebSocket al instante.</p></div>`);

if(state.tab==='limites')return layout(`<h1>Límites especiales y permisos POS</h1>
<div class="grid">
  <div class="card" style="border-color:#facc15"><h2>⏱ Tiempo para anular tickets</h2>
    <p class="small">El <b>vendedor</b> solo puede anular un ticket dentro de este tiempo después de venderlo. Pasado ese tiempo, el botón Anular desaparece en el POS/APK. El <b>administrador</b> puede anular en cualquier momento.</p>
    <label class="small">Minutos permitidos para anular</label>
    <input id="lim_cancel" class="inp" type="number" min="0" value="${d.settings.cancelLimitMinutes??30}">
    <p class="small">Actual: <b>${d.settings.cancelLimitMinutes??30} min</b> · Use <b>0</b> para sin límite de tiempo.</p>
    <br><button class="btn" onclick="saveCancelLimit()">Guardar tiempo de anulación</button>
  </div>
  <div class="card" style="border-color:#22c55e"><h2>💰 Límites de montos (RD$)</h2>
    <div class="vf155-limits-grid">
      <div><label class="small">Máx. ticket</label><input id="lim_ticket" class="inp" type="number" value="${d.settings.limits?.maxTicketAmount||5000}"></div>
      <div><label class="small">Máx. jugada</label><input id="lim_play" class="inp" type="number" value="${d.settings.limits?.maxPlayAmount||1000}"></div>
      <div><label class="small">Máx. Directo</label><input id="lim_directo" class="inp" type="number" value="${d.settings.limits?.maxDirecto||1000}"></div>
      <div><label class="small">Máx. Palé</label><input id="lim_pale" class="inp" type="number" value="${d.settings.limits?.maxPale||500}"></div>
      <div><label class="small">Máx. Súper Palé</label><input id="lim_superpale" class="inp" type="number" value="${d.settings.limits?.maxSuperpale||500}"></div>
      <div><label class="small">Máx. Tripleta</label><input id="lim_tripleta" class="inp" type="number" value="${d.settings.limits?.maxTripleta||200}"></div>
      <div><label class="small">Máx. Pega 4</label><input id="lim_pega4" class="inp" type="number" value="${d.settings.limits?.maxPega4||100}"></div>
    </div>
    <br><button id="vf155SaveLimitsButton" class="btn vf155-limits-save" onclick="vf155SaveLimitsPro()">💾 Guardar límites PRO</button>
  </div>
  <div class="card" style="border-color:#38bdf8"><h2>🔗 Pares permitidos para Súper Palé</h2>
  <p class="small">El Súper Palé une <b>2 loterías diferentes</b>. Reglas <b>globales</b> aquí. Para restringir por vendedor, ve a <b>USUARIOS</b> → sección <b>Súper Palé de este usuario</b>.</p>
  <div class="row">
    <select id="spPairA" class="inp">${d.lotteries.filter(l=>l.active!==false).map(l=>`<option value="${l.id}">${l.name}</option>`).join('')}</select>
    <select id="spPairB" class="inp">${d.lotteries.filter(l=>l.active!==false).map(l=>`<option value="${l.id}">${l.name}</option>`).join('')}</select>
    <button class="btn" onclick="addSuperPalePair()">Agregar par</button>
    <button class="btn ghost" onclick="clearSuperPalePairs()">Permitir todos los pares</button>
  </div>
  <table class="table" style="margin-top:10px"><tr><th>Lotería A</th><th>Lotería B</th><th>Acción</th></tr>
  ${(d.settings.superPalePairs||[]).map(p=>{const a=Number(p.a??p[0]),b=Number(p.b??p[1]); const la=d.lotteries.find(x=>Number(x.id)===a); const lb=d.lotteries.find(x=>Number(x.id)===b); return `<tr><td>${la?la.name:a}</td><td>${lb?lb.name:b}</td><td><button class="btn smallbtn danger" onclick="removeSuperPalePair(${a},${b})">Quitar</button></td></tr>`}).join('')||'<tr><td colspan="3">Sin restricción — todos los pares habilitados pueden ligarse.</td></tr>'}
  </table>
  </div>
  <div class="card"><h2>Nuevo límite especial</h2><input id="limName" class="inp" placeholder="Nombre del límite" value="Límite especial"><select id="limLottery" class="inp"><option value="all">Todas las loterías</option>${d.lotteries.map(l=>`<option value="${l.id}">${l.name}</option>`).join('')}</select><select id="limBranch" class="inp"><option value="all">Todas las bancas</option>${d.branches.map(b=>`<option value="${b.id}">${b.name}</option>`).join('')}</select><select id="limType" class="inp"><option value="all">Todos los tipos</option><option value="directo">Directo</option><option value="pale">Palé</option><option value="superpale">Súper Palé</option><option value="tripleta">Tripleta</option><option value="pega4">Pega 4</option></select><input id="limNumber" class="inp" placeholder="Número específico opcional, ej: 25"><input id="limAmount" class="inp" type="number" placeholder="Monto máximo"><button class="btn" onclick="createSpecialLimit()">Guardar límite</button></div>
  <div class="card pos-perm-card"><h2>🎛 Permisos On/Off del POS</h2><p class="small">Activa o desactiva funciones visibles en el APK. Los cambios se sincronizan con los equipos.</p><div class="pos-perm-grid"><label class="pos-perm-item"><input id="permMultiLottery" type="checkbox" ${d.settings.salesPermissions?.multiLottery!==false?'checked':''}><span><b>Multi loterías</b><small>Seleccionar varias loterías</small></span></label><label class="pos-perm-item"><input id="permMultiTypes" type="checkbox" ${d.settings.salesPermissions?.multiTypes!==false?'checked':''}><span><b>Multi tipos</b><small>Combinar varios tipos</small></span></label><label class="pos-perm-item"><input id="permApplyLimits" type="checkbox" ${d.settings.salesPermissions?.applyLimits!==false?'checked':''}><span><b>Límites en vivo</b><small>Validar montos al vender</small></span></label><label class="pos-perm-item"><input id="permDirecto" type="checkbox" ${d.settings.salesPermissions?.showDirecto!==false?'checked':''}><span><b>Directo</b><small>Mostrar tipo Directo</small></span></label><label class="pos-perm-item"><input id="permPale" type="checkbox" ${d.settings.salesPermissions?.showPale!==false?'checked':''}><span><b>Palé</b><small>Mostrar tipo Palé</small></span></label><label class="pos-perm-item"><input id="permSuperpale" type="checkbox" ${d.settings.salesPermissions?.showSuperpale!==false?'checked':''}><span><b>Súper Palé</b><small>Mostrar Súper Palé</small></span></label><label class="pos-perm-item"><input id="permTripleta" type="checkbox" ${d.settings.salesPermissions?.showTripleta!==false?'checked':''}><span><b>Tripleta</b><small>Mostrar Tripleta</small></span></label><label class="pos-perm-item"><input id="permPega4" type="checkbox" ${d.settings.salesPermissions?.showPega4!==false?'checked':''}><span><b>Pega 4</b><small>Mostrar Pega 4</small></span></label></div><div class="limit-card-actions"><button class="btn" onclick="saveSalesPermissions()">💾 Guardar permisos POS</button></div></div>
</div>
<div class="card"><h2>Límites especiales creados</h2><table class="table"><tr><th>Nombre</th><th>Lotería</th><th>Banca</th><th>Tipo</th><th>Número</th><th>Máximo</th><th>Activo</th></tr>${(d.specialLimits||[]).map(r=>{const lot=d.lotteries.find(l=>Number(l.id)===Number(r.lotteryId));const br=d.branches.find(b=>Number(b.id)===Number(r.branchId));return `<tr><td>${r.name}</td><td>${lot?lot.name:'Todas'}</td><td>${br?br.name:'Todas'}</td><td>${r.type||'all'}</td><td>${r.number||'Todos'}</td><td>RD$ ${r.maxAmount}</td><td>${r.active!==false?'Sí':'No'}</td></tr>`}).join('')||'<tr><td colspan="7">No hay límites especiales.</td></tr>'}</table><p class="small">Cuando el usuario supera el límite, el POS muestra: “Límite superado: Máximo alcanzado para esta lotería.”</p></div>`);

if(state.tab==='ajustes')return layout(`<h1>Ajustes del sistema</h1>
<div class="grid">
${vf177GoLiveCard()+
vf175ReleaseCard()+
vf172RuntimeCard()}
${vf174ObservabilityCard()+vf245ProtectedHealthCard()+vf260FinalReadinessCard()}
<div class="card vf155-company-card"><h2>Empresa y marca</h2>
  <div class="vf155-company-grid">
    <label class="small"><span>Nombre empresa</span><input id="setCompany" class="inp" value="${d.settings.companyName||'LOTERIAS DOMINICANAS'}"></label>
    <label class="small"><span>Título POS</span><input id="setBrandTitle" class="inp" value="${d.settings.brandTitle||'LOTERIAS DOMINICANAS POS'}"></label>
    <label class="small vf155-wide"><span>Pie de ticket</span><input id="setFooter" class="inp" value="${d.settings.ticketFooter||'Gracias por jugar'}"></label>
    <label class="small vf155-wide"><span>Dirección</span><input id="setAddress" class="inp" value="${d.settings.ticketAddress||''}"></label>
    <label class="small"><span>Teléfono</span><input id="setPhone" class="inp" value="${d.settings.ticketPhone||''}"></label>
  </div>
  <button class="btn" onclick="saveCompanySettings()">💾 Guardar empresa</button>
</div>
<div class="card" style="border-color:#38bdf8">${ticketFontSizeCardHtml(d.settings,'ticketPrintFontSizeAjustes')}</div>
<div class="card"><h2>Seguridad dispositivos</h2>
  <p>Autorización: <b>${d.settings.requireAuthorizedDevice?'Solo autorizados':'Todos permitidos'}</b></p>
  <p>Hardware binding: <b>${d.settings.requireHardwareBinding?'Activo':'Desactivado'}</b></p>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
    <button class="btn" onclick="setDeviceSecurity(true)">Solo autorizados</button>
    <button class="btn ghost" onclick="setDeviceSecurity(false)">Permitir todos</button>
  </div>
</div>
<div class="card"><h2>Offline inteligente</h2>
  <p>Política actual: <b>${d.settings.offlinePolicy||'never'}</b></p>
  <select id="offlinePolicy" class="inp">
    <option value="never" ${(d.settings.offlinePolicy||'never')==='never'?'selected':''}>Nunca</option>
    <option value="15" ${d.settings.offlinePolicy==='15'?'selected':''}>15 minutos</option>
    <option value="30" ${d.settings.offlinePolicy==='30'?'selected':''}>30 minutos</option>
    <option value="60" ${d.settings.offlinePolicy==='60'?'selected':''}>1 hora</option>
    <option value="120" ${d.settings.offlinePolicy==='120'?'selected':''}>2 horas</option>
    <option value="always" ${d.settings.offlinePolicy==='always'?'selected':''}>Siempre</option>
  </select>
  <br><button class="btn" onclick="setOfflinePolicy()">Guardar offline</button>
</div>
<div class="card"><h2>Control APK</h2>
  <label class="small">Versión mínima requerida</label>
  <input id="minApkVersion" class="inp" value="${d.settings.minimumApkVersion||'1.0.0'}" placeholder="ej: 1.0.68">
  <br><button class="btn" onclick="saveMinApkVersion()">Guardar versión mínima</button>
</div>
<div class="card vf155-limits-card"><h2>Límites de venta (RD$)</h2>
  <div class="vf155-limits-grid">
    <div><label class="small">Máx. ticket</label><input id="lim_ticket" class="inp" type="number" value="${d.settings.limits?.maxTicketAmount||5000}"></div>
    <div><label class="small">Máx. jugada</label><input id="lim_play" class="inp" type="number" value="${d.settings.limits?.maxPlayAmount||1000}"></div>
    <div><label class="small">Máx. Directo</label><input id="lim_directo" class="inp" type="number" value="${d.settings.limits?.maxDirecto||1000}"></div>
    <div><label class="small">Máx. Palé</label><input id="lim_pale" class="inp" type="number" value="${d.settings.limits?.maxPale||500}"></div>
    <div><label class="small">Máx. Súper Palé</label><input id="lim_superpale" class="inp" type="number" value="${d.settings.limits?.maxSuperpale||500}"></div>
    <div><label class="small">Máx. Tripleta</label><input id="lim_tripleta" class="inp" type="number" value="${d.settings.limits?.maxTripleta||200}"></div>
    <div><label class="small">Máx. Pega 4</label><input id="lim_pega4" class="inp" type="number" value="${d.settings.limits?.maxPega4||100}"></div>
    <div><label class="small">Minutos para anular (vendedor)</label><input id="lim_cancel" class="inp" type="number" min="0" value="${d.settings.cancelLimitMinutes??30}"><span class="small">0 = sin límite. Después de ese tiempo el vendedor no puede anular.</span></div>
  </div>
  <br><button id="vf155SaveLimitsButton" class="btn vf155-limits-save" onclick="vf155SaveLimitsPro()">💾 Guardar límites PRO</button>
</div>
<div class="card"><h2>Tipos de venta permitidos</h2>
  <label><input type="checkbox" id="sp_directo" ${d.settings.salesPermissions?.showDirecto!==false?'checked':''}> Mostrar Directo</label><br>
  <label><input type="checkbox" id="sp_pale" ${d.settings.salesPermissions?.showPale!==false?'checked':''}> Mostrar Palé</label><br>
  <label><input type="checkbox" id="sp_superpale" ${d.settings.salesPermissions?.showSuperpale!==false?'checked':''}> Mostrar Súper Palé</label><br>
  <label><input type="checkbox" id="sp_tripleta" ${d.settings.salesPermissions?.showTripleta!==false?'checked':''}> Mostrar Tripleta</label><br>
  <label><input type="checkbox" id="sp_pega4" ${d.settings.salesPermissions?.showPega4!==false?'checked':''}> Mostrar Pega 4</label><br>
  <label><input type="checkbox" id="sp_multi" ${d.settings.salesPermissions?.multiLottery!==false?'checked':''}> Múltiples loterías por ticket</label><br>
  <br><button class="btn" onclick="saveSalesPermissions()">Guardar permisos de venta</button>
</div>
</div>`)}

function table(arr,cols){return `<div class="card"><table class="table"><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${(arr||[]).map(x=>`<tr>${cols.map(c=>`<td>${Array.isArray(x[c])?x[c].length:(x[c]??'')}</td>`).join('')}</tr>`).join('')}</table></div>`}
function tableActions(arr,cols,type){
  const displayValue=(row,column)=>{
    const value=row&&row[column];

    if(
      type==='lottery'&&
      (column==='openTime'||column==='closeTime')
    ){
      return formatAdminClock12(value);
    }

    return value==null?'':value;
  };

  return `<div class="card"><table class="table"><tr>${cols.map(c=>`<th>${c}</th>`).join('')}<th>Acción</th></tr>${(arr||[]).map(x=>`<tr>${cols.map(c=>`<td>${displayValue(x,c)}</td>`).join('')}<td><button class="btn smallbtn" onclick="toggle('${type}',${x.id})">Activar/Bloquear</button></td></tr>`).join('')}</table></div>`;
}
function updateNewUserPasswordPolicy(){
  const roleId=Number(document.getElementById('newUserRole')?.value||2);
  const pass=document.getElementById('newUserPass');
  const pass2=document.getElementById('newUserPass2');
  const hint=document.getElementById('newUserPasswordHint');
  const vendor=roleId===2;
  [pass,pass2].forEach(el=>{if(!el)return;el.inputMode=vendor?'numeric':'text';});
  if(pass)pass.placeholder=vendor?'PIN numérico del vendedor (mínimo 4 dígitos)':'Contraseña segura (10+ caracteres, letras y números)';
  if(pass2)pass2.placeholder=vendor?'Repetir PIN numérico':'Repetir contraseña';
  if(hint)hint.innerHTML=vendor?'<b>PIN vendedor:</b> solamente números y mínimo 4 dígitos. Puede tener 4, 5, 6, 10 o más.':'<b>Contraseña administrativa:</b> mínimo 10 caracteres, con letras y números.';
}
async function createUser(){
  const btn=document.getElementById('createUserBtn');
  const nameEl=document.getElementById('newUserName');
  const userEl=document.getElementById('newUsername');
  const passEl=document.getElementById('newUserPass');
  const pass2El=document.getElementById('newUserPass2');
  const roleEl=document.getElementById('newUserRole');
  const branchEl=document.getElementById('newBranchName');
  if(!nameEl||!userEl||!passEl||!pass2El||!roleEl) return alert('Formulario no cargado. Recargue la página.');
  if(isSubAdmin()&&!subAdminCanCreateVendor(state.data||{})) return alert(subAdminUserDeviceQuotaMessage(state.data||{})+'\n\nDebe eliminarse un usuario existente o solicitarse una ampliación del cupo.');
  const fullName=String(nameEl.value||'').trim();
  const username=String(userEl.value||'').trim();
  const password=String(passEl.value||'');
  const password2=String(pass2El.value||'');
  const roleId=Number(roleEl.value||2);
  if(!fullName||!username) return alert('Nombre y usuario son obligatorios');
  if(roleId===2){
    if(!/^\d{4,}$/.test(password)) return alert('El PIN del vendedor debe contener solamente números y tener mínimo 4 dígitos');
  }else{
    if(password.length<10) return alert('La contraseña administrativa debe tener al menos 10 caracteres');
    if(!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(password)||!/[0-9]/.test(password)) return alert('La contraseña administrativa debe incluir letras y números');
    if(password.toLowerCase().includes(username.toLowerCase())) return alert('La contraseña no puede contener el usuario');
  }
  if(password!==password2) return alert(roleId===2?'Los PIN no coinciden':'Las contraseñas no coinciden');
  if(btn){btn.disabled=true;btn.textContent='Guardando...'}
  try{
    const roleName=(state.data?.roles||[]).find(x=>Number(x.id)===roleId)?.name||'Usuario';
    const branchName=String(branchEl?.value||'').trim();
    const confirmed=confirm(
      'CONFIRMAR CREACIÓN MANUAL DE USUARIO\n\n'+
      'Nombre: '+fullName+'\n'+
      'Usuario: '+username+'\n'+
      'Rol: '+roleName+'\n'+
      'Banca: '+(branchName||'Sin especificar')+'\n\n'+
      '¿Crear esta cuenta ahora?'
    );
    if(!confirmed) return;
    const intent=await api('/api/users/create-intent',{method:'POST',body:JSON.stringify({confirmation:'CREAR_USUARIO_MANUAL'})});
    if(!intent.ok||!intent.intentToken) return alert(intent.message||'No se pudo autorizar manualmente la creación del usuario');
    const branchId=await resolveBranchIdByName(branchName);
    if(!branchId){ if(btn){btn.disabled=false;btn.textContent='Crear usuario'} return alert('Escriba el nombre de la banca arriba del usuario'); }
    const body={name:fullName,username,password,roleId,branchId,branchIds:[branchId],modulePermissions:roleId===2?defaultVendorPerms():{},creationMode:'manual',creationIntentToken:intent.intentToken};
    if(roleId===3&&isSuperAdmin()){body.adminServiceKeys=readGrantsFromForm('newUser');body.deviceLimit=readSubAdminDeviceLimit('newUser');body.adminDesignId=readSubAdminTheme('newUser')}
    const r=await api('/api/users',{method:'POST',body:JSON.stringify(body)});
    if(!r.ok){ if(btn){btn.disabled=false;btn.textContent='Crear usuario'} return alert(r.message||'No se pudo crear el usuario'); }
    const newUser=r.data||{};
    state.highlightUserId=newUser.id;
    setAdminTab('usuarios');
    nameEl.value=''; userEl.value=''; passEl.value=''; pass2El.value='';
    await refresh();
    let msg='Usuario creado: '+username+' ('+roleName+')\n\nContraseña: la que escribió arriba';
    if(roleId===2){
      msg+='\n\nVaya a ★ Activar equipos cuando instale la APK en el Sunmi.';
    }
    alert(msg);
  }catch(e){
    alert('Error al crear usuario: '+(e.message||'sin conexión'));
  }finally{
    if(btn){btn.disabled=false;btn.textContent='Crear usuario'}
  }
}
function defaultVendorPerms(){return {vender:true,imprimir:true,pagar:true,anular:false,modificarTicket:false,copiar:true,reimprimir:true,reportes:true,monitoreo:true,sincronizar:true,camara:true,qr:true,offline:false,diseno:false,apk:true,editarJugadas:false,ligar:true,cancelarPremios:false};}
async function toggleUser(id,active,blocked){const r=await api('/api/users/'+id,{method:'PATCH',body:JSON.stringify({active,blocked})}); if(!r.ok)return alert(r.message); refresh()}
function readCheckbox(ids,fallback){const list=Array.isArray(ids)?ids:[ids]; for(const id of list){const el=document.getElementById(id); if(el) return !!el.checked} return fallback}
async function saveUserPerms(id){const uid=String(id); const cur=(state.data?.users||[]).find(u=>String(u.id)===uid); const curMp=cur?.modulePermissions||{}; const modulePermissions={}; (state.granularDefs||[]).forEach(d=>{modulePermissions[d.key]=readCheckbox('perm_'+uid+'_'+d.key,curMp[d.key]!==false)}); const r=await api('/api/users/'+uid,{method:'PATCH',body:JSON.stringify({modulePermissions})}); if(!r.ok)return alert(r.message||'No se pudieron guardar los permisos'); if(r.data&&cur){cur.modulePermissions=r.data.modulePermissions; if(r.data.superPalePairs) cur.superPalePairs=r.data.superPalePairs} alert('Permisos guardados'); await refresh()}
async function saveSubAdminGrants(id){const adminServiceKeys=readGrantsFromForm('u'+id); const r=await api('/api/users/'+id,{method:'PATCH',body:JSON.stringify({adminServiceKeys})}); if(!r.ok)return alert(r.message||'No se pudieron guardar las restricciones'); alert('Restricciones actualizadas. El subadministrador verá solamente las opciones autorizadas.'); await refresh()}
async function saveSubAdminTheme(id,prefix){if(!isSuperAdmin())return alert('Solo el Master puede cambiar el color');const adminTheme=readSubAdminTheme(prefix||('u'+id));const r=await api('/api/users/'+id,{method:'PATCH',body:JSON.stringify({adminTheme})});if(!r.ok)return alert(r.message||'No se pudo guardar el color');alert('Color de interfaz guardado. Se aplicará cuando el subadministrador vuelva a entrar.');await refresh()}
async function saveSubAdminDeviceLimit(id,prefix){if(!isSuperAdmin())return alert('Solo el Master puede cambiar este cupo');const deviceLimit=readSubAdminDeviceLimit(prefix||('u'+id));const r=await api('/api/users/'+id,{method:'PATCH',body:JSON.stringify({deviceLimit})});if(!r.ok)return alert(r.message||'No se pudo guardar el cupo');alert(deviceLimit<0?'Subadministrador con usuarios y dispositivos ilimitados.':'Cupo guardado: '+deviceLimit+' usuario(s) y '+deviceLimit+' dispositivo(s).');await refresh()}
async function addUserSuperPalePair(userId){const a=Number(document.getElementById('uspA_'+userId)?.value); const b=Number(document.getElementById('uspB_'+userId)?.value); if(!a||!b||a===b)return alert('Seleccione dos loterías diferentes'); const cur=(state.data?.users||[]).find(u=>Number(u.id)===Number(userId)); const pairs=cur?.superPalePairs||[]; if(pairs.some(p=>(Number(p.a??p[0])===a&&Number(p.b??p[1])===b)||(Number(p.a??p[0])===b&&Number(p.b??p[1])===a)))return alert('Ese par ya está asignado al usuario'); const r=await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({superPalePairs:[...pairs,{a,b}]})}); if(!r.ok)return alert(r.message||'Error'); alert('Par Súper Palé asignado al usuario'); await refresh()}
async function addUserSuperPaleAllowed(){const userId=Number(document.getElementById('spAllowUser')?.value); const a=Number(document.getElementById('spAllowA')?.value); const b=Number(document.getElementById('spAllowB')?.value); if(!userId||!a||!b||a===b)return alert('Seleccione vendedor y dos loterías diferentes'); const cur=(state.data?.users||[]).find(u=>Number(u.id)===userId); const pairs=cur?.superPalePairs||[]; if(pairs.some(p=>(Number(p.a??p[0])===a&&Number(p.b??p[1])===b)||(Number(p.a??p[0])===b&&Number(p.b??p[1])===a)))return alert('Ese par ya está permitido'); const r=await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({superPalePairs:[...pairs,{a,b}]})}); if(!r.ok)return alert(r.message||'Error al guardar'); applyUserSuperPaleFromResponse(userId,r); alert('Par permitido guardado: '+spPairLabel(state.data?.lotteries||[],{a,b})); state.tab='superpale'; await refresh()}
async function removeUserSuperPalePair(userId,a,b){const cur=(state.data?.users||[]).find(u=>Number(u.id)===Number(userId)); const pairs=(cur?.superPalePairs||[]).filter(p=>!((Number(p.a??p[0])===Number(a)&&Number(p.b??p[1])===Number(b))||(Number(p.a??p[0])===Number(b)&&Number(p.b??p[1])===Number(a)))); const r=await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({superPalePairs:pairs})}); if(!r.ok)return alert(r.message||'Error'); applyUserSuperPaleFromResponse(userId,r); alert('Par quitado de la lista permitida'); state.tab='superpale'; await refresh()}
async function clearUserSuperPalePairs(userId){if(!confirm('¿Quitar lista blanca del vendedor?'))return; const r=await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({superPalePairs:[]})}); if(!r.ok)return alert(r.message||'Error'); applyUserSuperPaleFromResponse(userId,r); alert('Lista permitida vaciada'); state.tab='superpale'; await refresh()}
async function addUserSuperPaleBlocked(){const userId=Number(document.getElementById('spBlockUser')?.value); const a=Number(document.getElementById('spBlockA')?.value); const b=Number(document.getElementById('spBlockB')?.value); if(!userId||!a||!b||a===b)return alert('Seleccione vendedor y dos loterías diferentes'); const cur=(state.data?.users||[]).find(u=>Number(u.id)===userId); const pairs=cur?.superPaleBlockedPairs||[]; if(pairs.some(p=>(Number(p.a??p[0])===a&&Number(p.b??p[1])===b)||(Number(p.a??p[0])===b&&Number(p.b??p[1])===a)))return alert('Ese par ya está bloqueado'); const r=await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({superPaleBlockedPairs:[...pairs,{a,b}]})}); if(!r.ok)return alert(r.message||'Error al guardar'); applyUserSuperPaleFromResponse(userId,r); alert('Par BLOQUEADO guardado: '+spPairLabel(state.data?.lotteries||[],{a,b})); state.tab='superpale'; await refresh()}
async function removeUserSuperPaleBlocked(userId,a,b){const cur=(state.data?.users||[]).find(u=>Number(u.id)===Number(userId)); const pairs=(cur?.superPaleBlockedPairs||[]).filter(p=>!((Number(p.a??p[0])===Number(a)&&Number(p.b??p[1])===Number(b))||(Number(p.a??p[0])===Number(b)&&Number(p.b??p[1])===Number(a)))); const r=await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({superPaleBlockedPairs:pairs})}); if(!r.ok)return alert(r.message||'Error'); applyUserSuperPaleFromResponse(userId,r); alert('Bloqueo eliminado — el vendedor puede jugar este Súper Palé de nuevo'); state.tab='superpale'; await refresh()}
async function addGlobalSuperPaleBlocked(){const a=Number(document.getElementById('spGlobBlockA')?.value); const b=Number(document.getElementById('spGlobBlockB')?.value); if(!a||!b||a===b)return alert('Seleccione dos loterías diferentes'); const cur=state.data?.settings?.superPaleBlockedPairs||[]; if(cur.some(p=>(Number(p.a??p[0])===a&&Number(p.b??p[1])===b)||(Number(p.a??p[0])===b&&Number(p.b??p[1])===a)))return alert('Ese par ya está bloqueado globalmente'); const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({superPaleBlockedPairs:[...cur,{a,b}]})}); if(!r.ok)return alert(r.message||'Error al guardar'); if(r.data) state.data.settings=r.data; alert('Par bloqueado globalmente: '+spPairLabel(state.data?.lotteries||[],{a,b})); state.tab='superpale'; await refresh()}
async function removeGlobalSuperPaleBlocked(a,b){const cur=(state.data?.settings?.superPaleBlockedPairs||[]).filter(p=>!((Number(p.a??p[0])===Number(a)&&Number(p.b??p[1])===Number(b))||(Number(p.a??p[0])===Number(b)&&Number(p.b??p[1])===Number(a)))); const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({superPaleBlockedPairs:cur})}); if(!r.ok)return alert(r.message||'Error'); if(r.data) state.data.settings=r.data; alert('Bloqueo global eliminado'); state.tab='superpale'; await refresh()}
async function editUser(id){const u=state.data.users.find(x=>Number(x.id)===Number(id)); if(!u)return alert('Usuario no encontrado'); const branches=state.data?.branches||[]; const name=prompt('Nombre',u.name||''); if(name===null)return; const username=prompt('Usuario',u.username||''); if(username===null)return; const roleId=prompt('ID Rol',u.roleId||1); if(roleId===null)return; const branchList=branches.map(b=>b.id+': '+b.name).join('\n'); const branchPick=prompt('ID de la banca (lista):\n'+branchList, String((u.branchIds&&u.branchIds.length?u.branchIds[0]:u.branchId)||1)); if(branchPick===null)return; const branchId=Number(branchPick); if(!branchId||!branches.some(b=>Number(b.id)===branchId)) return alert('Banca no válida'); const r=await api('/api/users/'+id,{method:'PATCH',body:JSON.stringify({name,username,roleId:Number(roleId),branchId,branchIds:[branchId]})}); if(!r.ok)return alert(r.message); refresh()}
function strongTemporaryPassword(){const bytes=new Uint8Array(10);crypto.getRandomValues(bytes);return 'VF-'+Array.from(bytes,b=>b.toString(36).padStart(2,'0')).join('').slice(0,12)+'-9A'}
async function changeUserPassword(id){const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(id));const vendor=Number(u?.roleId)===2;const password=prompt(vendor?'Nuevo PIN numérico (mínimo 4 dígitos)':'Nueva contraseña segura (mínimo 10 caracteres, letras y números)');if(!password)return;if(vendor){if(!/^\d{4,}$/.test(password))return alert('El PIN debe contener solamente números y tener mínimo 4 dígitos')}else if(password.length<10||!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(password)||!/[0-9]/.test(password))return alert('La contraseña debe tener al menos 10 caracteres e incluir letras y números');const r=await api('/api/users/'+id,{method:'PATCH',body:JSON.stringify({password,tempPassword:''})});if(!r.ok)return alert(r.message);alert(vendor?'PIN cambiado y guardado permanentemente':'Contraseña cambiada y guardada permanentemente');refresh()}
async function generateTempPassword(id){const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(id));const vendor=Number(u?.roleId)===2;const tempPassword=vendor?String(crypto.getRandomValues(new Uint32Array(1))[0]%900000+100000):strongTemporaryPassword();const r=await api('/api/users/'+id,{method:'PATCH',body:JSON.stringify({password:tempPassword,tempPassword})});if(!r.ok)return alert(r.message);alert((vendor?'PIN temporal: ':'Contraseña temporal: ')+tempPassword);refresh()}
async function deleteUser(id){if(Number(id)===1)return alert('No se recomienda eliminar el administrador principal'); if(!confirm('¿Eliminar PERMANENTEMENTE este usuario?\n\nEsto borra la cuenta completa (no solo el equipo).\nPara quitar solo el Sunmi, use «Quitar equipo» en ★ Activar equipos.'))return; const r=await api('/api/users/'+id,{method:'DELETE'}); if(!r.ok)return alert(r.message); refresh()}
async function showUserSessions(id){const r=await api('/api/sessions'); if(!r.ok)return alert(r.message||'No se pudo cargar historial'); const items=(r.data||[]).filter(s=>Number(s.userId)===Number(id)); const box=document.getElementById('sessions_'+id); box.innerHTML=items.length?items.map(s=>`<div style="padding:6px 0;border-bottom:1px solid #25364d">• ${fmtDt(s.createdAt)} · <b>${s.clientType||'web'}</b><br>Equipo: ${s.deviceCode||'—'} · IP: ${s.ip||'—'}<br>Estado: ${s.active?'<span style="color:#22c55e">Activa</span>':'<span style="color:#64748b">Vencida</span>'}${s.active?` · <button class="btn smallbtn danger" onclick="revokeSession(${s.id},()=>showUserSessions(${id}))">Cerrar</button>`:''}</div>`).join(''):'Sin sesiones registradas';}
async function createBranchQuick(prefix){
  prefix=prefix||'usr';
  const name=document.getElementById(prefix+'BranchName')?.value?.trim();
  if(!name) return alert('Escriba el nombre de la banca');
  const code=document.getElementById(prefix+'BranchCode')?.value?.trim()||'';
  const body={name,code};
  if(prefix==='bnc'){
    body.phone=document.getElementById('bphone')?.value||'';
    body.address=document.getElementById('baddress')?.value||'';
    body.commissionPercent=Number(document.getElementById('bcomm')?.value||0);
  }
  const r=await api('/api/branches',{method:'POST',body:JSON.stringify(body)});
  if(!r.ok) return alert(r.message||'No se pudo crear la banca');
  alert('Banca creada: '+name);
  refresh();
}
async function saveBranchDetails(id){
  const name=document.getElementById('branchName_'+id)?.value?.trim();
  const code=document.getElementById('branchCode_'+id)?.value?.trim();
  if(!name) return alert('El nombre de la banca no puede estar vacío');
  const r=await api('/api/branches/'+id,{method:'PATCH',body:JSON.stringify({name,code})});
  if(!r.ok) return alert(r.message||'No se pudo guardar');
  alert('Nombre de banca guardado: '+name);
  refresh();
}
async function resolveBranchIdByName(name){
  const n=String(name||'').trim();
  if(!n) return null;
  const findBranch=(list)=> (list||[]).find(b=>String(b.name||'').trim().toLowerCase()===n.toLowerCase());
  let found=findBranch(state.data?.branches);
  if(found) return Number(found.id);
  const r=await api('/api/branches',{method:'POST',body:JSON.stringify({name:n})});
  if(r.ok&&r.data){
    state.data=state.data||{};
    state.data.branches=[...(state.data.branches||[]).filter(b=>Number(b.id)!==Number(r.data.id)),r.data];
    return Number(r.data.id);
  }
  const boot=await api('/api/bootstrap');
  if(boot?.branches){
    state.data=state.data||{};
    state.data.branches=boot.branches;
    found=findBranch(boot.branches);
    if(found) return Number(found.id);
  }
  const first=(state.data?.branches||[])[0];
  if(first){
    const msg=r.message||'sin permiso para crear banca';
    if(confirm(`No se pudo crear la banca "${n}" (${msg}).\n\n¿Usar la banca existente "${first.name}"?`)) return Number(first.id);
  }else{
    alert(r.message||'No se pudo crear la banca. Verifique permisos o cree una banca en el menú Bancas.');
  }
  return null;
}
async function deleteVendor(userId){
  const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(userId));
  if(!u) return alert('Vendedor no encontrado');
  const devs=userDevices(u,state.data||{devices:[]});
  let msg='¿Eliminar PERMANENTEMENTE al vendedor '+u.name+' ('+u.username+')?';
  if(devs.length) msg+='\n\nTiene Sunmi(s): '+devs.map(d=>d.code).join(', ')+' — use «Eliminar Sunmi» si solo quiere liberar el equipo.';
  if(!confirm(msg)) return;
  const r=await api('/api/users/'+userId,{method:'DELETE'});
  if(!r.ok) return alert(r.message||'No se pudo eliminar');
  await refreshEquiposTab();
}
async function editVendorBranch(userId){
  const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(userId));
  if(!u) return alert('Vendedor no encontrado');
  const branches=state.data?.branches||[];
  const cur=(branches.find(b=>Number(b.id)===Number(u.branchId||(u.branchIds||[])[0]))||{}).name||'';
  const list=branches.map(b=>b.id+': '+b.name).join('\n');
  const pick=String(prompt('Banca para '+u.username+' (ID o nombre nuevo):\n\n'+list+'\n\nEscriba el nombre de banca — se crea sola si no existe.', cur)||'').trim();
  if(!pick) return;
  let branchId=Number(pick);
  if(!branchId||!branches.some(b=>Number(b.id)===branchId)) branchId=await resolveBranchIdByName(pick);
  if(!branchId) return;
  const r=await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({branchId,branchIds:[branchId]})});
  if(!r.ok) return alert(r.message||'No se pudo cambiar la banca');
  alert('Banca actualizada para '+u.username);
  await refreshEquiposTab();
}
async function assignPendingDeviceToVendor(userId){
  const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(userId));
  if(!u) return alert('Vendedor no encontrado');
  const list=equiposPendingDevices(state.data||{});
  if(!list.length) return alert('No hay equipos pendientes.\n\n1. Instale la APK en el Sunmi\n2. Pulse «Actualizar» arriba\n3. El equipo aparecerá en la tarjeta roja');
  const lines=list.map(x=>{
    const ec=deviceEnrollmentCode(x)||x.code;
    const on=x.wsOnline||x.seenOnline?'en línea':'offline';
    return x.id+': '+ec+' ('+on+')';
  }).join('\n');
  const pick=Number(prompt('Equipo a asignar a '+u.name+' ('+u.username+'):\n\n'+lines+'\n\nEscriba el número ID del equipo:')||0);
  if(!pick) return;
  const dev=list.find(x=>Number(x.id)===pick);
  if(!dev) return alert('ID de equipo no válido');
  await deviceActivateWithUser(pick,userId);
}
async function replaceVendorDevice(userId){
  const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(userId));
  if(!u) return alert('Vendedor no encontrado');
  const devs=userDevices(u,state.data||{devices:[]});
  if(!devs.length) return assignPendingDeviceToVendor(userId);
  const codes=devs.map(d=>d.code).join(', ');
  if(!confirm('¿Cambiar el Sunmi de '+u.username+'?\n\n• Se quita el equipo: '+codes+'\n• El vendedor NO se elimina\n• Luego asigne el Sunmi nuevo en la tarjeta roja o con «Asignar otro»')) return;
  for(const d of devs){
    if(!confirmDeviceDeletionCode(d.code))return;
    const r=await deleteDeviceRecord(d.id,d.code);
    if(!r.ok){ alert(r.message||('No se pudo eliminar '+d.code)); return; }
  }
  alert('Sunmi quitado. Cuando el equipo nuevo muestre su ID VF-…, pulse «Asignar otro» o actívelo en la tarjeta roja.');
  await refreshEquiposTab();
}
async function saveUserBranchName(userId){
  const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(userId));
  if(!u) return alert('Usuario no encontrado');
  const el=document.getElementById('userBranchName_'+userId);
  const name=el?.value?.trim();
  if(!name) return alert('Escriba el nombre de la banca');
  let branchId=Number(el?.dataset?.branchId||u.branchId||(u.branchIds||[])[0]||0);
  const branches=state.data?.branches||[];
  const existing=branches.find(b=>Number(b.id)===branchId);
  if(existing){
    const r=await api('/api/branches/'+branchId,{method:'PATCH',body:JSON.stringify({name})});
    if(!r.ok) return alert(r.message||'No se pudo guardar el nombre');
    alert('Nombre de banca guardado: '+name);
    return refresh();
  }
  branchId=await resolveBranchIdByName(name);
  if(!branchId) return;
  const r=await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({branchId,branchIds:[branchId]})});
  if(!r.ok) return alert(r.message||'No se pudo asignar la banca');
  alert('Banca asignada: '+name);
  refresh();
}
async function saveUserBranch(userId){ return saveUserBranchName(userId); }
async function createBranch(){await createBranchQuick('bnc')}
async function toggleBranch(id,activate){const r=await api('/api/branches/'+id,{method:'PATCH',body:JSON.stringify({active:activate})}); if(!r.ok)return alert(r.message); refresh()}

async function deviceEdit(id){const dvc=state.data.devices.find(x=>Number(x.id)===Number(id)); if(!dvc)return alert('Dispositivo no encontrado'); const name=prompt('Nombre',dvc.name||''); if(name===null)return; const code=prompt('Código',dvc.code||''); if(code===null)return; const userId=prompt('ID de usuario asignado (vacío para ninguno)',dvc.userId||''); if(userId===null)return; const branchId=prompt('ID de banca',dvc.branchId||1); if(branchId===null)return; const model=prompt('Modelo',dvc.model||''); if(model===null)return; const androidVersion=prompt('Android',dvc.androidVersion||''); if(androidVersion===null)return; const androidId=prompt('Android ID / IMEI',dvc.androidId||dvc.imei||''); if(androidId===null)return; const apkVersion=prompt('Versión APK',dvc.apkVersion||''); if(apkVersion===null)return; const r=await api('/api/devices/'+id,{method:'PATCH',body:JSON.stringify({name,code,userId:userId?Number(userId):null,branchId:Number(branchId),model,androidVersion,androidId,apkVersion})}); if(!r.ok)return alert(r.message); refresh()}
async function removeVendorDevice(userId,deviceId){
  const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(userId));
  if(!u) return alert('Vendedor no encontrado');
  let devs=userDevices(u,state.data||{devices:[]});
  if(deviceId) devs=devs.filter(x=>Number(x.id)===Number(deviceId));
  if(!devs.length) return alert('Este vendedor no tiene equipo registrado.');
  const codes=devs.map(x=>x.code).join(', ');
  const msg=devs.length===1
    ? `¿Quitar el equipo ${codes} de la banca?\n\n✓ El vendedor ${u.name} (${u.username}) se mantiene activo.\n✗ Solo se elimina el registro del dispositivo.\n\nEl Sunmi deberá registrarse de nuevo para volver a usarse.`
    : `¿Quitar ${devs.length} equipos (${codes})?\n\n✓ El vendedor ${u.name} (${u.username}) se mantiene activo.\n✗ Solo se eliminan los registros de dispositivos.`;
  if(!confirm(msg)) return;
  for(const d of devs){
    if(!confirmDeviceDeletionCode(d.code))return;
    const r=await deleteDeviceRecord(d.id,d.code);
    if(!r.ok){ alert(r.message||('No se pudo eliminar '+d.code)); return; }
  }
  alert('Equipo(s) quitado(s). El vendedor '+u.username+' sigue activo.');
  await refresh();
}
/* LIZLOTTERY_R49_H2_GENERIC_LOGIN_AND_CONFIRMED_DEVICE_DELETE */
function confirmDeviceDeletionCode(code){
  const expected=String(code||'').trim();
  if(!expected){alert('El equipo no tiene un código válido para confirmar.');return false}
  const typed=prompt(`CONFIRMACIÓN DEL ADMINISTRADOR

Esta acción elimina solamente el registro del equipo. El vendedor permanece activo.

Escriba exactamente el código del renglón:
${expected}`);
  if(typed===null)return false;
  if(String(typed).trim().toUpperCase()!==expected.toUpperCase()){
    alert('Confirmación incorrecta. El equipo no fue eliminado.');
    return false;
  }
  return true;
}
async function deleteDeviceRecord(id,code){
  return api('/api/devices/'+id,{method:'DELETE',body:JSON.stringify({confirmation:String(code||'').trim()})});
}
async function deviceDelete(id,code){
  const dvc=(state.data?.devices||[]).find(x=>Number(x.id)===Number(id));
  const label=String(code||dvc?.code||('#'+id)).trim();
  if(!confirmDeviceDeletionCode(label))return;
  const r=await deleteDeviceRecord(id,label);
  if(!r.ok)return alert(r.message||'No se pudo eliminar el equipo');
  alert(r.message||('Equipo '+label+' eliminado'));
  await refreshDevicesModule();
}
async function saveUserLotteries(userId,btn){
  const mode=document.getElementById('lotUserMode')?.value||'all';
  const allowedLotteryIds=mode==='selected'?[...document.querySelectorAll('.userLot_'+userId+':checked')].map(x=>Number(x.value)).filter(x=>x>0):[];
  if(mode==='selected'&&!allowedLotteryIds.length)return alert('Seleccione al menos una lotería o cambie el modo a Todas las loterías');
  const oldTxt=btn?.textContent||'';if(btn){btn.disabled=true;btn.textContent='Guardando…'}
  try{
    const r=await api('/api/users/'+userId+'/lotteries',{method:'PATCH',body:JSON.stringify({mode,allowedLotteryIds})});
    if(!r.ok)return alert(r.message||'No se pudieron guardar las loterías');
    const verify=await api('/api/users/'+userId+'/lotteries');
    if(!verify.ok)return alert(verify.message||'Se guardó, pero no se pudo verificar');
    const expected=mode==='selected'?[...new Set(allowedLotteryIds)].sort((a,b)=>a-b):[];
    const got=(verify.data?.allowedLotteryIds||[]).map(Number).sort((a,b)=>a-b);
    if(String(verify.data?.mode)!==mode||JSON.stringify(got)!==JSON.stringify(expected))return alert('Error de verificación: el servidor no conservó la asignación solicitada');
    const u=(state.data?.users||[]).find(x=>Number(x.id)===Number(userId));if(u){u.lotteryAccessMode=verify.data.mode;u.allowedLotteryIds=got}
    state.lotUserId=userId;
    await refresh();
    alert('✅ Loterías guardadas y verificadas correctamente');
  }finally{if(btn){btn.disabled=false;btn.textContent=oldTxt||'Guardar y verificar'}}
}
async function createLottery(){
  const openTime=parseAdminClock24(
    document.getElementById('open')?.value
  );

  const closeTime=parseAdminClock24(
    document.getElementById('close')?.value
  );

  if(!openTime||!closeTime){
    return alert(
      'Escriba la hora en formato 12 horas. Ejemplo: 08:00 AM o 08:00 PM.'
    );
  }

  const r=await api('/api/lotteries',{
    method:'POST',
    body:JSON.stringify({
      name:lname.value,
      group:lgroup.value,
      openTime,
      closeTime
    })
  });

  if(!r.ok)return alert(r.message);
  refresh();
}
async function vf188SyncAnguillaCatalog(){if(!isSuperAdmin())return alert('Solo el Master puede cargar el catálogo de Anguilla');if(!confirm('¿Añadir o actualizar las 15 loterías de Anguilla con sus horarios?\n\nSe creará un respaldo automático antes del cambio.'))return;const r=await api('/api/lotteries/anguilla/sync',{method:'POST',body:JSON.stringify({})});if(!r.ok)return alert(r.message||'No se pudo actualizar Anguilla');alert(`Catálogo Anguilla actualizado\nCreadas: ${Number(r.data?.created||0)}\nActualizadas: ${Number(r.data?.updated||0)}\nTotal: ${Number(r.data?.total||15)}\nRespaldo: ${r.backup?.name||'creado'}`);await refresh()}
async function vf188DeleteLottery(id){const name=String((state.data?.lotteries||[]).find(x=>Number(x.id)===Number(id))?.name||('Lotería '+id));if(!isSuperAdmin())return alert('Solo el Administrador Master puede eliminar loterías');if(!confirm(`¿Eliminar la lotería “${name}”?\n\nSe quitará del catálogo, vendedores, límites y combinaciones. Los tickets y resultados históricos conservarán su nombre.`))return;const password=prompt('Escriba la contraseña del Administrador Master:');if(password===null)return;const confirmation=prompt(`Para confirmar, escriba exactamente:\n${name}`);if(confirmation===null)return;const r=await api('/api/lotteries/'+id,{method:'DELETE',body:JSON.stringify({password,confirmation})});if(!r.ok)return alert(r.message||'No se pudo eliminar la lotería');const x=r.data||{};alert(`Lotería eliminada: ${name}\n\nAsignaciones retiradas: ${Number(x.userAssignments||0)}\nCombinaciones retiradas: ${Number(x.pairs||0)}\nLímites retirados: ${Number(x.limits||0)}\nTickets históricos conservados: ${Number(x.historicalTickets||0)}\nResultados históricos conservados: ${Number(x.historicalResults||0)}\nRespaldo: ${r.backup?.name||'creado'}`);await refresh()}
async function updateLottery(id){
  const openTime=parseAdminClock24(
    document.getElementById('op'+id)?.value
  );

  const closeTime=parseAdminClock24(
    document.getElementById('cl'+id)?.value
  );

  if(!openTime||!closeTime){
    return alert(
      'Escriba la hora en formato 12 horas. Ejemplo: 08:00 AM o 08:00 PM.'
    );
  }

  const r=await api('/api/lotteries/'+id,{
    method:'PATCH',
    body:JSON.stringify({
      openTime,
      closeTime
    })
  });

  if(!r.ok)return alert(r.message);
  await refresh();
}
async function saveLotteryTypes(id){const types=['directo','pale','superpale','tripleta','pega4'].filter(t=>document.getElementById('lot'+id+'_'+t)?.checked); const r=await api('/api/lotteries/'+id,{method:'PATCH',body:JSON.stringify({allowedTypes:types})}); if(!r.ok)return alert(r.message||'Error'); alert('Tipos guardados para la lotería'); refresh()}
async function saveLotteryShortCodes(id){const main=(document.getElementById('lot'+id+'_shortCode')?.value||'').trim(); const shortCodes={directo:(document.getElementById('lot'+id+'_sc_directo')?.value||main).trim(),pale:(document.getElementById('lot'+id+'_sc_pale')?.value||main).trim(),tripleta:(document.getElementById('lot'+id+'_sc_tripleta')?.value||main).trim(),pega4:(document.getElementById('lot'+id+'_sc_pega4')?.value||main).trim()}; Object.keys(shortCodes).forEach(k=>{if(!shortCodes[k]) delete shortCodes[k]}); const body={shortCode:main||shortCodes.directo||'',shortCodes}; const r=await api('/api/lotteries/'+id,{method:'PATCH',body:JSON.stringify(body)}); if(!r.ok)return alert(r.message||'Error'); alert('Abreviaturas guardadas'); refresh()}
async function addSuperPalePair(){const a=Number(document.getElementById('spPairA')?.value||document.getElementById('spGlobAllowA')?.value); const b=Number(document.getElementById('spPairB')?.value||document.getElementById('spGlobAllowB')?.value); if(!a||!b||a===b)return alert('Seleccione dos loterías diferentes'); const cur=state.data?.settings?.superPalePairs||[]; if(cur.some(p=>(Number(p.a??p[0])===a&&Number(p.b??p[1])===b)||(Number(p.a??p[0])===b&&Number(p.b??p[1])===a)))return alert('Ese par ya existe'); const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({superPalePairs:[...cur,{a,b}]})}); if(!r.ok)return alert(r.message||'Error al guardar'); if(r.data) state.data.settings=r.data; alert('Par permitido guardado: '+spPairLabel(state.data?.lotteries||[],{a,b})); state.tab='superpale'; await refresh()}
async function removeSuperPalePair(a,b){const cur=(state.data?.settings?.superPalePairs||[]).filter(p=>!((Number(p.a??p[0])===Number(a)&&Number(p.b??p[1])===Number(b))||(Number(p.a??p[0])===Number(b)&&Number(p.b??p[1])===Number(a)))); const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({superPalePairs:cur})}); if(!r.ok)return alert(r.message||'Error'); if(r.data) state.data.settings=r.data; state.tab='superpale'; await refresh()}
async function clearSuperPalePairs(){if(!confirm('¿Permitir todos los pares habilitados sin restricción?'))return; const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({superPalePairs:[]})}); if(!r.ok)return alert(r.message||'Error'); if(r.data) state.data.settings=r.data; state.tab='superpale'; await refresh()}
async function applySchedules(){
  const openTime=parseAdminClock24(
    document.getElementById('allOpen')?.value
  );

  const closeTime=parseAdminClock24(
    document.getElementById('allClose')?.value
  );

  if(!openTime||!closeTime){
    return alert(
      'Escriba la hora en formato 12 horas. Ejemplo: 08:00 AM o 08:00 PM.'
    );
  }

  const r=await api('/api/schedules/apply-all',{
    method:'PATCH',
    body:JSON.stringify({
      openTime,
      closeTime
    })
  });

  if(!r.ok)return alert(r.message);
  await refresh();
}
async function toggle(type,id){if(type==='branch') await api('/api/branches/'+id,{method:'PATCH',body:JSON.stringify({active:false})}); if(type==='device') await api('/api/devices/'+id,{method:'PATCH',body:JSON.stringify({blocked:true})}); if(type==='lottery') await api('/api/lotteries/'+id,{method:'PATCH',body:JSON.stringify({active:false})}); refresh()}
let plays=[];
function addPlay(){
  const lotteryId=Number(document.getElementById('lottery')?.value||0);
  const l=(state.data?.lotteries||[]).find(x=>Number(x.id)===lotteryId&&x.active!==false);
  const number=String(document.getElementById('num')?.value||'').replace(/[^0-9-]/g,'').trim();
  const amountValue=Number(document.getElementById('amount')?.value||0);
  const type=String(document.getElementById('ptype')?.value||'auto');
  if(!l)return alert('Seleccione una lotería activa');
  if(!number.replace(/\D/g,''))return alert('Digite un número válido');
  if(!Number.isFinite(amountValue)||amountValue<=0)return alert('Digite un monto mayor que cero');
  plays.push({lotteryId:l.id,lottery:l.name,number,amount:amountValue,type:type==='auto'?undefined:type});
  const numInput=document.getElementById('num'),amountInput=document.getElementById('amount');
  if(numInput)numInput.value='';if(amountInput)amountInput.value='';
  playsView();numInput?.focus();
}
function playsView(){const host=document.getElementById('plays');if(host)host.innerHTML=vf230PlaysHtml()}
async function saveTicket(){
  if(!Array.isArray(plays)||!plays.length)return alert('Agregue por lo menos una jugada');
  const button=document.getElementById('vf230SaveTicketButton');
  if(button){button.disabled=true;button.textContent='Guardando…'}
  try{
    const customerName=String(document.getElementById('customer')?.value||'').trim();
    const intentKey=vf230SaleIntentKey(customerName,plays);
    if(!state.vf230PendingSale||state.vf230PendingSale.intentKey!==intentKey){
      state.vf230PendingSale={intentKey,clientTxId:vf230UuidV4()};
    }
    const clientTxId=state.vf230PendingSale.clientTxId;
    const r=await api('/api/tickets',{method:'POST',headers:{'Idempotency-Key':clientTxId,'X-Client-Tx-Id':clientTxId},body:JSON.stringify({plays,customerName,client_tx_id:clientTxId})});
    if(!r.ok){
      if(!['NETWORK_ERROR','REQUEST_TIMEOUT'].includes(String(r.code||'')))state.vf230PendingSale=null;
      return alert(r.message||'No se pudo guardar el ticket');
    }
    const code=r.data?.code||'';
    state.vf230PendingSale=null;
    plays=[];playsView();
    alert('✅ Ticket guardado en el servidor'+(code?' · '+code:''));
    await refresh();
  }catch(error){
    alert(error?.message||'No se pudo completar la venta');
  }finally{if(button){button.disabled=false;button.textContent='💾 Guardar ticket'}}
}
async function saveCustomer(){const r=await api('/api/customers',{method:'POST',body:JSON.stringify({customerName:cname.value,customerPhone:cphone.value})}); if(!r.ok)return alert(r.message); refresh()}
async function setOffline(enabled){const r=await api('/api/settings/offline',{method:'PATCH',body:JSON.stringify({enabled})}); if(!r.ok)return alert(r.message); refresh()}


async function saveResult(){const dates=MultiDatePicker.getDates(rdate); if(!dates.length)return alert('Seleccione al menos una fecha'); const r=await api('/api/results',{method:'POST',body:JSON.stringify({lotteryId:rlottery.value,dates,first:r1.value,second:r2.value,third:r3.value,fourth:r4?.value||''})}); if(!r.ok)return alert(r.message); alert('Resultado guardado en '+dates.length+' fecha(s). Tickets recalculados: '+r.touched); refresh()}

async function recalculateAll(){const r=await api('/api/tickets/recalculate',{method:'POST',body:JSON.stringify({})}); if(!r.ok)return alert(r.message); alert('Recalculados: '+(r.touched||0)); refresh()}
async function payByCode(){const code=(document.getElementById('payCode')?.value||'').trim(); if(!code)return alert('Escribe el código del ticket'); const v=await api('/api/tickets/verify/'+encodeURIComponent(code)); if(!v.ok)return alert(v.message||'Ticket no encontrado'); if(!v.data.canPay)return alert('Este ticket no tiene premio pendiente. Estado: '+v.data.status+' · Premio: RD$ '+v.data.prize); await payTicket(code)}

async function payTicket(code){if(!confirm('¿Pagar premio del ticket '+code+'?'))return; const r=await api('/api/tickets/'+code+'/pay',{method:'PATCH',body:JSON.stringify({})}); if(!r.ok)return alert(r.message); alert('Premio pagado'); refresh()}
async function cashMovement(){const r=await api('/api/cash/movements',{method:'POST',body:JSON.stringify({type:ctype.value,amount:camount.value,concept:cconcept.value})}); if(!r.ok)return alert(r.message); refresh()}



async function createClosure(){const dates=MultiDatePicker.getDates(closeDate); if(!dates.length)return alert('Seleccione al menos una fecha'); const r=await api('/api/closures/create',{method:'POST',body:JSON.stringify({dates,branchId:closeBranch.value})}); if(!r.ok)return alert(r.message); alert('Cierre generado para '+dates.length+' fecha(s). Neto total RD$ '+(Array.isArray(r.data)?r.data.reduce((a,c)=>a+Number(c.net||0),0):r.data.net)); refresh()}

async function verifyTicket(){
 const code=(document.getElementById('vcode')?.value||'').trim();
 if(!code)return alert('Escribe el código del ticket');
 const r=await api('/api/tickets/verify/'+encodeURIComponent(code));
 const box=document.getElementById('verifyResult');
 if(!r.ok){box.innerHTML=`<div class="card dangerbox"><h2>No encontrado</h2><p>${r.message}</p></div>`;return;}
 const t=r.data;
 box.innerHTML=`<div class="card"><h2>Ticket ${t.code}</h2><p><b>Estado:</b> ${t.status}</p><p><b>Banca:</b> ${t.branch} · <b>Usuario:</b> ${t.user}</p><p><b>Total:</b> RD$ ${t.total} · <b>Premio:</b> RD$ ${t.prize} · <b>Pendiente:</b> RD$ ${t.pendingPrize}</p><p>${t.canPay?'✅ Se puede pagar':'ℹ️ No tiene pago pendiente'}</p><table class="table"><tr><th>Lotería</th><th>Tipo</th><th>Número</th><th>Monto</th></tr>${(t.plays||[]).map(p=>`<tr><td>${p.lottery}</td><td>${p.type}</td><td>${p.number}</td><td>RD$ ${p.amount}</td></tr>`).join('')}</table></div>`;
}


async function deviceUnlink(id){if(!confirm('¿Desvincular este dispositivo? El APK deberá activarse de nuevo.'))return; const r=await api('/api/devices/'+id+'/unlink',{method:'POST',body:'{}'}); if(!r.ok)return alert(r.message); const v=await readDeviceServer(id); if(!v.ok||v.data?.linked!==false||v.data?.authorized!==false)return alert('El servidor no confirmó la desvinculación'); alert('✅ Dispositivo desvinculado y verificado'); await refreshDevicesModule()}
async function remoteLogoutDevice(code){if(!confirm('¿Cerrar sesión remota del dispositivo '+code+'?'))return; const r=await api('/api/remote/force-logout',{method:'POST',body:JSON.stringify({deviceCode:code})}); if(!r.ok)return alert(r.message); alert('Sesión cerrada remotamente'); refresh()}
async function forceSyncAll(){const r=await api('/api/remote/force-sync',{method:'POST',body:'{}'}); if(!r.ok)return alert(r.message); alert(r.message||'Sync enviado')}
async function setOfflinePolicy(){const r=await api('/api/settings/offline',{method:'PATCH',body:JSON.stringify({policy:offlinePolicy.value})}); if(!r.ok)return alert(r.message); alert('Política offline guardada'); refresh()}
async function saveMinApkVersion(){const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({minimumApkVersion:minApkVersion.value})}); if(!r.ok)return alert(r.message); alert('Versión mínima guardada'); refresh()}
async function saveCompanySettings(){const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({companyName:document.getElementById('setCompany').value,brandTitle:document.getElementById('setBrandTitle').value,ticketFooter:document.getElementById('setFooter').value,ticketAddress:document.getElementById('setAddress').value,ticketPhone:document.getElementById('setPhone').value})}); if(!r.ok)return alert(r.message||'Error'); alert('Empresa guardada'); refresh()}
async function saveSalesPermissions(){const cur=state.data?.settings?.salesPermissions||{}; const salesPermissions={showDirecto:readCheckbox(['sp_directo','permDirecto'],cur.showDirecto!==false),showPale:readCheckbox(['sp_pale','permPale'],cur.showPale!==false),showSuperpale:readCheckbox(['sp_superpale','permSuperpale'],cur.showSuperpale!==false),showTripleta:readCheckbox(['sp_tripleta','permTripleta'],cur.showTripleta!==false),showPega4:readCheckbox(['sp_pega4','permPega4'],cur.showPega4!==false),multiLottery:readCheckbox(['sp_multi','permMultiLottery'],cur.multiLottery!==false),multiTypes:readCheckbox(['sp_multiTypes','permMultiTypes'],cur.multiTypes!==false),applyLimits:readCheckbox(['sp_applyLimits','permApplyLimits'],cur.applyLimits!==false)}; const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({salesPermissions})}); if(!r.ok)return alert(r.message||'Error'); alert('Permisos de venta guardados'); await refresh()}
async function branchLicense(id,active){const r=await api('/api/branches/'+id,{method:'PATCH',body:JSON.stringify({licenseActive:active})}); if(!r.ok)return alert(r.message); refresh()}
async function refreshDevicesModule(){
  const next=await api('/api/bootstrap?_='+Date.now());
  if(next?.ok===false) return next;
  state.data=next;
  if(next?.user)state.user=next.user;
  if(next?.role)state.role=next.role;
  const snap=await refreshLiveDevices();
  if(!snap?.ok) return snap;
  render();
  return snap;
}
function devicePatchMatches(device,patch){
  if(!device)return false;
  return Object.entries(patch||{}).every(([k,v])=>{
    if(['userId','branchId'].includes(k)) return Number(device[k]||0)===Number(v||0);
    return device[k]===v;
  });
}
async function readDeviceServer(id){return api('/api/devices/'+id+'?_='+Date.now())}
async function deviceSet(id,patch,btn){
  const txt=btn?.textContent||'';
  if(btn){btn.disabled=true;btn.textContent='Guardando…'}
  try{
    const r=await api('/api/devices/'+id,{method:'PATCH',body:JSON.stringify(patch)});
    if(!r.ok)return alert(r.message||'No se pudo actualizar el dispositivo');
    const verify=await readDeviceServer(id);
    if(!verify.ok)return alert(verify.message||'El servidor no pudo verificar el cambio');
    if(!devicePatchMatches(verify.data,patch))return alert('El servidor respondió, pero el cambio no quedó guardado. No se mostrará como aplicado.');
    await refreshDevicesModule();
    alert('✅ Cambio guardado y verificado en el servidor');
  }finally{if(btn){btn.disabled=false;btn.textContent=txt}}
}
function vf211DeviceApiError(r,fallback){const code=String(r?.code||r?.error?.code||'').trim();const message=String(r?.message||r?.error?.message||fallback||'No se pudo completar la operación').trim();return code?message+'\n\nCódigo: '+code:message}
async function assignDeviceVendor(id,btn){
  const userId=Number(document.getElementById('deviceVendor_'+id)?.value||0);
  if(!userId)return alert('Seleccione un vendedor');
  const txt=btn?.textContent||'';
  if(btn){btn.disabled=true;btn.textContent='Asignando…'}
  try{
    const r=await api('/api/devices/'+id+'/assign',{method:'POST',body:JSON.stringify({userId})});
    if(!r.ok)return alert(vf211DeviceApiError(r,'No se pudo asignar el dispositivo'));
    const verify=await readDeviceServer(id);
    if(!verify.ok)return alert(verify.message||'No se pudo verificar la asignación');
    if(Number(verify.data?.userId)!==userId||verify.data?.authorized!==true||verify.data?.blocked===true||verify.data?.linked===false){
      return alert('La asignación no quedó persistida correctamente.');
    }
    await refreshDevicesModule();
    alert('✅ Dispositivo asignado y verificado con '+(r.vendor?.username||'el vendedor'));
  }finally{if(btn){btn.disabled=false;btn.textContent=txt||'Asignar'}}
}
function equiposAssignableVendors(d){
  return vf151Array(d.users).filter(u=>Number(u.roleId)===2&&u.active!==false&&!u.blocked);
}
async function deviceActivateWithUser(id,presetUserId,btnEl){
  const dvc=(state.data?.devices||[]).find(x=>Number(x.id)===Number(id))||(state.liveDevices||[]).find(x=>Number(x.id)===Number(id));
  if(!dvc) return alert('Dispositivo no encontrado. Pulse Actualizar e intente de nuevo.');
  const vendors=equiposAssignableVendors(state.data||{});
  if(!vendors.length) return alert('No hay vendedores. Vaya a USUARIOS y cree uno (rol vendedor) antes de activar el equipo.');
  let userId=Number(presetUserId||document.getElementById('pendUser_'+id)?.value||document.getElementById('pendLoginUser_'+id)?.value||0);
  if(!userId){
    if(vendors.length===1) userId=Number(vendors[0].id);
    else {
      userId=Number(prompt('Seleccione vendedor (ID):\n'+vendors.map(u=>u.id+': '+u.username+' ('+u.name+')').join('\n'))||0);
    }
  }
  if(!userId) return alert('Debe elegir un vendedor en la lista antes de activar.');
  const user=vendors.find(u=>Number(u.id)===userId)||(state.data?.users||[]).find(u=>Number(u.id)===userId);
  if(!user) return alert('Vendedor no encontrado. Actualice la página (F5).');
  if(Number(user.roleId)!==2) return alert('Solo puede asignar usuarios con rol vendedor.');
  const btn=btnEl&&btnEl.tagName==='BUTTON'?btnEl:null;
  const btnLabel=btn?.textContent||'';
  if(btn){btn.disabled=true;btn.textContent='Activando…'}
  const endpoint=String(dvc.activationStatus||'').toUpperCase()==='PENDING_ACTIVATION'?('/api/device-activation-requests/'+id+'/approve'):('/api/devices/'+id+'/assign');
  const r=await api(endpoint,{method:'POST',body:JSON.stringify({userId})});
  if(!r.ok){if(btn){btn.disabled=false;btn.textContent=btnLabel||'✅ Activar equipo'};return alert(vf211DeviceApiError(r,'No se pudo activar el equipo'))}
  const verify=await readDeviceServer(id);
  if(btn){btn.disabled=false;btn.textContent=btnLabel||'✅ Activar equipo'}
  if(!verify.ok||Number(verify.data?.userId)!==Number(userId)||verify.data?.authorized!==true||verify.data?.blocked===true||verify.data?.linked===false){
    return alert('El servidor no confirmó la activación. Pulse Actualizar e intente de nuevo.');
  }
  alert('✅ Equipo activado y verificado: '+ (verify.data?.code||dvc.code)+'\nID: '+deviceEnrollmentCode(verify.data||dvc)+'\nUsuario: '+user.username+'\n\nEn el Sunmi aparecerá usuario y contraseña.');
  await refreshEquiposTab();
}
async function deviceResetActivation(id){if(!confirm('¿Devolver este equipo a pendiente de activación? El Sunmi volverá a mostrar el ID VF y podrá reasignar vendedor.'))return; const patch={authorized:false,userId:null,activatedAt:null,linked:true,blocked:false}; const r=await api('/api/devices/'+id,{method:'PATCH',body:JSON.stringify(patch)}); if(!r.ok)return alert(r.message); const v=await readDeviceServer(id); if(!v.ok||v.data?.authorized!==false||v.data?.userId)return alert('El servidor no confirmó el reseteo'); alert('✅ Equipo reseteado y verificado. Aparecerá como pendiente de activar.'); await refreshEquiposTab()}
function setDeviceFilter(mode){state.deviceFilter=mode; render()}
function copyText(txt){if(!txt)return alert('Sin texto'); navigator.clipboard.writeText(txt).then(()=>alert('Copiado: '+txt)).catch(()=>{prompt('Copie manualmente:',txt)})}
async function deviceReplace(id){const dvc=state.data.devices.find(x=>Number(x.id)===Number(id)); if(!dvc)return alert('Dispositivo no encontrado'); const code=prompt('Código del equipo nuevo (vacío = generar al activar)', ''); if(code===null)return; const androidId=prompt('Android ID / hardware del equipo nuevo (opcional si activará solo)', dvc.androidId||''); if(androidId===null)return; const body={}; if(code)body.code=code; if(androidId)body.hardwareId=androidId; const r=await api('/api/devices/'+id+'/replace',{method:'POST',body:JSON.stringify(body)}); if(!r.ok)return alert(r.message||'No se pudo reemplazar'); alert('Equipo cambiado: '+r.data.old.code+' → '+r.data.new.code); refresh()}
async function setDeviceSecurity(requireAuthorizedDevice){const r=await api('/api/settings/device-security',{method:'PATCH',body:JSON.stringify({requireAuthorizedDevice})}); if(!r.ok)return alert(r.message); alert('Seguridad de dispositivos actualizada'); refresh()}
async function revokeDeviceSessions(id,code){if(!confirm('¿Cerrar todas las sesiones activas del equipo '+code+'?'))return; const r=await api('/api/devices/'+id+'/revoke-sessions',{method:'POST',body:'{}'}); if(!r.ok)return alert(r.message||'No se pudieron cerrar las sesiones'); alert('Sesiones cerradas: '+Number(r.removed||0)); await refreshDevicesModule(); const box=document.getElementById('sessionsBox'); if(box)showSessions()}
async function revokeSession(id,after){if(!confirm('¿Cerrar esta sesión específica?'))return; const r=await api('/api/sessions/'+id+'/revoke',{method:'POST',body:'{}'}); if(!r.ok)return alert(r.message||'No se pudo cerrar la sesión'); if(typeof after==='function')await after(); else await showSessions()}
async function showSessions(){const r=await api('/api/sessions'); const box=document.getElementById('sessionsBox'); if(!box)return; if(!r.ok)return alert(r.message); const items=r.data||[]; box.innerHTML='<div style="overflow:auto;max-width:100%;margin-top:10px"><table class="table"><tr><th>Usuario</th><th>Equipo</th><th>Cliente</th><th>IP</th><th>Creada</th><th>Vence</th><th>Estado</th><th>Acción</th></tr>'+items.map(s=>`<tr><td><b>${s.username||s.userId||'—'}</b></td><td>${s.deviceCode||'—'}</td><td>${s.clientType||'web'}</td><td>${s.ip||'—'}</td><td>${fmtDt(s.createdAt)}</td><td>${fmtDt(s.expiresAt)}</td><td>${s.active?'<span style="color:#22c55e">● Activa</span>':'<span style="color:#64748b">○ Vencida</span>'}</td><td>${s.active?`<button class="btn smallbtn danger" onclick="revokeSession(${s.id})">Cerrar sesión</button>`:'—'}</td></tr>`).join('')+'</table></div>'}
async function clearExpiredSessions(){const r=await api('/api/sessions/clear-expired',{method:'POST',body:JSON.stringify({})}); if(!r.ok)return alert(r.message); alert('Sesiones vencidas eliminadas: '+r.removed); showSessions()}


async function printTest(){const r=await api('/api/print/test',{method:'POST',body:JSON.stringify({})}); if(!r.ok)return alert(r.message); vf155ShowThermalModal('Prueba de impresión',r.data?.thermal||'',r.data?.note||'Vista térmica profesional');}
async function printTicketPreview(){const code=(document.getElementById('printCode')?.value||'').trim(); if(!code)return alert('Escribe el código del ticket'); const r=await api('/api/print/ticket-preview',{method:'POST',body:JSON.stringify({code})}); if(!r.ok)return alert(r.message); vf155ShowThermalModal('Ticket térmico · '+code,r.data?.thermal||'','Vista previa antes de imprimir');}
function previewCode(code){document.getElementById('printCode').value=code; printTicketPreview()}


async function createPrinter(){const r=await api('/api/printers',{method:'POST',body:JSON.stringify({name:prName.value,type:prType.value,width:prWidth.value,ip:prIp.value,port:prPort.value,default:true})}); if(!r.ok)return alert(r.message); alert('Impresora guardada'); refresh()}
async function queuePrintJob(){const code=(document.getElementById('printCode')?.value||'').trim(); if(!code)return alert('Escribe el código del ticket'); const r=await api('/api/print/job',{method:'POST',body:JSON.stringify({code})}); if(!r.ok)return alert(r.message); alert('Ticket enviado a cola de impresión'); refresh()}

setInterval(()=>{if(token&&state.user&&!state.vf156ModalOpen&&navigator.onLine!==false)void vf159BackgroundSync()},8000);

function adminDateRange(from,to){
  const a=new Date(String(from||'')+'T00:00:00Z'),b=new Date(String(to||from||'')+'T00:00:00Z');if(isNaN(a)||isNaN(b))return[];let x=a<=b?a:b,e=a<=b?b:a,out=[];for(;x<=e;x=new Date(x.getTime()+86400000))out.push(x.toISOString().slice(0,10));return out;
}
async function loadAdminSalesBreakdown(){
  const box=document.getElementById('adminSalesGeneralBox');if(!box)return;
  const dates=adminDateRange(document.getElementById('asgFrom')?.value,document.getElementById('asgTo')?.value);if(!dates.length)return alert('Seleccione fechas válidas');
  box.innerHTML='Cargando ventas…';
  const qs=new URLSearchParams({dates:dates.join(','),branchId:document.getElementById('asgBranch')?.value||'all',userId:document.getElementById('asgUser')?.value||'all',_:Date.now()});
  const r=await api('/api/apk/sales-breakdown?'+qs);if(!r.ok){box.innerHTML='<span style="color:#fca5a5">'+(r.message||'Error')+'</span>';return;}
  const d=r.data||{},sum=d.summary||{};const rowTable=(title,rows)=>`<h2>${title}</h2><div class="table-scroll"><table class="table"><tr><th>Nombre</th><th>Tickets</th><th>Vendido</th><th>Premios</th><th>Pagado</th><th>Neto</th><th>Pend.</th><th>Gan.</th><th>Perd.</th><th>Anul.</th></tr>${(rows||[]).map(x=>`<tr><td><b>${branchNameEsc(x.name||x.id)}</b></td><td>${x.tickets||0}</td><td>RD$ ${Number(x.vendido||0).toLocaleString('es-DO')}</td><td>RD$ ${Number(x.premios||0).toLocaleString('es-DO')}</td><td>RD$ ${Number(x.pagado||0).toLocaleString('es-DO')}</td><td>RD$ ${Number(x.neto||0).toLocaleString('es-DO')}</td><td>${x.pendientes||0}</td><td>${x.ganadores||0}</td><td>${x.perdedores||0}</td><td>${x.anulados||0}</td></tr>`).join('')||'<tr><td colspan="10">Sin ventas</td></tr>'}</table></div>`;
  box.innerHTML=`<div class="grid"><div class="card"><div class="small">Tickets</div><div class="kpi">${sum.tickets||0}</div></div><div class="card"><div class="small">Vendido</div><div class="kpi">RD$ ${Number(sum.vendido||0).toLocaleString('es-DO')}</div></div><div class="card"><div class="small">Premios</div><div class="kpi">RD$ ${Number(sum.premios||0).toLocaleString('es-DO')}</div></div><div class="card"><div class="small">Pagado</div><div class="kpi">RD$ ${Number(sum.pagado||0).toLocaleString('es-DO')}</div></div><div class="card"><div class="small">Neto</div><div class="kpi">RD$ ${Number(sum.neto||0).toLocaleString('es-DO')}</div></div></div>${rowTable('Por banca',d.byBranch)}${rowTable('Por usuario',d.byUser)}`;
}

async function viewTicket(code){return vf155OpenTicketModal(code)}
async function cancelTicket(code){if(!confirm('¿Está seguro que desea anular el ticket '+code+'?\n\nSe eliminará del sistema, se rebajará la venta y se revertirá cualquier pago.'))return; const r=await api('/api/tickets/'+code+'/cancel',{method:'PATCH',body:JSON.stringify({reason:'Anulado por administrador'})}); if(!r.ok)return alert(r.message); const rev=Number(r.reversedPayment||0); alert(rev>0?'Ticket anulado y eliminado. Revertido pago RD$ '+rev.toLocaleString('es-DO'):'Ticket anulado y eliminado del sistema.'); refresh()}
async function reprintTicketAdmin(code){const r=await api('/api/tickets/'+code+'/reprint',{method:'POST',body:JSON.stringify({})}); if(!r.ok)return alert(r.message||'No se pudo reimprimir'); alert('Copia impresa del ticket '+(r.data?.code||code)+'.\n\nNo se crea otro ticket en el sistema ni suma venta.'); refresh()}
async function duplicateTicket(code){if(!confirm('¿Registrar una VENTA NUEVA con las mismas jugadas?\n\nEsto SÍ guarda un ticket nuevo. Para solo reimprimir use Reimprimir.'))return; const r=await api('/api/tickets/'+code+'/duplicate',{method:'POST',body:JSON.stringify({newSale:true})}); if(!r.ok)return alert(r.message); alert('Venta duplicada creada: '+r.data.code); refresh()}


async function saveTicketFormat(){
 const fontPayload=readTicketFontSizesPayload('ticketPrintFontSize','ticketFs_');
 const body={ticketHeaderTitle:ticketHeaderTitle.value,ticketLogoText:ticketLogoText.value,ticketAddress:ticketAddress.value,ticketPhone:ticketPhone.value,ticketWidth:ticketWidth.value,ticketSeparator:ticketSeparator.value,ticketFooter:ticketFooter2.value,ticketCopies:Number(ticketCopies.value||1),ticketPrintFontSize:fontPayload.ticketPrintFontSize,ticketFontSizes:fontPayload.ticketFontSizes,ticketCompactFormat:!!ticketCompactFormat?.checked,ticketSeparatorCompact:ticketSeparatorCompact?.value||'------------------------',ticketReviewMessage:ticketReviewMessage?.value||'POR FAVOR REVISE SU TIKET\nAL RECIBIR',ticketSuperPaleCode:(ticketSuperPaleCode?.value||'SPL').trim()||'SPL',ticketPlayTypeCodes:{directo:(document.getElementById('pt_directo')?.value||'QN').trim()||'QN',pale:(document.getElementById('pt_pale')?.value||'PL').trim()||'PL',superpale:(ticketSuperPaleCode?.value||'SPL').trim()||'SPL',tripleta:(document.getElementById('pt_tripleta')?.value||'TR').trim()||'TR',pega4:(document.getElementById('pt_pega4')?.value||'P4').trim()||'P4'},ticketShowCustomer:ticketShowCustomer.checked,ticketShowValidation:ticketShowValidation.checked,ticketShowQrText:ticketShowQrText.checked};
 const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify(body)});
 if(!r.ok)return alert(r.message);
 alert('Diseño del ticket guardado');
 refresh();
}

const APK_LAYOUT_MODES={
 clasico:{apkLayoutMode:'clasico',label:'Clásico (original)',desc:'Teclado normal · scroll · como antes',swatches:['#07111f','#22c55e','#101d34']},
 compacto:{apkLayoutMode:'compacto',label:'Compacto Sunmi',desc:'Todo en una pantalla · teclas pequeñas',swatches:['#0f172a','#22c55e','#334155']},
 personalizado:{apkLayoutMode:'personalizado',label:'Personalizado',desc:'Tamaños del panel de abajo',swatches:['#1e293b','#38bdf8','#475569']}
};
const PRESET_APK_LAYOUT={sunmi:'clasico',compacto:'compacto',grande:'personalizado',alto:'personalizado'};
function apkLayoutModesGridHtml(settings){
 const cur=String(settings?.apkLayoutMode||'clasico').toLowerCase();
 return `<div class="design-preset-grid">${Object.entries(APK_LAYOUT_MODES).map(([id,p])=>{
  const on=cur===id?' design-preset-on':'';
  return `<button type="button" class="design-preset-card${on}" onclick="applyApkLayoutMode('${id}')"><span class="design-preset-swatches">${(p.swatches||[]).map(c=>`<i style="background:${c}"></i>`).join('')}</span><b>${p.label}</b><small>${p.desc}</small></button>`;
 }).join('')}</div>`;
}
async function applyApkLayoutMode(mode){
 const p=APK_LAYOUT_MODES[mode]; if(!p) return alert('Modo no válido');
 const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({apkLayoutMode:p.apkLayoutMode})});
 if(!r.ok) return alert(r.message||'Error');
 alert('Interfaz «'+p.label+'» enviada al Sunmi. Cierre y abra la APK si no cambia solo.');
 refresh();
}
const APK_DESIGN_PRESETS={
 sunmi:{posTheme:'sunmi',presetName:'Sunmi clásico',label:'Sunmi clásico',desc:'Verde · diseño actual',swatches:['#07111f','#22c55e','#101d34'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#22c55e',bgColor:'#07111f',cardColor:'#101d34',textColor:'#eef6ff',keyColor:'#1e293b',uiScale:100,keyboardHeight:58,keyboardFontSize:23,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},
 claro:{posTheme:'claro',presetName:'Modo claro',label:'Modo claro',desc:'Fondo claro · azul',swatches:['#f1f5f9','#2563eb','#ffffff'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#2563eb',bgColor:'#f1f5f9',cardColor:'#ffffff',textColor:'#0f172a',keyColor:'#e2e8f0',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},
 alto:{posTheme:'alto',presetName:'Alto contraste',label:'Alto contraste',desc:'Amarillo · letras grandes',swatches:['#000000','#facc15','#111827'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#facc15',bgColor:'#000000',cardColor:'#111827',textColor:'#ffffff',keyColor:'#374151',uiScale:108,keyboardHeight:64,keyboardFontSize:27,buttonSpacing:10,previewHeight:150,borderRadius:12,inputHeight:50,maxWidth:440,lotteryColumns:2,buttonFontSize:16,keyRoundness:12,ticketPrintFontSize:28,showSubTitle:false},
 azul:{posTheme:'azul',presetName:'Azul profesional',label:'Azul profesional',desc:'Azul oscuro corporativo',swatches:['#0a1628','#3b82f6','#132337'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#3b82f6',bgColor:'#0a1628',cardColor:'#132337',textColor:'#e8f1ff',keyColor:'#1e3a5f',uiScale:100,keyboardHeight:58,keyboardFontSize:23,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},
 rojo:{posTheme:'rojo',presetName:'Rojo lotería',label:'Rojo lotería',desc:'Rojo · estilo banca',swatches:['#1a0a0a','#ef4444','#2a1212'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#ef4444',bgColor:'#1a0a0a',cardColor:'#2a1212',textColor:'#ffecec',keyColor:'#3f1d1d',uiScale:100,keyboardHeight:58,keyboardFontSize:23,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},
 morado:{posTheme:'morado',presetName:'Morado premium',label:'Morado premium',desc:'Púrpura elegante',swatches:['#12091f','#a855f7','#1e1030'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#a855f7',bgColor:'#12091f',cardColor:'#1e1030',textColor:'#f3e8ff',keyColor:'#2e1a47',uiScale:100,keyboardHeight:58,keyboardFontSize:23,buttonSpacing:8,previewHeight:130,borderRadius:18,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:16,ticketPrintFontSize:24,showSubTitle:true},
 oceano:{posTheme:'oceano',presetName:'Océano',label:'Océano',desc:'Turquesa · fresco',swatches:['#041820','#06b6d4','#0c2a32'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#06b6d4',bgColor:'#041820',cardColor:'#0c2a32',textColor:'#e0fdfa',keyColor:'#134e4a',uiScale:100,keyboardHeight:58,keyboardFontSize:23,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},
 esmeralda:{posTheme:'esmeralda',presetName:'Esmeralda',label:'Esmeralda',desc:'Verde intenso',swatches:['#031712','#10b981','#0f2a1b'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#10b981',bgColor:'#031712',cardColor:'#0f2a1b',textColor:'#ecfdf5',keyColor:'#14532d',uiScale:100,keyboardHeight:58,keyboardFontSize:23,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},
 dorado:{posTheme:'dorado',presetName:'Dorado VIP',label:'Dorado VIP',desc:'Dorado · fondo oscuro',swatches:['#1a1408','#eab308','#2a2210'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#eab308',bgColor:'#1a1408',cardColor:'#2a2210',textColor:'#fefce8',keyColor:'#3f3318',uiScale:102,keyboardHeight:60,keyboardFontSize:24,buttonSpacing:8,previewHeight:135,borderRadius:14,inputHeight:46,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:12,ticketPrintFontSize:26,showSubTitle:true},
 compacto:{posTheme:'compacto',presetName:'Ultra compacto',label:'Ultra compacto',desc:'Teclas pequeñas · más espacio',swatches:['#07111f','#22c55e','#101d34'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#22c55e',bgColor:'#07111f',cardColor:'#101d34',textColor:'#eef6ff',keyColor:'#1e293b',uiScale:92,keyboardHeight:48,keyboardFontSize:20,buttonSpacing:5,previewHeight:100,borderRadius:14,inputHeight:40,maxWidth:430,lotteryColumns:2,buttonFontSize:13,keyRoundness:12,ticketPrintFontSize:22,showSubTitle:false},
 grande:{posTheme:'grande',presetName:'Letras grandes',label:'Letras grandes',desc:'Accesible · teclas altas',swatches:['#07111f','#38bdf8','#101d34'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#38bdf8',bgColor:'#07111f',cardColor:'#101d34',textColor:'#eef6ff',keyColor:'#1e293b',uiScale:110,keyboardHeight:68,keyboardFontSize:28,buttonSpacing:10,previewHeight:150,borderRadius:18,inputHeight:52,maxWidth:440,lotteryColumns:2,buttonFontSize:17,keyRoundness:16,ticketPrintFontSize:28,showSubTitle:true}

 ,claro_azul_cielo:{posTheme:'claro_azul_cielo',presetName:'Elegante · Azul Ejecutivo',label:'Elegante · Azul Ejecutivo',desc:'Azul profesional · fondo limpio',swatches:['#F4F7FA','#1D6FA5','#FFFFFF'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#1D6FA5',bgColor:'#F4F7FA',cardColor:'#FFFFFF',textColor:'#172A3A',keyColor:'#DCE8F0',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true}
 ,claro_verde_menta:{posTheme:'claro_verde_menta',presetName:'Elegante · Menta Premium',label:'Elegante · Menta Premium',desc:'Menta fina · contraste profundo',swatches:['#F5F8F6','#1F7A5A','#FFFFFF'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#1F7A5A',bgColor:'#F5F8F6',cardColor:'#FFFFFF',textColor:'#19372C',keyColor:'#DCEBE3',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true}
 ,claro_lavanda:{posTheme:'claro_lavanda',presetName:'Elegante · Lavanda Suave',label:'Elegante · Lavanda Suave',desc:'Lavanda premium · lectura cómoda',swatches:['#F7F6FA','#6C5BB8','#FFFFFF'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#6C5BB8',bgColor:'#F7F6FA',cardColor:'#FFFFFF',textColor:'#312B42',keyColor:'#E7E2F2',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:17,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true}
 ,claro_arena_crema:{posTheme:'claro_arena_crema',presetName:'Elegante · Arena Natural',label:'Elegante · Arena Natural',desc:'Crema sofisticado · café elegante',swatches:['#FAF8F4','#9A5B2A','#FFFFFF'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#9A5B2A',bgColor:'#FAF8F4',cardColor:'#FFFFFF',textColor:'#3C332C',keyColor:'#EEE4D7',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:12,ticketPrintFontSize:24,showSubTitle:true}
 ,claro_turquesa:{posTheme:'claro_turquesa',presetName:'Elegante · Turquesa Profesional',label:'Elegante · Turquesa Profesional',desc:'Turquesa limpio · aspecto moderno',swatches:['#F3F8F8','#157A78','#FFFFFF'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#157A78',bgColor:'#F3F8F8',cardColor:'#FFFFFF',textColor:'#183536',keyColor:'#D8E9E8',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true}
 ,claro_rosa_perla:{posTheme:'claro_rosa_perla',presetName:'Elegante · Rosa Perla',label:'Elegante · Rosa Perla',desc:'Rosa discreto · detalles refinados',swatches:['#FBF8FA','#A23F68','#FFFFFF'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#A23F68',bgColor:'#FBF8FA',cardColor:'#FFFFFF',textColor:'#402D36',keyColor:'#F0DFE6',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:17,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true}
 ,claro_blanco_contraste:{posTheme:'claro_blanco_contraste',presetName:'Elegante · Blanco Perla',label:'Elegante · Blanco Perla',desc:'Blanco definido · letras siempre visibles',swatches:['#F2F5F7','#2E637A','#FFFFFF'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#2E637A',bgColor:'#F2F5F7',cardColor:'#FFFFFF',textColor:'#1F303B',keyColor:'#E1E8EC',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:15,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:12,ticketPrintFontSize:24,showSubTitle:true}
 ,claro_gris_moderno:{posTheme:'claro_gris_moderno',presetName:'Elegante · Gris Moderno',label:'Elegante · Gris Moderno',desc:'Gris premium · máxima claridad',swatches:['#F5F6F8','#475569','#FFFFFF'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#475569',bgColor:'#F5F6F8',cardColor:'#FFFFFF',textColor:'#202A34',keyColor:'#E2E7EB',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:14,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:12,ticketPrintFontSize:24,showSubTitle:true}
 ,temporada_navidad:{posTheme:'temporada_navidad',presetName:'Temporada · Navidad',label:'Temporada · Navidad',desc:'Rojo vino · verde pino · dorado suave',swatches:['#FAF8F3','#971E32','#17563A','#B58A32'],brandTitle:'LOTERIAS DOMINICANAS · NAVIDAD',primaryColor:'#971E32',bgColor:'#FAF8F3',cardColor:'#FFFFFF',textColor:'#2E2925',keyColor:'#E5EDE7',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true}
 ,temporada_ano_nuevo:{posTheme:'temporada_ano_nuevo',presetName:'Temporada · Año Nuevo',label:'Temporada · Año Nuevo',desc:'Azul noche · dorado champán · plateado',swatches:['#F7F8FA','#142E4A','#806013','#D4DCE5'],brandTitle:'LOTERIAS DOMINICANAS · AÑO NUEVO',primaryColor:'#806013',bgColor:'#F7F8FA',cardColor:'#FFFFFF',textColor:'#18283A',keyColor:'#E3E8EE',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:15,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:12,ticketPrintFontSize:24,showSubTitle:true}
};
function designPresetPayload(id){const p=APK_DESIGN_PRESETS[id]; if(!p)return null; const body={...p}; delete body.label; delete body.desc; delete body.swatches; return body}
function designPresetsGridHtml(settings){
 const cur=String(settings?.posTheme||'sunmi').toLowerCase();
 const name=String(settings?.presetName||'');
 return `<div class="design-preset-grid">${Object.entries(APK_DESIGN_PRESETS).map(([id,p])=>{
  const on=cur===id||name===p.presetName?' design-preset-on':'';
  return `<button type="button" class="design-preset-card${on}" onclick="applyPreset('${id}')"><span class="design-preset-swatches">${(p.swatches||[]).map(c=>`<i style="background:${c}"></i>`).join('')}</span><b>${p.label}</b><small>${p.desc}</small></button>`;
 }).join('')}</div>`;
}
async function saveDesign(){const body={brandTitle:brandTitle.value,ticketFooter:ticketFooter.value,primaryColor:primaryColor.value,bgColor:bgColor.value,cardColor:cardColor.value,textColor:textColor.value,keyColor:keyColor.value,uiScale:Number(uiScale.value),keyboardHeight:Number(keyboardHeight.value),keyboardFontSize:Number(keyboardFontSize.value),buttonSpacing:Number(buttonSpacing.value),previewHeight:Number(previewHeight.value),borderRadius:Number(borderRadius.value),inputHeight:Number(inputHeight.value),maxWidth:Number(maxWidth.value),lotteryColumns:Number(lotteryColumns.value),buttonFontSize:Number(buttonFontSize.value),keyRoundness:Number(keyRoundness.value),ticketPrintFontSize:Number((document.getElementById('ticketPrintFontSizeDiseno')||{}).value||24),showSubTitle:showSubTitle.value==='true',posTheme:(state.data?.settings?.posTheme||'sunmi'),presetName:(state.data?.settings?.presetName||'Personalizado')}; const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify(body)}); if(!r.ok)return alert(r.message); alert('Diseño guardado · el APK lo recibe al sincronizar'); refresh()}
async function applyPreset(name){const body=designPresetPayload(name); if(!body)return alert('Diseño no encontrado'); if(PRESET_APK_LAYOUT[name])body.apkLayoutMode=PRESET_APK_LAYOUT[name]; const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify(body)}); if(!r.ok)return alert(r.message); alert('Diseño «'+body.presetName+'» aplicado al APK/POS'); refresh()}

async function saveCancelLimit(){const cancelMins=Number(document.getElementById('lim_cancel')?.value??30); if(cancelMins<0)return alert('Los minutos no pueden ser negativos'); const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({cancelLimitMinutes:cancelMins})}); if(!r.ok)return alert(r.message||'Error al guardar'); alert('Tiempo de anulación guardado: '+(cancelMins===0?'sin límite':cancelMins+' minutos')); await refresh()}
async function saveLimits(){const limits={maxTicketAmount:Number(document.getElementById('lim_ticket')?.value||document.getElementById('maxTicketAmount')?.value||5000),maxPlayAmount:Number(document.getElementById('lim_play')?.value||document.getElementById('maxPlayAmount')?.value||1000),maxDirecto:Number(document.getElementById('lim_directo')?.value||document.getElementById('maxDirecto')?.value||1000),maxPale:Number(document.getElementById('lim_pale')?.value||document.getElementById('maxPale')?.value||500),maxSuperpale:Number(document.getElementById('lim_superpale')?.value||document.getElementById('maxSuperpale')?.value||500),maxTripleta:Number(document.getElementById('lim_tripleta')?.value||document.getElementById('maxTripleta')?.value||200),maxPega4:Number(document.getElementById('lim_pega4')?.value||document.getElementById('maxPega4')?.value||100),blockClosedLotteries:true}; const cancelEl=document.getElementById('lim_cancel'); const body={limits}; if(cancelEl) body.cancelLimitMinutes=Number(cancelEl.value||30); const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify(body)}); if(!r.ok)return alert(r.message); alert('Límites guardados'); await refresh()}


async function adminApkSync(){const r=await api('/api/sync/admin-apk'); const box=document.getElementById('syncApkBox'); if(!r.ok){box.innerHTML='Error: '+(r.message||'No sincronizó');return;} box.innerHTML='OK · Loterías: '+r.data.lotteries.length+' · Tickets: '+r.data.tickets.length+' · Resultados: '+r.data.results.length;}
async function loadWsStats(){const r=await api('/api/sync/ws-stats'); const box=document.getElementById('wsStatsBox'); if(!box)return; if(!r.ok){box.innerText='Sin acceso';return;} const d=r.data||{}; box.innerHTML='Total <b>'+(d.total||0)+'</b> · POS <b>'+(d.pos||0)+'</b> · Admin <b>'+(d.admin||0)+'</b>';}
function exportReportPDF(){const main=document.querySelector('.main'); if(!main)return; const w=window.open('','_blank'); w.document.write('<html><head><title>Reporte LOTERIAS DOMINICANAS</title><style>body{font-family:Arial,sans-serif;font-size:12px;color:#000}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:4px 6px;text-align:left}h1,h2{margin:8px 0}@media print{button{display:none}}</style></head><body>'); w.document.write('<h1>LOTERIAS DOMINICANAS — Reporte</h1>'); w.document.write('<p>Generado: '+new Date().toLocaleString('es-DO')+'</p>'); w.document.write(main.innerHTML); w.document.write('</body></html>'); w.document.close(); setTimeout(()=>w.print(),400);}
async function exportCSV(){window.location.href='/api/exports/tickets.csv';}
async function createManualBackup(){const r=await api('/api/backups/create',{method:'POST'});if(r.ok){const x=r.data||{};alert('✅ Backup creado y verificado: '+(x.name||x.file||'')+'\nSHA256: '+(x.sha256||'—'));}else alert('Error: '+(r.message||'No se pudo crear'));}
async function vf170ExportBackup(){
  try{
    const r=await fetch('/api/backups/export',{headers:{Authorization:'Bearer '+token}});
    if(!r.ok){let msg='No se pudo exportar';try{const j=await r.json();msg=j.message||msg}catch{}return alert(msg)}
    const blob=await r.blob();const cd=r.headers.get('content-disposition')||'';const m=cd.match(/filename="?([^";]+)"?/i);const name=m?.[1]||('valeriofix_backup_'+new Date().toISOString().slice(0,10)+'.json');
    const u=URL.createObjectURL(blob);const link=document.createElement('a');link.href=u;link.download=name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
  }catch(e){alert('No se pudo exportar: '+String(e?.message||e))}
}


async function importSources(){
  const r=await api('/api/results/import-sources',{method:'POST'});
  if(!r.ok){
    const details=(r.details||[]).map(d=>`• ${d.sourceName||d.source||'Fuente'}: ${d.message||d.error||'Sin resultados'}`).join('\n');
    return alert((r.message||'Error importando')+(details?'\n\n'+details:''));
  }
  const details=(r.details||[]).map(d=>`• ${d.sourceName||d.source||'Fuente'}: ${Number(d.imported||0)} nuevos, ${Number(d.corrected||0)} corregidos, ${Number(d.conflicts||0)} conflictos`).join('\n');
  alert(`Fuentes sincronizadas: ${Number(r.usedSourceNames?.length||0)}\nImportados: ${Number(r.imported||0)}\nCorregidos: ${Number(r.corrected||0)}\nConflictos: ${Number(r.conflicts||0)}\nTickets recalculados: ${Number(r.touched||0)}${details?'\n\n'+details:''}`);
  await refresh();
}
async function importDemoResult(){const r=await api('/api/results/import-demo',{method:'POST'}); if(!r.ok)return alert(r.message||'Error'); alert('Resultado demo importado. Tickets recalculados: '+r.touched); refresh();}
async function saveSource(){
  const name=document.getElementById('fsname')?.value?.trim();
  const type=document.getElementById('fstype')?.value||'json';
  const url=document.getElementById('fsurl')?.value?.trim()||'';
  const priority=Number(document.getElementById('fspriority')?.value||1);
  const lotteryId=Number(document.getElementById('fslottery')?.value||0)||null;
  if(!name)return alert('Escribe un nombre para la fuente');
  if(type!=='dgii-rd'&&!url)return alert('URL requerida para este tipo de fuente');
  const finalUrl=type==='dgii-rd'?'https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest':url;
  const r=await api('/api/result-sources',{method:'POST',body:JSON.stringify({name,type,url:finalUrl,priority,lotteryId,active:true,autoCreateLotteries:true})});
  if(!r.ok)return alert(r.message||'Error guardando fuente');
  const sync=r.sync||{};
  alert(`Fuente guardada y sincronizada: ${name}\nImportados: ${Number(sync.imported||0)}\nCorregidos: ${Number(sync.corrected||0)}\nConflictos: ${Number(sync.conflicts||0)}`);
  await refresh();
}
async function testSource(){
  const type=document.getElementById('fstype')?.value||'json';
  let url=document.getElementById('fsurl')?.value?.trim();
  if(type==='dgii-rd') url='https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest';
  if(!url)return alert('URL requerida para probar');
  const lotteryId=Number(document.getElementById('fslottery')?.value||0)||null;
  const r=await api('/api/result-sources/test',{method:'POST',body:JSON.stringify({url,type,lotteryId})});
  if(r.ok) alert('✓ Conexión exitosa\n\nVista previa:\n'+(r.data?.preview||'(sin datos)'));
  else alert('✗ Error: '+(r.message||'No se pudo conectar'));
}
function tableSourceActions(sources,lotteries){
  if(!sources||!sources.length)return '<p class="small">Sin fuentes configuradas. Agrega una URL arriba y guárdala.</p>';
  const lotOpts=(selected)=>'<option value="">Detectar desde URL</option>'+(lotteries||[]).map(l=>`<option value="${l.id}" ${Number(selected)===Number(l.id)?'selected':''}>${branchNameEsc(l.name)}</option>`).join('');
  return `<div class="source-admin-list">${sources.map(s=>`<div class="card source-admin-row" data-source-id="${s.id}"><div class="source-admin-grid"><input id="src_name_${s.id}" class="inp" value="${branchNameEsc(s.name)}" placeholder="Nombre"><select id="src_type_${s.id}" class="inp"><option value="dgii-rd" ${s.type==='dgii-rd'?'selected':''}>dgii-rd</option><option value="json" ${s.type==='json'?'selected':''}>JSON</option><option value="csv" ${s.type==='csv'?'selected':''}>CSV</option><option value="xml" ${s.type==='xml'?'selected':''}>XML</option><option value="web" ${s.type==='web'?'selected':''}>Web</option></select><input id="src_url_${s.id}" class="inp source-url" value="${branchNameEsc(s.url||'')}" placeholder="URL"><select id="src_lottery_${s.id}" class="inp">${lotOpts(s.lotteryId)}</select><input id="src_priority_${s.id}" class="inp" type="number" value="${Number(s.priority||1)}" min="1" placeholder="Prioridad"></div><div class="small" style="margin-top:6px">Estado: <b style="color:${s.lastStatus==='OK'?'#22c55e':s.lastStatus==='ERROR'?'#ef4444':'#94a3b8'}">${s.lastStatus||'—'}</b> · Última sync: ${s.lastRunAt?fmtDt(s.lastRunAt):'Nunca'} · Nuevos: ${Number(s.lastImported||0)} · Corregidos: ${Number(s.lastCorrected||0)} · Conflictos: ${Number(s.lastConflicts||0)}</div><div class="row source-admin-actions"><button class="btn smallbtn" onclick="saveExistingSource('${s.id}')">💾 Guardar cambios</button><button class="btn ghost smallbtn" onclick="testExistingSource('${s.id}')">🔌 Probar URL</button><button class="btn ghost smallbtn" onclick="syncExistingSource('${s.id}')">🔄 Sincronizar</button><button class="btn smallbtn" onclick="toggleSource('${s.id}',${!s.active})">${s.active?'Desactivar':'Activar'}</button><button class="btn danger smallbtn" onclick="deleteSource('${s.id}')">Eliminar</button></div></div>`).join('')}</div>`;
}
async function saveExistingSource(id,refreshAfter=true){
  const body={name:document.getElementById('src_name_'+id)?.value?.trim()||'',type:document.getElementById('src_type_'+id)?.value||'json',url:document.getElementById('src_url_'+id)?.value?.trim()||'',lotteryId:Number(document.getElementById('src_lottery_'+id)?.value||0)||null,priority:Number(document.getElementById('src_priority_'+id)?.value||1)};
  if(!body.name){alert('Nombre requerido');return false} if(body.type!=='dgii-rd'&&!body.url){alert('URL requerida');return false}
  const r=await api('/api/result-sources/'+id,{method:'PATCH',body:JSON.stringify(body)});if(!r.ok){alert(r.message||'No se guardó');return false}
  if(refreshAfter){
    const sync=r.sync||{};
    alert('Fuente guardada y sincronizada\nImportados: '+Number(sync.imported||0)+'\nCorregidos: '+Number(sync.corrected||0)+'\nConflictos: '+Number(sync.conflicts||0)+'\nTickets recalculados: '+Number(sync.touched||0));
    await refresh();
  }
  return true;
}
async function testExistingSource(id){
  const type=document.getElementById('src_type_'+id)?.value||'json';let url=document.getElementById('src_url_'+id)?.value?.trim()||'';if(type==='dgii-rd'&&!url)url='https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest';const lotteryId=Number(document.getElementById('src_lottery_'+id)?.value||0)||null;if(!url)return alert('URL requerida');
  const r=await api('/api/result-sources/test',{method:'POST',body:JSON.stringify({url,type,lotteryId})});alert(r.ok?'✓ '+(r.message||'Conexión correcta')+'\n\n'+(r.data?.preview||''):'✗ '+(r.message||'No conecta'));
}
async function syncExistingSource(id){
  await saveExistingSource(id,true);
}
async function toggleSource(id,active){
  const r=await api('/api/result-sources/'+id,{method:'PATCH',body:JSON.stringify({active})});
  if(!r.ok)return alert(r.message||'Error');
  refresh();
}
async function deleteSource(id){
  const source=(state.data?.resultSources||[]).find(item=>String(item.id)===String(id));
  const name=source?.name||'esta fuente';
  if(!confirm(`¿Eliminar "${name}"?\n\nSe eliminarán sus resultados exclusivos y las loterías automáticas sin uso.\nLos resultados manuales y los respaldados por otra fuente permanecerán.\nLos ligados a tickets pagados quedarán protegidos para revisión.`))return;
  const r=await api('/api/result-sources/'+id,{method:'DELETE'});
  if(!r.ok)return alert(r.message||'Error eliminando la fuente');
  const c=r.cleanup||{};
  alert(`Fuente eliminada: ${name}\n\nResultados eliminados: ${Number(c.removedResults||0)}\nRespaldados por otra fuente: ${Number(c.detached||0)}\nProtegidos por pagos: ${Number(c.protectedPaidResults||0)}\nLoterías fantasma eliminadas: ${Number(c.removedLotteries||0)}\nTickets recalculados: ${Number(c.recalculatedTickets||0)}`);
  await refresh();
}
async function cleanupGhostResults(){
  if(!confirm('¿Buscar y eliminar resultados automáticos cuya fuente ya no existe?\n\nLos resultados manuales no se modificarán y los ligados a tickets pagados quedarán protegidos.'))return;
  const r=await api('/api/results/cleanup-orphans',{method:'POST',body:'{}'});
  if(!r.ok)return alert(r.message||'No se pudo realizar la limpieza');
  const c=r.cleanup||{};
  alert(`Limpieza terminada\n\nFantasmas encontrados: ${Number(c.found||0)}\nResultados eliminados: ${Number(c.removedResults||0)}\nProtegidos por pagos: ${Number(c.protectedPaidResults||0)}\nLoterías eliminadas: ${Number(c.removedLotteries||0)}\nTickets recalculados: ${Number(c.recalculatedTickets||0)}`);
  await refresh();
}
async function publishApkRelease(){
  const body={version:apkRelVersion.value.trim(),url:apkRelUrl.value.trim(),notes:apkRelNotes.value.trim(),mandatory:apkRelMandatory.checked,setMinimum:apkSetMinVersion.checked};
  const r=await api('/api/apk/release',{method:'POST',body:JSON.stringify(body)});
  if(!r.ok)return alert(r.message||'No se pudo publicar');
  alert('Versión publicada: '+r.data.version);
  refresh();
}
async function notifyApkUpdate(force){
  const msg=prompt(force?'Mensaje de actualización obligatoria':'Mensaje de actualización','Nueva versión de APK disponible.');
  if(msg===null)return;
  const r=await api('/api/apk/release/notify',{method:'POST',body:JSON.stringify({force:!!force,message:msg})});
  if(!r.ok)return alert(r.message||'No se pudo notificar');
  alert(force?'Actualización forzada enviada':'Notificación enviada');
}
async function saveScreenPermissions(){const resumen=readCheckbox('permResumen',state.data?.settings?.screenPermissions?.resumen!==false); const detalle=readCheckbox('permDetalle',state.data?.settings?.screenPermissions?.detalle!==false); const r=await api('/api/settings/screen-permissions',{method:'PATCH',body:JSON.stringify({resumen,detalle})}); if(!r.ok)return alert(r.message); alert('Permisos de APK actualizados'); await refresh();}
async function saveAntiFraudSettings(){const requireTimeSync=readCheckbox('reqTimeSync',true); const maxClockSkewSeconds=Number(document.getElementById('maxClockSkew')?.value||120); const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({requireTimeSync,maxClockSkewSeconds})}); if(!r.ok)return alert(r.message); alert('Anti-fraude guardado'); await refresh();}
async function importRDResults(){
  const r=await api('/api/results/import-rd',{method:'POST',body:JSON.stringify({})});
  if(!r.ok){
    const details=(r.details||[]).map(x=>'• '+(x.sourceName||x.source||'Fuente')+': '+(x.error||'Error')).join('\n');
    return alert((r.message||'No se pudo importar')+(details?'\n\n'+details:''));
  }
  const details=(r.details||[]).map(x=>'• '+(x.sourceName||x.source||'Fuente')+': '+(x.ok===false?'ERROR':'OK')+' · '+Number(x.imported||0)+' importado(s)').join('\n');
  alert('Modo: '+(r.mode||'—')+'\nImportados: '+Number(r.imported||0)+' · Recalculados: '+Number(r.touched||0)+(details?'\n\n'+details:''));
  await refresh(); setTimeout(vf155LoadRdStatus,60);
}
let adminWs=null, adminWsConnected=false, adminWsTicketRequest=null, adminWsReconnectTimer=null;
function vf260ScheduleAdminWsReconnect(){clearTimeout(adminWsReconnectTimer);if(token)adminWsReconnectTimer=setTimeout(connectAdminWs,5000)}
function connectAdminWs(){
  if(!token)return;
  if(adminWs&&(adminWs.readyState===WebSocket.OPEN||adminWs.readyState===WebSocket.CONNECTING))return;
  if(adminWsTicketRequest)return;
  adminWsTicketRequest=(async()=>{
    const ticketResponse=await api('/api/auth/ws-ticket?_='+Date.now(),{method:'POST',body:'{}',timeoutMs:15000});
    if(!ticketResponse?.ok||!ticketResponse.ticket)throw new Error(ticketResponse?.message||'No se pudo crear el canal seguro');
    const proto=location.protocol==='https:'?'wss:':'ws:';
    adminWs=new WebSocket(proto+'//'+location.host+'/ws?ticket='+encodeURIComponent(ticketResponse.ticket)+'&client=admin');
    adminWs.onopen=()=>{adminWsConnected=true; startDeviceLivePoll(); vf217SetSyncUi('', 'Sistema conectado'); if(state.tab==='equipos')updateEquiposPendingBanner()}; adminWs.onclose=()=>{adminWsConnected=false; vf217SetSyncUi('slow','Reconectando · últimos datos visibles'); if(state.tab==='equipos')updateEquiposPendingBanner(); vf260ScheduleAdminWsReconnect()}; adminWs.onmessage=async(ev)=>{let msg={}; try{msg=JSON.parse(ev.data)}catch{return} if(msg.type==='ping'){try{adminWs.send(JSON.stringify({type:'pong'}))}catch{}; return} /* V190_FIX_IGNORE_ENROLL_HEARTBEAT */ if(msg.type==='device:enroll'&&msg.payload?.heartbeat===true)return; if(msg.type==='permissions:update'&&state.data?.users){const u=state.data.users.find(x=>Number(x.id)===Number(msg.payload?.userId)); if(u){ if(msg.payload?.modulePermissions)u.modulePermissions=msg.payload.modulePermissions; if(msg.payload?.superPalePairs)u.superPalePairs=msg.payload.superPalePairs; if(msg.payload?.superPaleBlockedPairs)u.superPaleBlockedPairs=msg.payload.superPaleBlockedPairs; if(msg.payload?.lotteryAccessMode!==undefined)u.lotteryAccessMode=msg.payload.lotteryAccessMode;if(msg.payload?.allowedLotteryIds!==undefined)u.allowedLotteryIds=Array.isArray(msg.payload.allowedLotteryIds)?msg.payload.allowedLotteryIds:[]; }} if(msg.type==='device:enroll'||msg.type==='devices:purge'||msg.type==='device:update'){ await refreshLiveDevices(); if(['dispositivos','control','dashboard','equipos'].includes(state.tab)){ if(state.tab==='equipos'){ const next=await api('/api/bootstrap?_='+Date.now()); if(next?.ok!==false)state.data=next; if(state.data?.user) state.user=state.data.user; await refreshLiveDevices(); if(msg.type==='device:enroll'&&msg.payload?.enrollmentCode){ state.equiposFlash=msg.payload.enrollmentCode; setTimeout(()=>{state.equiposFlash=null; if(state.tab==='equipos'&&!isEquiposFormFocused())render()},8000) } queueEquiposRender() } else if(state.tab==='dispositivos'&&msg.type==='device:enroll') { const ae=document.activeElement; const typing=!!(ae&&['INPUT','SELECT','TEXTAREA'].includes(ae.tagName)); if(!typing)render(); } else { /* V160: demás eventos actualizan estado sin redibujar */ } } return } if(['usuarios','superpale','limites','ajustes','syncapk'].includes(state.tab)) return; if(['sync:refresh','ticket:update','client:join','client:leave','device:update','settings:update','results:update','force_logout','permissions:update'].includes(msg.type)) void vf159BackgroundSync()};
  })().catch(error=>{
    adminWsConnected=false;
    console.warn('[WS ADMIN TICKET]',error?.message||error);
    vf217SetSyncUi('slow','Reconectando · canal seguro');
    vf260ScheduleAdminWsReconnect();
  }).finally(()=>{adminWsTicketRequest=null});
}
window.go=go;
window.vf151OpenDevicesModule=vf151OpenDevicesModule;
window.logout=logout;
window.bindAdminMenu=bindAdminMenu;

const vfSadminOriginalBrandHtml=adminBrandHtml;
adminBrandHtml=function(){
  if(!VF_SADMIN_MODE)return vfSadminOriginalBrandHtml();
  return `<div class="brand vf185-brand"><img class="vf-sadmin-brand-icon" src="/sadmin/icon-192.png" alt="Sadmin"><div class="vf183-brand-title">Sadmin</div><span class="vf185-brand-sub">Panel web móvil</span><div class="vf185-brand-role">SUBADMINISTRADOR</div></div>`;
};

if(token) boot(); else render();
window.addEventListener('hashchange',()=>{if(!state.user)return; const t=loadSavedAdminTab(); if(t&&t!==state.tab) go(t)});

window.vf153OpenDashboardModule=vf153OpenDashboardModule;window.vf153SelectDashboardDay=vf153SelectDashboardDay;window.vf153SelectDashboardMonth=vf153SelectDashboardMonth;window.vf153ApplyDashboardRange=vf153ApplyDashboardRange;window.vf153RefreshDashboard=vf153RefreshDashboard;
window.vf152OpenMonitoringModule=vf152OpenMonitoringModule;window.vf152OpenTicketPreview=vf152OpenTicketPreview;window.vf152CloseTicketPreview=vf152CloseTicketPreview;


// ====================== V155 · 11 MÓDULOS CORREGIDOS ======================
let vf155TicketCurrentCode='';
async function vf155OpenAdminModule(tab){
  const target=resolveAdminTab(tab); setAdminTab(target); state._resetScrollOnNextRender=true;
  try{render();}catch(e){console.error('[V155 MODULE] render',e)}
  try{const next=await api('/api/bootstrap?_='+Date.now()); if(next?.ok===false)throw new Error(next.message||'No se pudo cargar'); state.data=next; if(next.user)state.user=next.user;if(next.role)state.role=next.role;if(Array.isArray(next.adminServices))state.adminServiceDefs=next.adminServices; if(target==='syncapk')setTimeout(vf155LoadRdStatus,30);}
  catch(e){console.error('[V155 MODULE]',target,e); alert('No se pudo actualizar '+target+': '+String(e?.message||e));}
}
function vf155BindIndependentMenuButtons(){
  if(window.__vf155IndependentMenuBound)return; window.__vf155IndependentMenuBound=true;
  const map={vf155BranchesMenuButton:'bancas',vf155LotteriesMenuButton:'loterias',vf155TicketsMenuButton:'tickets',vf155CustomersMenuButton:'clientes',vf155LimitsMenuButton:'limites'};
  document.addEventListener('click',ev=>{const btn=ev.target?.closest?.('#'+Object.keys(map).join(',#'));if(!btn)return;ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();void vf155OpenAdminModule(map[btn.id]);},true);
}
vf155BindIndependentMenuButtons();

async function vf155DeleteBranchComplete(id){
  const item=(state.data?.branches||[]).find(x=>Number(x.id)===Number(id)); const name=String(item?.name||('Banca '+id));
  if(!isSuperAdmin())return alert('Solo el administrador Master puede eliminar una banca completa.');
  const password=prompt('SEGURIDAD MASTER\n\nEscriba su contraseña actual de administrador para eliminar la banca completa:'); if(password===null)return;
  const confirmName=prompt('CONFIRMACIÓN FINAL\n\nEscriba exactamente el nombre de la banca:\n'+name); if(confirmName===null)return;
  if(confirmName.trim()!==String(name).trim())return alert('El nombre no coincide exactamente. No se eliminó nada.');
  if(!confirm('Esta acción elimina completamente el ESTADO y la LICENCIA de "'+name+'", libera dispositivos y reasigna usuarios.\n\nLos tickets históricos se conservarán.\n\n¿Continuar?'))return;
  const r=await api('/api/branches/'+id,{method:'DELETE',body:JSON.stringify({password,confirmName})});
  if(!r.ok)return alert(r.message||'No se pudo eliminar la banca');
  alert('✅ '+(r.message||'Banca eliminada')+'\nUsuarios reasignados: '+Number(r.data?.affectedUsers||0)+'\nDispositivos eliminados: '+Number(r.data?.removedDevices||0)); await refresh();
}
async function vf155ToggleLotteryActive(id,active){
  const action=active?'activar':'desactivar'; if(!confirm('¿Desea '+action+' esta lotería directamente?'))return;
  const r=await api('/api/lotteries/'+id,{method:'PATCH',body:JSON.stringify({active:!!active})}); if(!r.ok)return alert(r.message||'No se pudo actualizar'); await refresh();
}
function vf155FilterTicketRows(){const q=String(document.getElementById('vf155TicketSearch')?.value||'').trim().toLowerCase();document.querySelectorAll('#vf155TicketsTable .vf155-ticket-row').forEach(tr=>{tr.style.display=!q||String(tr.dataset.search||'').includes(q)?'':'none'});}
function vf155TicketModalHtml(t){
  const br=(state.data?.branches||[]).find(b=>Number(b.id)===Number(t.branchId)); const us=(state.data?.users||[]).find(u=>Number(u.id)===Number(t.userId));
  return `<div class="vf155-modal-overlay" onclick="if(event.target===this)vf155CloseTicketModal()"><div class="vf155-modal-window vf155-ticket-modal"><div class="vf155-modal-head"><div><span class="small">VISTA PREVIA PROFESIONAL</span><h2>🎟 ${vf152Esc(t.code)}</h2></div><button class="vf155-modal-x" onclick="vf155CloseTicketModal()">×</button></div><div class="vf155-ticket-meta"><div><small>Estado</small>${vf152MonitorStatusBadge(t.status)}</div><div><small>Banca</small><b>${vf152Esc(br?.name||t.branchId||'—')}</b></div><div><small>Usuario</small><b>${vf152Esc(us?.username||t.userId||'—')}</b></div><div><small>Fecha UTC−4</small><b>${vf152Esc(vf152Utc4DateTime(t.createdAt))}</b></div><div><small>Total</small><b>RD$ ${Number(t.total||0).toLocaleString('es-DO')}</b></div><div><small>Premio</small><b>RD$ ${Number(t.prize||0).toLocaleString('es-DO')}</b></div></div><div class="vf155-paper-wrap"><pre class="thermal vf155-thermal-paper">${vf152Esc(t.thermal||'')}</pre></div><div class="vf155-modal-actions"><button class="btn" onclick="vf155ReprintTicket('${vf152Esc(t.code)}')">🖨 Reimprimir</button><button class="btn danger" onclick="vf155CancelTicket('${vf152Esc(t.code)}')">🚫 Anular ticket</button>${vf183DeleteTicketButton(t.code,'btn danger')}<button class="btn ghost" onclick="vf155CloseTicketModal()">Cerrar</button></div></div></div>`;
}
async function vf155OpenTicketModal(code){
  code=String(code||'').trim(); if(!code)return alert('Escribe o selecciona un código de ticket'); const r=await api('/api/tickets/'+encodeURIComponent(code)); if(!r.ok)return alert(r.message||'Ticket no encontrado'); vf155TicketCurrentCode=r.data.code; let host=document.getElementById('vf155TicketModalHost');if(!host){host=document.createElement('div');host.id='vf155TicketModalHost';document.body.appendChild(host)} host.innerHTML=vf155TicketModalHtml(r.data); document.body.classList.add('vf155-modal-open');
}
function vf155CloseTicketModal(){const host=document.getElementById('vf155TicketModalHost');if(host)host.innerHTML='';document.body.classList.remove('vf155-modal-open');vf155TicketCurrentCode='';}
async function vf155ReprintTicket(code){const r=await api('/api/tickets/'+encodeURIComponent(code)+'/reprint',{method:'POST',body:'{}'});if(!r.ok)return alert(r.message||'No se pudo reimprimir');alert('✅ Reimpresión registrada para '+code);if(r.data?.thermal)vf155ShowThermalModal('Reimpresión · '+code,r.data.thermal,'La reimpresión no crea una venta nueva.');}
async function vf155CancelTicket(code){const reason=prompt('Motivo de anulación del ticket '+code+':','Anulado por administrador');if(reason===null)return;const r=await api('/api/tickets/'+encodeURIComponent(code)+'/cancel',{method:'PATCH',body:JSON.stringify({reason:reason||'Anulado por administrador'})});if(!r.ok)return alert(r.message||'No se pudo anular');alert('✅ Ticket '+code+' anulado');vf155CloseTicketModal();await refresh();}

async function vf155DeleteCustomer(id){const item=(state.data?.customers||[]).find(x=>Number(x.id)===Number(id));const name=String(item?.name||('Cliente '+id));if(!confirm('¿Eliminar el cliente "'+name+'"?\n\nLos tickets históricos se conservarán.'))return;const r=await api('/api/customers/'+id,{method:'DELETE'});if(!r.ok)return alert(r.message||'No se pudo eliminar');alert('✅ '+(r.message||'Cliente eliminado'));await refresh();}
async function vf155DeleteManualResult(id){const item=(state.data?.results||[]).find(x=>Number(x.id)===Number(id));const label=(item?.lottery||item?.lotteryId||'Resultado')+' '+(item?.date||'');if(!confirm('¿Eliminar el resultado manual?\n\n'+label+'\n\nLos tickets afectados se recalcularán.'))return;const r=await api('/api/results/'+id,{method:'DELETE'});if(!r.ok)return alert(r.message||'No se pudo eliminar');alert('✅ Resultado manual eliminado. Tickets recalculados: '+Number(r.recalc?.recalculated||r.recalc?.reset||0));await refresh();}

async function vf155ClearAuditOne(id){const password=prompt('Contraseña actual del administrador Master:');if(password===null)return;if(!confirm('¿Mover este registro al archivo recuperable?'))return;const r=await api('/api/audit/clear',{method:'POST',body:JSON.stringify({mode:'one',id,password})});if(!r.ok)return alert(r.message||'No se pudo archivar');alert('✅ Registro archivado y recuperable');await refresh();}
async function vf155ClearAuditAll(){const password=prompt('SEGURIDAD MASTER\n\nEscriba su contraseña actual para archivar TODA la auditoría activa:');if(password===null)return;if(!confirm('¿Mover toda la auditoría activa al archivo recuperable?'))return;const r=await api('/api/audit/clear',{method:'POST',body:JSON.stringify({mode:'all',password})});if(!r.ok)return alert(r.message||'No se pudo archivar');alert('✅ Auditoría archivada. Registros movidos: '+Number(r.archived||0));await refresh();}
async function vf170LoadAuditArchive(){const box=document.getElementById('vf170AuditArchiveBox');if(!box)return;box.innerHTML='<div class="card"><span class="small">Cargando archivo recuperable…</span></div>';const r=await api('/api/audit/archive?_='+Date.now());if(!r.ok){box.innerHTML='<div class="card" style="border-color:#ef4444">'+vf152Esc(r.message||'No se pudo abrir el archivo')+'</div>';return;}const rows=(r.data||[]).slice(0,200);box.innerHTML=`<div class="card" style="border-color:#38bdf8"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div><b>📦 Archivo recuperable</b><p class="small">Mostrando ${rows.length} de ${Number(r.total||rows.length)} registro(s).</p></div><button class="btn ghost" onclick="document.getElementById('vf170AuditArchiveBox').innerHTML=''">Cerrar</button></div><div class="vf155-table-scroll"><table class="table"><tr><th>Archivado</th><th>Original</th><th>Usuario</th><th>Acción</th><th>Detalle</th><th>Recuperar</th></tr>${rows.map(x=>`<tr><td>${fmtDt(x.archivedAt)}</td><td>${fmtDt(x.record?.createdAt)}</td><td>${vf152Esc(x.record?.username||x.record?.user||'')}</td><td>${vf152Esc(x.record?.action||'')}</td><td>${vf152Esc(x.record?.detail||'')}</td><td><button class="btn smallbtn" onclick="vf170RestoreAudit('${vf152Esc(x.archiveId)}')">↩️</button></td></tr>`).join('')||'<tr><td colspan="6">Archivo vacío.</td></tr>'}</table></div></div>`;}
async function vf170RestoreAudit(archiveId){const password=prompt('Contraseña Master para recuperar el registro:');if(password===null)return;const r=await api('/api/audit/archive/restore',{method:'POST',body:JSON.stringify({mode:'one',archiveId,password})});if(!r.ok)return alert(r.message||'No se pudo recuperar');alert('✅ Registro recuperado');await refresh();setTimeout(()=>void vf170LoadAuditArchive(),0);}
async function vf170OpenRecoveryCenter(){const list=await api('/api/backups?_='+Date.now());if(!list.ok)return alert(list.message||'No se pudieron cargar backups');const status=await api('/api/recovery/status?_='+Date.now());const rows=list.data||[];let host=document.getElementById('vf170RecoveryModalHost');if(!host){host=document.createElement('div');host.id='vf170RecoveryModalHost';document.body.appendChild(host)}const st=status.data||{};host.innerHTML=`<div class="vf155-modal-overlay" onclick="if(event.target===this)vf170CloseRecoveryCenter()"><div class="vf155-modal-window" style="max-width:1050px"><div class="vf155-modal-head"><div><span class="small">V170 · RECUPERACIÓN OPERATIVA</span><h2>🧰 Centro de recuperación</h2></div><button class="vf155-modal-x" onclick="vf170CloseRecoveryCenter()">×</button></div><div class="grid"><div class="card"><small>Backups</small><div class="kpi">${Number(st.backups||rows.length)}</div></div><div class="card"><small>Auditoría archivada</small><div class="kpi">${Number(st.auditArchive||0)}</div></div><div class="card"><small>Tickets eliminados archivados</small><div class="kpi">${Number(st.deletedTicketsArchive||0)}</div></div></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn" onclick="createManualBackup();vf170CloseRecoveryCenter()">💾 Crear backup</button></div><div class="vf155-table-scroll"><table class="table"><tr><th>Backup</th><th>Fecha</th><th>Tamaño</th><th>Integridad</th><th>JSON</th><th>Acciones</th></tr>${rows.map(x=>`<tr><td>${vf152Esc(x.name)}</td><td>${fmtDt(x.createdAt)}</td><td>${Math.round(Number(x.size||0)/1024)} KB</td><td>${x.integrityStatus==='OK'?'✅ OK':x.integrityStatus==='MISMATCH'?'❌ MISMATCH':'⚠️ Legacy'}</td><td>${x.validJson?'✅':'❌'}</td><td><button class="btn smallbtn ghost" onclick="vf170PreviewBackup('${encodeURIComponent(x.name)}')">👁</button> <button class="btn smallbtn danger" onclick="vf170RestoreBackup('${encodeURIComponent(x.name)}')" ${x.validJson?'':'disabled'}>↩️ Restaurar</button></td></tr>`).join('')||'<tr><td colspan="6">Sin backups.</td></tr>'}</table></div><div class="vf155-modal-actions"><button class="btn ghost" onclick="vf170CloseRecoveryCenter()">Cerrar</button></div></div></div>`;document.body.classList.add('vf155-modal-open');}
function vf170CloseRecoveryCenter(){const h=document.getElementById('vf170RecoveryModalHost');if(h)h.innerHTML='';document.body.classList.remove('vf155-modal-open');}
async function vf170PreviewBackup(encoded){const name=decodeURIComponent(encoded);const r=await api('/api/backups/'+encodeURIComponent(name)+'/preview');if(!r.ok)return alert(r.message||'No se pudo previsualizar');const x=r.data||{},s=x.summary||{};alert('Backup: '+name+'\nIntegridad: '+(x.integrityStatus||'—')+'\nSHA256: '+(x.sha256||'—')+'\nTickets: '+Number(s.tickets||0)+'\nUsuarios: '+Number(s.users||0)+'\nPagos: '+Number(s.payments||0)+'\nResultados: '+Number(s.results||0));}
async function vf170RestoreBackup(encoded){const name=decodeURIComponent(encoded);const password=prompt('RESTAURACIÓN SEGURA\n\nEscriba la contraseña Master:');if(password===null)return;if(!confirm('¿Restaurar '+name+'?\n\nSe creará un backup previo y se cerrarán todas las sesiones.'))return;const r=await api('/api/backups/'+encodeURIComponent(name)+'/restore',{method:'POST',body:JSON.stringify({password})});if(!r.ok)return alert(r.message||'No se pudo restaurar');alert('✅ Base restaurada. Backup previo: '+(r.data?.preRestoreBackup||'—')+'\nDebe iniciar sesión nuevamente.');sessionStorage.removeItem(ADMIN_TOKEN_KEY);localStorage.removeItem(ADMIN_TOKEN_KEY);location.reload();}

function vf155ShowThermalModal(title,thermal,note=''){
  let host=document.getElementById('vf155ThermalModalHost');if(!host){host=document.createElement('div');host.id='vf155ThermalModalHost';document.body.appendChild(host)}
  host.innerHTML=`<div class="vf155-modal-overlay" onclick="if(event.target===this)vf155CloseThermalModal()"><div class="vf155-modal-window vf155-thermal-modal"><div class="vf155-modal-head"><div><span class="small">VISTA TÉRMICA</span><h2>${vf152Esc(title||'Impresión')}</h2></div><button class="vf155-modal-x" onclick="vf155CloseThermalModal()">×</button></div>${note?`<p class="small">${vf152Esc(note)}</p>`:''}<div class="vf155-paper-wrap"><pre class="thermal vf155-thermal-paper">${vf152Esc(thermal||'')}</pre></div><div class="vf155-modal-actions"><button class="btn ghost" onclick="vf155CloseThermalModal()">Cerrar</button></div></div></div>`;document.body.classList.add('vf155-modal-open');
}
function vf155CloseThermalModal(){const host=document.getElementById('vf155ThermalModalHost');if(host)host.innerHTML='';document.body.classList.remove('vf155-modal-open');}

async function vf155LoadRdStatus(){const box=document.getElementById('vf155RdStatusBox');if(!box)return;box.innerHTML='<span class="small">Consultando backend…</span>';const r=await api('/api/results/auto-rd-status?_='+Date.now());if(!r.ok){box.innerHTML='<span class="vf155-state off">❌ '+vf152Esc(r.message||'Sin estado')+'</span>';return;}const d=r.data||{};box.innerHTML=`<div class="vf155-rd-grid"><div><small>Modo</small><b>${d.mode==='FUENTES_BACKEND'?'🌐 Fuentes backend':'⚠ Sin fuentes activas'}</b></div><div><small>Fuentes activas</small><b>${Number(d.activeSourceCount||0)}</b></div><div><small>Intervalo</small><b>${Number(d.intervalMinutes||5)} min</b></div><div><small>Última sync</small><b>${vf152Esc(d.lastResultSyncAt||'Nunca')}</b></div></div>${(d.activeSources||[]).map(x=>`<div class="small vf155-rd-source">${x.lastStatus==='OK'?'✅':'⚠️'} <b>${vf152Esc(x.name)}</b> · prioridad ${x.priority} · ${vf152Esc(x.lastStatus||'—')}${x.lastError?' · '+vf152Esc(x.lastError):''}</div>`).join('')||'<p class="small">Sin fuente activa: configure y acepte una vista previa antes de sincronizar.</p>'}`;}
async function vf155SaveAutoRd(){const enabled=!!document.getElementById('vf155AutoRdEnabled')?.checked;const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({resultAutoSyncEnabled:enabled})});if(!r.ok)return alert(r.message||'No se pudo guardar');alert('✅ Resultados automáticos RD '+(enabled?'activados':'desactivados'));await refresh();}

async function vf155SaveLimitsPro(){const btn=document.getElementById('vf155SaveLimitsButton');if(btn){btn.disabled=true;btn.textContent='Guardando…'}try{const limits={maxTicketAmount:Number(document.getElementById('lim_ticket')?.value||document.getElementById('maxTicketAmount')?.value||5000),maxPlayAmount:Number(document.getElementById('lim_play')?.value||document.getElementById('maxPlayAmount')?.value||1000),maxDirecto:Number(document.getElementById('lim_directo')?.value||document.getElementById('maxDirecto')?.value||1000),maxPale:Number(document.getElementById('lim_pale')?.value||document.getElementById('maxPale')?.value||500),maxSuperpale:Number(document.getElementById('lim_superpale')?.value||document.getElementById('maxSuperpale')?.value||500),maxTripleta:Number(document.getElementById('lim_tripleta')?.value||document.getElementById('maxTripleta')?.value||200),maxPega4:Number(document.getElementById('lim_pega4')?.value||document.getElementById('maxPega4')?.value||100),blockClosedLotteries:true};for(const [k,v] of Object.entries(limits)){if(k!=='blockClosedLotteries'&&(!Number.isFinite(v)||v<0))return alert('Revise el límite '+k);}const body={limits};const cancelEl=document.getElementById('lim_cancel');if(cancelEl)body.cancelLimitMinutes=Number(cancelEl.value||30);const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify(body)});if(!r.ok)return alert(r.message||'No se pudieron guardar los límites');alert('✅ Límites PRO guardados y sincronizados con POS/APK');await refresh();}finally{if(btn){btn.disabled=false;btn.textContent='💾 Guardar límites PRO'}}}


// ====================== V156 · PREMIOS, TICKETS Y DASHBOARD PRO ======================
function vf156Money(v){return 'RD$ '+Number(v||0).toLocaleString('es-DO')}
function vf156EnsureBodyHost(id){let h=document.getElementById(id);if(!h){h=document.createElement('div');h.id=id;document.body.appendChild(h)}return h}
function vf156SetModalOpen(open){state.vf156ModalOpen=!!open;document.body.classList.toggle('vf156-modal-open',!!open)}
function vf156CloseModal(id){const h=document.getElementById(id);if(h)h.innerHTML='';vf156SetModalOpen(false)}

async function vf156LoadModule(tab){
  const target=resolveAdminTab(tab);setAdminTab(target);state._resetScrollOnNextRender=true;
  try{render()}catch(e){console.error('[V156 MODULE render]',target,e)}
  try{
    const jobs=[api('/api/bootstrap?_='+Date.now())];if(target==='dashboard')jobs.push(api('/api/health?_='+Date.now()));
    const out=await Promise.all(jobs),next=out[0];if(next?.ok===false)throw new Error(next.message||'No se pudo cargar '+target);
    state.data=next;if(next.user)state.user=next.user;if(next.role)state.role=next.role;if(Array.isArray(next.adminServices))state.adminServiceDefs=next.adminServices;
    if(target==='dashboard'&&out[1]?.ok&&out[1].serverTime)state.vf153ServerTime=out[1].serverTime;
    // V159: no segundo render después de abrir el módulo.
  }catch(e){console.error('[V156 MODULE]',target,e);alert('No se pudo abrir '+target+': '+String(e?.message||e))}
}
async function vf156OpenTicketsModule(){return vf156LoadModule('tickets')}
async function vf156OpenPrizesModule(){return vf156LoadModule('premios')}
async function vf156OpenDashboardModule(){return vf156LoadModule('dashboard')}
function vf156BindMenuButtons(){
  if(window.__vf156MenuBound)return;window.__vf156MenuBound=true;
  const map={vf156TicketsMenuButton:'tickets',vf156PrizesMenuButton:'premios',vf156DashboardMenuButton:'dashboard'};
  document.addEventListener('click',ev=>{const b=ev.target?.closest?.('#vf156TicketsMenuButton,#vf156PrizesMenuButton,#vf156DashboardMenuButton');if(!b)return;ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();void vf156LoadModule(map[b.id]);},true);
}
vf156BindMenuButtons();

function vf156TicketPreviewHtml(t,mode='tickets'){
  const br=(state.data?.branches||[]).find(b=>Number(b.id)===Number(t.branchId));const us=(state.data?.users||[]).find(u=>Number(u.id)===Number(t.userId));const status=vf152MonitorStatusMeta(t.status);const plays=Array.isArray(t.plays)?t.plays:[];const pending=Math.max(0,Number(t.prize||0)-Number(t.paidAmount||0));
  const title=mode==='prizes'?'Vista profesional de premio':'Vista profesional de ticket';
  const payButton=mode==='prizes'&&String(t.status||'').toUpperCase()==='GANADOR'?`<button class="btn vf156-action-pay" onclick="vf156PayFromPrizePreview('${vf152Esc(t.code)}')">💵 Pagar premio</button>`:'';
  return `<div class="vf156-overlay" onclick="if(event.target===this)vf156CloseModal('${mode==='prizes'?'vf156PrizePreviewHost':'vf156TicketPreviewHost'}')"><div class="vf156-preview-window" role="dialog" aria-modal="true">
    <header class="vf156-preview-head"><div><span class="vf156-eyebrow">${mode==='prizes'?'CENTRO DE PREMIOS':'CENTRO DE TICKETS'}</span><h2>${title}</h2><p>${vf152Esc(t.code||'')}</p></div><button class="vf156-close" onclick="vf156CloseModal('${mode==='prizes'?'vf156PrizePreviewHost':'vf156TicketPreviewHost'}')">✕</button></header>
    <div class="vf156-preview-status" style="--vf156-status:${status.border};--vf156-status-bg:${status.bg}"><span>${status.icon}</span><div><small>Estado actual</small><b>${vf152Esc(status.label)}</b></div></div>
    <div class="vf156-preview-layout"><section class="vf156-preview-info"><div><small>Banca</small><b>${vf152Esc(vf224StableBranchName(br,t.branchId))}</b></div><div><small>Usuario</small><b>${vf152Esc(us?.name||us?.username||('Usuario '+(t.userId??'—')))}</b></div><div><small>Fecha UTC−4</small><b>${vf152Esc(vf152Utc4DateTime(t.createdAt))}</b></div><div><small>Jugadas</small><b>${plays.length}</b></div><div><small>Total vendido</small><b>${vf156Money(t.total)}</b></div><div><small>Premio</small><b>${vf156Money(t.prize)}</b></div><div><small>Pagado</small><b>${vf156Money(t.paidAmount)}</b></div><div><small>Pendiente premio</small><b>${vf156Money(pending)}</b></div></section>
    <section class="vf156-paper-panel"><div class="vf156-paper-title"><span>VISTA TÉRMICA</span><b>${vf152Esc(t.code||'')}</b></div><pre class="vf156-ticket-paper">${vf152Esc(t.thermal||'Sin contenido térmico')}</pre></section></div>
    <footer class="vf156-preview-actions">${payButton}<button class="btn" onclick="vf156ReprintTicket('${vf152Esc(t.code)}','${mode}')">🖨 Reimprimir</button><button class="btn danger" onclick="vf156CancelTicket('${vf152Esc(t.code)}','${mode}')">🚫 Anular</button>${vf183DeleteTicketButton(t.code,'btn danger')}<button class="btn ghost" onclick="vf156CloseModal('${mode==='prizes'?'vf156PrizePreviewHost':'vf156TicketPreviewHost'}')">Cerrar</button></footer>
  </div></div>`;
}
async function vf156OpenTicketPreview(code){
  code=String(code||'').trim();if(!code)return alert('Indique un código de ticket');
  const r=await api('/api/tickets/'+encodeURIComponent(code));if(!r.ok)return alert(r.message||'No se pudo cargar el ticket');
  const h=vf156EnsureBodyHost('vf156TicketPreviewHost');h.innerHTML=vf156TicketPreviewHtml(r.data,'tickets');vf156SetModalOpen(true);
}
async function vf156OpenPrizeTicketPreview(code){
  code=String(code||'').trim();if(!code)return alert('Indique un código de ticket');
  const r=await api('/api/prizes/tickets/'+encodeURIComponent(code)+'/preview');if(!r.ok)return alert(r.message||'No se pudo cargar la vista del premio');
  const h=vf156EnsureBodyHost('vf156PrizePreviewHost');h.innerHTML=vf156TicketPreviewHtml(r.data,'prizes');vf156SetModalOpen(true);
}
async function vf156ReprintTicket(code,mode){const r=await api('/api/tickets/'+encodeURIComponent(code)+'/reprint',{method:'POST',body:'{}'});if(!r.ok)return alert(r.message||'No se pudo reimprimir');alert('✅ Reimpresión registrada para '+code);}
async function vf156CancelTicket(code,mode){const reason=prompt('Motivo de anulación del ticket '+code+':','Anulado por administrador');if(reason===null)return;const r=await api('/api/tickets/'+encodeURIComponent(code)+'/cancel',{method:'PATCH',body:JSON.stringify({reason:reason||'Anulado por administrador'})});if(!r.ok)return alert(r.message||'No se pudo anular');vf156CloseModal(mode==='prizes'?'vf156PrizePreviewHost':'vf156TicketPreviewHost');alert('✅ Ticket anulado');await refresh();}
async function vf156PayFromPrizePreview(code){if(!confirm('¿Pagar el premio pendiente del ticket '+code+'?'))return;const r=await api('/api/tickets/'+encodeURIComponent(code)+'/pay',{method:'PATCH',body:'{}'});if(!r.ok)return alert(r.message||'No se pudo pagar');vf156CloseModal('vf156PrizePreviewHost');alert('✅ Premio pagado');await refresh();}

function vf156FilterTicketRows(){const q=String(document.getElementById('vf156TicketSearch')?.value||'').trim().toLowerCase();document.querySelectorAll('#vf156TicketsTable .vf156-ticket-row').forEach(tr=>{tr.hidden=!!q&&!String(tr.dataset.search||'').includes(q)})}
function vf156TicketsProHtml(d){
  const rows=(Array.isArray(d.tickets)?d.tickets:[]).filter(t=>!t.duplicatedFrom);
  return `<section class="vf156-module-shell"><div class="vf156-module-hero"><div><span class="vf156-eyebrow">CONTROL OPERATIVO</span><h1>🎟 Centro de Tickets</h1><p>Vista, reimpresión y anulación desde un módulo independiente.</p></div><button class="btn" onclick="vf156OpenTicketsModule()">🔄 Actualizar</button></div>
  <div class="card vf156-ticket-toolbar"><input id="vf156TicketSearch" class="inp" placeholder="Código, banca, usuario o estado" oninput="vf156FilterTicketRows()"><button class="btn" onclick="vf156OpenTicketPreview((document.getElementById('vf156TicketSearch')?.value||'').trim())">👁 Buscar y abrir</button><span class="small">${rows.length} ticket(s)</span></div>
  <div class="card vf156-table-card"><div class="vf155-table-scroll"><table class="table" id="vf156TicketsTable"><tr><th>Código</th><th>Venta</th><th>Estado</th><th>Banca</th><th>Usuario</th><th>Fecha UTC−4</th><th>Acciones</th></tr>${rows.map(t=>{const br=(d.branches||[]).find(b=>Number(b.id)===Number(t.branchId));const us=(d.users||[]).find(u=>Number(u.id)===Number(t.userId));const search=[t.code,t.status,br?.name,us?.name,us?.username].join(' ').toLowerCase();return `<tr class="vf156-ticket-row" data-search="${vf152Esc(search)}"><td><b>${vf152Esc(t.code)}</b></td><td>${vf156Money(t.total)}</td><td>${vf152MonitorStatusBadge(t.status)}</td><td>${vf152Esc(br?.name||t.branchId||'—')}</td><td>${vf152Esc(us?.name||us?.username||t.userId||'—')}</td><td>${vf152Esc(vf152Utc4DateTime(t.createdAt))}</td><td><div class="vf155-actions"><button class="btn smallbtn" onclick="vf156OpenTicketPreview('${vf152Esc(t.code)}')">👁 Vista previa</button><button class="btn smallbtn ghost" onclick="vf156ReprintTicket('${vf152Esc(t.code)}','tickets')">🖨 Reimprimir</button><button class="btn smallbtn danger" onclick="vf156CancelTicket('${vf152Esc(t.code)}','tickets')">🚫 Anular</button>${vf183DeleteTicketButton(t.code,'btn smallbtn danger')}</div></td></tr>`}).join('')||'<tr><td colspan="7">Sin tickets.</td></tr>'}</table></div></div></section>`;
}
function vf156PrizesHtml(d){
  const tickets=Array.isArray(d.tickets)?d.tickets:[];const winners=tickets.filter(t=>String(t.status).toUpperCase()==='GANADOR');const paid=tickets.filter(t=>String(t.status).toUpperCase()==='PAGADO');const pending=winners.reduce((a,t)=>a+Math.max(0,Number(t.prize||0)-Number(t.paidAmount||0)),0);
  const row=(t,canPay)=>`<tr><td><b>${vf152Esc(t.code)}</b></td><td>${vf156Money(t.total)}</td><td>${vf156Money(t.prize)}</td><td>${vf156Money(t.paidAmount)}</td><td>${vf156Money(Math.max(0,Number(t.prize||0)-Number(t.paidAmount||0)))}</td><td>${vf152MonitorStatusBadge(t.status)}</td><td><div class="vf155-actions"><button class="btn smallbtn vf156-prize-view" onclick="vf156OpenPrizeTicketPreview('${vf152Esc(t.code)}')">👁 Vista profesional</button>${canPay?`<button class="btn smallbtn" onclick="payTicket('${vf152Esc(t.code)}')">💵 Pagar</button>`:''}</div></td></tr>`;
  return `<section class="vf156-module-shell"><div class="vf156-module-hero vf156-prize-hero"><div><span class="vf156-eyebrow">GESTIÓN DE PREMIOS</span><h1>🏆 Premios Pro</h1><p>Vista profesional independiente, sin depender de Monitoreo.</p></div><button class="btn" onclick="vf156OpenPrizesModule()">🔄 Actualizar</button></div>
  <div class="vf156-kpi-row"><div><small>Ganadores pendientes</small><b>${winners.length}</b></div><div><small>Monto pendiente</small><b>${vf156Money(pending)}</b></div><div><small>Pagados</small><b>${paid.length}</b></div><div><small>Total premios</small><b>${vf156Money(tickets.reduce((a,t)=>a+tPrize(t),0))}</b></div></div>
  <div class="card"><div class="vf155-status-legend">${['PENDIENTE','VENDIDO','GANADOR','PAGADO','ANULADO','PERDEDOR','FRAUDE'].map(x=>vf152MonitorStatusBadge(x)).join(' ')}</div></div>
  <div class="card"><div class="vf156-prize-actions"><input id="payCode" class="inp" placeholder="Código del ticket"><button class="btn" onclick="vf156OpenPrizeTicketPreview((document.getElementById('payCode')?.value||'').trim())">👁 Ver ticket</button><button class="btn" onclick="payByCode()">💵 Buscar y pagar</button><button class="btn ghost" onclick="recalculateAll()">♻ Recalcular</button></div></div>
  <details class="vf156-section" open><summary>🟠 Ganadores pendientes <span>${winners.length}</span></summary><div class="vf155-table-scroll"><table class="table"><tr><th>Ticket</th><th>Venta</th><th>Premio</th><th>Pagado</th><th>Pendiente</th><th>Estado</th><th>Acción</th></tr>${winners.map(t=>row(t,true)).join('')||'<tr><td colspan="7">No hay premios pendientes.</td></tr>'}</table></div></details>
  <details class="vf156-section"><summary>🟢 Tickets pagados <span>${paid.length}</span></summary><div class="vf155-table-scroll"><table class="table"><tr><th>Ticket</th><th>Venta</th><th>Premio</th><th>Pagado</th><th>Pendiente</th><th>Estado</th><th>Acción</th></tr>${paid.map(t=>row(t,false)).join('')||'<tr><td colspan="7">Sin pagos registrados.</td></tr>'}</table></div></details></section>`;
}

function vf156SetQuickPeriod(mode){if(mode==='15d'){const f=vf153DashboardFilter(),today=vf153ServerToday();f.mode='range';f.from=vf154ShiftDateKey(today,-14);f.to=today;f.autoServerDay=false;render();return}vf154SetQuickPeriod(mode)}
function vf156MiniCalendarHtml(d){
  const f=vf153DashboardFilter(),month=f.calendarMonth,[y,m]=month.split('-').map(Number),first=new Date(Date.UTC(y,m-1,1)),days=new Date(Date.UTC(y,m,0)).getUTCDate(),blanks=(first.getUTCDay()+6)%7,stats=vf153DashboardDayStats(d.tickets||[]),cells=[];
  for(let i=0;i<blanks;i++)cells.push('<span class="vf156-mini-empty"></span>');
  for(let n=1;n<=days;n++){const day=`${month}-${String(n).padStart(2,'0')}`,x=stats.get(day)||{tickets:0,sold:0},selected=f.mode!=='all'&&(!f.from||day>=f.from)&&(!f.to||day<=f.to),today=day===vf153ServerToday();cells.push(`<button class="vf156-mini-day ${selected?'selected':''} ${today?'today':''}" onclick="vf153SelectDashboardDay('${day}')" title="${x.tickets} ticket(s) · ${vf156Money(x.sold)}"><b>${n}</b>${x.tickets?'<i></i>':''}<small>${x.sold?Math.round(x.sold/1000)+'k':''}</small></button>`)}
  return `<div class="card vf156-mini-calendar"><div class="vf156-mini-cal-head"><button class="btn ghost" onclick="vf153ShiftCalendarMonth(-1)">‹</button><input class="inp" type="month" value="${month}" onchange="vf153CalendarMonthChanged(this.value)"><button class="btn ghost" onclick="vf153ShiftCalendarMonth(1)">›</button></div><div class="vf156-mini-week">${['L','M','X','J','V','S','D'].map(x=>`<b>${x}</b>`).join('')}</div><div class="vf156-mini-grid">${cells.join('')}</div><button class="btn ghost vf156-month-all" onclick="vf153SelectDashboardMonth('${month}')">Ver mes completo</button></div>`;
}
function vf156DailyChart(rows){const map=new Map();for(const t of rows){const k=vf153TicketDay(t);if(!k)continue;map.set(k,(map.get(k)||0)+tSold(t))}const data=[...map.entries()].sort((a,b)=>a[0].localeCompare(b[0])).slice(-14),max=Math.max(1,...data.map(x=>x[1]));if(!data.length)return '<div class="vf156-chart-empty">Sin ventas en el período</div>';return `<div class="vf156-bars">${data.map(([day,val])=>`<div class="vf156-bar-item" title="${day} · ${vf156Money(val)}"><div class="vf156-bar-value">${val?Math.round(val/1000)+'k':'0'}</div><div class="vf156-bar-track"><i style="height:${Math.max(4,Math.round(val/max*100))}%"></i></div><small>${day.slice(5)}</small></div>`).join('')}</div>`}
function vf156LotteryChart(rows,d){const data=vf153LotteryAggregate(rows,d).slice(0,6),max=Math.max(1,...data.map(x=>x.sold));if(!data.length)return '<div class="vf156-chart-empty">Sin ventas por lotería</div>';return `<div class="vf156-hbars">${data.map(x=>`<div><span><b>${vf152Esc(x.label)}</b><small>${vf156Money(x.sold)}</small></span><i><em style="width:${Math.max(3,Math.round(x.sold/max*100))}%"></em></i></div>`).join('')}</div>`}
function vf156StatusDonut(rows){const defs=['PENDIENTE','VENDIDO','GANADOR','PAGADO','ANULADO','PERDEDOR','FRAUDE'].map(st=>{const m=vf152MonitorStatusMeta(st);return {...m,count:rows.filter(t=>vf152MonitorStatusMeta(t.status).key===m.key).length}}),total=Math.max(1,rows.length);let acc=0,parts=[];for(const x of defs){const start=acc;acc+=x.count/total*100;parts.push(`${x.color} ${start.toFixed(2)}% ${acc.toFixed(2)}%`)}const bg=rows.length?`conic-gradient(${parts.join(',')})`:'#1e293b';return `<div class="vf156-donut-wrap"><div class="vf156-donut" style="background:${bg}"><div><b>${rows.length}</b><small>tickets</small></div></div><div class="vf156-donut-legend">${defs.filter(x=>x.count).map(x=>`<span><i style="background:${x.color}"></i>${vf152Esc(x.label)} <b>${x.count}</b></span>`).join('')||'<span>Sin tickets</span>'}</div></div>`}
function vf156DashboardHtml(d){
  const f=vf153DashboardFilter(),rows=vf153DashboardTickets(d),results=vf153DashboardResults(d),sold=rows.reduce((a,t)=>a+tSold(t),0),prizes=rows.reduce((a,t)=>a+tPrize(t),0),paid=rows.reduce((a,t)=>a+tPaid(t),0),net=sold-paid,branches=Array.isArray(d.branches)?d.branches:[],users=Array.isArray(d.users)?d.users:[],lots=Array.isArray(d.lotteries)?d.lotteries:[];
  const branchOpts=branches.map(x=>`<option value="${x.id}" ${String(f.branchId)===String(x.id)?'selected':''}>${vf152Esc(x.name||x.id)}</option>`).join(''),userOpts=users.map(x=>`<option value="${x.id}" ${String(f.userId)===String(x.id)?'selected':''}>${vf152Esc(x.name||x.username||x.id)}</option>`).join(''),lotOpts=lots.map(x=>`<option value="${x.id}" ${String(f.lotteryId)===String(x.id)?'selected':''}>${vf152Esc(x.name||x.id)}</option>`).join('');
  const branchRows=vf153Aggregate(rows,t=>t.branchId,t=>branches.find(x=>Number(x.id)===Number(t.branchId))?.name||('Banca '+t.branchId)),userRows=vf153Aggregate(rows,t=>t.userId,t=>users.find(x=>Number(x.id)===Number(t.userId))?.name||users.find(x=>Number(x.id)===Number(t.userId))?.username||('Usuario '+t.userId));
  return `<section class="vf156-dashboard"><div class="vf156-dash-hero"><div><span class="vf156-eyebrow">ANÁLISIS EN TIEMPO REAL</span><h1>📊 Dashboard Analítico</h1><p>${vf152Esc(vf153DashboardPeriodLabel())} · Hora oficial UTC−4</p></div><button class="btn" onclick="vf156OpenDashboardModule()">🔄 Actualizar</button></div>
  <div class="vf156-quick-access"><button onclick="vf156SetQuickPeriod('today')">Hoy</button><button onclick="vf156SetQuickPeriod('yesterday')">Ayer</button><button onclick="vf156SetQuickPeriod('7d')">7 días</button><button onclick="vf156SetQuickPeriod('15d')">15 días</button><button onclick="vf156SetQuickPeriod('30d')">30 días</button><button onclick="vf156SetQuickPeriod('month')">Este mes</button><button onclick="vf156SetQuickPeriod('lastmonth')">Mes anterior</button><button onclick="vf153ShowAllDashboard()">Todo</button></div>
  <details class="vf156-filter-drawer"><summary>⚙ Filtros avanzados <span>fecha · banca · usuario · lotería</span></summary><div class="vf156-filter-grid"><label>Desde<input id="vf153DashFrom" class="inp" type="date" value="${vf152Esc(f.from||'')}"></label><label>Hasta<input id="vf153DashTo" class="inp" type="date" value="${vf152Esc(f.to||'')}"></label><label>Banca<select class="inp" onchange="vf154SetDashboardFilter('branchId',this.value)"><option value="">Todas</option>${branchOpts}</select></label><label>Usuario<select class="inp" onchange="vf154SetDashboardFilter('userId',this.value)"><option value="">Todos</option>${userOpts}</select></label><label>Lotería<select class="inp" onchange="vf154SetDashboardFilter('lotteryId',this.value)"><option value="">Todas</option>${lotOpts}</select></label><label>Buscar<input id="vf154DashQuery" class="inp" value="${vf152Esc(f.query||'')}" placeholder="Código, banca, usuario"></label><div class="vf156-filter-buttons"><button class="btn" onclick="vf153ApplyDashboardRange()">Aplicar fechas</button><button class="btn ghost" onclick="vf154ApplySearch()">Buscar</button><button class="btn ghost" onclick="vf154ClearDashboardFilters()">Limpiar</button></div></div></details>
  <div class="vf156-kpis"><div><small>Tickets</small><b>${rows.length}</b></div><div><small>Vendido</small><b>${vf156Money(sold)}</b></div><div><small>Premios</small><b>${vf156Money(prizes)}</b></div><div><small>Pagado</small><b>${vf156Money(paid)}</b></div><div class="net"><small>Neto</small><b>${vf156Money(net)}</b></div><div><small>Resultados</small><b>${results.length}</b></div></div>
  <div class="vf156-analytics-grid"><div class="vf156-charts-column"><div class="card vf156-chart-card"><header><div><small>VENTAS DIARIAS</small><h3>Movimiento del período</h3></div></header>${vf156DailyChart(rows)}</div><div class="vf156-chart-row"><div class="card vf156-chart-card"><header><div><small>DISTRIBUCIÓN</small><h3>Estados de tickets</h3></div></header>${vf156StatusDonut(rows)}</div><div class="card vf156-chart-card"><header><div><small>TOP LOTERÍAS</small><h3>Mayor venta</h3></div></header>${vf156LotteryChart(rows,d)}</div></div></div><aside>${vf156MiniCalendarHtml(d)}</aside></div>
  <div class="vf156-summary-grid"><details class="vf156-section"><summary>🏪 Ventas por banca <span>${branchRows.length}</span></summary>${vf153SummaryTable('',branchRows,'normal')}</details><details class="vf156-section"><summary>👤 Ventas por usuario <span>${userRows.length}</span></summary>${vf153SummaryTable('',userRows,'normal')}</details><details class="vf156-section"><summary>🎰 Ventas por lotería <span>${vf153LotteryAggregate(rows,d).length}</span></summary>${vf153SummaryTable('',vf153LotteryAggregate(rows,d),'lottery')}</details></div></section>`;
}

window.vf156OpenTicketsModule=vf156OpenTicketsModule;window.vf156OpenPrizesModule=vf156OpenPrizesModule;window.vf156OpenDashboardModule=vf156OpenDashboardModule;window.vf156OpenTicketPreview=vf156OpenTicketPreview;window.vf156OpenPrizeTicketPreview=vf156OpenPrizeTicketPreview;
// ==================== FIN V156 ====================

// ==================== FIN V155 ====================

window.loadSubAdminOverview=loadSubAdminOverview;window.closeSubAdminOverview=closeSubAdminOverview;window.applyFullSubAdminPanel=applyFullSubAdminPanel;


// ==================== LIZLOTTERY V5 · V183 ====================
function vf183PosDesignTemplate(d){return `<h1>Diseños independientes del APK</h1><p class="small">Esta sección controla solamente el APK/POS. Los colores del panel del Administrador se eligen en la sección anterior.</p><div class="card design-apk-card" style="border-color:#38bdf8"><h2>📐 Interfaz del Sunmi (teclado y pantalla)</h2><p class="small">Elige cómo se ve la pantalla de venta en la APK. Cambia al instante en todos los equipos conectados.</p><p>Modo activo: <b>${({clasico:'Clásico (original)',compacto:'Compacto Sunmi',personalizado:'Personalizado'})[String(d.settings.apkLayoutMode||'clasico').toLowerCase()]||'Clásico'}</b></p>${apkLayoutModesGridHtml(d.settings)}</div><div class="card design-apk-card"><h2>🎨 Colores originales y armónicos del APK</h2><p class="small">Elija una paleta completa y descansada para la vista. Cada opción usa un color principal, un tono profundo y un acento original sin mezclar colores agresivos ni perder contraste.</p><p>Activo: <b>${branchNameEsc(d.settings.presetName||d.settings.posTheme||'Sunmi')}</b></p>${designPresetsGridHtml(d.settings)}</div><div class="card"><h2>Colores y marca (personalizar)</h2><div class="row"><label>Título POS <input id="brandTitle" class="inp" value="${d.settings.brandTitle||'LOTERIAS DOMINICANAS POS'}"></label><label>Footer ticket <input id="ticketFooter" class="inp" value="${d.settings.ticketFooter||'GRACIAS POR PREFERIRNOS'}"></label></div><br><div class="row"><label>Color principal <input id="primaryColor" class="inp" type="color" value="${d.settings.primaryColor||'#22c55e'}"></label><label>Fondo <input id="bgColor" class="inp" type="color" value="${d.settings.bgColor||'#07111f'}"></label><label>Tarjeta <input id="cardColor" class="inp" type="color" value="${d.settings.cardColor||'#101d34'}"></label><label>Texto <input id="textColor" class="inp" type="color" value="${d.settings.textColor||'#eef6ff'}"></label></div><br><div class="row"><label>Color teclas <input id="keyColor" class="inp" type="color" value="${d.settings.keyColor||'#1e293b'}"></label><label>Escala % <input id="uiScale" class="inp" type="number" min="80" max="130" value="${d.settings.uiScale||100}"></label><label>Ancho máximo <input id="maxWidth" class="inp" type="number" min="320" max="720" value="${d.settings.maxWidth||430}"></label></div></div><div class="card"><h2>Arquitectura de pantalla</h2><div class="row"><label>Alto tecla <input id="keyboardHeight" class="inp" type="number" min="45" max="90" value="${d.settings.keyboardHeight||58}"></label><label>Tamaño número <input id="keyboardFontSize" class="inp" type="number" min="18" max="52" value="${d.settings.keyboardFontSize||23}"></label><label>Separación botones <input id="buttonSpacing" class="inp" type="number" min="4" max="18" value="${d.settings.buttonSpacing||8}"></label></div><br><div class="row"><label>Alto vista previa <input id="previewHeight" class="inp" type="number" min="90" max="260" value="${d.settings.previewHeight||160}"></label><label>Radio bordes <input id="borderRadius" class="inp" type="number" min="6" max="30" value="${d.settings.borderRadius||16}"></label><label>Alto campos <input id="inputHeight" class="inp" type="number" min="38" max="70" value="${d.settings.inputHeight||44}"></label></div><br><div class="row"><label>Columnas loterías <input id="lotteryColumns" class="inp" type="number" min="1" max="3" value="${d.settings.lotteryColumns||2}"></label><label>Tamaño texto botones <input id="buttonFontSize" class="inp" type="number" min="12" max="24" value="${d.settings.buttonFontSize||15}"></label><label>Redondez teclado <input id="keyRoundness" class="inp" type="number" min="4" max="30" value="${d.settings.keyRoundness||14}"></label><label>Tamaño ticket impreso <select id="ticketPrintFontSizeDiseno" class="inp">${ticketPrintFontOpts(d.settings)}</select></label></div><br><div class="row"><label>Mostrar subtítulo POS <select id="showSubTitle" class="inp"><option value="true" ${d.settings.showSubTitle!==false?'selected':''}>Sí</option><option value="false" ${d.settings.showSubTitle===false?'selected':''}>No</option></select></label><button class="btn" onclick="saveDesign()">Guardar diseño</button></div><p class="small">Valores protegidos para evitar que el diseño se rompa en Sunmi, Android genérico o navegador.</p></div>`;}

function vf183DesignList(){return Array.isArray(state.data?.adminDesigns)?state.data.adminDesigns:[]}
function vf183DesignById(id){return vf183DesignList().find(x=>String(x.id)===String(id))||null}
function vf183FallbackDesign(){
  const legacy=VF_SUBADMIN_THEMES[normalizeAdminThemeClient(state.user?.adminTheme)]||VF_SUBADMIN_THEMES.violeta;
  return {id:isSuperAdmin()?'master-noche':'sub-violeta',name:isSuperAdmin()?'Master Noche Azul':'Subadministrador Violeta',scope:isSuperAdmin()?'master':'subadmin',accent:isSuperAdmin()?'#38bdf8':legacy.accent,accent2:isSuperAdmin()?'#2563eb':legacy.accent2,side:isSuperAdmin()?'#071426':legacy.side,main:isSuperAdmin()?'#07111f':legacy.main,card:isSuperAdmin()?'#101d34':legacy.card,soft:isSuperAdmin()?'#dbeafe':legacy.soft,text:'#eef6ff',border:'#28415f',buttonText:'#ffffff',logoText:isSuperAdmin()?'LIZLOTTERY MASTER':'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:12,uiScale:100,navWidth:isSuperAdmin()?245:238};
}
function vf183ActiveAdminDesign(){return state.data?.adminDesign||vf183FallbackDesign()}
function ensureRoleThemeStyle(){
  if(document.getElementById('vf-admin-design-v183'))return;
  const style=document.createElement('style');style.id='vf-admin-design-v183';style.textContent=`
  body.vf-role-designed{background:var(--vf-admin-main)!important;color:var(--vf-admin-text)!important;font-size:calc(16px * var(--vf-admin-scale))}
  body.vf-role-designed .wrap{background:var(--vf-admin-main)!important;color:var(--vf-admin-text)!important}
  body.vf-role-designed .side{width:var(--vf-admin-nav-width)!important;min-width:var(--vf-admin-nav-width)!important;background:var(--vf-admin-side)!important;border-right:2px solid var(--vf-admin-border)!important;box-shadow:5px 0 18px rgba(15,23,42,.10);color:var(--vf-admin-text)!important}
  body.vf-role-designed .main{background:var(--vf-admin-bg-image),var(--vf-admin-main)!important;background-size:cover!important;background-attachment:fixed!important;color:var(--vf-admin-text)!important}
  body.vf-role-designed .vf184-workspace,body.vf-role-designed .vf184-page-enter{background:var(--vf-admin-main)!important;color:var(--vf-admin-text)!important}
  body.vf-role-designed .vf184-topbar,body.vf-role-designed .card,body.vf-role-designed .panel,body.vf-role-designed .box,body.vf-role-designed .modal-content,body.vf-role-designed .vf184-user-chip{border-color:var(--vf-admin-border)!important;background:var(--vf-admin-card)!important;border-radius:var(--vf-admin-radius)!important;color:var(--vf-admin-text)!important;box-shadow:0 4px 14px rgba(15,23,42,.06)!important}
  body.vf-role-designed .inp,body.vf-role-designed input:not([type=\"color\"]),body.vf-role-designed select,body.vf-role-designed textarea{border-color:var(--vf-admin-border)!important;border-radius:calc(var(--vf-admin-radius) * .7)!important;color:var(--vf-admin-text)!important;background:var(--vf-admin-card)!important;box-shadow:none!important}
  body.vf-role-designed input::placeholder,body.vf-role-designed textarea::placeholder{color:var(--vf-admin-soft)!important;opacity:.85}
  body.vf-role-designed h1,body.vf-role-designed h2,body.vf-role-designed h3,body.vf-role-designed h4,body.vf-role-designed label,body.vf-role-designed td,body.vf-role-designed th{color:var(--vf-admin-text)!important}
  body.vf-role-designed .small,body.vf-role-designed small,body.vf-role-designed .muted{color:var(--vf-admin-soft)!important}
  body.vf-role-designed table{background:var(--vf-admin-card)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-admin-border)!important}
  body.vf-role-designed th{background:var(--vf-admin-side)!important;border-color:var(--vf-admin-border)!important}
  body.vf-role-designed td,body.vf-role-designed tr{border-color:var(--vf-admin-border)!important}
  body.vf-role-designed .btn:not(.danger){border-color:var(--vf-admin-border)!important;border-radius:var(--vf-admin-button-radius)!important;color:var(--vf-admin-text)!important;background:var(--vf-admin-card)!important}
  body.vf-role-designed .btn:not(.ghost):not(.danger){background:linear-gradient(135deg,var(--vf-admin-accent),var(--vf-admin-accent2))!important;color:var(--vf-admin-button-text)!important;border-color:var(--vf-admin-accent2)!important}
  body.vf-role-designed .btn.ghost{background:var(--vf-admin-card)!important;color:var(--vf-admin-text)!important}
  body.vf-role-designed .nav button{color:var(--vf-admin-text)!important;background:transparent!important;border-color:transparent!important}
  body.vf-role-designed .nav button:hover{background:var(--vf-admin-card)!important;border-color:var(--vf-admin-border)!important}
  body.vf-role-designed .nav button.on{background:linear-gradient(90deg,var(--vf-admin-accent2),var(--vf-admin-accent))!important;color:var(--vf-admin-button-text)!important;border-color:var(--vf-admin-accent)!important}
  body.vf-role-designed .brand,body.vf-role-designed .side .small{color:var(--vf-admin-soft)!important}
  body.vf-role-designed .vf184-live-pill{background:var(--vf-admin-card)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-admin-border)!important}
  .vf183-brand-logo{display:block;max-width:150px;max-height:70px;object-fit:contain;margin-bottom:8px}.vf183-brand-title{font-weight:950;letter-spacing:.6px;color:var(--vf-admin-text)!important}
  .vf-role-label{font-size:11px!important;line-height:1.15!important;display:inline-block;max-width:170px;overflow-wrap:anywhere;color:var(--vf-admin-soft)!important}
  .vf-subadmin-session-banner{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:9px 12px;border:1px solid var(--vf-admin-accent);border-radius:12px;margin:0 0 12px;background:var(--vf-admin-card);color:var(--vf-admin-text);font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.4px}
  .vf183-design-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.vf183-design-card{padding:12px;border:2px solid var(--vf183-accent,#38bdf8);border-radius:14px;background:var(--vf183-card,#101d34)}.vf183-design-swatch{display:grid;grid-template-columns:repeat(5,1fr);height:25px;border-radius:8px;overflow:hidden;margin:8px 0;border:1px solid rgba(15,23,42,.15)}.vf183-design-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px}.vf183-design-form label,.vf183-source-grid label{font-size:12px}.vf183-design-form input,.vf183-design-form select,.vf183-source-grid input,.vf183-source-grid select,.vf183-source-grid textarea{width:100%;margin-top:4px}
  .vf183-source-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px}.vf183-source-wide{grid-column:1/-1}.vf183-preview-table td{vertical-align:top}.vf183-review-card{border-left:5px solid #f59e0b!important}.vf183-evidence{max-width:360px;white-space:normal;overflow-wrap:anywhere}.vf183-chip{display:inline-block;padding:3px 7px;border-radius:999px;border:1px solid currentColor;font-size:11px;font-weight:800}
  @media(max-width:900px){body.vf-role-designed .side{width:100%!important;min-width:0!important}.vf-role-label{max-width:140px}}
  `;document.head.appendChild(style);
}
function applyRoleInterfaceTheme(){
  ensureRoleThemeStyle();const d=vf183ActiveAdminDesign();
  document.body.classList.add('vf-role-designed');document.body.classList.toggle('vf-role-subadmin',isSubAdmin());document.body.classList.toggle('vf-role-master',isSuperAdmin());document.body.dataset.adminDesign=String(d.id||'');
  const vars={accent:d.accent,accent2:d.accent2,side:d.side,main:d.main,card:d.card,soft:d.soft,text:d.text,border:d.border,buttonText:d.buttonText};
  for(const [k,v] of Object.entries(vars))document.body.style.setProperty('--vf-admin-'+k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),String(v||''));
  document.body.style.setProperty('--vf-admin-radius',Math.max(4,Number(d.borderRadius||16))+'px');document.body.style.setProperty('--vf-admin-button-radius',Math.max(2,Number(d.buttonRadius||12))+'px');document.body.style.setProperty('--vf-admin-scale',String(Math.max(.8,Math.min(1.25,Number(d.uiScale||100)/100))));document.body.style.setProperty('--vf-admin-nav-width',Math.max(205,Number(d.navWidth||240))+'px');document.body.style.setProperty('--vf-admin-bg-image',d.backgroundImage?`url("${String(d.backgroundImage).replace(/"/g,'%22')}")`:'none');
}
function adminBrandHtml(){const d=vf183ActiveAdminDesign();const logo=d.logoUrl?`<img class="vf183-brand-logo" src="${vf152Esc(d.logoUrl)}" alt="Logo">`:'';return `<div class="brand">${logo}<div class="vf183-brand-title">${vf152Esc(d.logoText||'LIZLOTTERY')}</div><span class="small">Plataforma de gestión · V187</span><div class="small" style="margin-top:4px;color:var(--vf-admin-accent)">${isSuperAdmin()?'ADMINISTRADOR MASTER':'PANEL SUBADMINISTRADOR'}</div></div>`}
function vf183DesignName(id){return vf183DesignById(id)?.name||String(id||'Sin asignar')}
function subAdminThemeFormHtml(prefix,user={},withButton=true){
  const list=vf183DesignList().filter(x=>['subadmin','both'].includes(String(x.scope||'')));const value=String(user.adminDesignId||'sub-violeta');
  return `<div class="card" style="grid-column:1/-1;border-color:#a855f7;margin-top:8px"><h3>Diseño de la interfaz</h3><p class="small">Solo el Master puede escoger y asignar la plantilla visual de este subadministrador.</p><select id="${prefix}AdminTheme" class="inp" style="max-width:340px">${list.map(x=>`<option value="${vf152Esc(x.id)}" ${value===String(x.id)?'selected':''}>${vf152Esc(x.name)}</option>`).join('')}</select>${withButton?` <button type="button" class="btn smallbtn" onclick="saveSubAdminTheme(${Number(user.id)||0},'${prefix}')">Asignar diseño</button>`:''}</div>`;
}
function readSubAdminTheme(prefix){return String(document.getElementById(prefix+'AdminTheme')?.value||'sub-violeta')}
async function saveSubAdminTheme(id,prefix){if(!isSuperAdmin())return alert('Solo el Master puede asignar diseños');const designId=readSubAdminTheme(prefix||('u'+id));const r=await api('/api/admin-designs/'+encodeURIComponent(designId)+'/assign',{method:'POST',body:JSON.stringify({target:'subadmin',userId:Number(id)})});if(!r.ok)return alert(r.message||'No se pudo asignar el diseño');alert('Diseño asignado. Se aplicará al actualizar el panel del subadministrador.');await refresh()}

function vf183DesignInput(label,id,type,value,attrs=''){return `<label>${label}<input id="${id}" class="inp" type="${type}" value="${vf152Esc(value??'')}" ${attrs}></label>`}
function vf183DesignManagerHtml(d){
  if(!isSuperAdmin())return '<div class="card">Esta sección no está disponible para su perfil.</div>';
  const list=vf183DesignList();const editId=state.vf183DesignEditId||'';const edit=vf183DesignById(editId)||{id:'',name:'Nueva plantilla',scope:'subadmin',accent:'#38bdf8',accent2:'#2563eb',side:'#071426',main:'#07111f',card:'#101d34',soft:'#dbeafe',text:'#eef6ff',border:'#28415f',buttonText:'#ffffff',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:12,uiScale:100,navWidth:240};
  const cards=list.map(x=>`<div class="vf183-design-card" style="--vf183-accent:${x.accent};--vf183-card:${x.card};color:${x.text}"><b>${vf152Esc(x.name)}</b><div class="small">${x.scope==='master'?'Master':x.scope==='subadmin'?'Subadministradores':'Master y subadministradores'} · ${x.builtIn?'Plantilla incluida':'Personalizada'}</div><div class="vf183-design-swatch"><i style="background:${x.side}"></i><i style="background:${x.main}"></i><i style="background:${x.card}"></i><i style="background:${x.accent}"></i><i style="background:${x.accent2}"></i></div><button class="btn smallbtn" onclick="state.vf183DesignEditId='${vf152Esc(x.id)}';render()">Editar</button><button class="btn smallbtn ghost" onclick="vf183AssignDesignMaster('${vf152Esc(x.id)}')">Usar en Master</button>${!x.builtIn?`<button class="btn smallbtn danger" onclick="vf183DeleteDesign('${vf152Esc(x.id)}')">Eliminar</button>`:''}${String(d.adminDesign?.id)===String(x.id)?'<div class="small" style="color:#22c55e;margin-top:6px"><b>✓ Diseño activo en esta sesión</b></div>':''}</div>`).join('');
  return `<div class="card" style="border-color:#38bdf8"><h1>🎨 Diseños del Administrador</h1><p>Seleccione aquí el diseño del Master o asígnelo a cada subadministrador. Los nuevos diseños claros están integrados en esta lista; no existe ningún icono flotante independiente. Estos cambios no alteran el diseño del APK situado más abajo.</p><div class="vf183-design-grid">${cards}</div></div><div class="card"><h2>${edit.id?'Editar plantilla':'Crear plantilla nueva'}</h2><div class="vf183-design-form"><label>Nombre<input id="vf183DesignName" class="inp" value="${vf152Esc(edit.name)}"></label><label>Disponible para<select id="vf183DesignScope" class="inp"><option value="master" ${edit.scope==='master'?'selected':''}>Master</option><option value="subadmin" ${edit.scope==='subadmin'?'selected':''}>Subadministradores</option><option value="both" ${edit.scope==='both'?'selected':''}>Ambos</option></select></label>${vf183DesignInput('Color principal','vf183DesignAccent','color',edit.accent)}${vf183DesignInput('Color secundario','vf183DesignAccent2','color',edit.accent2)}${vf183DesignInput('Barra lateral','vf183DesignSide','color',edit.side)}${vf183DesignInput('Fondo principal','vf183DesignMain','color',edit.main)}${vf183DesignInput('Tarjetas','vf183DesignCard','color',edit.card)}${vf183DesignInput('Texto','vf183DesignText','color',edit.text)}${vf183DesignInput('Texto suave','vf183DesignSoft','color',edit.soft)}${vf183DesignInput('Bordes','vf183DesignBorder','color',edit.border)}${vf183DesignInput('Texto de botones','vf183DesignButtonText','color',edit.buttonText)}${vf183DesignInput('Radio de bordes','vf183DesignRadius','number',edit.borderRadius,'min="4" max="36"')}${vf183DesignInput('Radio de botones','vf183DesignButtonRadius','number',edit.buttonRadius,'min="2" max="30"')}${vf183DesignInput('Escala %','vf183DesignScale','number',edit.uiScale,'min="80" max="125"')}${vf183DesignInput('Ancho menú','vf183DesignNavWidth','number',edit.navWidth,'min="205" max="330"')}<label>Texto del logo<input id="vf183DesignLogoText" class="inp" value="${vf152Esc(edit.logoText||'LIZLOTTERY')}"></label><label class="vf183-source-wide">URL del logo o data:image<input id="vf183DesignLogoUrl" class="inp" value="${vf152Esc(edit.logoUrl||'')}" placeholder="https://.../logo.png"></label><label class="vf183-source-wide">Imagen de fondo<input id="vf183DesignBackground" class="inp" value="${vf152Esc(edit.backgroundImage||'')}" placeholder="https://.../fondo.jpg"></label></div><div class="row" style="margin-top:12px"><button class="btn" onclick="vf183SaveDesign('${vf152Esc(edit.id||'')}')">${edit.id?'Guardar cambios':'Crear diseño'}</button><button class="btn ghost" onclick="state.vf183DesignEditId='';render()">Nueva plantilla</button></div></div>`;
}
function vf183ReadDesignForm(){return {name:document.getElementById('vf183DesignName')?.value?.trim(),scope:document.getElementById('vf183DesignScope')?.value||'subadmin',accent:document.getElementById('vf183DesignAccent')?.value,accent2:document.getElementById('vf183DesignAccent2')?.value,side:document.getElementById('vf183DesignSide')?.value,main:document.getElementById('vf183DesignMain')?.value,card:document.getElementById('vf183DesignCard')?.value,text:document.getElementById('vf183DesignText')?.value,soft:document.getElementById('vf183DesignSoft')?.value,border:document.getElementById('vf183DesignBorder')?.value,buttonText:document.getElementById('vf183DesignButtonText')?.value,borderRadius:Number(document.getElementById('vf183DesignRadius')?.value||16),buttonRadius:Number(document.getElementById('vf183DesignButtonRadius')?.value||12),uiScale:Number(document.getElementById('vf183DesignScale')?.value||100),navWidth:Number(document.getElementById('vf183DesignNavWidth')?.value||240),logoText:document.getElementById('vf183DesignLogoText')?.value?.trim(),logoUrl:document.getElementById('vf183DesignLogoUrl')?.value?.trim(),backgroundImage:document.getElementById('vf183DesignBackground')?.value?.trim()}}
async function vf183SaveDesign(id){if(!isSuperAdmin())return alert('Solo el Master');const body=vf183ReadDesignForm();if(!body.name)return alert('Escriba el nombre del diseño');const path=id?'/api/admin-designs/'+encodeURIComponent(id):'/api/admin-designs';const r=await api(path,{method:id?'PATCH':'POST',body:JSON.stringify(body)});if(!r.ok)return alert(r.message||'No se pudo guardar');state.vf183DesignEditId=r.data?.id||id;alert(id?'Diseño actualizado':'Diseño creado');await refresh()}
async function vf183AssignDesignMaster(id){if(!confirm('¿Aplicar este diseño al Administrador Master?'))return;const r=await api('/api/admin-designs/'+encodeURIComponent(id)+'/assign',{method:'POST',body:JSON.stringify({target:'master'})});if(!r.ok)return alert(r.message||'No se pudo asignar');alert('Diseño Master aplicado');await refresh()}
async function vf183DeleteDesign(id){if(!confirm('¿Eliminar esta plantilla personalizada?'))return;const r=await api('/api/admin-designs/'+encodeURIComponent(id),{method:'DELETE'});if(!r.ok)return alert(r.message||'No se pudo eliminar');state.vf183DesignEditId='';alert('Diseño eliminado');await refresh()}
function vf183DesignTabHtml(d){return `<div class="card" style="border-color:#94a3b8"><h2>Diseño del sistema</h2><p class="small">Los diseños del panel y los diseños del APK se seleccionan aquí, dentro del menú principal. Son independientes: cambiar el panel no modifica el APK y cambiar el APK no modifica el panel.</p></div>`+vf183DesignManagerHtml(d)+vf183PosDesignTemplate(d)}

function vf183SourceDefaults(type){
  type=String(type||'json');if(type==='web')return {rowSelector:'.resultado',lottery:'.loteria',date:'.fecha',time:'.hora',first:'.primero',second:'.segundo',third:'.tercero',drawName:'.sorteo'};
  if(type==='xml')return {rowSelector:'resultado|result|item',lottery:'loteria|lottery|nombre',date:'fecha|date',time:'hora|time',first:'primero|first|numero1',second:'segundo|second|numero2',third:'tercero|third|numero3',drawName:'sorteo|drawName'};
  return {rowsPath:'',rowSelector:'',lottery:'lotteryId|loteriaId|lottery|loteria|lotteryName|nombreLoteria',date:'date|fecha|drawDate',time:'time|hora|drawTime|sorteo_hora',first:'first|primero|numero1|number1|n1|resultado|result',second:'second|segundo|numero2|number2|n2',third:'third|tercero|numero3|number3|n3',drawName:'drawName|sorteo_nombre|sorteo'};
}
function vf183SourceEditorHtmlLegacyV183(prefix,s={},lotteries=[]){
  const type=String(s.type||'json'),m={...vf183SourceDefaults(type),...(s.mapping||{})},v=s.validation||{};const lotOpts='<option value="">Detectar o crear desde la fuente</option>'+lotteries.map(l=>`<option value="${l.id}" ${Number(s.lotteryId)===Number(l.id)?'selected':''}>${vf152Esc(l.name)}</option>`).join('');
  return `<div class="vf183-source-grid"><label>Nombre<input id="${prefix}name" class="inp" value="${vf152Esc(s.name||'')}" placeholder="Nombre de la fuente"></label><label>Tipo<select id="${prefix}type" class="inp" onchange="vf183ApplySourceDefaults('${prefix}')"><option value="dgii-rd" ${type==='dgii-rd'?'selected':''}>🇩🇴 dgii-rd</option><option value="json" ${type==='json'?'selected':''}>JSON</option><option value="csv" ${type==='csv'?'selected':''}>CSV</option><option value="xml" ${type==='xml'?'selected':''}>XML</option><option value="web" ${type==='web'?'selected':''}>Página Web/HTML</option></select></label><label>Prioridad<input id="${prefix}priority" class="inp" type="number" min="1" value="${Number(s.priority||1)}"></label><label>Lotería fija<select id="${prefix}lottery" class="inp">${lotOpts}</select></label><label class="vf183-source-wide">URL<input id="${prefix}url" class="inp" value="${vf152Esc(s.url||'')}" placeholder="https://..."></label></div><details ${s.id?'':'open'} style="margin-top:10px"><summary><b>Configurar cómo leer esta página</b></summary><div class="vf183-source-grid" style="margin-top:10px"><label>Ruta de filas JSON<input id="${prefix}rowsPath" class="inp" value="${vf152Esc(m.rowsPath||'')}" placeholder="data.resultados"></label><label>Selector/fila HTML o XML<input id="${prefix}rowSelector" class="inp" value="${vf152Esc(m.rowSelector||'')}" placeholder=".resultado o resultado"></label><label class="vf183-source-wide">Patrón regex de cada fila (opcional)<input id="${prefix}rowPattern" class="inp" value="${vf152Esc(m.rowPattern||'')}" placeholder="re:... o expresión con grupo"></label><label>Campo/selector lotería<input id="${prefix}mapLottery" class="inp" value="${vf152Esc(m.lottery||'')}"></label><label>Campo/selector fecha<input id="${prefix}mapDate" class="inp" value="${vf152Esc(m.date||'')}"></label><label>Campo/selector hora<input id="${prefix}mapTime" class="inp" value="${vf152Esc(m.time||'')}"></label><label>Campo/selector 1ro<input id="${prefix}mapFirst" class="inp" value="${vf152Esc(m.first||'')}"></label><label>Campo/selector 2do<input id="${prefix}mapSecond" class="inp" value="${vf152Esc(m.second||'')}"></label><label>Campo/selector 3ro<input id="${prefix}mapThird" class="inp" value="${vf152Esc(m.third||'')}"></label><label>Campo/selector sorteo<input id="${prefix}mapDraw" class="inp" value="${vf152Esc(m.drawName||'')}"></label><label>Formato de fecha<select id="${prefix}dateFormat" class="inp"><option value="auto" ${(v.dateFormat||'auto')==='auto'?'selected':''}>Automático</option><option value="dmy" ${v.dateFormat==='dmy'?'selected':''}>Día/Mes/Año</option><option value="mdy" ${v.dateFormat==='mdy'?'selected':''}>Mes/Día/Año</option><option value="ymd" ${v.dateFormat==='ymd'?'selected':''}>Año/Mes/Día</option></select></label><label>Máximo días antiguos<input id="${prefix}maxAge" class="inp" type="number" min="0" max="365" value="${Number(v.maxAgeDays??10)}"></label><label>Gracia hora futura (min)<input id="${prefix}futureGrace" class="inp" type="number" min="0" max="180" value="${Number(v.futureGraceMinutes??10)}"></label><label><input id="${prefix}requireThree" type="checkbox" ${v.requireThreeNumbers!==false?'checked':''}> Exigir los 3 números</label><label><input id="${prefix}requireTime" type="checkbox" ${v.requireTime===true?'checked':''}> Exigir hora</label><label><input id="${prefix}allowFallback" type="checkbox" ${v.allowServerDateFallback===true?'checked':''}> Usar fecha servidor si falta</label><label class="vf183-source-wide">Palabras adicionales bloqueadas<textarea id="${prefix}blockedWords" class="inp" rows="2" placeholder="publicidad, promo, ejemplo">${vf152Esc(Array.isArray(v.blockedWords)?v.blockedWords.join(', '):'')}</textarea></label></div></details>`;
}
function vf183ApplySourceDefaults(prefix){const d=vf183SourceDefaults(document.getElementById(prefix+'type')?.value);for(const [key,val] of Object.entries({rowsPath:d.rowsPath||'',rowSelector:d.rowSelector||'',mapLottery:d.lottery||'',mapDate:d.date||'',mapTime:d.time||'',mapFirst:d.first||'',mapSecond:d.second||'',mapThird:d.third||'',mapDraw:d.drawName||''})){const e=document.getElementById(prefix+key);if(e)e.value=val}}
function vf183ReadSourceLegacyV183(prefix){const type=document.getElementById(prefix+'type')?.value||'json';let url=document.getElementById(prefix+'url')?.value?.trim()||'';if(type==='dgii-rd'&&!url)url='https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest';return {name:document.getElementById(prefix+'name')?.value?.trim()||'',type,url,priority:Number(document.getElementById(prefix+'priority')?.value||1),lotteryId:Number(document.getElementById(prefix+'lottery')?.value||0)||null,autoCreateLotteries:true,mapping:{rowsPath:document.getElementById(prefix+'rowsPath')?.value?.trim()||'',rowSelector:document.getElementById(prefix+'rowSelector')?.value?.trim()||'',rowPattern:document.getElementById(prefix+'rowPattern')?.value?.trim()||'',lottery:document.getElementById(prefix+'mapLottery')?.value?.trim()||'',date:document.getElementById(prefix+'mapDate')?.value?.trim()||'',time:document.getElementById(prefix+'mapTime')?.value?.trim()||'',first:document.getElementById(prefix+'mapFirst')?.value?.trim()||'',second:document.getElementById(prefix+'mapSecond')?.value?.trim()||'',third:document.getElementById(prefix+'mapThird')?.value?.trim()||'',drawName:document.getElementById(prefix+'mapDraw')?.value?.trim()||''},validation:{dateFormat:document.getElementById(prefix+'dateFormat')?.value||'auto',maxAgeDays:Number(document.getElementById(prefix+'maxAge')?.value||10),futureGraceMinutes:Number(document.getElementById(prefix+'futureGrace')?.value||10),requireThreeNumbers:!!document.getElementById(prefix+'requireThree')?.checked,requireTime:!!document.getElementById(prefix+'requireTime')?.checked,allowServerDateFallback:!!document.getElementById(prefix+'allowFallback')?.checked,allowFutureDate:false,blockedWords:String(document.getElementById(prefix+'blockedWords')?.value||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean)}}}
function vf183ValidateSourceDraft(d){if(!d.name)return 'Escriba el nombre de la fuente';if(d.type!=='dgii-rd'&&!d.url)return 'La URL es obligatoria';if(d.type!=='dgii-rd'&&!d.mapping.first)return 'Indique cómo encontrar el primer número';if(d.type!=='dgii-rd'&&!d.mapping.date&&!d.validation.allowServerDateFallback)return 'Indique cómo encontrar la fecha o active la fecha del servidor';return ''}
function vf183PreviewModalHtml(){const x=state.vf183SourcePreview;if(!x)return '';const r=x.response||{},c=r.candidates||[],bad=r.rejected||[];return `<div class="vf155-modal-overlay" onclick="if(event.target===this)vf183CloseSourcePreview()"><div class="vf155-modal-window" style="max-width:1150px"><div class="vf155-modal-head"><div><span class="small">VISTA PREVIA OBLIGATORIA</span><h2>${vf152Esc(x.draft?.name||'Fuente')}</h2></div><button class="vf155-modal-x" onclick="vf183CloseSourcePreview()">×</button></div><div class="grid"><div class="card"><small>Filas detectadas</small><div class="kpi">${Number(r.totalRows||0)}</div></div><div class="card"><small>Números válidos</small><div class="kpi" style="color:#22c55e">${c.length}</div></div><div class="card"><small>Bloqueados</small><div class="kpi" style="color:#ef4444">${bad.length}</div></div></div><div class="card"><h3>Números que se aceptarán</h3><div class="vf155-table-scroll"><table class="table vf183-preview-table"><tr><th>Lotería</th><th>Fecha</th><th>Hora</th><th>1ro</th><th>2do</th><th>3ro</th><th>Evidencia</th></tr>${c.map(y=>`<tr><td>${vf152Esc(y.lottery||y.lotteryId)}</td><td>${vf152Esc(y.date)}</td><td>${vf152Esc(formatAdminClock12(y.drawTime))}</td><td><b>${vf152Esc(y.first)}</b></td><td>${vf152Esc(y.second||'—')}</td><td>${vf152Esc(y.third||'—')}</td><td class="small vf183-evidence">${vf152Esc(y.evidence||'')}</td></tr>`).join('')||'<tr><td colspan="7">No se detectó ningún resultado válido. No debe aceptarse.</td></tr>'}</table></div></div>${bad.length?`<details class="card"><summary><b>Contenido bloqueado por protección (${bad.length})</b></summary><div class="vf155-table-scroll"><table class="table"><tr><th>Fila</th><th>Motivo</th><th>Evidencia</th></tr>${bad.map(y=>`<tr><td>${Number(y.row||0)}</td><td style="color:#fca5a5">${vf152Esc(y.reason||'')}</td><td class="small vf183-evidence">${vf152Esc(y.evidence||'')}</td></tr>`).join('')}</table></div></details>`:''}<div class="vf155-modal-actions"><button class="btn" ${c.length?'':'disabled'} onclick="vf183AcceptSourcePreview()">✅ Aceptar configuración y números</button><button class="btn ghost" onclick="vf183CloseSourcePreview()">Volver a editar</button></div></div></div>`}
function vf183ShowSourcePreview(payload){state.vf183SourcePreview=payload;let h=document.getElementById('vf183SourcePreviewHost');if(!h){h=document.createElement('div');h.id='vf183SourcePreviewHost';document.body.appendChild(h)}h.innerHTML=vf183PreviewModalHtml();document.body.classList.add('vf155-modal-open')}
function vf183CloseSourcePreview(){state.vf183SourcePreview=null;const h=document.getElementById('vf183SourcePreviewHost');if(h)h.innerHTML='';document.body.classList.remove('vf155-modal-open')}
async function vf183PreviewNewSource(){if(!isSuperAdmin())return alert('Solo el Master puede aceptar fuentes');const draft=vf183ReadSource('fs');const err=vf183ValidateSourceDraft(draft);if(err)return alert(err);const r=await api('/api/result-sources/preview',{method:'POST',body:JSON.stringify(draft)});if(!r.ok)return alert(r.message||'No se pudo generar la vista previa');vf183ShowSourcePreview({mode:'new',draft,response:r})}
async function vf183PreviewExistingSource(id){if(!isSuperAdmin())return alert('Solo el Master puede aceptar fuentes');const prefix='src_'+id+'_',draft=vf183ReadSource(prefix),err=vf183ValidateSourceDraft(draft);if(err)return alert(err);const r=await api('/api/result-sources/'+encodeURIComponent(id)+'/preview',{method:'POST',body:JSON.stringify(draft)});if(!r.ok)return alert(r.message||'No se pudo generar la vista previa');vf183ShowSourcePreview({mode:'existing',id,draft,response:r})}
async function vf183AcceptSourcePreview(){const x=state.vf183SourcePreview;if(!x)return;const token=x.response?.previewToken;if(!token)return alert('La vista previa venció. Genérela otra vez.');let r;if(x.mode==='new')r=await api('/api/result-sources',{method:'POST',body:JSON.stringify({...x.draft,previewToken:token})});else r=await api('/api/result-sources/'+encodeURIComponent(x.id)+'/accept-preview',{method:'POST',body:JSON.stringify({patch:x.draft,previewToken:token})});if(!r.ok)return alert(r.message||'No se pudo aceptar');vf183CloseSourcePreview();const sync=r.sync||{};alert(`Fuente aceptada y activada\nNuevos: ${Number(sync.imported||0)}\nEn Revisión pendiente: ${Number(sync.conflicts||0)}\nBloqueados: ${Number(sync.rejected||0)}`);await refresh()}
async function saveSource(){const draft=vf183ReadSource('fs'),err=vf183ValidateSourceDraft(draft);if(err)return alert(err);const r=await api('/api/result-sources',{method:'POST',body:JSON.stringify(draft)});if(!r.ok)return alert(r.message||'No se pudo guardar');alert('Fuente guardada como borrador inactivo. Use Vista previa para activarla.');await refresh()}
async function testSource(){const draft=vf183ReadSource('fs'),err=vf183ValidateSourceDraft(draft);if(err)return alert(err);const r=await api('/api/result-sources/test',{method:'POST',body:JSON.stringify(draft)});if(!r.ok)return alert(r.message||'No se pudo probar');alert(`Conexión correcta\nFilas: ${Number(r.totalRows||0)}\nVálidos: ${(r.candidates||[]).length}\nBloqueados: ${(r.rejected||[]).length}`)}
function tableSourceActions(sources,lotteries){if(!sources?.length)return '<p class="small">Sin fuentes configuradas.</p>';return `<div class="source-admin-list">${sources.map(s=>`<div class="card source-admin-row"><div style="display:flex;justify-content:space-between;gap:8px;align-items:start"><div><h3 style="margin:0">${vf152Esc(s.name)}</h3><span class="vf183-chip" style="color:${s.mappingApprovedAt?'#22c55e':'#f59e0b'}">${s.mappingApprovedAt?'MAPEO APROBADO':'PENDIENTE DE VISTA PREVIA'}</span></div><div class="small">${s.active?'🟢 Activa':'⚪ Inactiva'} · ${vf152Esc(s.lastStatus||'—')}</div></div>${vf183SourceEditorHtml('src_'+s.id+'_',s,lotteries)}<div class="small" style="margin-top:8px">Última sincronización: ${s.lastRunAt?fmtDt(s.lastRunAt):'Nunca'} · Nuevos ${Number(s.lastImported||0)} · Revisión pendiente ${Number(s.lastConflicts||0)} · Bloqueados ${Number(s.lastRejected||0)}${s.lastError?`<br><span style="color:#fca5a5">${vf152Esc(s.lastError)}</span>`:''}</div><div class="row source-admin-actions"><button class="btn smallbtn" onclick="vf183PreviewExistingSource('${s.id}')">👁 Vista previa y aceptar</button><button class="btn ghost smallbtn" onclick="saveExistingSource('${s.id}')">💾 Guardar borrador</button><button class="btn ghost smallbtn" onclick="testExistingSource('${s.id}')">🔌 Probar</button><button class="btn ghost smallbtn" onclick="syncExistingSource('${s.id}')">🔄 Sincronizar</button><button class="btn danger smallbtn" onclick="deleteSource('${s.id}')">Eliminar</button></div></div>`).join('')}</div>`}
async function saveExistingSource(id,refreshAfter=true){const draft=vf183ReadSource('src_'+id+'_'),err=vf183ValidateSourceDraft(draft);if(err){alert(err);return false}const r=await api('/api/result-sources/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(draft)});if(!r.ok){alert(r.message||'No se guardó');return false}alert(r.needsPreview?'Cambios guardados. La fuente quedó inactiva hasta revisar y aceptar la vista previa.':'Fuente actualizada.');if(refreshAfter)await refresh();return true}
async function testExistingSource(id){const draft=vf183ReadSource('src_'+id+'_'),err=vf183ValidateSourceDraft(draft);if(err)return alert(err);const r=await api('/api/result-sources/test',{method:'POST',body:JSON.stringify(draft)});if(!r.ok)return alert(r.message||'No se pudo probar');alert(`Conexión correcta\nFilas: ${Number(r.totalRows||0)}\nVálidos: ${(r.candidates||[]).length}\nBloqueados: ${(r.rejected||[]).length}`)}
async function syncExistingSource(id){const r=await api('/api/result-sources/'+encodeURIComponent(id)+'/sync',{method:'POST',body:'{}'});if(!r.ok)return alert(r.message||'No se pudo sincronizar');const x=r.sync||{};alert(`Sincronización terminada\nNuevos: ${Number(x.imported||0)}\nRevisión pendiente: ${Number(x.conflicts||0)}\nBloqueados: ${Number(x.rejected||0)}`);await refresh()}
async function vf183SaveResultSyncSettings(){if(!isSuperAdmin())return alert('Solo el Master');const enabled=!!document.getElementById('vf183AutoSyncEnabled')?.checked,autoImportEverySeconds=Number(document.getElementById('vf183AutoSyncSeconds')?.value||30);const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({resultAutoSyncEnabled:enabled,autoImportEverySeconds})});if(!r.ok)return alert(r.message||'No se pudo guardar');alert('Sincronización automática actualizada');await refresh()}
function vf183SourcesHtmlLegacyV183(d){const today=adminToday();if(state.resultFilterDates===undefined)state.resultFilterDates=[today];const rows=resultsViewList(d.results||[],80),seconds=Number(d.settings?.autoImportEverySeconds||30);return `<h1>Fuentes de resultados Web / HTML / XML / JSON / CSV</h1><div class="card" style="border-color:#f59e0b"><h2>⚡ Sincronización casi en tiempo real</h2><p>Las fuentes aprobadas se revisan automáticamente con intervalo configurable desde 15 segundos. Los resultados diferentes nunca reemplazan el oficial: pasan a Revisión pendiente.</p><div class="row"><label><input id="vf183AutoSyncEnabled" type="checkbox" ${d.settings?.resultAutoSyncEnabled!==false?'checked':''}> Activar sincronización automática</label><label>Intervalo segundos <input id="vf183AutoSyncSeconds" class="inp" type="number" min="15" max="3600" value="${seconds}" style="width:120px"></label><button class="btn" onclick="vf183SaveResultSyncSettings()">Guardar intervalo</button><button class="btn ghost" onclick="importSources()">🔄 Sincronizar todas ahora</button><button class="btn ghost" onclick="cleanupGhostResults()">🧹 Limpiar fantasmas</button></div><p class="small">Última sincronización: ${d.settings?.lastResultSyncAt?fmtDt(d.settings.lastResultSyncAt):'Sin registro'}</p></div><div class="card"><h2>Agregar fuente</h2><p class="small">Primero configure cómo leer la página. Después revise los números detectados y solo entonces acéptelos.</p>${vf183SourceEditorHtml('fs',{},d.lotteries||[])}<div class="row" style="margin-top:12px"><button class="btn" onclick="vf183PreviewNewSource()">👁 Vista previa obligatoria</button><button class="btn ghost" onclick="testSource()">🔌 Probar extracción</button><button class="btn ghost" onclick="saveSource()">💾 Guardar borrador</button></div></div><div class="card"><h2>Fuentes configuradas</h2>${tableSourceActions(d.resultSources||[],d.lotteries||[])}</div><div class="card"><h2>Resultados importados</h2>${resultFilterBarHtml()}<div class="vf155-table-scroll"><table class="table"><tr><th>Lotería</th><th>Sorteo</th><th>Fecha</th><th>Hora</th><th>1ro</th><th>2do</th><th>3ro</th><th>Fuente</th></tr>${rows.map(r=>`<tr><td><b>${vf152Esc(r.lottery||r.lotteryId)}</b></td><td>${vf152Esc(r.drawName||'—')}</td><td>${vf152Esc(r.date)}</td><td>${vf152Esc(formatAdminClock12(r.drawTime))}</td><td><b>${vf152Esc(r.first)}</b></td><td>${vf152Esc(r.second||'—')}</td><td>${vf152Esc(r.third||'—')}</td><td>${resultSourceBadge(r)}</td></tr>`).join('')||'<tr><td colspan="8">Sin resultados.</td></tr>'}</table></div></div>`}

function vf183ResultNumbers(r){return [r?.first,r?.second,r?.third].filter(x=>x!==undefined&&x!==null&&String(x)!=='').map(v=>vf152Esc(v)).join(' · ')||'—'}
function vf183ResultReviewHtml(d){if(!isSuperAdmin())return '';const list=Array.isArray(d.resultConflicts)?d.resultConflicts:[];return `<div class="card" style="border-color:${list.length?'#f59e0b':'#22c55e'}"><h2>🔎 Revisión pendiente <span class="vf183-chip">${list.length} pendiente(s)</span></h2><p class="small">Cuando una fuente envía números distintos, el sistema conserva el resultado oficial y coloca el candidato aquí. Nada se reemplaza sin decisión del Master.</p>${list.map(x=>{const existing=Array.isArray(x.existing)?x.existing:[];return `<div class="card vf183-review-card"><div class="row" style="justify-content:space-between"><div><b>${vf152Esc(x.candidate?.lottery||x.candidate?.lotteryId||'Resultado')}</b> · ${vf152Esc(x.candidate?.date||'')}<br><span class="small">Código de confirmación: <code>${vf152Esc(x.key||'')}</code></span></div><span class="vf183-chip" style="color:${Number(x.paidAffected||0)?'#ef4444':'#f59e0b'}">${Number(x.paidAffected||0)} ticket(s) pagado(s)</span></div><div class="grid" style="margin-top:8px"><div class="card"><small>Resultado oficial conservado</small><div class="kpi" style="font-size:22px">${existing.map(vf183ResultNumbers).join(' / ')||'—'}</div></div><div class="card"><small>Candidato de ${vf152Esc((x.sourceNames||[]).join(' + ')||x.candidate?.sourceName||'fuente')}</small><div class="kpi" style="font-size:22px;color:#f59e0b">${vf183ResultNumbers(x.candidate)}</div></div></div><p class="small">${vf152Esc(x.reason||'Resultado diferente detectado')}</p><div class="row"><button class="btn" onclick="vf183ApproveResultConflict('${vf152Esc(x.id)}')">✅ Aprobar candidato</button><button class="btn danger" onclick="vf183RejectResultConflict('${vf152Esc(x.id)}')">❌ Rechazar candidato</button></div></div>`}).join('')||( '<p style="color:#22c55e"><b>✓ No hay resultados diferentes pendientes.</b></p>')}</div>`}
async function vf183RejectResultConflict(id){const note=prompt('Motivo para rechazar este resultado:','No coincide con el resultado oficial verificado');if(note===null)return;const r=await api('/api/results/conflicts/'+encodeURIComponent(id)+'/reject',{method:'POST',body:JSON.stringify({note})});if(!r.ok)return alert(r.message||'No se pudo rechazar');alert('Candidato rechazado y registrado en auditoría');await refresh()}
async function vf183ApproveResultConflict(id){const item=(state.data?.resultConflicts||[]).find(x=>String(x.id)===String(id));if(!item)return alert('Revisión no encontrada');const masterPassword=prompt('SEGURIDAD MASTER\n\nEscriba la contraseña Master para aprobar el resultado:');if(masterPassword===null)return;const confirmationCode=prompt('CONFIRMACIÓN EXACTA\n\nEscriba este código exactamente:\n'+item.key);if(confirmationCode===null)return;if(confirmationCode!==String(item.key||''))return alert('El código no coincide. No se modificó el resultado.');let body={masterPassword,confirmationCode,note:'Aprobado desde Revisión pendiente'};let r=await api('/api/results/conflicts/'+encodeURIComponent(id)+'/approve',{method:'POST',body:JSON.stringify(body)});if(!r.ok&&r.code==='RESULT_PAID_IMPACT_CONFIRM_REQUIRED'){if(!confirm((r.message||'Hay tickets pagados afectados')+'\n\n¿Confirma que desea continuar?'))return;body.confirmPaidImpact=true;r=await api('/api/results/conflicts/'+encodeURIComponent(id)+'/approve',{method:'POST',body:JSON.stringify(body)})}if(!r.ok)return alert(r.message||'No se pudo aprobar');alert('Resultado aprobado. Tickets recalculados: '+Number(r.touched||0));await refresh()}
function vf183ResultsHtml(d){const today=adminToday();if(state.resultFilterDates===undefined)state.resultFilterDates=[today];const rows=resultsViewList(d.results||[],120);return `<h1>Resultados</h1>${vf183ResultReviewHtml(d)}<div class="card" style="border-color:#38bdf8"><b>🔄 Resultados conectados con Fuentes</b><p class="small">Los resultados automáticos muestran su fuente. Los números diferentes se detienen en Revisión pendiente.</p><button class="btn" onclick="importSources()">Sincronizar todas las fuentes</button><button class="btn ghost" onclick="go('fuentes')">Administrar fuentes</button></div>${resultFilterBarHtml()}<div class="card row"><select id="rlottery" class="inp">${(d.lotteries||[]).map(l=>`<option value="${l.id}">${vf152Esc(l.name)}</option>`).join('')}</select><input id="rdate" class="inp multi-date" type="date" data-multi-date value="${today}"><input id="r1" class="inp" placeholder="1ro"><input id="r2" class="inp" placeholder="2do"><input id="r3" class="inp" placeholder="3ro"><input id="r4" class="inp" placeholder="4to"><button class="btn" onclick="saveResult()">Guardar resultado manual</button></div><div class="card"><div class="vf155-table-scroll"><table class="table"><tr><th>Fecha</th><th>Lotería</th><th>Hora</th><th>1ro</th><th>2do</th><th>3ro</th><th>4to</th><th>Fuente</th><th>Acción</th></tr>${rows.map(r=>{const manual=String(r.source||'manual').toLowerCase()==='manual';return `<tr><td>${vf152Esc(r.date||'')}</td><td><b>${vf152Esc(r.lottery||r.lotteryId||'')}</b></td><td>${vf152Esc(formatAdminClock12(r.drawTime))}</td><td>${vf152Esc(r.first||'—')}</td><td>${vf152Esc(r.second||'—')}</td><td>${vf152Esc(r.third||'—')}</td><td>${vf152Esc(r.fourth||'—')}</td><td>${resultSourceBadge(r)}</td><td>${manual?`<button class="btn smallbtn danger" onclick="vf155DeleteManualResult(${r.id})">🗑 Eliminar</button>`:'<span class="small">Protegido · administrar desde Fuentes</span>'}</td></tr>`}).join('')||'<tr><td colspan="9">Sin resultados.</td></tr>'}</table></div></div>`}

function vf183DeleteTicketButton(code,cls='btn danger'){return isSuperAdmin()?`<button class="${cls}" onclick="vf183OpenDeleteTicket('${vf152Esc(code)}')">🗑 Eliminar</button>`:''}
function vf183OpenDeleteTicket(code){if(!isSuperAdmin())return alert('Solo el Master puede eliminar tickets');const h=vf156EnsureBodyHost('vf183DeleteTicketHost');h.innerHTML=`<div class="vf155-modal-overlay" onclick="if(event.target===this)vf183CloseDeleteTicket()"><div class="vf155-modal-window" style="max-width:620px"><div class="vf155-modal-head"><div><span class="small">ELIMINACIÓN DEFINITIVA CONTROLADA</span><h2>🗑 Eliminar ticket ${vf152Esc(code)}</h2></div><button class="vf155-modal-x" onclick="vf183CloseDeleteTicket()">×</button></div><div class="card" style="border-color:#ef4444"><p><b>Esta opción está disponible únicamente para el Master.</b> El ticket se quita de la operación, pero se conserva en el archivo recuperable y en auditoría.</p><label>Contraseña Master<input id="vf183DeletePassword" class="inp" type="password" autocomplete="current-password"></label><br><label>Escriba exactamente el código <b>${vf152Esc(code)}</b><input id="vf183DeleteCode" class="inp" autocomplete="off"></label><br><label>Motivo<input id="vf183DeleteReason" class="inp" value="Eliminación confirmada por Master"></label></div><div class="vf155-modal-actions"><button class="btn danger" onclick="vf183ConfirmDeleteTicket('${vf152Esc(code)}')">Confirmar eliminación</button><button class="btn ghost" onclick="vf183CloseDeleteTicket()">Cancelar</button></div></div></div>`;document.body.classList.add('vf155-modal-open')}
function vf183CloseDeleteTicket(){vf156CloseModal('vf183DeleteTicketHost')}
async function vf183ConfirmDeleteTicket(code){const masterPassword=document.getElementById('vf183DeletePassword')?.value||'',confirmationCode=document.getElementById('vf183DeleteCode')?.value||'',reason=document.getElementById('vf183DeleteReason')?.value||'';if(!masterPassword)return alert('Escriba la contraseña Master');if(confirmationCode!==String(code))return alert('El código no coincide exactamente');if(!confirm('¿Eliminar el ticket '+code+' de la operación y guardarlo en el archivo recuperable?'))return;const r=await api('/api/tickets/'+encodeURIComponent(code),{method:'DELETE',body:JSON.stringify({masterPassword,confirmationCode,reason})});if(!r.ok)return alert(r.message||'No se pudo eliminar');vf183CloseDeleteTicket();vf156CloseModal('vf156TicketPreviewHost');vf155CloseTicketModal();alert('Ticket eliminado por Master y archivado para recuperación.');await refresh()}

window.vf183PreviewNewSource=vf183PreviewNewSource;window.vf183PreviewExistingSource=vf183PreviewExistingSource;window.vf183AcceptSourcePreview=vf183AcceptSourcePreview;window.vf183OpenDeleteTicket=vf183OpenDeleteTicket;
// ==================== FIN LIZLOTTERY V5 · V183 ====================

// ==================== LIZLOTTERY V5 · V184 URL EN VIVO + INTERFAZ TOTAL ====================
function vf184TabTitle(tab){const names={dashboard:'Resumen general',subadmins:'Subadministradores',seguridad:'Seguridad Master',equipos:'Activación de equipos',control:'Control remoto',usuarios:'Usuarios',lotuser:'Loterías por usuario',superpale:'Súper Palé',roles:'Roles y permisos',bancas:'Bancas',dispositivos:'Dispositivos',loterias:'Loterías',horarios:'Horarios',ventas:'Registrar venta',recargas:'Recargas',ventasgeneral:'Ventas Pro',tickets:'Centro de tickets',validar:'Validar ticket',clientes:'Clientes',resultados:'Resultados y premios',fuentes:'Fuentes en vivo',premios:'Premios',monitoreo:'Monitoreo',caja:'Caja',cierre:'Cierre diario',reportes:'Reportes',auditoria:'Auditoría',impresion:'Impresión',ticketdiseno:'Diseño del ticket',compatibilidad:'Compatibilidad',syncapk:'Sincronización APK',limites:'Límites',diseno:'Diseño del sistema',ajustes:'Ajustes'};return names[tab]||String(tab||'Panel')}
function vf184NavGroupHtml(nav,labels){const allowed=new Set(nav);const groups=[['Inicio',['dashboard']],['Administración',['subadmins','seguridad','equipos','control','usuarios','roles','bancas','dispositivos','clientes']],['Ventas y operación',['ventasgeneral','ventas','recargas','tickets','validar','premios','caja','cierre']],['Loterías y resultados',['loterias','horarios','lotuser','superpale','resultados','fuentes','limites']],['Análisis',['monitoreo','reportes','auditoria']],['Configuración',['impresion','ticketdiseno','compatibilidad','syncapk','diseno','ajustes']]];return groups.map(([title,tabs])=>{const buttons=tabs.filter(t=>allowed.has(t)).map(t=>{const lbl=labels[t]||vf184TabTitle(t);const cls=[state.tab===t?'on':'',t==='equipos'?'nav-highlight':''].filter(Boolean).join(' ');return vf157NavButtonHtml(t,lbl,cls)}).join('');return buttons?`<section class="vf184-nav-section"><span>${title}</span>${buttons}</section>`:''}).join('')}
function vf184ToggleSidebar(){document.body.classList.toggle('vf184-sidebar-collapsed');try{localStorage.setItem('vf184_sidebar_collapsed',document.body.classList.contains('vf184-sidebar-collapsed')?'1':'0')}catch{}}
function vf184RestoreSidebar(){try{document.body.classList.toggle('vf184-sidebar-collapsed',localStorage.getItem('vf184_sidebar_collapsed')==='1')}catch{}}
function vf184EnsureCompleteUiStyle(){if(document.getElementById('vf184-complete-ui'))return;const style=document.createElement('style');style.id='vf184-complete-ui';style.textContent=`
html,body{height:100%}body.vf-role-designed{margin:0;overflow:hidden;background:var(--vf-admin-main)!important}.vf184-shell{display:grid!important;grid-template-columns:var(--vf-admin-nav-width,260px) minmax(0,1fr)!important;height:100vh!important;min-height:100vh!important;background:var(--vf-admin-main)!important}.vf184-sidebar{position:relative!important;width:auto!important;min-width:0!important;height:100vh!important;display:flex!important;flex-direction:column!important;padding:0!important;border-right:1px solid color-mix(in srgb,var(--vf-admin-border) 82%,transparent)!important;background:linear-gradient(180deg,color-mix(in srgb,var(--vf-admin-side) 96%,#000),color-mix(in srgb,var(--vf-admin-side) 78%,#000))!important;overflow:hidden!important;box-shadow:16px 0 42px rgba(0,0,0,.24)!important;z-index:20}.vf184-side-brand{padding:22px 18px 15px;border-bottom:1px solid color-mix(in srgb,var(--vf-admin-border) 72%,transparent)}.vf184-side-brand .brand{font-size:17px!important;margin:0 0 14px!important}.vf184-user-mini{display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;background:color-mix(in srgb,var(--vf-admin-card) 78%,transparent);border:1px solid color-mix(in srgb,var(--vf-admin-border) 70%,transparent)}.vf184-user-mini .vf184-avatar,.vf184-user-chip span{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:linear-gradient(135deg,var(--vf-admin-accent),var(--vf-admin-accent2));color:var(--vf-admin-button-text);font-weight:900}.vf184-user-mini b{display:block;font-size:12px}.vf184-user-mini small{display:block;margin-top:2px;color:var(--vf-admin-soft);font-size:9px;line-height:1.2}.vf184-nav{flex:1!important;overflow:auto!important;padding:12px 10px 16px!important}.vf184-nav-section{display:grid;gap:4px;margin-bottom:14px}.vf184-nav-section>span{padding:0 9px 5px;color:color-mix(in srgb,var(--vf-admin-soft) 70%,transparent);font-size:9px;font-weight:900;text-transform:uppercase;letter-spacing:1.3px}.vf184-nav button{display:flex!important;align-items:center!important;gap:10px!important;width:100%!important;min-height:40px!important;margin:0!important;padding:9px 11px!important;border:1px solid transparent!important;border-radius:11px!important;background:transparent!important;color:var(--vf-admin-soft)!important;text-align:left!important;font-size:11px!important;font-weight:760!important;transition:.18s ease!important}.vf184-nav button:hover{transform:translateX(3px);background:color-mix(in srgb,var(--vf-admin-accent) 11%,transparent)!important;border-color:color-mix(in srgb,var(--vf-admin-accent) 35%,transparent)!important}.vf184-nav button.on{box-shadow:0 10px 28px color-mix(in srgb,var(--vf-admin-accent) 22%,transparent)!important}.vf184-nav .vf159-nav-icon{width:22px!important;font-size:15px!important}.vf184-side-actions{display:grid;grid-template-columns:1fr auto;gap:8px;padding:13px;border-top:1px solid color-mix(in srgb,var(--vf-admin-border) 72%,transparent)}.vf184-side-actions button{min-height:40px;border-radius:11px;border:1px solid color-mix(in srgb,var(--vf-admin-border) 78%,transparent);font-weight:850;cursor:pointer}.vf184-pos-btn{background:linear-gradient(135deg,var(--vf-admin-accent),var(--vf-admin-accent2));color:var(--vf-admin-button-text)}.vf184-logout-btn{background:transparent;color:#fca5a5;padding:0 13px}.vf184-workspace{min-width:0;display:grid;grid-template-rows:72px minmax(0,1fr);height:100vh}.vf184-topbar{position:relative;z-index:15;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 24px;border-bottom:1px solid color-mix(in srgb,var(--vf-admin-border) 65%,transparent);background:color-mix(in srgb,var(--vf-admin-main) 84%,transparent);backdrop-filter:blur(20px)}.vf184-top-left,.vf184-top-actions{display:flex;align-items:center;gap:12px}.vf184-menu-toggle,.vf184-icon-btn{display:grid;place-items:center;width:39px;height:39px;border-radius:12px;border:1px solid color-mix(in srgb,var(--vf-admin-border) 80%,transparent);background:color-mix(in srgb,var(--vf-admin-card) 80%,transparent);color:var(--vf-admin-text);cursor:pointer;font-size:19px}.vf184-eyebrow{display:block;color:var(--vf-admin-accent);font-size:9px;font-weight:950;letter-spacing:1.4px}.vf184-topbar h2{margin:2px 0 0;font-size:19px;line-height:1.1}.vf184-live-pill{display:flex;align-items:center;gap:7px;padding:8px 11px;border-radius:999px;background:color-mix(in srgb,#22c55e 10%,transparent);border:1px solid color-mix(in srgb,#22c55e 36%,transparent);font-size:10px;font-weight:850;color:#86efac}.vf184-live-pill i{width:7px;height:7px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 5px rgba(34,197,94,.11)}.vf184-user-chip{display:flex;align-items:center;gap:8px;min-height:42px;padding:4px 10px 4px 5px;border-radius:13px;border:1px solid color-mix(in srgb,var(--vf-admin-border) 72%,transparent);background:color-mix(in srgb,var(--vf-admin-card) 80%,transparent);color:var(--vf-admin-text);cursor:pointer}.vf184-user-chip span{width:31px;height:31px;border-radius:9px}.vf184-user-chip b{max-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}.vf184-shell .main{width:auto!important;min-width:0!important;height:auto!important;overflow:auto!important;padding:24px!important;background:radial-gradient(circle at 92% 3%,color-mix(in srgb,var(--vf-admin-accent) 12%,transparent),transparent 28%),var(--vf-admin-main)!important}.vf184-page-enter{max-width:1580px;margin:0 auto;animation:vf184PageIn .2s ease}.vf184-page-enter>h1{margin:0 0 18px;font-size:28px;letter-spacing:-.7px}.vf184-shell .card{padding:18px!important;border:1px solid color-mix(in srgb,var(--vf-admin-border) 86%,transparent)!important;box-shadow:0 16px 42px rgba(0,0,0,.14)!important;backdrop-filter:blur(12px)}.vf184-shell .card h2{margin-top:0;font-size:17px}.vf184-shell .btn{min-height:39px;padding:8px 13px;font-weight:850;box-shadow:none}.vf184-shell .inp{min-height:40px}.vf184-shell .table{border-collapse:separate;border-spacing:0 5px}.vf184-shell .table th{padding:9px 10px;color:var(--vf-admin-soft);font-size:10px;text-transform:uppercase;letter-spacing:.5px;border:0}.vf184-shell .table td{padding:10px;background:color-mix(in srgb,var(--vf-admin-card) 62%,transparent);border-top:1px solid color-mix(in srgb,var(--vf-admin-border) 55%,transparent);border-bottom:1px solid color-mix(in srgb,var(--vf-admin-border) 55%,transparent)}.vf184-shell .table td:first-child{border-left:1px solid color-mix(in srgb,var(--vf-admin-border) 55%,transparent);border-radius:10px 0 0 10px}.vf184-shell .table td:last-child{border-right:1px solid color-mix(in srgb,var(--vf-admin-border) 55%,transparent);border-radius:0 10px 10px 0}.vf184-source-hero{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(270px,.7fr);gap:16px;align-items:stretch}.vf184-hero-main{position:relative;overflow:hidden;border:1px solid color-mix(in srgb,var(--vf-admin-accent) 48%,transparent)!important;background:linear-gradient(135deg,color-mix(in srgb,var(--vf-admin-accent) 17%,var(--vf-admin-card)),color-mix(in srgb,var(--vf-admin-accent2) 9%,var(--vf-admin-card)))!important}.vf184-hero-main:after{content:'URL';position:absolute;right:-12px;bottom:-32px;font-size:120px;font-weight:1000;color:color-mix(in srgb,var(--vf-admin-accent) 8%,transparent);pointer-events:none}.vf184-step-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px}.vf184-step{padding:10px;border-radius:12px;background:color-mix(in srgb,var(--vf-admin-main) 58%,transparent);border:1px solid color-mix(in srgb,var(--vf-admin-border) 55%,transparent);font-size:11px}.vf184-step b{display:block;color:var(--vf-admin-accent);font-size:18px}.vf184-url-grid{display:grid;grid-template-columns:minmax(180px,.65fr) minmax(260px,1.35fr) minmax(180px,.6fr) 115px;gap:10px;align-items:end}.vf184-url-grid label{font-size:11px;font-weight:800}.vf184-url-grid input,.vf184-url-grid select{width:100%;margin-top:5px}.vf184-source-status-grid{display:grid;grid-template-columns:repeat(4,minmax(120px,1fr));gap:10px}.vf184-source-stat{padding:12px;border-radius:13px;background:color-mix(in srgb,var(--vf-admin-main) 52%,transparent);border:1px solid color-mix(in srgb,var(--vf-admin-border) 55%,transparent)}.vf184-source-stat small{display:block;color:var(--vf-admin-soft);font-size:9px;text-transform:uppercase}.vf184-source-stat b{display:block;margin-top:5px;font-size:17px}.vf184-source-card{position:relative}.vf184-source-card.active{border-left:4px solid #22c55e!important}.vf184-source-card.pending{border-left:4px solid #f59e0b!important}.vf184-source-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.vf184-source-url{display:block;max-width:760px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--vf-admin-soft);font-size:10px}.vf184-live-overlay{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(1,6,17,.82);backdrop-filter:blur(8px)}.vf184-live-window{width:min(1440px,98vw);height:min(900px,95vh);display:grid;grid-template-rows:auto minmax(0,1fr) auto;border-radius:20px;overflow:hidden;border:1px solid color-mix(in srgb,var(--vf-admin-accent) 55%,#334155);background:var(--vf-admin-main);box-shadow:0 30px 90px rgba(0,0,0,.55)}.vf184-live-head{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:14px 18px;border-bottom:1px solid var(--vf-admin-border);background:color-mix(in srgb,var(--vf-admin-card) 85%,transparent)}.vf184-live-head h2{margin:2px 0 0;font-size:18px}.vf184-live-body{min-height:0;display:grid;grid-template-columns:minmax(0,1.45fr) minmax(340px,.75fr);gap:0}.vf184-live-browser{min-width:0;display:grid;grid-template-rows:auto minmax(0,1fr);border-right:1px solid var(--vf-admin-border)}.vf184-browser-bar{display:flex;gap:8px;align-items:center;padding:9px 12px;background:#0b1220;color:#cbd5e1;font-size:10px}.vf184-browser-bar span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vf184-live-frame{width:100%;height:100%;border:0;background:#fff}.vf184-live-results{overflow:auto;padding:14px}.vf184-live-result-card{display:grid;grid-template-columns:minmax(120px,1fr) repeat(3,58px);gap:8px;align-items:center;padding:11px;margin-bottom:9px;border-radius:13px;border:1px solid color-mix(in srgb,#22c55e 35%,var(--vf-admin-border));background:color-mix(in srgb,#22c55e 7%,var(--vf-admin-card))}.vf184-live-ball{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,var(--vf-admin-accent),var(--vf-admin-accent2));color:#fff;font-size:18px;font-weight:950}.vf184-live-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;border-top:1px solid var(--vf-admin-border);background:color-mix(in srgb,var(--vf-admin-card) 85%,transparent)}.vf184-result-toolbar{display:grid;grid-template-columns:minmax(220px,1fr) auto auto;gap:9px;align-items:end}.vf184-results-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}.vf184-result-kpi{padding:14px;border-radius:15px;border:1px solid color-mix(in srgb,var(--vf-admin-border) 65%,transparent);background:color-mix(in srgb,var(--vf-admin-card) 82%,transparent)}.vf184-result-kpi small{color:var(--vf-admin-soft);font-size:9px;text-transform:uppercase}.vf184-result-kpi b{display:block;margin-top:4px;font-size:22px}.vf184-sidebar-collapsed .vf184-shell{grid-template-columns:78px minmax(0,1fr)!important}.vf184-sidebar-collapsed .vf184-side-brand .brand,.vf184-sidebar-collapsed .vf184-user-mini div,.vf184-sidebar-collapsed .vf184-nav-section>span,.vf184-sidebar-collapsed .vf159-nav-label,.vf184-sidebar-collapsed .vf184-pos-btn{display:none!important}.vf184-sidebar-collapsed .vf184-side-brand{padding:18px 12px}.vf184-sidebar-collapsed .vf184-user-mini{justify-content:center;padding:8px}.vf184-sidebar-collapsed .vf184-nav button{justify-content:center!important;padding:9px!important}.vf184-sidebar-collapsed .vf184-side-actions{grid-template-columns:1fr}.vf184-sidebar-collapsed .vf184-logout-btn{font-size:0}.vf184-sidebar-collapsed .vf184-logout-btn:after{content:'↪';font-size:18px}@keyframes vf184PageIn{from{opacity:.25;transform:translateY(4px)}to{opacity:1;transform:none}}
@media(max-width:1050px){.vf184-live-body{grid-template-columns:1fr}.vf184-live-browser{border-right:0;border-bottom:1px solid var(--vf-admin-border);min-height:48vh}.vf184-live-results{max-height:35vh}.vf184-source-hero{grid-template-columns:1fr}.vf184-url-grid{grid-template-columns:1fr 1fr}.vf184-source-status-grid,.vf184-results-kpis{grid-template-columns:1fr 1fr}}
@media(max-width:760px){body.vf-role-designed{overflow:auto}.vf184-shell{display:block!important;height:auto!important;min-height:100vh!important}.vf184-sidebar{height:auto!important;max-height:none!important}.vf184-side-brand{display:none}.vf184-nav{display:flex!important;overflow-x:auto!important;padding:8px!important}.vf184-nav-section{display:flex!important;margin:0!important}.vf184-nav-section>span{display:none}.vf184-nav button{width:auto!important;min-width:52px!important}.vf184-nav .vf159-nav-label{display:none}.vf184-side-actions{display:none}.vf184-workspace{height:auto;display:block}.vf184-topbar{position:sticky;top:0;height:64px;padding:0 12px}.vf184-live-pill,.vf184-user-chip b{display:none}.vf184-shell .main{min-height:calc(100vh - 64px)!important;padding:14px!important}.vf184-url-grid,.vf184-result-toolbar{grid-template-columns:1fr}.vf184-step-row{grid-template-columns:1fr}.vf184-source-status-grid,.vf184-results-kpis{grid-template-columns:1fr 1fr}.vf184-sidebar-collapsed .vf184-shell{display:block!important}.vf184-live-overlay{padding:0}.vf184-live-window{width:100vw;height:100vh;border-radius:0}.vf184-live-result-card{grid-template-columns:1fr repeat(3,48px)}}
`;document.head.appendChild(style)}

function vf183SourceEditorHtml(prefix,s={},lotteries=[]){const type=String(s.type||'web'),m={...vf183SourceDefaults(type),...(s.mapping||{})},v=s.validation||{},simple=s.simpleMode!==false&&['web','xml'].includes(type);const lotOpts='<option value="">Detectar todas las loterías de la página</option>'+lotteries.map(l=>`<option value="${l.id}" ${Number(s.lotteryId)===Number(l.id)?'selected':''}>${vf152Esc(l.name)}</option>`).join('');return `<div class="vf184-url-grid"><label>Nombre de la fuente<input id="${prefix}name" class="inp" value="${vf152Esc(s.name||'')}" placeholder="Ej.: Resultados oficiales"></label><label>Enlace de la página<input id="${prefix}url" class="inp" value="${vf152Esc(s.url||'')}" placeholder="https://pagina.com/resultados"></label><label>Lotería<select id="${prefix}lottery" class="inp">${lotOpts}</select></label><label>Actualizar cada<input id="${prefix}liveRefreshSeconds" class="inp" type="number" min="10" max="300" value="${Number(s.liveRefreshSeconds||20)}"></label></div><div class="row" style="margin-top:10px"><label><input id="${prefix}simpleMode" type="checkbox" ${simple?'checked':''}> <b>Lectura automática sencilla</b></label><label>Tipo <select id="${prefix}type" class="inp" onchange="vf183ApplySourceDefaults('${prefix}')"><option value="web" ${type==='web'?'selected':''}>Página Web / HTML</option><option value="xml" ${type==='xml'?'selected':''}>XML</option><option value="json" ${type==='json'?'selected':''}>JSON</option><option value="csv" ${type==='csv'?'selected':''}>CSV</option><option value="dgii-rd" ${type==='dgii-rd'?'selected':''}>API RD configurada</option></select></label><label>Prioridad <input id="${prefix}priority" class="inp" type="number" min="1" value="${Number(s.priority||1)}" style="width:90px"></label></div><details style="margin-top:12px"><summary><b>Opciones avanzadas de lectura</b> — solo cuando la detección automática no encuentre correctamente los números</summary><div class="vf183-source-grid" style="margin-top:12px"><label>Ruta de filas JSON<input id="${prefix}rowsPath" class="inp" value="${vf152Esc(m.rowsPath||'')}" placeholder="data.resultados"></label><label>Selector/fila HTML o XML<input id="${prefix}rowSelector" class="inp" value="${vf152Esc(m.rowSelector||'')}" placeholder=".resultado o resultado"></label><label class="vf183-source-wide">Patrón regex de cada fila<input id="${prefix}rowPattern" class="inp" value="${vf152Esc(m.rowPattern||'')}" placeholder="Opcional"></label><label>Campo/selector lotería<input id="${prefix}mapLottery" class="inp" value="${vf152Esc(m.lottery||'')}"></label><label>Campo/selector fecha<input id="${prefix}mapDate" class="inp" value="${vf152Esc(m.date||'')}"></label><label>Campo/selector hora<input id="${prefix}mapTime" class="inp" value="${vf152Esc(m.time||'')}"></label><label>Primer premio<input id="${prefix}mapFirst" class="inp" value="${vf152Esc(m.first||'')}"></label><label>Segundo premio<input id="${prefix}mapSecond" class="inp" value="${vf152Esc(m.second||'')}"></label><label>Tercer premio<input id="${prefix}mapThird" class="inp" value="${vf152Esc(m.third||'')}"></label><label>Nombre del sorteo<input id="${prefix}mapDraw" class="inp" value="${vf152Esc(m.drawName||'')}"></label><label>Formato fecha<select id="${prefix}dateFormat" class="inp"><option value="auto" ${(v.dateFormat||'auto')==='auto'?'selected':''}>Automático</option><option value="dmy" ${v.dateFormat==='dmy'?'selected':''}>Día/Mes/Año</option><option value="mdy" ${v.dateFormat==='mdy'?'selected':''}>Mes/Día/Año</option><option value="ymd" ${v.dateFormat==='ymd'?'selected':''}>Año-Mes-Día</option></select></label><label>Máximo días anteriores<input id="${prefix}maxAge" class="inp" type="number" min="0" max="365" value="${Number(v.maxAgeDays??10)}"></label><label>Margen hora futura (min)<input id="${prefix}futureGrace" class="inp" type="number" min="0" max="180" value="${Number(v.futureGraceMinutes??10)}"></label><label><input id="${prefix}requireThree" type="checkbox" ${v.requireThreeNumbers!==false?'checked':''}> Exigir 3 números</label><label><input id="${prefix}requireTime" type="checkbox" ${v.requireTime===true?'checked':''}> Exigir hora</label><label><input id="${prefix}allowFallback" type="checkbox" ${simple||v.allowServerDateFallback===true?'checked':''}> Usar fecha actual si no aparece</label><label class="vf183-source-wide">Palabras bloqueadas<textarea id="${prefix}blockedWords" class="inp" rows="2">${vf152Esc((v.blockedWords||[]).join(', '))}</textarea></label></div></details>`}
function vf183ReadSource(prefix){const type=document.getElementById(prefix+'type')?.value||'web',simpleMode=!!document.getElementById(prefix+'simpleMode')?.checked;let url=document.getElementById(prefix+'url')?.value?.trim()||'';if(type==='dgii-rd'&&!url)url='https://pptonanntevatndjyzmk.supabase.co/functions/v1/loterias-api/latest';return {name:document.getElementById(prefix+'name')?.value?.trim()||'',type,url,priority:Number(document.getElementById(prefix+'priority')?.value||1),lotteryId:Number(document.getElementById(prefix+'lottery')?.value||0)||null,autoCreateLotteries:true,simpleMode,liveRefreshSeconds:Number(document.getElementById(prefix+'liveRefreshSeconds')?.value||20),mapping:{rowsPath:document.getElementById(prefix+'rowsPath')?.value?.trim()||'',rowSelector:document.getElementById(prefix+'rowSelector')?.value?.trim()||'',rowPattern:document.getElementById(prefix+'rowPattern')?.value?.trim()||'',lottery:document.getElementById(prefix+'mapLottery')?.value?.trim()||'',date:document.getElementById(prefix+'mapDate')?.value?.trim()||'',time:document.getElementById(prefix+'mapTime')?.value?.trim()||'',first:document.getElementById(prefix+'mapFirst')?.value?.trim()||'',second:document.getElementById(prefix+'mapSecond')?.value?.trim()||'',third:document.getElementById(prefix+'mapThird')?.value?.trim()||'',drawName:document.getElementById(prefix+'mapDraw')?.value?.trim()||''},validation:{dateFormat:document.getElementById(prefix+'dateFormat')?.value||'auto',maxAgeDays:Number(document.getElementById(prefix+'maxAge')?.value||10),futureGraceMinutes:Number(document.getElementById(prefix+'futureGrace')?.value||10),requireThreeNumbers:document.getElementById(prefix+'requireThree')?.checked!==false,requireTime:!!document.getElementById(prefix+'requireTime')?.checked,allowServerDateFallback:simpleMode||!!document.getElementById(prefix+'allowFallback')?.checked,allowFutureDate:false,blockedWords:String(document.getElementById(prefix+'blockedWords')?.value||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean)}}}
function vf183ValidateSourceDraft(d){if(!d.name)return 'Escriba el nombre de la fuente';if(d.type!=='dgii-rd'&&!/^https?:\/\//i.test(d.url||''))return 'Pegue un enlace completo que comience con http:// o https://';if(d.simpleMode)return '';if(d.type!=='dgii-rd'&&!d.mapping.first)return 'Indique cómo encontrar el primer número en Opciones avanzadas';if(d.type!=='dgii-rd'&&!d.mapping.date&&!d.validation.allowServerDateFallback)return 'Indique cómo encontrar la fecha o active la fecha actual';return ''}
function vf184SourceFromState(id){return (state.data?.resultSources||[]).find(x=>String(x.id)===String(id))||null}
function vf184OpenLiveSourceLegacyV184(mode='new',prefix='fs',id=''){if(!isSuperAdmin())return alert('Solo el Master puede confirmar fuentes');let draft=mode==='existing'?(document.getElementById(prefix+'url')?vf183ReadSource(prefix):vf184SourceFromState(id)):vf183ReadSource(prefix);if(!draft)return alert('Fuente no encontrada');draft={...draft,simpleMode:draft.simpleMode!==false,validation:{...(draft.validation||{}),allowServerDateFallback:draft.simpleMode!==false||draft.validation?.allowServerDateFallback}};const err=vf183ValidateSourceDraft(draft);if(err)return alert(err);vf184CloseLiveSource();state.vf184LiveSource={mode,prefix,id,draft,response:null,loading:true};const host=vf156EnsureBodyHost('vf184LiveSourceHost');host.innerHTML=vf184LiveSourceHtml();document.body.classList.add('vf155-modal-open');vf184RefreshLiveSource();state.vf184LiveTimer=setInterval(vf184RefreshLiveSource,Math.max(10,Number(draft.liveRefreshSeconds||20))*1000)}
function vf184LiveSourceHtmlLegacyV184(){const x=state.vf184LiveSource||{},r=x.response||{},c=r.candidates||[],bad=r.rejected||[];return `<div class="vf184-live-overlay" onclick="if(event.target===this)vf184CloseLiveSource()"><div class="vf184-live-window"><div class="vf184-live-head"><div><span class="vf184-eyebrow">VERIFICACIÓN DESDE URL</span><h2>${vf152Esc(x.draft?.name||'Fuente en vivo')}</h2></div><div class="row"><span class="vf184-live-pill"><i></i>${x.loading?'Conectando':'Actualización automática'}</span><button class="vf184-icon-btn" onclick="vf184RefreshLiveSource()">↻</button><button class="vf184-icon-btn" onclick="vf184CloseLiveSource()">×</button></div></div><div class="vf184-live-body"><section class="vf184-live-browser"><div class="vf184-browser-bar"><b>● ● ●</b><span>${vf152Esc(x.draft?.url||'')}</span><small>${r.fetchedAt?fmtDt(r.fetchedAt):'Cargando…'}</small></div><iframe id="vf184LiveFrame" class="vf184-live-frame" sandbox></iframe></section><aside class="vf184-live-results"><h3 style="margin-top:0">Números detectados</h3><p class="small">Compare estos premios con la página visible a la izquierda antes de confirmarlos.</p>${c.map(y=>`<div class="vf184-live-result-card"><div><b>${vf152Esc(y.lottery||y.lotteryId||'Lotería')}</b><small style="display:block">${vf152Esc(y.date||'')} ${vf152Esc(y.drawTime||'')}</small></div><span class="vf184-live-ball">${vf152Esc(y.first||'—')}</span><span class="vf184-live-ball">${vf152Esc(y.second||'—')}</span><span class="vf184-live-ball">${vf152Esc(y.third||'—')}</span></div>`).join('')||`<div class="card" style="border-color:#f59e0b!important"><b>${x.loading?'Buscando resultados…':'No se detectaron números automáticamente'}</b><p class="small">Seleccione una lotería fija o abra Opciones avanzadas para indicar dónde están los premios.</p></div>`}${bad.length?`<details><summary class="small">Contenido bloqueado (${bad.length})</summary>${bad.slice(0,12).map(z=>`<p class="small" style="color:#fca5a5">${vf152Esc(z.reason||'Bloqueado')}</p>`).join('')}</details>`:''}</aside></div><div class="vf184-live-foot"><div><b>${c.length} resultado(s) listo(s)</b><small style="display:block;color:var(--vf-admin-soft)">La página se actualiza cada ${Number(x.draft?.liveRefreshSeconds||20)} segundos.</small></div><div class="row"><button class="btn ghost" onclick="vf184CloseLiveSource()">Cancelar</button><button class="btn" ${c.length?'':'disabled'} onclick="vf184ConfirmLiveSource()">✓ Confirmar números y activar</button></div></div></div></div>`}
async function vf184RefreshLiveSourceLegacyV184(){const x=state.vf184LiveSource;if(!x||x.refreshing)return;x.refreshing=true;x.loading=!x.response;try{const r=await api('/api/result-sources/live-view',{method:'POST',body:JSON.stringify({url:x.draft.url,draft:x.draft})});if(!r.ok){x.error=r.message||'No se pudo abrir';x.response={candidates:[],rejected:[{reason:x.error}]}}else{x.response=r;x.error=''}x.loading=false;const host=document.getElementById('vf184LiveSourceHost');if(host)host.innerHTML=vf184LiveSourceHtml();const frame=document.getElementById('vf184LiveFrame');if(frame&&x.response?.html)frame.srcdoc=x.response.html}catch(e){x.error=e.message||String(e)}finally{x.refreshing=false}}
function vf184CloseLiveSource(){clearInterval(state.vf184LiveTimer);state.vf184LiveTimer=null;state.vf184LiveSource=null;vf156CloseModal('vf184LiveSourceHost')}
async function vf184ConfirmLiveSourceLegacyV184(){const x=state.vf184LiveSource;if(!x)return;if(!(x.response?.candidates||[]).length)return alert('No hay números detectados para confirmar');const previewPath=x.mode==='existing'?'/api/result-sources/'+encodeURIComponent(x.id)+'/preview':'/api/result-sources/preview';const p=await api(previewPath,{method:'POST',body:JSON.stringify(x.draft)});if(!p.ok)return alert(p.message||'La página cambió o no pudo verificarse');if(!(p.candidates||[]).length)return alert('La verificación final no encontró resultados válidos');let r;if(x.mode==='existing')r=await api('/api/result-sources/'+encodeURIComponent(x.id)+'/accept-preview',{method:'POST',body:JSON.stringify({patch:x.draft,previewToken:p.previewToken})});else r=await api('/api/result-sources',{method:'POST',body:JSON.stringify({...x.draft,previewToken:p.previewToken})});if(!r.ok)return alert(r.message||'No se pudo activar la fuente');const sync=r.sync||{};vf184CloseLiveSource();alert(`Fuente confirmada y activa\nNuevos: ${Number(sync.imported||0)}\nRevisión pendiente: ${Number(sync.conflicts||0)}\nBloqueados: ${Number(sync.rejected||0)}`);await refresh()}
function tableSourceActions(sources,lotteries){if(!sources?.length)return '<p class="small">Todavía no hay fuentes. Pegue un enlace arriba para agregar la primera.</p>';return `<div class="source-admin-list">${sources.map(s=>`<article class="card vf184-source-card ${s.active?'active':'pending'}"><div class="vf184-source-head"><div><span class="vf184-eyebrow">${s.active?'FUENTE ACTIVA':'PENDIENTE DE CONFIRMACIÓN'}</span><h3 style="margin:4px 0">${vf152Esc(s.name)}</h3><span class="vf184-source-url">${vf152Esc(s.url||'API configurada')}</span></div><span class="vf183-chip" style="color:${s.lastStatus==='OK'?'#22c55e':s.lastStatus==='CONFLICTO'?'#f59e0b':'var(--vf-admin-soft)'}">${vf152Esc(s.lastStatus||'SIN EJECUTAR')}</span></div><div class="vf184-source-status-grid" style="margin:12px 0"><div class="vf184-source-stat"><small>Última lectura</small><b style="font-size:12px">${s.lastRunAt?fmtDt(s.lastRunAt):'Nunca'}</b></div><div class="vf184-source-stat"><small>Nuevos</small><b>${Number(s.lastImported||0)}</b></div><div class="vf184-source-stat"><small>Revisión pendiente</small><b>${Number(s.lastConflicts||0)}</b></div><div class="vf184-source-stat"><small>Bloqueados</small><b>${Number(s.lastRejected||0)}</b></div></div><details><summary><b>Editar enlace y configuración</b></summary><div style="margin-top:12px">${vf183SourceEditorHtml('src_'+s.id+'_',s,lotteries)}</div></details><div class="row" style="margin-top:12px"><button class="btn" onclick="vf184OpenLiveSource('existing','src_${s.id}_','${s.id}')">◉ Ver en vivo y confirmar</button><button class="btn ghost" onclick="syncExistingSource('${s.id}')">↻ Sincronizar ahora</button><button class="btn ghost" onclick="saveExistingSource('${s.id}')">Guardar cambios</button><button class="btn danger" onclick="deleteSource('${s.id}')">Eliminar</button></div></article>`).join('')}</div>`}
function vf183SourcesHtml(d){const today=adminToday();if(state.resultFilterDates===undefined)state.resultFilterDates=[today];const rows=resultsViewList(d.results||[],80),seconds=Number(d.settings?.autoImportEverySeconds||30);return `<h1>Fuentes de resultados en vivo</h1><section class="vf184-source-hero"><div class="card vf184-hero-main"><span class="vf184-eyebrow">MODO SENCILLO</span><h2 style="font-size:24px;margin:5px 0">Pegue una URL, mire la página y confirme los premios</h2><p>El sistema abre la página dentro del panel, detecta los números y los mantiene sincronizados. Los resultados diferentes pasan a Revisión pendiente.</p><div class="vf184-step-row"><div class="vf184-step"><b>1</b>Pegar enlace</div><div class="vf184-step"><b>2</b>Ver página en vivo</div><div class="vf184-step"><b>3</b>Confirmar números</div></div></div><div class="card"><h2>Sincronización automática</h2><label><input id="vf183AutoSyncEnabled" type="checkbox" ${d.settings?.resultAutoSyncEnabled!==false?'checked':''}> Activada</label><label style="display:block;margin-top:10px">Cada <input id="vf183AutoSyncSeconds" class="inp" type="number" min="15" max="3600" value="${seconds}" style="width:105px"> segundos</label><button class="btn" style="margin-top:10px" onclick="vf183SaveResultSyncSettings()">Guardar frecuencia</button><p class="small">Última: ${d.settings?.lastResultSyncAt?fmtDt(d.settings.lastResultSyncAt):'Sin registro'}</p></div></section><div class="card" style="margin-top:16px"><h2>Agregar enlace de resultados</h2>${vf183SourceEditorHtml('fs',{type:'web',simpleMode:true,liveRefreshSeconds:20,validation:{allowServerDateFallback:true,requireThreeNumbers:true}},d.lotteries||[])}<div class="row" style="margin-top:14px"><button class="btn" onclick="vf184OpenLiveSource('new','fs','')">◉ Ver página en vivo y detectar</button><button class="btn ghost" onclick="saveSource()">Guardar como borrador</button><button class="btn ghost" onclick="importSources()">↻ Sincronizar todas</button></div></div><div class="card"><h2>Enlaces configurados</h2>${tableSourceActions(d.resultSources||[],d.lotteries||[])}</div><div class="card"><h2>Resultados recibidos</h2>${resultFilterBarHtml()}<div class="vf155-table-scroll"><table class="table"><tr><th>Lotería</th><th>Fecha</th><th>Hora</th><th>1ro</th><th>2do</th><th>3ro</th><th>Fuente</th></tr>${rows.map(r=>`<tr><td><b>${vf152Esc(r.lottery||r.lotteryId)}</b></td><td>${vf152Esc(r.date)}</td><td>${vf152Esc(formatAdminClock12(r.drawTime))}</td><td><b>${vf152Esc(r.first)}</b></td><td>${vf152Esc(r.second||'—')}</td><td>${vf152Esc(r.third||'—')}</td><td>${resultSourceBadge(r)}</td></tr>`).join('')||'<tr><td colspan="7">Sin resultados.</td></tr>'}</table></div></div>`}
function vf183ResultsHtml(d){const today=adminToday();if(state.resultFilterDates===undefined)state.resultFilterDates=[today];const rows=resultsViewList(d.results||[],120),sources=d.resultSources||[],pending=(d.resultConflicts||[]).length;return `<h1>Resultados y confirmación de premios</h1><div class="vf184-results-kpis"><div class="vf184-result-kpi"><small>Resultados visibles</small><b>${rows.length}</b></div><div class="vf184-result-kpi"><small>Fuentes activas</small><b>${sources.filter(x=>x.active).length}</b></div><div class="vf184-result-kpi"><small>Revisión pendiente</small><b style="color:${pending?'#f59e0b':'#22c55e'}">${pending}</b></div><div class="vf184-result-kpi"><small>Última sincronización</small><b style="font-size:12px">${d.settings?.lastResultSyncAt?fmtDt(d.settings.lastResultSyncAt):'Nunca'}</b></div></div>${vf183ResultReviewHtml(d)}<div class="card"><h2>Ver resultados directamente desde una URL</h2><div class="vf184-result-toolbar"><label>Fuente<select id="vf184ResultLiveSource" class="inp"><option value="">Seleccione un enlace</option>${sources.map(s=>`<option value="${s.id}">${vf152Esc(s.name)}</option>`).join('')}</select></label><button class="btn" onclick="const id=document.getElementById('vf184ResultLiveSource').value;if(!id)return alert('Seleccione una fuente');vf184OpenLiveSource('existing','src_'+id+'_',id)">◉ Abrir en vivo</button><button class="btn ghost" onclick="go('fuentes')">Administrar enlaces</button></div></div>${resultFilterBarHtml()}<div class="card"><h2>Registrar resultado manual</h2><div class="row"><select id="rlottery" class="inp">${(d.lotteries||[]).map(l=>`<option value="${l.id}">${vf152Esc(l.name)}</option>`).join('')}</select><input id="rdate" class="inp multi-date" type="date" data-multi-date value="${today}"><input id="r1" class="inp" placeholder="1ro"><input id="r2" class="inp" placeholder="2do"><input id="r3" class="inp" placeholder="3ro"><input id="r4" class="inp" placeholder="4to"><button class="btn" onclick="saveResult()">Guardar manual</button></div></div><div class="card"><h2>Resultados confirmados</h2><div class="vf155-table-scroll"><table class="table"><tr><th>Fecha</th><th>Lotería</th><th>Hora</th><th>1ro</th><th>2do</th><th>3ro</th><th>4to</th><th>Fuente</th><th>Acción</th></tr>${rows.map(r=>{const manual=String(r.source||'manual').toLowerCase()==='manual';return `<tr><td>${vf152Esc(r.date||'')}</td><td><b>${vf152Esc(r.lottery||r.lotteryId||'')}</b></td><td>${vf152Esc(formatAdminClock12(r.drawTime))}</td><td><b>${vf152Esc(r.first||'—')}</b></td><td>${vf152Esc(r.second||'—')}</td><td>${vf152Esc(r.third||'—')}</td><td>${vf152Esc(r.fourth||'—')}</td><td>${resultSourceBadge(r)}</td><td>${manual?`<button class="btn smallbtn danger" onclick="vf155DeleteManualResult(${r.id})">Eliminar</button>`:'<span class="small">Protegido</span>'}</td></tr>`}).join('')||'<tr><td colspan="9">Sin resultados.</td></tr>'}</table></div></div>`}
window.vf184OpenLiveSource=vf184OpenLiveSource;window.vf184RefreshLiveSource=vf184RefreshLiveSource;window.vf184CloseLiveSource=vf184CloseLiveSource;window.vf184ConfirmLiveSource=vf184ConfirmLiveSource;window.vf184ToggleSidebar=vf184ToggleSidebar;
// ==================== FIN LIZLOTTERY V5 · V184 ====================


// ==================== LIZLOTTERY V5 · V185 UI ====================
function adminBrandHtml(){const d=vf183ActiveAdminDesign();const logo=d.logoUrl?`<img class="vf183-brand-logo" src="${vf152Esc(d.logoUrl)}" alt="Logo">`:'';return `<div class="brand vf185-brand">${logo}<div class="vf183-brand-title">${vf152Esc(d.logoText||'LIZLOTTERY')}</div><span class="vf185-brand-sub">Plataforma de gestión · V187</span><div class="vf185-brand-role">${isSuperAdmin()?'ADMINISTRADOR MASTER':'PANEL SUBADMINISTRADOR'}</div></div>`}
function vf185EnsureUiFixes(){if(document.getElementById('vf185-ui-fixes'))return;const style=document.createElement('style');style.id='vf185-ui-fixes';style.textContent=`
body.vf-role-designed .vf184-nav button{min-height:43px!important;padding:9px 12px!important;gap:10px!important;font-size:14px!important;border-radius:11px!important}
body.vf-role-designed .vf184-nav .vf159-nav-icon{font-size:19px!important;line-height:1!important;min-width:24px!important;text-align:center}
body.vf-role-designed .vf184-nav .vf159-nav-label{font-size:13px!important;line-height:1.15!important;font-weight:800!important;letter-spacing:0!important}
body.vf-role-designed .vf184-nav-section>span{font-size:9px!important;color:var(--vf-admin-soft)!important;opacity:.72}
.vf185-brand .vf183-brand-title{font-size:13px!important;line-height:1.1!important;letter-spacing:.25px!important}.vf185-brand-sub{display:block;font-size:9px!important;line-height:1.2;color:var(--vf-admin-soft);opacity:.72;margin-top:3px}.vf185-brand-role{font-size:9px!important;line-height:1.15;margin-top:4px;color:var(--vf-admin-accent);font-weight:800}.vf184-user-mini b{font-size:12px!important}.vf184-user-mini small{font-size:9px!important}.vf184-side-actions{padding:8px 10px!important}.vf184-pos-btn,.vf184-logout-btn{min-height:32px!important;padding:6px 9px!important;font-size:10px!important;border-radius:9px!important}
body.vf-role-designed .vf184-topbar,body.vf-role-designed .vf184-side-actions{background:color-mix(in srgb,var(--vf-admin-card) 94%,var(--vf-admin-main))!important;border-color:var(--vf-admin-border)!important}body.vf-role-designed .vf184-workspace,body.vf-role-designed .vf184-shell{background:var(--vf-admin-main)!important}body.vf-role-designed h1,body.vf-role-designed h2,body.vf-role-designed h3,body.vf-role-designed h4,body.vf-role-designed .table td,body.vf-role-designed .table th{color:var(--vf-admin-text)!important}body.vf-role-designed .small,body.vf-role-designed small,body.vf-role-designed p{color:color-mix(in srgb,var(--vf-admin-text) 78%,var(--vf-admin-soft))!important}body.vf-role-designed .table th{background:color-mix(in srgb,var(--vf-admin-side) 78%,var(--vf-admin-card))!important;border-color:var(--vf-admin-border)!important}body.vf-role-designed .table td{background:color-mix(in srgb,var(--vf-admin-card) 90%,transparent)!important;border-color:color-mix(in srgb,var(--vf-admin-border) 72%,transparent)!important}body.vf-role-designed details,body.vf-role-designed summary{border-color:var(--vf-admin-border)!important;color:var(--vf-admin-text)!important}body.vf-role-designed .vf184-result-kpi,body.vf-role-designed .vf184-source-stat,body.vf-role-designed .vf184-step,body.vf-role-designed .vf184-live-head,body.vf-role-designed .vf184-live-foot,body.vf-role-designed .vf184-browser-bar{background:color-mix(in srgb,var(--vf-admin-card) 92%,var(--vf-admin-main))!important;border-color:var(--vf-admin-border)!important;color:var(--vf-admin-text)!important}
.vf185-live-candidate{display:grid;grid-template-columns:26px minmax(150px,1.3fr) 115px 88px repeat(3,66px);gap:7px;align-items:end;padding:10px;margin-bottom:9px;border:1px solid var(--vf-admin-border);border-radius:13px;background:color-mix(in srgb,var(--vf-admin-card) 94%,transparent)}.vf185-live-candidate label{font-size:9px;color:var(--vf-admin-soft)}.vf185-live-candidate .inp{height:38px!important;padding:7px!important}.vf185-live-check{align-self:center}.vf185-live-evidence{grid-column:2/-1;font-size:10px;color:var(--vf-admin-soft);white-space:normal;overflow-wrap:anywhere}.vf185-clean-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px}.vf185-clean-option{display:flex;gap:9px;padding:10px;border:1px solid var(--vf-admin-border);border-radius:11px;background:color-mix(in srgb,var(--vf-admin-card) 88%,transparent)}.vf185-clean-option span{display:block}.vf185-analysis-findings{max-height:260px;overflow:auto}.vf185-analysis-row{padding:7px 8px;border-bottom:1px solid color-mix(in srgb,var(--vf-admin-border) 65%,transparent);font-size:12px}.vf185-analysis-row.error{color:#fca5a5}.vf185-analysis-row.warning{color:#fde68a}.vf185-confirm-box{margin-top:12px;padding:12px;border:2px solid #ef4444;border-radius:13px;background:color-mix(in srgb,#7f1d1d 28%,var(--vf-admin-card))}
@media(max-width:1100px){.vf185-live-candidate{grid-template-columns:26px 1fr 1fr repeat(3,58px)}.vf185-live-candidate .vf185-date{grid-column:2/4}.vf185-live-candidate .vf185-time{grid-column:4/7}}@media(max-width:760px){.vf185-live-candidate{grid-template-columns:26px 1fr 1fr 1fr}.vf185-live-candidate .vf185-lottery{grid-column:2/5}.vf185-live-candidate .vf185-date{grid-column:2/4}.vf185-live-candidate .vf185-time{grid-column:4/5}.vf185-live-evidence{grid-column:1/-1}}
`;document.head.appendChild(style)}
vf185EnsureUiFixes();

function vf185CandidateEditor(y,i){const lots=state.data?.lotteries||[],lotteryId=Number(y.lotteryId||0);return `<div class="vf185-live-candidate" data-index="${i}"><input class="vf185-live-check" id="vf185CandSelected_${i}" type="checkbox" checked title="Confirmar este resultado"><label class="vf185-lottery">Lotería<select id="vf185CandLottery_${i}" class="inp"><option value="">Seleccione</option>${lots.map(l=>`<option value="${l.id}" ${Number(l.id)===lotteryId?'selected':''}>${vf152Esc(l.name)}</option>`).join('')}</select></label><label class="vf185-date">Fecha<input id="vf185CandDate_${i}" class="inp" type="date" value="${vf152Esc(y.date||adminToday())}"></label><label class="vf185-time">Hora<input id="vf185CandTime_${i}" class="inp" type="time" value="${vf152Esc(y.drawTime||'')}"></label><label>1ro<input id="vf185CandFirst_${i}" class="inp" inputmode="numeric" maxlength="2" value="${vf152Esc(y.first||'')}"></label><label>2do<input id="vf185CandSecond_${i}" class="inp" inputmode="numeric" maxlength="2" value="${vf152Esc(y.second||'')}"></label><label>3ro<input id="vf185CandThird_${i}" class="inp" inputmode="numeric" maxlength="2" value="${vf152Esc(y.third||'')}"></label><div class="vf185-live-evidence">${y.method?`Detección: ${vf152Esc(y.method)}${y.confidence?` · confianza ${Number(y.confidence)}`:''}<br>`:''}${vf152Esc(y.evidence||'Puede corregir los premios comparándolos con la página de la izquierda.')}</div></div>`}
function vf184LiveSourceHtml(){const x=state.vf184LiveSource||{},r=x.response||{},c=r.candidates||[],bad=r.rejected||[];return `<div class="vf184-live-overlay" onclick="if(event.target===this)vf184CloseLiveSource()"><div class="vf184-live-window"><div class="vf184-live-head"><div><span class="vf184-eyebrow">VERIFICACIÓN DESDE URL · V187</span><h2>${vf152Esc(x.draft?.name||'Fuente en vivo')}</h2></div><div class="row"><span class="vf184-live-pill"><i></i>${x.loading?'Conectando':c.length?'Vista congelada para confirmar':'Buscando premios'}</span><button class="vf184-icon-btn" onclick="vf184RefreshLiveSource()" title="Actualizar página">↻</button><button class="vf184-icon-btn" onclick="vf184CloseLiveSource()">×</button></div></div><div class="vf184-live-body"><section class="vf184-live-browser"><div class="vf184-browser-bar"><b>● ● ●</b><span>${vf152Esc(x.draft?.url||'')}</span><small>${r.fetchedAt?fmtDt(r.fetchedAt):'Cargando…'}</small></div><iframe id="vf184LiveFrame" class="vf184-live-frame" sandbox></iframe></section><aside class="vf184-live-results"><h3 style="margin-top:0">Premios para confirmar</h3><p class="small">Los campos son editables. Corrija cualquier número que no coincida con la página antes de activar la fuente.</p><div id="vf185LiveCandidates">${c.map(vf185CandidateEditor).join('')}</div>${!c.length?`<div class="card" style="border-color:#f59e0b!important"><b>${x.loading?'Buscando resultados…':'No se detectaron premios confiables'}</b><p class="small">Puede agregarlos manualmente después de verificarlos en la página.</p></div>`:''}<button class="btn ghost" onclick="vf185AddLiveCandidate()">＋ Agregar premios manualmente</button>${bad.length?`<details><summary class="small">Contenido bloqueado (${bad.length})</summary>${bad.slice(0,12).map(z=>`<p class="small" style="color:#fca5a5">${vf152Esc(z.reason||'Bloqueado')}</p>`).join('')}</details>`:''}</aside></div><div class="vf184-live-foot"><div><b>${c.length} resultado(s) preparado(s)</b><small style="display:block;color:var(--vf-admin-soft)">La confirmación usa esta misma vista; no vuelve a cambiar los números.</small></div><div class="row"><button class="btn ghost" onclick="vf184CloseLiveSource()">Cancelar</button><button class="btn" ${r.previewToken?'':'disabled'} onclick="vf184ConfirmLiveSource()">✓ Confirmar números y activar</button></div></div></div></div>`}
function vf185RenderLiveModal(){const host=document.getElementById('vf184LiveSourceHost');if(host)host.innerHTML=vf184LiveSourceHtml();const frame=document.getElementById('vf184LiveFrame'),x=state.vf184LiveSource;if(frame&&x?.response?.html)frame.srcdoc=x.response.html}
function vf185AddLiveCandidate(){const x=state.vf184LiveSource;if(!x)return;x.response ||= {candidates:[],rejected:[]};x.response.candidates ||= [];x.response.candidates.push({lotteryId:x.draft?.lotteryId||null,date:adminToday(),drawTime:'',first:'',second:'',third:'',evidence:'Introducido y confirmado manualmente por el Master'});clearInterval(state.vf184LiveTimer);state.vf184LiveTimer=null;vf185RenderLiveModal()}
function vf185ReadApprovedCandidates(){return [...document.querySelectorAll('.vf185-live-candidate')].map(row=>{const i=row.dataset.index;return {selected:!!document.getElementById('vf185CandSelected_'+i)?.checked,lotteryId:Number(document.getElementById('vf185CandLottery_'+i)?.value||0)||null,date:document.getElementById('vf185CandDate_'+i)?.value||'',drawTime:document.getElementById('vf185CandTime_'+i)?.value||'',first:String(document.getElementById('vf185CandFirst_'+i)?.value||'').replace(/\D/g,'').padStart(2,'0').slice(-2),second:String(document.getElementById('vf185CandSecond_'+i)?.value||'').replace(/\D/g,'').padStart(2,'0').slice(-2),third:String(document.getElementById('vf185CandThird_'+i)?.value||'').replace(/\D/g,'').padStart(2,'0').slice(-2),evidence:state.vf184LiveSource?.response?.candidates?.[Number(i)]?.evidence||'Confirmado manualmente'}}).filter(x=>x.selected)}
function vf184OpenLiveSource(mode='new',prefix='fs',id=''){if(!isSuperAdmin())return alert('Solo el Master puede confirmar fuentes');let draft=mode==='existing'?(document.getElementById(prefix+'url')?vf183ReadSource(prefix):vf184SourceFromState(id)):vf183ReadSource(prefix);if(!draft)return alert('Fuente no encontrada');draft={...draft,simpleMode:draft.simpleMode!==false,validation:{...(draft.validation||{}),allowServerDateFallback:draft.simpleMode!==false||draft.validation?.allowServerDateFallback}};const err=vf183ValidateSourceDraft(draft);if(err)return alert(err);vf184CloseLiveSource();state.vf184LiveSource={mode,prefix,id,draft,response:null,loading:true};const host=vf156EnsureBodyHost('vf184LiveSourceHost');host.innerHTML=vf184LiveSourceHtml();document.body.classList.add('vf155-modal-open');vf184RefreshLiveSource();state.vf184LiveTimer=setInterval(()=>{if(!(state.vf184LiveSource?.response?.candidates||[]).length)vf184RefreshLiveSource()},Math.max(10,Number(draft.liveRefreshSeconds||20))*1000)}
async function vf184RefreshLiveSource(){const x=state.vf184LiveSource;if(!x||x.refreshing)return;x.refreshing=true;x.loading=true;try{const r=await api('/api/result-sources/live-view',{method:'POST',body:JSON.stringify({url:x.draft.url,draft:x.draft})});if(!r.ok){x.error=r.message||'No se pudo abrir';x.response={candidates:[],rejected:[{reason:x.error}]}}else{x.response=r;x.error='';if((r.candidates||[]).length){clearInterval(state.vf184LiveTimer);state.vf184LiveTimer=null}}x.loading=false;vf185RenderLiveModal()}catch(e){x.error=e.message||String(e);x.loading=false;vf185RenderLiveModal()}finally{x.refreshing=false}}
async function vf184ConfirmLiveSource(){const x=state.vf184LiveSource;if(!x)return;const approvedCandidates=vf185ReadApprovedCandidates();if(!approvedCandidates.length)return alert('Seleccione o agregue al menos un resultado');for(const c of approvedCandidates){if(!c.lotteryId)return alert('Seleccione la lotería de cada resultado');if(!c.date)return alert('Indique la fecha');if(!/^\d{2}$/.test(c.first)||!/^\d{2}$/.test(c.second)||!/^\d{2}$/.test(c.third))return alert('Cada premio debe tener exactamente 2 dígitos')}if(!x.response?.previewToken)return alert('Actualice la página para generar una confirmación válida');let r;if(x.mode==='existing')r=await api('/api/result-sources/'+encodeURIComponent(x.id)+'/accept-preview',{method:'POST',body:JSON.stringify({patch:x.draft,previewToken:x.response.previewToken,approvedCandidates})});else r=await api('/api/result-sources',{method:'POST',body:JSON.stringify({...x.draft,previewToken:x.response.previewToken,approvedCandidates})});if(!r.ok)return alert(r.message||'No se pudo activar la fuente');const sync=r.sync||{};vf184CloseLiveSource();alert(`Fuente confirmada y activa\nConfirmados: ${Number(sync.recognized||approvedCandidates.length)}\nNuevos: ${Number(sync.imported||0)}\nRevisión pendiente: ${Number(sync.conflicts||0)}\nBloqueados: ${Number(sync.rejected||0)}`);await refresh()}

function vf185SystemMaintenanceHtml(){return `<section id="vf185SystemMaintenance" class="card" style="grid-column:1/-1;border-color:#ef4444"><span class="vf184-eyebrow">SOLO ADMINISTRADOR MASTER</span><h2>🧹 Análisis integral y limpieza general segura</h2><p class="small">La limpieza crea automáticamente un backup completo antes de borrar. Conserva el acceso del Master, funciones, diseños, loterías y configuración esencial para que el sistema siga funcionando.</p><div class="row"><button class="btn" onclick="vf185LoadSystemAnalysis()">🩺 Analizar lógica ahora</button><button class="btn ghost" onclick="vf185RepairSystemLogic()">🛠 Reparar solo inconsistencias seguras</button></div><div id="vf185AnalysisResult" style="margin-top:10px"></div><hr style="border-color:var(--vf-admin-border);margin:16px 0"><h3>Seleccionar información que se eliminará</h3><div class="vf185-clean-grid">${[['sales','Ventas, tickets, pagos y caja','Borra operaciones comerciales y cierres.'],['results','Resultados y revisiones','Borra resultados, historial y conflictos.'],['sources','Fuentes de resultados','Borra enlaces y configuraciones de fuentes.'],['customers','Clientes','Borra el registro de clientes.'],['access','Dispositivos y sesiones','Desautoriza equipos y cierra otras sesiones.'],['organization','Usuarios y bancas','Conserva únicamente al Master actual y crea Banca Principal.'],['audit','Auditoría y archivos eliminados','Borra registros históricos; el nuevo evento de limpieza se conserva.'],['technical','Pruebas técnicas y Go-Live','Borra aceptaciones físicas y estados de despliegue.']].map((x,i)=>`<label class="vf185-clean-option"><input class="vf185-clean-check" type="checkbox" value="${x[0]}" ${i<6?'checked':''}><span><b>${x[1]}</b><small>${x[2]}</small></span></label>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn ghost" onclick="document.querySelectorAll('.vf185-clean-check').forEach(x=>x.checked=true)">Seleccionar limpieza total</button><button class="btn danger" onclick="vf185PrepareSystemClean()">Preparar limpieza</button></div><div id="vf185CleanConfirmation"></div></section>`}

// LIZLOTTERY_H43_SP_GEO1_MASTER_LOCATION_UI
function vfGeo1MasterCardHtml(){
  const s=state.data?.settings||{};
  const accuracy=Number(s.locationMaxAccuracyMeters||250);
  const age=Number(s.locationMaxAgeSeconds||120);
  return `<div class="card" id="vfGeo1MasterCard" style="border-color:#22c55e">
    <h2>📍 Geolocalización obligatoria anti-fraude</h2>
    <p class="small">La APK exige una ubicación nativa firmada para iniciar sesión y registrar cada venta. No puede desactivarse desde un subadministrador.</p>
    <div class="grid">
      <label>Precisión máxima permitida (metros)
        <input id="vfGeo1Accuracy" class="inp" type="number" min="25" max="5000" value="${accuracy}">
      </label>
      <label>Antigüedad máxima (segundos)
        <input id="vfGeo1Age" class="inp" type="number" min="15" max="600" value="${age}">
      </label>
    </div>
    <div class="row" style="margin-top:10px">
      <button class="btn" onclick="vfGeo1SavePolicy()">Guardar política</button>
      <button class="btn ghost" onclick="vfGeo1LoadAudit()">Ver ubicaciones recientes</button>
    </div>
    <p class="small" style="margin-top:10px">Obligatoria en login: <b>Sí</b> · Obligatoria en venta: <b>Sí</b> · Ubicación simulada: <b>Bloqueada</b> · Firma del dispositivo: <b>Obligatoria</b>.</p>
    <div id="vfGeo1AuditBox" style="margin-top:12px"></div>
  </div>`;
}
async function vfGeo1SavePolicy(){
  const locationMaxAccuracyMeters=Number(document.getElementById('vfGeo1Accuracy')?.value||250);
  const locationMaxAgeSeconds=Number(document.getElementById('vfGeo1Age')?.value||120);
  const r=await api('/api/settings',{method:'PATCH',body:JSON.stringify({
    requireLocation:true,
    locationRequiredForLogin:true,
    locationRequiredForSales:true,
    blockMockLocation:true,
    locationMaxAccuracyMeters,
    locationMaxAgeSeconds
  })});
  if(!r.ok)return alert(r.message||'No se pudo guardar la política de ubicación');
  alert('Política de ubicación obligatoria guardada.');
  await refresh();
}
async function vfGeo1LoadAudit(){
  const box=document.getElementById('vfGeo1AuditBox');
  if(box)box.innerHTML='<span class="small">Cargando ubicaciones...</span>';
  const r=await api('/api/master/location-audit?limit=100');
  if(!r.ok){
    if(box)box.innerHTML='<span class="small" style="color:#ef4444">'+vf152Esc(r.message||'No se pudo cargar')+'</span>';
    return;
  }
  const rows=Array.isArray(r.data)?r.data:[];
  if(!box)return;
  box.innerHTML=`<div class="vf155-table-scroll"><table class="table">
    <tr><th>Fecha</th><th>Evento</th><th>Usuario</th><th>Equipo</th><th>Precisión</th><th>Coordenadas</th><th>Ticket</th></tr>
    ${rows.map(row=>{
      const loc=row.location||{};
      const lat=Number(loc.latitude),lng=Number(loc.longitude);
      const coord=Number.isFinite(lat)&&Number.isFinite(lng)?lat.toFixed(6)+', '+lng.toFixed(6):'—';
      return `<tr>
        <td>${vf152Esc(fmtDt(row.createdAt))}</td>
        <td><b>${vf152Esc(row.purpose||'')}</b></td>
        <td>${vf152Esc(row.username||'—')}</td>
        <td>${vf152Esc(row.deviceCode||'—')}</td>
        <td>${Number.isFinite(Number(loc.accuracy))?Math.round(Number(loc.accuracy))+' m':'—'}</td>
        <td><code>${vf152Esc(coord)}</code></td>
        <td>${vf152Esc(row.ticketCode||'—')}</td>
      </tr>`;
    }).join('')||'<tr><td colspan="7">Todavía no hay ubicaciones registradas.</td></tr>'}
  </table></div>`;
}

function vf185InjectEnhancements(){vf185EnsureUiFixes();if(state.tab==='ajustes'&&isSuperAdmin()){const target=document.querySelector('.main .vf184-page-enter .grid')||document.querySelector('.main .vf184-page-enter');if(target&&!document.getElementById('vf185SystemMaintenance'))target.insertAdjacentHTML('beforeend',vf185SystemMaintenanceHtml())}if(state.tab==='syncapk'&&isSuperAdmin()){const target=document.querySelector('.main .vf184-page-enter .grid')||document.querySelector('.main .vf184-page-enter');if(target&&!document.getElementById('vfGeo1MasterCard'))target.insertAdjacentHTML('beforeend',vfGeo1MasterCardHtml())}}
const vf185OriginalAfterContentRender=vf157AfterContentRender;vf157AfterContentRender=function(pos){vf185OriginalAfterContentRender(pos);setTimeout(vf185InjectEnhancements,20)};
async function vf185LoadSystemAnalysis(){const host=document.getElementById('vf185AnalysisResult');if(host)host.innerHTML='<p class="small">Analizando…</p>';const r=await api('/api/master/system-analysis?_='+Date.now());if(!r.ok){if(host)host.innerHTML=`<p style="color:#fca5a5">${vf152Esc(r.message||'No se pudo analizar')}</p>`;return}const d=r.data||{},findings=d.findings||[];if(host)host.innerHTML=`<div class="row"><b>Estado: ${vf152Esc(d.status||'')}</b><span>Calificación: ${Number(d.score||0)}%</span><span>${Number(d.critical||0)} crítico(s)</span><span>${Number(d.warnings||0)} advertencia(s)</span></div><div class="vf185-analysis-findings">${findings.map(x=>`<div class="vf185-analysis-row ${vf152Esc(x.level||'')}"><b>${x.level==='error'?'❌':'⚠'} ${vf152Esc(x.code||'')}</b> · ${vf152Esc(x.message||'')}</div>`).join('')||'<div class="vf185-analysis-row">✅ No se detectaron inconsistencias lógicas.</div>'}</div>`}
async function vf185RepairSystemLogic(){const password=prompt('Contraseña Master para crear backup y aplicar reparaciones seguras:');if(password===null)return;if(!confirm('Solo se corregirán inconsistencias seguras: sesiones vencidas, duplicados idénticos, configuraciones normalizadas y fuentes inválidas desactivadas. ¿Continuar?'))return;const r=await api('/api/master/system-analysis/repair',{method:'POST',body:JSON.stringify({password})});if(!r.ok)return alert(r.message||'No se pudo reparar');alert(`Reparación completada\nBackup: ${r.backup?.name||'creado'}\nResultados duplicados eliminados: ${Number(r.data?.repaired?.duplicateResultsRemoved||0)}\nSesiones vencidas eliminadas: ${Number(r.data?.repaired?.expiredSessions||0)}`);await vf185LoadSystemAnalysis();await refresh()}
function vf185CleanSelection(){return [...document.querySelectorAll('.vf185-clean-check:checked')].map(x=>x.value)}
async function vf185PrepareSystemClean(){const selection=vf185CleanSelection();if(!selection.length)return alert('Seleccione al menos una categoría');if(!confirm('Se preparará una limpieza con backup obligatorio. Todavía no se borrará nada. ¿Continuar?'))return;const r=await api('/api/master/system-clean/preview',{method:'POST',body:JSON.stringify({selection})});if(!r.ok)return alert(r.message||'No se pudo preparar');state.vf185CleanPreview=r;const total=Object.values(r.counts||{}).reduce((a,n)=>a+Number(n||0),0),host=document.getElementById('vf185CleanConfirmation');if(host)host.innerHTML=`<div class="vf185-confirm-box"><h3>Confirmación final</h3><p>Elementos contabilizados: <b>${total}</b></p><div class="small">${Object.entries(r.counts||{}).map(([k,v])=>`${vf152Esc(k)}: <b>${Number(v||0)}</b>`).join(' · ')}</div><p class="small">Se conservarán: ${(r.preserved||[]).map(vf152Esc).join(' · ')}</p><label>Contraseña Master<input id="vf185CleanPassword" class="inp" type="password" autocomplete="current-password"></label><label>Escriba exactamente <b>${vf152Esc(r.confirmationPhrase)}</b><input id="vf185CleanPhrase" class="inp" autocomplete="off"></label><div class="row" style="margin-top:10px"><button class="btn danger" onclick="vf185ExecuteSystemClean()">BORRAR INFORMACIÓN SELECCIONADA</button><button class="btn ghost" onclick="document.getElementById('vf185CleanConfirmation').innerHTML=''">Cancelar</button></div></div>`}
async function vf185ExecuteSystemClean(){const p=state.vf185CleanPreview;if(!p)return alert('Prepare la limpieza nuevamente');const password=document.getElementById('vf185CleanPassword')?.value||'',confirmation=document.getElementById('vf185CleanPhrase')?.value||'';if(!confirm('Esta es la última confirmación. Se creará un backup y luego se borrará la información seleccionada. ¿Continuar?'))return;const r=await api('/api/master/system-clean/execute',{method:'POST',body:JSON.stringify({previewToken:p.previewToken,selection:p.selection,password,confirmation})});if(!r.ok)return alert(r.message||'No se pudo limpiar');state.vf185CleanPreview=null;alert(`Limpieza completada correctamente\nBackup recuperable: ${r.backup?.name||'creado'}\nSHA256: ${(r.backup?.sha256||'').slice(0,16)}…`);await refresh()}
window.vf184OpenLiveSource=vf184OpenLiveSource;window.vf184RefreshLiveSource=vf184RefreshLiveSource;window.vf184ConfirmLiveSource=vf184ConfirmLiveSource;window.vf185AddLiveCandidate=vf185AddLiveCandidate;window.vf185LoadSystemAnalysis=vf185LoadSystemAnalysis;window.vf185RepairSystemLogic=vf185RepairSystemLogic;window.vf185PrepareSystemClean=vf185PrepareSystemClean;window.vf185ExecuteSystemClean=vf185ExecuteSystemClean;
// ==================== FIN V185 UI ====================


// ==================== LIZLOTTERY V5 · V186 UI UNIFICADA + SCRAPER ====================
function vf186Hex(value,fallback='#0b1220'){const s=String(value||'').trim();return /^#[0-9a-f]{6}$/i.test(s)?s:fallback}
function vf186Rgb(hex){const h=vf186Hex(hex).slice(1);return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function vf186Mix(a,b,p=.5){const x=vf186Rgb(a),y=vf186Rgb(b),t=Math.max(0,Math.min(1,Number(p)));return '#'+x.map((v,i)=>Math.round(v*(1-t)+y[i]*t).toString(16).padStart(2,'0')).join('')}
function vf186Lum(hex){const c=vf186Rgb(hex).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const vf186BaseApplyRoleInterfaceTheme=applyRoleInterfaceTheme;
applyRoleInterfaceTheme=function(){vf186BaseApplyRoleInterfaceTheme();const d=vf183ActiveAdminDesign(),light=vf186Lum(d.main)>.42;document.body.classList.toggle('vf-theme-light',light);document.body.classList.toggle('vf-theme-dark',!light);const main=vf186Hex(d.main),card=vf186Hex(d.card),side=vf186Hex(d.side),text=vf186Hex(d.text,light?'#0f172a':'#eef6ff'),border=vf186Hex(d.border,light?'#cbd5e1':'#334155');const vars={surface0:main,surface1:card,surface2:vf186Mix(card,side,light?.12:.28),surface3:vf186Mix(card,main,light?.38:.18),input:vf186Mix(card,main,light?.52:.32),muted:vf186Mix(text,main,light?.38:.35),tableHead:vf186Mix(side,card,light?.35:.25),overlay:vf186Mix(main,'#000000',light?.08:.28),line:border};for(const [k,v] of Object.entries(vars))document.body.style.setProperty('--vf-ui-'+k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v)};
function vf186EnsureUnifiedTheme(){if(document.getElementById('vf186-unified-theme'))return;const style=document.createElement('style');style.id='vf186-unified-theme';style.textContent=`
body.vf-role-designed{background:var(--vf-ui-surface-0)!important;color:var(--vf-admin-text)!important;color-scheme:dark}
body.vf-role-designed.vf-theme-light{color-scheme:light}
body.vf-role-designed .vf184-shell,body.vf-role-designed .vf184-workspace,body.vf-role-designed .main,body.vf-role-designed .vf184-page-enter{background:var(--vf-ui-surface-0)!important;color:var(--vf-admin-text)!important}
body.vf-role-designed .vf184-topbar,body.vf-role-designed .vf184-side-actions,body.vf-role-designed .vf184-live-head,body.vf-role-designed .vf184-live-foot,body.vf-role-designed .vf184-browser-bar{background:var(--vf-ui-surface-2)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
body.vf-role-designed .card,body.vf-role-designed details,body.vf-role-designed .vf184-result-kpi,body.vf-role-designed .vf184-source-stat,body.vf-role-designed .vf184-step,body.vf-role-designed .vf185-live-candidate,body.vf-role-designed .vf185-clean-option,body.vf-role-designed .vf185-confirm-box,body.vf-role-designed .vf183-design-card,body.vf-role-designed .vf156-modal-window,body.vf-role-designed .vf155-modal-card,body.vf-role-designed .modal-content{background:var(--vf-ui-surface-1)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important;box-shadow:0 12px 34px color-mix(in srgb,var(--vf-ui-overlay) 45%,transparent)!important}
body.vf-role-designed input:not([type=checkbox]):not([type=radio]):not([type=color]),body.vf-role-designed select,body.vf-role-designed textarea,body.vf-role-designed .inp{background:var(--vf-ui-input)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
body.vf-role-designed input::placeholder,body.vf-role-designed textarea::placeholder{color:var(--vf-ui-muted)!important;opacity:.82}
body.vf-role-designed .table,body.vf-role-designed table{background:transparent!important;color:var(--vf-admin-text)!important}
body.vf-role-designed .table th,body.vf-role-designed table th{background:var(--vf-ui-table-head)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
body.vf-role-designed .table td,body.vf-role-designed table td{background:var(--vf-ui-surface-1)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
body.vf-role-designed .table tr:nth-child(even) td,body.vf-role-designed table tr:nth-child(even) td{background:var(--vf-ui-surface-3)!important}
body.vf-role-designed .btn.ghost,body.vf-role-designed button.ghost,body.vf-role-designed .vf184-icon-btn,body.vf-role-designed .vf184-user-chip{background:var(--vf-ui-surface-3)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
body.vf-role-designed code,body.vf-role-designed pre{background:var(--vf-ui-surface-3)!important;color:var(--vf-admin-text)!important;border:1px solid var(--vf-ui-line)!important}
body.vf-role-designed hr{border-color:var(--vf-ui-line)!important}
body.vf-role-designed .small,body.vf-role-designed small,body.vf-role-designed p,body.vf-role-designed label,body.vf-role-designed summary{color:var(--vf-ui-muted)!important}
body.vf-role-designed h1,body.vf-role-designed h2,body.vf-role-designed h3,body.vf-role-designed h4,body.vf-role-designed b,body.vf-role-designed strong{color:var(--vf-admin-text)}
body.vf-role-designed .vf184-live-overlay,body.vf-role-designed .vf155-modal-overlay,body.vf-role-designed .vf156-overlay{background:color-mix(in srgb,var(--vf-ui-overlay) 82%,transparent)!important}
body.vf-role-designed .vf184-live-window,body.vf-role-designed .vf184-live-results,body.vf-role-designed .vf184-live-browser{background:var(--vf-ui-surface-0)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
body.vf-role-designed .main [style*="background:#fff"],body.vf-role-designed .main [style*="background: #fff"],body.vf-role-designed .main [style*="background:white"],body.vf-role-designed .main [style*="background: white"],body.vf-role-designed .main [style*="background:#f8fafc"],body.vf-role-designed .main [style*="background:#f1f5f9"],body.vf-role-designed .main [style*="background:#0f172a"],body.vf-role-designed .main [style*="background:#07111f"],body.vf-role-designed .main [style*="background:#101d34"]{background:var(--vf-ui-surface-1)!important;color:var(--vf-admin-text)!important}
body.vf-role-designed.vf-theme-light .side{background:linear-gradient(180deg,var(--vf-admin-side),var(--vf-ui-surface-2))!important}
body.vf-role-designed.vf-theme-light .vf184-nav button{color:var(--vf-admin-text)!important}
body.vf-role-designed .vf186-scraper-card{border:2px solid var(--vf-admin-accent)!important;background:linear-gradient(135deg,color-mix(in srgb,var(--vf-admin-accent) 12%,var(--vf-ui-surface-1)),var(--vf-ui-surface-1))!important}
body.vf-role-designed .vf186-scheduler-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:9px;margin-top:10px}.vf186-scheduler-grid label{display:block}.vf186-profile-pill{display:inline-flex;padding:4px 8px;border:1px solid var(--vf-admin-accent);border-radius:999px;color:var(--vf-admin-accent);font-size:10px;font-weight:900}.vf186-source-help{padding:9px 10px;border-radius:10px;background:var(--vf-ui-surface-3);border:1px solid var(--vf-ui-line)}
`;document.head.appendChild(style)}
vf186EnsureUnifiedTheme();
function adminBrandHtml(){const d=vf183ActiveAdminDesign();const logo=d.logoUrl?`<img class="vf183-brand-logo" src="${vf152Esc(d.logoUrl)}" alt="Logo">`:'';return `<div class="brand vf185-brand">${logo}<div class="vf183-brand-title">${vf152Esc(d.logoText||'LIZLOTTERY')}</div><span class="vf185-brand-sub">Plataforma de gestión · V187</span><div class="vf185-brand-role">${isSuperAdmin()?'ADMINISTRADOR MASTER':'PANEL SUBADMINISTRADOR'}</div></div>`}
const vf186BaseSourceEditorHtml=vf183SourceEditorHtml;
vf183SourceEditorHtml=function(prefix,s={},lotteries=[]){let html=vf186BaseSourceEditorHtml(prefix,s,lotteries);const profile=String(s.scraperProfile||'auto'),poll=Number(s.pollEverySeconds||300),mode=String(s.scheduleMode||'interval'),times=Array.isArray(s.scheduleTimes)?s.scheduleTimes.join(', '):String(s.scheduleTimes||'');const block=`<div class="vf183-source-wide vf186-source-help"><div class="row" style="justify-content:space-between;align-items:center"><div><b>Extractor automático V187</b><div class="small">EnLoteria se reconoce automáticamente. Para otros sitios puede usar Automático o configurar selectores avanzados.</div></div><button type="button" class="btn smallbtn" onclick="vf186ApplyEnLoteriaPreset('${prefix}')">Usar EnLoteria</button></div><div class="vf186-scheduler-grid"><label>Perfil del extractor<select id="${prefix}scraperProfile" class="inp"><option value="auto" ${profile==='auto'?'selected':''}>Automático por URL</option><option value="enloteria" ${profile==='enloteria'?'selected':''}>EnLoteria.com</option><option value="generic" ${profile==='generic'?'selected':''}>Página genérica</option></select></label><label>Modo de ejecución<select id="${prefix}scheduleMode" class="inp"><option value="interval" ${mode!=='scheduled'?'selected':''}>Cada cierto tiempo</option><option value="scheduled" ${mode==='scheduled'?'selected':''}>Horas programadas</option></select></label><label>Revisar cada<select id="${prefix}pollEverySeconds" class="inp"><option value="300" ${poll===300?'selected':''}>5 minutos</option><option value="600" ${poll===600?'selected':''}>10 minutos</option><option value="900" ${poll===900?'selected':''}>15 minutos</option><option value="1800" ${poll===1800?'selected':''}>30 minutos</option><option value="3600" ${poll===3600?'selected':''}>60 minutos</option></select></label><label>Horas clave<input id="${prefix}scheduleTimes" class="inp" value="${vf152Esc(times)}" placeholder="12:00, 14:30, 19:00"></label><label>Ventana después de la hora<input id="${prefix}scheduleWindowMinutes" class="inp" type="number" min="5" max="120" value="${Number(s.scheduleWindowMinutes||30)}"></label><label><input id="${prefix}onlyDominican" type="checkbox" ${s.onlyDominican!==false?'checked':''}> Limitar a RD + Anguilla</label><label><input id="${prefix}includeAnguilla" type="checkbox" ${s.includeAnguilla!==false?'checked':''}> Incluir los 15 sorteos de Anguilla</label></div></div>`;return html.replace('</div><details',block+'</div><details')}
const vf186BaseReadSource=vf183ReadSource;
vf183ReadSource=function(prefix){const d=vf186BaseReadSource(prefix);return {...d,scraperProfile:document.getElementById(prefix+'scraperProfile')?.value||'auto',pollEverySeconds:Number(document.getElementById(prefix+'pollEverySeconds')?.value||300),scheduleMode:document.getElementById(prefix+'scheduleMode')?.value||'interval',scheduleTimes:String(document.getElementById(prefix+'scheduleTimes')?.value||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean),scheduleWindowMinutes:Number(document.getElementById(prefix+'scheduleWindowMinutes')?.value||30),onlyDominican:document.getElementById(prefix+'onlyDominican')?.checked!==false,includeAnguilla:document.getElementById(prefix+'includeAnguilla')?.checked!==false}}
function vf186ApplyEnLoteriaPreset(prefix='fs'){const set=(id,value)=>{const e=document.getElementById(prefix+id);if(e)e.value=value};set('name','EnLoteria — resultados de hoy');set('type','web');set('url','https://enloteria.com/resultados-loterias-hoy');set('scraperProfile','enloteria');set('scheduleMode','interval');set('pollEverySeconds','300');set('scheduleTimes','12:00, 14:30, 19:00, 20:50, 21:00');set('scheduleWindowMinutes','35');const simple=document.getElementById(prefix+'simpleMode');if(simple)simple.checked=true;const fallback=document.getElementById(prefix+'allowFallback');if(fallback)fallback.checked=true;const dom=document.getElementById(prefix+'onlyDominican');if(dom)dom.checked=true;const ang=document.getElementById(prefix+'includeAnguilla');if(ang)ang.checked=true;vf183ApplySourceDefaults(prefix)}
const vf186BaseSourcesHtml=vf183SourcesHtml;
vf183SourcesHtml=function(d){let html=vf186BaseSourcesHtml(d);const intro=`<div class="card vf186-scraper-card"><span class="vf186-profile-pill">WEB SCRAPER V187</span><h2>Resultados automáticos desde EnLoteria y otras páginas</h2><p class="small">El sistema lee nombre del sorteo, fecha, hora y los tres premios. Puede revisar cada 5 o 10 minutos, o únicamente cerca de las horas programadas. Los fallos se registran sin detener ventas, POS ni APK.</p><div class="row"><button class="btn" onclick="vf186ApplyEnLoteriaPreset('fs');document.getElementById('fsurl')?.scrollIntoView({behavior:'smooth',block:'center'})">Preparar URL de EnLoteria</button><button class="btn ghost" onclick="importSources()">Sincronizar ahora</button></div></div>`;return html.replace(/<h1>[^<]*<\/h1>/,m=>m+intro).replace('Plataforma de gestión · V185','Plataforma de gestión · V187')}
const vf186BaseAfterContentRender=vf157AfterContentRender;
vf157AfterContentRender=function(pos){vf186BaseAfterContentRender(pos);setTimeout(()=>{applyRoleInterfaceTheme();vf186EnsureUnifiedTheme()},10)};
window.vf186ApplyEnLoteriaPreset=vf186ApplyEnLoteriaPreset;
// ==================== FIN V186 UI ====================

// ==================== LIZLOTTERY V5 · V186.1 COHERENCIA VISUAL + REGISTRO SCRAPER ====================
(function vf186ThemeCoherencePatch(){
  const style=document.createElement('style');style.id='vf186-theme-coherence-patch';style.textContent=`
  html:has(body.vf-role-designed),body.vf-role-designed,body.vf-role-designed #app,body.vf-role-designed .wrap,body.vf-role-designed .main,body.vf-role-designed .vf184-workspace{background-color:var(--vf-ui-surface-0)!important;color:var(--vf-admin-text)!important}
  body.vf-role-designed .vf184-page-enter,body.vf-role-designed .vf156-module-shell,body.vf-role-designed .vf155-module-shell,body.vf-role-designed .grid,body.vf-role-designed .row{color:var(--vf-admin-text)}
  body.vf-role-designed .top,body.vf-role-designed .vf184-topbar,body.vf-role-designed .vf184-topbar-main,body.vf-role-designed .vf184-topbar-actions{background:var(--vf-ui-surface-1)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
  body.vf-role-designed details,body.vf-role-designed summary{border-color:var(--vf-ui-line)!important}
  body.vf-role-designed details[open]>summary{background:var(--vf-ui-surface-3)!important}
  body.vf-role-designed .source-admin-row,body.vf-role-designed .source-admin-card,body.vf-role-designed .vf184-source-card,body.vf-role-designed .vf184-source-stat,body.vf-role-designed .vf184-step,body.vf-role-designed .vf184-hero-main,body.vf-role-designed .vf184-source-hero,body.vf-role-designed .vf185-analysis-row,body.vf-role-designed .vf185-clean-option,body.vf-role-designed .vf185-confirm-box,body.vf-role-designed .vf156-section,body.vf-role-designed .vf156-kpi-row>div,body.vf-role-designed .vf156-preview-info>div,body.vf-role-designed .vf153-filter-panel,body.vf-role-designed .vf152-monitor-card{background:var(--vf-ui-surface-1)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
  body.vf-role-designed .vf156-preview-status,body.vf-role-designed .vf155-status-legend,body.vf-role-designed .vf184-source-status-grid,body.vf-role-designed .vf186-source-help{background:var(--vf-ui-surface-3)!important;color:var(--vf-admin-text)!important;border-color:var(--vf-ui-line)!important}
  body.vf-role-designed .main [style*="background:#2a2410"],body.vf-role-designed .main [style*="background:#2a1215"],body.vf-role-designed .main [style*="background:#241b08"],body.vf-role-designed .main [style*="background:#0b2118"],body.vf-role-designed .main [style*="background:#1a1608"],body.vf-role-designed .main [style*="background:#1a0d0f"],body.vf-role-designed .main [style*="background:#0f2c1b"],body.vf-role-designed .main [style*="background:#241706"],body.vf-role-designed .main [style*="background:#171005"],body.vf-role-designed .main [style*="background:#1b1030"],body.vf-role-designed .main [style*="background:#0f2a1a"],body.vf-role-designed .main [style*="background:#1e293b"],body.vf-role-designed .main [style*="background:#0b1220"]{background:var(--vf-ui-surface-3)!important;color:var(--vf-admin-text)!important}
  body.vf-role-designed .danger{color:#fff!important}
  body.vf-role-designed .vf184-source-url,body.vf-role-designed .vf184-eyebrow,body.vf-role-designed .vf186-log-meta{color:var(--vf-ui-muted)!important}
  body.vf-role-designed .vf186-log-table td{font-size:12px;vertical-align:top}.vf186-log-ok{color:#22c55e!important}.vf186-log-error{color:#ef4444!important}.vf186-log-warning{color:#f59e0b!important}
  body.vf-role-designed.vf-theme-light .vf184-topbar,body.vf-role-designed.vf-theme-light .vf184-user-chip,body.vf-role-designed.vf-theme-light .vf184-icon-btn{box-shadow:0 5px 16px rgba(15,23,42,.08)!important}
  body.vf-role-designed.vf-theme-dark .vf184-topbar,body.vf-role-designed.vf-theme-dark .card{box-shadow:0 10px 28px rgba(0,0,0,.20)!important}
  `;document.head.appendChild(style);
})();
function vf186SourceFrequencyLabel(s){if(String(s.scheduleMode||'interval')==='scheduled'&&(s.scheduleTimes||[]).length)return `Horas: ${(s.scheduleTimes||[]).join(', ')} · ventana ${Number(s.scheduleWindowMinutes||30)} min`;const sec=Number(s.pollEverySeconds||300);return sec%60===0?`Cada ${sec/60} min`:`Cada ${sec} s`}
function vf186SourceProfileLabel(s){return String(s.scraperProfile||'auto')==='enloteria'?'EnLoteria':String(s.scraperProfile||'auto')==='generic'?'Genérico':'Automático'}
function tableSourceActions(sources,lotteries){if(!sources?.length)return '<p class="small">Todavía no hay fuentes. Pegue un enlace arriba para agregar la primera.</p>';return `<div class="source-admin-list">${sources.map(s=>`<article class="card vf184-source-card ${s.active?'active':'pending'}"><div class="vf184-source-head"><div><span class="vf184-eyebrow">${s.active?'FUENTE ACTIVA':'PENDIENTE DE CONFIRMACIÓN'}</span><h3 style="margin:4px 0">${vf152Esc(s.name)}</h3><span class="vf184-source-url">${vf152Esc(s.url||'API configurada')}</span><div class="vf186-log-meta" style="margin-top:5px">Perfil: <b>${vf152Esc(vf186SourceProfileLabel(s))}</b> · ${vf152Esc(vf186SourceFrequencyLabel(s))} · ${s.onlyDominican!==false?(s.includeAnguilla!==false?'RD + Anguilla':'Solo dominicanas'):'Todos los sorteos'}</div></div><span class="vf183-chip" style="color:${s.lastStatus==='OK'?'#22c55e':s.lastStatus==='CONFLICTO'?'#f59e0b':s.lastStatus&&s.lastStatus!=='SIN EJECUTAR'?'#ef4444':'var(--vf-admin-soft)'}">${vf152Esc(s.lastStatus||'SIN EJECUTAR')}</span></div><div class="vf184-source-status-grid" style="margin:12px 0"><div class="vf184-source-stat"><small>Última lectura</small><b style="font-size:12px">${s.lastAttemptAt?fmtDt(s.lastAttemptAt):s.lastRunAt?fmtDt(s.lastRunAt):'Nunca'}</b></div><div class="vf184-source-stat"><small>Nuevos</small><b>${Number(s.lastImported||0)}</b></div><div class="vf184-source-stat"><small>Revisión pendiente</small><b>${Number(s.lastConflicts||0)}</b></div><div class="vf184-source-stat"><small>Bloqueados</small><b>${Number(s.lastRejected||0)}</b></div></div>${s.lastError?`<div class="vf185-analysis-row error"><b>Último error:</b> ${vf152Esc(s.lastError)}${s.failureCount?` · ${Number(s.failureCount)} fallo(s) consecutivo(s)`:''}</div>`:''}<details><summary><b>Editar enlace y configuración</b></summary><div style="margin-top:12px">${vf183SourceEditorHtml('src_'+s.id+'_',s,lotteries)}</div></details><div class="row" style="margin-top:12px"><button class="btn" onclick="vf184OpenLiveSource('existing','src_${s.id}_','${s.id}')">◉ Ver en vivo y confirmar</button><button class="btn ghost" onclick="syncExistingSource('${s.id}')">↻ Sincronizar ahora</button><button class="btn ghost" onclick="saveExistingSource('${s.id}')">Guardar cambios</button><button class="btn danger" onclick="deleteSource('${s.id}')">Eliminar</button></div></article>`).join('')}</div>`}
function vf186SourceLogsHtml(logs=[]){const rows=(logs||[]).slice(0,40);return `<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><div><h2 style="margin-bottom:3px">Historial del extractor</h2><p class="small" style="margin:0">Últimas lecturas, resultados reconocidos y errores. Un fallo de la página no detiene ventas, web ni APK.</p></div><span class="vf186-profile-pill">${rows.length} REGISTROS</span></div><div class="vf155-table-scroll" style="margin-top:12px"><table class="table vf186-log-table"><tr><th>Fecha</th><th>Fuente</th><th>Estado</th><th>Reconocidos</th><th>Nuevos</th><th>Revisión</th><th>Bloqueados</th><th>Tiempo</th><th>Detalle</th></tr>${rows.map(x=>{const st=String(x.status||'').toUpperCase(),cls=st==='ERROR'?'vf186-log-error':st==='CONFLICTO'?'vf186-log-warning':'vf186-log-ok';return `<tr><td>${vf152Esc(fmtDt(x.createdAt))}</td><td><b>${vf152Esc(x.sourceName||'—')}</b><br><span class="small">${vf152Esc(x.profile||'auto')}</span></td><td class="${cls}"><b>${vf152Esc(st||'OK')}</b></td><td>${Number(x.recognized||0)}</td><td>${Number(x.imported||0)}</td><td>${Number(x.conflicts||0)}</td><td>${Number(x.rejected||0)}</td><td>${Number(x.durationMs||0)} ms</td><td>${vf152Esc(x.message||'Sin errores')}</td></tr>`}).join('')||'<tr><td colspan="9">Todavía no hay ejecuciones registradas.</td></tr>'}</table></div></div>`}
const vf186SourcesBeforeLog=vf183SourcesHtml;
vf183SourcesHtml=function(d){const html=vf186SourcesBeforeLog(d);return html.replace('<div class="card"><h2>Resultados recibidos</h2>',vf186SourceLogsHtml(d.resultSourceLogs||[])+'<div class="card"><h2>Resultados recibidos</h2>')};
// ==================== FIN V186.1 ====================


// ==================== LIZLOTTERY V5 · V187 DETECCIÓN AUTOMÁTICA UI ====================
vf185CandidateEditor=function(y,i){const lots=state.data?.lotteries||[],lotteryId=Number(y.lotteryId||0),detected=String(y.detectedLotteryName||y.lottery||y.drawName||'').trim(),pending=!!y.lotteryPendingCreate,automatic=!!(lotteryId||detected);return `<div class="vf185-live-candidate" data-index="${i}"><input class="vf185-live-check" id="vf185CandSelected_${i}" type="checkbox" ${automatic?'checked':''} title="Confirmar este resultado"><label class="vf185-lottery">Lotería ${automatic?`<span style="display:inline-block;margin-left:6px;padding:2px 7px;border-radius:999px;background:color-mix(in srgb,var(--vf-admin-accent) 18%,transparent);color:var(--vf-admin-accent);font-size:11px;font-weight:800">${pending?'DETECTADA · SE CREARÁ':'DETECTADA AUTOMÁTICAMENTE'}</span>`:''}<select id="vf185CandLottery_${i}" class="inp"><option value="">${detected?`Automática: ${vf152Esc(detected)}`:'No reconocida'}</option>${lots.map(l=>`<option value="${l.id}" ${Number(l.id)===lotteryId?'selected':''}>${vf152Esc(l.name)}</option>`).join('')}</select><input id="vf185CandDrawName_${i}" type="hidden" value="${vf152Esc(y.drawName||detected)}"><input id="vf185CandDetected_${i}" type="hidden" value="${vf152Esc(detected)}"></label><label class="vf185-date">Fecha<input id="vf185CandDate_${i}" class="inp" type="date" value="${vf152Esc(y.date||adminToday())}"></label><label class="vf185-time">Hora<input id="vf185CandTime_${i}" class="inp" type="time" value="${vf152Esc(y.drawTime||'')}"></label><label>1ro<input id="vf185CandFirst_${i}" class="inp" inputmode="numeric" maxlength="2" value="${vf152Esc(y.first||'')}"></label><label>2do<input id="vf185CandSecond_${i}" class="inp" inputmode="numeric" maxlength="2" value="${vf152Esc(y.second||'')}"></label><label>3ro<input id="vf185CandThird_${i}" class="inp" inputmode="numeric" maxlength="2" value="${vf152Esc(y.third||'')}"></label><div class="vf185-live-evidence"><b>${automatic?`Lotería reconocida: ${vf152Esc(detected)}`:'Lotería no reconocida'}</b>${y.lotteryMatchType?` · ${vf152Esc(y.lotteryMatchType)}`:''}${y.lotteryConfidence?` · ${Number(y.lotteryConfidence)}%`:''}<br>${y.method?`Premios: ${vf152Esc(y.method)}${y.confidence?` · confianza ${Number(y.confidence)}`:''}<br>`:''}${vf152Esc(y.evidence||'Puede corregir los premios comparándolos con la página de la izquierda.')}</div></div>`};
vf185ReadApprovedCandidates=function(){return [...document.querySelectorAll('.vf185-live-candidate')].map(row=>{const i=row.dataset.index,cached=state.vf184LiveSource?.response?.candidates?.[Number(i)]||{};return {selected:!!document.getElementById('vf185CandSelected_'+i)?.checked,lotteryId:Number(document.getElementById('vf185CandLottery_'+i)?.value||0)||null,lottery:cached.lottery||cached.detectedLotteryName||'',drawName:document.getElementById('vf185CandDrawName_'+i)?.value||cached.drawName||cached.detectedLotteryName||'',detectedLotteryName:document.getElementById('vf185CandDetected_'+i)?.value||cached.detectedLotteryName||cached.lottery||'',date:document.getElementById('vf185CandDate_'+i)?.value||'',drawTime:document.getElementById('vf185CandTime_'+i)?.value||'',first:String(document.getElementById('vf185CandFirst_'+i)?.value||'').replace(/\D/g,'').padStart(2,'0').slice(-2),second:String(document.getElementById('vf185CandSecond_'+i)?.value||'').replace(/\D/g,'').padStart(2,'0').slice(-2),third:String(document.getElementById('vf185CandThird_'+i)?.value||'').replace(/\D/g,'').padStart(2,'0').slice(-2),evidence:cached.evidence||'Resultado confirmado'}}).filter(x=>x.selected)};
vf184ConfirmLiveSource=async function(){const x=state.vf184LiveSource;if(!x)return;const approvedCandidates=vf185ReadApprovedCandidates();if(!approvedCandidates.length)return alert('No hay resultados reconocidos para confirmar');for(const c of approvedCandidates){if(!c.lotteryId&&!c.drawName&&!c.detectedLotteryName)return alert('Hay un resultado sin nombre de lotería. Desmárquelo o seleccione una lotería');if(!c.date)return alert('Indique la fecha');if(!/^\d{2}$/.test(c.first)||!/^\d{2}$/.test(c.second)||!/^\d{2}$/.test(c.third))return alert('Cada premio debe tener exactamente 2 dígitos')}if(!x.response?.previewToken)return alert('Actualice la página para generar una confirmación válida');let r;if(x.mode==='existing')r=await api('/api/result-sources/'+encodeURIComponent(x.id)+'/accept-preview',{method:'POST',body:JSON.stringify({patch:x.draft,previewToken:x.response.previewToken,approvedCandidates})});else r=await api('/api/result-sources',{method:'POST',body:JSON.stringify({...x.draft,previewToken:x.response.previewToken,approvedCandidates})});if(!r.ok)return alert(r.message||'No se pudo activar la fuente');const sync=r.sync||{};vf184CloseLiveSource();alert(`Fuente confirmada y activa\nLoterías identificadas automáticamente: ${Number(sync.recognized||approvedCandidates.length)}\nNuevos: ${Number(sync.imported||0)}\nRevisión pendiente: ${Number(sync.conflicts||0)}\nBloqueados: ${Number(sync.rejected||0)}`);await refresh()};
window.vf184ConfirmLiveSource=vf184ConfirmLiveSource;window.vf185CandidateEditor=vf185CandidateEditor;window.vf185ReadApprovedCandidates=vf185ReadApprovedCandidates;
// ==================== FIN V187 UI ====================

// ==================== LIZLOTTERY V5 · V189 HISTORIAL POR FECHA + SYNC APK ====================
(function(){
  const style=document.createElement('style');
  style.id='vf189-result-history-styles';
  style.textContent=`
    .vf189-filter-grid{display:grid;grid-template-columns:repeat(5,minmax(150px,1fr));gap:10px;align-items:end}
    .vf189-filter-grid label{display:grid;gap:5px;font-size:12px;font-weight:750;color:var(--vf-admin-soft)}
    .vf189-filter-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
    .vf189-result-meta{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 0}
    .vf189-result-meta span{padding:4px 8px;border:1px solid var(--vf-admin-border);border-radius:999px;font-size:11px;background:color-mix(in srgb,var(--vf-admin-card) 86%,var(--vf-admin-accent) 14%)}
    .vf189-ledger-event{font-size:10px;font-weight:900;letter-spacing:.04em;padding:3px 7px;border-radius:999px;border:1px solid var(--vf-admin-border);white-space:nowrap}
    .vf189-sync-note{padding:10px 12px;border:1px solid color-mix(in srgb,var(--vf-admin-accent) 55%,var(--vf-admin-border));border-radius:var(--vf-admin-radius);background:color-mix(in srgb,var(--vf-admin-card) 88%,var(--vf-admin-accent) 12%)}
    @media(max-width:1100px){.vf189-filter-grid{grid-template-columns:repeat(2,minmax(150px,1fr))}}
    @media(max-width:650px){.vf189-filter-grid{grid-template-columns:1fr}.vf189-filter-actions .btn{width:100%}}
  `;
  document.head.appendChild(style);
})();

function vf189DateKey(value=new Date()){
  try{
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(value);
    const map=Object.fromEntries(parts.map(x=>[x.type,x.value]));
    return `${map.year}-${map.month}-${map.day}`;
  }catch{
    const d=new Date(value);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10);
  }
}
function vf189ShiftDate(date,days){const d=new Date(String(date||vf189DateKey())+'T12:00:00');d.setDate(d.getDate()+Number(days||0));return vf189DateKey(d)}
adminToday=function(){return vf189DateKey(new Date())};
function vf189QuickResultDates(days){state.resultFilterDates=[vf189ShiftDate(adminToday(),days)];render()}
resultFilterBarHtml=function(){const today=adminToday(),dates=state.resultFilterDates!==undefined?state.resultFilterDates:[today];return `<div class="card row" style="align-items:flex-end;gap:8px;flex-wrap:wrap"><div><div class="small">Buscar resultados por fecha del sorteo</div><input id="resFilterDate" class="inp multi-date" type="date" data-multi-date value="${dates.join(',')}" placeholder="Desde — Hasta" onchange="state.resultFilterDates=MultiDatePicker.getDates(this);render()"></div><button class="btn ghost" onclick="state.resultFilterDates=['${today}'];render()">Hoy</button><button class="btn ghost" onclick="vf189QuickResultDates(-1)">Ayer</button><button class="btn ghost" onclick="state.resultFilterDates=[];render()">Todas las fechas</button><span class="small">${dates.length?dates.length===1?'Mostrando: '+dates[0]:'Rango: '+dates.length+' días':'Sin filtro de fecha'}</span></div>`};

function vf189DefaultResultRows(d){const today=adminToday();return uniqueResultsDisplay((d.results||[]).filter(r=>String(r.date||'')===today),500)}
function vf189ResultRows(d){return Array.isArray(state.vf189ResultSearchRows)?state.vf189ResultSearchRows:vf189DefaultResultRows(d)}
function vf189ResultLedgerRows(){return Array.isArray(state.vf189ResultLedgerRows)?state.vf189ResultLedgerRows:[]}
function vf189ReadResultSearch(){return {
  from:document.getElementById('vf189DrawFrom')?.value||'',to:document.getElementById('vf189DrawTo')?.value||'',
  registeredFrom:document.getElementById('vf189RegisteredFrom')?.value||'',registeredTo:document.getElementById('vf189RegisteredTo')?.value||'',
  lotteryId:document.getElementById('vf189Lottery')?.value||'all',includeHistory:!!document.getElementById('vf189IncludeHistory')?.checked
}}
async function vf189SearchResults(quiet=false){
  const f=vf189ReadResultSearch(),q=new URLSearchParams({limit:'3000'});for(const k of ['from','to','registeredFrom','registeredTo'])if(f[k])q.set(k,f[k]);if(f.lotteryId&&f.lotteryId!=='all')q.set('lotteryId',f.lotteryId);if(f.includeHistory)q.set('includeHistory','true');
  state.vf189ResultSearchFilters=f;state.vf189ResultSearchBusy=true;
  const r=await api('/api/results/search?'+q.toString());state.vf189ResultSearchBusy=false;
  if(!r.ok){if(!quiet)alert(r.message||'No se pudieron buscar los resultados');return r}
  state.vf189ResultSearchRows=Array.isArray(r.data)?r.data:[];state.vf189ResultLedgerRows=Array.isArray(r.ledger)?r.ledger:[];state.vf189ResultSearchActive=true;state.vf189ResultSearchMeta={total:r.total||0,historyTotal:r.historyTotal||0,resultRevision:r.resultRevision||0,serverTime:r.serverTime||null};render();return r;
}
function vf189ClearResultSearch(){state.vf189ResultSearchRows=null;state.vf189ResultLedgerRows=[];state.vf189ResultSearchFilters=null;state.vf189ResultSearchActive=false;render()}
function vf189SetResultSearchToday(){const t=adminToday();for(const id of ['vf189DrawFrom','vf189DrawTo']){const el=document.getElementById(id);if(el)el.value=t}const a=document.getElementById('vf189RegisteredFrom'),b=document.getElementById('vf189RegisteredTo');if(a)a.value='';if(b)b.value='';void vf189SearchResults()}
function vf189ResultSearchHtml(d){const f=state.vf189ResultSearchFilters||{from:adminToday(),to:adminToday(),registeredFrom:'',registeredTo:'',lotteryId:'all',includeHistory:false};return `<div class="card"><h2>Buscar resultados guardados por fecha</h2><p class="small">La <b>fecha del sorteo</b> viene de la fuente. La <b>fecha de registro</b> indica cuándo LIZLOTTERY lo recibió y lo guardó.</p><div class="vf189-filter-grid"><label>Desde fecha del sorteo<input id="vf189DrawFrom" class="inp" type="date" value="${vf152Esc(f.from||'')}"></label><label>Hasta fecha del sorteo<input id="vf189DrawTo" class="inp" type="date" value="${vf152Esc(f.to||'')}"></label><label>Registrado desde<input id="vf189RegisteredFrom" class="inp" type="date" value="${vf152Esc(f.registeredFrom||'')}"></label><label>Registrado hasta<input id="vf189RegisteredTo" class="inp" type="date" value="${vf152Esc(f.registeredTo||'')}"></label><label>Lotería<select id="vf189Lottery" class="inp"><option value="all">Todas las loterías</option>${(d.lotteries||[]).map(l=>`<option value="${l.id}" ${String(f.lotteryId)===String(l.id)?'selected':''}>${vf152Esc(l.name)}</option>`).join('')}</select></label></div><div class="vf189-filter-actions"><label class="small"><input id="vf189IncludeHistory" type="checkbox" ${f.includeHistory?'checked':''}> Mostrar historial permanente de registros y cambios</label><button class="btn" onclick="vf189SearchResults()">🔎 Buscar</button><button class="btn ghost" onclick="vf189SetResultSearchToday()">Hoy</button><button class="btn ghost" onclick="vf189ClearResultSearch()">Limpiar búsqueda</button></div>${state.vf189ResultSearchActive?`<div class="vf189-result-meta"><span>${Number(state.vf189ResultSearchMeta?.total||0)} resultado(s)</span><span>${Number(state.vf189ResultSearchMeta?.historyTotal||0)} evento(s) históricos</span><span>Revisión resultados: ${Number(state.vf189ResultSearchMeta?.resultRevision||d.resultRevision||0)}</span></div>`:''}</div>`}
function vf189RegisteredLabel(r){return r.registeredAt?fmtDt(r.registeredAt):r.createdAt?fmtDt(r.createdAt):'Migrado del historial anterior'}
function vf189LedgerHtml(){const rows=vf189ResultLedgerRows();if(!state.vf189ResultSearchFilters?.includeHistory)return '';return `<div class="card"><h2>Historial permanente de resultados</h2><p class="small">Este historial conserva cuándo se registró, aprobó, migró, eliminó o fusionó cada resultado.</p><div class="vf155-table-scroll"><table class="table"><tr><th>Evento</th><th>Registrado</th><th>Fecha sorteo</th><th>Hora</th><th>Lotería</th><th>Premios</th><th>Fuente</th></tr>${rows.map(r=>`<tr><td><span class="vf189-ledger-event">${vf152Esc(r.event||'REGISTRO')}</span></td><td>${vf152Esc(fmtDt(r.recordedAt||r.registeredAt))}</td><td>${vf152Esc(r.date||'—')}</td><td>${vf152Esc(formatAdminClock12(r.drawTime))}</td><td><b>${vf152Esc(r.lottery||r.lotteryId||'—')}</b></td><td><b>${vf152Esc(r.first||'—')} · ${vf152Esc(r.second||'—')} · ${vf152Esc(r.third||'—')}</b></td><td>${vf152Esc(r.sourceName||r.source||'—')}</td></tr>`).join('')||'<tr><td colspan="7">No hay eventos para esos filtros.</td></tr>'}</table></div></div>`}

vf183ResultsHtml=function(d){
  const today=adminToday(),rows=vf189ResultRows(d),sources=d.resultSources||[],pending=(d.resultConflicts||[]).length;
  return `<h1>Resultados por fecha e historial</h1><div class="vf184-results-kpis"><div class="vf184-result-kpi"><small>Resultados mostrados</small><b>${rows.length}</b></div><div class="vf184-result-kpi"><small>Fuentes activas</small><b>${sources.filter(x=>x.active).length}</b></div><div class="vf184-result-kpi"><small>Revisión pendiente</small><b style="color:${pending?'#f59e0b':'#22c55e'}">${pending}</b></div><div class="vf184-result-kpi"><small>Revisión de sincronización</small><b>${Number(d.resultRevision||0)}</b></div></div>${vf183ResultReviewHtml(d)}<div class="vf189-sync-note"><b>Sincronización web ↔ APK corregida</b><div class="small">Los resultados se guardan primero y después se notifica a la APK. Cada sorteo conserva su fecha, hora y fecha de registro independiente.</div></div>${vf189ResultSearchHtml(d)}<div class="card"><h2>Registrar resultado manual</h2><div class="row"><select id="rlottery" class="inp">${(d.lotteries||[]).map(l=>`<option value="${l.id}">${vf152Esc(l.name)}</option>`).join('')}</select><input id="rdate" class="inp multi-date" type="date" data-multi-date value="${today}" title="Fecha real del sorteo"><input id="rtime" class="inp" type="time" title="Hora del sorteo"><input id="r1" class="inp" placeholder="1ro" maxlength="2"><input id="r2" class="inp" placeholder="2do" maxlength="2"><input id="r3" class="inp" placeholder="3ro" maxlength="2"><input id="r4" class="inp" placeholder="4to" maxlength="2"><button class="btn" onclick="saveResult()">Guardar manual</button></div></div><div class="card"><div class="row" style="justify-content:space-between;align-items:center"><div><h2 style="margin-bottom:2px">Resultados confirmados</h2><p class="small" style="margin:0">Ordenados por fecha y hora real del sorteo.</p></div><button class="btn ghost" onclick="importSources()">↻ Sincronizar fuentes ahora</button></div><div class="vf155-table-scroll" style="margin-top:12px"><table class="table"><tr><th>Fecha sorteo</th><th>Hora</th><th>Lotería</th><th>1ro</th><th>2do</th><th>3ro</th><th>4to</th><th>Fuente</th><th>Registrado en sistema</th><th>Acción</th></tr>${rows.map(r=>{const manual=String(r.source||'manual').toLowerCase()==='manual';return `<tr><td><b>${vf152Esc(r.date||'')}</b></td><td>${vf152Esc(formatAdminClock12(r.drawTime))}</td><td><b>${vf152Esc(r.lottery||r.lotteryId||'')}</b>${r.drawName?`<br><span class="small">${vf152Esc(r.drawName)}</span>`:''}</td><td><b>${vf152Esc(r.first||'—')}</b></td><td><b>${vf152Esc(r.second||'—')}</b></td><td><b>${vf152Esc(r.third||'—')}</b></td><td>${vf152Esc(r.fourth||'—')}</td><td>${resultSourceBadge(r)}</td><td>${vf152Esc(vf189RegisteredLabel(r))}</td><td>${manual?`<button class="btn smallbtn danger" onclick="vf155DeleteManualResult(${r.id})">Eliminar</button>`:'<span class="small">Protegido</span>'}</td></tr>`}).join('')||'<tr><td colspan="10">No hay resultados para esas fechas.</td></tr>'}</table></div></div>${vf189LedgerHtml()}`;
};

saveResult=async function(){
  const dateEl=document.getElementById('rdate'),dates=window.MultiDatePicker?.getDates?MultiDatePicker.getDates(dateEl):[dateEl?.value].filter(Boolean);if(!dates.length)return alert('Seleccione al menos una fecha');
  const payload={lotteryId:document.getElementById('rlottery')?.value,dates,drawTime:document.getElementById('rtime')?.value||'',first:document.getElementById('r1')?.value||'',second:document.getElementById('r2')?.value||'',third:document.getElementById('r3')?.value||'',fourth:document.getElementById('r4')?.value||''};
  const r=await api('/api/results',{method:'POST',body:JSON.stringify(payload)});if(!r.ok)return alert(r.message||'No se pudo guardar');alert(`Resultado guardado en ${dates.length} fecha(s). Tickets recalculados: ${Number(r.touched||0)}`);state.vf189ResultSearchFilters={from:dates[0],to:dates[dates.length-1],registeredFrom:'',registeredTo:'',lotteryId:'all',includeHistory:false};await refresh();setTimeout(()=>void vf189SearchResults(true),0)
};

const vf189PreviousBackgroundSync=vf159BackgroundSync;
vf159BackgroundSync=async function(){const out=await vf189PreviousBackgroundSync();if(state.tab==='resultados'){
  const ae=document.activeElement,typing=!!(ae&&['INPUT','SELECT','TEXTAREA'].includes(ae.tagName));if(!typing){if(state.vf189ResultSearchActive)await vf189SearchResults(true);else render()}
}return out};

window.vf189SearchResults=vf189SearchResults;window.vf189ClearResultSearch=vf189ClearResultSearch;window.vf189SetResultSearchToday=vf189SetResultSearchToday;window.vf189QuickResultDates=vf189QuickResultDates;
// ==================== FIN V189 UI ====================


// ==================== LIZLOTTERY V5 · V190 APK ESTABLE + SIN PARPADEO ====================
let vf190DeviceRenderTimer=null;
let vf190LastDeviceSnapshotSignature='';
let vf190LastBackgroundRevision={data:0,settings:0,results:0};
function vf190DeviceSnapshotSignature(){
  return JSON.stringify((state.data?.devices||[]).map(x=>[x.id,x.authorized,x.blocked,x.linked,x.userId,x.activatedAt,x.lastSeenAt,x.wsOnline,x.seenOnline,x.activeSessionCount,x.deviceProofCompatibilityMode,x.deviceProofRebindRequired,x.enrollmentCode]));
}
function vf190MarkFreshData(){
  const pill=document.querySelector('.vf184-live-pill');
  if(!pill)return;
  pill.title='Datos sincronizados en segundo plano sin recargar la pantalla';
  pill.classList.add('vf190-data-pulse');
  clearTimeout(state.vf190PulseTimer);
  state.vf190PulseTimer=setTimeout(()=>pill?.classList.remove('vf190-data-pulse'),900);
}
queueEquiposRender=function(){
  const signature=vf190DeviceSnapshotSignature();
  if(signature===vf190LastDeviceSnapshotSignature)return;
  vf190LastDeviceSnapshotSignature=signature;
  if(isEquiposFormFocused()){state.equiposRenderQueued=true;updateEquiposPendingBanner();return}
  clearTimeout(vf190DeviceRenderTimer);
  vf190DeviceRenderTimer=setTimeout(()=>{
    if(state.tab!=='equipos')return;
    const main=document.querySelector('.main');
    const scrollY=main?.scrollTop||window.scrollY||0;
    state.equiposRenderQueued=false;
    render();
    requestAnimationFrame(()=>{const next=document.querySelector('.main');if(next)next.scrollTop=scrollY;else window.scrollTo(0,scrollY)});
  },700);
};
startDeviceLivePoll=function(){
  clearInterval(deviceLiveTimer);
  const ms=state.tab==='equipos'?15000:30000;
  deviceLiveTimer=setInterval(async()=>{
    if(!state.user||!LIVE_DEVICE_TABS.includes(state.tab))return;
    const before=vf190DeviceSnapshotSignature();
    if(state.tab==='equipos'){
      const snap=await refreshLiveDevices();if(!snap?.ok)return;
      const after=vf190DeviceSnapshotSignature();
      if(after!==before)queueEquiposRender();
      return;
    }
    await refreshLiveDevices();
  },ms);
};
// El temporizador antiguo continúa llamando esta función, pero V190 solo actualiza el estado.
// No reemplaza el DOM cada 5 segundos ni cuando la APK conecta/desconecta.
vf159BackgroundSync=async function(){
  if(vf159BackgroundSyncInFlight||!token||!state.user)return null;
  vf159BackgroundSyncInFlight=true;
  try{
    const next=await api('/api/bootstrap?_='+Date.now());
    if(next?.ok===false)return next;
    const before={data:Number(state._dataRevision||0),settings:Number(state._settingsRevision||0),results:Number(state.data?.resultRevision||0)};
    if(!vf163ApplyBootstrap(next,'v190-background-sync'))return next;
    if(LIVE_DEVICE_TABS.includes(state.tab))await refreshLiveDevices();
    const after={data:Number(state._dataRevision||vf163DataRevisionOf(next)||0),settings:Number(state._settingsRevision||vf163SettingsRevisionOf(next)||0),results:Number(next.resultRevision||next.data?.resultRevision||state.data?.resultRevision||0)};
    if(before.data!==after.data||before.settings!==after.settings||before.results!==after.results)vf190MarkFreshData();
    vf190LastBackgroundRevision=after;
    return next;
  }catch(e){console.warn('[V190 BG SYNC]',e);return null}
  finally{vf159BackgroundSyncInFlight=false}
};
// LIZLOTTERY_R49_H1_REPAIR_REBIND_UI
async function repairApkAccess(id,code){
  if(!canRepairRegisteredDevices())return alert('La reparación de dispositivos no está habilitada para su perfil.');
  const master=isSuperAdmin();
  const accountPassword=prompt((master?'SEGURIDAD MASTER':'SEGURIDAD DEL SUBADMINISTRADOR')+'\n\nEscriba su contraseña actual para reiniciar la identidad de '+code+':');
  if(accountPassword===null)return;
  const reason=prompt('Motivo obligatorio de la reparación:','Reinstalación o cambio autorizado del equipo');
  if(reason===null)return;
  if(String(reason).trim().length<8)return alert('Escriba un motivo de al menos 8 caracteres');
  if(!confirm('¿Reiniciar la identidad criptográfica de '+code+'?\n\nSe cerrarán sus sesiones y la APK deberá volver a vincular la instalación.'))return;
  const r=await api('/api/devices/'+id+'/repair-apk-access',{method:'POST',body:JSON.stringify({accountPassword,reason:String(reason).trim()})});
  if(!r.ok)return alert(r.message||'No se pudo reparar el acceso de la APK');
  alert('Reparación preparada. Abra la APK dentro de 15 minutos. Se conservarán el mismo código de equipo y el mismo código de activación.');
  await refreshLiveDevices();
  if(state.tab==='equipos')queueEquiposRender();else if(state.tab==='dispositivos')render();
}
(function vf190InstallVisualStabilityCss(){
  if(document.getElementById('vf190VisualStabilityCss'))return;
  const st=document.createElement('style');st.id='vf190VisualStabilityCss';st.textContent=`
    #app,.vf184-shell,.vf184-workspace,.main{animation:none!important}
    .vf184-live-pill{transition:box-shadow .2s ease,transform .2s ease}
    .vf184-live-pill.vf190-data-pulse{box-shadow:0 0 0 4px rgba(34,197,94,.16);transform:translateY(-1px)}
    .main{overflow-anchor:auto}
  `;document.head.appendChild(st);
})();
window.repairApkAccess=repairApkAccess;
// ==================== FIN V190 UI ====================

// LIZLOTTERY_R49_H4_PROTECCION_INSPECCION_SUBADMIN
// El clic derecho y Copiar/Pegar permanecen habilitados intencionalmente.
(function vfR49H4InstallAdminPrivacyGuard(){
  if(window.__vfR49H4AdminPrivacyGuard)return;
  window.__vfR49H4AdminPrivacyGuard=true;
  const consoleOriginal={};
  const consoleMethods=['log','debug','info','warn','error','dir','table','trace'];
  let consoleMuted=false,devtoolSamples=0,locking=false;
  for(const method of consoleMethods){try{consoleOriginal[method]=console[method]?.bind(console)}catch{}}
  function protectedSession(){
    try{return !!state?.user&&!isSuperAdmin()}catch{return false}
  }
  function restoreConsole(){
    if(!consoleMuted)return;
    for(const method of consoleMethods)if(consoleOriginal[method]){try{console[method]=consoleOriginal[method]}catch{}}
    consoleMuted=false;
  }
  function muteConsole(){
    if(consoleMuted)return;
    for(const method of consoleMethods){try{console[method]=function(){}}catch{}}
    consoleMuted=true;
  }
  function blockedShortcut(event){
    if(!protectedSession())return false;
    const key=String(event.key||'').toUpperCase();
    const ctrl=event.ctrlKey||event.metaKey;
    const inspect=key==='F12'||(ctrl&&event.shiftKey&&['I','J','C','K','M','P'].includes(key))||(ctrl&&!event.shiftKey&&['U','S'].includes(key))||(event.metaKey&&event.altKey&&['I','J','C','U'].includes(key));
    if(!inspect)return false;
    event.preventDefault();event.stopPropagation();
    if(typeof event.stopImmediatePropagation==='function')event.stopImmediatePropagation();
    try{alert('Esta opción no está disponible en esta cuenta.')}catch{}
    return true;
  }
  async function closeProtectedSession(){
    if(locking||!protectedSession())return;
    locking=true;
    const overlay=document.createElement('div');
    overlay.id='vfR49H4PrivacyOverlay';
    overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#020617;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font:700 18px Arial;padding:24px';
    overlay.textContent='Sesión protegida. Inicie sesión nuevamente.';
    document.documentElement.appendChild(overlay);
    try{await api('/api/auth/logout',{method:'POST'})}catch{}
    try{sessionStorage.removeItem(ADMIN_TOKEN_KEY);localStorage.removeItem(ADMIN_TOKEN_KEY)}catch{}
    token='';
    try{state.user=null;state.role=null;state.data=null}catch{}
    setTimeout(()=>location.reload(),350);
  }
  document.addEventListener('keydown',blockedShortcut,true);
  // NO se registra ningún listener de contextmenu: clic derecho sigue disponible.
  setInterval(()=>{
    if(!protectedSession()){
      devtoolSamples=0;restoreConsole();return;
    }
    muteConsole();
    if(document.visibilityState!=='visible'||!document.hasFocus()){devtoolSamples=0;return}
    const widthGap=Math.max(0,Number(window.outerWidth||0)-Number(window.innerWidth||0));
    const heightGap=Math.max(0,Number(window.outerHeight||0)-Number(window.innerHeight||0));
    const suspicious=(Number(window.innerWidth||0)>700&&widthGap>360)||heightGap>300;
    devtoolSamples=suspicious?devtoolSamples+1:0;
    if(devtoolSamples>=5)void closeProtectedSession();
  },1000);
})();



// ==================== LIZLOTTERY R50 H3 · HORARIOS, RESULTADOS Y TIEMPO REAL ====================
let vf193StableRenderTimer=null,vf193LastTransitionRefreshAt=0;
function vf193Esc(v){return typeof vf152Esc==='function'?vf152Esc(v):String(v??'')}
function vf193Fmt(v){if(!v)return 'Nunca';try{return fmtDt(v)}catch{return String(v)}}
function vf193Sync(d=state.data||{}){return d.resultSync||{lastSyncAt:d.settings?.lastResultSyncAt||null,nextSyncAt:null,lastError:d.settings?.lastResultSyncError||'',lastSourceUsed:d.settings?.lastResultSourceUsed||'',state:d.settings?.resultSyncState||'idle'}}
function vf193SyncStatusHtml(d=state.data||{}){const s=vf193Sync(d),on=adminWsConnected,label={running:'Sincronizando',ok:'Actualizado',error:'Error',disabled:'Desactivado','waiting-source':'Sin fuentes',idle:'En espera',starting:'Iniciando'}[s.state]||s.state||'En espera';return `<div id="vf193SyncStatusCard" class="card vf193-sync-card"><div class="vf193-sync-grid"><div><small>Servidor</small><b class="${on?'vf193-ok':'vf193-warn'}">${on?'● Conectado':'○ Reconectando'}</b></div><div><small>Estado</small><b>${vf193Esc(label)}</b></div><div><small>Última sincronización</small><b>${vf193Esc(vf193Fmt(s.lastSyncAt||s.lastResultSyncAt))}</b></div><div><small>Próxima sincronización</small><b>${vf193Esc(vf193Fmt(s.nextSyncAt))}</b></div><div><small>Fuente utilizada</small><b>${vf193Esc(s.lastSourceUsed||'—')}</b></div><div><small>Último error</small><b class="${s.lastError?'vf193-error':''}">${vf193Esc(s.lastError||'Ninguno')}</b></div></div></div>`}
(function(){if(document.getElementById('vf193Css'))return;const st=document.createElement('style');st.id='vf193Css';st.textContent=`.vf193-sync-card{border-color:#0ea5e9!important;padding:12px 14px!important}.vf193-sync-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px}.vf193-sync-grid>div{display:flex;flex-direction:column;gap:3px}.vf193-sync-grid small{color:#94a3b8}.vf193-sync-grid b{font-size:12px;word-break:break-word}.vf193-ok{color:#22c55e}.vf193-warn{color:#facc15}.vf193-error{color:#f87171}.vf193-countdown{margin-top:8px;padding:7px 9px;border:1px solid #334155;border-radius:9px;background:#0f172a;font-variant-numeric:tabular-nums}.vf184-live-pill.vf193-offline{color:#facc15}.vf184-live-pill.vf193-online{color:#86efac}@media(max-width:700px){.vf193-sync-grid{grid-template-columns:1fr 1fr}}`;document.head.appendChild(st)})();
const vf193OldResults=vf183ResultsHtml;vf183ResultsHtml=d=>vf193SyncStatusHtml(d)+vf193OldResults(d);
const vf193OldRender=render;render=function(){const out=vf193OldRender();setTimeout(vf193AfterRender,0);return out};
function vf193AfterRender(){vf193Pill();vf193InstallCountdowns()}
function vf193Pill(){const p=document.querySelector('.vf184-live-pill');if(!p)return;if(p.classList.contains('vf217-syncing')||p.classList.contains('vf217-slow')||p.classList.contains('vf217-ok'))return;const s=vf193Sync(),grace=!adminWsConnected&&Date.now()<Number(vf218WsGraceUntil||0);p.classList.toggle('vf193-online',adminWsConnected||grace);p.classList.toggle('vf193-offline',!adminWsConnected&&!grace);p.innerHTML=(adminWsConnected||grace)?'<i></i> Sistema estable':'<i></i> Conexión lenta · últimos datos visibles';p.title=`Última sincronización: ${vf193Fmt(s.lastSyncAt||s.lastResultSyncAt)}${s.lastError?' · '+s.lastError:''}`}
function vf193Clock(sec){sec=Math.max(0,Math.floor(Number(sec||0)));return `${String(Math.floor(sec/3600)).padStart(2,'0')}:${String(Math.floor((sec%3600)/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`}
function vf193InstallCountdowns(){if(state.tab!=='horarios')return;const cards=[...document.querySelectorAll('.main.tab-horarios .vf202-schedule-grid>.vf202-schedule-card')],lots=state.data?.lotteries||[];cards.forEach((card,i)=>{const lot=lots[i];if(!lot)return;let box=card.querySelector('.vf193-countdown');if(!box){box=document.createElement('div');box.className='vf193-countdown';const anchor=card.querySelector('.vf202-schedule-head');anchor?.insertAdjacentElement('afterend',box)}const sec=Math.max(0,Number(lot.remainingSeconds||0));box.dataset.end=lot.isOpen?String(Date.now()+sec*1000):'0';box.innerHTML=lot.isOpen?`Cierra en: <b>${vf193Clock(sec)}</b>`:'Estado del contador: <b>Cerrada</b>'})}
setInterval(()=>{document.querySelectorAll('.vf193-countdown[data-end]').forEach(box=>{const end=Number(box.dataset.end||0);if(!end)return;const sec=Math.max(0,Math.ceil((end-Date.now())/1000));const b=box.querySelector('b');if(b)b.textContent=vf193Clock(sec);if(sec===0&&Date.now()-vf193LastTransitionRefreshAt>5000){vf193LastTransitionRefreshAt=Date.now();void vf159BackgroundSync()}});vf193Pill()},1000);
function vf193Safe(){const e=document.activeElement;return !state.vf156ModalOpen&&!(e&&['INPUT','SELECT','TEXTAREA'].includes(e.tagName))}
function vf193QueueRender(){if(!vf193Safe())return;clearTimeout(vf193StableRenderTimer);vf193StableRenderTimer=setTimeout(()=>{if(!vf193Safe())return;const m=document.querySelector('.main'),y=m?.scrollTop||window.scrollY||0;vf217SmoothRender();requestAnimationFrame(()=>{const n=document.querySelector('.main');if(n)n.scrollTop=y;else window.scrollTo(0,y)})},180)}
const vf193OldBg=vf159BackgroundSync;vf159BackgroundSync=async function(){const b=[Number(state._dataRevision||0),Number(state._settingsRevision||0),Number(state.data?.resultRevision||0)];const out=await vf193OldBg();const c=[Number(state._dataRevision||0),Number(state._settingsRevision||0),Number(state.data?.resultRevision||0)];if(b.some((x,i)=>x!==c[i])){if(state.tab==='resultados'&&state.vf189ResultSearchActive&&vf193Safe())await vf189SearchResults(true);else if(['resultados','horarios','loterias','fuentes','syncapk','dashboard'].includes(state.tab))vf193QueueRender()}vf193Pill();return out};
const vf193OldConnect=connectAdminWs;
let vf218WsGraceTimer=0,vf218WsReconnectTimer=0,vf218WsAttempt=0,vf218WsGraceUntil=0;
function vf218ClearWsTimers(){if(vf218WsGraceTimer){clearTimeout(vf218WsGraceTimer);vf218WsGraceTimer=0}if(vf218WsReconnectTimer){clearTimeout(vf218WsReconnectTimer);vf218WsReconnectTimer=0}}
function vf218ScheduleWsReconnect(){
  if(!token||document.visibilityState==='hidden'||vf218WsReconnectTimer)return;
  const delay=Math.min(15000,3000+vf218WsAttempt*2500);vf218WsAttempt=Math.min(5,vf218WsAttempt+1);
  vf218WsReconnectTimer=setTimeout(()=>{vf218WsReconnectTimer=0;connectAdminWs()},delay);
}
connectAdminWs=function(){
  if(!token)return;
  if(adminWs&&(adminWs.readyState===WebSocket.OPEN||adminWs.readyState===WebSocket.CONNECTING))return adminWs;
  vf218ClearWsTimers();
  const out=vf193OldConnect(),socket=adminWs;
  if(!socket)return out;
  const originalOpen=socket.onopen,originalClose=socket.onclose,originalError=socket.onerror;
  socket.onopen=function(ev){
    vf218ClearWsTimers();vf218WsAttempt=0;vf218WsGraceUntil=0;
    if(typeof originalOpen==='function')originalOpen.call(this,ev);
    vf217SetSyncUi('', 'Sistema conectado');
  };
  socket.onclose=function(ev){
    adminWsConnected=false;vf218WsGraceUntil=Date.now()+15000;
    if(state.tab==='equipos')updateEquiposPendingBanner();
    clearTimeout(vf218WsGraceTimer);
    vf218WsGraceTimer=setTimeout(()=>{if(!adminWsConnected)vf217SetSyncUi('slow','Conexión lenta · últimos datos visibles')},15000);
    vf218ScheduleWsReconnect();
  };
  socket.onerror=function(ev){
    if(typeof originalError==='function')originalError.call(this,ev);
    vf218ScheduleWsReconnect();
  };
  return out;
};
window.addEventListener('online',()=>{if(token){vf218ScheduleWsReconnect();setTimeout(()=>void vf159BackgroundSync(),1200)}});
window.addEventListener('offline',()=>{clearTimeout(vf218WsGraceTimer);vf218WsGraceTimer=setTimeout(()=>{if(!navigator.onLine)vf217SetSyncUi('slow','Sin internet · últimos datos visibles')},15000)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&token){vf218ScheduleWsReconnect();setTimeout(()=>void vf159BackgroundSync(),1200)}});
setInterval(()=>{if(token&&state.user&&!adminWsConnected)vf218ScheduleWsReconnect()},15000);
async function vf193RefreshStatusCard(){const card=document.getElementById('vf193SyncStatusCard');if(!card||!token)return;const r=await api('/api/results/auto-rd-status?_='+Date.now());if(!r?.ok)return;if(state.data)state.data.resultSync=r.data||{};card.outerHTML=vf193SyncStatusHtml({resultSync:r.data||{}})}setInterval(()=>void vf193RefreshStatusCard(),5000);
vf155LoadRdStatus=async function(){const box=document.getElementById('vf155RdStatusBox');if(!box)return;box.innerHTML='<span class="small">Consultando backend…</span>';const r=await api('/api/results/auto-rd-status?_='+Date.now());if(!r.ok){box.innerHTML='<span class="vf155-state off">❌ '+vf193Esc(r.message||'Sin estado')+'</span>';return}const d=r.data||{};if(state.data)state.data.resultSync=d;box.innerHTML=vf193SyncStatusHtml({resultSync:d})+((d.activeSources||[]).map(x=>`<div class="small vf155-rd-source">${x.lastStatus==='OK'?'✅':'⚠️'} <b>${vf193Esc(x.name)}</b> · prioridad ${x.priority} · ${vf193Esc(x.lastStatus||'—')}${x.lastError?' · '+vf193Esc(x.lastError):''}</div>`).join('')||'<p class="small">Sin fuente activa: configure y acepte una vista previa antes de sincronizar.</p>')};
// ==================== FIN R50 H3 UI ====================
// ==================== LIZLOTTERY R50 H4 · PERSISTENCIA, PIN Y SERVIDOR BLOQUEADO ====================

// R50 H6: el POS muestra una sola fila por jugada aunque existan varias loterías; el backend conserva el detalle interno.


// ==================== LIZLOTTERY R50 H12 · HORARIOS COMPACTOS ====================
(function(){
  if(document.getElementById('vf202ScheduleCss'))return;
  const st=document.createElement('style');st.id='vf202ScheduleCss';
  st.textContent=`.main.tab-horarios .vf202-schedule-all{display:flex;align-items:end;gap:10px;flex-wrap:wrap;padding:12px}.main.tab-horarios .vf202-schedule-all label,.main.tab-horarios .vf202-schedule-times label{display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:800;color:#cbd5e1}.main.tab-horarios .vf202-time-input{width:132px!important;max-width:132px!important;min-width:112px!important;height:38px!important;padding:6px 9px!important;font-size:14px!important}.main.tab-horarios .vf202-schedule-grid{grid-template-columns:repeat(auto-fit,minmax(230px,1fr))!important;gap:10px!important}.main.tab-horarios .vf202-schedule-card{padding:12px!important}.main.tab-horarios .vf202-schedule-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}.main.tab-horarios .vf202-schedule-head h3{margin:0;font-size:15px}.main.tab-horarios .vf202-schedule-state{font-size:10px;font-weight:900;padding:4px 7px;border-radius:999px}.main.tab-horarios .vf202-open .vf202-schedule-state{background:#14532d;color:#bbf7d0}.main.tab-horarios .vf202-closed .vf202-schedule-state{background:#7f1d1d;color:#fecaca}.main.tab-horarios .vf202-schedule-times{display:flex;gap:8px;flex-wrap:wrap}.main.tab-horarios .vf202-save-schedule{margin-top:10px;padding:8px 12px!important;font-size:12px!important}.main.tab-horarios .vf193-countdown{font-size:11px!important;padding:6px 8px!important;margin:0 0 8px!important}@media(max-width:600px){.main.tab-horarios .vf202-schedule-all{display:grid;grid-template-columns:1fr 1fr}.main.tab-horarios .vf202-schedule-all .btn{grid-column:1/-1}.main.tab-horarios .vf202-time-input{width:100%!important;max-width:none!important}.main.tab-horarios .vf202-schedule-times{display:grid;grid-template-columns:1fr 1fr}}`;
  document.head.appendChild(st);
})();
// ==================== FIN R50 H12 UI ====================

const vf202OldBackgroundSync=vf159BackgroundSync;
vf159BackgroundSync=async function(){
  const before=(state.data?.lotteries||[]).map(l=>String(l.id)+':'+String(l.isOpen)).join('|');
  const out=await vf202OldBackgroundSync();
  const after=(state.data?.lotteries||[]).map(l=>String(l.id)+':'+String(l.isOpen)).join('|');
  if(state.tab==='horarios'&&before!==after)vf193QueueRender();
  return out;
};

// LIZLOTTERY_R50_H28_SEASONAL_AND_CLEAN_SUNMI_THEMES


// ==================== LIZLOTTERY H27 · REDISEÑO ELEGANTE Y ARMÓNICO ====================
function vf212SetVar(name,value){document.body.style.setProperty('--vf-e-'+name,String(value||''))}
function vf212EnsureElegantSystemStyle(){
  if(document.getElementById('vf212-elegant-system'))return;
  const style=document.createElement('style');style.id='vf212-elegant-system';style.textContent=`
  body.vf-role-designed{font-family:"Segoe UI",Inter,Arial,sans-serif!important;background:var(--vf-e-bg)!important;color:var(--vf-e-text)!important;letter-spacing:0!important}
  body.vf-role-designed *{box-sizing:border-box}
  body.vf-role-designed .vf184-shell,body.vf-role-designed .vf184-workspace,body.vf-role-designed .main,body.vf-role-designed .vf184-page-enter{background:var(--vf-e-bg)!important;color:var(--vf-e-text)!important}
  body.vf-role-designed .main{padding:18px 22px 28px!important}
  body.vf-role-designed .vf184-page-enter{max-width:1480px;margin:0 auto}

  /* Navegación elegante */
  body.vf-role-designed .vf184-sidebar,body.vf-role-designed .side{background:var(--vf-e-nav)!important;border-right:1px solid var(--vf-e-line)!important;box-shadow:10px 0 32px rgba(23,42,58,.08)!important;color:var(--vf-e-text)!important}
  body.vf-role-designed .vf184-side-brand{padding:18px 14px 13px!important;border-bottom:1px solid var(--vf-e-line)!important;background:var(--vf-e-surface)!important}
  body.vf-role-designed .vf184-user-mini{background:var(--vf-e-surface-soft)!important;border:1px solid var(--vf-e-line)!important;border-radius:13px!important;box-shadow:none!important}
  body.vf-role-designed .vf184-user-mini b,body.vf-role-designed .vf184-user-mini small{color:var(--vf-e-text)!important}
  body.vf-role-designed .vf184-nav{padding:12px 8px 16px!important}
  body.vf-role-designed .vf184-nav-section>span{color:var(--vf-e-muted)!important;letter-spacing:1.05px!important;font-size:8px!important;padding:4px 10px 6px!important}
  body.vf-role-designed .vf184-nav button{min-height:39px!important;margin:1px 0!important;padding:8px 10px!important;border:1px solid transparent!important;border-radius:10px!important;background:transparent!important;color:var(--vf-e-text)!important;font-size:11px!important;font-weight:750!important;box-shadow:none!important;transition:background .16s ease,border-color .16s ease,transform .16s ease!important}
  body.vf-role-designed .vf184-nav button:hover{background:var(--vf-e-accent-soft)!important;border-color:var(--vf-e-accent-line)!important;transform:translateX(2px)}
  body.vf-role-designed .vf184-nav button.on{background:linear-gradient(135deg,var(--vf-e-accent2),var(--vf-e-accent))!important;color:var(--vf-e-on-accent)!important;border-color:var(--vf-e-accent2)!important;box-shadow:0 7px 17px var(--vf-e-accent-shadow)!important}
  body.vf-role-designed .vf184-nav button.nav-highlight:not(.on){background:var(--vf-e-accent-soft)!important;color:var(--vf-e-accent2)!important;border-color:var(--vf-e-accent-line)!important}
  body.vf-role-designed .vf184-nav button.on .vf159-nav-label,body.vf-role-designed .vf184-nav button.on .vf159-nav-icon{color:var(--vf-e-on-accent)!important}
  body.vf-role-designed .vf184-side-actions{background:var(--vf-e-surface)!important;border-top:1px solid var(--vf-e-line)!important;padding:10px 8px!important}
  body.vf-role-designed .vf184-pos-btn{background:linear-gradient(135deg,var(--vf-e-accent2),var(--vf-e-accent))!important;color:var(--vf-e-on-accent)!important;border:0!important;border-radius:10px!important;box-shadow:0 6px 15px var(--vf-e-accent-shadow)!important}
  body.vf-role-designed .vf184-logout-btn{background:var(--vf-e-danger-soft)!important;color:var(--vf-e-danger)!important;border:1px solid var(--vf-e-danger-line)!important;border-radius:10px!important}

  /* Barra superior y superficies */
  body.vf-role-designed .vf184-topbar{background:var(--vf-e-surface)!important;border:1px solid var(--vf-e-line)!important;border-top:0!important;border-radius:0 0 14px 14px!important;box-shadow:0 5px 18px rgba(23,42,58,.07)!important;color:var(--vf-e-text)!important;padding:10px 16px!important}
  body.vf-role-designed .vf184-eyebrow{color:var(--vf-e-muted)!important;font-size:8px!important;letter-spacing:1.2px!important}
  body.vf-role-designed #vf184ModuleTitle{font-size:17px!important;color:var(--vf-e-text)!important}
  body.vf-role-designed .vf184-live-pill{background:var(--vf-e-success-soft)!important;color:var(--vf-e-success)!important;border:1px solid var(--vf-e-success-line)!important;box-shadow:none!important}
  body.vf-role-designed .vf184-icon-btn,body.vf-role-designed .vf184-user-chip{background:var(--vf-e-surface)!important;color:var(--vf-e-text)!important;border:1px solid var(--vf-e-line)!important;box-shadow:none!important}
  body.vf-role-designed .vf184-user-chip span,body.vf-role-designed .vf184-avatar{background:linear-gradient(135deg,var(--vf-e-accent2),var(--vf-e-accent))!important;color:var(--vf-e-on-accent)!important}

  body.vf-role-designed .card,body.vf-role-designed .panel,body.vf-role-designed .box,body.vf-role-designed details,body.vf-role-designed .modal-content{background:var(--vf-e-surface)!important;color:var(--vf-e-text)!important;border:1px solid var(--vf-e-line)!important;border-radius:var(--vf-e-radius)!important;box-shadow:0 6px 20px rgba(23,42,58,.065)!important}
  body.vf-role-designed .card{padding:15px!important}
  body.vf-role-designed h1{font-size:24px!important;line-height:1.15!important;color:var(--vf-e-text)!important;letter-spacing:-.35px!important}
  body.vf-role-designed h2{font-size:18px!important;color:var(--vf-e-text)!important;letter-spacing:-.2px!important}
  body.vf-role-designed h3{font-size:15px!important;color:var(--vf-e-text)!important}
  body.vf-role-designed p,body.vf-role-designed .small,body.vf-role-designed small,body.vf-role-designed label,body.vf-role-designed summary{color:var(--vf-e-muted)!important}
  body.vf-role-designed b,body.vf-role-designed strong,body.vf-role-designed td,body.vf-role-designed th{color:var(--vf-e-text)!important}
  body.vf-role-designed input:not([type=checkbox]):not([type=radio]):not([type=color]),body.vf-role-designed select,body.vf-role-designed textarea,body.vf-role-designed .inp{background:var(--vf-e-input)!important;color:var(--vf-e-text)!important;border:1px solid var(--vf-e-line)!important;border-radius:10px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.72)!important;min-height:39px!important}
  body.vf-role-designed input:focus,body.vf-role-designed select:focus,body.vf-role-designed textarea:focus{outline:0!important;border-color:var(--vf-e-accent)!important;box-shadow:0 0 0 3px var(--vf-e-accent-soft)!important}
  body.vf-role-designed input::placeholder,body.vf-role-designed textarea::placeholder{color:var(--vf-e-muted)!important;opacity:.75!important}
  body.vf-role-designed input[type=checkbox],body.vf-role-designed input[type=radio]{accent-color:var(--vf-e-accent)!important}

  /* Botones con jerarquía estable */
  body.vf-role-designed .btn,body.vf-role-designed button.btn{min-height:35px!important;padding:8px 12px!important;border-radius:10px!important;font-weight:750!important;font-size:11px!important;line-height:1.15!important;box-shadow:none!important}
  body.vf-role-designed .btn:not(.ghost):not(.danger){background:linear-gradient(135deg,var(--vf-e-accent2),var(--vf-e-accent))!important;color:var(--vf-e-on-accent)!important;border:1px solid var(--vf-e-accent2)!important;box-shadow:0 5px 13px var(--vf-e-accent-shadow)!important}
  body.vf-role-designed .btn.ghost{background:var(--vf-e-surface)!important;color:var(--vf-e-accent2)!important;border:1px solid var(--vf-e-accent-line)!important}
  body.vf-role-designed .btn.danger,body.vf-role-designed button.danger{background:var(--vf-e-danger)!important;color:#FFFFFF!important;border-color:var(--vf-e-danger)!important}
  body.vf-role-designed .btn.ghost.danger{background:var(--vf-e-danger-soft)!important;color:var(--vf-e-danger)!important;border-color:var(--vf-e-danger-line)!important}
  body.vf-role-designed .smallbtn{min-height:31px!important;padding:6px 9px!important}

  /* Tablas */
  body.vf-role-designed .table,body.vf-role-designed table{border-collapse:separate!important;border-spacing:0!important;background:transparent!important;color:var(--vf-e-text)!important}
  body.vf-role-designed .table th,body.vf-role-designed table th{background:var(--vf-e-surface-alt)!important;color:var(--vf-e-text)!important;border-color:var(--vf-e-line)!important;font-size:9px!important;text-transform:uppercase!important;letter-spacing:.55px!important;padding:9px 10px!important}
  body.vf-role-designed .table td,body.vf-role-designed table td{background:var(--vf-e-surface)!important;color:var(--vf-e-text)!important;border-color:var(--vf-e-line)!important;padding:10px!important}
  body.vf-role-designed .table tr:nth-child(even) td,body.vf-role-designed table tr:nth-child(even) td{background:var(--vf-e-surface-soft)!important}

  /* Dashboard completamente armonizado */
  body.vf-role-designed .vf156-dashboard{display:grid;gap:12px!important}
  body.vf-role-designed .vf156-dash-hero{background:linear-gradient(135deg,var(--vf-e-accent2),var(--vf-e-accent))!important;border:0!important;border-radius:16px!important;padding:17px 18px!important;box-shadow:0 10px 24px var(--vf-e-accent-shadow)!important;color:var(--vf-e-on-accent)!important}
  body.vf-role-designed .vf156-dash-hero h1,body.vf-role-designed .vf156-dash-hero p,body.vf-role-designed .vf156-dash-hero .vf156-eyebrow{color:var(--vf-e-on-accent)!important}
  body.vf-role-designed .vf156-dash-hero .btn{background:rgba(255,255,255,.16)!important;color:#FFFFFF!important;border:1px solid rgba(255,255,255,.38)!important;box-shadow:none!important}
  body.vf-role-designed .vf156-quick-access{background:var(--vf-e-surface)!important;border:1px solid var(--vf-e-line)!important;border-radius:13px!important;padding:7px!important;box-shadow:0 4px 15px rgba(23,42,58,.05)!important;gap:6px!important}
  body.vf-role-designed .vf156-quick-access button{background:var(--vf-e-accent-soft)!important;color:var(--vf-e-accent2)!important;border:1px solid var(--vf-e-accent-line)!important;border-radius:8px!important;padding:6px 10px!important;font-weight:750!important}
  body.vf-role-designed .vf156-quick-access button:hover{background:var(--vf-e-accent)!important;color:var(--vf-e-on-accent)!important}
  body.vf-role-designed .vf156-filter-drawer{background:var(--vf-e-surface)!important;border:1px solid var(--vf-e-line)!important;border-radius:13px!important;box-shadow:0 4px 15px rgba(23,42,58,.05)!important}
  body.vf-role-designed .vf156-filter-drawer summary{background:var(--vf-e-surface-alt)!important;color:var(--vf-e-text)!important;border-radius:12px!important;padding:10px 13px!important}
  body.vf-role-designed .vf156-filter-drawer summary span{color:var(--vf-e-muted)!important}
  body.vf-role-designed .vf156-kpis{gap:8px!important}
  body.vf-role-designed .vf156-kpis>div{background:var(--vf-e-surface)!important;color:var(--vf-e-text)!important;border:1px solid var(--vf-e-line)!important;border-top:3px solid var(--vf-e-accent)!important;border-radius:12px!important;padding:11px 12px!important;box-shadow:0 4px 14px rgba(23,42,58,.055)!important}
  body.vf-role-designed .vf156-kpis>div small{color:var(--vf-e-muted)!important;font-size:8px!important;text-transform:uppercase!important;letter-spacing:.7px!important}
  body.vf-role-designed .vf156-kpis>div b{color:var(--vf-e-text)!important;font-size:15px!important}
  body.vf-role-designed .vf156-kpis>div.net{background:var(--vf-e-success-soft)!important;border-color:var(--vf-e-success-line)!important;border-top-color:var(--vf-e-success)!important}
  body.vf-role-designed .vf156-kpis>div.net b{color:var(--vf-e-success)!important}
  body.vf-role-designed .vf156-chart-card,body.vf-role-designed .vf156-mini-calendar,body.vf-role-designed .vf156-section{background:var(--vf-e-surface)!important;border:1px solid var(--vf-e-line)!important;box-shadow:0 6px 20px rgba(23,42,58,.055)!important}
  body.vf-role-designed .vf156-chart-card header small{color:var(--vf-e-accent)!important;font-weight:800!important;letter-spacing:.8px!important}
  body.vf-role-designed .vf156-chart-card header h3{color:var(--vf-e-text)!important}
  body.vf-role-designed .vf156-bar-track,body.vf-role-designed .vf156-hbars i{background:var(--vf-e-surface-alt)!important;border:1px solid var(--vf-e-line)!important}
  body.vf-role-designed .vf156-bar-track i,body.vf-role-designed .vf156-hbars em{background:linear-gradient(180deg,var(--vf-e-accent),var(--vf-e-accent2))!important}
  body.vf-role-designed .vf156-donut>div{background:var(--vf-e-surface)!important;color:var(--vf-e-text)!important;box-shadow:0 0 0 1px var(--vf-e-line)!important}
  body.vf-role-designed .vf156-donut>div small{color:var(--vf-e-muted)!important}
  body.vf-role-designed .vf156-mini-calendar{padding:13px!important}
  body.vf-role-designed .vf156-mini-day{background:var(--vf-e-surface-alt)!important;color:var(--vf-e-text)!important;border:1px solid var(--vf-e-line)!important;border-radius:8px!important}
  body.vf-role-designed .vf156-mini-day:hover{border-color:var(--vf-e-accent)!important;background:var(--vf-e-accent-soft)!important}
  body.vf-role-designed .vf156-mini-day.selected{background:linear-gradient(135deg,var(--vf-e-accent2),var(--vf-e-accent))!important;color:var(--vf-e-on-accent)!important;border-color:var(--vf-e-accent2)!important}
  body.vf-role-designed .vf156-mini-day.selected b,body.vf-role-designed .vf156-mini-day.selected small{color:var(--vf-e-on-accent)!important}
  body.vf-role-designed .vf156-mini-day.today{box-shadow:0 0 0 2px var(--vf-e-accent-soft)!important;border-color:var(--vf-e-accent)!important}
  body.vf-role-designed .vf156-section summary{background:var(--vf-e-surface-alt)!important;color:var(--vf-e-text)!important;border-radius:11px!important;padding:10px 12px!important}
  body.vf-role-designed .vf156-section summary span{background:var(--vf-e-accent-soft)!important;color:var(--vf-e-accent2)!important;border:1px solid var(--vf-e-accent-line)!important}

  /* Usuarios: tarjetas claras y permisos legibles */
  body.vf-role-designed .vf-sadmin-users-card{padding:14px!important;overflow:hidden!important}
  body.vf-role-designed .vf-sadmin-users-list{overflow:auto!important;padding:2px!important}
  body.vf-role-designed .vf-sadmin-users-table{width:100%!important;border-collapse:separate!important;border-spacing:0 10px!important;min-width:1030px!important}
  body.vf-role-designed .vf-sadmin-users-table tr:first-child th{background:var(--vf-e-surface-alt)!important;border-top:1px solid var(--vf-e-line)!important;border-bottom:1px solid var(--vf-e-line)!important}
  body.vf-role-designed .vf-sadmin-users-table tr:not(:first-child){filter:drop-shadow(0 5px 12px rgba(23,42,58,.055))}
  body.vf-role-designed .vf-sadmin-users-table tr:not(:first-child) td{background:var(--vf-e-surface)!important;border-top:1px solid var(--vf-e-line)!important;border-bottom:1px solid var(--vf-e-line)!important;vertical-align:top!important;line-height:1.38!important}
  body.vf-role-designed .vf-sadmin-users-table tr:not(:first-child) td:first-child{border-left:1px solid var(--vf-e-line)!important;border-radius:12px 0 0 12px!important}
  body.vf-role-designed .vf-sadmin-users-table tr:not(:first-child) td:last-child{border-right:1px solid var(--vf-e-line)!important;border-radius:0 12px 12px 0!important}
  body.vf-role-designed .permGroups{min-width:300px!important}
  body.vf-role-designed .permGroup{display:block!important;margin:0 0 7px!important;padding:9px 10px!important;background:var(--vf-e-accent-soft)!important;border:1px solid var(--vf-e-accent-line)!important;border-radius:9px!important;color:var(--vf-e-text)!important}
  body.vf-role-designed .permGroup>b{display:block!important;color:var(--vf-e-accent2)!important;margin-bottom:5px!important;font-size:10px!important;text-transform:uppercase!important;letter-spacing:.5px!important}
  body.vf-role-designed .permItem{display:inline-flex!important;align-items:center!important;gap:4px!important;margin:2px 8px 2px 0!important;color:var(--vf-e-text)!important;font-size:10px!important;white-space:normal!important}
  body.vf-role-designed .vf-subadmin-control-panel{background:var(--vf-e-surface-soft)!important;border:1px solid var(--vf-e-line)!important}
  body.vf-role-designed .vf-subadmin-control-panel h3{color:var(--vf-e-text)!important}
  body.vf-role-designed .vf-service-group{background:var(--vf-e-accent-soft)!important;border:1px solid var(--vf-e-accent-line)!important;border-radius:9px!important;padding:9px!important}
  body.vf-role-designed [id^="user-row-"][style*="background"]{background:var(--vf-e-success-soft)!important;outline-color:var(--vf-e-success)!important}

  /* Diseños: colección nueva visible primero y elegante */
  body.vf-role-designed .vf212-design-intro{background:linear-gradient(135deg,var(--vf-e-accent2),var(--vf-e-accent))!important;color:var(--vf-e-on-accent)!important;border:0!important;box-shadow:0 10px 24px var(--vf-e-accent-shadow)!important}
  body.vf-role-designed .vf212-design-intro h1,body.vf-role-designed .vf212-design-intro p,body.vf-role-designed .vf212-design-intro b{color:var(--vf-e-on-accent)!important}
  body.vf-role-designed .vf183-design-grid{grid-template-columns:repeat(auto-fit,minmax(230px,1fr))!important;gap:12px!important}
  body.vf-role-designed .vf183-design-card{background:var(--vf-e-surface)!important;color:var(--vf-e-text)!important;border:1px solid var(--vf-e-line)!important;border-top:4px solid var(--vf183-accent,var(--vf-e-accent))!important;border-radius:14px!important;padding:13px!important;box-shadow:0 6px 18px rgba(23,42,58,.06)!important}
  body.vf-role-designed .vf183-design-card b{color:var(--vf-e-text)!important;font-size:14px!important}
  body.vf-role-designed .vf183-design-card .small{color:var(--vf-e-muted)!important}
  body.vf-role-designed .vf183-design-swatch{height:33px!important;border:1px solid var(--vf-e-line)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.45)!important}
  body.vf-role-designed .vf212-active-design{background:var(--vf-e-success-soft)!important;color:var(--vf-e-success)!important;border:1px solid var(--vf-e-success-line)!important;border-radius:8px!important;padding:6px 8px!important;margin-top:8px!important}
  body.vf-role-designed .design-preset-card{background:var(--vf-e-surface)!important;color:var(--vf-e-text)!important;border:1px solid var(--vf-e-line)!important;border-radius:13px!important;box-shadow:0 5px 15px rgba(23,42,58,.05)!important}
  body.vf-role-designed .design-preset-card:hover,body.vf-role-designed .design-preset-on{border-color:var(--vf-e-accent)!important;box-shadow:0 0 0 3px var(--vf-e-accent-soft)!important}

  /* Reemplazo de colores antiguos fijos */
  body.vf-role-designed .main [style*="background:#2a2410"],body.vf-role-designed .main [style*="background:#2a1215"],body.vf-role-designed .main [style*="background:#241b08"],body.vf-role-designed .main [style*="background:#0b2118"],body.vf-role-designed .main [style*="background:#241706"],body.vf-role-designed .main [style*="background:#171005"],body.vf-role-designed .main [style*="background:#1b1030"],body.vf-role-designed .main [style*="background:#0f2a1a"],body.vf-role-designed .main [style*="background:#0f172a"],body.vf-role-designed .main [style*="background:#0b1220"]{background:var(--vf-e-surface-soft)!important;color:var(--vf-e-text)!important;border-color:var(--vf-e-line)!important}
  body.vf-role-designed .main [style*="color:#fde68a"],body.vf-role-designed .main [style*="color:#86efac"],body.vf-role-designed .main [style*="color:#fbbf24"],body.vf-role-designed .main [style*="color:#94a3b8"],body.vf-role-designed .main [style*="color:#64748b"]{color:var(--vf-e-muted)!important}

  @media(max-width:1180px){
    body.vf-role-designed .main{padding:14px!important}
    body.vf-role-designed .vf156-analytics-grid{grid-template-columns:1fr!important}
    body.vf-role-designed .vf156-analytics-grid>aside{max-width:none!important}
  }
  @media(max-width:760px){
    body.vf-role-designed .main{padding:10px!important}
    body.vf-role-designed .vf156-kpis{grid-template-columns:repeat(2,minmax(0,1fr))!important}
    body.vf-role-designed .vf156-chart-row,body.vf-role-designed .vf156-summary-grid{grid-template-columns:1fr!important}
    body.vf-role-designed .vf183-design-grid{grid-template-columns:1fr!important}
  }
  `;document.head.appendChild(style)
}
const vf212BaseApplyRoleInterfaceTheme=applyRoleInterfaceTheme;
applyRoleInterfaceTheme=function(){
  vf212BaseApplyRoleInterfaceTheme();
  const d=vf183ActiveAdminDesign();
  const main=vf186Hex(d.main,'#F4F7FA'),card=vf186Hex(d.card,'#FFFFFF'),side=vf186Hex(d.side,'#EFF6FB'),text=vf186Hex(d.text,'#172A3A'),soft=vf186Hex(d.soft,'#607286'),line=vf186Hex(d.border,'#D3DFE9'),accent=vf186Hex(d.accent,'#1D6FA5'),accent2=vf186Hex(d.accent2,'#174F7A'),onAccent=vf186Hex(d.buttonText,'#FFFFFF');
  const vars={bg:main,nav:side,surface:card,surfaceAlt:vf186Mix(card,side,.28),surfaceSoft:vf186Mix(card,main,.58),input:vf186Mix(card,main,.38),text,muted:soft,line,accent,accent2,onAccent,accentSoft:vf186Mix(card,accent,.11),accentLine:vf186Mix(line,accent,.34),accentShadow:'rgba(23,79,122,.18)',success:'#16794D',successSoft:vf186Mix(card,'#16794D',.10),successLine:vf186Mix(line,'#16794D',.30),danger:'#C23C4B',dangerSoft:vf186Mix(card,'#C23C4B',.09),dangerLine:vf186Mix(line,'#C23C4B',.30),warning:'#9A5A00',warningSoft:vf186Mix(card,'#9A5A00',.09),radius:Math.max(10,Number(d.borderRadius||16))+'px'};
  for(const [k,v] of Object.entries(vars))vf212SetVar(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v);
  vf212EnsureElegantSystemStyle();
};
vf212EnsureElegantSystemStyle();

function vf212DesignCardHtml(x,d){
  const active=String(d.adminDesign?.id)===String(x.id);
  return `<div class="vf183-design-card" style="--vf183-accent:${x.accent};--vf183-card:${x.card}"><b>${vf152Esc(x.name)}</b><div class="small">${x.scope==='master'?'Master':x.scope==='subadmin'?'Subadministradores':'Master y subadministradores'} · ${x.builtIn?'Plantilla incluida':'Personalizada'}</div><div class="vf183-design-swatch"><i style="background:${x.side}"></i><i style="background:${x.main}"></i><i style="background:${x.card}"></i><i style="background:${x.accent}"></i><i style="background:${x.accent2}"></i></div><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn smallbtn" onclick="vf183AssignDesignMaster('${vf152Esc(x.id)}')">Usar en Master</button><button class="btn smallbtn ghost" onclick="state.vf183DesignEditId='${vf152Esc(x.id)}';render()">Editar</button>${!x.builtIn?`<button class="btn smallbtn danger" onclick="vf183DeleteDesign('${vf152Esc(x.id)}')">Eliminar</button>`:''}</div>${active?'<div class="vf212-active-design"><b>✓ Diseño activo en esta sesión</b></div>':''}</div>`
}
vf183DesignManagerHtml=function(d){
  if(!isSuperAdmin())return '<div class="card">Esta sección no está disponible para su perfil.</div>';
  const list=vf183DesignList();const elegant=list.filter(x=>String(x.id||'').startsWith('sistema-')).sort((a,b)=>String(a.name).localeCompare(String(b.name),'es'));const classic=list.filter(x=>!String(x.id||'').startsWith('sistema-'));
  const editId=state.vf183DesignEditId||'';const edit=vf183DesignById(editId)||{id:'',name:'Nueva plantilla',scope:'subadmin',accent:'#1D6FA5',accent2:'#174F7A',side:'#EFF6FB',main:'#F4F7FA',card:'#FFFFFF',soft:'#607286',text:'#172A3A',border:'#D3DFE9',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245};
  const elegantCards=elegant.map(x=>vf212DesignCardHtml(x,d)).join('');const classicCards=classic.map(x=>vf212DesignCardHtml(x,d)).join('');
  return `<div class="card vf212-design-intro"><h1>🎨 Colección elegante H27</h1><p>Estos diseños aplican una combinación completa y uniforme al menú, dashboard, usuarios, tablas, formularios y botones. El fondo, las tarjetas y las letras usan tonos diferentes para mantener contraste y comodidad visual.</p><b>El diseño del Administrador y el diseño del APK continúan siendo independientes.</b></div><div class="card"><h2>Nuevos diseños elegantes</h2><p class="small">Aparecen primero para que pueda encontrarlos fácilmente.</p><div class="vf183-design-grid">${elegantCards}</div></div><details class="card"><summary><b>Diseños clásicos anteriores</b></summary><div class="vf183-design-grid" style="margin-top:12px">${classicCards}</div></details><div class="card"><h2>${edit.id?'Editar plantilla':'Crear plantilla nueva'}</h2><div class="vf183-design-form"><label>Nombre<input id="vf183DesignName" class="inp" value="${vf152Esc(edit.name)}"></label><label>Disponible para<select id="vf183DesignScope" class="inp"><option value="master" ${edit.scope==='master'?'selected':''}>Master</option><option value="subadmin" ${edit.scope==='subadmin'?'selected':''}>Subadministradores</option><option value="both" ${edit.scope==='both'?'selected':''}>Ambos</option></select></label>${vf183DesignInput('Color principal','vf183DesignAccent','color',edit.accent)}${vf183DesignInput('Color secundario','vf183DesignAccent2','color',edit.accent2)}${vf183DesignInput('Barra lateral','vf183DesignSide','color',edit.side)}${vf183DesignInput('Fondo principal','vf183DesignMain','color',edit.main)}${vf183DesignInput('Tarjetas','vf183DesignCard','color',edit.card)}${vf183DesignInput('Texto','vf183DesignText','color',edit.text)}${vf183DesignInput('Texto suave','vf183DesignSoft','color',edit.soft)}${vf183DesignInput('Bordes','vf183DesignBorder','color',edit.border)}${vf183DesignInput('Texto de botones','vf183DesignButtonText','color',edit.buttonText)}${vf183DesignInput('Radio de bordes','vf183DesignRadius','number',edit.borderRadius,'min="4" max="36"')}${vf183DesignInput('Radio de botones','vf183DesignButtonRadius','number',edit.buttonRadius,'min="2" max="30"')}${vf183DesignInput('Escala %','vf183DesignScale','number',edit.uiScale,'min="80" max="125"')}${vf183DesignInput('Ancho menú','vf183DesignNavWidth','number',edit.navWidth,'min="205" max="330"')}<label>Texto del logo<input id="vf183DesignLogoText" class="inp" value="${vf152Esc(edit.logoText||'LIZLOTTERY')}"></label><label class="vf183-source-wide">URL del logo o data:image<input id="vf183DesignLogoUrl" class="inp" value="${vf152Esc(edit.logoUrl||'')}" placeholder="https://.../logo.png"></label><label class="vf183-source-wide">Imagen de fondo<input id="vf183DesignBackground" class="inp" value="${vf152Esc(edit.backgroundImage||'')}" placeholder="https://.../fondo.jpg"></label></div><div class="row" style="margin-top:12px"><button class="btn" onclick="vf183SaveDesign('${vf152Esc(edit.id||'')}')">${edit.id?'Guardar cambios':'Crear diseño'}</button><button class="btn ghost" onclick="state.vf183DesignEditId='';render()">Nueva plantilla</button></div></div>`;
};
const vf212BaseAfterContentRender=vf157AfterContentRender;
vf157AfterContentRender=function(pos){vf212BaseAfterContentRender(pos);setTimeout(()=>{applyRoleInterfaceTheme();vf212EnsureElegantSystemStyle()},20)};
// ==================== FIN LIZLOTTERY H27 ====================


// ====================== H28 · TEMPORADAS + SUNMI SIN MEZCLA ======================
function vf214DesignDraft(scope='both'){
  return {
    id:'',
    name:'Nueva plantilla',
    scope:String(scope||'both'),
    accent:'#1D6FA5',
    accent2:'#174F7A',
    side:'#EFF6FB',
    main:'#F4F7FA',
    card:'#FFFFFF',
    soft:'#607286',
    text:'#172A3A',
    border:'#D3DFE9',
    buttonText:'#FFFFFF',
    logoText:'LIZLOTTERY',
    logoUrl:'',
    backgroundImage:'',
    borderRadius:16,
    buttonRadius:11,
    uiScale:100,
    navWidth:245
  };
}
// H28 R1: borrador seguro para evitar ReferenceError en Diseño del sistema.

function vf213EnsureSeasonalAdminStyle(){
  if(document.getElementById('vf213-seasonal-admin-style'))return;
  const style=document.createElement('style');style.id='vf213-seasonal-admin-style';style.textContent=`
  body.vf-season-christmas{--vf-season-ornament:#B58A32}
  body.vf-season-newyear{--vf-season-ornament:#B8943F}
  body.vf-season-christmas .vf184-topbar,body.vf-season-newyear .vf184-topbar{border-top:3px solid var(--vf-season-ornament)!important}
  body.vf-season-christmas .vf183-brand-title:after{content:' · NAVIDAD';font-size:10px;letter-spacing:.8px;color:#B58A32;margin-left:5px}
  body.vf-season-newyear .vf183-brand-title:after{content:' · AÑO NUEVO';font-size:10px;letter-spacing:.8px;color:#B8943F;margin-left:5px}
  body.vf-season-christmas .vf156-kpi-card,body.vf-season-newyear .vf156-kpi-card{border-top-color:var(--vf-season-ornament)!important}
  body.vf-season-christmas .vf213-season-card,body.vf-season-newyear .vf213-season-card{box-shadow:0 8px 22px rgba(24,40,58,.08)!important}
  .vf213-season-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:12px}
  .vf213-season-card{position:relative;overflow:hidden}
  .vf213-season-card:before{content:'';position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,var(--vf183-accent),var(--vf-season-card-second,#B58A32))}
  .vf213-season-note{background:var(--vf-e-surface-alt)!important;border:1px solid var(--vf-e-line)!important;border-radius:12px;padding:11px;color:var(--vf-e-text)!important}
  .vf213-apk-season-title{margin:13px 0 8px;color:var(--vf-e-text)!important}
  @media(max-width:760px){.vf213-season-grid{grid-template-columns:1fr}}
  `;document.head.appendChild(style)
}
const vf213BaseApplyRoleInterfaceTheme=applyRoleInterfaceTheme;
applyRoleInterfaceTheme=function(){
  vf213BaseApplyRoleInterfaceTheme();
  document.body.classList.remove('vf-season-christmas','vf-season-newyear');
  const id=String(vf183ActiveAdminDesign()?.id||'');
  if(id==='sistema-navidad-elegante')document.body.classList.add('vf-season-christmas');
  if(id==='sistema-ano-nuevo-elegante')document.body.classList.add('vf-season-newyear');
  vf213EnsureSeasonalAdminStyle();
};
vf213EnsureSeasonalAdminStyle();

function vf213SeasonCardHtml(x,d){
  const second=x.id==='sistema-navidad-elegante'?'#17563A':'#142E4A';
  return `<div class="vf183-design-card vf213-season-card" style="--vf183-accent:${x.accent};--vf183-card:${x.card};--vf-season-card-second:${second}"><b>${vf152Esc(x.name)}</b><div class="small">Diseño de temporada · Administrador y Sadmin</div><div class="vf183-design-swatch"><i style="background:${x.side}"></i><i style="background:${x.main}"></i><i style="background:${x.card}"></i><i style="background:${x.accent}"></i><i style="background:${second}"></i></div><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn smallbtn" onclick="vf183AssignDesignMaster('${vf152Esc(x.id)}')">Usar en Master</button><button class="btn smallbtn ghost" onclick="state.vf183DesignEditId='${vf152Esc(x.id)}';render()">Editar</button></div>${String(d.adminDesign?.id)===String(x.id)?'<div class="vf212-active-design"><b>✓ Diseño activo en esta sesión</b></div>':''}</div>`
}

vf183DesignManagerHtml=function(d){
  if(!isSuperAdmin())return '<div class="card">Esta sección no está disponible para su perfil.</div>';
  const list=vf183DesignList();
  const seasons=list.filter(x=>['sistema-navidad-elegante','sistema-ano-nuevo-elegante'].includes(String(x.id)));
  const elegant=list.filter(x=>String(x.id||'').startsWith('sistema-')&&!seasons.includes(x)).sort((a,b)=>String(a.name).localeCompare(String(b.name),'es'));
  const classic=list.filter(x=>!String(x.id||'').startsWith('sistema-'));
  const editId=String(state.vf183DesignEditId||'');const edit=list.find(x=>String(x.id)===editId)||vf214DesignDraft('both');
  const seasonCards=seasons.map(x=>vf213SeasonCardHtml(x,d)).join('');
  const elegantCards=elegant.map(x=>vf212DesignCardHtml(x,d)).join('');const classicCards=classic.map(x=>vf212DesignCardHtml(x,d)).join('');
  return `<div class="card vf212-design-intro"><h1>🎨 Diseños visuales H28</h1><p>Los temas del sistema y del SUNMI se seleccionan desde este menú. Cada área permanece independiente y cada cambio reemplaza por completo el diseño anterior.</p><b>No existe icono flotante ni superposición de paletas.</b></div><div class="card"><h2>Temporadas especiales</h2><p class="small">Navidad y Año Nuevo usan combinaciones elegantes, legibles y sin exceso de colores.</p><div class="vf213-season-grid">${seasonCards}</div></div><div class="card"><h2>Colección elegante</h2><div class="vf183-design-grid">${elegantCards}</div></div><details class="card"><summary><b>Diseños clásicos anteriores</b></summary><div class="vf183-design-grid" style="margin-top:12px">${classicCards}</div></details><div class="card"><h2>${edit.id?'Editar plantilla':'Crear plantilla nueva'}</h2><div class="vf183-design-form"><label>Nombre<input id="vf183DesignName" class="inp" value="${vf152Esc(edit.name)}"></label><label>Disponible para<select id="vf183DesignScope" class="inp"><option value="master" ${edit.scope==='master'?'selected':''}>Master</option><option value="subadmin" ${edit.scope==='subadmin'?'selected':''}>Subadministradores</option><option value="both" ${edit.scope==='both'?'selected':''}>Ambos</option></select></label>${vf183DesignInput('Color principal','vf183DesignAccent','color',edit.accent)}${vf183DesignInput('Color secundario','vf183DesignAccent2','color',edit.accent2)}${vf183DesignInput('Barra lateral','vf183DesignSide','color',edit.side)}${vf183DesignInput('Fondo principal','vf183DesignMain','color',edit.main)}${vf183DesignInput('Tarjetas','vf183DesignCard','color',edit.card)}${vf183DesignInput('Texto','vf183DesignText','color',edit.text)}${vf183DesignInput('Texto suave','vf183DesignSoft','color',edit.soft)}${vf183DesignInput('Bordes','vf183DesignBorder','color',edit.border)}${vf183DesignInput('Texto de botones','vf183DesignButtonText','color',edit.buttonText)}${vf183DesignInput('Radio de bordes','vf183DesignRadius','number',edit.borderRadius,'min="4" max="36"')}${vf183DesignInput('Radio de botones','vf183DesignButtonRadius','number',edit.buttonRadius,'min="2" max="30"')}${vf183DesignInput('Escala %','vf183DesignScale','number',edit.uiScale,'min="80" max="125"')}${vf183DesignInput('Ancho menú','vf183DesignNavWidth','number',edit.navWidth,'min="205" max="330"')}<label>Texto del logo<input id="vf183DesignLogoText" class="inp" value="${vf152Esc(edit.logoText||'LIZLOTTERY')}"></label><label class="vf183-source-wide">URL del logo o data:image<input id="vf183DesignLogoUrl" class="inp" value="${vf152Esc(edit.logoUrl||'')}" placeholder="https://.../logo.png"></label><label class="vf183-source-wide">Imagen de fondo<input id="vf183DesignBackground" class="inp" value="${vf152Esc(edit.backgroundImage||'')}" placeholder="https://.../fondo.jpg"></label></div><div class="row" style="margin-top:12px"><button class="btn" onclick="vf183SaveDesign('${vf152Esc(edit.id||'')}')">${edit.id?'Guardar cambios':'Crear diseño'}</button><button class="btn ghost" onclick="state.vf183DesignEditId='';render()">Nueva plantilla</button></div></div>`;
};

designPresetsGridHtml=function(settings){
  const cur=String(settings?.posTheme||'sunmi').toLowerCase();const name=String(settings?.presetName||'');
  const entries=Object.entries(APK_DESIGN_PRESETS);const seasons=entries.filter(([id])=>id.startsWith('temporada_'));const elegant=entries.filter(([id])=>id.startsWith('claro_'));const classic=entries.filter(([id])=>!id.startsWith('temporada_')&&!id.startsWith('claro_'));
  const grid=(items,klass='')=>`<div class="design-preset-grid ${klass}">${items.map(([id,p])=>{const on=cur===id||name===p.presetName?' design-preset-on':'';return `<button type="button" class="design-preset-card${on}" onclick="applyPreset('${id}')"><span class="design-preset-swatches">${(p.swatches||[]).map(c=>`<i style="background:${c}"></i>`).join('')}</span><b>${p.label}</b><small>${p.desc}</small></button>`}).join('')}</div>`;
  return `<h3 class="vf213-apk-season-title">Temporadas para APK / SUNMI</h3><div class="vf213-season-note">Al seleccionar uno, el SUNMI elimina el tema anterior y aplica una sola paleta completa.</div>${grid(seasons,'vf213-apk-season-grid')}<h3 class="vf213-apk-season-title">Diseños elegantes</h3>${grid(elegant)}<details style="margin-top:12px"><summary><b>Diseños clásicos</b></summary>${grid(classic)}</details>`;
};

const vf213BaseAfterContentRender=vf157AfterContentRender;
vf157AfterContentRender=function(pos){vf213BaseAfterContentRender(pos);setTimeout(()=>{applyRoleInterfaceTheme();vf213EnsureSeasonalAdminStyle()},25)};
// ====================== FIN H28 ======================

// ====================== H29 · SADMIN RECORDAR + MENU LEGIBLE ======================
function vf215EnsureSubadminMenuStyle(){
  if(document.getElementById('vf215-subadmin-menu-style'))return;
  const style=document.createElement('style');style.id='vf215-subadmin-menu-style';style.textContent=`
  body.vf-role-subadmin .side.vf184-sidebar,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .side.vf184-sidebar{
    background:linear-gradient(180deg,rgba(9,23,42,.955),rgba(5,16,31,.93))!important;
    border-right:1px solid rgba(148,195,229,.28)!important;
    box-shadow:16px 0 38px rgba(0,0,0,.30)!important;
    backdrop-filter:blur(12px) saturate(1.06)!important;
    -webkit-backdrop-filter:blur(12px) saturate(1.06)!important;
  }
  body.vf-role-subadmin .vf184-nav-section>span,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav-section>span{
    color:#9FD9F8!important;opacity:1!important;text-shadow:0 1px 2px rgba(0,0,0,.32)!important
  }
  body.vf-role-subadmin .vf184-nav button,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button{
    color:#F4FAFF!important;
    background:rgba(255,255,255,.07)!important;
    border:1px solid rgba(159,211,244,.13)!important;
    opacity:1!important;
    box-shadow:none!important;
  }
  body.vf-role-subadmin .vf184-nav button *,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button *{
    color:inherit!important;opacity:1!important;visibility:visible!important;text-shadow:0 1px 2px rgba(0,0,0,.28)!important
  }
  body.vf-role-subadmin .vf184-nav button:hover,
  body.vf-role-subadmin .vf184-nav button:focus-visible,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button:hover,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button:focus-visible{
    background:rgba(125,211,252,.16)!important;
    border-color:rgba(125,211,252,.40)!important;
    color:#FFFFFF!important;
  }
  body.vf-role-subadmin .vf184-nav button.active,
  body.vf-role-subadmin .vf184-nav button[aria-current="page"],
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button.active,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-nav button[aria-current="page"]{
    background:linear-gradient(100deg,rgba(67,56,202,.91),rgba(8,145,178,.82))!important;
    border-color:rgba(186,230,253,.66)!important;
    color:#FFFFFF!important;
    box-shadow:0 8px 20px rgba(3,12,28,.24)!important;
  }
  body.vf-role-subadmin .vf184-brand-title,
  body.vf-role-subadmin .vf185-brand-title,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf184-brand-title,
  html.vf-sadmin-mobile-root body.vf-sadmin-mobile .vf185-brand-title{color:#FFFFFF!important;opacity:1!important}
  `;document.head.appendChild(style);
}
const vf215BaseApplyRoleInterfaceTheme=applyRoleInterfaceTheme;
applyRoleInterfaceTheme=function(){vf215BaseApplyRoleInterfaceTheme();vf215EnsureSubadminMenuStyle()};
vf215EnsureSubadminMenuStyle();
// ====================== FIN H29 ======================

// ====================== H30 · COLORES ORIGINALES Y CONTRASTE APK ======================
Object.assign(APK_DESIGN_PRESETS,{
  original_caribe:{posTheme:'original_caribe',presetName:'Original · Caribe Azul',label:'Original · Caribe Azul',desc:'Azul caribe · naranja ámbar · lectura limpia',swatches:['#EDF5F7','#007C91','#083D56','#F39A3D'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#007C91',bgColor:'#EDF5F7',cardColor:'#FFFFFF',textColor:'#123042',keyColor:'#D5E8ED',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true},
  original_corall:{posTheme:'original_corall',presetName:'Original · Coral Tropical',label:'Original · Coral Tropical',desc:'Coral profundo · vino suave · dorado cálido',swatches:['#FBF1ED','#C6534E','#6C3031','#D99B35'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#C6534E',bgColor:'#FBF1ED',cardColor:'#FFFFFF',textColor:'#3B2725',keyColor:'#F2DDD5',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true},
  original_esmeralda:{posTheme:'original_esmeralda',presetName:'Original · Esmeralda Real',label:'Original · Esmeralda Real',desc:'Verde esmeralda · bosque · acento dorado',swatches:['#EEF6F1','#197A5B','#0E4A3B','#D79C38'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#197A5B',bgColor:'#EEF6F1',cardColor:'#FFFFFF',textColor:'#17352B',keyColor:'#D9E9E0',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true},
  original_aurora:{posTheme:'original_aurora',presetName:'Original · Aurora Violeta',label:'Original · Aurora Violeta',desc:'Violeta elegante · ciruela · acento terracota',swatches:['#F4F1F8','#7559A6','#403061','#D6864B'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#7559A6',bgColor:'#F4F1F8',cardColor:'#FFFFFF',textColor:'#302A3E',keyColor:'#E5DEEF',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:17,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},

  claro_azul_cielo:{posTheme:'claro_azul_cielo',presetName:'Elegante · Azul Ejecutivo',label:'Elegante · Azul Ejecutivo',desc:'Azul sobrio · ámbar discreto · alto contraste',swatches:['#EEF4F8','#0B6B8F','#073B5A','#E4A03B'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#0B6B8F',bgColor:'#EEF4F8',cardColor:'#FFFFFF',textColor:'#132638',keyColor:'#D9E6EF',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true},
  claro_verde_menta:{posTheme:'claro_verde_menta',presetName:'Elegante · Menta Premium',label:'Elegante · Menta Premium',desc:'Menta calmada · verde profundo · dorado suave',swatches:['#EFF7F3','#1B7A5C','#0D4939','#DA9C3A'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#1B7A5C',bgColor:'#EFF7F3',cardColor:'#FFFFFF',textColor:'#17362C',keyColor:'#D9E9E0',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true},
  claro_lavanda:{posTheme:'claro_lavanda',presetName:'Elegante · Lavanda Suave',label:'Elegante · Lavanda Suave',desc:'Lavanda descansada · ciruela · terracota',swatches:['#F4F2F8','#705BA4','#403361','#D78A4A'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#705BA4',bgColor:'#F4F2F8',cardColor:'#FFFFFF',textColor:'#302B3D',keyColor:'#E5DFF0',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:17,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},
  claro_arena_crema:{posTheme:'claro_arena_crema',presetName:'Elegante · Arena Natural',label:'Elegante · Arena Natural',desc:'Crema cálida · café · acento mostaza',swatches:['#F8F3EA','#9A572B','#55311F','#C9922F'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#9A572B',bgColor:'#F8F3EA',cardColor:'#FFFEFC',textColor:'#3C3027',keyColor:'#ECE0D1',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:12,ticketPrintFontSize:24,showSubTitle:true},
  claro_turquesa:{posTheme:'claro_turquesa',presetName:'Elegante · Turquesa Profesional',label:'Elegante · Turquesa Profesional',desc:'Turquesa sereno · petróleo · naranja suave',swatches:['#EDF7F6','#087D78','#064B50','#E08E3D'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#087D78',bgColor:'#EDF7F6',cardColor:'#FFFFFF',textColor:'#173536',keyColor:'#D6E9E7',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:16,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:13,ticketPrintFontSize:24,showSubTitle:true},
  claro_rosa_perla:{posTheme:'claro_rosa_perla',presetName:'Elegante · Rosa Perla',label:'Elegante · Rosa Perla',desc:'Rosa perla · vino suave · acento cobre',swatches:['#F9F1F5','#A34468','#5B2B40','#D58D43'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#A34468',bgColor:'#F9F1F5',cardColor:'#FFFFFF',textColor:'#3E2B35',keyColor:'#EDDAE3',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:17,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:14,ticketPrintFontSize:24,showSubTitle:true},
  claro_blanco_contraste:{posTheme:'claro_blanco_contraste',presetName:'Elegante · Blanco Perla',label:'Elegante · Blanco Perla',desc:'Perla fría · azul petróleo · ámbar',swatches:['#EDF2F5','#2A637B','#153B4D','#D39A35'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#2A637B',bgColor:'#EDF2F5',cardColor:'#FFFFFF',textColor:'#1B2E3A',keyColor:'#DDE7EC',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:15,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:12,ticketPrintFontSize:24,showSubTitle:true},
  claro_gris_moderno:{posTheme:'claro_gris_moderno',presetName:'Elegante · Gris Moderno',label:'Elegante · Gris Moderno',desc:'Gris azulado · grafito · acento bronce',swatches:['#F0F3F6','#4B6070','#263746','#C99032'],brandTitle:'LOTERIAS DOMINICANAS',primaryColor:'#4B6070',bgColor:'#F0F3F6',cardColor:'#FFFFFF',textColor:'#202B35',keyColor:'#DFE5EA',uiScale:100,keyboardHeight:56,keyboardFontSize:22,buttonSpacing:8,previewHeight:130,borderRadius:14,inputHeight:44,maxWidth:430,lotteryColumns:2,buttonFontSize:15,keyRoundness:12,ticketPrintFontSize:24,showSubTitle:true}
});

designPresetsGridHtml=function(settings){
  const cur=String(settings?.posTheme||'sunmi').toLowerCase();
  const name=String(settings?.presetName||'');
  const entries=Object.entries(APK_DESIGN_PRESETS);
  const originals=entries.filter(([id])=>id.startsWith('original_'));
  const seasons=entries.filter(([id])=>id.startsWith('temporada_'));
  const elegant=entries.filter(([id])=>id.startsWith('claro_'));
  const classic=entries.filter(([id])=>!id.startsWith('original_')&&!id.startsWith('temporada_')&&!id.startsWith('claro_'));
  const grid=(items,klass='')=>`<div class="design-preset-grid ${klass}">${items.map(([id,p])=>{const on=cur===id||name===p.presetName?' design-preset-on':'';return `<button type="button" class="design-preset-card${on}" onclick="applyPreset('${id}')"><span class="design-preset-swatches">${(p.swatches||[]).map(c=>`<i style="background:${c}"></i>`).join('')}</span><b>${p.label}</b><small>${p.desc}</small></button>`}).join('')}</div>`;
  return `<h3 class="vf213-apk-season-title">Colección original</h3><div class="vf213-season-note">Paletas creadas para LIZLOTTERY: un color principal, un tono profundo y un acento cálido. Evitan el blanco excesivo, el gris plano y las letras oscuras sobre fondos oscuros.</div>${grid(originals,'vf216-apk-original-grid')}<h3 class="vf213-apk-season-title">Diseños elegantes y descansados</h3>${grid(elegant)}<h3 class="vf213-apk-season-title">Temporadas para APK / SUNMI</h3>${grid(seasons,'vf213-apk-season-grid')}<details style="margin-top:12px"><summary><b>Diseños clásicos</b></summary>${grid(classic)}</details>`;
};
// ====================== FIN H30 ======================

// ====================== H35 · ESTABILIDAD VISUAL GLOBAL ======================
(function(){
  'use strict';
  if(window.__vf221AdminGlobalStability)return;
  window.__vf221AdminGlobalStability=true;
  const root=document.documentElement;
  let lastUserAction=0,inFlight=0,delay=0;
  const originalFetch=typeof window.fetch==='function'?window.fetch.bind(window):null;
  const now=()=>Date.now();
  const noteUser=()=>{lastUserAction=now();root.removeAttribute('data-vf221-admin-sync')};
  ['pointerdown','touchstart','mousedown','keydown','input','change','submit'].forEach(name=>document.addEventListener(name,noteUser,true));
  const recent=(ms=1000)=>now()-lastUserAction<ms;
  const capture=()=>{
    const active=document.activeElement;
    const tag=String(active?.tagName||'').toUpperCase();
    const editable=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||active?.isContentEditable===true;
    return {
      time:now(),scrollX:Number(window.scrollX||0),scrollY:Number(window.scrollY||0),
      active:editable?{id:active.id||'',name:active.getAttribute?.('name')||'',value:'value' in active?String(active.value||''):'',start:active.selectionStart,end:active.selectionEnd}:null
    };
  };
  const restore=snapshot=>{
    if(!snapshot||recent(700)||now()-snapshot.time>12000)return;
    let active=null;
    if(snapshot.active?.id)active=document.getElementById(snapshot.active.id);
    if(!active&&snapshot.active?.name){
      const name=String(snapshot.active.name).replace(/\\/g,'\\\\').replace(/"/g,'\\"');
      try{active=document.querySelector(`[name="${name}"]`)}catch(error){}
    }
    if(active?.isConnected){
      try{
        if('value' in active&&String(active.value||'')===''&&snapshot.active.value)active.value=snapshot.active.value;
        active.focus({preventScroll:true});
        if(snapshot.active.start!==null&&typeof active.setSelectionRange==='function')active.setSelectionRange(snapshot.active.start,snapshot.active.end);
      }catch(error){}
    }
    if(Math.abs(Number(window.scrollY||0)-snapshot.scrollY)>140)window.scrollTo(snapshot.scrollX,snapshot.scrollY);
  };
  const isBackground=(input,options)=>{
    const method=String(options?.method||'GET').toUpperCase();if(method!=='GET')return false;
    try{const u=new URL(String(input?.url||input),location.href);return u.origin===location.origin&&u.pathname.startsWith('/api/')&&u.pathname!=='/api/health'}catch(error){return false}
  };
  const begin=()=>{inFlight++;if(delay||recent(700))return;delay=setTimeout(()=>{delay=0;if(inFlight>0)root.setAttribute('data-vf221-admin-sync','1')},180)};
  const end=snapshot=>{inFlight=Math.max(0,inFlight-1);if(!inFlight){if(delay){clearTimeout(delay);delay=0}root.removeAttribute('data-vf221-admin-sync')}setTimeout(()=>restore(snapshot),30)};
  if(originalFetch){
    window.fetch=function(input,options){
      const guarded=isBackground(input,options),snapshot=guarded?capture():null;if(guarded)begin();
      let result;try{result=originalFetch(input,options)}catch(error){if(guarded)end(snapshot);throw error}
      return Promise.resolve(result).then(value=>{if(guarded)end(snapshot);return value},error=>{if(guarded)end(snapshot);throw error});
    };
    window.fetch.__vf221AdminStable=true;
  }
  if(!document.getElementById('vf221-admin-stability-css')){
    const style=document.createElement('style');style.id='vf221-admin-stability-css';
    style.textContent='html[data-vf221-admin-sync="1"] .vf184-workspace,html[data-vf221-admin-sync="1"] main,html[data-vf221-admin-sync="1"] .content,html[data-vf221-admin-sync="1"] .panel,html[data-vf221-admin-sync="1"] .modal-content{opacity:1!important;visibility:visible!important;transition:none!important}';
    document.head.appendChild(style);
  }
})();
// ====================== FIN H35 ======================

// ====================== VF SADMIN PC AJUSTE MANUAL V6 ======================
(function(){
  'use strict';
  if(window.__vfSadminPcAjusteManualV6)return;
  window.__vfSadminPcAjusteManualV6=true;

  var ROOT='vf-sadmin-ajuste-manual-v6';
  var DESKTOP='vf-sadmin-pc-manual-v6';
  var MOBILE='vf-sadmin-movil-manual-v6';
  var OPEN='vf-sadmin-menu-abierto-v6';
  var STYLE_ID='vf-sadmin-v6-style';
  var MENU_WIDTH=248;

  function isSadmin(){
    try{
      return !!window.__VF_SADMIN_MODE__ ||
        location.pathname==='/sadmin' ||
        location.pathname.indexOf('/sadmin/')===0;
    }catch(e){return false;}
  }

  function isAndroid(){
    var ua='';
    try{ua=String(navigator.userAgent||'');}catch(e){}
    return /Android|SUNMI|LizLotteryAndroid|;\s*wv\)/i.test(ua);
  }

  function isMobile(){
    var width=9999;
    var screenWidth=9999;
    try{width=Number(window.innerWidth||document.documentElement.clientWidth||9999);}catch(e){}
    try{screenWidth=Number(window.screen&&window.screen.width||9999);}catch(e){}
    return isAndroid() || Math.min(width,screenWidth)<=900;
  }

  function important(el,name,value){
    if(!el||!el.style)return;
    try{el.style.setProperty(name,value,'important');}catch(e){}
  }

  function ensureViewport(){
    var meta=document.querySelector('meta[name="viewport"]');
    if(!meta){
      meta=document.createElement('meta');
      meta.name='viewport';
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      'content',
      'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'
    );
  }

  function ensureStyle(){
    if(document.getElementById(STYLE_ID))return;

    var style=document.createElement('style');
    style.id=STYLE_ID;
    style.textContent='\
html.'+ROOT+',html.'+ROOT+' body{margin:0!important;max-width:100%!important;min-height:100%!important;}\
html.'+ROOT+' body .vf184-sidebar,html.'+ROOT+' body .vf184-sidebar *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;}\
html.'+ROOT+' body .vf184-sidebar{background:var(--vf60-nav,#081525)!important;background-image:none!important;color:var(--vf60-text,#f8fbff)!important;opacity:1!important;visibility:visible!important;}\
html.'+ROOT+' body .vf184-nav{overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;background:var(--vf60-nav,#081525)!important;}\
html.'+ROOT+' body .vf184-nav .vf159-nav-label{display:block!important;width:auto!important;max-width:none!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;opacity:1!important;visibility:visible!important;color:inherit!important;}\
html.'+ROOT+' body .vf184-nav button{display:flex!important;align-items:center!important;width:100%!important;min-height:43px!important;gap:9px!important;overflow:visible!important;}\
html.'+DESKTOP+' body{padding-left:'+MENU_WIDTH+'px!important;box-sizing:border-box!important;width:100vw!important;max-width:100vw!important;overflow:hidden!important;}\
html.'+DESKTOP+' body #app{position:relative!important;left:0!important;top:0!important;width:100%!important;max-width:100%!important;height:100vh!important;margin:0!important;padding:0!important;box-sizing:border-box!important;overflow:hidden!important;}\
html.'+DESKTOP+' body .vf184-sidebar,html.'+DESKTOP+' body.vf184-sidebar-collapsed .vf184-sidebar{position:fixed!important;left:0!important;top:0!important;right:auto!important;bottom:0!important;width:'+MENU_WIDTH+'px!important;min-width:'+MENU_WIDTH+'px!important;max-width:'+MENU_WIDTH+'px!important;height:100vh!important;max-height:100vh!important;margin:0!important;padding:0!important;transform:none!important;-webkit-transform:none!important;z-index:2147483000!important;overflow:hidden!important;box-shadow:none!important;}\
html.'+DESKTOP+' body .vf184-shell,html.'+DESKTOP+' body.vf184-sidebar-collapsed .vf184-shell{position:relative!important;left:0!important;top:0!important;width:100%!important;max-width:100%!important;height:100vh!important;margin:0!important;padding:0!important;box-sizing:border-box!important;overflow:hidden!important;}\
html.'+DESKTOP+' body .vf184-workspace{position:relative!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;width:100%!important;max-width:100%!important;height:100vh!important;margin:0!important;padding:0!important;box-sizing:border-box!important;transform:none!important;-webkit-transform:none!important;overflow:hidden!important;}\
html.'+DESKTOP+' body .vf184-topbar{position:relative!important;left:0!important;top:0!important;width:100%!important;max-width:100%!important;margin:0!important;padding-left:20px!important;padding-right:20px!important;box-sizing:border-box!important;}\
html.'+DESKTOP+' body .vf184-shell .main{position:relative!important;left:0!important;top:0!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding-left:18px!important;padding-right:18px!important;box-sizing:border-box!important;overflow-y:auto!important;overflow-x:auto!important;}\
html.'+DESKTOP+' body .vf184-page-enter{width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;box-sizing:border-box!important;}\
html.'+DESKTOP+' body .vf184-menu-toggle{display:none!important;}\
html.'+DESKTOP+' body.vf184-sidebar-collapsed .vf159-nav-label,html.'+DESKTOP+' body.vf184-sidebar-collapsed .vf184-nav-section>span,html.'+DESKTOP+' body.vf184-sidebar-collapsed .vf184-user-mini div,html.'+DESKTOP+' body.vf184-sidebar-collapsed .vf184-pos-btn{display:initial!important;}\
html.'+MOBILE+' body{padding-left:0!important;width:100%!important;max-width:100%!important;overflow:hidden!important;}\
html.'+MOBILE+' body #app,html.'+MOBILE+' body .vf184-shell,html.'+MOBILE+' body .vf184-workspace{position:relative!important;left:0!important;top:0!important;width:100%!important;max-width:100%!important;height:100vh!important;margin:0!important;padding:0!important;box-sizing:border-box!important;}\
html.'+MOBILE+' body .vf184-sidebar,html.'+MOBILE+' body.vf184-sidebar-collapsed .vf184-sidebar{position:fixed!important;left:0!important;top:0!important;right:auto!important;bottom:0!important;width:86vw!important;min-width:260px!important;max-width:320px!important;height:100vh!important;max-height:100vh!important;margin:0!important;background:var(--vf60-nav,#081525)!important;background-image:none!important;transform:translateX(-110%)!important;-webkit-transform:translateX(-110%)!important;transition:transform .2s ease!important;-webkit-transition:-webkit-transform .2s ease!important;z-index:2147483000!important;overflow:hidden!important;box-shadow:12px 0 30px rgba(0,0,0,.50)!important;}\
html.'+MOBILE+' body.'+OPEN+' .vf184-sidebar{transform:translateX(0)!important;-webkit-transform:translateX(0)!important;}\
html.'+MOBILE+' body .vf184-menu-toggle{display:grid!important;place-items:center!important;visibility:visible!important;opacity:1!important;}\
html.'+MOBILE+' body .vf184-shell .main{width:100%!important;max-width:100%!important;margin:0!important;padding:10px!important;box-sizing:border-box!important;overflow-y:auto!important;overflow-x:auto!important;}\
';
    document.head.appendChild(style);
  }

  function closeMenu(){
    if(document.body)document.body.classList.remove(OPEN);
  }

  function applyDesktop(){
    var html=document.documentElement;
    var body=document.body;
    var app=document.getElementById('app');
    var sidebar=document.querySelector('.vf184-sidebar');
    var shell=document.querySelector('.vf184-shell');
    var workspace=document.querySelector('.vf184-workspace');
    var topbar=document.querySelector('.vf184-topbar');
    var main=document.querySelector('.vf184-shell .main') || document.querySelector('.main');

    html.classList.add(ROOT,DESKTOP);
    html.classList.remove(MOBILE);

    if(body){
      body.classList.remove('vf184-sidebar-collapsed',OPEN);
      important(body,'padding-left',MENU_WIDTH+'px');
      important(body,'box-sizing','border-box');
      important(body,'width','100vw');
      important(body,'max-width','100vw');
      important(body,'overflow','hidden');
    }

    important(app,'position','relative');
    important(app,'left','0');
    important(app,'width','100%');
    important(app,'max-width','100%');
    important(app,'height','100vh');
    important(app,'margin','0');
    important(app,'padding','0');
    important(app,'box-sizing','border-box');
    important(app,'overflow','hidden');

    important(sidebar,'position','fixed');
    important(sidebar,'left','0');
    important(sidebar,'top','0');
    important(sidebar,'right','auto');
    important(sidebar,'bottom','0');
    important(sidebar,'width',MENU_WIDTH+'px');
    important(sidebar,'min-width',MENU_WIDTH+'px');
    important(sidebar,'max-width',MENU_WIDTH+'px');
    important(sidebar,'height','100vh');
    important(sidebar,'transform','none');
    important(sidebar,'z-index','2147483000');

    [shell,workspace,topbar,main].forEach(function(el){
      important(el,'left','0');
      important(el,'width','100%');
      important(el,'max-width','100%');
      important(el,'margin-left','0');
      important(el,'margin-right','0');
      important(el,'transform','none');
      important(el,'box-sizing','border-box');
    });

    important(shell,'position','relative');
    important(shell,'height','100vh');
    important(shell,'overflow','hidden');

    important(workspace,'position','relative');
    important(workspace,'height','100vh');
    important(workspace,'overflow','hidden');

    important(topbar,'position','relative');
    important(topbar,'padding-left','20px');
    important(topbar,'padding-right','20px');

    important(main,'position','relative');
    important(main,'min-width','0');
    important(main,'padding-left','18px');
    important(main,'padding-right','18px');
    important(main,'overflow-y','auto');
    important(main,'overflow-x','auto');

    try{localStorage.removeItem('vf184_sidebar_collapsed');}catch(e){}
  }

  function applyMobile(){
    var html=document.documentElement;
    var body=document.body;
    var app=document.getElementById('app');
    var shell=document.querySelector('.vf184-shell');
    var workspace=document.querySelector('.vf184-workspace');

    html.classList.add(ROOT,MOBILE);
    html.classList.remove(DESKTOP);

    important(body,'padding-left','0');
    important(body,'width','100%');
    important(body,'max-width','100%');

    [app,shell,workspace].forEach(function(el){
      important(el,'left','0');
      important(el,'width','100%');
      important(el,'max-width','100%');
      important(el,'margin','0');
      important(el,'box-sizing','border-box');
    });
  }

  function apply(){
    if(!isSadmin()||!document.body)return;
    ensureViewport();
    ensureStyle();
    if(isMobile())applyMobile();
    else applyDesktop();
  }

  function toggle(){
    apply();
    if(!isMobile()){
      closeMenu();
      return false;
    }
    document.body.classList.toggle(OPEN);
    return false;
  }

  window.vf184ToggleSidebar=toggle;
  window.vf184RestoreSidebar=function(){
    if(document.body)document.body.classList.remove('vf184-sidebar-collapsed');
    apply();
  };

  try{
    vf184ToggleSidebar=toggle;
    vf184RestoreSidebar=window.vf184RestoreSidebar;
  }catch(e){}

  document.addEventListener('click',function(event){
    var target=event.target&&event.target.closest
      ?event.target.closest('.vf184-nav button,.vf184-side-actions button')
      :null;
    if(target&&isMobile())setTimeout(closeMenu,0);
  },true);

  window.addEventListener('resize',apply,false);
  window.addEventListener('orientationchange',apply,false);

  var observer=new MutationObserver(function(){
    apply();
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',apply,{once:true});
  }else{
    apply();
  }

  setInterval(apply,750);
  setTimeout(apply,100);
  setTimeout(apply,400);
  setTimeout(apply,1200);
})();
// ====================== FIN VF SADMIN PC AJUSTE MANUAL V6 ======================

// LIZLOTTERY_H43_HF2_SUBADMIN_DEVICE_APPROVAL_UI

// LIZLOTTERY_FASES_4_Y_5_AISLAMIENTO_SEGURIDAD_TECNICA_V1_END

// LIZLOTTERY_FASES_6_Y_7_SESION_WEB_CIERRE_FINAL_V1_END


/* LIZLOTTERY_HF47_V4_STRUCTURAL_FIX_BEGIN */
let vf47SourcesView='v2';
const vf47OriginalRender=render;
const vf47OriginalGo=go;
let vf47MenuRenameTimer=null;

function vf47SessionToken(){
  try{return sessionStorage.getItem('vf_token')||localStorage.getItem('vf_token')||''}catch{return ''}
}
function vf47RenameSidebarEntry(){
  try{
    document.getElementById('hf47-result-sources-link')?.remove();
    const nodes=[...document.querySelectorAll('button,a')];
    const sourceNode=nodes.find(node=>{
      const action=String(node.getAttribute('onclick')||'').replace(/\s+/g,'');
      const href=String(node.getAttribute('href')||'');
      const text=String(node.textContent||'').trim().toLowerCase();
      return action.includes("go('fuentes')")||action.includes('go("fuentes")')||href==='#fuentes'||text==='fuentes'||text.includes('fuentes de resultados');
    });
    if(!sourceNode)return;
    if(sourceNode.getAttribute('data-hf47-integrated')!=='true')sourceNode.setAttribute('data-hf47-integrated','true');
    const desiredText='🔗 FUENTES DE RESULTADOS';
    const desiredTitle='Fuentes de resultados 2.0 y configuración anterior';
    if(String(sourceNode.textContent||'').trim()!==desiredText)sourceNode.textContent=desiredText;
    if(String(sourceNode.title||'')!==desiredTitle)sourceNode.title=desiredTitle;
  }catch(error){console.warn('[HF47 V4][MENU]',error)}
}
function vf47ScheduleMenuIntegration(){
  if(vf47MenuRenameTimer)clearTimeout(vf47MenuRenameTimer);
  vf47MenuRenameTimer=setTimeout(()=>{
    vf47MenuRenameTimer=null;
    vf47RenameSidebarEntry();
  },0);
}
function vf47IntegratedSourcesHtml(){
  const master=typeof isSuperAdmin==='function'?isSuperAdmin():true;
  if(!master)return `<h1>Fuentes de resultados</h1><div class="card"><h2>Solo Administrador Master</h2><p>Esta configuración está reservada para el Administrador Master.</p></div>`;
  const tokenAvailable=Boolean(vf47SessionToken());
  return `<div id="vf47IntegratedSources" class="vf47-integrated-source-page">
    <style>
      .vf47-source-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:12px}
      .vf47-source-head h1{margin:0}.vf47-source-actions{display:flex;gap:8px;flex-wrap:wrap}
      .vf47-source-frame-card{padding:0!important;overflow:hidden;min-height:720px}
      #vf47SourceFrame{display:block;width:100%;height:calc(100vh - 180px);min-height:760px;border:0;background:transparent}
      .vf47-source-note{border-color:#38bdf8!important;background:rgba(14,116,144,.08)!important}
      @media(max-width:760px){#vf47SourceFrame{height:calc(100vh - 145px);min-height:700px}.vf47-source-actions .btn{flex:1}}
    </style>
    <div class="vf47-source-head">
      <div><h1>Fuentes de resultados 2.0</h1><p class="small">Configuración integrada al panel Master, sin botones flotantes.</p></div>
      <div class="vf47-source-actions">
        <button class="btn" onclick="vf47ShowLegacySources()">⚙️ Configuración anterior</button>
        <button class="btn ghost" onclick="vf47ReloadSourceFrame()">🔄 Actualizar módulo</button>
      </div>
    </div>
    <div class="card vf47-source-note"><b>Ambas configuraciones se conservan.</b> Fuentes 2.0 administra validación cruzada, deduplicación, mapeos y conflictos. La configuración anterior mantiene las URLs y opciones previas.${tokenAvailable?'':' La sesión Master se volverá a validar al cargar el módulo.'}</div>
    <div class="card vf47-source-frame-card"><iframe id="vf47SourceFrame" title="Fuentes de resultados 2.0" src="/admin/result-sources-v2.html?embedded=1&ts=${Date.now()}"></iframe></div>
  </div>`;
}
function vf47ShowNewSources(){vf47SourcesView='v2';render()}
function vf47ShowLegacySources(){vf47SourcesView='legacy';render()}
function vf47ReloadSourceFrame(){
  const frame=document.getElementById('vf47SourceFrame');
  if(frame)frame.src='/admin/result-sources-v2.html?embedded=1&ts='+Date.now();
}
function vf47InjectLegacyToolbar(){
  vf47RenameSidebarEntry();
  const main=document.querySelector('main.main,.main,main');
  if(!main||document.getElementById('vf47LegacyToolbar'))return;
  const toolbar=document.createElement('div');
  toolbar.id='vf47LegacyToolbar';
  toolbar.className='card';
  toolbar.style.cssText='border-color:#38bdf8;margin-bottom:14px';
  toolbar.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><b>Configuración anterior de fuentes</b><div class="small">Aquí permanecen las opciones y URLs que ya utilizabas.</div></div><button class="btn" onclick="vf47ShowNewSources()">Abrir Fuentes de resultados 2.0</button></div>`;
  main.insertBefore(toolbar,main.firstChild);
}
render=function(){
  if(state?.user&&state.tab==='fuentes'&&vf47SourcesView==='v2'){
    const out=layout(vf47IntegratedSourcesHtml());
    vf47ScheduleMenuIntegration();
    return out;
  }
  const out=vf47OriginalRender();
  vf47ScheduleMenuIntegration();
  if(state?.user&&state.tab==='fuentes'&&vf47SourcesView==='legacy')setTimeout(vf47InjectLegacyToolbar,0);
  return out;
};
go=async function(tab){
  if(String(tab||'').toLowerCase()==='fuentes')vf47SourcesView='v2';
  const out=await vf47OriginalGo(tab);
  vf47ScheduleMenuIntegration();
  return out;
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',vf47ScheduleMenuIntegration,{once:true});else vf47ScheduleMenuIntegration();
/* LIZLOTTERY_HF47_V4_STRUCTURAL_FIX_END */

// ==================== LIZLOTTERY HF51 · CENTRO DE FUENTES EN VIVO UI ====================
function vf200Esc(v){return typeof vf152Esc==='function'?vf152Esc(v):String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function vf200EnsureStyle(){if(document.getElementById('vf200-source-center-style'))return;const style=document.createElement('style');style.id='vf200-source-center-style';style.textContent=`
.vf200-shell{display:grid;gap:16px}.vf200-hero{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(280px,.8fr);gap:14px}.vf200-hero-main{position:relative;overflow:hidden;padding:22px!important;background:linear-gradient(135deg,rgba(56,189,248,.16),rgba(37,99,235,.08),transparent)!important}.vf200-hero-main:after{content:'';position:absolute;width:260px;height:260px;border-radius:50%;right:-110px;top:-140px;background:radial-gradient(circle,rgba(56,189,248,.24),transparent 70%)}.vf200-title{font-size:28px;margin:4px 0 8px}.vf200-kicker{font-size:11px;font-weight:900;letter-spacing:.16em;color:var(--vf-admin-accent)}.vf200-safe{display:flex;gap:9px;align-items:center;padding:10px 12px;border:1px solid rgba(34,197,94,.45);border-radius:12px;background:rgba(34,197,94,.08);font-size:12px}.vf200-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.vf200-summary{display:grid;grid-template-columns:repeat(7,minmax(120px,1fr));gap:10px}.vf200-stat{padding:14px;border:1px solid var(--vf-admin-border);border-radius:14px;background:var(--vf-admin-card);min-height:88px}.vf200-stat small{display:block;color:var(--vf-admin-soft);font-size:11px}.vf200-stat b{display:block;font-size:25px;margin-top:6px}.vf200-stat.ok b{color:#22c55e}.vf200-stat.warn b{color:#f59e0b}.vf200-stat.error b{color:#ef4444}.vf200-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:6px;border:1px solid var(--vf-admin-border);border-radius:14px;background:rgba(15,23,42,.14)}.vf200-tab{border:0;background:transparent;color:inherit;padding:10px 14px;border-radius:10px;font-weight:800;cursor:pointer}.vf200-tab.on{background:var(--vf-admin-accent);color:var(--vf-admin-button-text,#fff)}.vf200-source-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}.vf200-source{padding:16px;border:1px solid var(--vf-admin-border);border-radius:16px;background:var(--vf-admin-card)}.vf200-source-head{display:flex;justify-content:space-between;gap:12px}.vf200-source-url{font-size:11px;color:var(--vf-admin-soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:4px}.vf200-badge{display:inline-flex;align-items:center;padding:4px 8px;border-radius:999px;font-size:10px;font-weight:900;border:1px solid currentColor}.vf200-badge.ok{color:#22c55e}.vf200-badge.warn{color:#f59e0b}.vf200-badge.error{color:#ef4444}.vf200-badge.info{color:#38bdf8}.vf200-health{height:7px;background:rgba(148,163,184,.2);border-radius:99px;overflow:hidden;margin:12px 0}.vf200-health i{display:block;height:100%;background:linear-gradient(90deg,#ef4444,#f59e0b,#22c55e);border-radius:99px}.vf200-source-metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.vf200-source-metrics div{padding:8px;border-radius:10px;background:rgba(148,163,184,.08);text-align:center}.vf200-source-metrics small{display:block;color:var(--vf-admin-soft);font-size:9px}.vf200-source-metrics b{font-size:16px}.vf200-panel{padding:16px;border:1px solid var(--vf-admin-border);border-radius:16px;background:var(--vf-admin-card)}.vf200-table-wrap{overflow:auto;max-height:620px}.vf200-table{width:100%;border-collapse:collapse;min-width:980px}.vf200-table th,.vf200-table td{padding:10px;border-bottom:1px solid var(--vf-admin-border);text-align:left;font-size:12px;vertical-align:top}.vf200-table th{position:sticky;top:0;background:var(--vf-admin-card);z-index:2}.vf200-balls{display:flex;gap:5px}.vf200-ball{display:inline-grid;place-items:center;width:31px;height:31px;border-radius:50%;background:var(--vf-admin-accent);color:var(--vf-admin-button-text,#fff);font-weight:900}.vf200-empty{padding:26px;text-align:center;color:var(--vf-admin-soft)}.vf200-source-analysis{margin-top:12px;border-top:1px solid var(--vf-admin-border);padding-top:12px}.vf200-reason{padding:8px 10px;border-radius:10px;background:rgba(239,68,68,.07);margin:5px 0;font-size:11px}.vf200-loading{display:flex;align-items:center;gap:10px;padding:22px}.vf200-spinner{width:20px;height:20px;border:3px solid rgba(148,163,184,.25);border-top-color:var(--vf-admin-accent);border-radius:50%;animation:vf200spin .8s linear infinite}@keyframes vf200spin{to{transform:rotate(360deg)}}
@media(max-width:1200px){.vf200-summary{grid-template-columns:repeat(4,1fr)}}@media(max-width:850px){.vf200-hero{grid-template-columns:1fr}.vf200-summary{grid-template-columns:repeat(2,1fr)}.vf200-source-grid{grid-template-columns:1fr}}
`;document.head.appendChild(style)}
function vf200Badge(label,severity='info'){return `<span class="vf200-badge ${severity}">${vf200Esc(label)}</span>`}
function vf200FmtDate(value){if(!value)return 'Sin registro';try{return typeof fmtDt==='function'?fmtDt(value):new Date(value).toLocaleString()}catch{return vf200Esc(value)}}
function vf200Stat(label,value,kind=''){return `<div class="vf200-stat ${kind}"><small>${vf200Esc(label)}</small><b>${Number(value||0)}</b></div>`}
function vf200SetView(view){state.vf200SourcesView=view;const host=document.getElementById('vf200CenterHost');if(host)host.innerHTML=vf200CenterInnerHtml()}
function vf200ViewTabs(){const current=state.vf200SourcesView||'resumen';return `<div class="vf200-tabs">${[['resumen','Resumen'],['analisis','Análisis profundo'],['fuentes','Fuentes configuradas'],['configuracion','Agregar y configurar'],['resultados','Resultados importados']].map(([id,label])=>`<button class="vf200-tab ${current===id?'on':''}" onclick="vf200SetView('${id}')">${label}</button>`).join('')}</div>`}
function vf200SourceCard(source){const full=(state.data?.resultSources||[]).find(x=>String(x.id)===String(source.id))||source;source={...full,...source,health:source.health||full.health};const h=source.health||{},sev=h.level==='ESTABLE'?'ok':h.level==='ATENCION'?'warn':'error';return `<article class="vf200-source"><div class="vf200-source-head"><div style="min-width:0"><h3 style="margin:0">${vf200Esc(source.name||'Fuente')}</h3><div class="vf200-source-url" title="${vf200Esc(source.url||'')}">${vf200Esc(source.url||'Sin URL')}</div></div>${vf200Badge(h.level||'SIN DATOS',sev)}</div><div class="vf200-health"><i style="width:${Math.max(0,Math.min(100,Number(h.score||0)))}%"></i></div><div class="small">Salud <b>${Number(h.score||0)}%</b> · ${source.active?'Activa':'Inactiva'} · ${source.mappingApprovedAt?'Mapeo aprobado':'Pendiente de aprobación'}</div><div class="vf200-source-metrics"><div><small>Detectados</small><b>${Number(h.lastImported||0)+Number(h.lastConflicts||0)}</b></div><div><small>Nuevos</small><b>${Number(h.lastImported||0)}</b></div><div><small>Conflictos</small><b>${Number(h.lastConflicts||0)}</b></div><div><small>Bloqueados</small><b>${Number(h.lastRejected||0)}</b></div></div><p class="small" style="margin-bottom:4px">Último intento: ${vf200FmtDate(h.lastAttemptAt)}</p>${h.lastError?`<div class="vf200-reason"><b>Último error:</b> ${vf200Esc(h.lastError)}</div>`:''}<div class="vf200-actions"><button class="btn" onclick="vf184OpenLiveSource('existing','src_${vf200Esc(source.id)}_','${vf200Esc(source.id)}')">Ver página</button><button class="btn ghost" onclick="syncExistingSource('${vf200Esc(source.id)}')">Sincronizar</button><button class="btn ghost" onclick="vf200AnalyzeOne('${vf200Esc(source.id)}')">Analizar</button></div><details style="margin-top:10px"><summary><b>Editar configuración</b></summary><div style="margin-top:10px">${typeof vf183SourceEditorHtml==='function'?vf183SourceEditorHtml('src_'+source.id+'_',source,state.data?.lotteries||[]):''}<div class="vf200-actions"><button class="btn" onclick="saveExistingSource('${vf200Esc(source.id)}')">Guardar cambios</button><button class="btn danger" onclick="deleteSource('${vf200Esc(source.id)}')">Eliminar</button></div></div></details></article>`}
function vf200AnalysisRows(analysis){const rows=[];for(const source of analysis?.sources||[])for(const c of source.candidates||[])rows.push({...c,sourceName:source.sourceName});return rows}
function vf200AnalysisHtml(){const a=state.vf200SourceAnalysis;if(state.vf200AnalysisLoading)return `<div class="vf200-loading"><i class="vf200-spinner"></i><div><b>Analizando todas las URLs…</b><div class="small">Se revisa cada página sin modificar resultados.</div></div></div>`;if(!a)return `<div class="vf200-empty"><h3>Ejecute el análisis profundo</h3><p>El sistema abrirá cada enlace, detectará las loterías publicadas y las comparará con los resultados guardados.</p><button class="btn" onclick="vf200AnalyzeAll()">Analizar todas las fuentes</button></div>`;const s=a.summary||{},rows=vf200AnalysisRows(a);return `<div class="vf200-summary">${vf200Stat('Detectados en web',s.webResultsDetected,'info')}${vf200Stat('Coinciden',s.coincide,'ok')}${vf200Stat('Para revisar',s.readyReview,'warn')}${vf200Stat('Conflictos',s.conflicts,'error')}${vf200Stat('Sin mapeo',s.unmapped,'warn')}${vf200Stat('Aún sin publicar',s.pendingPublication,'info')}${vf200Stat('Varias fuentes',s.multiSourceConfirmed,'ok')}</div><p class="small">Análisis: ${vf200FmtDate(a.generatedAt)} · Duración ${Number(a.durationMs||0)} ms · No se modificó ningún resultado.</p><div class="vf200-table-wrap"><table class="vf200-table"><thead><tr><th>Fuente</th><th>Lotería / sorteo</th><th>Fecha y hora</th><th>Premios</th><th>Comparación</th><th>Consenso Web</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${vf200Esc(r.sourceName)}</b></td><td><b>${vf200Esc(r.lottery||r.detectedLotteryName||r.drawName||'Sin mapeo')}</b><div class="small">${vf200Esc(r.drawName||'')}</div></td><td>${vf200Esc(r.date||'—')}<div class="small">${vf200Esc(r.drawTime||'Sin hora')}</div></td><td><div class="vf200-balls"><i class="vf200-ball">${vf200Esc(r.first||'—')}</i><i class="vf200-ball">${vf200Esc(r.second||'—')}</i><i class="vf200-ball">${vf200Esc(r.third||'—')}</i></div></td><td>${vf200Badge(r.analysisLabel||r.analysisState,r.severity||'info')}</td><td>${vf200Badge(r.consensusState==='CONFIRMADO_VARIAS_FUENTES'?`Confirmado por ${Number(r.consensusCount||0)} fuentes`:r.consensusState==='DISCREPANCIA_ENTRE_URLS'?'URLs diferentes':'Una fuente',r.consensusState==='CONFIRMADO_VARIAS_FUENTES'?'ok':r.consensusState==='DISCREPANCIA_ENTRE_URLS'?'error':'info')}</td></tr>`).join('')||'<tr><td colspan="6">No se detectaron resultados.</td></tr>'}</tbody></table></div>${(a.sources||[]).some(x=>(x.rejected||[]).length)?`<details style="margin-top:12px"><summary><b>Contenido pendiente o bloqueado</b></summary>${(a.sources||[]).map(src=>`<div class="vf200-source-analysis"><h4>${vf200Esc(src.sourceName)} · ${(src.rejected||[]).length}</h4>${(src.rejected||[]).slice(0,30).map(r=>`<div class="vf200-reason">${vf200Badge(r.category,r.category==='SIN_MAPEO'?'warn':r.category==='PENDIENTE_PUBLICACION'?'info':'error')} ${vf200Esc(r.reason)}</div>`).join('')}</div>`).join('')}</details>`:''}`}
function vf200ResultsHtml(){const d=state.data||{},today=typeof adminToday==='function'?adminToday():new Date().toISOString().slice(0,10);if(state.resultFilterDates===undefined)state.resultFilterDates=[today];const rows=typeof resultsViewList==='function'?resultsViewList(d.results||[],200):(d.results||[]);return `<div class="vf200-panel"><h2>Resultados importados</h2>${typeof resultFilterBarHtml==='function'?resultFilterBarHtml():''}<div class="vf200-table-wrap"><table class="vf200-table"><thead><tr><th>Lotería</th><th>Sorteo</th><th>Fecha</th><th>Hora</th><th>1ro</th><th>2do</th><th>3ro</th><th>Fuente</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${vf200Esc(r.lottery||r.lotteryId)}</b></td><td>${vf200Esc(r.drawName||'—')}</td><td>${vf200Esc(r.date||'')}</td><td>${vf200Esc(typeof formatAdminClock12==='function'?formatAdminClock12(r.drawTime):r.drawTime||'—')}</td><td><b>${vf200Esc(r.first||'—')}</b></td><td>${vf200Esc(r.second||'—')}</td><td>${vf200Esc(r.third||'—')}</td><td>${typeof resultSourceBadge==='function'?resultSourceBadge(r):vf200Esc(r.source||'—')}</td></tr>`).join('')||'<tr><td colspan="8">Sin resultados.</td></tr>'}</tbody></table></div></div>`}
function vf200ConfigHtml(){const d=state.data||{};return `<div class="vf200-panel"><h2>Agregar una fuente</h2><p class="small">La fuente nueva continuará requiriendo vista previa y confirmación del Master antes de activarse.</p>${typeof vf183SourceEditorHtml==='function'?vf183SourceEditorHtml('fs',{type:'web',simpleMode:true,liveRefreshSeconds:20,validation:{allowServerDateFallback:true,requireThreeNumbers:true}},d.lotteries||[]):''}<div class="vf200-actions"><button class="btn" onclick="vf184OpenLiveSource('new','fs','')">Ver página y confirmar</button><button class="btn ghost" onclick="testSource()">Probar extracción</button><button class="btn ghost" onclick="saveSource()">Guardar borrador</button></div></div>`}
function vf200CenterInnerHtml(){const d=state.vf200SourceCenter||{},summary=d.summary||{},view=state.vf200SourcesView||'resumen';let body='';if(view==='analisis')body=`<div class="vf200-panel"><div class="vf200-source-head"><div><h2 style="margin:0">Análisis profundo de enlaces Web</h2><p class="small">Detecta resultados publicados, compara números y busca discrepancias entre URLs.</p></div><button class="btn" onclick="vf200AnalyzeAll()">Analizar ahora</button></div>${vf200AnalysisHtml()}</div>`;else if(view==='fuentes')body=`<div class="vf200-source-grid">${(d.sources||[]).map(vf200SourceCard).join('')||'<div class="vf200-empty">No hay fuentes configuradas.</div>'}</div>`;else if(view==='configuracion')body=vf200ConfigHtml();else if(view==='resultados')body=vf200ResultsHtml();else body=`<div class="vf200-summary">${vf200Stat('Fuentes activas',summary.active,'info')}${vf200Stat('Estables',summary.stable,'ok')}${vf200Stat('Atención',summary.attention,'warn')}${vf200Stat('Críticas',summary.critical,'error')}${vf200Stat('Resultados de hoy',summary.todayResults,'info')}${vf200Stat('Conflictos pendientes',summary.pendingConflicts,'error')}${vf200Stat('Fuentes totales',summary.sources,'')}</div><div class="vf200-panel"><div class="vf200-source-head"><div><h2 style="margin:0">Estado operativo</h2><p class="small">La salud se calcula con actividad, aprobación, errores consecutivos y tiempo desde la última revisión.</p></div><button class="btn" onclick="vf200AnalyzeAll()">Análisis profundo</button></div><div class="vf200-source-grid" style="margin-top:12px">${(d.sources||[]).map(vf200SourceCard).join('')||'<div class="vf200-empty">No hay fuentes configuradas.</div>'}</div></div>`;return `${vf200ViewTabs()}${body}`}
async function vf200LoadCenter(force=false){if(state.vf200CenterLoading)return;const age=Date.now()-Number(state.vf200CenterLoadedAt||0);if(!force&&state.vf200SourceCenter&&age<30000)return;state.vf200CenterLoading=true;const host=document.getElementById('vf200CenterHost');if(host&&!state.vf200SourceCenter)host.innerHTML='<div class="vf200-loading"><i class="vf200-spinner"></i><b>Cargando estado de las fuentes…</b></div>';try{const r=await api('/api/result-sources/control-center');if(!r.ok)throw new Error(r.message||'No se pudo cargar');state.vf200SourceCenter=r;state.vf200CenterLoadedAt=Date.now();if(host)host.innerHTML=vf200CenterInnerHtml()}catch(error){if(host)host.innerHTML=`<div class="vf200-reason"><b>No se pudo cargar el centro:</b> ${vf200Esc(error.message||error)}</div>`}finally{state.vf200CenterLoading=false}}
async function vf200AnalyzeAll(sourceIds=null){if(state.vf200AnalysisLoading)return;state.vf200AnalysisLoading=true;state.vf200SourcesView='analisis';let host=document.getElementById('vf200CenterHost');if(host)host.innerHTML=vf200CenterInnerHtml();try{const r=await api('/api/result-sources/analyze-all',{method:'POST',body:JSON.stringify(sourceIds?{sourceIds}:{})});if(!r.ok)throw new Error(r.message||'No se pudo analizar');state.vf200SourceAnalysis=r}catch(error){alert(error.message||String(error))}finally{state.vf200AnalysisLoading=false;host=document.getElementById('vf200CenterHost');if(host)host.innerHTML=vf200CenterInnerHtml()}}
function vf200AnalyzeOne(id){return vf200AnalyzeAll([id])}
function vf200SourcesHtml(d){vf200EnsureStyle();setTimeout(()=>vf200LoadCenter(false),0);const seconds=Number(d.settings?.autoImportEverySeconds||30);return `<div class="vf200-shell"><section class="vf200-hero"><div class="card vf200-hero-main"><span class="vf200-kicker">CENTRO DE CONTROL HF51</span><h1 class="vf200-title">Fuentes de resultados en vivo</h1><p>Supervise cada enlace, analice las loterías que ya publicaron resultados y detecte conflictos antes de que afecten el sistema.</p><div class="vf200-safe"><b>Protección activa:</b> este análisis no publica, corrige ni elimina resultados. La sincronización oficial permanece intacta.</div><div class="vf200-actions"><button class="btn" onclick="vf200AnalyzeAll()">Analizar todas las URLs</button><button class="btn ghost" onclick="importSources()">Sincronizar oficialmente</button><button class="btn ghost" onclick="vf200LoadCenter(true)">Actualizar estado</button></div></div><div class="card"><h2 style="margin-top:0">Sincronización automática</h2><label><input id="vf183AutoSyncEnabled" type="checkbox" ${d.settings?.resultAutoSyncEnabled!==false?'checked':''}> Activada</label><label style="display:block;margin-top:10px">Intervalo general <input id="vf183AutoSyncSeconds" class="inp" type="number" min="15" max="3600" value="${seconds}" style="width:110px"> segundos</label><button class="btn" style="margin-top:10px" onclick="vf183SaveResultSyncSettings()">Guardar frecuencia</button><p class="small">Última sincronización: ${d.settings?.lastResultSyncAt?vf200FmtDate(d.settings.lastResultSyncAt):'Sin registro'}</p></div></section><div id="vf200CenterHost"><div class="vf200-loading"><i class="vf200-spinner"></i><b>Preparando centro de control…</b></div></div></div>`}
vf183SourcesHtml=vf200SourcesHtml;
// ==================== FIN HF51 CENTRO DE FUENTES EN VIVO UI ====================
// ==================== LIZLOTTERY HF53 · RECARGAS RD · UI ====================
function vf253TopupMoney(v){return 'RD$ '+Number(v||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}
function vf253TopupStatus(status){const s=String(status||'').toUpperCase(),map={COMPLETED:['Completada','ok'],PENDING:['Pendiente','wait'],UNKNOWN:['Por confirmar','warn'],SENDING:['Enviando','wait'],FAILED:['Fallida','bad'],REVERSED:['Reversada','bad'],CANCELLED:['Cancelada','bad']};return map[s]||[s||'—','muted']}
function vf253EnsureTopupStyle(){if(document.getElementById('vf253-topup-style'))return;const style=document.createElement('style');style.id='vf253-topup-style';style.textContent=`
.vf253-hero{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,.7fr);gap:16px}.vf253-title{background:linear-gradient(135deg,rgba(14,116,144,.25),rgba(37,99,235,.16));border:1px solid var(--vf-admin-border);overflow:hidden;position:relative}.vf253-title:after{content:'RD';position:absolute;right:20px;top:8px;font-size:72px;font-weight:900;opacity:.06}.vf253-badge{display:inline-flex;align-items:center;gap:7px;padding:7px 11px;border-radius:999px;font-size:12px;font-weight:800;background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.35)}.vf253-warning{margin-top:12px;padding:12px;border-radius:12px;background:rgba(245,158,11,.10);border:1px solid rgba(245,158,11,.35);font-size:13px}.vf253-kpis{display:grid;grid-template-columns:repeat(4,minmax(130px,1fr));gap:12px;margin:16px 0}.vf253-kpi b{display:block;font-size:24px;margin-top:5px}.vf253-kpi small{color:var(--vf-admin-soft)}.vf253-grid{display:grid;grid-template-columns:minmax(320px,.85fr) minmax(0,1.4fr);gap:16px}.vf253-form{display:grid;gap:10px}.vf253-form label{font-size:12px;font-weight:800;color:var(--vf-admin-soft)}.vf253-form .inp{width:100%;box-sizing:border-box}.vf253-actions{display:flex;gap:8px;flex-wrap:wrap}.vf253-status{display:inline-flex;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:800}.vf253-status.ok{background:rgba(34,197,94,.14);color:#22c55e}.vf253-status.wait{background:rgba(59,130,246,.14);color:#60a5fa}.vf253-status.warn{background:rgba(245,158,11,.14);color:#f59e0b}.vf253-status.bad{background:rgba(239,68,68,.14);color:#ef4444}.vf253-status.muted{background:rgba(148,163,184,.12);color:#94a3b8}.vf253-table{overflow:auto;max-height:520px}.vf253-empty{padding:28px;text-align:center;color:var(--vf-admin-soft)}@media(max-width:980px){.vf253-hero,.vf253-grid{grid-template-columns:1fr}.vf253-kpis{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.vf253-kpis{grid-template-columns:1fr}.vf253-actions .btn{width:100%}}
`;document.head.appendChild(style)}
function vf253TopupsHtml(){vf253EnsureTopupStyle();const x=state.vf253Topups||{};if(!x.loading&&!x.loaded&&!x.error){x.loading=true;state.vf253Topups=x;setTimeout(vf253LoadAdmin,40)}const s=x.settings||{},sum=x.summary||{},rows=x.transactions||[];return `<h1>Recargas Dominicanas</h1><section class="vf253-hero"><div class="card vf253-title"><span class="vf253-badge">◉ MÓDULO AISLADO HF53</span><h2 style="font-size:26px;margin:12px 0 5px">Claro · Altice · Viva</h2><p style="max-width:680px">Venta de saldo y productos móviles con identificador único, consulta de estado y protección contra recargas duplicadas.</p><div class="vf253-warning"><b>${vf152Esc(s.warning||'Cargando modo de operación…')}</b><br>El modo Mock y Sandbox no entregan saldo real. Producción permanece bloqueada hasta configurar credenciales y activarla expresamente.</div></div><div class="card"><h2>Proveedor</h2><p><b>${vf152Esc(String(s.provider||'—').toUpperCase())}</b> · ${vf152Esc(String(s.environment||'—').toUpperCase())}</p><p class="small">Credenciales: ${s.credentialsReady?'✓ listas':'— no configuradas'}<br>Dinero real: ${s.realMoneyEnabled?'ACTIVADO':'DESACTIVADO'}</p><button class="btn ghost" onclick="vf253LoadAdmin(true)">↻ Actualizar</button></div></section>${x.error?`<div class="card" style="border-color:#ef4444;margin-top:16px"><b>No se pudo cargar:</b> ${vf152Esc(x.error)}</div>`:''}<section class="vf253-kpis"><div class="card vf253-kpi"><small>Completadas</small><b>${Number(sum.completed||0)}</b></div><div class="card vf253-kpi"><small>Pendientes</small><b>${Number(sum.pending||0)}</b></div><div class="card vf253-kpi"><small>Vendido</small><b>${vf253TopupMoney(sum.sold)}</b></div><div class="card vf253-kpi"><small>Beneficio confirmado</small><b>${vf253TopupMoney(sum.profit)}</b></div></section><section class="vf253-grid"><div class="card"><h2>Configuración Master</h2><div class="vf253-form"><label>Proveedor<select id="vf253Provider" class="inp"><option value="mock" ${s.provider==='mock'?'selected':''}>Simulado (seguro)</option><option value="reloadly" ${s.provider==='reloadly'?'selected':''}>Reloadly</option></select></label><label>Monto mínimo<input id="vf253Min" class="inp" type="number" value="${Number(s.minAmount||25)}"></label><label>Monto máximo<input id="vf253Max" class="inp" type="number" value="${Number(s.maxAmount||5000)}"></label><label>Comisión estimada %<input id="vf253Commission" class="inp" type="number" step="0.01" value="${Number(s.commissionPercent||0)}"></label><label>Montos sugeridos<input id="vf253Amounts" class="inp" value="${vf152Esc((s.suggestedAmounts||[]).join(', '))}"></label><label>Pie del comprobante<input id="vf253Footer" class="inp" value="${vf152Esc(s.receiptFooter||'')}"></label><label><input id="vf253Enabled" type="checkbox" ${s.enabled!==false?'checked':''}> Módulo habilitado</label><label><input id="vf253Sandbox" type="checkbox" ${s.allowSandboxSales!==false?'checked':''}> Permitir pruebas Sandbox</label><div class="vf253-actions"><button class="btn" onclick="vf253SaveSettings(false)">Guardar configuración</button><button class="btn ghost" onclick="vf253RefreshCatalog()">Actualizar catálogo</button></div></div><details style="margin-top:16px"><summary><b>Activación de dinero real</b></summary><p class="small">Solo funciona con Reloadly Production y credenciales configuradas directamente en Render. Las claves nunca se muestran ni se guardan aquí.</p><input id="vf253LiveConfirm" class="inp" placeholder="ACTIVAR RECARGAS REALES"><div class="vf253-actions" style="margin-top:8px"><button class="btn danger" onclick="vf253SaveSettings(true)">Activar dinero real</button><button class="btn ghost" onclick="vf253DisableLive()">Desactivar dinero real</button></div></details></div><div class="card"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center"><div><h2 style="margin-bottom:3px">Historial de recargas</h2><span class="small">Cada transacción conserva estado, proveedor, usuario y referencia única.</span></div><button class="btn ghost" onclick="vf253LoadAdmin(true)">Actualizar</button></div><div class="vf253-table"><table class="table"><tr><th>Fecha</th><th>Estado</th><th>Compañía</th><th>Teléfono</th><th>Monto</th><th>Vendedor</th><th>Referencia</th><th>Acción</th></tr>${rows.length?rows.map(t=>{const st=vf253TopupStatus(t.status);return `<tr><td>${t.createdAt?fmtDt(t.createdAt):'—'}</td><td><span class="vf253-status ${st[1]}">${st[0]}</span></td><td>${vf152Esc(t.operatorName||t.operatorCode||'—')}</td><td>${vf152Esc(t.phoneDisplay||t.phone||'—')}</td><td>${vf253TopupMoney(t.saleAmount||t.amount)}</td><td>${vf152Esc(t.username||'—')}</td><td><code>${vf152Esc(t.receiptNumber||t.clientTxId||'—')}</code></td><td>${['PENDING','UNKNOWN','SENDING'].includes(String(t.status||''))?`<button class="btn smallbtn" onclick="vf253CheckStatus('${vf152Esc(t.id)}')">Consultar</button>`:'—'}</td></tr>`}).join(''):`<tr><td colspan="8"><div class="vf253-empty">Todavía no hay recargas registradas.</div></td></tr>`}</table></div></div></section>`}
async function vf253LoadAdmin(force=false){const x=state.vf253Topups||{};if(x.loading&&!force)return;x.loading=true;x.error='';state.vf253Topups=x;try{const r=await api('/api/topups/admin/dashboard?_='+Date.now(),{timeoutMs:30000});if(!r.ok)throw new Error(r.message||'No se pudo cargar Recargas');state.vf253Topups={...r,loaded:true,loading:false,error:''}}catch(e){state.vf253Topups={...x,loaded:true,loading:false,error:String(e.message||e)}}if(state.tab==='recargas')render()}
async function vf253SaveSettings(enableLive){const amounts=String(document.getElementById('vf253Amounts')?.value||'').split(/[,;\s]+/).map(Number).filter(x=>x>0);const body={provider:document.getElementById('vf253Provider')?.value,enabled:document.getElementById('vf253Enabled')?.checked!==false,allowSandboxSales:document.getElementById('vf253Sandbox')?.checked!==false,minAmount:Number(document.getElementById('vf253Min')?.value||25),maxAmount:Number(document.getElementById('vf253Max')?.value||5000),commissionPercent:Number(document.getElementById('vf253Commission')?.value||0),suggestedAmounts:amounts,receiptFooter:document.getElementById('vf253Footer')?.value||''};if(enableLive){body.providerSalesEnabled=true;body.confirmation=document.getElementById('vf253LiveConfirm')?.value||''}const r=await api('/api/topups/admin/settings',{method:'PATCH',body:JSON.stringify(body),timeoutMs:30000});if(!r.ok)return alert(r.message||'No se pudo guardar');alert(r.message||'Configuración guardada');state.vf253Topups=null;vf253LoadAdmin(true)}
async function vf253DisableLive(){const r=await api('/api/topups/admin/settings',{method:'PATCH',body:JSON.stringify({providerSalesEnabled:false}),timeoutMs:30000});if(!r.ok)return alert(r.message||'No se pudo desactivar');alert('Las recargas reales quedaron desactivadas.');state.vf253Topups=null;vf253LoadAdmin(true)}
async function vf253RefreshCatalog(){const r=await api('/api/topups/admin/catalog/refresh',{method:'POST',body:'{}',timeoutMs:45000});if(!r.ok)return alert(r.message||'No se pudo actualizar');alert(`Catálogo actualizado: ${(r.operators||[]).length} operador(es)`);vf253LoadAdmin(true)}
async function vf253CheckStatus(id){const r=await api('/api/topups/transactions/'+encodeURIComponent(id)+'/status',{method:'POST',body:'{}',timeoutMs:30000});alert(r.message||r.data?.message||'Estado consultado');vf253LoadAdmin(true)}
// ==================== FIN LIZLOTTERY HF53 · RECARGAS RD · UI ====================

/* LIZLOTTERY_HF59_V6_GLOBAL_MAX30 */
(function(){
  'use strict';
  if(window.__lizHf59V6Max30)return;
  window.__lizHf59V6Max30=true;

  var MAX=30;
  var EXEMPT_TYPES={
    hidden:1,file:1,date:1,'datetime-local':1,time:1,month:1,week:1,
    color:1,range:1,checkbox:1,radio:1,button:1,submit:1,reset:1,image:1,url:1
  };

  function lower(v){return String(v==null?'':v).toLowerCase();}
  function fieldMeta(el){
    return lower(
      (el.id||'')+' '+
      (el.name||'')+' '+
      (el.getAttribute('data-field')||'')+' '+
      (el.getAttribute('aria-label')||'')+' '+
      (el.getAttribute('placeholder')||'')
    );
  }
  function technical(el){
    if(!el || !el.getAttribute)return true;
    if(el.getAttribute('data-vf-max30-exempt')==='1')return true;

    var t=lower(el.type||'text');
    if(EXEMPT_TYPES[t])return true;

    var m=fieldMeta(el);
    var ph=String(el.getAttribute('placeholder')||'');

    if(/^https?:\/\//i.test(ph))return true;
    if(/(^|[^a-z])(url|uri|endpoint|api.?key|access.?token|refresh.?token|secret|hash|uuid|json|public.?key|private.?key|license.?key)([^a-z]|$)/i.test(m))return true;

    return false;
  }
  function fillable(el){
    if(!el || !el.tagName)return false;
    var tag=lower(el.tagName);
    if(tag==='textarea')return true;
    if(tag!=='input')return false;
    return !EXEMPT_TYPES[lower(el.type||'text')];
  }
  function limitFor(el){
    var own=parseInt(el.getAttribute('maxlength')||'',10);
    if(isFinite(own) && own>0 && own<MAX)return own;
    return MAX;
  }
  function clamp(el){
    if(!fillable(el) || technical(el))return;

    var lim=limitFor(el);
    var value=String(el.value==null?'':el.value);

    if(value.length<=lim)return;

    var start=(typeof el.selectionStart==='number')?Math.min(el.selectionStart,lim):lim;
    var end=(typeof el.selectionEnd==='number')?Math.min(el.selectionEnd,lim):lim;

    el.value=value.substring(0,lim);
    try{el.setSelectionRange(start,end);}catch(e){}
  }
  function configure(el){
    if(!fillable(el) || technical(el))return;

    var tag=lower(el.tagName);
    var type=lower(el.type||'text');
    var current=parseInt(el.getAttribute('maxlength')||'',10);

    if((tag==='textarea' || type!=='number') && (!isFinite(current) || current>MAX)){
      el.setAttribute('maxlength',String(MAX));
    }

    clamp(el);
  }
  function scan(root){
    if(!root)return;
    if(root.matches && root.matches('input,textarea'))configure(root);

    if(root.querySelectorAll){
      var list=root.querySelectorAll('input,textarea');
      for(var i=0;i<list.length;i++)configure(list[i]);
    }
  }
  function init(){
    scan(document);

    document.addEventListener('input',function(ev){clamp(ev.target);},true);
    document.addEventListener('change',function(ev){clamp(ev.target);},true);
    document.addEventListener('paste',function(ev){
      var target=ev.target;
      setTimeout(function(){configure(target);clamp(target);},0);
    },true);

    if(window.MutationObserver){
      var observer=new MutationObserver(function(records){
        for(var i=0;i<records.length;i++){
          var nodes=records[i].addedNodes||[];
          for(var j=0;j<nodes.length;j++){
            if(nodes[j] && nodes[j].nodeType===1)scan(nodes[j]);
          }
        }
      });
      observer.observe(document.documentElement||document.body,{childList:true,subtree:true});
    }
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',init,{once:true});
  }else{
    init();
  }
})();

/* LIZLOTTERY_HF59_V6_WEB_KEEPALIVE */
(function(){
  'use strict';
  if(window.__lizHf59V6KeepAlive)return;
  window.__lizHf59V6KeepAlive=true;

  var EVERY_MS=5*60*1000;
  var running=false;
  var timer=null;

  function currentToken(){
    try{return String(localStorage.getItem('vf_token')||'');}
    catch(e){return '';}
  }

  function pulse(){
    if(running)return;

    var t=currentToken();
    if(!t)return;

    running=true;

    try{
      fetch('/api/auth/me',{
        method:'GET',
        cache:'no-store',
        headers:{
          'Authorization':'Bearer '+t,
          'Cache-Control':'no-cache'
        }
      }).then(function(){
        running=false;
      }).catch(function(){
        running=false;
      });
    }catch(e){
      running=false;
    }
  }

  function start(){
    if(timer)clearInterval(timer);
    timer=setInterval(pulse,EVERY_MS);
  }

  window.addEventListener('focus',pulse);

  document.addEventListener('visibilitychange',function(){
    if(!document.hidden)pulse();
  });

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',function(){
      start();
      setTimeout(pulse,2000);
    },{once:true});
  }else{
    start();
    setTimeout(pulse,2000);
  }
})();

/* ==========================================================
   LIZLOTTERY_HF60_REPORTES_RECUPERACION_DISENOS_V1
   - PDF imprimible sin popup externo
   - CSV exacto segun filtros visibles
   - Backup servidor + copia local autenticada
   - Recuperacion con descarga y restauracion desde JSON local
   - Disenos: prioridad visual correcta sobre H29/Sadmin manual
   ========================================================== */
(function(){
  'use strict';
  if(window.__lizHf60ReportsRecoveryDesigns)return;
  window.__lizHf60ReportsRecoveryDesigns=true;

  function esc(v){
    return String(v==null?'':v)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function money(v){
    return 'RD$ '+Number(v||0).toLocaleString('es-DO');
  }
  function dateKey(v){
    return String(v||'').slice(0,10);
  }
  function timeLabel(v){
    try{return vf152Utc4DateTime(v)}catch(e){return String(v||'')}
  }
  function currentToken(){
    try{
      if(typeof token!=='undefined'&&token)return String(token);
      return String(localStorage.getItem(typeof ADMIN_TOKEN_KEY!=='undefined'?ADMIN_TOKEN_KEY:'vf_token')||sessionStorage.getItem(typeof ADMIN_TOKEN_KEY!=='undefined'?ADMIN_TOKEN_KEY:'vf_token')||'');
    }catch(e){return ''}
  }
  function reportContext(){
    const d=state.data||{};
    const today=new Date().toISOString().slice(0,10);
    const dates=state.reportDates!==undefined?(state.reportDates||[]):[today];
    const branch=String(state.reportBranch||'all');
    let tickets=[...(d.tickets||[])];
    if(dates.length)tickets=tickets.filter(t=>dates.includes(dateKey(t.createdAt)));
    if(branch!=='all')tickets=tickets.filter(t=>String(t.branchId)===branch);
    const branchMap=new Map((d.branches||[]).map(b=>[String(b.id),b]));
    const userMap=new Map((d.users||[]).map(u=>[String(u.id),u]));
    const sold=tickets.reduce((a,t)=>a+Number(typeof tSold==='function'?tSold(t):t.total||0),0);
    const prizes=tickets.reduce((a,t)=>a+Number(typeof tPrize==='function'?tPrize(t):t.prize||0),0);
    const paid=tickets.reduce((a,t)=>a+Number(typeof tPaid==='function'?tPaid(t):t.paidAmount||0),0);
    return {d,dates,branch,tickets,branchMap,userMap,sold,prizes,paid};
  }
  function reportPeriodLabel(ctx){
    if(!ctx.dates.length)return 'Todo el historial';
    if(ctx.dates.length===1)return ctx.dates[0];
    return ctx.dates[0]+' a '+ctx.dates[ctx.dates.length-1];
  }
  function reportBranchLabel(ctx){
    if(ctx.branch==='all')return 'Todas las bancas';
    return ctx.branchMap.get(ctx.branch)?.name||('Banca '+ctx.branch);
  }
  function safeFileStamp(){
    const d=new Date();
    return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'_'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+String(d.getSeconds()).padStart(2,'0');
  }
  function downloadBlob(blob,name){
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=name;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  function csvCell(v){
    return '"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  }

  window.exportCSV=async function(){
    try{
      const ctx=reportContext();
      const header=['Fecha','Hora','Codigo','Banca','Usuario','Estado','Total','Premio','Pagado','Neto'];
      const rows=ctx.tickets.map(t=>{
        const total=Number(typeof tSold==='function'?tSold(t):t.total||0);
        const prize=Number(typeof tPrize==='function'?tPrize(t):t.prize||0);
        const paid=Number(typeof tPaid==='function'?tPaid(t):t.paidAmount||0);
        return [
          dateKey(t.createdAt),
          timeLabel(t.createdAt),
          t.code||t.id||'',
          ctx.branchMap.get(String(t.branchId))?.name||t.branchId||'',
          ctx.userMap.get(String(t.userId))?.username||ctx.userMap.get(String(t.userId))?.name||t.userId||'',
          t.status||'',
          total,prize,paid,total-paid
        ];
      });
      const meta=[
        ['LIZLOTTERY - Reporte de ventas'],
        ['Periodo',reportPeriodLabel(ctx)],
        ['Banca',reportBranchLabel(ctx)],
        ['Tickets',ctx.tickets.length],
        ['Vendido',ctx.sold],
        ['Premios',ctx.prizes],
        ['Pagado',ctx.paid],
        []
      ];
      const text='\uFEFF'+meta.map(r=>r.map(csvCell).join(';')).join('\r\n')+
        header.map(csvCell).join(';')+'\r\n'+
        rows.map(r=>r.map(csvCell).join(';')).join('\r\n');
      downloadBlob(new Blob([text],{type:'text/csv;charset=utf-8'}),'LIZLOTTERY_REPORTE_'+safeFileStamp()+'.csv');
    }catch(e){
      console.error('[HF60 CSV]',e);
      alert('No se pudo exportar el CSV: '+(e?.message||e));
    }
  };

  window.exportReportPDF=function(){
    try{
      const ctx=reportContext();
      const byBranch={};
      const byDay={};
      ctx.tickets.forEach(t=>{
        const b=ctx.branchMap.get(String(t.branchId))?.name||('Banca '+(t.branchId||''));
        byBranch[b] ||= {tickets:0,sold:0,prize:0,paid:0};
        byBranch[b].tickets++;
        byBranch[b].sold+=Number(typeof tSold==='function'?tSold(t):t.total||0);
        byBranch[b].prize+=Number(typeof tPrize==='function'?tPrize(t):t.prize||0);
        byBranch[b].paid+=Number(typeof tPaid==='function'?tPaid(t):t.paidAmount||0);
        const day=dateKey(t.createdAt);
        if(day){
          byDay[day] ||= {tickets:0,sold:0};
          byDay[day].tickets++;
          byDay[day].sold+=Number(typeof tSold==='function'?tSold(t):t.total||0);
        }
      });
      const canceled=ctx.tickets.filter(t=>String(t.status||'')==='ANULADO').length;
      const winners=ctx.tickets.filter(t=>String(t.status||'')==='GANADOR').length;
      const detail=ctx.tickets.map(t=>{
        const total=Number(typeof tSold==='function'?tSold(t):t.total||0);
        const prize=Number(typeof tPrize==='function'?tPrize(t):t.prize||0);
        const paid=Number(typeof tPaid==='function'?tPaid(t):t.paidAmount||0);
        return `<tr><td>${esc(dateKey(t.createdAt))}</td><td>${esc(t.code||t.id||'')}</td><td>${esc(ctx.branchMap.get(String(t.branchId))?.name||t.branchId||'')}</td><td>${esc(ctx.userMap.get(String(t.userId))?.username||ctx.userMap.get(String(t.userId))?.name||t.userId||'')}</td><td>${esc(t.status||'')}</td><td>${esc(money(total))}</td><td>${esc(money(prize))}</td><td>${esc(money(paid))}</td></tr>`;
      }).join('');
      const branchRows=Object.entries(byBranch).map(([name,x])=>`<tr><td>${esc(name)}</td><td>${x.tickets}</td><td>${esc(money(x.sold))}</td><td>${esc(money(x.prize))}</td><td>${esc(money(x.paid))}</td><td>${esc(money(x.sold-x.paid))}</td></tr>`).join('');
      const dayRows=Object.entries(byDay).sort((a,b)=>a[0].localeCompare(b[0])).map(([day,x])=>`<tr><td>${esc(day)}</td><td>${x.tickets}</td><td>${esc(money(x.sold))}</td></tr>`).join('');
      const title='LIZLOTTERY_REPORTE_'+safeFileStamp();
      const html=`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>
        @page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:11px;margin:0}
        h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 6px}.meta{color:#475569;margin-bottom:12px}
        .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:10px 0}.k{border:1px solid #cbd5e1;border-radius:8px;padding:8px}.k b{display:block;font-size:15px;margin-top:3px}
        table{width:100%;border-collapse:collapse;margin-top:5px;page-break-inside:auto}thead{display:table-header-group}tr{page-break-inside:avoid}
        th,td{border:1px solid #d7dee7;padding:5px;text-align:left;vertical-align:top}th{background:#eef2f7}
        .footer{margin-top:14px;color:#64748b;font-size:9px}.no-print{display:none}
      </style></head><body>
        <h1>LIZLOTTERY Â· Reportes y estadisticas</h1>
        <div class="meta"><b>Periodo:</b> ${esc(reportPeriodLabel(ctx))} &nbsp; Â· &nbsp; <b>Banca:</b> ${esc(reportBranchLabel(ctx))} &nbsp; Â· &nbsp; Generado: ${esc(new Date().toLocaleString('es-DO'))}</div>
        <div class="kpis">
          <div class="k">Tickets<b>${ctx.tickets.length}</b></div>
          <div class="k">Vendido<b>${esc(money(ctx.sold))}</b></div>
          <div class="k">Premios<b>${esc(money(ctx.prizes))}</b></div>
          <div class="k">Pagado<b>${esc(money(ctx.paid))}</b></div>
          <div class="k">Neto<b>${esc(money(ctx.sold-ctx.paid))}</b></div>
          <div class="k">Ganadores pendientes<b>${winners}</b></div>
          <div class="k">Anulados<b>${canceled}</b></div>
          <div class="k">Margen<b>${ctx.sold>0?Math.round((1-ctx.prizes/ctx.sold)*100):0}%</b></div>
        </div>
        <h2>Ventas por banca</h2>
        <table><thead><tr><th>Banca</th><th>Tickets</th><th>Vendido</th><th>Premio</th><th>Pagado</th><th>Neto</th></tr></thead><tbody>${branchRows||'<tr><td colspan="6">Sin datos</td></tr>'}</tbody></table>
        <h2>Ventas por dia</h2>
        <table><thead><tr><th>Fecha</th><th>Tickets</th><th>Vendido</th></tr></thead><tbody>${dayRows||'<tr><td colspan="3">Sin datos</td></tr>'}</tbody></table>
        <h2>Detalle de tickets</h2>
        <table><thead><tr><th>Fecha</th><th>Codigo</th><th>Banca</th><th>Usuario</th><th>Estado</th><th>Total</th><th>Premio</th><th>Pagado</th></tr></thead><tbody>${detail||'<tr><td colspan="8">Sin tickets para el filtro seleccionado</td></tr>'}</tbody></table>
        <div class="footer">LIZLOTTERY Â· Reporte generado desde el panel autenticado. En el dialogo de impresion seleccione "Guardar como PDF".</div>
      </body></html>`;

      let frame=document.getElementById('vf60ReportPrintFrame');
      if(frame)frame.remove();
      frame=document.createElement('iframe');
      frame.id='vf60ReportPrintFrame';
      frame.setAttribute('aria-hidden','true');
      frame.style.cssText='position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
      document.body.appendChild(frame);
      const doc=frame.contentDocument||frame.contentWindow.document;
      doc.open();doc.write(html);doc.close();
      let printed=false;
      const run=()=>{
        if(printed)return;printed=true;
        try{frame.contentWindow.focus();frame.contentWindow.print();}
        catch(e){console.error('[HF60 PDF PRINT]',e);alert('No se pudo abrir el dialogo para guardar PDF.');}
        setTimeout(()=>frame.remove(),60000);
      };
      frame.onload=()=>setTimeout(run,100);
      setTimeout(run,450);
    }catch(e){
      console.error('[HF60 PDF]',e);
      alert('No se pudo preparar el PDF: '+(e?.message||e));
    }
  };

  async function exportCurrentDbCopy(silent){
    const tk=currentToken();
    if(!tk)throw new Error('Sesion no disponible');
    const response=await fetch('/api/backups/export?_='+Date.now(),{
      method:'GET',cache:'no-store',
      headers:{'Authorization':'Bearer '+tk,'Cache-Control':'no-cache'}
    });
    if(!response.ok){
      let msg='HTTP '+response.status;
      try{const j=await response.json();msg=j.message||msg}catch(e){}
      throw new Error(msg);
    }
    const blob=await response.blob();
    downloadBlob(blob,'LIZLOTTERY_BACKUP_'+safeFileStamp()+'.json');
    if(!silent)alert('Backup completo descargado en esta PC.');
    return true;
  }

  window.createManualBackup=async function(){
    if(typeof isSuperAdmin==='function'&&!isSuperAdmin())return alert('Solo el Administrador Master puede crear y descargar backups completos.');
    try{
      const r=await api('/api/backups/create',{method:'POST',body:'{}'});
      if(!r.ok)return alert(r.message||'No se pudo crear el backup del servidor');
      let localOk=false,localError='';
      try{await exportCurrentDbCopy(true);localOk=true}catch(e){localError=String(e?.message||e)}
      alert(
        'Backup verificado en servidor: '+(r.data?.name||'creado')+
        '\nSHA256: '+(r.data?.sha256||'â€”')+
        (localOk?'\n\nTambien se descargo una copia JSON en esta PC.':'\n\nEl backup del servidor SI se creo, pero la copia local fallo: '+localError)
      );
    }catch(e){
      console.error('[HF60 BACKUP]',e);
      alert('No se pudo crear el backup: '+(e?.message||e));
    }
  };

  window.vf60DownloadCurrentBackup=async function(){
    try{await exportCurrentDbCopy(false)}
    catch(e){alert('No se pudo descargar la base actual: '+(e?.message||e))}
  };

  window.vf60DownloadStoredBackup=async function(encoded){
    const name=decodeURIComponent(encoded);
    try{
      const tk=currentToken();
      if(!tk)throw new Error('Sesion no disponible');
      const response=await fetch('/api/backups/'+encodeURIComponent(name)+'/download?_='+Date.now(),{
        method:'GET',cache:'no-store',
        headers:{'Authorization':'Bearer '+tk,'Cache-Control':'no-cache'}
      });
      if(!response.ok){
        let msg='HTTP '+response.status;
        try{const j=await response.json();msg=j.message||msg}catch(e){}
        throw new Error(msg);
      }
      downloadBlob(await response.blob(),name);
    }catch(e){
      alert('No se pudo descargar '+name+': '+(e?.message||e));
    }
  };

  window.vf60RestoreLocalBackup=async function(){
    const input=document.getElementById('vf60LocalBackupFile');
    const file=input?.files?.[0];
    if(!file)return alert('Seleccione primero un archivo JSON de backup.');
    if(file.size>8*1024*1024)return alert('El archivo supera 8 MB. Use un backup mas pequeno o el backup interno del servidor.');
    let payload;
    try{
      payload=JSON.parse(await file.text());
    }catch(e){
      return alert('El archivo seleccionado no contiene JSON valido.');
    }
    if(!payload||!Array.isArray(payload.users)||!Array.isArray(payload.branches)||!Array.isArray(payload.tickets)){
      return alert('El archivo no tiene la estructura valida de un backup LIZLOTTERY.');
    }
    const password=prompt('RESTAURACION DESDE PC\n\nEscriba la contrasena actual del Administrador Master:');
    if(password===null)return;
    if(!confirm('ATENCION\n\nSe restaurara '+file.name+'.\nSe creara un backup previo y se cerraran TODAS las sesiones.\n\nDesea continuar?'))return;
    const r=await api('/api/backups/import-restore',{
      method:'POST',
      body:JSON.stringify({password,name:file.name,payload})
    });
    if(!r.ok)return alert(r.message||'No se pudo restaurar el backup local');
    alert('Base restaurada desde '+file.name+'.\nBackup previo: '+(r.data?.preRestoreBackup||'â€”')+'\n\nDebe iniciar sesion nuevamente.');
    try{
      if(typeof ADMIN_TOKEN_KEY!=='undefined'){
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        localStorage.removeItem(ADMIN_TOKEN_KEY);
      }
      sessionStorage.removeItem('vf_token');localStorage.removeItem('vf_token');
    }catch(e){}
    location.reload();
  };

  window.vf170OpenRecoveryCenter=async function(){
    if(typeof isSuperAdmin==='function'&&!isSuperAdmin())return alert('Solo el Administrador Master puede usar Recuperacion.');
    const list=await api('/api/backups?_='+Date.now());
    if(!list.ok)return alert(list.message||'No se pudieron cargar backups');
    const status=await api('/api/recovery/status?_='+Date.now());
    if(!status.ok)return alert(status.message||'No se pudo consultar el estado de recuperacion');
    const rows=list.data||[],st=status.data||{};
    let host=document.getElementById('vf170RecoveryModalHost');
    if(!host){host=document.createElement('div');host.id='vf170RecoveryModalHost';document.body.appendChild(host)}
    host.innerHTML=`<div class="vf155-modal-overlay" onclick="if(event.target===this)vf170CloseRecoveryCenter()">
      <div class="vf155-modal-window" style="max-width:1120px">
        <div class="vf155-modal-head">
          <div><span class="small">HF60 Â· RECUPERACION OPERATIVA</span><h2>ðŸ§° Centro de recuperacion</h2></div>
          <button class="vf155-modal-x" onclick="vf170CloseRecoveryCenter()">Ã—</button>
        </div>
        <div class="grid">
          <div class="card"><small>Backups internos</small><div class="kpi">${Number(st.backups||rows.length)}</div></div>
          <div class="card"><small>Auditoria archivada</small><div class="kpi">${Number(st.auditArchive||0)}</div></div>
          <div class="card"><small>Tickets eliminados</small><div class="kpi">${Number(st.deletedTicketsArchive||0)}</div></div>
          <div class="card"><small>Registros de recuperacion</small><div class="kpi">${Number(st.recoveryLog||0)}</div></div>
        </div>
        <div class="card" style="border-color:var(--vf-e-accent,#38bdf8)">
          <h3>Proteccion recomendada</h3>
          <p class="small">Mantenga tambien una copia JSON fuera del servidor. Asi puede recuperarla incluso despues de un reinicio o despliegue.</p>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">
            <button class="btn" onclick="createManualBackup();vf170CloseRecoveryCenter()">ðŸ’¾ Crear + descargar backup</button>
            <button class="btn ghost" onclick="vf60DownloadCurrentBackup()">â¬‡ Descargar estado actual</button>
          </div>
        </div>
        <div class="card">
          <h3>Restaurar un backup guardado en esta PC</h3>
          <p class="small">Solo archivos JSON de LIZLOTTERY. Maximo 8 MB. La restauracion exige la contrasena Master y crea un respaldo previo.</p>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">
            <input id="vf60LocalBackupFile" class="inp" type="file" accept=".json,application/json">
            <button class="btn danger" onclick="vf60RestoreLocalBackup()">â†© Restaurar archivo local</button>
          </div>
        </div>
        <div class="vf155-table-scroll">
          <table class="table">
            <tr><th>Backup</th><th>Fecha</th><th>Tamano</th><th>Integridad</th><th>JSON</th><th>Acciones</th></tr>
            ${rows.map(x=>{
              const enc=encodeURIComponent(x.name);
              return `<tr>
                <td>${esc(x.name)}</td><td>${esc(fmtDt(x.createdAt))}</td>
                <td>${Math.round(Number(x.size||0)/1024)} KB</td>
                <td>${x.integrityStatus==='OK'?'âœ… OK':x.integrityStatus==='MISMATCH'?'âŒ MISMATCH':'âš ï¸ Legacy'}</td>
                <td>${x.validJson?'âœ…':'âŒ'}</td>
                <td>
                  <button class="btn smallbtn ghost" onclick="vf170PreviewBackup('${enc}')">ðŸ‘ Ver</button>
                  <button class="btn smallbtn ghost" onclick="vf60DownloadStoredBackup('${enc}')" ${x.validJson&&x.integrityStatus!=='MISMATCH'?'':'disabled'}>â¬‡ Descargar</button>
                  <button class="btn smallbtn danger" onclick="vf170RestoreBackup('${enc}')" ${x.validJson?'':'disabled'}>â†© Restaurar</button>
                </td>
              </tr>`;
            }).join('')||'<tr><td colspan="6">No hay backups internos disponibles.</td></tr>'}
          </table>
        </div>
        <div class="vf155-modal-actions"><button class="btn ghost" onclick="vf170CloseRecoveryCenter()">Cerrar</button></div>
      </div>
    </div>`;
    document.body.classList.add('vf155-modal-open');
  };

  // Registrar admin-designs como mutacion de configuracion para confirmar
  // el estado autoritativo despues de crear, editar o asignar un diseno.
  if(typeof vf163IsConfigMutation==='function'){
    const baseMutation=vf163IsConfigMutation;
    vf163IsConfigMutation=function(path,opt={}){
      const method=String(opt.method||'GET').toUpperCase();
      const p=String(path||'').split('?')[0];
      if(['POST','PATCH','PUT','DELETE'].includes(method)&&/^\/api\/admin-designs(?:\/|$)/.test(p))return true;
      return baseMutation(path,opt);
    };
  }

  // Aplicacion inmediata y luego confirmacion desde bootstrap.
  if(typeof vf183AssignDesignMaster==='function'){
    vf183AssignDesignMaster=async function(id){
      if(!confirm('Aplicar este diseno al Administrador Master?'))return;
      const r=await api('/api/admin-designs/'+encodeURIComponent(id)+'/assign',{
        method:'POST',body:JSON.stringify({target:'master'})
      });
      if(!r.ok)return alert(r.message||'No se pudo asignar');
      if(state.data&&r.data){
        state.data.adminDesign={...r.data};
        if(Array.isArray(state.data.adminDesigns)){
          const i=state.data.adminDesigns.findIndex(x=>String(x.id)===String(r.data.id));
          if(i>=0)state.data.adminDesigns[i]={...state.data.adminDesigns[i],...r.data};
        }
      }
      if(state.user&&r.data)state.user.adminDesignId=r.data.id;
      try{applyRoleInterfaceTheme();render();}catch(e){console.warn('[HF60 DESIGN APPLY]',e)}
      await refresh();
      try{applyRoleInterfaceTheme();render();}catch(e){}
      alert('Diseno aplicado y confirmado.');
    };
  }

  function ensureDesignPriorityStyle(){
    if(document.getElementById('vf60-design-priority-style'))return;
    const style=document.createElement('style');
    style.id='vf60-design-priority-style';
    style.textContent=`
      /* HF60: las plantillas elegidas mandan sobre H29 y ajustes Sadmin anteriores. */
      html body.vf-role-designed .vf184-shell,
      html body.vf-role-designed .vf184-workspace,
      html body.vf-role-designed .main,
      html body.vf-role-designed .vf184-page-enter{
        background:var(--vf-e-bg,var(--vf-admin-main))!important;
        color:var(--vf-e-text,var(--vf-admin-text))!important;
      }
      html body.vf-role-designed .side.vf184-sidebar,
      html.vf-sadmin-mobile-root body.vf-sadmin-mobile.vf-role-designed .side.vf184-sidebar,
      html.vf-sadmin-ajuste-manual-v6 body.vf-role-designed .vf184-sidebar{
        background:var(--vf-e-nav,var(--vf-admin-side))!important;
        background-image:none!important;
        color:var(--vf-e-text,var(--vf-admin-text))!important;
        border-color:var(--vf-e-line,var(--vf-admin-border))!important;
      }
      html body.vf-role-designed .vf184-nav,
      html.vf-sadmin-ajuste-manual-v6 body.vf-role-designed .vf184-nav{
        background:var(--vf-e-nav,var(--vf-admin-side))!important;
      }
      html body.vf-role-designed .vf184-side-brand,
      html body.vf-role-designed .vf184-side-actions{
        background:var(--vf-e-surface,var(--vf-admin-card))!important;
        color:var(--vf-e-text,var(--vf-admin-text))!important;
        border-color:var(--vf-e-line,var(--vf-admin-border))!important;
      }
      html body.vf-role-designed .vf184-brand-title,
      html body.vf-role-designed .vf185-brand-title,
      html body.vf-role-designed .vf184-user-mini b,
      html body.vf-role-designed .vf184-user-mini small{
        color:var(--vf-e-text,var(--vf-admin-text))!important;
      }
      html body.vf-role-designed .vf184-nav-section>span{
        color:var(--vf-e-muted,var(--vf-admin-soft))!important;
        text-shadow:none!important;
      }
      html body.vf-role-designed .vf184-nav button{
        color:var(--vf-e-text,var(--vf-admin-text))!important;
        background:transparent!important;
        border-color:transparent!important;
        text-shadow:none!important;
      }
      html body.vf-role-designed .vf184-nav button *,
      html body.vf-role-designed .vf184-nav button .vf159-nav-label,
      html body.vf-role-designed .vf184-nav button .vf159-nav-icon{
        color:inherit!important;text-shadow:none!important;
      }
      html body.vf-role-designed .vf184-nav button:hover,
      html body.vf-role-designed .vf184-nav button:focus-visible{
        background:var(--vf-e-accent-soft)!important;
        border-color:var(--vf-e-accent-line)!important;
        color:var(--vf-e-text)!important;
      }
      html body.vf-role-designed .vf184-nav button.on,
      html body.vf-role-designed .vf184-nav button.active,
      html body.vf-role-designed .vf184-nav button[aria-current="page"]{
        background:linear-gradient(135deg,var(--vf-e-accent2),var(--vf-e-accent))!important;
        border-color:var(--vf-e-accent2)!important;
        color:var(--vf-e-on-accent)!important;
        box-shadow:0 7px 17px var(--vf-e-accent-shadow)!important;
      }
      html body.vf-role-designed .vf184-topbar,
      html body.vf-role-designed .card,
      html body.vf-role-designed .panel,
      html body.vf-role-designed .box,
      html body.vf-role-designed .modal-content,
      html body.vf-role-designed .vf155-modal-window{
        background:var(--vf-e-surface,var(--vf-admin-card))!important;
        color:var(--vf-e-text,var(--vf-admin-text))!important;
        border-color:var(--vf-e-line,var(--vf-admin-border))!important;
      }
      html body.vf-role-designed input:not([type="color"]),
      html body.vf-role-designed select,
      html body.vf-role-designed textarea,
      html body.vf-role-designed .inp{
        background:var(--vf-e-input,var(--vf-admin-card))!important;
        color:var(--vf-e-text,var(--vf-admin-text))!important;
        border-color:var(--vf-e-line,var(--vf-admin-border))!important;
      }
    `;
    document.head.appendChild(style);
  }

  const baseApply=typeof applyRoleInterfaceTheme==='function'?applyRoleInterfaceTheme:null;
  if(baseApply){
    applyRoleInterfaceTheme=function(){
      const out=baseApply.apply(this,arguments);
      ensureDesignPriorityStyle();
      return out;
    };
  }
  ensureDesignPriorityStyle();
  try{if(typeof applyRoleInterfaceTheme==='function')applyRoleInterfaceTheme()}catch(e){}

})();

/* LIZLOTTERY_HF60_V4_RECOVERY_SPANISH_STRICT_DESIGN */
(function(){
  'use strict';
  if(window.__lizHf60V4Strict)return;
  window.__lizHf60V4Strict=true;

  function esc(v){
    return String(v==null?'':v)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  function hex(v,fallback){
    v=String(v||'').trim();
    return /^#[0-9a-f]{6}$/i.test(v)?v:fallback;
  }

  function mix(a,b,t){
    try{
      if(typeof vf186Mix==='function')return vf186Mix(a,b,t);
    }catch(error){}
    function rgb(h){
      h=String(h||'').replace('#','');
      return [
        parseInt(h.slice(0,2),16),
        parseInt(h.slice(2,4),16),
        parseInt(h.slice(4,6),16)
      ];
    }
    var x=rgb(a),y=rgb(b),q=Math.max(0,Math.min(1,Number(t)||0));
    return '#'+x.map(function(n,i){
      return Math.round(n+(y[i]-n)*q).toString(16).padStart(2,'0');
    }).join('');
  }

  function design(){
    try{
      if(typeof vf183ActiveAdminDesign==='function'){
        return vf183ActiveAdminDesign()||{};
      }
    }catch(error){}
    return (state&&state.data&&state.data.adminDesign)||{};
  }

  function palette(){
    var d=design();
    var main=hex(d.main,'#F4F7FA');
    var card=hex(d.card,'#FFFFFF');
    var side=hex(d.side,'#EFF6FB');
    var text=hex(d.text,'#172A3A');
    var soft=hex(d.soft,'#607286');
    var line=hex(d.border,'#D3DFE9');
    var accent=hex(d.accent,'#1D6FA5');
    var accent2=hex(d.accent2,'#174F7A');
    var onAccent=hex(d.buttonText,'#FFFFFF');
    return {
      main:main,card:card,side:side,text:text,soft:soft,line:line,
      accent:accent,accent2:accent2,onAccent:onAccent,
      surfaceSoft:mix(card,main,.52),
      input:mix(card,main,.30),
      accentSoft:mix(card,accent,.12),
      accentLine:mix(line,accent,.38)
    };
  }

  function important(el,name,value){
    if(!el||!el.style)return;
    try{
      if(el.style.getPropertyValue(name)!==String(value) ||
         el.style.getPropertyPriority(name)!=='important'){
        el.style.setProperty(name,String(value),'important');
      }
    }catch(error){}
  }

  function ensureStyle(){
    if(document.getElementById('vf60-v4-strict-theme'))return;
    var st=document.createElement('style');
    st.id='vf60-v4-strict-theme';
    st.textContent=`
      html body.vf-role-designed,
      html body.vf-role-designed #app,
      html body.vf-role-designed .vf184-shell,
      html body.vf-role-designed .vf184-workspace,
      html body.vf-role-designed main,
      html body.vf-role-designed .main,
      html body.vf-role-designed .vf184-page-enter,
      html body.vf-role-designed .vf217-page-stable{
        background:var(--vf60-bg)!important;
        color:var(--vf60-text)!important;
      }

      html body.vf-role-designed .side,
      html body.vf-role-designed .vf184-sidebar,
      body.vf-role-designed.vf-role-subadmin .side.vf184-sidebar,
      html.vf-sadmin-ajuste-manual-v6 body.vf-role-designed.vf-role-subadmin .side.vf184-sidebar,
      html.vf-sadmin-ajuste-manual-v6 body.vf-role-designed .vf184-sidebar,
      html.vf-sadmin-mobile-root body.vf-sadmin-mobile.vf-role-designed.vf-role-subadmin .side.vf184-sidebar,
      html.vf-sadmin-mobile-root body.vf-sadmin-mobile.vf-role-designed .vf184-sidebar{
        background:var(--vf60-nav)!important;
        background-image:none!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
      }

      html body.vf-role-designed .vf184-nav,
      body.vf-role-designed.vf-role-subadmin .vf184-nav,
      html.vf-sadmin-ajuste-manual-v6 body.vf-role-designed.vf-role-subadmin .vf184-nav,
      html.vf-sadmin-ajuste-manual-v6 body.vf-role-designed .vf184-nav,
      html.vf-sadmin-mobile-root body.vf-sadmin-mobile.vf-role-designed.vf-role-subadmin .vf184-nav,
      html.vf-sadmin-mobile-root body.vf-sadmin-mobile.vf-role-designed .vf184-nav{
        background:var(--vf60-nav)!important;
        color:var(--vf60-text)!important;
      }

      html body.vf-role-designed .vf184-side-brand,
      html body.vf-role-designed .vf184-side-actions,
      html body.vf-role-designed .vf184-user-mini,
      html body.vf-role-designed .vf184-topbar,
      html body.vf-role-designed .card,
      html body.vf-role-designed .panel,
      html body.vf-role-designed .box,
      html body.vf-role-designed details,
      html body.vf-role-designed .vf155-modal-window,
      html body.vf-role-designed .vf156-modal-window,
      html body.vf-role-designed .modal-content{
        background:var(--vf60-surface)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
      }

      html body.vf-role-designed .vf184-brand-title,
      html body.vf-role-designed .vf185-brand-title,
      html body.vf-role-designed .vf184-user-mini b,
      html body.vf-role-designed .vf184-user-mini small{
        color:var(--vf60-text)!important;
        text-shadow:none!important;
      }

      html body.vf-role-designed .vf184-nav-section>span,
      body.vf-role-designed.vf-role-subadmin .vf184-nav-section>span,
      html.vf-sadmin-ajuste-manual-v6 body.vf-role-designed.vf-role-subadmin .vf184-nav-section>span,
      html.vf-sadmin-mobile-root body.vf-sadmin-mobile.vf-role-designed.vf-role-subadmin .vf184-nav-section>span,
      html body.vf-role-designed small,
      html body.vf-role-designed .small,
      html body.vf-role-designed .muted,
      html body.vf-role-designed .hint{
        color:var(--vf60-muted)!important;
        text-shadow:none!important;
        opacity:1!important;
      }

      html body.vf-role-designed .vf184-nav button,
      body.vf-role-designed.vf-role-subadmin .vf184-nav button,
      html.vf-sadmin-ajuste-manual-v6 body.vf-role-designed.vf-role-subadmin .vf184-nav button,
      html.vf-sadmin-mobile-root body.vf-sadmin-mobile.vf-role-designed.vf-role-subadmin .vf184-nav button{
        background:transparent!important;
        color:var(--vf60-text)!important;
        border-color:transparent!important;
        opacity:1!important;
        text-shadow:none!important;
      }

      html body.vf-role-designed .vf184-nav button *,
      html body.vf-role-designed .vf184-nav button .vf159-nav-label,
      html body.vf-role-designed .vf184-nav button .vf159-nav-icon{
        color:inherit!important;
        opacity:1!important;
        visibility:visible!important;
        text-shadow:none!important;
      }

      html body.vf-role-designed .vf184-nav button:hover,
      html body.vf-role-designed .vf184-nav button:focus-visible{
        background:var(--vf60-accent-soft)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-accent-line)!important;
      }

      html body.vf-role-designed .vf184-nav button.on,
      html body.vf-role-designed .vf184-nav button.active,
      html body.vf-role-designed .vf184-nav button[aria-current="page"]{
        background:linear-gradient(135deg,var(--vf60-accent2),var(--vf60-accent))!important;
        color:var(--vf60-on-accent)!important;
        border-color:var(--vf60-accent2)!important;
      }

      html body.vf-role-designed h1,
      html body.vf-role-designed h2,
      html body.vf-role-designed h3,
      html body.vf-role-designed h4,
      html body.vf-role-designed h5,
      html body.vf-role-designed h6,
      html body.vf-role-designed p,
      html body.vf-role-designed label,
      html body.vf-role-designed legend,
      html body.vf-role-designed summary,
      html body.vf-role-designed td,
      html body.vf-role-designed th,
      html body.vf-role-designed .kpi{
        color:var(--vf60-text)!important;
      }

      html body.vf-role-designed table,
      html body.vf-role-designed .table{
        background:var(--vf60-surface)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
      }

      html body.vf-role-designed th{
        background:var(--vf60-nav)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
      }

      html body.vf-role-designed td,
      html body.vf-role-designed tr{
        border-color:var(--vf60-line)!important;
      }

      html body.vf-role-designed tbody tr:nth-child(even){
        background:var(--vf60-surface-soft)!important;
      }

      html body.vf-role-designed input:not([type="color"]),
      html body.vf-role-designed select,
      html body.vf-role-designed textarea,
      html body.vf-role-designed .inp{
        background:var(--vf60-input)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
        caret-color:var(--vf60-accent)!important;
      }

      html body.vf-role-designed input::placeholder,
      html body.vf-role-designed textarea::placeholder{
        color:var(--vf60-muted)!important;
        opacity:.88!important;
      }

      html body.vf-role-designed option{
        background:var(--vf60-surface)!important;
        color:var(--vf60-text)!important;
      }

      html body.vf-role-designed .btn:not(.danger):not(.ghost),
      html body.vf-role-designed button.btn:not(.danger):not(.ghost),
      html body.vf-role-designed .vf184-pos-btn{
        background:linear-gradient(135deg,var(--vf60-accent2),var(--vf60-accent))!important;
        color:var(--vf60-on-accent)!important;
        border-color:var(--vf60-accent2)!important;
      }

      html body.vf-role-designed .btn.ghost,
      html body.vf-role-designed button.ghost{
        background:var(--vf60-surface-soft)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
      }

      html body.vf-role-designed .btn.danger,
      html body.vf-role-designed button.danger{
        background:#B42332!important;
        color:#FFFFFF!important;
        border-color:#8E1D29!important;
      }

      html body.vf-role-designed pre,
      html body.vf-role-designed code{
        background:var(--vf60-surface-soft)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
      }

      html body.vf-role-designed [style*="background:#1e293b"],
      html body.vf-role-designed [style*="background:#0f172a"],
      html body.vf-role-designed [style*="background:#081525"],
      html body.vf-role-designed [style*="background:#07111f"],
      html body.vf-role-designed [style*="background:#071426"],
      html body.vf-role-designed [style*="background:#241706"],
      html body.vf-role-designed [style*="background:#171005"]{
        background:var(--vf60-surface-soft)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
      }

      html body.vf-role-designed .vf183-design-card{
        background:var(--vf60-surface)!important;
        color:var(--vf60-text)!important;
        border-color:var(--vf60-line)!important;
      }
    `;
    document.head.appendChild(st);
  }

  function applyTheme(){return;/* HF62_F1_THEME_DISABLED */
    if(!document.body)return;
    var p=palette();
    var root=document.documentElement;

    root.style.setProperty('--vf60-bg',p.main);
    root.style.setProperty('--vf60-nav',p.side);
    root.style.setProperty('--vf60-surface',p.card);
    root.style.setProperty('--vf60-surface-soft',p.surfaceSoft);
    root.style.setProperty('--vf60-input',p.input);
    root.style.setProperty('--vf60-text',p.text);
    root.style.setProperty('--vf60-muted',p.soft);
    root.style.setProperty('--vf60-line',p.line);
    root.style.setProperty('--vf60-accent',p.accent);
    root.style.setProperty('--vf60-accent2',p.accent2);
    root.style.setProperty('--vf60-on-accent',p.onAccent);
    root.style.setProperty('--vf60-accent-soft',p.accentSoft);
    root.style.setProperty('--vf60-accent-line',p.accentLine);

    ensureStyle();

    var sidebar=document.querySelector('.vf184-sidebar,.side');
    var nav=document.querySelector('.vf184-nav');
    var brand=document.querySelector('.vf184-side-brand');
    var actions=document.querySelector('.vf184-side-actions');
    var topbar=document.querySelector('.vf184-topbar');
    var main=document.querySelector('.main');

    important(sidebar,'background',p.side);
    important(sidebar,'background-image','none');
    important(sidebar,'color',p.text);
    important(sidebar,'border-color',p.line);
    important(nav,'background',p.side);
    important(nav,'color',p.text);
    important(brand,'background',p.card);
    important(brand,'color',p.text);
    important(actions,'background',p.card);
    important(actions,'color',p.text);
    important(topbar,'background',p.card);
    important(topbar,'color',p.text);
    important(main,'background',p.main);
    important(main,'color',p.text);
  }

  var oldApply=(typeof applyRoleInterfaceTheme==='function')
    ?applyRoleInterfaceTheme
    :null;

  if(oldApply){
    applyRoleInterfaceTheme=function(){
      var out=oldApply.apply(this,arguments);
      applyTheme();
      return out;
    };
  }

  if(typeof vf157AfterContentRender==='function'){
    var oldAfter=vf157AfterContentRender;
    vf157AfterContentRender=function(pos){
      var out=oldAfter.apply(this,arguments);
      setTimeout(applyTheme,0);
      setTimeout(applyTheme,120);
      return out;
    };
  }

  setInterval(function(){
    if(document.visibilityState!=='hidden')applyTheme();
  },500);

  window.addEventListener('focus',applyTheme);
  document.addEventListener('visibilitychange',function(){
    if(!document.hidden)applyTheme();
  });

  new MutationObserver(function(){
    clearTimeout(window.__vf60V4ThemeMutationTimer);
    window.__vf60V4ThemeMutationTimer=setTimeout(applyTheme,30);
  }).observe(document.documentElement,{childList:true,subtree:true});

  function tokenValue(){
    try{
      if(typeof token!=='undefined'&&token)return String(token);
      var key=(typeof ADMIN_TOKEN_KEY!=='undefined')
        ?ADMIN_TOKEN_KEY
        :'vf_token';
      return String(
        localStorage.getItem(key)||
        sessionStorage.getItem(key)||
        localStorage.getItem('vf_token')||
        sessionStorage.getItem('vf_token')||
        ''
      );
    }catch(error){
      return '';
    }
  }

  function saveBlob(blob,name){
    var url=URL.createObjectURL(blob);
    var a=document.createElement('a');
    a.href=url;
    a.download=name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){URL.revokeObjectURL(url)},3000);
  }

  function stamp(){
    var d=new Date();
    return d.getFullYear()+
      String(d.getMonth()+1).padStart(2,'0')+
      String(d.getDate()).padStart(2,'0')+'_'+
      String(d.getHours()).padStart(2,'0')+
      String(d.getMinutes()).padStart(2,'0')+
      String(d.getSeconds()).padStart(2,'0');
  }

  async function downloadCurrent(silent){
    var tk=tokenValue();
    if(!tk)throw new Error('Sesion no disponible');
    var response=await fetch('/api/backups/export?_='+Date.now(),{
      method:'GET',
      cache:'no-store',
      headers:{
        'Authorization':'Bearer '+tk,
        'Cache-Control':'no-cache'
      }
    });
    if(!response.ok){
      var msg='HTTP '+response.status;
      try{
        var j=await response.json();
        msg=j.message||msg;
      }catch(error){}
      throw new Error(msg);
    }
    saveBlob(
      await response.blob(),
      'LIZLOTTERY_BACKUP_'+stamp()+'.json'
    );
    if(!silent){
      alert('Backup completo descargado en esta computadora.');
    }
  }

  window.vf60DownloadCurrentBackup=async function(){
    try{
      await downloadCurrent(false);
    }catch(error){
      alert(
        'No se pudo descargar la base actual: '+
        String(error&&error.message||error)
      );
    }
  };

  window.vf60DownloadStoredBackup=async function(encoded){
    var name=decodeURIComponent(encoded);
    try{
      var tk=tokenValue();
      if(!tk)throw new Error('Sesion no disponible');
      var response=await fetch(
        '/api/backups/'+encodeURIComponent(name)+'/download?_='+Date.now(),
        {
          method:'GET',
          cache:'no-store',
          headers:{
            'Authorization':'Bearer '+tk,
            'Cache-Control':'no-cache'
          }
        }
      );
      if(!response.ok){
        var msg='HTTP '+response.status;
        try{
          var j=await response.json();
          msg=j.message||msg;
        }catch(error){}
        throw new Error(msg);
      }
      saveBlob(await response.blob(),name);
    }catch(error){
      alert(
        'No se pudo descargar el backup: '+
        String(error&&error.message||error)
      );
    }
  };

  window.createManualBackup=async function(){
    if(typeof isSuperAdmin==='function'&&!isSuperAdmin()){
      return alert(
        'Solo el Administrador Master puede crear backups completos.'
      );
    }
    try{
      var r=await api('/api/backups/create',{
        method:'POST',
        body:'{}'
      });
      if(!r.ok){
        return alert(r.message||'No se pudo crear el backup.');
      }
      var localOk=false;
      var localError='';
      try{
        await downloadCurrent(true);
        localOk=true;
      }catch(error){
        localError=String(error&&error.message||error);
      }
      alert(
        'Backup creado y verificado.\n\n'+
        'Nombre: '+String(r.data&&r.data.name||'Creado')+'\n'+
        'SHA-256: '+String(r.data&&r.data.sha256||'No disponible')+
        (localOk
          ?'\n\nTambien se descargo una copia en esta computadora.'
          :'\n\nEl backup del servidor fue creado, pero la descarga local fallo: '+localError)
      );
    }catch(error){
      alert(
        'No se pudo crear el backup: '+
        String(error&&error.message||error)
      );
    }
  };

  window.vf60RestoreLocalBackup=async function(){
    var input=document.getElementById('vf60LocalBackupFile');
    var file=input&&input.files&&input.files[0];

    if(!file){
      return alert('Seleccione primero un archivo JSON de backup.');
    }
    if(file.size>8*1024*1024){
      return alert('El archivo supera el limite permitido de 8 MB.');
    }

    var payload;
    try{
      payload=JSON.parse(await file.text());
    }catch(error){
      return alert('El archivo seleccionado no contiene JSON valido.');
    }

    if(
      !payload||
      !Array.isArray(payload.users)||
      !Array.isArray(payload.branches)||
      !Array.isArray(payload.tickets)
    ){
      return alert(
        'El archivo no tiene la estructura valida de un backup LIZLOTTERY.'
      );
    }

    var password=prompt(
      'RESTAURACION DESDE ESTA COMPUTADORA\n\n'+
      'Escriba la contrasena actual del Administrador Master:'
    );
    if(password===null)return;

    if(!confirm(
      'ATENCION\n\n'+
      'Se restaurara el archivo:\n'+file.name+
      '\n\nAntes de restaurar se creara un backup de seguridad y se cerraran todas las sesiones.\n\n'+
      'Desea continuar?'
    ))return;

    var r=await api('/api/backups/import-restore',{
      method:'POST',
      body:JSON.stringify({
        password:password,
        name:file.name,
        payload:payload
      })
    });

    if(!r.ok){
      return alert(r.message||'No se pudo restaurar el backup local.');
    }

    alert(
      'Backup restaurado correctamente.\n\n'+
      'Backup previo: '+
      String(r.data&&r.data.preRestoreBackup||'No disponible')+
      '\n\nDebe iniciar sesion nuevamente.'
    );

    try{
      if(typeof ADMIN_TOKEN_KEY!=='undefined'){
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        localStorage.removeItem(ADMIN_TOKEN_KEY);
      }
      sessionStorage.removeItem('vf_token');
      localStorage.removeItem('vf_token');
    }catch(error){}

    location.reload();
  };

  window.vf170PreviewBackup=async function(encoded){
    var name=decodeURIComponent(encoded);
    var r=await api(
      '/api/backups/'+encodeURIComponent(name)+'/preview'
    );

    if(!r.ok){
      return alert(
        r.message||
        'No se pudo abrir la vista previa del backup.'
      );
    }

    var x=r.data||{};
    var s=x.summary||{};

    alert(
      'BACKUP LIZLOTTERY\n\n'+
      'Nombre: '+name+'\n'+
      'Integridad: '+String(x.integrityStatus||'Sin informacion')+'\n'+
      'SHA-256: '+String(x.sha256||'No disponible')+'\n\n'+
      'Tickets: '+Number(s.tickets||0)+'\n'+
      'Usuarios: '+Number(s.users||0)+'\n'+
      'Bancas: '+Number(s.branches||0)+'\n'+
      'Pagos: '+Number(s.payments||0)+'\n'+
      'Resultados: '+Number(s.results||0)+'\n'+
      'Dispositivos: '+Number(s.devices||0)
    );
  };

  window.vf170RestoreBackup=async function(encoded){
    var name=decodeURIComponent(encoded);

    var password=prompt(
      'RESTAURACION SEGURA\n\n'+
      'Escriba la contrasena actual del Administrador Master:'
    );
    if(password===null)return;

    if(!confirm(
      'ATENCION\n\n'+
      'Se restaurara el backup:\n'+name+
      '\n\nAntes de restaurar se creara un backup de seguridad y se cerraran todas las sesiones.\n\n'+
      'Desea continuar?'
    ))return;

    var r=await api(
      '/api/backups/'+encodeURIComponent(name)+'/restore',
      {
        method:'POST',
        body:JSON.stringify({password:password})
      }
    );

    if(!r.ok){
      return alert(r.message||'No se pudo restaurar el backup.');
    }

    alert(
      'Backup restaurado correctamente.\n\n'+
      'Backup previo: '+
      String(r.data&&r.data.preRestoreBackup||'No disponible')+
      '\n\nEl sistema cerrara la sesion para cargar la base restaurada.'
    );

    try{
      if(typeof ADMIN_TOKEN_KEY!=='undefined'){
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        localStorage.removeItem(ADMIN_TOKEN_KEY);
      }
      sessionStorage.removeItem('vf_token');
      localStorage.removeItem('vf_token');
    }catch(error){}

    location.reload();
  };

  window.vf170OpenRecoveryCenter=async function(){
    if(typeof isSuperAdmin==='function'&&!isSuperAdmin()){
      return alert(
        'Solo el Administrador Master puede usar Recuperacion.'
      );
    }

    var list=await api('/api/backups?_='+Date.now());
    if(!list.ok){
      return alert(
        list.message||
        'No se pudieron cargar los backups.'
      );
    }

    var status=await api('/api/recovery/status?_='+Date.now());
    if(!status.ok){
      return alert(
        status.message||
        'No se pudo consultar el estado de recuperacion.'
      );
    }

    var rows=Array.isArray(list.data)?list.data:[];
    var st=status.data||{};
    var host=document.getElementById('vf170RecoveryModalHost');

    if(!host){
      host=document.createElement('div');
      host.id='vf170RecoveryModalHost';
      document.body.appendChild(host);
    }

    host.innerHTML=`<div class="vf155-modal-overlay" onclick="if(event.target===this)vf170CloseRecoveryCenter()">
      <div class="vf155-modal-window" style="max-width:1120px">
        <div class="vf155-modal-head">
          <div>
            <span class="small">HF60 &middot; RECUPERACI&Oacute;N SEGURA</span>
            <h2>Centro de recuperaci&oacute;n</h2>
          </div>
          <button class="vf155-modal-x" onclick="vf170CloseRecoveryCenter()">&times;</button>
        </div>

        <div class="grid">
          <div class="card">
            <small>Backups disponibles</small>
            <div class="kpi">${Number(st.backups||rows.length)}</div>
          </div>
          <div class="card">
            <small>Auditor&iacute;a archivada</small>
            <div class="kpi">${Number(st.auditArchive||0)}</div>
          </div>
          <div class="card">
            <small>Tickets eliminados archivados</small>
            <div class="kpi">${Number(st.deletedTicketsArchive||0)}</div>
          </div>
          <div class="card">
            <small>Operaciones de recuperaci&oacute;n</small>
            <div class="kpi">${Number(st.recoveryLog||0)}</div>
          </div>
        </div>

        <div class="card">
          <h3>Protecci&oacute;n de la base de datos</h3>
          <p class="small">
            Cree un respaldo y conserve tambi&eacute;n una copia JSON en esta computadora.
            As&iacute; podr&aacute; recuperar el sistema aunque el servidor sea reiniciado o desplegado nuevamente.
          </p>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">
            <button class="btn" onclick="createManualBackup();vf170CloseRecoveryCenter()">
              Crear y descargar backup
            </button>
            <button class="btn ghost" onclick="vf60DownloadCurrentBackup()">
              Descargar estado actual
            </button>
          </div>
        </div>

        <div class="card">
          <h3>Restaurar desde esta computadora</h3>
          <p class="small">
            Seleccione un archivo JSON de LIZLOTTERY.
            La restauraci&oacute;n exige la contrase&ntilde;a del Master,
            crea un backup previo y cerrar&aacute; todas las sesiones activas.
          </p>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">
            <input
              id="vf60LocalBackupFile"
              class="inp"
              type="file"
              accept=".json,application/json"
            >
            <button class="btn danger" onclick="vf60RestoreLocalBackup()">
              Restaurar archivo local
            </button>
          </div>
        </div>

        <div class="card">
          <h3>Backups guardados en el servidor</h3>
          <div class="vf155-table-scroll">
            <table class="table">
              <tr>
                <th>Nombre del backup</th>
                <th>Fecha</th>
                <th>Tama&ntilde;o</th>
                <th>Integridad</th>
                <th>JSON v&aacute;lido</th>
                <th>Acciones</th>
              </tr>
              ${rows.map(function(x){
                var enc=encodeURIComponent(x.name);
                var integrity=x.integrityStatus==='OK'
                  ?'Correcta'
                  :(x.integrityStatus==='MISMATCH'
                    ?'Error de integridad'
                    :'Backup antiguo sin hash');

                return `<tr>
                  <td><b>${esc(x.name)}</b></td>
                  <td>${esc(fmtDt(x.createdAt))}</td>
                  <td>${Math.round(Number(x.size||0)/1024)} KB</td>
                  <td>${integrity}</td>
                  <td>${x.validJson?'S&iacute;':'No'}</td>
                  <td>
                    <button
                      class="btn smallbtn ghost"
                      onclick="vf170PreviewBackup('${enc}')"
                    >Ver</button>
                    <button
                      class="btn smallbtn ghost"
                      onclick="vf60DownloadStoredBackup('${enc}')"
                      ${x.validJson&&x.integrityStatus!=='MISMATCH'?'':'disabled'}
                    >Descargar</button>
                    <button
                      class="btn smallbtn danger"
                      onclick="vf170RestoreBackup('${enc}')"
                      ${x.validJson?'':'disabled'}
                    >Restaurar</button>
                  </td>
                </tr>`;
              }).join('')||'<tr><td colspan="6">No hay backups guardados en el servidor.</td></tr>'}
            </table>
          </div>
        </div>

        <div class="card">
          <h3>Estado actual de la base</h3>
          <div class="grid">
            <div><small>Tickets</small><b>${Number(st.database&&st.database.tickets||0)}</b></div>
            <div><small>Usuarios</small><b>${Number(st.database&&st.database.users||0)}</b></div>
            <div><small>Pagos</small><b>${Number(st.database&&st.database.payments||0)}</b></div>
            <div><small>Resultados</small><b>${Number(st.database&&st.database.results||0)}</b></div>
          </div>
        </div>

        <div class="vf155-modal-actions">
          <button class="btn ghost" onclick="vf170CloseRecoveryCenter()">
            Cerrar
          </button>
        </div>
      </div>
    </div>`;

    document.body.classList.add('vf155-modal-open');
    applyTheme();
  };

  applyTheme();
  setTimeout(applyTheme,100);
  setTimeout(applyTheme,800);
})();


/* LIZLOTTERY_HF62_F3_FINAL_CASCADE_JS */
(function(){
  'use strict';

  if(window.__lizHf62F3FinalCascade)return;
  window.__lizHf62F3FinalCascade=true;

  var THEMES={
    ejecutivo:{
      name:'LIZ Ejecutivo Azul',
      desc:'Azul profesional claro y corporativo.',
      scope:'both',
      accent:'#1D6FA5',
      accent2:'#174F7A',
      side:'#12395B',
      main:'#F4F7FA',
      card:'#FFFFFF',
      soft:'#607286',
      text:'#172A3A',
      border:'#D2DEE8',
      buttonText:'#FFFFFF',
      borderRadius:15,
      buttonRadius:10,
      uiScale:100,
      navWidth:245
    },
    esmeralda:{
      name:'LIZ Esmeralda',
      desc:'Verde elegante con fondo claro.',
      scope:'both',
      accent:'#1F7A5A',
      accent2:'#155A42',
      side:'#153A32',
      main:'#F4F8F6',
      card:'#FFFFFF',
      soft:'#62766E',
      text:'#19372C',
      border:'#D2E2DA',
      buttonText:'#FFFFFF',
      borderRadius:15,
      buttonRadius:10,
      uiScale:100,
      navWidth:245
    },
    violeta:{
      name:'LIZ Violeta',
      desc:'Lavanda profesional con contraste suave.',
      scope:'both',
      accent:'#6C5BB8',
      accent2:'#514397',
      side:'#352E5C',
      main:'#F7F6FA',
      card:'#FFFFFF',
      soft:'#716A80',
      text:'#312B42',
      border:'#E0DCE8',
      buttonText:'#FFFFFF',
      borderRadius:16,
      buttonRadius:11,
      uiScale:100,
      navWidth:245
    },
    grafito:{
      name:'LIZ Grafito',
      desc:'Modo oscuro profesional de alto contraste.',
      scope:'both',
      accent:'#38BDF8',
      accent2:'#0284C7',
      side:'#111827',
      main:'#18212F',
      card:'#202B3A',
      soft:'#B9C3CF',
      text:'#F5F7FA',
      border:'#3A4758',
      buttonText:'#FFFFFF',
      borderRadius:15,
      buttonRadius:10,
      uiScale:100,
      navWidth:245
    },
    arena:{
      name:'LIZ Arena',
      desc:'Crema y cafe sobrio para uso prolongado.',
      scope:'both',
      accent:'#9A5B2A',
      accent2:'#75431D',
      side:'#493A2F',
      main:'#FAF8F4',
      card:'#FFFFFF',
      soft:'#756A61',
      text:'#3C332C',
      border:'#E5DDD2',
      buttonText:'#FFFFFF',
      borderRadius:15,
      buttonRadius:10,
      uiScale:100,
      navWidth:245
    },
    turquesa:{
      name:'LIZ Turquesa',
      desc:'Turquesa limpio y moderno.',
      scope:'both',
      accent:'#157A78',
      accent2:'#0F5D5B',
      side:'#173F40',
      main:'#F3F8F8',
      card:'#FFFFFF',
      soft:'#667979',
      text:'#183536',
      border:'#D3E5E4',
      buttonText:'#FFFFFF',
      borderRadius:15,
      buttonRadius:10,
      uiScale:100,
      navWidth:245
    }
  };

  window.HF62_THEMES=THEMES;

  var LEGACY_STYLE_IDS=[
    'vf60-design-priority-style',
    'vf60-v4-strict-theme',
    'vf-subadmin-theme-v2',
    'vf-admin-design-v183',
    'vf186-unified-theme',
    'vf186-theme-coherence-patch',
    'vf212-elegant-system',
    'vf213-seasonal-admin-style',
    'hf62-f3-priority'
  ];

  function hex(value,fallback){
    var s=String(value||'').trim();
    return /^#[0-9a-f]{6}$/i.test(s)?s:String(fallback||'#000000');
  }

  function rgb(value){
    var h=hex(value,'#000000').slice(1);
    return [
      parseInt(h.slice(0,2),16),
      parseInt(h.slice(2,4),16),
      parseInt(h.slice(4,6),16)
    ];
  }

  function mix(a,b,p){
    var x=rgb(a),y=rgb(b),t=Math.max(0,Math.min(1,Number(p)));
    return '#'+x.map(function(v,i){
      return Math.round(v*(1-t)+y[i]*t).toString(16).padStart(2,'0');
    }).join('');
  }

  function lum(value){
    var c=rgb(value).map(function(v){
      v/=255;
      return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);
    });
    return .2126*c[0]+.7152*c[1]+.0722*c[2];
  }

  function bestText(bg){
    return lum(bg)>.44?'#172A3A':'#FFFFFF';
  }

  function entries(){
    return Object.entries(THEMES);
  }

  function serverDesigns(){
    try{
      return Array.isArray(state.data&&state.data.adminDesigns)?state.data.adminDesigns:[];
    }catch(error){
      return [];
    }
  }

  function keyByName(name){
    var n=String(name||'');
    var found=entries().find(function(entry){
      return entry[1].name===n;
    });
    return found?found[0]:'';
  }

  function findServerDesign(key){
    var t=THEMES[key];
    if(!t)return null;

    return serverDesigns().find(function(x){
      return String(x&&x.name||'')===t.name;
    })||null;
  }

  function activeKey(){
    try{
      var d=state.data&&state.data.adminDesign;
      return keyByName(d&&d.name)||'ejecutivo';
    }catch(error){
      return 'ejecutivo';
    }
  }

  function activeTheme(){
    return THEMES[activeKey()]||THEMES.ejecutivo;
  }

  function setVar(name,value){
    document.documentElement.style.setProperty(name,String(value||''));
    if(document.body)document.body.style.setProperty(name,String(value||''));
  }

  function removeLegacyStyles(){
    [
      'vf60-design-priority-style',
      'vf60-v4-strict-theme',
      'vf-subadmin-theme-v2',
      'vf-admin-design-v183',
      'vf186-unified-theme',
      'vf186-theme-coherence-patch',
      'vf212-elegant-system',
      'vf213-seasonal-admin-style'
    ].forEach(function(id){
      var el=document.getElementById(id);
      if(el&&el.parentNode)el.parentNode.removeChild(el);
    });
  }

  function sanitizeSadminStyle(){
    var st=document.getElementById('vf-sadmin-v6-style');
    if(!st||st.dataset.hf62F3==='1')return;

    var txt=String(st.textContent||'');

    txt=txt.replace(/background-color\s*:[^;{}]+!?important\s*;?/gi,'');
    txt=txt.replace(/background-image\s*:[^;{}]+!?important\s*;?/gi,'');
    txt=txt.replace(/background\s*:[^;{}]+!?important\s*;?/gi,'');
    txt=txt.replace(/color\s*:[^;{}]+!?important\s*;?/gi,'');

    st.textContent=txt;
    st.dataset.hf62F3='1';
  }

  function applyTheme(){
    if(!document.body)return;

    var t=activeTheme();
    var light=lum(t.main)>.42;
    var sideText=bestText(t.side);
    var onAccent=bestText(t.accent);
    var surface2=mix(t.card,t.main,light?.34:.18);
    var surface3=mix(t.card,t.side,light?.10:.15);
    var input=mix(t.card,t.main,light?.14:.10);
    var tableHead=mix(t.card,t.side,light?.12:.18);
    var sideHover=mix(t.side,t.accent,light?.28:.24);
    var sideBorder=mix(t.side,sideText,.18);

    document.body.setAttribute('data-hf62-theme',activeKey());
    document.body.classList.add('vf-role-designed');
    document.body.classList.toggle('vf-theme-light',light);
    document.body.classList.toggle('vf-theme-dark',!light);
    document.body.classList.remove('vf-season-christmas','vf-season-newyear');

    setVar('--liz-bg',t.main);
    setVar('--liz-surface',t.card);
    setVar('--liz-surface-2',surface2);
    setVar('--liz-surface-3',surface3);
    setVar('--liz-input',input);
    setVar('--liz-side',t.side);
    setVar('--liz-side-hover',sideHover);
    setVar('--liz-side-text',sideText);
    setVar('--liz-side-border',sideBorder);
    setVar('--liz-text',t.text);
    setVar('--liz-muted',t.soft);
    setVar('--liz-border',t.border);
    setVar('--liz-accent',t.accent);
    setVar('--liz-accent-2',t.accent2);
    setVar('--liz-on-accent',onAccent);
    setVar('--liz-table-head',tableHead);
    setVar('--liz-shadow',light?'rgba(23,42,58,.10)':'rgba(0,0,0,.30)');
    setVar('--liz-overlay',light?'rgba(15,39,64,.74)':'rgba(0,0,0,.82)');
    setVar('--liz-radius',t.borderRadius+'px');
    setVar('--liz-button-radius',t.buttonRadius+'px');
    setVar('--liz-success','#1F8A5B');
    setVar('--liz-color-scheme',light?'light':'dark');

    /* Compatibility vars so any surviving functional CSS reads current palette. */
    setVar('--vf-admin-main',t.main);
    setVar('--vf-admin-card',t.card);
    setVar('--vf-admin-side',t.side);
    setVar('--vf-admin-text',t.text);
    setVar('--vf-admin-soft',t.soft);
    setVar('--vf-admin-border',t.border);
    setVar('--vf-admin-accent',t.accent);
    setVar('--vf-admin-accent2',t.accent2);
    setVar('--vf-admin-button-text',onAccent);
    setVar('--vf-ui-surface-0',t.main);
    setVar('--vf-ui-surface-1',t.card);
    setVar('--vf-ui-surface-2',surface2);
    setVar('--vf-ui-surface-3',surface3);
    setVar('--vf-ui-input',input);
    setVar('--vf-ui-muted',t.soft);
    setVar('--vf-ui-table-head',tableHead);
    setVar('--vf-ui-line',t.border);
    setVar('--vf-e-bg',t.main);
    setVar('--vf-e-nav',t.side);
    setVar('--vf-e-surface',t.card);
    setVar('--vf-e-surface-alt',surface2);
    setVar('--vf-e-surface-soft',surface3);
    setVar('--vf-e-input',input);
    setVar('--vf-e-text',t.text);
    setVar('--vf-e-muted',t.soft);
    setVar('--vf-e-line',t.border);
    setVar('--vf-e-accent',t.accent);
    setVar('--vf-e-accent2',t.accent2);
    setVar('--vf-e-on-accent',onAccent);
    setVar('--vf60-bg',t.main);
    setVar('--vf60-nav',t.side);
    setVar('--vf60-surface',t.card);
    setVar('--vf60-surface-soft',surface3);
    setVar('--vf60-input',input);
    setVar('--vf60-text',sideText);
    setVar('--vf60-muted',t.soft);
    setVar('--vf60-line',t.border);
    setVar('--vf60-accent',t.accent);
    setVar('--vf60-accent2',t.accent2);
    setVar('--vf60-on-accent',onAccent);

    removeLegacyStyles();
    sanitizeSadminStyle();
    ensurePriorityStyleLast();
  }

  window.hf62ApplyTheme=applyTheme;

  /* Old engines become no-op. Functional modules remain untouched. */
  try{ensureRoleThemeStyle=function(){};}catch(error){}
  try{vf186EnsureUnifiedTheme=function(){};}catch(error){}
  try{vf212EnsureElegantSystemStyle=function(){};}catch(error){}
  try{vf213EnsureSeasonalAdminStyle=function(){};}catch(error){}

  try{
    applyRoleInterfaceTheme=function(){
      applyTheme();
    };
  }catch(error){}

  function priorityCss(){
    return [
      'html body[data-hf62-theme] .main .vf156-quick-access{background:var(--liz-surface)!important;color:var(--liz-text)!important;border-color:var(--liz-border)!important}',
      'html body[data-hf62-theme] .main .vf156-filter-drawer{background:var(--liz-surface)!important;color:var(--liz-text)!important;border-color:var(--liz-border)!important}',
      'html body[data-hf62-theme] .main .vf156-filter-drawer>summary{background:var(--liz-surface-2)!important;color:var(--liz-text)!important}',
      'html body[data-hf62-theme] .main .vf156-kpis>div{background:var(--liz-surface)!important;background-image:none!important;color:var(--liz-text)!important;border-color:var(--liz-border)!important}',
      'html body[data-hf62-theme] .main .vf156-kpis>div:hover{background:var(--liz-surface)!important;background-image:none!important;color:var(--liz-text)!important;border-color:var(--liz-accent)!important}',
      'html body[data-hf62-theme] .main .vf156-kpis .net{background:var(--liz-surface)!important;background-image:none!important;color:var(--liz-text)!important;border-color:var(--liz-success)!important}',
      'html body[data-hf62-theme] .main .vf156-chart-card{background:var(--liz-surface)!important;color:var(--liz-text)!important;border-color:var(--liz-border)!important}',
      'html body[data-hf62-theme] .main .vendor-simple-card{background:var(--liz-surface)!important;color:var(--liz-text)!important;border-color:var(--liz-border)!important}',
      'html body[data-hf62-theme] .main .vendor-simple-card:hover{background:var(--liz-surface)!important;color:var(--liz-text)!important;border-color:var(--liz-accent)!important}',
      'html body[data-hf62-theme] .main .card{color:var(--liz-text)!important}',
      'html body[data-hf62-theme] .main .card:hover{color:var(--liz-text)!important}',
      'html body[data-hf62-theme] .vf184-nav button{color:var(--liz-side-text)!important}',
      'html body[data-hf62-theme] .vf184-nav button:hover{background:var(--liz-side-hover)!important;color:var(--liz-side-text)!important}',
      'html body[data-hf62-theme] table td{color:var(--liz-text)!important}',
      'html body[data-hf62-theme] table tr:hover td{background:var(--liz-surface-3)!important;color:var(--liz-text)!important}'
    ].join('\n');
  }

  function ensurePriorityStyleLast(){
    if(!document.head)return;

    var st=document.getElementById('hf62-f3-priority');

    if(!st){
      st=document.createElement('style');
      st.id='hf62-f3-priority';
      st.textContent=priorityCss();
      document.head.appendChild(st);
      return;
    }

    if(document.head.lastElementChild!==st){
      document.head.appendChild(st);
    }
  }

  function installHeadGuard(){
    if(!document.head)return;

    var queued=false;

    var obs=new MutationObserver(function(){
      if(queued)return;
      queued=true;

      setTimeout(function(){
        queued=false;
        removeLegacyStyles();
        sanitizeSadminStyle();
        ensurePriorityStyleLast();
      },0);
    });

    obs.observe(document.head,{childList:true,subtree:false});
  }

  function designBody(t){
    return {
      name:t.name,
      scope:t.scope,
      accent:t.accent,
      accent2:t.accent2,
      side:t.side,
      main:t.main,
      card:t.card,
      text:t.text,
      soft:t.soft,
      border:t.border,
      buttonText:t.buttonText,
      borderRadius:t.borderRadius,
      buttonRadius:t.buttonRadius,
      uiScale:t.uiScale,
      navWidth:t.navWidth,
      logoText:'LIZLOTTERY',
      logoUrl:'',
      backgroundImage:''
    };
  }

  function differs(x,t){
    if(!x)return true;

    return [
      'scope','accent','accent2','side','main','card',
      'text','soft','border','buttonText',
      'borderRadius','buttonRadius','uiScale','navWidth'
    ].some(function(k){
      return String(x[k]??'')!==String(t[k]??'');
    });
  }

  async function ensureDesign(key){
    var t=THEMES[key];
    if(!t)throw new Error('Diseno no disponible.');

    var current=findServerDesign(key);
    var body=designBody(t);

    if(!current){
      var created=await api('/api/admin-designs',{
        method:'POST',
        body:JSON.stringify(body)
      });

      if(!created.ok)throw new Error(created.message||'No se pudo crear '+t.name);
      return created.data||null;
    }

    if(differs(current,body)){
      var updated=await api('/api/admin-designs/'+encodeURIComponent(current.id),{
        method:'PATCH',
        body:JSON.stringify(body)
      });

      if(!updated.ok)throw new Error(updated.message||'No se pudo actualizar '+t.name);
      return updated.data||current;
    }

    return current;
  }

  window.hf62EnsureOne=ensureDesign;

  async function assignMaster(key){
    if(typeof isSuperAdmin==='function'&&!isSuperAdmin()){
      return alert('Solo el Master puede asignar disenos.');
    }

    var t=THEMES[key];
    if(!t)return alert('Diseno no disponible.');

    if(!confirm('Aplicar '+t.name+' al Administrador Master?'))return;

    try{
      var d=await ensureDesign(key);

      if(!d||!d.id)throw new Error('La API no devolvio el ID del diseno.');

      var r=await api('/api/admin-designs/'+encodeURIComponent(d.id)+'/assign',{
        method:'POST',
        body:JSON.stringify({target:'master'})
      });

      if(!r.ok)throw new Error(r.message||'No se pudo asignar.');

      await refresh();
      applyTheme();
      alert(t.name+' aplicado correctamente.');
    }catch(error){
      alert(error.message||String(error));
    }
  }

  window.hf62AssignMaster=assignMaster;

  function esc(s){
    try{
      if(typeof vf152Esc==='function')return vf152Esc(String(s??''));
    }catch(error){}

    return String(s??'')
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  function themeCard(key,t){
    var active=activeKey()===key;
    var exists=!!findServerDesign(key);

    return '<article class="hf62-theme-card'+(active?' active':'')+'">'+
      '<h3>'+esc(t.name)+'</h3>'+
      '<p class="small">'+esc(t.desc)+'</p>'+
      '<div class="hf62-theme-swatches">'+
        '<i style="background:'+t.side+'"></i>'+
        '<i style="background:'+t.main+'"></i>'+
        '<i style="background:'+t.card+'"></i>'+
        '<i style="background:'+t.accent+'"></i>'+
        '<i style="background:'+t.accent2+'"></i>'+
      '</div>'+
      '<button type="button" class="btn smallbtn" onclick="hf62AssignMaster(\''+key+'\')">'+
        (active?'Reaplicar':'Usar en Master')+
      '</button>'+
      '<div class="small" style="margin-top:7px">'+
        (exists?'Guardado en el servidor':'Se creara al seleccionarlo')+
      '</div>'+
      (active?'<div class="hf62-theme-active">DISENO ACTIVO</div>':'')+
    '</article>';
  }

  function designManagerHtml(d){
    if(typeof isSuperAdmin==='function'&&!isSuperAdmin()){
      var t=activeTheme();

      return '<div class="card">'+
        '<h2>Diseno visual asignado</h2>'+
        '<p class="small">El Master controla el diseno de este panel.</p>'+
        '<b>'+esc(t.name)+'</b>'+
      '</div>';
    }

    var cards=entries().map(function(entry){
      return themeCard(entry[0],entry[1]);
    }).join('');

    return '<div class="card">'+
      '<h1>Nuevos disenos LIZ</h1>'+
      '<p>Un unico motor controla toda la interfaz, incluyendo el estado normal y el paso del mouse.</p>'+
      '<p class="small">Los temas viejos ya no gobiernan el panel.</p>'+
      '</div>'+
      '<div class="card">'+
        '<h2>Disenos del Administrador</h2>'+
        '<div class="hf62-theme-grid">'+cards+'</div>'+
      '</div>';
  }

  window.hf62DesignManagerHtml=designManagerHtml;

  try{
    vf183DesignManagerHtml=function(d){
      return designManagerHtml(d);
    };
  }catch(error){}

  try{
    vf183DesignTabHtml=function(d){
      var apk='';

      try{
        if(typeof vf183PosDesignTemplate==='function'){
          apk=vf183PosDesignTemplate(d);
        }
      }catch(error){}

      return '<div class="card">'+
        '<h2>Diseno del sistema</h2>'+
        '<p class="small">El panel administrativo y el APK/POS siguen siendo independientes.</p>'+
      '</div>'+
      designManagerHtml(d)+
      apk;
    };
  }catch(error){}

  function subadminThemeForm(prefix,user,withButton){
    var currentId=String(user&&user.adminDesignId||'');
    var current=serverDesigns().find(function(x){
      return String(x.id)===currentId;
    });
    var selected=keyByName(current&&current.name)||'ejecutivo';

    var options=entries().map(function(entry){
      var key=entry[0],t=entry[1];
      return '<option value="'+key+'" '+(key===selected?'selected':'')+'>'+
        esc(t.name)+
      '</option>';
    }).join('');

    return '<div class="card" style="grid-column:1/-1;margin-top:8px">'+
      '<h3>Diseno de la interfaz</h3>'+
      '<p class="small">El Master asigna uno de los nuevos disenos LIZ.</p>'+
      '<select id="'+prefix+'AdminTheme" class="inp" style="max-width:340px">'+options+'</select>'+
      (withButton?
        ' <button type="button" class="btn smallbtn" onclick="saveSubAdminTheme('+
        Number(user&&user.id||0)+',\''+prefix+'\')">Asignar diseno</button>':'')+
    '</div>';
  }

  try{
    subAdminThemeFormHtml=function(prefix,user,withButton){
      return subadminThemeForm(prefix,user||{},withButton!==false);
    };
  }catch(error){}

  try{
    readSubAdminTheme=function(prefix){
      var el=document.getElementById(prefix+'AdminTheme');
      return String(el&&el.value||'ejecutivo');
    };
  }catch(error){}

  try{
    saveSubAdminTheme=async function(id,prefix){
      if(typeof isSuperAdmin==='function'&&!isSuperAdmin()){
        return alert('Solo el Master puede asignar disenos.');
      }

      var key=readSubAdminTheme(prefix||('u'+id));
      var t=THEMES[key];

      if(!t)return alert('Diseno no disponible.');

      try{
        var d=await ensureDesign(key);

        if(!d||!d.id)throw new Error('La API no devolvio el ID del diseno.');

        var r=await api('/api/admin-designs/'+encodeURIComponent(d.id)+'/assign',{
          method:'POST',
          body:JSON.stringify({
            target:'subadmin',
            userId:Number(id)
          })
        });

        if(!r.ok)throw new Error(r.message||'No se pudo asignar.');

        await refresh();
        applyTheme();
        alert(t.name+' asignado al subadministrador.');
      }catch(error){
        alert(error.message||String(error));
      }
    };
  }catch(error){}

  function start(){
    removeLegacyStyles();
    sanitizeSadminStyle();
    applyTheme();
    installHeadGuard();

    setTimeout(applyTheme,50);
    setTimeout(applyTheme,250);
    setTimeout(applyTheme,900);
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',start,{once:true});
  }else{
    start();
  }

  window.addEventListener('pageshow',applyTheme,false);
  window.addEventListener('focus',applyTheme,false);

  document.addEventListener('visibilitychange',function(){
    if(!document.hidden)applyTheme();
  },false);
})();

// ==================== LIZLOTTERY_FUENTES_V2_CLEAN_UI ====================
(function(){
  function vf190Esc(value){return typeof vf152Esc==='function'?vf152Esc(value):String(value??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
  function vf190Js(value){return String(value??'').replace(/\\/g,'\\\\').replace(/'/g,"\\'")}
  function vf190SourceDisplayName(source,all){
    const same=(all||[]).filter(x=>String(x.name||'').trim().toLowerCase()===String(source.name||'').trim().toLowerCase());
    if(same.length<2)return String(source.name||'Fuente');
    const index=same.findIndex(x=>String(x.id)===String(source.id));
    return String(source.name||'Fuente')+' #'+String(index+1);
  }
  function vf190SourceCardsHtml(sources,lotteries){
    if(!sources.length)return '<p class="small">Todavia no hay fuentes configuradas.</p>';
    return '<div class="vf190-source-list">'+sources.map(source=>{
      const id=String(source.id);
      const prefix='src_'+id+'_';
      const name=vf190SourceDisplayName(source,sources);
      const stateText=source.active?'ACTIVA':'INACTIVA';
      const status=source.lastStatus||'SIN EJECUTAR';
      return `<article class="card vf190-source-card">
        <div class="vf190-source-head">
          <div><span class="vf190-chip">${vf190Esc(stateText)}</span><h3>${vf190Esc(name)}</h3><div class="small vf190-url">${vf190Esc(source.url||'API configurada')}</div></div>
          <div class="small"><b>${vf190Esc(status)}</b><br>${source.lastRunAt?'Ultima: '+vf190Esc(fmtDt(source.lastRunAt)):'Nunca sincronizada'}</div>
        </div>
        ${vf183SourceEditorHtml(prefix,source,lotteries)}
        <div class="row vf190-actions">
          <button class="btn smallbtn" onclick="vf184OpenLiveSource('existing','${vf190Js(prefix)}','${vf190Js(id)}')">Ver numeros ahora</button>
          <button class="btn ghost smallbtn" onclick="saveExistingSource('${vf190Js(id)}')">Guardar cambios</button>
          <button class="btn ghost smallbtn" onclick="testExistingSource('${vf190Js(id)}')">Probar</button>
          <button class="btn ghost smallbtn" onclick="syncExistingSource('${vf190Js(id)}')">Sincronizar</button>
          <button class="btn danger smallbtn" onclick="deleteSource('${vf190Js(id)}')">Eliminar</button>
        </div>
      </article>`;
    }).join('')+'</div>';
  }

  function vf190ImportedResultsHtml(d){
    const rows=resultsViewList(d.results||[],100);
    return `<div class="card"><h2>Resultados ya registrados</h2>
      <p class="small">Vista previa de los numeros que el sistema ya tiene registrados. La columna Fuente conserva su procedencia.</p>
      ${resultFilterBarHtml()}
      <div class="vf155-table-scroll"><table class="table">
        <tr><th>Loteria</th><th>Sorteo</th><th>Fecha</th><th>Hora</th><th>1ro</th><th>2do</th><th>3ro</th><th>Fuente</th></tr>
        ${rows.map(r=>`<tr><td><b>${vf190Esc(r.lottery||r.lotteryId||'')}</b></td><td>${vf190Esc(r.drawName||'-')}</td><td>${vf190Esc(r.date||'')}</td><td>${vf190Esc(formatAdminClock12(r.drawTime))}</td><td><b>${vf190Esc(r.first||'-')}</b></td><td>${vf190Esc(r.second||'-')}</td><td>${vf190Esc(r.third||'-')}</td><td>${resultSourceBadge(r)}</td></tr>`).join('')||'<tr><td colspan="8">Sin resultados.</td></tr>'}
      </table></div>
    </div>`;
  }

  function vf190CompareShell(sources){
    return `<div class="card vf190-compare-card">
      <div class="vf190-source-head"><div><span class="vf190-chip">COMPARACION EN VIVO</span><h2>Vista actual de todas las fuentes</h2><p class="small">Lee cada fuente por separado sin importar ni reemplazar resultados. Las URL repetidas se comparan como fuentes independientes.</p></div><button class="btn" onclick="vf190CompareSources()">Actualizar comparacion</button></div>
      <div class="vf190-pick-grid">${sources.map(s=>`<label class="vf190-pick"><input class="vf190-source-check" type="checkbox" value="${vf190Esc(String(s.id))}" checked> ${vf190Esc(vf190SourceDisplayName(s,sources))}</label>`).join('')||'<span class="small">Agregue al menos una fuente.</span>'}</div>
      <div id="vf190CompareHost"><p class="small">Pulse Actualizar comparacion para ver los numeros detectados ahora mismo.</p></div>
    </div>`;
  }

  function vf190RenderCompare(data){
    const host=document.getElementById('vf190CompareHost');if(!host)return;
    const sources=data.sources||[],groups=data.groups||[],summary=data.summary||{};
    const sourceHtml=sources.map(s=>`<div class="vf190-snapshot ${s.ok?'ok':'bad'}">
      <div><b>${vf190Esc(s.sourceName)}</b><small>${vf190Esc(s.url||'')}</small></div>
      <span>${s.ok?((s.candidates||[]).length+' resultado(s)'):'ERROR'}</span>
      ${(s.candidates||[]).slice(0,12).map(c=>`<div class="vf190-mini-result"><b>${vf190Esc(c.lottery||c.lotteryId||'')}</b><span>${vf190Esc(c.date||'')} ${vf190Esc(c.drawTime||'')}</span><strong>${vf190Esc(c.first||'-')} ${vf190Esc(c.second||'-')} ${vf190Esc(c.third||'-')}</strong></div>`).join('')}
      ${!s.ok?`<div class="small vf190-error">${vf190Esc(s.message||'No se pudo leer')}</div>`:''}
    </div>`).join('');

    const matrix=groups.map(g=>`<div class="vf190-group ${g.agreement==='FULL'?'agree':'different'}">
      <div class="vf190-group-title"><div><b>${vf190Esc(g.lottery||g.lotteryId||'Loteria')}</b><small>${vf190Esc(g.date||'')} ${vf190Esc(g.drawTime||g.drawName||'')}</small></div><span>${g.agreement==='FULL'?'COINCIDEN':'DIFERENCIA'}</span></div>
      ${g.variants.map(v=>`<div class="vf190-variant"><strong>${vf190Esc(v.first)} ${vf190Esc(v.second)} ${vf190Esc(v.third)}</strong><span>${Number(v.count||0)} fuente(s): ${vf190Esc((v.sourceNames||[]).join(' + '))}</span></div>`).join('')}
    </div>`).join('');

    host.innerHTML=`<div class="vf190-summary"><span>Configuradas <b>${Number(summary.configured||0)}</b></span><span>Leidas <b>${Number(summary.readable||0)}</b></span><span>Con resultados <b>${Number(summary.withResults||0)}</b></span><span>Coincidencias <b>${Number(summary.fullAgreements||0)}</b></span><span>Diferencias <b>${Number(summary.differences||0)}</b></span></div>
      <h3>Lectura por fuente</h3><div class="vf190-snapshot-grid">${sourceHtml||'<p class="small">Sin fuentes seleccionadas.</p>'}</div>
      <h3>Matriz de comparacion</h3><div class="vf190-group-grid">${matrix||'<p class="small">No se detectaron resultados comparables en esta lectura.</p>'}</div>`;
  }

  async function vf190CompareSources(){
    const host=document.getElementById('vf190CompareHost');if(host)host.innerHTML='<p class="small">Leyendo fuentes...</p>';
    const sourceIds=[...document.querySelectorAll('.vf190-source-check:checked')].map(x=>x.value);
    if(!sourceIds.length){if(host)host.innerHTML='<p class="small">Seleccione al menos una fuente.</p>';return}
    const r=await api('/api/result-sources/compare',{method:'POST',body:JSON.stringify({sourceIds})});
    if(!r.ok){if(host)host.innerHTML=`<p class="vf190-error">${vf190Esc(r.message||'No se pudo comparar')}</p>`;return}
    vf190RenderCompare(r);
  }

  async function vf190SaveNewDraft(){
    const draft=vf183ReadSource('fs');
    const err=vf183ValidateSourceDraft(draft);
    if(err)return alert(err);
    const r=await api('/api/result-sources',{method:'POST',body:JSON.stringify(draft)});
    if(!r.ok)return alert(r.message||'No se pudo guardar la fuente');
    alert('Fuente guardada. Puede repetir la misma URL cuantas veces necesite; cada entrada se compara por separado.');
    await refresh();
  }

  function vf190SourcesHtml(d){
    const sources=d.resultSources||[];
    const lotteries=d.lotteries||[];
    const seconds=Number(d.settings?.autoImportEverySeconds||30);
    const logs=(typeof vf186SourceLogsHtml==='function')?vf186SourceLogsHtml(d.resultSourceLogs||[]):'';
    return `<h1>Fuentes de resultados</h1>
      <div class="card vf190-intro"><span class="vf190-chip">FUENTES V2</span><h2>Multiples paginas, vista previa y comparacion real</h2><p class="small">Puede registrar paginas diferentes o la misma URL varias veces. Cada fuente recibe un ID independiente. Antes de aceptar numeros puede ver la pagina y los premios detectados.</p></div>
      <div class="card">
        <h2>Sincronizacion automatica</h2>
        <div class="row"><label><input id="vf183AutoSyncEnabled" type="checkbox" ${d.settings?.resultAutoSyncEnabled!==false?'checked':''}> Activada</label><label>Intervalo <input id="vf183AutoSyncSeconds" class="inp" type="number" min="15" max="3600" value="${seconds}" style="width:110px"> segundos</label><button class="btn" onclick="vf183SaveResultSyncSettings()">Guardar intervalo</button><button class="btn ghost" onclick="importSources()">Sincronizar todas ahora</button></div>
        <p class="small">Ultima sincronizacion: ${d.settings?.lastResultSyncAt?vf190Esc(fmtDt(d.settings.lastResultSyncAt)):'Sin registro'}</p>
      </div>
      <div class="card">
        <h2>Agregar fuente</h2>
        <p class="small">La misma URL puede agregarse varias veces, incluso con el mismo nombre. En la lista se mostrara como #1, #2, #3 para distinguirla.</p>
        ${vf183SourceEditorHtml('fs',{type:'web',simpleMode:true,liveRefreshSeconds:20,validation:{allowServerDateFallback:true,requireThreeNumbers:true}},lotteries)}
        <div class="row" style="margin-top:12px"><button class="btn" onclick="vf184OpenLiveSource('new','fs','')">Ver pagina y numeros</button><button class="btn ghost" onclick="vf190SaveNewDraft()">Guardar borrador</button>${typeof vf186ApplyEnLoteriaPreset==='function'?`<button class="btn ghost" onclick="vf186ApplyEnLoteriaPreset('fs')">Preparar EnLoteria</button>`:''}</div>
      </div>
      ${vf190CompareShell(sources)}
      <div class="card"><h2>Fuentes configuradas</h2>${vf190SourceCardsHtml(sources,lotteries)}</div>
      ${logs}
      ${vf190ImportedResultsHtml(d)}`;
  }

  const style=document.createElement('style');
  style.id='vf190-fuentes-v2-style';
  style.textContent=`
    .vf190-intro{border:1px solid var(--vf-admin-accent)!important}
    .vf190-chip{display:inline-flex;padding:4px 8px;border-radius:999px;border:1px solid var(--vf-admin-accent);font-size:10px;font-weight:900;color:var(--vf-admin-accent)}
    .vf190-source-list{display:grid;gap:12px}.vf190-source-card{padding:14px!important}.vf190-source-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.vf190-source-head h3{margin:5px 0}.vf190-url{max-width:760px;overflow-wrap:anywhere}
    .vf190-actions{margin-top:12px}.vf190-compare-card{border:2px solid color-mix(in srgb,var(--vf-admin-accent) 70%,var(--vf-admin-border))!important}
    .vf190-pick-grid{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.vf190-pick{padding:7px 9px;border:1px solid var(--vf-admin-border);border-radius:10px;background:var(--vf-ui-surface-3)}
    .vf190-summary{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.vf190-summary span{padding:7px 9px;border:1px solid var(--vf-admin-border);border-radius:9px;background:var(--vf-ui-surface-3)}
    .vf190-snapshot-grid,.vf190-group-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px}.vf190-snapshot,.vf190-group{padding:11px;border:1px solid var(--vf-admin-border);border-radius:12px;background:var(--vf-ui-surface-1)}.vf190-snapshot>div:first-child{display:flex;flex-direction:column}.vf190-snapshot small{overflow-wrap:anywhere}.vf190-snapshot.bad{border-color:#ef4444}.vf190-snapshot.ok{border-color:color-mix(in srgb,#22c55e 65%,var(--vf-admin-border))}
    .vf190-mini-result{display:grid;grid-template-columns:minmax(90px,1fr) 95px 100px;gap:7px;margin-top:7px;padding-top:7px;border-top:1px solid var(--vf-admin-border);font-size:12px}.vf190-mini-result strong{text-align:right}
    .vf190-group.agree{border-color:#22c55e}.vf190-group.different{border-color:#f59e0b}.vf190-group-title,.vf190-variant{display:flex;justify-content:space-between;gap:9px;align-items:center}.vf190-group-title small{display:block}.vf190-group-title>span{font-size:10px;font-weight:900}.vf190-variant{padding:8px 0;border-top:1px solid var(--vf-admin-border)}.vf190-variant strong{font-size:20px;letter-spacing:2px}.vf190-variant span{font-size:11px;text-align:right}.vf190-error{color:#ef4444!important}
    @media(max-width:760px){.vf190-source-head{display:block}.vf190-mini-result{grid-template-columns:1fr}.vf190-mini-result strong{text-align:left}.vf190-group-title,.vf190-variant{align-items:flex-start;flex-direction:column}.vf190-variant span{text-align:left}}
  `;
  document.head.appendChild(style);

  vf183SourcesHtml=vf190SourcesHtml;
  window.vf190CompareSources=vf190CompareSources;
  window.vf190SaveNewDraft=vf190SaveNewDraft;
})();
// ==================== FIN LIZLOTTERY_FUENTES_V2_CLEAN_UI ====================

// ==================== LIZLOTTERY_FUENTES_V2_VISUAL_FIX ====================
(function(){
  function vf191Esc(value){
    return typeof vf152Esc==='function'
      ? vf152Esc(value)
      : String(value??'').replace(/[&<>"']/g,m=>({
          '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
        }[m]));
  }

  async function vf191FetchJson(path,body,timeoutMs=15000){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeoutMs);
    const headers={'Content-Type':'application/json'};
    if(typeof token!=='undefined'&&token)headers.Authorization='Bearer '+token;

    try{
      const response=await fetch(path,{
        method:'POST',
        cache:'no-store',
        headers,
        body:JSON.stringify(body||{}),
        signal:controller.signal
      });

      let data={};
      try{data=await response.json()}catch{}

      if(!response.ok&&data.ok!==false){
        data={ok:false,message:data.message||('Error servidor ('+response.status+')'),...data};
      }

      if(response.status===401){
        try{
          sessionStorage.removeItem('vf_token');
          localStorage.removeItem('vf_token');
        }catch{}
      }

      return data;
    }catch(e){
      if(e?.name==='AbortError'){
        return {
          ok:false,
          code:'SOURCE_CLIENT_TIMEOUT',
          message:'La pagina no respondio dentro de 15 segundos. La prueba fue detenida.'
        };
      }
      return {ok:false,message:String(e?.message||e||'Error de red')};
    }finally{
      clearTimeout(timer);
    }
  }

  function vf191Host(){
    let host=document.getElementById('vf191SourceTestHost');
    if(!host){
      host=document.createElement('div');
      host.id='vf191SourceTestHost';
      document.body.appendChild(host);
    }
    return host;
  }

  function vf191CloseTest(){
    const host=document.getElementById('vf191SourceTestHost');
    if(host)host.innerHTML='';
    document.body.classList.remove('vf155-modal-open');
  }

  function vf191CandidateHtml(c){
    return `<div class="vf191-result">
      <div><b>${vf191Esc(c.lottery||c.lotteryId||'Loteria')}</b><small>${vf191Esc(c.date||'')} ${vf191Esc(c.drawTime||'')}</small></div>
      <strong>${vf191Esc(c.first||'-')} ${vf191Esc(c.second||'-')} ${vf191Esc(c.third||'-')}</strong>
    </div>`;
  }

  function vf191RenderTest(title,draft,response){
    const host=vf191Host();
    const candidates=response?.candidates||[];
    const rejected=response?.rejected||[];
    const ok=response?.ok===true;

    host.innerHTML=`<div class="vf155-modal-overlay" onclick="if(event.target===this)vf191CloseTest()">
      <div class="vf155-modal-window vf191-test-window">
        <div class="vf155-modal-head">
          <div><span class="small">PRUEBA DE URL</span><h2>${vf191Esc(title||draft?.name||'Fuente')}</h2></div>
          <button class="vf155-modal-x" onclick="vf191CloseTest()">x</button>
        </div>

        <div class="vf191-status ${ok?'ok':'bad'}">
          <b>${ok?'Pagina recibida correctamente':'No se pudo completar la lectura'}</b>
          <span>${vf191Esc(response?.message||'')}</span>
          <small>${vf191Esc(draft?.url||'')}</small>
        </div>

        <div class="grid vf191-kpis">
          <div class="card"><small>Resultados detectados</small><div class="kpi">${candidates.length}</div></div>
          <div class="card"><small>Filas revisadas</small><div class="kpi">${Number(response?.totalRows||0)}</div></div>
          <div class="card"><small>Bloqueados</small><div class="kpi">${rejected.length}</div></div>
        </div>

        <div class="vf191-test-grid">
          <section class="card">
            <h3>Numeros detectados</h3>
            <p class="small">Esto es exactamente lo que el sistema pudo leer de esta URL en esta prueba.</p>
            <div class="vf191-results-list">
              ${candidates.map(vf191CandidateHtml).join('')||
                '<div class="vf191-empty"><b>No se detectaron numeros.</b><p class="small">Mire la pagina y el texto recibido a la derecha. Si los premios aparecen ahi, podremos ajustar el extractor; si no aparecen, la pagina probablemente los carga con JavaScript o esta bloqueando al servidor.</p></div>'}
            </div>

            ${rejected.length?`<details open><summary>Elementos rechazados (${rejected.length})</summary>
              <div class="vf191-rejected">${rejected.slice(0,20).map(x=>`<p><b>${vf191Esc(x.reason||'Bloqueado')}</b><br><small>${vf191Esc(x.evidence||'')}</small></p>`).join('')}</div>
            </details>`:''}
          </section>

          <section class="card">
            <h3>Vista de la pagina recibida</h3>
            ${response?.html
              ? '<iframe id="vf191TestFrame" class="vf191-frame" sandbox></iframe>'
              : '<div class="vf191-empty">No se recibio HTML para mostrar.</div>'}
            <details style="margin-top:10px" ${candidates.length?'':'open'}>
              <summary>Texto que recibio el servidor</summary>
              <pre class="vf191-text">${vf191Esc(response?.textPreview||response?.previewText||'Sin texto recibido.')}</pre>
            </details>
          </section>
        </div>

        <div class="vf155-modal-actions">
          <button class="btn ghost" onclick="vf191CloseTest()">Cerrar</button>
          <button class="btn" onclick="vf191CloseTest();vf190CompareSources()">Ver comparacion general</button>
        </div>
      </div>
    </div>`;

    document.body.classList.add('vf155-modal-open');

    const frame=document.getElementById('vf191TestFrame');
    if(frame&&response?.html)frame.srcdoc=response.html;
  }

  async function vf191TestDraft(title,draft){
    const host=vf191Host();
    host.innerHTML=`<div class="vf155-modal-overlay">
      <div class="vf155-modal-window" style="max-width:620px">
        <div class="card">
          <h2>Probando URL...</h2>
          <p>La prueba tiene un limite real de <b>15 segundos</b>. Ya no se quedara cargando indefinidamente.</p>
          <p class="small">${vf191Esc(draft?.url||'')}</p>
        </div>
      </div>
    </div>`;
    document.body.classList.add('vf155-modal-open');

    const response=await vf191FetchJson(
      '/api/result-sources/live-view',
      {url:draft.url,draft},
      15000
    );

    vf191RenderTest(title,draft,response);
  }

  window.testSource=async function(){
    const draft=vf183ReadSource('fs');
    const err=vf183ValidateSourceDraft(draft);
    if(err)return alert(err);
    await vf191TestDraft(draft.name||'Nueva fuente',draft);
  };

  window.testExistingSource=async function(id){
    const draft=vf183ReadSource('src_'+id+'_');
    const err=vf183ValidateSourceDraft(draft);
    if(err)return alert(err);
    await vf191TestDraft(draft.name||'Fuente',draft);
  };

  window.vf184RefreshLiveSource=async function(){
    const x=state.vf184LiveSource;
    if(!x||x.refreshing)return;

    x.refreshing=true;
    x.loading=true;

    try{
      const response=await vf191FetchJson(
        '/api/result-sources/live-view',
        {url:x.draft.url,draft:x.draft},
        15000
      );

      if(response.ok){
        x.response=response;
        x.error='';
        if((response.candidates||[]).length){
          clearInterval(state.vf184LiveTimer);
          state.vf184LiveTimer=null;
        }
      }else{
        x.error=response.message||'No se pudo abrir la URL';
        x.response={
          ...response,
          candidates:response.candidates||[],
          rejected:[
            ...(response.rejected||[]),
            {reason:x.error}
          ]
        };
      }
    }finally{
      x.loading=false;
      x.refreshing=false;
      if(typeof vf185RenderLiveModal==='function'){
        vf185RenderLiveModal();
      }else{
        const host=document.getElementById('vf184LiveSourceHost');
        if(host&&typeof vf184LiveSourceHtml==='function')host.innerHTML=vf184LiveSourceHtml();
      }
    }
  };

  function vf191RenderCompare(data){
    const host=document.getElementById('vf190CompareHost');
    if(!host)return;

    const sources=data?.sources||[];
    const groups=data?.groups||[];
    const summary=data?.summary||{};

    const sourceCards=sources.map(source=>`
      <article class="vf191-source-read ${source.ok?'ok':'bad'}">
        <div class="vf191-source-read-head">
          <div><b>${vf191Esc(source.sourceName||'Fuente')}</b><small>${vf191Esc(source.url||'')}</small></div>
          <span>${Number(source.durationMs||0)} ms</span>
        </div>
        <p class="small">${vf191Esc(source.message||'')}</p>
        ${(source.candidates||[]).map(vf191CandidateHtml).join('')||
          '<div class="vf191-empty small">Esta fuente no entrego numeros detectables en esta lectura.</div>'}
        ${(source.rejected||[]).length?`<details><summary>Ver por que se rechazaron datos</summary>${(source.rejected||[]).slice(0,10).map(x=>`<p class="small">${vf191Esc(x.reason||'')}</p>`).join('')}</details>`:''}
      </article>
    `).join('');

    const matrix=groups.map(group=>`
      <article class="vf191-compare-group ${group.agreement==='FULL'?'agree':'different'}">
        <div class="vf191-group-head">
          <div><b>${vf191Esc(group.lottery||group.lotteryId||'Loteria')}</b><small>${vf191Esc(group.date||'')} ${vf191Esc(group.drawTime||group.drawName||'')}</small></div>
          <span>${group.agreement==='FULL'?'COINCIDEN':'DIFERENCIA'}</span>
        </div>
        ${(group.variants||[]).map(v=>`
          <div class="vf191-variant">
            <strong>${vf191Esc(v.first||'-')} ${vf191Esc(v.second||'-')} ${vf191Esc(v.third||'-')}</strong>
            <span>${Number(v.count||0)} fuente(s)<br>${vf191Esc((v.sourceNames||[]).join(' + '))}</span>
          </div>
        `).join('')}
      </article>
    `).join('');

    host.innerHTML=`
      <div class="vf191-summary">
        <span>Seleccionadas <b>${Number(summary.configured||0)}</b></span>
        <span>Leidas <b>${Number(summary.readable||0)}</b></span>
        <span>Con numeros <b>${Number(summary.withResults||0)}</b></span>
        <span>Coincidencias <b>${Number(summary.fullAgreements||0)}</b></span>
        <span>Diferencias <b>${Number(summary.differences||0)}</b></span>
      </div>
      <h3>Resultados encontrados ahora</h3>
      <div class="vf191-source-read-grid">${sourceCards||'<p class="small">No hay fuentes seleccionadas.</p>'}</div>
      <h3>Comparacion entre fuentes</h3>
      <div class="vf191-compare-grid">${matrix||'<div class="vf191-empty"><b>No hay resultados comparables.</b><p class="small">Revise arriba cada fuente: vera si la pagina respondio, cuantos numeros encontro y cualquier rechazo.</p></div>'}</div>
    `;
  }

  window.vf190CompareSources=async function(){
    const host=document.getElementById('vf190CompareHost');
    if(!host)return;

    const sourceIds=[...document.querySelectorAll('.vf190-source-check:checked')].map(x=>x.value);
    if(!sourceIds.length){
      host.innerHTML='<p class="small">Seleccione al menos una fuente.</p>';
      return;
    }

    host.innerHTML=`<div class="vf191-loading">
      <b>Leyendo ${sourceIds.length} fuente(s) al mismo tiempo...</b>
      <p class="small">La pantalla mostrara un resultado o un error claro. No quedara cargando indefinidamente.</p>
    </div>`;

    const response=await vf191FetchJson(
      '/api/result-sources/compare-fast',
      {sourceIds},
      16000
    );

    if(!response.ok){
      host.innerHTML=`<div class="vf191-error-box"><b>No se pudo completar la comparacion.</b><p>${vf191Esc(response.message||'Error')}</p><button class="btn" onclick="vf190CompareSources()">Reintentar</button></div>`;
      return;
    }

    vf191RenderCompare(response);
  };

  window.vf191CloseTest=vf191CloseTest;

  const oldSourcesHtml=vf183SourcesHtml;
  vf183SourcesHtml=function(d){
    let html=oldSourcesHtml(d);

    const needle=`<button class="btn" onclick="vf184OpenLiveSource('new','fs','')">Ver pagina y numeros</button>`;
    const extra=`${needle}<button class="btn ghost" onclick="testSource()">Probar URL y ver resultados</button>`;

    if(html.includes(needle))html=html.replace(needle,extra);
    return html;
  };

  if(typeof vf157AfterContentRender==='function'){
    const oldAfter=vf157AfterContentRender;
    vf157AfterContentRender=function(pos){
      oldAfter(pos);

      if(state.tab==='fuentes'){
        setTimeout(()=>{
          const host=document.getElementById('vf190CompareHost');
          if(host&&!host.dataset.vf191Loaded){
            host.dataset.vf191Loaded='1';
            vf190CompareSources();
          }
        },350);
      }
    };
  }

  const style=document.createElement('style');
  style.id='vf191-source-visual-style';
  style.textContent=`
    .vf191-test-window{max-width:1280px!important}
    .vf191-status{display:flex;flex-direction:column;gap:4px;padding:11px 12px;border:1px solid var(--vf-admin-border);border-radius:12px;margin-bottom:10px}
    .vf191-status.ok{border-color:#22c55e}.vf191-status.bad{border-color:#ef4444}
    .vf191-status small{overflow-wrap:anywhere}
    .vf191-test-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:12px}
    .vf191-frame{width:100%;height:520px;border:1px solid var(--vf-admin-border);border-radius:10px;background:#fff}
    .vf191-text{max-height:260px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-size:11px}
    .vf191-result{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--vf-admin-border)}
    .vf191-result div{display:flex;flex-direction:column}.vf191-result strong{font-size:21px;letter-spacing:2px}
    .vf191-empty{padding:12px;border:1px dashed var(--vf-admin-border);border-radius:10px}
    .vf191-rejected{max-height:220px;overflow:auto}
    .vf191-loading,.vf191-error-box{padding:14px;border:1px solid var(--vf-admin-border);border-radius:12px}
    .vf191-error-box{border-color:#ef4444}
    .vf191-summary{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}
    .vf191-summary span{padding:7px 9px;border:1px solid var(--vf-admin-border);border-radius:9px;background:var(--vf-ui-surface-3)}
    .vf191-source-read-grid,.vf191-compare-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px}
    .vf191-source-read,.vf191-compare-group{padding:11px;border:1px solid var(--vf-admin-border);border-radius:12px;background:var(--vf-ui-surface-1)}
    .vf191-source-read.ok{border-color:#22c55e}.vf191-source-read.bad{border-color:#ef4444}
    .vf191-source-read-head,.vf191-group-head,.vf191-variant{display:flex;justify-content:space-between;gap:9px;align-items:flex-start}
    .vf191-source-read-head>div,.vf191-group-head>div{display:flex;flex-direction:column;min-width:0}
    .vf191-source-read-head small{overflow-wrap:anywhere}
    .vf191-compare-group.agree{border-color:#22c55e}.vf191-compare-group.different{border-color:#f59e0b}
    .vf191-group-head>span{font-size:10px;font-weight:900}
    .vf191-variant{padding:8px 0;border-top:1px solid var(--vf-admin-border);align-items:center}
    .vf191-variant strong{font-size:20px;letter-spacing:2px}
    .vf191-variant span{text-align:right;font-size:11px}
    @media(max-width:850px){
      .vf191-test-grid{grid-template-columns:1fr}
      .vf191-frame{height:420px}
      .vf191-variant{flex-direction:column;align-items:flex-start}
      .vf191-variant span{text-align:left}
    }
  `;
  document.head.appendChild(style);
})();
// ==================== FIN LIZLOTTERY_FUENTES_V2_VISUAL_FIX ====================

// ==================== LIZLOTTERY_FUENTES_V2_STABLE_EDIT_FIX_V2 ====================
(function(){
  let vf192SaveBusy=false;
  let vf192ManualComparePermit=false;

  function vf192Esc(value){
    return typeof vf152Esc==='function'
      ? vf152Esc(value)
      : String(value??'').replace(/[&<>"']/g,m=>({
          '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
        }[m]));
  }

  function vf192IsSourceInput(el){
    if(!el||state.tab!=='fuentes')return false;
    if(!['INPUT','SELECT','TEXTAREA'].includes(el.tagName))return false;
    const id=String(el.id||'');
    return id.startsWith('fs')||id.startsWith('src_');
  }

  function vf192CaptureDraft(){
    if(state.tab!=='fuentes')return;
    const data={};

    document
      .querySelectorAll('input[id^="fs"],select[id^="fs"],textarea[id^="fs"]')
      .forEach(el=>{
        data[el.id]={
          value:el.value,
          checked:!!el.checked,
          type:String(el.type||'')
        };
      });

    state.vf192NewDraft=data;
  }

  function vf192RestoreDraft(){
    if(state.tab!=='fuentes'||!state.vf192NewDraft)return;

    for(const [id,saved] of Object.entries(state.vf192NewDraft)){
      const el=document.getElementById(id);
      if(!el)continue;

      if(el.type==='checkbox'||el.type==='radio'){
        el.checked=!!saved.checked;
      }else{
        el.value=saved.value??'';
      }
    }
  }

  function vf192DraftHasContent(){
    const d=state.vf192NewDraft||{};
    return Object.entries(d).some(([id,x])=>{
      if(id==='fstype')return false;
      if(x.type==='checkbox'||x.type==='radio')return false;
      return String(x.value||'').trim()!=='';
    });
  }

  document.addEventListener('focusin',event=>{
    if(vf192IsSourceInput(event.target)){
      state.vf192SourceEditing=true;
      if(String(event.target.id||'').startsWith('fs'))vf192CaptureDraft();
    }
  },true);

  document.addEventListener('input',event=>{
    if(vf192IsSourceInput(event.target)){
      state.vf192SourceEditing=true;
      if(String(event.target.id||'').startsWith('fs'))vf192CaptureDraft();
    }
  },true);

  document.addEventListener('change',event=>{
    if(vf192IsSourceInput(event.target)){
      state.vf192SourceEditing=true;
      if(String(event.target.id||'').startsWith('fs'))vf192CaptureDraft();
    }
  },true);

  // ----------------------------------------------------------
  // 1. PROTECCION DEL FORMULARIO
  // ----------------------------------------------------------
  const vf192RealRender=render;

  render=function(...args){
    if(
      state.tab==='fuentes' &&
      !state.vf192ForceRender &&
      state.vf192SourceEditing &&
      vf192DraftHasContent()
    ){
      state.vf192RenderSkipped=true;
      return;
    }

    state.vf192ForceRender=false;

    const result=vf192RealRender.apply(this,args);

    setTimeout(()=>{
      if(state.tab==='fuentes'){
        vf192RestoreDraft();
        vf192EnhanceScreen();
      }
    },25);

    return result;
  };

  // ----------------------------------------------------------
  // 2. COMPARACION: BLOQUEAR LLAMADAS AUTOMATICAS
  // ----------------------------------------------------------
  const vf192RealCompare=vf190CompareSources;

  vf190CompareSources=async function(){
    if(!vf192ManualComparePermit){
      // La llamada automatica de HF65 llega aqui y se ignora.
      return {ok:false,automaticBlocked:true};
    }

    vf192ManualComparePermit=false;
    return vf192RealCompare();
  };

  window.vf190CompareSources=vf190CompareSources;

  window.vf192ManualCompare=async function(){
    vf192ManualComparePermit=true;
    return vf190CompareSources();
  };

  // ----------------------------------------------------------
  // 3. GUARDADO REAL DE MULTIPLES FUENTES
  // ----------------------------------------------------------
  async function vf192PostJson(path,data,timeoutMs=20000){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeoutMs);
    const headers={'Content-Type':'application/json'};

    if(typeof token!=='undefined'&&token){
      headers.Authorization='Bearer '+token;
    }

    try{
      const response=await fetch(path,{
        method:'POST',
        cache:'no-store',
        headers,
        body:JSON.stringify(data||{}),
        signal:controller.signal
      });

      let json={};
      try{json=await response.json()}catch{}

      if(!response.ok){
        return {
          ok:false,
          status:response.status,
          message:json.message||('Error servidor ('+response.status+')'),
          ...json
        };
      }

      return json;
    }catch(error){
      if(error?.name==='AbortError'){
        return {
          ok:false,
          code:'VF192_SAVE_TIMEOUT',
          message:'El servidor no confirmo el guardado dentro de 20 segundos.'
        };
      }

      return {
        ok:false,
        message:String(error?.message||error||'Error de red')
      };
    }finally{
      clearTimeout(timer);
    }
  }

  function vf192StatusHost(){
    let host=document.getElementById('vf192SaveStatus');
    if(host)return host;

    const url=document.getElementById('fsurl');
    const card=url?.closest('.card');
    if(!card)return null;

    host=document.createElement('div');
    host.id='vf192SaveStatus';
    host.className='vf192-save-status';
    card.appendChild(host);
    return host;
  }

  function vf192Status(kind,html){
    const host=vf192StatusHost();
    if(!host)return;
    host.className='vf192-save-status '+kind;
    host.innerHTML=html;
  }

  async function vf192SaveNewSource(){
    if(vf192SaveBusy)return;

    vf192CaptureDraft();

    const draft=vf183ReadSource('fs');
    const error=vf183ValidateSourceDraft(draft);

    if(error){
      vf192Status(
        'bad',
        '<b>No se guardo.</b> '+vf192Esc(error)
      );
      alert(error);
      return;
    }

    vf192SaveBusy=true;

    vf192Status(
      'working',
      '<b>Guardando...</b> Esperando confirmacion del servidor.'
    );

    try{
      const response=await vf192PostJson(
        '/api/result-sources',
        draft,
        20000
      );

      if(!response.ok||!response.data?.id){
        const message=response.message||'El servidor no devolvio una fuente guardada.';

        vf192Status(
          'bad',
          '<b>No se guardo.</b> '+
          vf192Esc(message)+
          '<br><small>La URL permanece escrita para que puedas corregir o reintentar.</small>'
        );

        return;
      }

      const saved=response.data;

      state.data ||= {};
      state.data.resultSources ||= [];

      if(
        !state.data.resultSources.some(
          source=>String(source.id)===String(saved.id)
        )
      ){
        state.data.resultSources.unshift(saved);
      }

      const total=state.data.resultSources.length;

      state.vf192NewDraft=null;
      state.vf192SourceEditing=false;
      state.vf192RenderSkipped=false;
      state.vf192ForceRender=true;

      render();

      setTimeout(()=>{
        vf192Status(
          'ok',
          '<b>Fuente guardada correctamente.</b> '+
          vf192Esc(saved.name||'Fuente')+
          '<br><small>ID: '+vf192Esc(saved.id)+
          ' - Total configuradas: <b>'+Number(total)+
          '</b>. Ya puedes introducir otra URL.</small>'
        );
      },60);

      // Actualiza los datos en segundo plano SIN volver a pintar la pantalla.
      if(typeof vf159BackgroundSync==='function'){
        setTimeout(()=>void vf159BackgroundSync(),150);
      }
    }finally{
      vf192SaveBusy=false;
    }
  }

  window.vf190SaveNewDraft=vf192SaveNewSource;
  window.saveSource=vf192SaveNewSource;

  // ----------------------------------------------------------
  // 4. VISTA PREVIA MANUAL
  // ----------------------------------------------------------
  const vf192RealOpenLiveSource=vf184OpenLiveSource;

  vf184OpenLiveSource=function(...args){
    const result=vf192RealOpenLiveSource.apply(this,args);

    // El codigo anterior crea un interval de actualizacion.
    // Lo cancelamos inmediatamente. La primera lectura ya fue lanzada.
    try{
      clearInterval(state.vf184LiveTimer);
      state.vf184LiveTimer=null;
    }catch{}

    return result;
  };

  window.vf184OpenLiveSource=vf184OpenLiveSource;

  // ----------------------------------------------------------
  // 5. AJUSTAR BOTON DE COMPARACION Y MENSAJES
  // ----------------------------------------------------------
  const vf192RealSourcesHtml=vf183SourcesHtml;

  vf183SourcesHtml=function(d){
    let html=vf192RealSourcesHtml(d);

    // El boton visible pasa por el permiso manual.
    html=html.replace(
      /onclick="vf190CompareSources\(\)"/g,
      'onclick="vf192ManualCompare()"'
    );

    // Cambiar el texto que antes sugeria carga automatica.
    html=html.replace(
      'Pulse Actualizar comparacion para ver los numeros detectados ahora mismo.',
      'Guarda primero todas las fuentes. Luego pulsa Actualizar comparacion. No se actualiza automaticamente.'
    );

    return html;
  };

  function vf192EnhanceScreen(){
    if(state.tab!=='fuentes')return;

    vf192RestoreDraft();

    const compareHost=document.getElementById('vf190CompareHost');
    if(compareHost&&!compareHost.dataset.vf192Ready){
      compareHost.dataset.vf192Ready='1';

      if(
        !compareHost.textContent.trim() ||
        /Leyendo .*fuente/i.test(compareHost.textContent)
      ){
        compareHost.innerHTML=
          '<div class="vf192-manual-note">'+
          '<b>Comparacion manual.</b> '+
          'Guarda todas las URLs que quieras. '+
          'La comparacion solo comienza cuando pulses <b>Actualizar comparacion</b>.'+
          '</div>';
      }
    }

    const url=document.getElementById('fsurl');
    const card=url?.closest('.card');

    if(card&&!document.getElementById('vf192SavedCounter')){
      const total=Array.isArray(state.data?.resultSources)
        ? state.data.resultSources.length
        : 0;

      const info=document.createElement('div');
      info.id='vf192SavedCounter';
      info.className='vf192-saved-counter';

      info.innerHTML=
        '<b>Fuentes configuradas actualmente: '+Number(total)+'</b>'+
        '<br><small>Puedes guardar otra URL, incluso si es exactamente igual a una ya guardada.</small>';

      card.insertBefore(info,card.firstChild.nextSibling);
    }
  }

  if(typeof vf157AfterContentRender==='function'){
    const vf192After=vf157AfterContentRender;

    vf157AfterContentRender=function(pos){
      vf192After(pos);
      setTimeout(vf192EnhanceScreen,35);
    };
  }

  const style=document.createElement('style');
  style.id='vf192-fuentes-stable-v2-style';
  style.textContent=`
    .vf192-save-status,
    .vf192-manual-note,
    .vf192-saved-counter{
      margin:10px 0;
      padding:10px 12px;
      border:1px solid var(--vf-admin-border);
      border-radius:10px;
      background:var(--vf-ui-surface-3);
    }

    .vf192-save-status.ok{
      border-color:#22c55e;
    }

    .vf192-save-status.working{
      border-color:#3b82f6;
    }

    .vf192-save-status.bad{
      border-color:#ef4444;
    }

    .vf192-manual-note{
      border-color:#f59e0b;
    }

    .vf192-saved-counter{
      border-color:#22c55e;
    }
  `;

  document.head.appendChild(style);

  setTimeout(vf192EnhanceScreen,60);
})();
// ==================== FIN LIZLOTTERY_FUENTES_V2_STABLE_EDIT_FIX_V2 ====================

// ==================== LIZLOTTERY_OTA_ADMIN_UPLOAD_V1 ====================
async function otaSha256HexV1(buffer){
  const digest=await crypto.subtle.digest('SHA-256',buffer);
  return [...new Uint8Array(digest)]
    .map(x=>x.toString(16).padStart(2,'0'))
    .join('')
    .toUpperCase();
}

function otaArrayBufferToBase64V1(buffer){
  const bytes=new Uint8Array(buffer);
  const step=0x6000;
  let binary='';

  for(let i=0;i<bytes.length;i+=step){
    binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+step,bytes.length)));
  }

  return btoa(binary);
}

async function otaUploadApkV1(){
  if(!isSuperAdmin()) return alert('Solo el administrador Master puede publicar APK.');

  const input=document.getElementById('apkRelFile');
  const file=input?.files?.[0];
  const version=String(document.getElementById('apkRelVersion')?.value||'').trim();
  const versionCode=Number(document.getElementById('apkRelVersionCode')?.value||0);
  const notes=String(document.getElementById('apkRelNotes')?.value||'').trim();
  const mandatory=!!document.getElementById('apkRelMandatory')?.checked;
  const setMinimum=!!document.getElementById('apkSetMinVersion')?.checked;
  const info=document.getElementById('otaUploadInfo');

  if(!file) return alert('Seleccione primero la APK.');
  if(!/\.apk$/i.test(file.name)) return alert('El archivo debe terminar en .apk');
  if(!version) return alert('Indique la version.');
  if(!Number.isInteger(versionCode)||versionCode<1){
    return alert('Indique el versionCode de la APK.');
  }
  if(file.size>10*1024*1024){
    return alert('La APK supera el limite OTA de 10 MB.');
  }

  if(!confirm(
    'Publicar '+file.name+
    '\nVersion: '+version+
    '\nversionCode: '+versionCode+
    '\n\nLa APK quedara disponible para los equipos. Continuar?'
  )) return;

  try{
    if(info) info.innerHTML='<b>Leyendo APK...</b>';

    const buffer=await file.arrayBuffer();
    const sha256=await otaSha256HexV1(buffer);

    if(info){
      info.innerHTML=
        '<b>SHA-256:</b> '+vf152Esc(sha256)+
        '<br><b>Tamano:</b> '+(file.size/1024/1024).toFixed(2)+' MB'+
        '<br>Preparando subida...';
    }

    const apkBase64=otaArrayBufferToBase64V1(buffer);

    if(info){
      info.innerHTML+=
        '<br><b>Subiendo al almacenamiento permanente...</b>';
    }

    const r=await api('/api/apk/upload',{
      method:'POST',
      body:JSON.stringify({
        fileName:file.name,
        version,
        versionCode,
        notes,
        mandatory,
        setMinimum,
        sha256,
        apkBase64
      })
    });

    if(!r?.ok){
      if(info){
        info.innerHTML=
          '<b style="color:#ef4444">No se pudo publicar:</b> '+
          vf152Esc(r?.message||'Error desconocido');
      }
      return alert(r?.message||'No se pudo subir la APK');
    }

    const release=r.data||{};

    if(String(release.sha256||'').toUpperCase()!==sha256){
      if(info){
        info.innerHTML='<b style="color:#ef4444">Error de integridad SHA-256.</b>';
      }
      return alert('La confirmacion del servidor devolvio un SHA-256 diferente.');
    }

    const urlField=document.getElementById('apkRelUrl');
    if(urlField){
      const rel=String(release.url||'');
      urlField.value=/^https?:\/\//i.test(rel)?rel:(location.origin+rel);
    }

    if(info){
      info.innerHTML=
        '<b style="color:#22c55e">APK publicada correctamente.</b>'+
        '<br>Version: '+vf152Esc(release.version||version)+
        ' - versionCode: '+Number(release.versionCode||versionCode)+
        '<br>SHA-256: '+vf152Esc(release.sha256||sha256)+
        '<br>Almacenamiento: PostgreSQL permanente';
    }

    alert(
      'APK publicada correctamente'+
      '\nVersion: '+(release.version||version)+
      '\nversionCode: '+Number(release.versionCode||versionCode)+
      '\nSHA-256: '+String(release.sha256||sha256)
    );

    await refresh();
  }catch(error){
    const message=String(error?.message||error||'Error');
    if(info){
      info.innerHTML=
        '<b style="color:#ef4444">Error:</b> '+vf152Esc(message);
    }
    alert('No se pudo publicar la APK: '+message);
  }
}

window.otaUploadApkV1=otaUploadApkV1;
// ==================== FIN LIZLOTTERY_OTA_ADMIN_UPLOAD_V1 ====================

// ==================== LIZLOTTERY_OTA_AUTO_V2_ADMIN ====================
function otaAutoV2PrepareUi(){
  const file=document.getElementById('apkRelFile');
  const version=document.getElementById('apkRelVersion');
  const code=document.getElementById('apkRelVersionCode');
  const info=document.getElementById('otaUploadInfo');

  if(version){
    version.readOnly=true;
    version.placeholder='Se detecta automaticamente';
  }

  if(code){
    code.readOnly=true;
    code.placeholder='Se detecta automaticamente';
  }

  if(file && !file.dataset.otaAutoV2Bound){
    file.dataset.otaAutoV2Bound='1';

    file.addEventListener('change',()=>{
      const selected=file.files?.[0];

      if(version) version.value='';
      if(code) code.value='';

      if(!selected){
        if(info){
          info.textContent='Seleccione la APK firmada que desea publicar.';
        }
        return;
      }

      if(info){
        info.innerHTML=
          '<b>Archivo seleccionado:</b> '+vf152Esc(selected.name)+
          '<br><b>Tamano:</b> '+(selected.size/1024/1024).toFixed(2)+' MB'+
          '<br><b>Version:</b> automatica'+
          '<br><b>versionCode:</b> automatico'+
          '<br><small>No tienes que escribir esos datos.</small>';
      }
    });
  }
}

async function otaUploadApkAutoV2(){
  if(!isSuperAdmin()){
    return alert('Solo el administrador Master puede publicar APK.');
  }

  const input=document.getElementById('apkRelFile');
  const file=input?.files?.[0];
  const notes=String(
    document.getElementById('apkRelNotes')?.value||''
  ).trim();

  const mandatory=!!document
    .getElementById('apkRelMandatory')
    ?.checked;

  const setMinimum=!!document
    .getElementById('apkSetMinVersion')
    ?.checked;

  const info=document.getElementById('otaUploadInfo');

  if(!file){
    return alert('Seleccione primero la APK.');
  }

  if(!/\.apk$/i.test(file.name)){
    return alert('El archivo debe terminar en .apk');
  }

  if(file.size>10*1024*1024){
    return alert('La APK supera el limite OTA de 10 MB.');
  }

  if(!confirm(
    'Publicar esta APK?\n\n'+
    file.name+
    '\n\nEl sistema detectara automaticamente version y versionCode.'
  )){
    return;
  }

  try{
    if(info){
      info.innerHTML=
        '<b>Analizando APK...</b>'+
        '<br>Calculando SHA-256 local.';
    }

    const buffer=await file.arrayBuffer();
    const sha256=await otaSha256HexV1(buffer);

    if(info){
      info.innerHTML=
        '<b>SHA-256 local:</b> '+vf152Esc(sha256)+
        '<br><b>Subiendo APK...</b>'+
        '<br>Leyendo AndroidManifest.xml en el servidor.';
    }

    const apkBase64=otaArrayBufferToBase64V1(buffer);

    const r=await api('/api/apk/upload-auto-v2',{
      method:'POST',
      body:JSON.stringify({
        fileName:file.name,
        notes,
        mandatory,
        setMinimum,
        sha256,
        apkBase64
      })
    });

    if(!r?.ok){
      const detail=String(r?.detail||'');

      if(info){
        info.innerHTML=
          '<b style="color:#ef4444">No se pudo publicar.</b>'+
          '<br>'+vf152Esc(r?.message||'Error desconocido')+
          (detail?'<br><small>'+vf152Esc(detail)+'</small>':'');
      }

      return alert(
        (r?.message||'No se pudo publicar la APK')+
        (detail?'\n'+detail:'')
      );
    }

    const release=r.data||{};
    const detected=r.detected||{};

    if(
      String(release.sha256||'').toUpperCase()!==
      String(sha256).toUpperCase()
    ){
      if(info){
        info.innerHTML=
          '<b style="color:#ef4444">Error de integridad SHA-256.</b>';
      }
      return alert('El SHA-256 confirmado por el servidor es diferente.');
    }

    const version=document.getElementById('apkRelVersion');
    const code=document.getElementById('apkRelVersionCode');
    const url=document.getElementById('apkRelUrl');

    if(version){
      version.value=String(
        release.version||
        detected.versionName||
        ''
      );
    }

    if(code){
      code.value=String(
        release.versionCode||
        detected.versionCode||
        ''
      );
    }

    if(url){
      const path=String(release.url||'');
      url.value=/^https?:\/\//i.test(path)
        ? path
        : location.origin+path;
    }

    if(info){
      info.innerHTML=
        '<b style="color:#22c55e">APK publicada correctamente.</b>'+
        '<br><b>Paquete:</b> '+vf152Esc(
          release.packageName||
          detected.packageName||
          ''
        )+
        '<br><b>Version:</b> '+vf152Esc(
          release.version||
          detected.versionName||
          ''
        )+
        '<br><b>versionCode:</b> '+Number(
          release.versionCode||
          detected.versionCode||
          0
        )+
        '<br><b>SHA-256:</b> '+vf152Esc(
          release.sha256||
          sha256
        )+
        '<br><b>Almacenamiento:</b> PostgreSQL permanente';
    }

    alert(
      'APK publicada correctamente'+
      '\n\nVersion: '+String(release.version||detected.versionName||'')+
      '\nversionCode: '+String(release.versionCode||detected.versionCode||'')+
      '\nPaquete: '+String(release.packageName||detected.packageName||'')+
      '\nSHA-256: '+String(release.sha256||sha256)
    );

    await refresh();
  }catch(error){
    const message=String(
      error?.message||
      error||
      'Error'
    );

    if(info){
      info.innerHTML=
        '<b style="color:#ef4444">Error:</b> '+
        vf152Esc(message);
    }

    alert('No se pudo publicar la APK: '+message);
  }
}

window.otaUploadApkV1=otaUploadApkAutoV2;

if(typeof vf157AfterContentRender==='function'){
  const otaAutoV2After=vf157AfterContentRender;

  vf157AfterContentRender=function(pos){
    otaAutoV2After(pos);
    setTimeout(otaAutoV2PrepareUi,30);
  };
}

setTimeout(otaAutoV2PrepareUi,60);
// ==================== FIN LIZLOTTERY_OTA_AUTO_V2_ADMIN ====================

// ==================== LIZLOTTERY_OTA_INSPECT_V3_ADMIN ====================
const otaV3State={
  file:null,
  base64:'',
  sha256:'',
  metadata:null,
  busy:false
};

function otaV3Info(){
  return document.getElementById('otaUploadInfo');
}

function otaV3SetFields(metadata){
  const version=document.getElementById('apkRelVersion');
  const code=document.getElementById('apkRelVersionCode');
  const url=document.getElementById('apkRelUrl');

  if(version){
    version.readOnly=true;
    version.placeholder='Se detecta automaticamente';
    version.value=metadata?.versionName||metadata?.version||'';
  }

  if(code){
    code.readOnly=true;
    code.placeholder='Se detecta automaticamente';
    code.value=metadata?.versionCode||'';
  }

  if(url){
    url.readOnly=true;
    url.placeholder='Se genera automaticamente al publicar';
  }
}

function otaV3Reset(){
  otaV3State.file=null;
  otaV3State.base64='';
  otaV3State.sha256='';
  otaV3State.metadata=null;
  otaV3State.busy=false;

  otaV3SetFields(null);
}

async function otaV3InspectSelected(){
  const input=document.getElementById('apkRelFile');
  const file=input?.files?.[0];
  const info=otaV3Info();

  otaV3Reset();

  if(!file){
    if(info){
      info.innerHTML='Seleccione una APK para detectar sus datos.';
    }
    return;
  }

  if(!/\.apk$/i.test(file.name)){
    if(info){
      info.innerHTML=
        '<b style="color:#ef4444">Archivo no valido.</b>'+
        '<br>Debe seleccionar un archivo .apk';
    }
    return;
  }

  if(file.size>10*1024*1024){
    if(info){
      info.innerHTML=
        '<b style="color:#ef4444">APK demasiado grande.</b>';
    }
    return;
  }

  otaV3State.busy=true;
  otaV3State.file=file;

  try{
    if(info){
      info.innerHTML=
        '<b>Detectando datos de la APK...</b>'+
        '<br>Archivo: '+vf152Esc(file.name)+
        '<br>Tamano: '+(file.size/1024/1024).toFixed(2)+' MB';
    }

    const buffer=await file.arrayBuffer();
    const sha256=await otaSha256HexV1(buffer);
    const apkBase64=otaArrayBufferToBase64V1(buffer);

    otaV3State.base64=apkBase64;
    otaV3State.sha256=sha256;

    if(info){
      info.innerHTML+=
        '<br>Leyendo version y versionCode...';
    }

    const response=await api('/api/apk/inspect-v3',{
      method:'POST',
      body:JSON.stringify({
        fileName:file.name,
        sha256,
        apkBase64
      })
    });

    if(!response?.ok){
      otaV3State.metadata=null;

      if(info){
        info.innerHTML=
          '<b style="color:#ef4444">No se pudo leer la APK.</b>'+
          '<br>'+vf152Esc(response?.message||'Error desconocido');
      }

      return;
    }

    const metadata=response.data||{};

    if(
      String(metadata.sha256||'').toUpperCase()!==
      String(sha256).toUpperCase()
    ){
      otaV3State.metadata=null;

      if(info){
        info.innerHTML=
          '<b style="color:#ef4444">Error de integridad SHA-256.</b>';
      }

      return;
    }

    otaV3State.metadata=metadata;
    otaV3SetFields(metadata);

    const packageOk=metadata.packageValid===true;

    if(info){
      info.innerHTML=
        '<b style="color:'+(packageOk?'#22c55e':'#ef4444')+'">'+
        (packageOk?'APK reconocida correctamente.':'APK de otro sistema.')+
        '</b>'+
        '<br><b>Paquete:</b> '+vf152Esc(metadata.packageName||'')+
        '<br><b>Version:</b> '+vf152Esc(metadata.versionName||'')+
        '<br><b>versionCode:</b> '+Number(metadata.versionCode||0)+
        '<br><b>Tamano:</b> '+(Number(metadata.sizeBytes||file.size)/1024/1024).toFixed(2)+' MB'+
        '<br><b>SHA-256:</b> '+vf152Esc(metadata.sha256||sha256);
    }
  }catch(error){
    otaV3State.metadata=null;

    if(info){
      info.innerHTML=
        '<b style="color:#ef4444">Error inspeccionando APK.</b>'+
        '<br>'+vf152Esc(String(error?.message||error));
    }
  }finally{
    otaV3State.busy=false;
  }
}

async function otaV3Publish(){
  if(!isSuperAdmin()){
    return alert('Solo el administrador Master puede publicar APK.');
  }

  const input=document.getElementById('apkRelFile');
  const file=input?.files?.[0];
  const info=otaV3Info();

  if(!file){
    return alert('Seleccione primero la APK.');
  }

  if(
    !otaV3State.metadata ||
    otaV3State.file!==file
  ){
    await otaV3InspectSelected();
  }

  if(!otaV3State.metadata){
    return alert('La APK no pudo ser identificada. Revise el mensaje mostrado.');
  }

  if(otaV3State.metadata.packageValid!==true){
    return alert(
      'Esta APK no pertenece a LIZLOTTERY.\nPaquete: '+
      String(otaV3State.metadata.packageName||'')
    );
  }

  const notes=String(
    document.getElementById('apkRelNotes')?.value||''
  ).trim();

  const mandatory=!!document
    .getElementById('apkRelMandatory')
    ?.checked;

  const setMinimum=!!document
    .getElementById('apkSetMinVersion')
    ?.checked;

  const m=otaV3State.metadata;

  if(!confirm(
    'Publicar actualizacion?'+
    '\n\nVersion: '+m.versionName+
    '\nversionCode: '+m.versionCode+
    '\nPaquete: '+m.packageName+
    '\n\nContinuar?'
  )){
    return;
  }

  try{
    if(info){
      info.innerHTML=
        '<b>Publicando APK...</b>'+
        '<br>Version: '+vf152Esc(m.versionName)+
        '<br>versionCode: '+Number(m.versionCode)+
        '<br>Verificando nuevamente en el servidor.';
    }

    const response=await api('/api/apk/upload-v3',{
      method:'POST',
      body:JSON.stringify({
        fileName:file.name,
        notes,
        mandatory,
        setMinimum,
        sha256:otaV3State.sha256,
        apkBase64:otaV3State.base64
      })
    });

    if(!response?.ok){
      if(info){
        info.innerHTML=
          '<b style="color:#ef4444">No se pudo publicar.</b>'+
          '<br>'+vf152Esc(response?.message||'Error desconocido');
      }

      return alert(
        response?.message||
        'No se pudo publicar la APK'
      );
    }

    const release=response.data||{};

    if(
      String(release.sha256||'').toUpperCase()!==
      String(otaV3State.sha256).toUpperCase()
    ){
      if(info){
        info.innerHTML=
          '<b style="color:#ef4444">SHA-256 final diferente.</b>';
      }

      return alert('El SHA-256 final no coincide.');
    }

    const url=document.getElementById('apkRelUrl');

    if(url){
      const path=String(release.url||'');

      url.value=/^https?:\/\//i.test(path)
        ? path
        : location.origin+path;
    }

    otaV3SetFields({
      versionName:release.version,
      versionCode:release.versionCode
    });

    if(info){
      info.innerHTML=
        '<b style="color:#22c55e">APK publicada correctamente.</b>'+
        '<br><b>Version:</b> '+vf152Esc(release.version||'')+
        '<br><b>versionCode:</b> '+Number(release.versionCode||0)+
        '<br><b>Paquete:</b> '+vf152Esc(release.packageName||'')+
        '<br><b>SHA-256:</b> '+vf152Esc(release.sha256||'')+
        '<br><b>Almacenamiento:</b> PostgreSQL permanente';
    }

    alert(
      'APK publicada correctamente'+
      '\n\nVersion: '+String(release.version||'')+
      '\nversionCode: '+String(release.versionCode||'')+
      '\nPaquete: '+String(release.packageName||'')
    );

    await refresh();
  }catch(error){
    const message=String(error?.message||error||'Error');

    if(info){
      info.innerHTML=
        '<b style="color:#ef4444">Error publicando APK.</b>'+
        '<br>'+vf152Esc(message);
    }

    alert('No se pudo publicar la APK: '+message);
  }
}

function otaV3Bind(){
  const file=document.getElementById('apkRelFile');
  const version=document.getElementById('apkRelVersion');
  const code=document.getElementById('apkRelVersionCode');
  const url=document.getElementById('apkRelUrl');

  if(version) version.readOnly=true;
  if(code) code.readOnly=true;
  if(url) url.readOnly=true;

  if(file && !file.dataset.otaV3Bound){
    file.dataset.otaV3Bound='1';
    file.addEventListener('change',otaV3InspectSelected);
  }

  const manualPublish=document.querySelector(
    'button[onclick="publishApkRelease()"]'
  );

  if(manualPublish){
    manualPublish.style.display='none';
  }
}

window.otaUploadApkV1=otaV3Publish;
window.otaV3InspectSelected=otaV3InspectSelected;
window.otaV3Publish=otaV3Publish;

if(typeof vf157AfterContentRender==='function'){
  const otaV3OldAfter=vf157AfterContentRender;

  vf157AfterContentRender=function(pos){
    otaV3OldAfter(pos);
    setTimeout(otaV3Bind,25);
  };
}

setTimeout(otaV3Bind,50);
// ==================== FIN LIZLOTTERY_OTA_INSPECT_V3_ADMIN ====================

// ==================== LIZLOTTERY_FUENTES_DEFINITIVO_HF72 ====================
(()=>{
  let saveBusy=false,compareBusy=false;
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");

  function status(kind,msg){
    let h=document.getElementById('vf193Status');
    if(!h){
      const url=document.getElementById('fsurl'),card=url?.closest('.card');
      if(!card)return;
      h=document.createElement('div');h.id='vf193Status';card.appendChild(h);
    }
    h.className='vf193-status '+kind;h.innerHTML=msg;
  }

  async function getSources(){
    const r=await api('/api/result-sources?_='+Date.now());
    return r?.ok?{ok:true,data:Array.isArray(r.data)?r.data:[]}:{ok:false,message:r?.message||'No se pudieron leer las fuentes.',data:[]};
  }

  async function saveSourceDef(){
    if(saveBusy)return;
    const draft=vf183ReadSource('fs');
    const err=vf183ValidateSourceDraft(draft);
    if(err){status('bad','<b>No se guardo.</b> '+esc(err));alert(err);return}
    saveBusy=true;
    status('working','<b>Guardando...</b> No se limpiara el formulario hasta confirmar.');
    try{
      const before=await getSources();
      if(!before.ok){status('bad','<b>No se guardo.</b> '+esc(before.message));return}
      const ids=new Set(before.data.map(x=>String(x.id)));
      const r=await api('/api/result-sources',{method:'POST',body:JSON.stringify(draft)});
      if(!r?.ok){status('bad','<b>No se guardo.</b> '+esc(r?.message||'Servidor rechazo la fuente.')+'<br><small>Lo escrito permanece intacto.</small>');return}
      const after=await getSources();
      if(!after.ok){status('bad','<b>Se recibio respuesta, pero no se pudo verificar.</b> '+esc(after.message));return}
      const rid=String(r?.data?.id||r?.source?.id||'');
      const created=rid?after.data.find(x=>String(x.id)===rid):after.data.find(x=>!ids.has(String(x.id)));
      if(!created){status('bad','<b>No se pudo confirmar la nueva fuente.</b> El formulario queda intacto.');return}
      state.data ||= {};state.data.resultSources=after.data;
      state.vf192NewDraft=null;state.vf192SourceEditing=false;state.vf192RenderSkipped=false;state.vf192ForceRender=true;
      await refresh();
      setTimeout(()=>status('ok','<b>Fuente guardada y verificada.</b> '+esc(created.name||'Fuente')+' - ID '+esc(created.id)+'<br><small>Total: <b>'+after.data.length+'</b>. Puedes agregar otra inmediatamente, incluso con la misma URL.</small>'),80);
    }catch(e){status('bad','<b>No se guardo.</b> '+esc(e?.message||e)+'<br><small>Lo escrito permanece intacto.</small>')}
    finally{saveBusy=false}
  }

  async function post(path,data,timeoutMs){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeoutMs);
    const headers={'Content-Type':'application/json','Cache-Control':'no-cache'};
    if(typeof token!=='undefined'&&token)headers.Authorization='Bearer '+token;
    try{
      const res=await fetch(path,{method:'POST',cache:'no-store',headers,body:JSON.stringify(data||{}),signal:ctrl.signal});
      let j={};try{j=await res.json()}catch{}
      if(!res.ok)return {ok:false,status:res.status,message:j?.message||('Error '+res.status),...j};
      return j;
    }catch(e){return {ok:false,message:e?.name==='AbortError'?'La lectura tardo demasiado. Reintenta; no se perdio ninguna fuente.':String(e?.message||e)}}
    finally{clearTimeout(timer)}
  }

  function candidate(c){
    const nums=[c?.first,c?.second,c?.third,c?.fourth].filter(x=>String(x??'').trim()!=='');
    return `<div class="vf193-result"><div><b>${esc(c?.lottery||c?.lotteryId||'Loteria')}</b><small>${esc(c?.date||'')} ${esc(c?.drawTime||c?.drawName||'')}</small></div><strong>${nums.map(esc).join(' ')||'-'}</strong></div>`;
  }

  function renderCompare(data){
    const host=document.getElementById('vf190CompareHost');if(!host)return;
    const sources=Array.isArray(data?.sources)?data.sources:[],groups=Array.isArray(data?.groups)?data.groups:[],s=data?.summary||{};
    const cards=sources.map(x=>{
      const cs=Array.isArray(x?.candidates)?x.candidates:[],rej=Array.isArray(x?.rejected)?x.rejected:[];
      return `<article class="vf193-source ${x?.ok?'ok':'bad'}"><div class="vf193-head"><div><b>${esc(x?.sourceName||'Fuente')}</b><small>${esc(x?.url||'')}</small></div><span>${x?.ok?'OK':'ERROR'} - ${Number(x?.durationMs||0)} ms</span></div><p class="small">${esc(x?.message||'')}</p><div class="vf193-count">Resultados detectados: <b>${cs.length}</b></div><div class="vf193-results">${cs.map(candidate).join('')||'<div class="vf193-empty">Sin resultados detectables.</div>'}</div>${rej.length?`<details><summary>Datos rechazados (${rej.length})</summary><div class="vf193-rejected">${rej.map(r=>`<p class="small">${esc(r?.reason||'Dato rechazado')}</p>`).join('')}</div></details>`:''}</article>`;
    }).join('');
    const matrix=groups.map(g=>`<article class="vf193-group ${g?.agreement==='FULL'?'agree':'different'}"><div class="vf193-head"><div><b>${esc(g?.lottery||g?.lotteryId||'Loteria')}</b><small>${esc(g?.date||'')} ${esc(g?.drawTime||g?.drawName||'')}</small></div><span>${g?.agreement==='FULL'?'COINCIDEN':'DIFERENCIA'}</span></div>${(g?.variants||[]).map(v=>`<div class="vf193-variant"><strong>${esc(v?.first||'-')} ${esc(v?.second||'-')} ${esc(v?.third||'-')}</strong><span>${Number(v?.count||0)} fuente(s): ${esc((v?.sourceNames||[]).join(' + '))}</span></div>`).join('')}</article>`).join('');
    host.innerHTML=`<div class="vf193-summary"><span>Seleccionadas <b>${sources.length}</b></span><span>Leidas <b>${Number(s.readable||0)}</b></span><span>Con resultados <b>${Number(s.withResults||0)}</b></span><span>Coincidencias <b>${Number(s.fullAgreements||0)}</b></span><span>Diferencias <b>${Number(s.differences||0)}</b></span></div><h3>Resultados encontrados ahora</h3><div class="vf193-grid">${cards||'<div class="vf193-empty">No hay fuentes.</div>'}</div><h3>Comparacion entre fuentes</h3><div class="vf193-grid">${matrix||'<div class="vf193-empty">No hay resultados comparables. Revisa arriba cada fuente.</div>'}</div>`;
  }

  async function compareDef(){
    if(compareBusy)return;
    const host=document.getElementById('vf190CompareHost');if(!host)return;
    let ids=[...document.querySelectorAll('.vf190-source-check:checked')].map(x=>String(x.value||'')).filter(Boolean);
    if(!ids.length)ids=(state.data?.resultSources||[]).map(x=>String(x.id||'')).filter(Boolean);
    if(!ids.length){host.innerHTML='<div class="vf193-empty">Agrega al menos una fuente.</div>';return}
    compareBusy=true;
    host.innerHTML=`<div class="vf193-loading"><b>Leyendo ${ids.length} fuente(s)...</b><p class="small">Se procesaran todas; ya no existe el limite de 12.</p></div>`;
    try{
      const batches=Math.max(1,Math.ceil(ids.length/4));
      const r=await post('/api/result-sources/compare-fast',{sourceIds:ids},Math.min(180000,Math.max(30000,batches*12000)));
      if(!r?.ok){host.innerHTML=`<div class="vf193-error"><b>No se pudo comparar.</b><p>${esc(r?.message||'Error')}</p><button class="btn" onclick="vf192ManualCompare()">Reintentar</button></div>`;return}
      renderCompare(r);
    }finally{compareBusy=false}
  }

  window.vf190SaveNewDraft=saveSourceDef;
  window.saveSource=saveSourceDef;
  window.vf192ManualCompare=compareDef;
  window.vf193ManualCompare=compareDef;

  const style=document.createElement('style');style.id='vf193-fuentes-style';style.textContent=`
  .vf193-status,.vf193-empty,.vf193-error,.vf193-loading,.vf193-source,.vf193-group{padding:11px;border:1px solid var(--vf-admin-border);border-radius:12px;background:var(--vf-ui-surface-1)}
  .vf193-status{margin-top:10px}.vf193-status.ok,.vf193-source.ok,.vf193-group.agree{border-color:#22c55e}.vf193-status.bad,.vf193-source.bad{border-color:#ef4444}.vf193-group.different{border-color:#f59e0b}
  .vf193-summary{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.vf193-summary span,.vf193-count{padding:7px 9px;border:1px solid var(--vf-admin-border);border-radius:9px;background:var(--vf-ui-surface-3)}
  .vf193-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:10px}.vf193-head,.vf193-result,.vf193-variant{display:flex;justify-content:space-between;gap:10px;align-items:center}.vf193-head>div,.vf193-result>div{display:flex;flex-direction:column;min-width:0}.vf193-head small{overflow-wrap:anywhere}
  .vf193-results{max-height:520px;overflow:auto;margin-top:8px}.vf193-result,.vf193-variant{padding:8px 0;border-bottom:1px solid var(--vf-admin-border)}.vf193-result strong,.vf193-variant strong{font-size:19px;letter-spacing:1px;white-space:nowrap}.vf193-rejected{max-height:220px;overflow:auto}
  @media(max-width:760px){.vf193-head,.vf193-result,.vf193-variant{align-items:flex-start;flex-direction:column}}`;
  if(!document.getElementById(style.id))document.head.appendChild(style);
})();
// ==================== FIN LIZLOTTERY_FUENTES_DEFINITIVO_HF72 ====================
// ==================== LIZLOTTERY_FUENTES_API_HF74 ====================
(()=>{
  const vf194DefaultsBase=vf183SourceDefaults;
  const vf194EditorBase=vf183SourceEditorHtml;
  const vf194ReadBase=vf183ReadSource;
  const vf194ValidateBase=vf183ValidateSourceDraft;
  const vf194ApplyDefaultsBase=vf183ApplySourceDefaults;

  vf183SourceDefaults=function(type){
    const t=String(type||'json').toLowerCase();

    if(t==='api-json'){
      return {
        rowsPath:'resultados|results|data|items|draws',
        rowSelector:'',
        lottery:'lottery|loteria|lotteryName|nombreLoteria|sorteo_nombre|name',
        date:'date|fecha|drawDate',
        time:'time|hora|drawTime|sorteo_hora',
        first:'first|primero|numero1|number1|n1|numeros[0]|numbers[0]',
        second:'second|segundo|numero2|number2|n2|numeros[1]|numbers[1]',
        third:'third|tercero|numero3|number3|n3|numeros[2]|numbers[2]',
        drawName:'drawName|sorteo_nombre|sorteo|draw'
      };
    }

    return vf194DefaultsBase(type);
  };

  function vf194ApiPanel(prefix,isApi){
    return `<div id="${prefix}apiPanel" class="vf194-api-panel" style="${isApi?'':'display:none'}">
      <div>
        <b>API JSON</b>
        <small>Consulta GET desde el servidor. Configure la ruta del arreglo y los campos que trae el JSON.</small>
      </div>
      <div class="vf194-api-actions">
        <span class="vf194-api-chip">GET</span>
        <span class="vf194-api-chip">JSON</span>
        <span class="vf194-api-chip">AUTO-SYNC</span>
        <button type="button" class="btn ghost smallbtn" onclick="vf194TestApi('${prefix}')">Probar API</button>
      </div>
      <small class="vf194-api-note">HF74 admite APIs JSON publicas sin token. Si la API exige API Key/Bearer, no coloque la clave en la URL; se agregara autenticacion segura por encabezado en una fase separada.</small>
    </div>`;
  }

  vf183SourceEditorHtml=function(prefix,s={},lotteries=[]){
    const type=String(s?.type||'json').toLowerCase();
    const isApi=type==='api-json';
    let html=vf194EditorBase(prefix,s,lotteries);

    if(!html.includes('value="api-json"')){
      html=html.replace(
        /<option value="json"[^>]*>JSON<\/option>/,
        `<option value="api-json" ${isApi?'selected':''}>API JSON</option>$&`
      );
    }

    html=html.replace(
      '</div><details ',
      `</div>${vf194ApiPanel(prefix,isApi)}<details `
    );

    if(isApi){
      html=html
        .replace('Configurar cómo leer esta página','Configurar respuesta JSON de la API')
        .replace('Ruta de filas JSON','Ruta del arreglo JSON')
        .replace('Selector/fila HTML o XML','Selector HTML/XML (no usado por API)')
        .replace('URL<input','Endpoint API<input');
    }

    return html;
  };

  window.vf194UpdateApiUi=function(prefix){
    const type=String(document.getElementById(prefix+'type')?.value||'').toLowerCase();
    const panel=document.getElementById(prefix+'apiPanel');
    if(panel)panel.style.display=type==='api-json'?'':'none';
  };

  vf183ApplySourceDefaults=function(prefix){
    vf194ApplyDefaultsBase(prefix);
    vf194UpdateApiUi(prefix);
  };

  vf183ReadSource=function(prefix){
    const draft=vf194ReadBase(prefix);
    const selected=String(document.getElementById(prefix+'type')?.value||draft.type||'json').toLowerCase();

    if(selected==='api-json'){
      draft.type='api-json';
      draft.apiMode=true;
      draft.simpleMode=false;
    }

    return draft;
  };

  vf183ValidateSourceDraft=function(draft){
    const d=draft||{};

    if(String(d.type||'').toLowerCase()==='api-json'){
      if(!String(d.name||'').trim())return 'Escriba el nombre de la API';
      if(!/^https?:\/\//i.test(String(d.url||'').trim()))return 'La API necesita un endpoint http:// o https://';
      if(!String(d.mapping?.first||'').trim())return 'Indique el campo del primer numero de la API';
      if(!String(d.mapping?.date||'').trim()&&!d.validation?.allowServerDateFallback)return 'Indique el campo fecha o active la fecha del servidor';
      return '';
    }

    return vf194ValidateBase(draft);
  };

  window.vf194TestApi=async function(prefix){
    const draft=vf183ReadSource(prefix);

    if(String(draft.type||'').toLowerCase()!=='api-json'){
      return alert('Seleccione Tipo: API JSON.');
    }

    const err=vf183ValidateSourceDraft(draft);
    if(err)return alert(err);

    const button=document.activeElement;
    const oldText=button?.textContent||'';

    try{
      if(button&&button.tagName==='BUTTON'){
        button.disabled=true;
        button.textContent='Probando...';
      }

      const r=await api('/api/result-sources/test',{
        method:'POST',
        body:JSON.stringify(draft)
      });

      if(!r?.ok){
        return alert(r?.message||'No se pudo probar la API');
      }

      const candidates=Array.isArray(r.candidates)?r.candidates:[];
      const rejected=Array.isArray(r.rejected)?r.rejected:[];
      const sample=candidates.slice(0,3).map(x=>{
        const nums=[x.first,x.second,x.third].filter(Boolean).join(' - ');
        return `${x.lottery||x.lotteryId||'Loteria'}: ${nums}`;
      });

      alert(
        `API conectada correctamente\n`+
        `HTTP: ${Number(r.status||200)}\n`+
        `Tipo: ${r.contentType||'application/json'}\n`+
        `Filas: ${Number(r.totalRows||0)}\n`+
        `Validos: ${candidates.length}\n`+
        `Bloqueados: ${rejected.length}`+
        (sample.length?`\n\nEjemplo:\n${sample.join('\n')}`:'')
      );
    }finally{
      if(button&&button.tagName==='BUTTON'){
        button.disabled=false;
        button.textContent=oldText;
      }
    }
  };

  const style=document.createElement('style');
  style.id='vf194-fuentes-api-style';
  style.textContent=`
    .vf194-api-panel{
      margin:10px 0 2px;
      padding:11px 12px;
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:12px;
      flex-wrap:wrap;
      border:1px solid #3b82f6;
      border-radius:12px;
      background:color-mix(in srgb,var(--vf-ui-surface-1) 88%,#2563eb 12%);
    }
    .vf194-api-panel>div:first-child{display:flex;flex-direction:column;gap:2px}
    .vf194-api-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    .vf194-api-chip{
      padding:4px 7px;
      border:1px solid var(--vf-admin-border);
      border-radius:999px;
      font-size:11px;
      font-weight:700;
    }
    .vf194-api-note{width:100%;opacity:.78}
  `;
  if(!document.getElementById(style.id))document.head.appendChild(style);
})();
// ==================== FIN LIZLOTTERY_FUENTES_API_HF74 ====================

// ==================== LIZLOTTERY_RESULT_HUB_HF75_UI ====================
(()=>{
  window.vf196SyncSelectedResultDates=async function(rawDates){
    const dates=[...new Set(
      (Array.isArray(rawDates)?rawDates:[rawDates])
        .map(value=>String(value||'').trim().slice(0,10))
        .filter(value=>/^\d{4}-\d{2}-\d{2}$/.test(value))
    )].slice(0,31);

    state.resultFilterDates=dates;

    if(!dates.length){
      state.vf196DateSyncStatus='';
      render();
      return;
    }

    if(state.vf196DateSyncing){
      state.vf196PendingDates=dates;
      state.vf196DateSyncStatus='Esperando sincronización anterior...';
      render();
      return;
    }

    state.vf196DateSyncing=true;
    state.vf196DateSyncStatus='Sincronizando '+(dates.length===1?dates[0]:dates.length+' fechas')+'...';
    render();

    try{
      const r=await api('/api/results/sync-dates',{
        method:'POST',
        body:JSON.stringify({dates})
      });

      if(!r?.ok){
        state.vf196DateSyncStatus='Error: '+String(r?.message||r?.sync?.error||'No se pudo sincronizar');
        render();
        alert(state.vf196DateSyncStatus);
        return;
      }

      const x=r.sync||{};
      state.vf196DateSyncStatus=
        'Sincronizado · reconocidos '+Number(x.recognized||0)+
        ' · nuevos '+Number(x.imported||0)+
        ' · revisión '+Number(x.conflicts||0);

      await refresh();

      state.resultFilterDates=dates;
      render();
    }catch(error){
      state.vf196DateSyncStatus='Error de sincronización';
      render();
      alert('No se pudo sincronizar la fecha: '+String(error?.message||error));
    }finally{
      state.vf196DateSyncing=false;

      const pending=state.vf196PendingDates;
      state.vf196PendingDates=null;

      if(Array.isArray(pending)&&pending.join('|')!==dates.join('|')){
        setTimeout(()=>vf196SyncSelectedResultDates(pending),0);
      }
    }
  };

  window.vf196ResultDatesChanged=function(input){
    const dates=MultiDatePicker.getDates(input);
    vf196SyncSelectedResultDates(dates);
  };

  window.vf196SetResultDates=function(dates){
    vf196SyncSelectedResultDates(dates);
  };

  resultFilterBarHtml=function(){
    const today=adminToday();
    const dates=state.resultFilterDates!==undefined
      ? state.resultFilterDates
      : [today];

    const yesterdayDate=new Date();
    yesterdayDate.setDate(yesterdayDate.getDate()-1);
    const yesterday=yesterdayDate.toISOString().slice(0,10);

    const status=String(state.vf196DateSyncStatus||'');

    return `<div class="card row" style="align-items:flex-end;gap:8px;flex-wrap:wrap">
      <div>
        <div class="small">Buscar resultados por fecha</div>
        <input
          id="resFilterDate"
          class="inp multi-date"
          type="date"
          data-multi-date
          value="${dates.join(',')}"
          placeholder="Desde — Hasta"
          onchange="vf196ResultDatesChanged(this)">
      </div>

      <button class="btn ghost" onclick="vf196SetResultDates(['${today}'])">Hoy</button>
      <button class="btn ghost" onclick="vf196SetResultDates(['${yesterday}'])">Ayer</button>
      <button class="btn ghost" onclick="state.resultFilterDates=[];state.vf196DateSyncStatus='';render()">Todas las fechas</button>

      <span class="small">
        ${dates.length
          ? (dates.length===1?'Mostrando: '+dates[0]:'Rango: '+dates.length+' días')
          : 'Sin filtro de fecha'}
      </span>

      ${status
        ? `<span class="small" style="color:#38bdf8"><b>${vf152Esc(status)}</b></span>`
        : ''}

      <span class="small" style="width:100%;opacity:.8">
        Al cambiar la fecha, LIZLOTTERY consulta automáticamente las fuentes activas.
        LIZ Result Hub usa su JSON validado para la fecha seleccionada.
      </span>
    </div>`;
  };

  const vf196SourcesHtmlBase=vf183SourcesHtml;
  vf183SourcesHtml=function(d){
    let html=vf196SourcesHtmlBase(d);

    const hub=(d.resultSources||[]).find(source=>
      String(source?.systemKey||'').toLowerCase()==='liz-result-hub'||
      String(source?.url||'').includes('liz-result-hub.onrender.com/compartir/resultados.json')
    );

    const card=`<div class="card" style="border-color:#38bdf8">
      <h2 style="margin-top:0">🔗 LIZ Result Hub</h2>
      <p>
        <b>${hub&&hub.active?'🟢 Conectado como fuente':'🟡 Fuente pendiente'}</b>
      </p>
      <p class="small">
        JSON validado:
        <code>https://liz-result-hub.onrender.com/compartir/resultados.json?date={date}</code>
      </p>
      <p class="small">
        La fecha se sustituye automáticamente por el día seleccionado.
        La IP privada 10.x.x.x no se utiliza desde Render.
      </p>
    </div>`;

    const h1End=html.indexOf('</h1>');
    if(h1End>=0){
      html=html.slice(0,h1End+5)+card+html.slice(h1End+5);
    }

    return html;
  };
})();
// ==================== FIN LIZLOTTERY_RESULT_HUB_HF75_UI ====================
