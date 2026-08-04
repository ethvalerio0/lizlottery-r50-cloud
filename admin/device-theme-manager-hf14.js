// LIZLOTTERY_DEVICE_THEME_MANAGER_HF19
// HF19_LIVE_DEVICE_DESIGN_EDIT
(()=>{
  'use strict';
  const SAFE_ID='apk-safe-base';
  const state={loaded:false,loading:false,data:null,editId:'',previewId:''};
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const api=(path,options={})=>window.api(path,options);
  const post=(path,body)=>api(path,{method:'POST',body:JSON.stringify(body||{})});

  function rows(name){
    const value=window.state?.data?.[name];
    return Array.isArray(value)?value:[];
  }
  function subadmins(){
    const roles=rows('roles');
    const roleName=id=>String(roles.find(r=>Number(r.id)===Number(id))?.name||'').toLowerCase();
    return rows('users').filter(u=>Number(u.roleId)===3||roleName(u.roleId).includes('subadmin'));
  }
  function designs(){return Array.isArray(state.data?.designs)?state.data.designs:[]}
  function assignments(){return state.data?.assignments||{defaultDesignId:SAFE_ID,byDeviceCode:{},byBranchId:{},bySubadminId:{}}}
  function byId(id){return designs().find(item=>String(item.id)===String(id))}
  function activeIds(){
    const a=assignments();
    return new Set([a.defaultDesignId,...Object.values(a.byDeviceCode||{}),...Object.values(a.byBranchId||{}),...Object.values(a.bySubadminId||{})].map(String));
  }
  function swatches(item){
    return ['bg','panel','panel2','primary','key','text'].map(key=>`<i title="${esc(key)}" style="background:${esc(item[key])}"></i>`).join('');
  }
  function preview(item){
    const t=item||byId(state.previewId)||byId(assignments().defaultDesignId)||byId(SAFE_ID)||{};
    return `<div class="liz14-device-preview" style="--d-bg:${esc(t.bg||'#07131F')};--d-panel:${esc(t.panel||'#102638')};--d-panel2:${esc(t.panel2||'#17384E')};--d-primary:${esc(t.primary||'#19A7CE')};--d-text:${esc(t.text||'#F7FBFD')};--d-muted:${esc(t.muted||'#A8BBC8')};--d-key:${esc(t.key||'#1B4058')};--d-danger:${esc(t.danger||'#B73B4D')};--d-line:${esc(t.line||'#36586E')}">
      <div class="liz14-device-top"><b>LIZ LOTERÍAS</b><span>8:35 PM</span></div>
      <div class="liz14-device-fields"><span>NÚMERO</span><b>25</b><span>MONTO</span><b>100</b></div>
      <div class="liz14-device-ticket"><strong>TICKET</strong><small>Nacional · 25 · RD$100</small><small>Leidsa · 25 · RD$100</small></div>
      <div class="liz14-device-keys">${['1','2','3','4','5','6','7','8','9','0','LIMPIAR','IMPRIMIR'].map(v=>`<button class="${v==='IMPRIMIR'?'primary':v==='LIMPIAR'?'danger':''}" type="button">${v}</button>`).join('')}</div>
    </div>`;
  }
  function card(item){
    const active=activeIds().has(String(item.id));
    const archived=item.archived===true||item.enabled===false;
    const safe=item.protected===true||String(item.id)===SAFE_ID;
    const assigned=[...activeIds()].filter(id=>id===String(item.id)).length;
    let actions='';
    if(archived){
      actions=`<button class="btn smallbtn" type="button" onclick="liz14Restore('${esc(item.id)}')">Restaurar</button>${!item.builtIn?`<button class="btn smallbtn danger" type="button" onclick="liz14Delete('${esc(item.id)}')">Eliminar definitivamente</button>`:''}`;
    }else{
      actions=`<button class="btn ghost smallbtn" type="button" onclick="liz14Preview('${esc(item.id)}')">Vista previa</button>
      ${!active?`<button class="btn smallbtn" type="button" onclick="liz14AssignDefault('${esc(item.id)}')">Aplicar a todos</button>`:''}
      ${!safe?`<button class="btn ghost smallbtn" type="button" onclick="liz14Duplicate('${esc(item.id)}')">Duplicar</button>`:''}
      ${!item.builtIn&&!safe?`<button class="btn ghost smallbtn" type="button" onclick="liz14Edit('${esc(item.id)}')">Editar</button>`:''}
      ${!safe&&!active?`<button class="btn danger smallbtn" type="button" onclick="liz14Archive('${esc(item.id)}')">${item.builtIn?'Retirar':'Eliminar'}</button>`:''}`;
    }
    return `<article class="card liz14-device-card ${active?'is-active':''} ${archived?'is-archived':''}">
      <div class="liz14-device-card-head"><div><h3>${esc(item.name)}</h3><small>${safe?'BASE PROTEGIDA':item.builtIn?'NUEVO LIZ':'PERSONALIZADO'}</small></div><div>${active?'<span class="liz14-badge">ASIGNADO</span>':''}</div></div>
      <div class="liz14-swatches">${swatches(item)}</div>
      <div class="liz14-device-actions">${actions}</div>
    </article>`;
  }
  function optionList(selected){
    return designs().filter(d=>!d.archived&&d.enabled!==false).map(d=>`<option value="${esc(d.id)}" ${String(d.id)===String(selected)?'selected':''}>${esc(d.name)}</option>`).join('');
  }
  function assignmentPanel(){
    const a=assignments();
    const deviceRows=rows('devices').slice().sort((x,y)=>String(x.code||'').localeCompare(String(y.code||''),'es'));
    const branchRows=rows('branches').slice().sort((x,y)=>String(x.name||'').localeCompare(String(y.name||''),'es'));
    const subRows=subadmins().slice().sort((x,y)=>String(x.name||x.username||'').localeCompare(String(y.name||y.username||''),'es'));
    return `<section class="card">
      <h2>Asignar diseño a dispositivos</h2>
      <p class="small">Prioridad: dispositivo específico, banca, subadministrador y finalmente diseño general.</p>
      <div class="liz14-assignment-grid">
        <label>Diseño general<select id="liz14Default" class="inp">${optionList(a.defaultDesignId)}</select></label>
        <button class="btn" type="button" onclick="liz14AssignDefault(document.getElementById('liz14Default').value)">Aplicar general</button>
        <label>Dispositivo<select id="liz14Device" class="inp">${deviceRows.map(d=>`<option value="${esc(d.code||d.deviceCode||'')}">${esc(d.code||d.deviceCode||'Sin código')} · ${esc(d.name||d.model||'Dispositivo')}</option>`).join('')}</select></label>
        <label>Diseño<select id="liz14DeviceTheme" class="inp">${optionList('')}</select></label>
        <button class="btn ghost" type="button" onclick="liz14AssignTarget('device')">Asignar dispositivo</button>
        <label>Banca<select id="liz14Branch" class="inp">${branchRows.map(b=>`<option value="${Number(b.id)}">${esc(b.name||('Banca '+b.id))}</option>`).join('')}</select></label>
        <label>Diseño<select id="liz14BranchTheme" class="inp">${optionList('')}</select></label>
        <button class="btn ghost" type="button" onclick="liz14AssignTarget('branch')">Asignar banca</button>
        <label>Subadministrador<select id="liz14Subadmin" class="inp">${subRows.map(u=>`<option value="${Number(u.id)}">${esc(u.name||u.username)}</option>`).join('')}</select></label>
        <label>Diseño<select id="liz14SubadminTheme" class="inp">${optionList('')}</select></label>
        <button class="btn ghost" type="button" onclick="liz14AssignTarget('subadmin')">Asignar subadministrador</button>
      </div>
    </section>`;
  }
  function field(label,id,key,item){
    return `<label>${label}<input id="${id}" class="inp" type="color" value="${esc(item[key])}"></label>`;
  }
  function form(){
    const current=byId(state.editId);
    const item=current||{name:'Nuevo diseño APK',bg:'#07131F',panel:'#102638',panel2:'#17384E',primary:'#19A7CE',text:'#F7FBFD',muted:'#A8BBC8',key:'#1B4058',danger:'#B73B4D',line:'#36586E',radius:12,buttonRadius:10};
    return `<section class="card"><div class="liz14-device-card-head"><div><h2>${current?'Editar diseño APK':'Crear nuevo diseño APK'}</h2><p class="small">Tema nativo, sin animaciones ni recursos pesados.</p></div>${current?'<button class="btn ghost smallbtn" type="button" onclick="liz14New()">Nuevo</button>':''}</div>
      <div class="liz14-form-grid">
        <label>Nombre<input id="liz14Name" class="inp" value="${esc(item.name)}"></label>
        ${field('Fondo','liz14Bg','bg',item)}${field('Panel','liz14Panel','panel',item)}${field('Panel secundario','liz14Panel2','panel2',item)}
        ${field('Principal','liz14Primary','primary',item)}${field('Texto','liz14Text','text',item)}${field('Texto suave','liz14Muted','muted',item)}
        ${field('Teclas','liz14Key','key',item)}${field('Peligro','liz14Danger','danger',item)}${field('Bordes','liz14Line','line',item)}
        <label>Radio tarjetas<input id="liz14Radius" class="inp" type="number" min="4" max="24" value="${Number(item.radius||12)}"></label>
        <label>Radio botones<input id="liz14ButtonRadius" class="inp" type="number" min="3" max="22" value="${Number(item.buttonRadius||10)}"></label>
      </div>
      <div class="liz14-device-actions"><button class="btn" type="button" onclick="liz14Save('${esc(current?.id||'')}')">${current?'Guardar cambios':'Crear diseño'}</button><button class="btn ghost" type="button" onclick="liz14PreviewForm()">Vista previa</button></div>
    </section>`;
  }
  function html(){
    if(!state.loaded){
      return `<section class="card liz14-loading"><h2>Diseños de dispositivos / APK</h2><p>Cargando diseños nativos…</p><button class="btn" type="button" onclick="liz14Reload()">Volver a cargar</button></section>`;
    }
    const active=designs().filter(d=>!d.archived);
    const archived=designs().filter(d=>d.archived);
    return `<div class="liz14-device-manager">
      <section class="card liz14-device-hero"><div><h1>Diseños de dispositivos / APK</h1><p>Estos diseños sí se aplican en la Sunmi y son independientes de los diseños web.</p></div><div class="liz14-device-status"><span>${active.length} disponibles</span><span>${archived.length} retirados</span><span>Sin animaciones</span><span>Sin cerrar sesión</span></div></section>
      <section class="liz14-preview-layout"><div><h2>Nuevos diseños creados por LIZ</h2><div class="liz14-device-grid">${active.map(card).join('')}</div></div><div class="liz14-preview-sticky"><h3>Vista previa Sunmi</h3>${preview()}</div></section>
      ${assignmentPanel()}
      ${form()}
      ${archived.length?`<details class="card"><summary><b>Diseños retirados (${archived.length})</b></summary><div class="liz14-device-grid" style="margin-top:12px">${archived.map(card).join('')}</div></details>`:''}
      <section class="card"><h2>Eliminar diseños APK anteriores</h2><p class="small">Retira las paletas antiguas que no se aplicaban correctamente. La Base APK Segura siempre permanece disponible.</p><button class="btn danger" type="button" onclick="liz14RemoveLegacy()">Eliminar diseños antiguos</button></section>
    </div>`;
  }
  function readForm(){
    const val=id=>document.getElementById(id)?.value||'';
    return {name:val('liz14Name'),bg:val('liz14Bg'),panel:val('liz14Panel'),panel2:val('liz14Panel2'),primary:val('liz14Primary'),text:val('liz14Text'),muted:val('liz14Muted'),key:val('liz14Key'),danger:val('liz14Danger'),line:val('liz14Line'),radius:Number(val('liz14Radius')||12),buttonRadius:Number(val('liz14ButtonRadius')||10)};
  }
  function upsertDeviceDesignLocal(item){
    if(!item||!item.id)return;
    state.data=state.data||{};
    const list=Array.isArray(state.data.designs)?state.data.designs:[];
    const index=list.findIndex(row=>String(row?.id||'')===String(item.id));
    if(index>=0)list[index]={...list[index],...item};
    else list.push({...item});
    state.data.designs=list;
    state.loaded=true;
  }
  function removeDeviceDesignLocal(id){
    state.data=state.data||{};
    state.data.designs=designs().filter(row=>String(row?.id||'')!==String(id||''));
    state.loaded=true;
  }
  function renderDeviceManagerImmediate(options={}){
    const current=document.querySelector('.liz14-device-manager');
    const loading=document.querySelector('.liz14-loading');
    const markup=html();
    if(current)current.outerHTML=markup;
    else if(loading)loading.outerHTML=markup;
    else if(window.state?.tab==='diseno')rerender();
    queueMicrotask(()=>{
      if(options.scrollToForm){
        const form=document.getElementById('liz14Name');
        if(form){
          form.scrollIntoView({block:'center',behavior:'auto'});
          if(options.focus!==false)form.focus({preventScroll:true});
        }
      }
    });
  }
  async function confirmDeviceStateInBackground(){
    try{
      await load(true);
      renderDeviceManagerImmediate();
    }catch(error){
      console.warn('HF19: no se pudo confirmar diseños APK',error);
    }
  }

  async function load(force=false){
    if(state.loading)return;
    if(state.loaded&&!force)return;
    state.loading=true;
    try{
      const r=await api('/api/device-designs?_='+Date.now());
      if(r?.ok){state.data=r.data;state.loaded=true}
    }finally{state.loading=false}
  }
  function rerender(){
    if(window.state?.tab==='diseno')window.render?.();
  }
  window.vf183PosDesignTemplate=function(){queueMicrotask(()=>load(false).then(rerender));return html()};
  try{vf183PosDesignTemplate=window.vf183PosDesignTemplate}catch{}
  window.liz14Reload=async()=>{await load(true);renderDeviceManagerImmediate()};
  window.liz14Preview=id=>{state.previewId=String(id);renderDeviceManagerImmediate()};
  window.liz14Edit=id=>{state.editId=String(id);renderDeviceManagerImmediate({scrollToForm:true})};
  window.liz14New=()=>{state.editId='';renderDeviceManagerImmediate({scrollToForm:true})};
  window.liz14PreviewForm=()=>{const temp={id:'preview',...readForm()};state.data={...(state.data||{}),designs:[...designs().filter(d=>d.id!=='__preview__'),{...temp,id:'__preview__'}]};state.previewId='__preview__';rerender()};
  window.liz14Save=async id=>{
    const body=readForm();
    const r=await api(id?'/api/device-designs/'+encodeURIComponent(id):'/api/device-designs',{method:id?'PATCH':'POST',body:JSON.stringify(body)});
    if(!r?.ok)return alert(r?.message||'No se pudo guardar');
    const item=r.data||{...body,id:id||('local-'+Date.now())};
    upsertDeviceDesignLocal(item);
    state.editId=String(item.id||id||'');
    state.previewId=String(item.id||id||'');
    renderDeviceManagerImmediate({scrollToForm:true,focus:false});
    queueMicrotask(confirmDeviceStateInBackground);
    alert('Diseño APK guardado inmediatamente.');
  };
  window.liz14Duplicate=async id=>{
    const item=byId(id);if(!item)return;
    const body={...item,name:item.name+' · Copia'};delete body.id;delete body.builtIn;delete body.protected;delete body.archived;
    const r=await api('/api/device-designs',{method:'POST',body:JSON.stringify(body)});
    if(!r?.ok)return alert(r?.message||'No se pudo duplicar');
    if(r.data)upsertDeviceDesignLocal(r.data);
    state.editId=String(r.data?.id||'');
    state.previewId=String(r.data?.id||'');
    renderDeviceManagerImmediate({scrollToForm:true,focus:false});
    queueMicrotask(confirmDeviceStateInBackground);
  };
  window.liz14Archive=async id=>{if(!confirm('¿Retirar este diseño de dispositivos?'))return;const r=await post('/api/device-designs/'+encodeURIComponent(id)+'/archive',{});if(!r?.ok)return alert(r?.message||'No se pudo retirar');const previous=byId(id)||{};upsertDeviceDesignLocal(r.data||{...previous,id,archived:true,enabled:false});renderDeviceManagerImmediate();queueMicrotask(confirmDeviceStateInBackground)};
  window.liz14Restore=async id=>{const r=await post('/api/device-designs/'+encodeURIComponent(id)+'/restore',{});if(!r?.ok)return alert(r?.message||'No se pudo restaurar');const previous=byId(id)||{};upsertDeviceDesignLocal(r.data||{...previous,id,archived:false,enabled:true});renderDeviceManagerImmediate();queueMicrotask(confirmDeviceStateInBackground)};
  window.liz14Delete=async id=>{if(!confirm('¿Eliminar definitivamente este diseño APK?'))return;const r=await api('/api/device-designs/'+encodeURIComponent(id),{method:'DELETE'});if(!r?.ok)return alert(r?.message||'No se pudo eliminar');removeDeviceDesignLocal(id);if(String(state.editId)===String(id))state.editId='';if(String(state.previewId)===String(id))state.previewId='';renderDeviceManagerImmediate();queueMicrotask(confirmDeviceStateInBackground)};
  window.liz14AssignDefault=async id=>{if(!confirm('¿Aplicar este diseño a todos los dispositivos sin asignación individual?'))return;const r=await post('/api/device-designs/'+encodeURIComponent(id)+'/assign',{target:'default'});if(!r?.ok)return alert(r?.message||'No se pudo aplicar');if(r.data)state.data=r.data;else{state.data=state.data||{};state.data.assignments={...assignments(),defaultDesignId:id}}state.previewId=String(id);state.loaded=true;renderDeviceManagerImmediate();queueMicrotask(confirmDeviceStateInBackground);alert('Diseño enviado inmediatamente a los dispositivos.')};
  window.liz14AssignTarget=async target=>{
    const map={device:['liz14DeviceTheme',{target:'device',deviceCode:document.getElementById('liz14Device')?.value}],branch:['liz14BranchTheme',{target:'branch',branchId:Number(document.getElementById('liz14Branch')?.value||0)}],subadmin:['liz14SubadminTheme',{target:'subadmin',subadminId:Number(document.getElementById('liz14Subadmin')?.value||0)}]};
    const row=map[target];if(!row)return;const id=document.getElementById(row[0])?.value;if(!id)return;
    const r=await post('/api/device-designs/'+encodeURIComponent(id)+'/assign',row[1]);if(!r?.ok)return alert(r?.message||'No se pudo asignar');if(r.data)state.data=r.data;state.loaded=true;renderDeviceManagerImmediate();queueMicrotask(confirmDeviceStateInBackground);alert('Asignación guardada y enviada inmediatamente.');
  };
  window.liz14RemoveLegacy=async()=>{if(!confirm('¿Eliminar los diseños APK anteriores y conservar solamente el nuevo gestor y la Base APK Segura?'))return;const r=await post('/api/device-designs/legacy/remove',{});if(!r?.ok)return alert(r?.message||'No se pudieron eliminar');if(r.data)state.data=r.data;state.loaded=true;renderDeviceManagerImmediate();queueMicrotask(confirmDeviceStateInBackground);alert('Diseños APK anteriores eliminados inmediatamente.')};

  const originalAfter=window.vf157AfterContentRender;
  if(typeof originalAfter==='function'){
    window.vf157AfterContentRender=function(pos){originalAfter(pos);if(window.state?.tab==='diseno')queueMicrotask(()=>load(false).then(rerender))};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>load(false).then(rerender),{once:true});else load(false).then(rerender);
})();