/* LIZLOTTERY · HF19 · EDICIÓN DE DISEÑOS INMEDIATA SIN RECARGAR */
// HF19_LIVE_DESIGN_EDIT
(function(){
  'use strict';
  if(window.__LIZ_PHASES_234_HF13__) return;
  window.__LIZ_PHASES_234_HF13__=true;

  const BASE_ID='sistema-base-estable';
  const NEW_IDS=['liz-claro-elegante','liz-oscuro-premium','liz-azul-corporativo','liz-verde-suave'];
  const LEGACY_IDS=new Set([
    'master-noche','master-claro','sub-violeta','sub-esmeralda','sub-naranja','sub-petroleo','sub-grafito',
    'sistema-azul-cielo','sistema-verde-menta','sistema-lavanda','sistema-arena-crema','sistema-turquesa',
    'sistema-rosa-perla','sistema-blanco-contraste','sistema-gris-moderno','sistema-navidad-elegante','sistema-ano-nuevo-elegante'
  ]);
  const CSS_ID='liz-theme-system-hf13';
  const STORAGE_KEY='liz_admin_complete_theme_hf13';
  const PHASE_KEY='liz_admin_phase234_migrated';
  const originalApply=typeof window.applyRoleInterfaceTheme==='function'?window.applyRoleInterfaceTheme:null;
  const originalAfter=typeof window.vf157AfterContentRender==='function'?window.vf157AfterContentRender:null;

  const NEW_THEME_FALLBACKS=[
    {
      id:'liz-claro-elegante',name:'LIZ · Claro Elegante',scope:'both',builtIn:true,protectedBase:false,enabled:true,archived:false,
      accent:'#1E6A8D',accent2:'#144A63',side:'#EAF2F6',main:'#F4F7F9',card:'#FFFFFF',
      soft:'#657985',text:'#152A35',border:'#D3DFE5',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',
      logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245
    },
    {
      id:'liz-oscuro-premium',name:'LIZ · Oscuro Premium',scope:'both',builtIn:true,protectedBase:false,enabled:true,archived:false,
      accent:'#4EC7E8',accent2:'#6558D6',side:'#111827',main:'#090F1A',card:'#151F2E',
      soft:'#9AABC0',text:'#F4F8FC',border:'#2D3A4D',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',
      logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245
    },
    {
      id:'liz-azul-corporativo',name:'LIZ · Azul Corporativo',scope:'both',builtIn:true,protectedBase:false,enabled:true,archived:false,
      accent:'#2879B9',accent2:'#173C69',side:'#16385F',main:'#EEF4FA',card:'#FFFFFF',
      soft:'#667C91',text:'#17324A',border:'#CEDBE7',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',
      logoUrl:'',backgroundImage:'',borderRadius:14,buttonRadius:10,uiScale:100,navWidth:250
    },
    {
      id:'liz-verde-suave',name:'LIZ · Verde Suave',scope:'both',builtIn:true,protectedBase:false,enabled:true,archived:false,
      accent:'#2C8A70',accent2:'#1D5E50',side:'#E4F2ED',main:'#F2F8F5',card:'#FFFFFF',
      soft:'#667F76',text:'#173A31',border:'#CFE0D9',buttonText:'#FFFFFF',logoText:'LIZLOTTERY',
      logoUrl:'',backgroundImage:'',borderRadius:16,buttonRadius:11,uiScale:100,navWidth:245
    }
  ];
  const FALLBACK=NEW_THEME_FALLBACKS[0];

  function esc(value){
    if(typeof window.vf152Esc==='function') return window.vf152Esc(value);
    return String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  }
  function serverDesigns(){
    return Array.isArray(window.state?.data?.adminDesigns)
      ? window.state.data.adminDesigns
      : [];
  }
  function allDesigns(){
    const merged=new Map();
    for(const item of NEW_THEME_FALLBACKS)merged.set(String(item.id),{...item});
    for(const item of serverDesigns()){
      if(!item||!item.id)continue;
      merged.set(String(item.id),{...(merged.get(String(item.id))||{}),...item});
    }
    return [...merged.values()];
  }
  function visibleDesigns(){return allDesigns().filter(x=>x&&x.archived!==true&&x.enabled!==false)}
  function byId(id){return allDesigns().find(x=>String(x?.id||'')===String(id||''))||null}

  let designLoadPromise=null;
  let designLoadCompleted=false;
  async function ensureDesignDataFromServer(force=false){
    if(!window.state?.user||typeof window.isSuperAdmin!=='function'||!window.isSuperAdmin())return;
    const hasAll=NEW_IDS.every(id=>serverDesigns().some(item=>String(item?.id||'')===id));
    if(!force&&hasAll){designLoadCompleted=true;return}
    if(designLoadPromise)return designLoadPromise;
    designLoadPromise=(async()=>{
      try{
        const response=await window.api('/api/admin-designs?_='+Date.now());
        if(response?.ok&&Array.isArray(response.data)){
          window.state.data=window.state.data||{};
          window.state.data.adminDesigns=response.data;
          if(response.defaultSubadminDesignId)window.state.data.defaultSubadminDesignId=response.defaultSubadminDesignId;
          const masterId=String(response.masterAdminDesignId||'');
          if(masterId){
            const active=response.data.find(item=>String(item?.id||'')===masterId);
            if(active)window.state.data.adminDesign=active;
          }
          designLoadCompleted=true;
          if(window.state?.tab==='diseno')window.render?.();
        }
      }catch(error){
        console.warn('HF13.1: no se pudieron recargar los diseños',error);
      }finally{
        designLoadPromise=null;
      }
    })();
    return designLoadPromise;
  }
  function previewId(){return String(window.state?.liz13PreviewDesignId||'')}
  function previewDesign(){
    if(previewId()==='__form_preview__'&&window.state?.liz13FormPreview)return window.state.liz13FormPreview;
    const d=byId(previewId());
    return d&&d.archived!==true&&d.enabled!==false?d:null;
  }
  function savedTheme(){
    try{
      const d=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
      return d&&typeof d==='object'&&d.id?d:null;
    }catch{return null}
  }
  function persistTheme(d){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(d))}catch{}
  }
  function currentDesign(){
    const preview=previewDesign();
    if(preview)return preview;
    const live=window.state?.data?.adminDesign;
    if(live&&live.archived!==true&&live.enabled!==false)return live;
    return savedTheme()||visibleDesigns().find(x=>x.id==='liz-claro-elegante')||visibleDesigns().find(x=>x.id===BASE_ID)||FALLBACK;
  }

  window.vf183DesignList=function(){return visibleDesigns()};
  window.vf183DesignById=function(id){return visibleDesigns().find(x=>String(x.id)===String(id))||null};
  window.vf183ActiveAdminDesign=function(){return currentDesign()};

  function hex(value,fallback){
    const raw=String(value||'').trim();
    return /^#[0-9a-f]{6}$/i.test(raw)?raw.toUpperCase():fallback;
  }
  function rgb(value){const h=hex(value,'#000000').slice(1);return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
  function toHex(parts){return '#'+parts.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase()}
  function mix(a,b,p){const x=rgb(a),y=rgb(b),q=Math.max(0,Math.min(1,Number(p)||0));return toHex(x.map((v,i)=>v+(y[i]-v)*q))}
  function alpha(value,a){const c=rgb(value);return `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0,Math.min(1,a))})`}
  function lum(value){return rgb(value).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
  function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
  function readable(bg,preferred){const p=hex(preferred,'#111827');if(ratio(bg,p)>=4.5)return p;return ratio(bg,'#FFFFFF')>=ratio(bg,'#111827')?'#FFFFFF':'#111827'}
  function set(name,value){document.documentElement.style.setProperty('--liz-'+name,value)}
  let cssOrderConfirmed=false;
  function ensureCssLast(){if(cssOrderConfirmed)return;const link=document.getElementById(CSS_ID);if(link&&link.parentNode===document.head&&document.head.lastElementChild!==link)document.head.appendChild(link);cssOrderConfirmed=true}

  let lastAppliedSignature='';
  function applyTheme(){
    const d=currentDesign();
    const signature=JSON.stringify([d.id,d.main,d.card,d.side,d.accent,d.accent2,d.text,d.soft,d.border,d.buttonText,d.borderRadius,d.buttonRadius,d.uiScale,d.navWidth]);
    if(signature===lastAppliedSignature&&document.body?.classList.contains('liz-theme-complete'))return;
    lastAppliedSignature=signature;
    const page=hex(d.main,'#F4F7F9');
    const card=hex(d.card,'#FFFFFF');
    const side=hex(d.side,'#EAF2F6');
    const accent=hex(d.accent,'#1E6A8D');
    const accent2=hex(d.accent2,'#144A63');
    const pageText=readable(page,d.text);
    const cardText=readable(card,d.text);
    const sideText=readable(side,d.text);
    const onAccent=readable(accent,d.buttonText);
    const mutedCandidate=hex(d.soft,mix(cardText,card,.48));
    const muted=ratio(card,mutedCandidate)>=3?mutedCandidate:mix(cardText,card,.43);
    const lineCandidate=hex(d.border,mix(cardText,card,.84));
    const line=ratio(card,lineCandidate)>=1.2?lineCandidate:mix(cardText,card,.84);
    const dark=lum(page)<.28;

    set('page',page);set('page-text',pageText);set('card',card);set('card-text',cardText);
    set('surface',mix(card,page,.45));set('surface-2',mix(card,page,.72));set('muted',muted);
    set('line',line);set('line-strong',mix(cardText,card,.68));set('side',side);set('side-text',sideText);
    set('input',mix(card,page,.16));set('accent',accent);set('accent-2',accent2);set('on-accent',onAccent);
    set('accent-soft',mix(accent,card,.84));set('hover',mix(accent,side,.84));
    set('selected',accent);set('selected-text',onAccent);set('stripe',mix(card,page,.30));
    set('overlay',dark?'rgba(0,0,0,.72)':'rgba(8,20,28,.58)');set('focus',alpha(accent,.20));
    set('success',dark?'#55D39A':'#167653');set('success-bg',dark?mix('#167653',card,.72):'#E6F5EE');
    set('warning',dark?'#FFD27A':'#8B5B00');set('warning-bg',dark?mix('#8B5B00',card,.72):'#FFF4D8');
    set('danger',dark?'#FF8391':'#B63A4A');set('danger-bg',dark?mix('#B63A4A',card,.72):'#FCE8EB');
    set('info',accent);set('info-bg',mix(accent,card,.86));
    set('radius',Math.max(10,Math.min(22,Number(d.borderRadius||16)))+'px');
    set('button-radius',Math.max(7,Math.min(18,Number(d.buttonRadius||11)))+'px');
    set('scale',Math.max(.86,Math.min(1.18,Number(d.uiScale||100)/100)));
    set('nav-width',Math.max(215,Math.min(310,Number(d.navWidth||245)))+'px');

    if(document.body){
      document.body.classList.add('liz-theme-complete');
      document.body.dataset.lizDesign=String(d.id||FALLBACK.id);
      document.body.dataset.lizTone=dark?'dark':'light';
    }
    const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',page);
    persistTheme(d);ensureCssLast();
  }

  window.applyRoleInterfaceTheme=function(){if(originalApply)originalApply();applyTheme()};
  if(originalAfter){window.vf157AfterContentRender=function(pos){originalAfter(pos);queueMicrotask(applyTheme)}}

  function roleName(roleId){
    const roles=Array.isArray(window.state?.data?.roles)?window.state.data.roles:[];
    return String(roles.find(r=>Number(r.id)===Number(roleId))?.name||'').toLowerCase();
  }
  function subadmins(){
    const users=Array.isArray(window.state?.data?.users)?window.state.data.users:[];
    return users.filter(u=>Number(u.roleId)===3||roleName(u.roleId).includes('subadmin')).sort((a,b)=>String(a.name||a.username).localeCompare(String(b.name||b.username),'es'));
  }
  function scopeText(scope){return scope==='master'?'Master':scope==='subadmin'?'Subadministradores':'Master y subadministradores'}
  function activeId(){return String(window.state?.data?.adminDesign?.id||'')}
  function defaultSubId(){return String(window.state?.data?.settings?.defaultSubadminDesignId||window.state?.data?.defaultSubadminDesignId||'liz-claro-elegante')}
  function isNew(d){return NEW_IDS.includes(String(d?.id||''))}
  function isLegacy(d){return LEGACY_IDS.has(String(d?.id||''))}

  function swatches(d){return [d.side,d.main,d.card,d.accent,d.accent2].map(c=>`<i style="background:${esc(c)}"></i>`).join('')}
  function card(d){
    const active=activeId()===String(d.id);
    const preview=previewId()===String(d.id);
    const archived=d.archived===true||d.enabled===false;
    const base=String(d.id)===BASE_ID;
    const assigned=subadmins().filter(u=>String(u.adminDesignId||'')===String(d.id)).length;
    const badges=[
      base?'<span class="liz13-badge">BASE SEGURA</span>':'',
      isNew(d)?'<span class="liz13-badge new">NUEVO LIZ</span>':'',
      active?'<span class="liz13-badge active">ACTIVO MASTER</span>':'',
      d.builtIn?'<span class="liz13-badge">INCLUIDO</span>':'<span class="liz13-badge">PERSONALIZADO</span>',
      assigned?`<span class="liz13-badge">${assigned} SADMIN</span>`:'',
      archived?'<span class="liz13-badge">RETIRADO</span>':''
    ].join('');
    let actions='';
    if(archived){
      actions=`<button class="btn smallbtn" type="button" onclick="liz13Restore('${esc(d.id)}')">Restaurar</button>${!d.builtIn?`<button class="btn smallbtn danger" type="button" onclick="liz13Delete('${esc(d.id)}')">Eliminar definitivamente</button>`:''}`;
    }else{
      actions=`<button class="btn smallbtn ghost" type="button" onclick="liz13Preview('${esc(d.id)}')">Vista previa</button>`+
        (!active&&['master','both'].includes(String(d.scope))?`<button class="btn smallbtn" type="button" onclick="liz13ApplyMaster('${esc(d.id)}')">Aplicar al Master</button>`:'')+
        (!base?`<button class="btn smallbtn ghost" type="button" onclick="liz13Duplicate('${esc(d.id)}')">Duplicar</button>`:'')+
        (!d.builtIn&&!base?`<button class="btn smallbtn ghost" type="button" onclick="liz13Edit('${esc(d.id)}')">Editar</button>`:'')+
        (!base&&!active&&!assigned?`<button class="btn smallbtn danger" type="button" onclick="liz13Archive('${esc(d.id)}')">${d.builtIn?'Retirar':'Eliminar'}</button>`:'');
    }
    return `<article class="card liz13-theme-card ${active?'is-active':''} ${preview?'is-preview':''} ${archived?'is-archived':''}"><div class="liz13-theme-head"><div><h3>${esc(d.name)}</h3><small>${scopeText(String(d.scope||''))}</small></div><div class="liz13-badges">${badges}</div></div><div class="liz13-swatches">${swatches(d)}</div><div class="liz13-actions">${actions}</div></article>`;
  }

  function designBody(d,copyName=true){return {
    name:String(d.name||'Diseño')+(copyName?' · Copia':''),scope:d.scope||'both',accent:d.accent,accent2:d.accent2,
    side:d.side,main:d.main,card:d.card,soft:d.soft,text:d.text,border:d.border,buttonText:d.buttonText,
    logoText:d.logoText||'LIZLOTTERY',logoUrl:d.logoUrl||'',backgroundImage:d.backgroundImage||'',
    borderRadius:Number(d.borderRadius||16),buttonRadius:Number(d.buttonRadius||11),uiScale:Number(d.uiScale||100),navWidth:Number(d.navWidth||245)
  }}

  function form(edit){
    const x=edit||{id:'',name:'Nuevo diseño',scope:'both',...FALLBACK};
    const color=(label,id,value)=>`<label>${label}<input class="inp" type="color" id="${id}" value="${esc(value)}"></label>`;
    return `<section class="card"><div class="liz13-theme-head"><div><h2 style="margin:0">${x.id?'Editar diseño personalizado':'Agregar diseño nuevo'}</h2><p class="small" style="margin:4px 0 0">El sistema calcula el contraste y evita combinaciones ilegibles.</p></div>${x.id?'<button class="btn ghost smallbtn" type="button" onclick="liz13New()">Nuevo</button>':''}</div><div class="liz13-form-grid" style="margin-top:12px"><label>Nombre<input id="vf183DesignName" class="inp" value="${esc(x.name)}"></label><label>Disponible para<select id="vf183DesignScope" class="inp"><option value="master" ${x.scope==='master'?'selected':''}>Master</option><option value="subadmin" ${x.scope==='subadmin'?'selected':''}>Subadministradores</option><option value="both" ${x.scope==='both'?'selected':''}>Ambos</option></select></label>${color('Color principal','vf183DesignAccent',x.accent)}${color('Color secundario','vf183DesignAccent2',x.accent2)}${color('Barra lateral','vf183DesignSide',x.side)}${color('Fondo principal','vf183DesignMain',x.main)}${color('Tarjetas','vf183DesignCard',x.card)}${color('Texto preferido','vf183DesignText',x.text)}${color('Texto suave','vf183DesignSoft',x.soft)}${color('Bordes','vf183DesignBorder',x.border)}${color('Texto de botones','vf183DesignButtonText',x.buttonText)}<label>Radio de tarjetas<input id="vf183DesignRadius" class="inp" type="number" min="4" max="36" value="${Number(x.borderRadius||16)}"></label><label>Radio de botones<input id="vf183DesignButtonRadius" class="inp" type="number" min="2" max="30" value="${Number(x.buttonRadius||11)}"></label><label>Escala %<input id="vf183DesignScale" class="inp" type="number" min="80" max="125" value="${Number(x.uiScale||100)}"></label><label>Ancho menú<input id="vf183DesignNavWidth" class="inp" type="number" min="205" max="330" value="${Number(x.navWidth||245)}"></label><label>Texto del logo<input id="vf183DesignLogoText" class="inp" value="${esc(x.logoText||'LIZLOTTERY')}"></label><label class="liz13-form-wide">URL del logo<input id="vf183DesignLogoUrl" class="inp" value="${esc(x.logoUrl||'')}" placeholder="https://..."></label><label class="liz13-form-wide">Imagen de fondo<input id="vf183DesignBackground" class="inp" value="${esc(x.backgroundImage||'')}" placeholder="https://..."></label></div><div class="liz13-toolbar" style="margin-top:12px"><button class="btn" type="button" onclick="vf183SaveDesign('${esc(x.id||'')}')">${x.id?'Guardar cambios':'Crear diseño'}</button><button class="btn ghost" type="button" onclick="liz13PreviewForm()">Probar sin guardar</button></div></section>`;
  }

  function assignmentSection(){
    const designs=visibleDesigns().filter(d=>['subadmin','both'].includes(String(d.scope))).sort((a,b)=>String(a.name).localeCompare(String(b.name),'es'));
    const users=subadmins();
    const options=designs.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('');
    const rows=users.map(u=>`<tr><td><b>${esc(u.name||u.username)}</b><br><small>${esc(u.username||'')}</small></td><td>${esc(byId(u.adminDesignId)?.name||'LIZ · Claro Elegante')}</td><td><select id="liz13-user-design-${Number(u.id)}" class="inp">${designs.map(d=>`<option value="${esc(d.id)}" ${String(d.id)===String(u.adminDesignId)?'selected':''}>${esc(d.name)}</option>`).join('')}</select></td><td><button class="btn smallbtn" type="button" onclick="liz13AssignUser(${Number(u.id)})">Aplicar</button></td></tr>`).join('');
    return `<section class="card"><h2 style="margin-top:0">Asignación para subadministradores</h2><p class="small">El Master puede aplicar un diseño individual, a todos los subadministradores o dejar un diseño predeterminado para los nuevos.</p><div class="liz13-assign-grid"><label>Diseño para todos<select id="liz13AllSubDesign" class="inp">${options}</select></label><button class="btn" type="button" onclick="liz13AssignAll()">Aplicar a todos</button><label>Predeterminado para nuevos<select id="liz13DefaultSubDesign" class="inp">${designs.map(d=>`<option value="${esc(d.id)}" ${String(d.id)===defaultSubId()?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label><button class="btn ghost" type="button" onclick="liz13SetDefault()">Guardar predeterminado</button></div>${users.length?`<div class="vf155-table-scroll" style="margin-top:14px"><table class="table"><tr><th>Subadministrador</th><th>Diseño actual</th><th>Nuevo diseño</th><th>Acción</th></tr>${rows}</table></div>`:'<div class="liz13-empty">No hay subadministradores creados.</div>'}</section>`;
  }

  window.vf183DesignManagerHtml=function(){
    if(typeof window.isSuperAdmin==='function'&&!window.isSuperAdmin())return '<div class="card">Esta sección es exclusiva del Administrador Master.</div>';
    if(!designLoadCompleted)queueMicrotask(()=>ensureDesignDataFromServer(false));
    const all=allDesigns();
    const newThemes=all.filter(d=>isNew(d)&&d.archived!==true&&d.enabled!==false);
    const custom=all.filter(d=>!d.builtIn&&d.archived!==true&&d.enabled!==false);
    const base=all.filter(d=>String(d.id)===BASE_ID&&d.archived!==true);
    const retired=all.filter(d=>d.archived===true||d.enabled===false);
    const extraBuiltIn=all.filter(d=>d.builtIn&&!isNew(d)&&String(d.id)!==BASE_ID&&d.archived!==true&&d.enabled!==false);
    const edit=byId(window.state?.vf183DesignEditId);
    const preview=previewDesign();
    const previewBanner=preview?`<section class="card liz13-preview"><div><b>Vista previa local: ${esc(preview.name)}</b><small style="display:block">No se ha aplicado a otros usuarios.</small></div><button class="btn ghost smallbtn" type="button" onclick="liz13CancelPreview()">Cancelar vista previa</button></section>`:'';
    return `<div class="liz13-manager"><section class="card liz13-hero"><h1 style="margin:0">Diseños LIZ · Fases 2, 3 y 4 completas</h1><p>Cuatro temas nuevos, administración completa y aplicación estable en login, panel, menú, tarjetas, tablas, formularios, modales y móviles.</p><div class="liz13-status"><span>${newThemes.length} temas nuevos</span><span>${custom.length} personalizados</span><span>${retired.length} retirados</span><span>Base segura disponible</span></div></section>${previewBanner}<section class="card"><div class="liz13-theme-head"><div><h2 style="margin:0">Acciones rápidas</h2><p class="small" style="margin:4px 0 0">Los diseños anteriores se pueden retirar sin perder la posibilidad de restaurarlos.</p></div></div><div class="liz13-toolbar" style="margin-top:12px"><button class="btn" type="button" onclick="liz13ApplyMaster('liz-claro-elegante')">Aplicar Claro Elegante</button><button class="btn ghost" type="button" onclick="liz13ApplyMaster('${BASE_ID}')">Volver a Base Segura</button><button class="btn danger" type="button" onclick="liz13RetireLegacy()">Retirar todos los diseños anteriores</button></div></section><section><h2>Nuevos diseños creados para LIZ</h2><div class="liz13-theme-grid">${newThemes.map(card).join('')||'<div class="card liz13-empty">Los nuevos diseños se cargarán al actualizar el servidor.</div>'}</div></section>${base.length?`<details class="card"><summary><b>Base segura protegida</b></summary><div class="liz13-theme-grid" style="margin-top:12px">${base.map(card).join('')}</div></details>`:''}${custom.length?`<section class="card"><h2>Diseños personalizados</h2><div class="liz13-theme-grid">${custom.map(card).join('')}</div></section>`:''}${extraBuiltIn.length?`<details class="card"><summary><b>Otros diseños incluidos (${extraBuiltIn.length})</b></summary><div class="liz13-theme-grid" style="margin-top:12px">${extraBuiltIn.map(card).join('')}</div></details>`:''}${assignmentSection()}${retired.length?`<details class="card"><summary><b>Diseños retirados (${retired.length})</b></summary><div class="liz13-theme-grid" style="margin-top:12px">${retired.map(card).join('')}</div></details>`:''}${form(edit)}<section class="card"><h2>Importar o exportar un diseño</h2><p class="small">La exportación no incluye usuarios ni información del sistema; solo los colores y medidas del diseño.</p><div class="liz13-toolbar"><button class="btn ghost" type="button" onclick="liz13ExportActive()">Exportar diseño activo</button></div><textarea id="liz13ImportJson" class="inp liz13-import-area" placeholder='Pegue aquí el JSON de un diseño'></textarea><div class="liz13-toolbar" style="margin-top:10px"><button class="btn" type="button" onclick="liz13ImportDesign()">Importar como diseño nuevo</button></div></section></div>`;
  };

  function renderCompleteDesignTab(data){
    if(!designLoadCompleted)queueMicrotask(()=>ensureDesignDataFromServer(false));
    const intro='<section class="card liz13-system-intro"><h2 style="margin:0">Diseños del sistema</h2><p class="small" style="margin:5px 0 0">Los diseños del panel y los diseños del APK son independientes. Los cuatro diseños nuevos aparecen primero y pueden probarse sin afectar a otros usuarios.</p></section>';
    const manager=window.vf183DesignManagerHtml();
    const pos=typeof window.vf183PosDesignTemplate==='function'
      ? window.vf183PosDesignTemplate(data||window.state?.data||{})
      : '';
    return intro+manager+pos;
  }
  window.vf183DesignTabHtml=renderCompleteDesignTab;
  try{vf183DesignTabHtml=renderCompleteDesignTab}catch{}

  function mountDesignManager(){
    if(window.state?.tab!=='diseno')return;
    const page=document.querySelector('.liz-v2-page-content');
    if(!page)return;
    page.closest('.liz-v2-admin-main')?.classList.add('liz13-design-page-active');
    if(page.querySelector('.liz13-manager')){
      page.dataset.liz13Mounted='1';
      return;
    }
    /*
     * Respaldo independiente del motor histórico: si el render principal
     * conserva una función antigua, se reemplaza el contenido de la pestaña
     * Diseño por el gestor HF13.1 y se conserva debajo la configuración APK.
     */
    page.innerHTML=renderCompleteDesignTab(window.state?.data||{});
    page.dataset.liz13Mounted='1';
    if(typeof window.lizV2EnhancePage==='function'){
      try{window.lizV2EnhancePage(page.closest('.liz-v2-admin-main'))}catch{}
    }
  }

  function adminDesignArray(){
    window.state.data=window.state.data||{};
    if(!Array.isArray(window.state.data.adminDesigns))window.state.data.adminDesigns=[];
    return window.state.data.adminDesigns;
  }
  function upsertAdminDesignLocal(item){
    if(!item||!item.id)return;
    const list=adminDesignArray();
    const index=list.findIndex(row=>String(row?.id||'')===String(item.id));
    if(index>=0)list[index]={...list[index],...item};
    else list.push({...item});
    const activeId=String(window.state?.data?.adminDesign?.id||'');
    if(activeId&&activeId===String(item.id))window.state.data.adminDesign={...(window.state.data.adminDesign||{}),...item};
  }
  function removeAdminDesignLocal(id){
    const value=String(id||'');
    window.state.data=window.state.data||{};
    window.state.data.adminDesigns=adminDesignArray().filter(row=>String(row?.id||'')!==value);
    if(String(window.state.data.adminDesign?.id||'')===value)window.state.data.adminDesign=null;
  }
  function renderAdminDesignsImmediate(options={}){
    const scrollY=window.scrollY;
    if(window.state?.tab==='diseno'){
      if(typeof window.render==='function')window.render();
      queueMicrotask(()=>{
        mountDesignManager();
        if(options.scrollToForm){
          const form=document.getElementById('vf183DesignName');
          if(form){
            form.scrollIntoView({block:'center',behavior:'auto'});
            if(options.focus!==false)form.focus({preventScroll:true});
          }
        }else{
          window.scrollTo(0,scrollY);
        }
      });
    }
  }
  async function syncAdminDesignsBackground(){
    designLoadCompleted=false;
    try{
      await ensureDesignDataFromServer(true);
      renderAdminDesignsImmediate();
    }catch(error){
      console.warn('HF19: no se pudo confirmar la lista de diseños',error);
    }
  }
  function setDesignActionBusy(button,busy,label){
    if(!button)return;
    if(busy){
      button.dataset.liz19Text=button.textContent||'';
      button.disabled=true;
      button.textContent=label||'Guardando…';
    }else{
      button.disabled=false;
      if(button.dataset.liz19Text)button.textContent=button.dataset.liz19Text;
      delete button.dataset.liz19Text;
    }
  }

  window.liz13ReloadDesigns=async function(){
    designLoadCompleted=false;
    await ensureDesignDataFromServer(true);
    renderAdminDesignsImmediate();
  };

  window.liz13Preview=function(id){const d=byId(id);if(!d||d.archived===true)return;window.state.liz13PreviewDesignId=String(id);applyTheme();window.render?.()};
  window.liz13CancelPreview=function(){window.state.liz13PreviewDesignId='';window.state.liz13FormPreview=null;applyTheme();window.render?.()};
  window.liz13Edit=function(id){window.state.vf183DesignEditId=String(id);renderAdminDesignsImmediate({scrollToForm:true})};
  window.liz13New=function(){window.state.vf183DesignEditId='';renderAdminDesignsImmediate({scrollToForm:true})};
  window.liz13PreviewForm=function(){
    if(typeof window.vf183ReadDesignForm!=='function')return;
    const d=window.vf183ReadDesignForm();window.state.liz13FormPreview={...d,id:'__form_preview__',name:d.name||'Vista previa'};window.state.liz13PreviewDesignId='__form_preview__';applyTheme();window.render?.();
  };
  window.vf183SaveDesign=async function(id){
    if(typeof window.isSuperAdmin==='function'&&!window.isSuperAdmin())return alert('Solo el Master');
    if(typeof window.vf183ReadDesignForm!=='function')return alert('No se pudo leer el formulario');
    const body=window.vf183ReadDesignForm();
    if(!body.name)return alert('Escriba el nombre del diseño');
    const button=document.activeElement instanceof HTMLButtonElement?document.activeElement:null;
    setDesignActionBusy(button,true,id?'Guardando…':'Creando…');
    try{
      const path=id?'/api/admin-designs/'+encodeURIComponent(id):'/api/admin-designs';
      const r=await window.api(path,{method:id?'PATCH':'POST',body:JSON.stringify(body)});
      if(!r?.ok)return alert(r?.message||'No se pudo guardar');
      const item=r.data||{...body,id:id||('local-'+Date.now())};
      upsertAdminDesignLocal(item);
      window.state.vf183DesignEditId=String(item.id||id||'');
      window.state.liz13FormPreview=null;
      if(String(window.state?.data?.adminDesign?.id||'')===String(item.id||'')){
        window.state.data.adminDesign={...(window.state.data.adminDesign||{}),...item};
        lastAppliedSignature='';
        applyTheme();
      }
      renderAdminDesignsImmediate({scrollToForm:true,focus:false});
      queueMicrotask(syncAdminDesignsBackground);
      alert(id?'Diseño actualizado inmediatamente.':'Diseño creado inmediatamente.');
    }finally{
      setDesignActionBusy(button,false);
    }
  };

  async function post(path,body){return window.api(path,{method:'POST',body:JSON.stringify(body||{})})}
  window.liz13ApplyMaster=async function(id){if(!confirm('¿Aplicar este diseño al Administrador Master?'))return;const r=await post('/api/admin-designs/'+encodeURIComponent(id)+'/assign',{target:'master'});if(!r.ok)return alert(r.message||'No se pudo aplicar');const item=byId(id);window.state.data=window.state.data||{};if(item)window.state.data.adminDesign={...item};window.state.liz13PreviewDesignId='';lastAppliedSignature='';applyTheme();renderAdminDesignsImmediate();queueMicrotask(syncAdminDesignsBackground);alert('Diseño aplicado inmediatamente al Master.')};
  window.liz13AssignUser=async function(userId){const id=document.getElementById('liz13-user-design-'+userId)?.value;if(!id)return;const r=await post('/api/admin-designs/'+encodeURIComponent(id)+'/assign',{target:'subadmin',userId});if(!r.ok)return alert(r.message||'No se pudo asignar');await window.refresh();alert('Diseño aplicado al subadministrador.')};
  window.liz13AssignAll=async function(){const id=document.getElementById('liz13AllSubDesign')?.value;if(!id||!confirm('¿Aplicar este diseño a todos los subadministradores?'))return;const r=await post('/api/admin-designs/'+encodeURIComponent(id)+'/assign',{target:'all-subadmins'});if(!r.ok)return alert(r.message||'No se pudo aplicar');await window.refresh();alert(`Diseño aplicado a ${Number(r.assigned||0)} subadministrador(es).`)};
  window.liz13SetDefault=async function(){const id=document.getElementById('liz13DefaultSubDesign')?.value;if(!id)return;const r=await post('/api/admin-designs/'+encodeURIComponent(id)+'/assign',{target:'subadmin-default'});if(!r.ok)return alert(r.message||'No se pudo guardar');await window.refresh();alert('Diseño predeterminado actualizado.')};
  window.liz13Duplicate=async function(id){const d=byId(id);if(!d)return;const r=await window.api('/api/admin-designs',{method:'POST',body:JSON.stringify(designBody(d,true))});if(!r.ok)return alert(r.message||'No se pudo duplicar');if(r.data)upsertAdminDesignLocal(r.data);window.state.vf183DesignEditId=String(r.data?.id||'');renderAdminDesignsImmediate({scrollToForm:true,focus:false});queueMicrotask(syncAdminDesignsBackground);alert('Copia creada inmediatamente.')};
  window.liz13Archive=async function(id){const d=byId(id);if(!d||!confirm(`¿Retirar “${d.name}”?`))return;const r=await post('/api/admin-designs/'+encodeURIComponent(id)+'/archive',{});if(!r.ok)return alert(r.message||'No se pudo retirar');upsertAdminDesignLocal(r.data||{...d,archived:true,enabled:false});renderAdminDesignsImmediate();queueMicrotask(syncAdminDesignsBackground)};
  window.liz13Restore=async function(id){const r=await post('/api/admin-designs/'+encodeURIComponent(id)+'/restore',{});if(!r.ok)return alert(r.message||'No se pudo restaurar');const previous=byId(id)||{};upsertAdminDesignLocal(r.data||{...previous,id,archived:false,enabled:true});renderAdminDesignsImmediate();queueMicrotask(syncAdminDesignsBackground)};
  window.liz13Delete=async function(id){if(!confirm('¿Eliminar definitivamente este diseño personalizado?'))return;const r=await window.api('/api/admin-designs/'+encodeURIComponent(id),{method:'DELETE'});if(!r.ok)return alert(r.message||'No se pudo eliminar');removeAdminDesignLocal(id);if(String(window.state.vf183DesignEditId||'')===String(id))window.state.vf183DesignEditId='';renderAdminDesignsImmediate();queueMicrotask(syncAdminDesignsBackground)};
  window.liz13RetireLegacy=async function(){if(!confirm('Se retirarán los diseños anteriores y cualquier asignación antigua pasará a LIZ · Claro Elegante. Podrá restaurarlos después.'))return;const r=await post('/api/admin-designs/phase234/complete',{retireLegacy:true});if(!r.ok)return alert(r.message||'No se pudo completar la limpieza');await window.refresh();alert(`Proceso completado. Diseños anteriores retirados: ${Number(r.retired||0)}.`)};
  window.liz13ExportActive=function(){const d=currentDesign();const data=designBody(d,false);const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(String(d.name||'diseno').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'diseno')+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},0)};
  window.liz13ImportDesign=async function(){let body;try{body=JSON.parse(document.getElementById('liz13ImportJson')?.value||'')}catch{return alert('El JSON no es válido.')};const r=await window.api('/api/admin-designs',{method:'POST',body:JSON.stringify({...body,name:String(body.name||'Diseño importado')+' · Importado'})});if(!r.ok)return alert(r.message||'No se pudo importar');if(r.data)upsertAdminDesignLocal(r.data);window.state.vf183DesignEditId=String(r.data?.id||'');renderAdminDesignsImmediate({scrollToForm:true,focus:false});queueMicrotask(syncAdminDesignsBackground);alert('Diseño importado y disponible inmediatamente.')};

  async function completeMigration(){
    if(!window.state?.user||typeof window.isSuperAdmin!=='function'||!window.isSuperAdmin())return;
    try{
      if(sessionStorage.getItem(PHASE_KEY)==='1')return;
      const r=await post('/api/admin-designs/phase234/complete',{retireLegacy:true,automatic:true});
      if(r?.ok){sessionStorage.setItem(PHASE_KEY,'1');if(r.changed)await window.refresh()}
    }catch{}
  }

  let mutationPending=false;
  const observer=new MutationObserver(()=>{
    if(mutationPending)return;mutationPending=true;
    requestAnimationFrame(()=>{
      mutationPending=false;
      mountDesignManager();
      if(window.state?.tab==='diseno')ensureDesignDataFromServer(false);
    });
  });
  function boot(){
    applyTheme();ensureCssLast();
    if(document.documentElement)observer.observe(document.documentElement,{subtree:true,childList:true});
    setTimeout(()=>{applyTheme();mountDesignManager()},80);
    setTimeout(()=>{applyTheme();mountDesignManager();ensureDesignDataFromServer(false)},350);
    setTimeout(()=>{applyTheme();mountDesignManager();completeMigration();ensureDesignDataFromServer(true)},1100);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
