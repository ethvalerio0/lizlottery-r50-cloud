(function(global){
  const MONTHS=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const DOW=['Do','Lu','Ma','Mi','Ju','Vi','Sa'];
  const registry={};
  const MDP_VER=8;
  let active=null;
  let backdrop=null;
  let popup=null;

  function parseDates(v){
    if(Array.isArray(v)) return [...new Set(v.map(String).filter(isIso))].sort();
    return [...new Set(String(v||'').split(/[,;\s]+/).map(s=>s.trim()).filter(isIso))].sort();
  }
  function isIso(s){ return /^\d{4}-\d{2}-\d{2}$/.test(s); }
  function todayISO(){ return new Date().toISOString().slice(0,10); }
  function fmtDisplay(d){ const p=d.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; }
  function pad(n){ return String(n).padStart(2,'0'); }
  function toIso(y,m,d){ return y+'-'+pad(m+1)+'-'+pad(d); }
  function cmp(a,b){ return a===b?0:(a<b?-1:1); }

  function expandRange(from,to){
    if(!from) return [];
    if(!to) to=from;
    let a=from,b=to;
    if(cmp(a,b)>0){ const t=a; a=b; b=t; }
    const out=[];
    const cur=new Date(a+'T12:00:00');
    const end=new Date(b+'T12:00:00');
    while(cur<=end){
      out.push(cur.toISOString().slice(0,10));
      cur.setDate(cur.getDate()+1);
    }
    return out;
  }

  function syncInput(input, dates){
    const arr=[...dates].sort();
    input.value=arr.join(',');
    input._mdpSelected=arr;
    const ph=input.dataset.mdpPlaceholder||'Desde — Hasta';
    if(!arr.length) input.placeholder=ph;
    else if(arr.length===1) input.placeholder=fmtDisplay(arr[0]);
    else input.placeholder=fmtDisplay(arr[0])+' — '+fmtDisplay(arr[arr.length-1])+' ('+arr.length+' días)';
    try{ input.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
  }

  function ensureModal(){
    if(popup) return;
    backdrop=document.createElement('div');
    backdrop.id='mdpGlobalBackdrop';
    backdrop.className='mdp-backdrop hidden';
    backdrop.setAttribute('onclick','MultiDatePicker.close(false)');
    popup=document.createElement('div');
    popup.id='mdpGlobalPopup';
    popup.className='mdp-popup hidden';
    popup.setAttribute('onclick','event.stopPropagation()');
    document.body.appendChild(backdrop);
    document.body.appendChild(popup);
  }

  function showModal(){
    ensureModal();
    backdrop.classList.remove('hidden');
    backdrop.classList.add('show');
    popup.classList.remove('hidden');
    popup.classList.add('show');
  }

  function hideModal(){
    if(!popup) return;
    backdrop.classList.remove('show');
    backdrop.classList.add('hidden');
    popup.classList.remove('show');
    popup.classList.add('hidden');
  }

  function dayClass(iso, view){
    const {selected,anchor}=view;
    let cls='mdp-day';
    if(iso===todayISO()) cls+=' today';
    if(selected.has(iso)){
      if(anchor&&selected.size>1){
        const arr=[...selected].sort();
        const from=arr[0], to=arr[arr.length-1];
        if(from!==to){
          if(iso===from) cls+=' range-start';
          else if(iso===to) cls+=' range-end';
          else if(cmp(iso,from)>0&&cmp(iso,to)<0) cls+=' in-range';
          else cls+=' sel';
        } else cls+=' sel';
      } else cls+=' sel';
    }
    if(anchor===iso&&selected.size<=1) cls+=' sel anchor';
    return cls;
  }

  function summaryText(view){
    const arr=[...view.selected].sort();
    if(view.anchor&&view.selected.size<=1) return 'Desde '+fmtDisplay(view.anchor)+' · toque fecha final o pulse Guardar/Buscar';
    if(!arr.length) return 'Toque fecha inicio y luego fecha fin (o una sola)';
    if(arr.length===1) return 'Fecha: '+fmtDisplay(arr[0]);
    return fmtDisplay(arr[0])+' — '+fmtDisplay(arr[arr.length-1])+' ('+arr.length+' días)';
  }

  function renderCalendar(){
    if(!active||!popup) return;
    const view=active.view;
    const {year,month}=view;
    const first=new Date(year,month,1);
    const startDow=first.getDay();
    const dim=new Date(year,month+1,0).getDate();
    const prevDim=new Date(year,month,0).getDate();
    let cells='';
    for(let i=0;i<startDow;i++){
      const d=prevDim-startDow+i+1;
      const iso=toIso(month===0?year-1:year,month===0?11:month-1,d);
      cells+='<button type="button" class="'+dayClass(iso,view)+' other" onclick="MultiDatePicker.pickDay(\''+iso+'\');return false">'+d+'</button>';
    }
    for(let d=1;d<=dim;d++){
      const iso=toIso(year,month,d);
      cells+='<button type="button" class="'+dayClass(iso,view)+'" onclick="MultiDatePicker.pickDay(\''+iso+'\');return false">'+d+'</button>';
    }
    const total=startDow+dim;
    const rem=(7-total%7)%7;
    for(let i=1;i<=rem;i++){
      const iso=toIso(month===11?year+1:year,month===11?0:month+1,i);
      cells+='<button type="button" class="'+dayClass(iso,view)+' other" onclick="MultiDatePicker.pickDay(\''+iso+'\');return false">'+i+'</button>';
    }
    const monthOpts=MONTHS.map((m,i)=>'<option value="'+i+'"'+(i===month?' selected':'')+'>'+m+'</option>').join('');
    let yearOpts='';
    for(let y=year-5;y<=year+5;y++) yearOpts+='<option value="'+y+'"'+(y===year?' selected':'')+'>'+y+'</option>';
    popup.innerHTML=
      '<div class="mdp-head mdp-head-touch">'+
        '<button type="button" class="mdp-nav" onclick="MultiDatePicker.nav(-1);return false">‹</button>'+
        '<select class="mdp-month-sel" onchange="MultiDatePicker.setMonth(this.value)">'+monthOpts+'</select>'+
        '<select class="mdp-year-sel" onchange="MultiDatePicker.setYear(this.value)">'+yearOpts+'</select>'+
        '<button type="button" class="mdp-nav" onclick="MultiDatePicker.nav(1);return false">›</button>'+
      '</div>'+
      '<div class="mdp-grid">'+DOW.map(x=>'<div class="mdp-dow">'+x+'</div>').join('')+cells+'</div>'+
      '<div class="mdp-summary">'+summaryText(view)+'</div>'+
      '<div class="mdp-tools">'+
        '<button type="button" class="mdp-clear" onclick="MultiDatePicker.clearDays();return false">Limpiar</button>'+
        '<button type="button" class="mdp-save" onclick="MultiDatePicker.close(\'save\');return false">Guardar</button>'+
        '<button type="button" class="mdp-search" onclick="MultiDatePicker.close(\'search\');return false">Buscar</button>'+
      '</div>';
  }

  function applyDatesToView(view, dates){
    const arr=parseDates(dates);
    view.selected=new Set(arr);
    view.anchor=arr.length===1?arr[0]:null;
    if(arr.length){
      const p=arr[0].split('-');
      view.year=Number(p[0]);
      view.month=Number(p[1])-1;
    }
  }

  function initOne(input){
    if(!input) return;
    if(input._mdpVer===MDP_VER) return;
    if(!input.id) input.id='mdp_'+Math.random().toString(36).slice(2,10);
    if(input.type==='date') input.type='text';
    input.readOnly=true;
    input.classList.add('multi-date-inp');
    input.setAttribute('inputmode','none');
    input.setAttribute('autocomplete','off');
    input.setAttribute('onclick','MultiDatePicker.openInput(this.id);return false');
    if(!input.dataset.mdpPlaceholder) input.dataset.mdpPlaceholder=input.placeholder||'Toque: 2 fechas (Desde — Hasta)';

    const now=new Date();
    const view={year:now.getFullYear(),month:now.getMonth(),selected:new Set(),anchor:null};
    applyDatesToView(view, input.value);
    if(!view.selected.size&&input.dataset.mdpDefaultToday!=='false'){
      const t=todayISO();
      view.selected=new Set([t]);
      view.anchor=t;
    }
    syncInput(input,view.selected);
    registry[input.id]={input,view};
    input._mdpVer=MDP_VER;
    input._mdpGetDates=()=>parseDates(input.value);
    input._mdpSetDates=(dates)=>{ applyDatesToView(view,dates); syncInput(input,view.selected); };
    input._mdpGetRange=()=>{ const d=parseDates(input.value); return {from:d[0]||'',to:d.length?d[d.length-1]:'',dates:d}; };
    input._mdpOpen=()=>global.MultiDatePicker.openInput(input.id);
  }

  function init(root){
    (root||document).querySelectorAll('input[type="date"],input.multi-date,input[data-multi-date]').forEach(initOne);
  }

  const api={
    init,
    initOne,
    parse:parseDates,
    expandRange,
    getDates:(el)=>el?(el._mdpGetDates?el._mdpGetDates():parseDates(el.value)):[],
    getRange:(el)=>el&&el._mdpGetRange?el._mdpGetRange():{from:'',to:'',dates:[]},
    setDates:(el,dates)=>{ if(!el) return; if(el._mdpSetDates) el._mdpSetDates(dates); else el.value=parseDates(Array.isArray(dates)?dates.join(','):dates).join(','); },
    today:todayISO,
    open:(el)=>{ if(el&&el.id) api.openInput(el.id); else if(el&&el._mdpOpen) el._mdpOpen(); },
    openInput(id){
      let item=registry[id];
      if(!item&&typeof document!=='undefined'){
        const input=document.getElementById(id);
        if(input){ initOne(input); item=registry[id]; }
      }
      if(!item) return false;
      active=item;
      showModal();
      renderCalendar();
      return false;
    },
    pickDay(iso){
      if(!active) return false;
      const view=active.view;
      if(!view.anchor){
        view.anchor=iso;
        view.selected=new Set([iso]);
      } else {
        view.selected=new Set(expandRange(view.anchor, iso));
        view.anchor=null;
      }
      syncInput(active.input, view.selected);
      renderCalendar();
      return false;
    },
    pickToday(){
      if(!active) return false;
      const t=todayISO();
      active.view.anchor=null;
      active.view.selected=new Set([t]);
      syncInput(active.input, active.view.selected);
      renderCalendar();
      return false;
    },
    clearDays(){
      if(!active) return false;
      active.view.anchor=null;
      active.view.selected=new Set();
      syncInput(active.input, active.view.selected);
      renderCalendar();
      return false;
    },
    nav(delta){
      if(!active) return false;
      active.view.month+=Number(delta);
      if(active.view.month<0){ active.view.month=11; active.view.year--; }
      if(active.view.month>11){ active.view.month=0; active.view.year++; }
      renderCalendar();
      return false;
    },
    setMonth(m){
      if(!active) return;
      active.view.month=Number(m);
      renderCalendar();
    },
    setYear(y){
      if(!active) return;
      active.view.year=Number(y);
      renderCalendar();
    },
    close(mode){
      if(mode===true) mode='search';
      if((mode==='save'||mode==='search')&&active&&active.input){
        const view=active.view;
        if(view.anchor&&view.selected.size<=1){
          view.selected=new Set([view.anchor]);
          view.anchor=null;
        }
        syncInput(active.input, view.selected);
        if(mode==='search'){
          try{ active.input.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){}
        }
      }
      hideModal();
      active=null;
      return false;
    }
  };

  function bindDynamicInit(){
    if(typeof document==='undefined'||global.__vfMdpDynamicBound) return;
    global.__vfMdpDynamicBound=true;
    const run=()=>init(document);
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run,{once:true});
    else setTimeout(run,0);

    // Las vistas del administrador se crean dinámicamente. Si un calendario
    // aparece después del arranque, se inicializa en el primer toque.
    document.addEventListener('click',(ev)=>{
      const input=ev.target&&ev.target.closest?ev.target.closest('input[type="date"],input.multi-date,input[data-multi-date],input.multi-date-inp'):null;
      if(!input) return;
      // V161: apertura directa y delegada. Funciona aunque la vista haya sido
      // creada después, aunque el input ya se haya convertido de date a text,
      // y aunque el menú persistente reutilice el DOM.
      if(input._mdpVer!==MDP_VER) initOne(input);
      ev.preventDefault();
      ev.stopPropagation();
      if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      api.openInput(input.id);
    },true);

    if(typeof MutationObserver!=='undefined'){
      const obs=new MutationObserver((mutations)=>{
        for(const m of mutations){
          for(const node of m.addedNodes||[]){
            if(!node||node.nodeType!==1) continue;
            if(node.matches&&node.matches('input[type="date"],input.multi-date,input[data-multi-date]')) initOne(node);
            if(node.querySelectorAll) init(node);
          }
        }
      });
      const start=()=>{ if(document.documentElement) obs.observe(document.documentElement,{childList:true,subtree:true}); };
      if(document.documentElement) start(); else document.addEventListener('DOMContentLoaded',start,{once:true});
    }
  }

  global.MultiDatePicker=api;
  bindDynamicInit();
})(typeof window!=='undefined'?window:this);
