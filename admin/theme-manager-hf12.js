/* LIZLOTTERY HF12 · BASE VISUAL ESTABLE + GESTOR SEGURO DE DISEÑOS */
(function(){
  'use strict';
  if(window.__LIZ_HF12_DESIGN_SYSTEM__)return;
  window.__LIZ_HF12_DESIGN_SYSTEM__=true;

  const BASE_ID='sistema-base-estable';
  const CSS_ID='liz-theme-stable-hf12';
  const originalList=typeof window.vf183DesignList==='function'?window.vf183DesignList:null;
  const originalById=typeof window.vf183DesignById==='function'?window.vf183DesignById:null;
  const originalActive=typeof window.vf183ActiveAdminDesign==='function'?window.vf183ActiveAdminDesign:null;
  const originalApply=typeof window.applyRoleInterfaceTheme==='function'?window.applyRoleInterfaceTheme:null;
  const originalAfter=typeof window.vf157AfterContentRender==='function'?window.vf157AfterContentRender:null;

  function esc(value){
    if(typeof window.vf152Esc==='function')return window.vf152Esc(value);
    return String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  }
  function allDesigns(){
    return Array.isArray(window.state?.data?.adminDesigns)?window.state.data.adminDesigns:[];
  }
  function visibleDesigns(){return allDesigns().filter(x=>x&&x.archived!==true&&x.enabled!==false)}
  function designAny(id){return allDesigns().find(x=>String(x?.id||'')===String(id||''))||null}
  function previewId(){return String(window.state?.liz12PreviewDesignId||'')}
  function previewDesign(){
    if(previewId()==='__form_preview__'&&window.state?.liz12FormPreview)return window.state.liz12FormPreview;
    const d=designAny(previewId());
    return d&&d.archived!==true&&d.enabled!==false?d:null;
  }

  window.vf183DesignList=function(){return visibleDesigns()};
  window.vf183DesignById=function(id){return visibleDesigns().find(x=>String(x.id)===String(id))||null};
  window.vf183ActiveAdminDesign=function(){
    const preview=previewDesign();
    if(preview)return preview;
    if(originalActive){
      const active=originalActive();
      if(active&&active.archived!==true&&active.enabled!==false)return active;
    }
    return visibleDesigns().find(x=>x.id===BASE_ID)||visibleDesigns()[0]||{
      id:BASE_ID,name:'LIZ Base Estable',scope:'both',accent:'#176B93',accent2:'#124D6B',side:'#EAF1F6',main:'#F3F6F9',card:'#FFFFFF',soft:'#5F7180',text:'#172A3A',border:'#D6E0E8',buttonText:'#FFFFFF',borderRadius:14,buttonRadius:10,uiScale:100,navWidth:245
    };
  };

  function hex(value,fallback){
    const raw=String(value||'').trim();
    return /^#[0-9a-f]{6}$/i.test(raw)?raw.toUpperCase():fallback;
  }
  function rgb(value){
    const h=hex(value,'#000000').slice(1);
    return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
  }
  function toHex(parts){return '#'+parts.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase()}
  function mix(a,b,amount){
    const x=rgb(a),y=rgb(b),p=Math.max(0,Math.min(1,Number(amount)||0));
    return toHex(x.map((v,i)=>v+(y[i]-v)*p));
  }
  function lum(value){
    const c=rgb(value).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});
    return .2126*c[0]+.7152*c[1]+.0722*c[2];
  }
  function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
  function readable(background,preferred){
    const p=hex(preferred,'#000000');
    if(ratio(background,p)>=4.5)return p;
    return ratio(background,'#FFFFFF')>=ratio(background,'#111827')?'#FFFFFF':'#111827';
  }
  function setVar(name,value){document.documentElement.style.setProperty('--liz12-'+name,value)}
  function ensureCssLast(){
    const link=document.getElementById(CSS_ID);
    if(link&&link.parentNode===document.head)document.head.appendChild(link);
  }
  function applyStableTheme(){
    const d=window.vf183ActiveAdminDesign();
    const page=hex(d.main,'#F3F6F9');
    const card=hex(d.card,'#FFFFFF');
    const side=hex(d.side,'#EAF1F6');
    const accent=hex(d.accent,'#176B93');
    const accent2=hex(d.accent2,'#124D6B');
    const pageText=readable(page,d.text);
    const cardText=readable(card,d.text);
    const sideText=readable(side,d.text);
    const onAccent=readable(accent,d.buttonText);
    const mutedCandidate=hex(d.soft,mix(cardText,card,.45));
    const muted=ratio(card,mutedCandidate)>=3?mutedCandidate:mix(cardText,card,.42);
    const lineCandidate=hex(d.border,mix(cardText,card,.82));
    const line=ratio(card,lineCandidate)>=1.2?lineCandidate:mix(cardText,card,.84);

    setVar('page',page);
    setVar('page-text',pageText);
    setVar('card',card);
    setVar('card-text',cardText);
    setVar('soft',mix(card,page,.55));
    setVar('muted',muted);
    setVar('line',line);
    setVar('side',side);
    setVar('side-text',sideText);
    setVar('accent',accent);
    setVar('accent-2',accent2);
    setVar('on-accent',onAccent);
    setVar('input',mix(card,page,.22));
    setVar('radius',Math.max(10,Math.min(22,Number(d.borderRadius||14)))+'px');
    setVar('button-radius',Math.max(7,Math.min(18,Number(d.buttonRadius||10)))+'px');

    document.body?.classList.add('liz12-theme-system');
    if(document.body)document.body.dataset.lizDesign=String(d.id||BASE_ID);
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',page);
    ensureCssLast();
  }

  window.applyRoleInterfaceTheme=function(){
    if(originalApply)originalApply();
    applyStableTheme();
  };
  if(originalAfter){
    window.vf157AfterContentRender=function(pos){
      originalAfter(pos);
      setTimeout(()=>window.applyRoleInterfaceTheme(),0);
    };
  }

  function scopeText(scope){return scope==='master'?'Master':scope==='subadmin'?'Subadministradores':'Master y subadministradores'}
  function designBody(d){
    return {
      name:String(d.name||'Diseño')+' · Copia',scope:d.scope||'both',accent:d.accent,accent2:d.accent2,side:d.side,main:d.main,card:d.card,soft:d.soft,text:d.text,border:d.border,buttonText:d.buttonText,logoText:d.logoText||'LIZLOTTERY',logoUrl:d.logoUrl||'',backgroundImage:d.backgroundImage||'',borderRadius:Number(d.borderRadius||14),buttonRadius:Number(d.buttonRadius||10),uiScale:Number(d.uiScale||100),navWidth:Number(d.navWidth||245)
    };
  }
  function activeId(d){return String(d?.adminDesign?.id||window.state?.data?.adminDesign?.id||'')}
  function cardHtml(x,d){
    const active=activeId(d)===String(x.id);
    const preview=previewId()===String(x.id);
    const isBase=String(x.id)===BASE_ID;
    const archived=x.archived===true||x.enabled===false;
    const classes=['card','liz12-design-card',active?'is-active':'',preview?'is-preview':'',isBase?'is-base':'',archived?'is-archived':''].filter(Boolean).join(' ');
    const badges=[
      isBase?'<span class="liz12-design-badge">BASE SEGURA</span>':'',
      active?'<span class="liz12-design-badge active">ACTIVO</span>':'',
      x.builtIn?'<span class="liz12-design-badge">INCLUIDO</span>':'<span class="liz12-design-badge">PERSONALIZADO</span>',
      archived?'<span class="liz12-design-badge">RETIRADO</span>':''
    ].join('');
    const swatches=[x.side,x.main,x.card,x.accent,x.accent2].map(c=>`<i style="background:${esc(c)}"></i>`).join('');
    let actions='';
    if(archived){
      actions=`<button class="btn smallbtn" type="button" onclick="liz12RestoreDesign('${esc(x.id)}')">Restaurar</button>${!x.builtIn?`<button class="btn smallbtn danger" type="button" onclick="liz12DeleteDesign('${esc(x.id)}')">Eliminar definitivamente</button>`:''}`;
    }else{
      actions=`<button class="btn smallbtn ghost" type="button" onclick="liz12PreviewDesign('${esc(x.id)}')">Vista previa</button>${!active?`<button class="btn smallbtn" type="button" onclick="liz12ActivateMaster('${esc(x.id)}')">Aplicar al Master</button>`:''}${!isBase?`<button class="btn smallbtn ghost" type="button" onclick="liz12EditDesign('${esc(x.id)}')">Editar</button><button class="btn smallbtn ghost" type="button" onclick="liz12DuplicateDesign('${esc(x.id)}')">Duplicar</button>`:''}${!isBase&&!active?`<button class="btn smallbtn danger" type="button" onclick="liz12ArchiveDesign('${esc(x.id)}')">${x.builtIn?'Retirar':'Eliminar'}</button>`:''}`;
    }
    return `<article class="${classes}"><div class="liz12-design-title"><div><h3 style="margin:0">${esc(x.name)}</h3><small>${scopeText(String(x.scope||''))}</small></div><div class="liz12-design-badges">${badges}</div></div><div class="liz12-design-swatches">${swatches}</div><div class="liz12-design-actions">${actions}</div></article>`;
  }
  function formHtml(edit){
    const x=edit||{id:'',name:'Nuevo diseño',scope:'both',accent:'#176B93',accent2:'#124D6B',side:'#EAF1F6',main:'#F3F6F9',card:'#FFFFFF',soft:'#5F7180',text:'#172A3A',border:'#D6E0E8',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',logoUrl:'',backgroundImage:'',borderRadius:14,buttonRadius:10,uiScale:100,navWidth:245};
    const color=(label,id,value)=>`<label>${label}<input class="inp" type="color" id="${id}" value="${esc(value)}"></label>`;
    return `<section class="card"><div class="liz12-design-title"><div><h2 style="margin:0">${x.id?'Editar diseño':'Agregar diseño nuevo'}</h2><p class="small" style="margin:4px 0 0">Los contrastes se corrigen automáticamente para evitar textos invisibles.</p></div>${x.id?'<button class="btn ghost smallbtn" type="button" onclick="liz12NewDesign()">Nuevo</button>':''}</div><div class="liz12-form-grid" style="margin-top:12px"><label>Nombre<input id="vf183DesignName" class="inp" value="${esc(x.name)}"></label><label>Disponible para<select id="vf183DesignScope" class="inp"><option value="master" ${x.scope==='master'?'selected':''}>Master</option><option value="subadmin" ${x.scope==='subadmin'?'selected':''}>Subadministradores</option><option value="both" ${x.scope==='both'?'selected':''}>Ambos</option></select></label>${color('Color principal','vf183DesignAccent',x.accent)}${color('Color secundario','vf183DesignAccent2',x.accent2)}${color('Barra lateral','vf183DesignSide',x.side)}${color('Fondo principal','vf183DesignMain',x.main)}${color('Tarjetas','vf183DesignCard',x.card)}${color('Texto preferido','vf183DesignText',x.text)}${color('Texto suave','vf183DesignSoft',x.soft)}${color('Bordes','vf183DesignBorder',x.border)}${color('Texto de botones','vf183DesignButtonText',x.buttonText)}<label>Radio de tarjetas<input id="vf183DesignRadius" class="inp" type="number" min="4" max="36" value="${Number(x.borderRadius||14)}"></label><label>Radio de botones<input id="vf183DesignButtonRadius" class="inp" type="number" min="2" max="30" value="${Number(x.buttonRadius||10)}"></label><label>Escala %<input id="vf183DesignScale" class="inp" type="number" min="80" max="125" value="${Number(x.uiScale||100)}"></label><label>Ancho menú<input id="vf183DesignNavWidth" class="inp" type="number" min="205" max="330" value="${Number(x.navWidth||245)}"></label><label>Texto del logo<input id="vf183DesignLogoText" class="inp" value="${esc(x.logoText||'LIZLOTTERY')}"></label><label class="liz12-form-wide">URL del logo<input id="vf183DesignLogoUrl" class="inp" value="${esc(x.logoUrl||'')}" placeholder="https://..."></label><label class="liz12-form-wide">Imagen de fondo<input id="vf183DesignBackground" class="inp" value="${esc(x.backgroundImage||'')}" placeholder="https://..."></label></div><div class="row" style="margin-top:12px"><button class="btn" type="button" onclick="vf183SaveDesign('${esc(x.id||'')}')">${x.id?'Guardar cambios':'Crear diseño'}</button><button class="btn ghost" type="button" onclick="liz12PreviewForm()">Probar colores sin guardar</button></div></section>`;
  }

  window.vf183DesignManagerHtml=function(d){
    if(typeof window.isSuperAdmin==='function'&&!window.isSuperAdmin())return '<div class="card">Esta sección no está disponible para su perfil.</div>';
    const all=allDesigns();
    const active=all.filter(x=>x.archived!==true&&x.enabled!==false);
    const archived=all.filter(x=>x.archived===true||x.enabled===false);
    const base=active.filter(x=>String(x.id)===BASE_ID);
    const previous=active.filter(x=>String(x.id)!==BASE_ID).sort((a,b)=>String(a.name).localeCompare(String(b.name),'es'));
    const edit=designAny(window.state?.vf183DesignEditId)||null;
    const preview=previewDesign();
    const previewBanner=preview?`<div class="liz12-preview-banner"><div><b>Vista previa local: ${esc(preview.name)}</b><small style="display:block">Todavía no se ha aplicado ni guardado para otros usuarios.</small></div><button class="btn ghost smallbtn" type="button" onclick="liz12CancelPreview()">Cancelar vista previa</button></div>`:'';
    return `<div class="liz12-manager"><section class="card liz12-manager-hero"><h1 style="margin:0">Gestor de diseños · Base estable HF12</h1><p>La nueva capa visual corrige automáticamente contraste, textos, botones, tablas, formularios y menús. Los diseños del APK/POS continúan separados.</p><div class="liz12-manager-status"><span>Base visual estable activa</span><span>${active.length} diseño(s) disponible(s)</span><span>${archived.length} retirado(s)</span></div></section>${previewBanner}<section><h2>Base segura del sistema</h2><p class="small">Esta plantilla no se puede eliminar y sirve para recuperar el panel si otro diseño falla.</p><div class="liz12-design-grid">${base.map(x=>cardHtml(x,d)).join('')||'<div class="card liz12-empty">La base segura se añadirá al actualizar el servidor.</div>'}</div></section><section class="card"><div class="liz12-design-title"><div><h2 style="margin:0">Diseños disponibles</h2><p class="small" style="margin:4px 0 0">Puede probar, aplicar, editar, duplicar o retirar diseños anteriores.</p></div></div><div class="liz12-design-grid" style="margin-top:12px">${previous.map(x=>cardHtml(x,d)).join('')||'<div class="liz12-empty">No hay diseños adicionales.</div>'}</div></section>${archived.length?`<details class="card"><summary><b>Diseños retirados (${archived.length})</b></summary><div class="liz12-design-grid" style="margin-top:12px">${archived.map(x=>cardHtml(x,d)).join('')}</div></details>`:''}${formHtml(edit)}</div>`;
  };

  window.liz12PreviewDesign=function(id){
    const d=designAny(id);if(!d||d.archived===true)return;
    window.state.liz12PreviewDesignId=String(id);
    window.applyRoleInterfaceTheme();
    if(typeof window.render==='function')window.render();
  };
  window.liz12CancelPreview=function(){
    window.state.liz12PreviewDesignId='';
    window.applyRoleInterfaceTheme();
    if(typeof window.render==='function')window.render();
  };
  window.liz12EditDesign=function(id){window.state.vf183DesignEditId=String(id);if(typeof window.render==='function')window.render()};
  window.liz12NewDesign=function(){window.state.vf183DesignEditId='';if(typeof window.render==='function')window.render()};
  window.liz12PreviewForm=function(){
    if(typeof window.vf183ReadDesignForm!=='function')return;
    const d=window.vf183ReadDesignForm();
    window.state.liz12FormPreview={...d,id:'__form_preview__',name:d.name||'Vista previa'};
    window.state.liz12PreviewDesignId='__form_preview__';
    window.applyRoleInterfaceTheme();
    alert('Vista previa aplicada solo en este navegador. Use “Cancelar vista previa” para volver.');
    if(typeof window.render==='function')window.render();
  };
  window.liz12ActivateMaster=async function(id){
    if(!confirm('¿Aplicar este diseño al Administrador Master?'))return;
    const r=await window.api('/api/admin-designs/'+encodeURIComponent(id)+'/assign',{method:'POST',body:JSON.stringify({target:'master'})});
    if(!r.ok)return alert(r.message||'No se pudo aplicar el diseño');
    window.state.liz12PreviewDesignId='';
    alert('Diseño aplicado correctamente.');
    await window.refresh();
  };
  window.liz12DuplicateDesign=async function(id){
    const d=designAny(id);if(!d)return;
    const r=await window.api('/api/admin-designs',{method:'POST',body:JSON.stringify(designBody(d))});
    if(!r.ok)return alert(r.message||'No se pudo duplicar el diseño');
    window.state.vf183DesignEditId=String(r.data?.id||'');
    alert('Copia creada. Puede editarla sin afectar el diseño original.');
    await window.refresh();
  };
  window.liz12ArchiveDesign=async function(id){
    const d=designAny(id);if(!d)return;
    if(!confirm(`¿Retirar “${d.name}” del sistema?\n\nDejará de aparecer en las selecciones, pero podrá restaurarlo.`))return;
    const r=await window.api('/api/admin-designs/'+encodeURIComponent(id)+'/archive',{method:'POST',body:'{}'});
    if(!r.ok)return alert(r.message||'No se pudo retirar el diseño');
    alert('Diseño retirado.');
    await window.refresh();
  };
  window.liz12RestoreDesign=async function(id){
    const r=await window.api('/api/admin-designs/'+encodeURIComponent(id)+'/restore',{method:'POST',body:'{}'});
    if(!r.ok)return alert(r.message||'No se pudo restaurar el diseño');
    alert('Diseño restaurado.');
    await window.refresh();
  };
  window.liz12DeleteDesign=async function(id){
    if(!confirm('¿Eliminar definitivamente esta plantilla personalizada? Esta acción no se puede deshacer.'))return;
    const r=await window.api('/api/admin-designs/'+encodeURIComponent(id),{method:'DELETE'});
    if(!r.ok)return alert(r.message||'No se pudo eliminar el diseño');
    window.state.vf183DesignEditId='';
    alert('Diseño eliminado definitivamente.');
    await window.refresh();
  };

  // Aplica la capa estable después de que las capas históricas hayan terminado.
  function boot(){
    applyStableTheme();
    ensureCssLast();
    setTimeout(()=>{applyStableTheme();ensureCssLast()},50);
    setTimeout(()=>{applyStableTheme();ensureCssLast()},300);
    setTimeout(()=>{applyStableTheme();ensureCssLast()},1200);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
