'use strict';

(() => {
  const RC = {
    tab: sessionStorage.getItem('liz_rc_tab') || 'resultados',
    date: normalizeCenterDate(sessionStorage.getItem('liz_rc_date'), today()),
    state: null,
    preview: null,
    busy: false,
    scanning: false,
    scanUrl: sessionStorage.getItem('liz_rc_scan_url') || '',
    scanError: '',
    enhancedRoot: null
  };

  const TABS = [
    ['resultados', 'Resultados'],
    ['scanner', 'Escáner URL'],
    ['origenes', 'Orígenes'],
    ['comparacion', 'Comparación'],
    ['conflictos', 'Conflictos'],
    ['diagnostico', 'Diagnóstico']
  ];

  function isoDate(year, month, day) {
    const y=Number(year),m=Number(month),d=Number(day);
    if(!Number.isInteger(y)||!Number.isInteger(m)||!Number.isInteger(d)||y<2000||y>2100||m<1||m>12||d<1||d>31)return '';
    const probe=new Date(Date.UTC(y,m-1,d));
    if(probe.getUTCFullYear()!==y||probe.getUTCMonth()!==m-1||probe.getUTCDate()!==d)return '';
    return `${String(y).padStart(4,'0')}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  }

  function today() {
    try {
      const parts=new Intl.DateTimeFormat('en-US',{
        timeZone:'America/Santo_Domingo',
        year:'numeric',month:'2-digit',day:'2-digit'
      }).formatToParts(new Date());
      const map=Object.fromEntries(parts.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
      return isoDate(map.year,map.month,map.day) || new Date().toISOString().slice(0,10);
    } catch {
      return new Date().toISOString().slice(0,10);
    }
  }

  function normalizeCenterDate(value, fallback='') {
    const raw=String(value||'').trim();
    if(!raw)return fallback;
    let m=raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/);
    if(m)return isoDate(m[1],m[2],m[3]) || fallback;
    m=raw.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
    if(m)return isoDate(m[3],m[2],m[1]) || fallback;
    return fallback;
  }

  function setWorkingDate(value, fallback=today()) {
    const normalized=normalizeCenterDate(value,'') || normalizeCenterDate(fallback,'') || today();
    RC.date=normalized;
    try{sessionStorage.setItem('liz_rc_date',normalized)}catch{}
    const toolbarDate=document.getElementById('lizRcDate');
    if(toolbarDate&&toolbarDate.value!==normalized)toolbarDate.value=normalized;
    return normalized;
  }

  function isDateError(error) {
    return /RESULT_CENTER_DATE_INVALID|Fecha inv[aá]lida/i.test(String(error?.message||error||''));
  }

  function friendlyCenterError(error) {
    const raw=String(error?.message||error||'No se pudo completar la operación.');
    if(isDateError(error))return 'La fecha seleccionada no es válida. Seleccione una fecha del calendario.';
    return raw.replace(/^RESULT_CENTER_[A-Z0-9_]+:?\s*/,'').trim() || 'No se pudo completar la operación.';
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  function token() {
    for (const key of ['vf_token','vf_sadmin_token','token','authToken','access_token','accessToken','jwt','sessionToken','adminToken']) {
      const value = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (value) return value;
    }
    return '';
  }

  async function request(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    const t = token();
    if (t) headers.Authorization = `Bearer ${t}`;
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';

    const response = await fetch(path, {
      method: options.method || 'GET',
      credentials: 'include',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });

    const data = await response.json().catch(() => ({ ok: false, message: 'Respuesta inválida del servidor.' }));
    if (!response.ok || data.ok === false) throw new Error(data.message || `HTTP ${response.status}`);
    return data;
  }

  function toast(message, bad = false) {
    let el = document.getElementById('lizRcToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'lizRcToast';
      el.className = 'liz-rc-toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.toggle('bad', bad);
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 3500);
  }

  function isResultsView() {
    return Array.from(document.querySelectorAll('h1')).find(h => /Resultados por fecha e historial/i.test(h.textContent || ''));
  }

  function toolbarHtml() {
    return `<div class="liz-rc-head">
      <div class="liz-rc-brand">
        <div class="liz-rc-title">Centro de Resultados</div>
        <div class="liz-rc-sub">Resultados oficiales, búsqueda por fecha, fuentes y comparación.</div>
      </div>
    </div>
    <div class="liz-rc-controlbar">
      <div class="liz-rc-control-copy">
        <b>Fecha de trabajo</b>
        <span>Esta fecha se usa para consultar las fuentes; nunca se inventa como fecha del resultado.</span>
      </div>
      <div class="liz-rc-datebox">
        <label><span>Fecha</span>
          <input id="lizRcDate" type="date" value="${esc(RC.date)}">
        </label>
        <button class="btn liz-rc-sync-btn" data-rc-action="sync-date">Sincronizar fecha</button>
      </div>
    </div>
    <div class="liz-rc-tabs">
      ${TABS.map(([key,label]) => `<button type="button" class="liz-rc-tab ${RC.tab===key?'active':''}" data-rc-tab="${key}">${esc(label)}</button>`).join('')}
    </div>`;
  }

  function enhance() {
    const heading = isResultsView();
    if (!heading) {
      RC.enhancedRoot = null;
      document.body.classList.remove('liz-rc-single-scroll');
      return;
    }
    const parent = heading.parentElement;
    if (!parent || parent.dataset.lizRcEnhanced === '1') return;

    parent.dataset.lizRcEnhanced = '1';
    RC.enhancedRoot = parent;
    document.body.classList.add('liz-rc-single-scroll');
    setWorkingDate(RC.date);

    const toolbar = document.createElement('div');
    toolbar.className = 'liz-rc-toolbar';
    toolbar.innerHTML = toolbarHtml();

    const panel = document.createElement('div');
    panel.className = 'liz-rc-panel';
    panel.id = 'lizRcPanel';

    parent.insertBefore(toolbar, heading);
    parent.insertBefore(panel, heading);

    const legacyNodes = Array.from(parent.children).filter(node => node !== toolbar && node !== panel);
    legacyNodes.forEach(node => node.dataset.lizRcLegacy = '1');

    toolbar.addEventListener('click', onToolbarClick);
    toolbar.addEventListener('change', onToolbarChange);
    panel.addEventListener('click', onPanelClick);
    panel.addEventListener('change', onPanelChange);

    applyTab();
    hookLegacyDateInputs(parent);
  }

  function applyTab() {
    const root = RC.enhancedRoot;
    if (!root) return;

    root.querySelectorAll('[data-liz-rc-legacy="1"]').forEach(node => {
      node.style.display = RC.tab === 'resultados' ? '' : 'none';
    });

    const panel = root.querySelector('#lizRcPanel');
    if (!panel) return;
    panel.style.display = RC.tab === 'resultados' ? 'none' : '';

    root.querySelectorAll('[data-rc-tab]').forEach(button => {
      button.classList.toggle('active', button.dataset.rcTab === RC.tab);
    });

    if (RC.tab === 'scanner') {
      renderPanel();
      void loadState(true);
    } else if (RC.tab !== 'resultados') {
      void loadState(false);
    }
  }

  async function loadState(silent=false, recovered=false) {
    const panel = document.getElementById('lizRcPanel');
    if (!panel) return;

    const safeDate=normalizeCenterDate(RC.date,'');
    if(!safeDate){
      setWorkingDate(today());
      if(!recovered)return loadState(silent,true);
    }else{
      setWorkingDate(safeDate);
    }

    if(!silent)panel.innerHTML='<div class="card"><div class="liz-rc-loading">Cargando Centro de Resultados…</div></div>';
    try {
      RC.state = await request(`/api/results-center/state?date=${encodeURIComponent(RC.date)}`);
      renderPanel();
    } catch (error) {
      if(isDateError(error)&&!recovered){
        setWorkingDate(today());
        toast('La fecha guardada anteriormente no era válida. Se restauró la fecha de hoy.',true);
        return loadState(silent,true);
      }
      const message=friendlyCenterError(error);
      if(RC.tab==='scanner'){
        renderPanel();
        toast(message,true);
      }else if(!silent){
        panel.innerHTML=`<div class="card"><div class="liz-rc-error">${esc(message)}</div></div>`;
      }else{
        toast(message,true);
      }
    }
  }

  function statusBadge(state) {
    const key = String(state || 'pending').toLowerCase();
    const labels = {
      approved:'APROBADO',
      conflict:'CONFLICTO',
      single_source_pending:'FUENTE ÚNICA · PENDIENTE',
      single_source_stable:'FUENTE ÚNICA · ESTABLE',
      disabled:'DESHABILITADO',
      pending:'PENDIENTE'
    };
    return `<span class="liz-rc-badge ${esc(key)}">${esc(labels[key] || key.toUpperCase())}</span>`;
  }

  function renderPanel() {
    const panel = document.getElementById('lizRcPanel');
    if (!panel) return;

    if (RC.tab === 'scanner') {
      panel.innerHTML = scannerHtml();
      return;
    }
    if(!RC.state){
      panel.innerHTML='<div class="card"><div class="liz-rc-error">No se pudo cargar el estado del Centro de Resultados.</div></div>';
      return;
    }

    if (RC.tab === 'origenes') panel.innerHTML = originsHtml();
    else if (RC.tab === 'comparacion') panel.innerHTML = comparisonHtml();
    else if (RC.tab === 'conflictos') panel.innerHTML = conflictsHtml();
    else if (RC.tab === 'diagnostico') panel.innerHTML = diagnosticsHtml();
  }

  function normalizeScanUrl(value) {
    const raw=String(value||'').trim();
    if(!raw) throw new Error('Escribe la dirección de la página de resultados.');
    const candidate=/^https?:\/\//i.test(raw)?raw:`https://${raw.replace(/^\/+/, '')}`;
    let parsed;
    try{parsed=new URL(candidate)}catch{throw new Error('La dirección no parece válida. Puedes pegar ejemplo.com/resultados.')}
    if(!['http:','https:'].includes(parsed.protocol)||!parsed.hostname)throw new Error('La dirección debe ser una página web válida.');
    return parsed.toString();
  }

  function friendlyScanError(error) {
    const raw=String(error?.message||error||'No se pudo analizar la página.');
    if(/URL_DNS|PRIVATE|LOCALHOST|SSRF|URL_HOST/i.test(raw))return 'La dirección apunta a una red privada o no es accesible desde el servidor.';
    if(/TIMEOUT|ECONNABORTED|ETIMEDOUT/i.test(raw))return 'La página tardó demasiado en responder. Intenta otra vez o verifica la dirección.';
    if(/ENOTFOUND|EAI_AGAIN|DNS/i.test(raw))return 'No se encontró ese dominio. Revisa que la dirección esté escrita correctamente.';
    if(/NO_SE_PUDO_ABRIR_URL/i.test(raw))return 'No se pudo abrir esa página. Revisa la dirección o prueba la página principal del sitio.';
    return raw.replace(/^NO_SE_PUDO_ABRIR_URL:/,'').slice(0,300);
  }

  function scannerHtml() {
    const preview = RC.preview;
    return `<div class="card">
      <h2>Escáner de resultados por URL</h2>
      <p class="small">Pega la página donde aparecen los resultados. Puedes escribir el dominio sin https://; LIZLOTTERY lo completa automáticamente.</p>
      <div class="liz-rc-scan-form">
        <label class="liz-rc-field liz-rc-url-field"><span>Dirección de resultados</span>
          <input id="lizRcScanUrl" class="inp" type="text" inputmode="url" autocomplete="url" spellcheck="false" placeholder="ejemplo.com/resultados" maxlength="2048" value="${esc(RC.scanUrl||'')}">
          <small>Ejemplo: loteria.com/resultados o https://loteria.com/resultados</small>
        </label>
        <label class="liz-rc-field"><span>Fecha que deseas buscar</span>
          <input id="lizRcScanDate" class="inp" type="date" value="${esc(RC.date)}">
          <small>La fuente debe confirmar esta fecha.</small>
        </label>
        <button class="btn liz-rc-scan-btn" data-rc-action="scan-url" ${RC.scanning?'disabled':''}>${RC.scanning?'Buscando…':'Buscar resultados'}</button>
      </div>
      ${RC.scanError?`<div class="liz-rc-scan-error"><b>No se pudo completar la búsqueda</b><span>${esc(RC.scanError)}</span><small>La URL quedó guardada para que puedas corregirla sin volver a escribirla.</small></div>`:''}
    </div>
    ${preview ? `<div class="card liz-rc-scan-preview">
      <div class="liz-rc-scan-summary">
        <div><b>Escaneo completado</b><div class="small">${esc(preview.source || preview.finalUrl || '')}</div></div>
        <div>${Number(preview.detectedCount || 0)} resultado(s)</div>
      </div>
      <div class="small">URL utilizada: <b>${esc(preview.normalizedUrl || preview.finalUrl || preview.requestedUrl || '—')}</b></div>
      <div class="small">Modo: ${esc(preview.mode || '—')}</div>
      <div class="liz-rc-note">Fecha solicitada: <b>${esc(preview.requestedDate || RC.date)}</b> · Coinciden con la fecha: <b>${Number(preview.matchedDateCount||0)}</b> · Otras fechas: <b>${Number(preview.otherDateCount||0)}</b> · FECHA NO CONFIRMADA: <b>${Number(preview.unconfirmedDateCount||0)}</b> · búsquedas directas en fuente: <b>${Number(preview.dateSearch?.attempts||0)}</b></div>
      ${preview.browserReason ? `<div class="liz-rc-note">${esc(preview.browserReason)}</div>` : ''}
      <div class="liz-rc-results-list">${(preview.results || []).map(row => `<div class="liz-rc-result-row">
        <div><b>${esc(row.draw)}</b><small>${row.dateConfirmed ? `Fecha: ${esc(row.date)}${row.requestedDateMatch?' · CONFIRMADA':' · OTRA FECHA'}` : 'FECHA NO CONFIRMADA'}${row.dateEvidence?` · ${esc(row.dateEvidence)}`:''}${row.time?` · ${esc(row.time)}`:''}</small></div>
        <div class="liz-rc-numbers">${row.numbers.map(n => `<span>${esc(n)}</span>`).join('')}</div>
      </div>`).join('') || '<div class="small">No se detectaron resultados reconocibles.</div>'}</div>
      <div class="liz-rc-actions">
        <button class="btn" data-rc-action="save-origin" ${preview.detectedCount ? '' : 'disabled'}>Guardar como origen</button>
      </div>
    </div>` : ''}`;
  }

  function originsHtml() {
    return `<div class="card">
      <div class="liz-rc-section-head"><div><h2>Orígenes de resultados</h2><p class="small">Cada URL permanece independiente. Desactivar un origen no lo elimina.</p></div>
      <button class="btn" data-rc-action="hub-sync">Sincronizar Hub</button></div>
      <div class="liz-rc-origin-list">${(RC.state.origins || []).map(origin => `<div class="liz-rc-origin">
        <div class="liz-rc-origin-main">
          <label class="liz-rc-switch"><input type="checkbox" data-rc-origin-active="${esc(origin.id)}" ${origin.active?'checked':''}><span></span></label>
          <div><b>${esc(origin.name)}</b><div class="small">${origin.type==='hub'?'Integrado · resultados finales aprobados':esc(origin.url || '')}</div></div>
        </div>
        <div class="liz-rc-origin-meta"><span>${esc(origin.lastStatus || 'never')}</span><span>${Number(origin.lastDetected || 0)} detectados</span></div>
        <div class="liz-rc-actions">
          <button class="btn smallbtn" data-rc-sync-origin="${esc(origin.id)}">Sincronizar</button>
          ${origin.builtIn?'':`<button class="btn smallbtn danger" data-rc-delete-origin="${esc(origin.id)}">Eliminar</button>`}
        </div>
      </div>`).join('')}</div>
    </div>`;
  }

  function sourceUseChecked(sourceId, draw) {
    const key = `${sourceId}|${draw}`;
    return RC.state?.policy?.sourceDrawEnabled?.[key] !== false;
  }

  function drawEnabled(draw) {
    return RC.state?.policy?.drawEnabled?.[draw] !== false;
  }

  function comparisonHtml() {
    const rows = RC.state.comparisons || [];
    return `<div class="card">
      <div class="liz-rc-section-head"><div><h2>Comparación automática</h2><p class="small">${esc(RC.date)} · coincidencias, conflictos y estabilidad.</p></div>
      <button class="btn" data-rc-action="sync-date">Actualizar comparación</button></div>
      <div class="liz-rc-compare-list">${rows.map(row => `<div class="liz-rc-compare ${esc(row.state)}">
        <div class="liz-rc-compare-head">
          <div><b>${esc(row.canonicalDraw)}</b><div class="liz-rc-numbers">${(row.numbers||[]).map(n=>`<span>${esc(n)}</span>`).join('')}</div></div>
          <div>${statusBadge(row.state)}</div>
        </div>
        <label class="liz-rc-enable"><input type="checkbox" data-rc-draw-enabled="${esc(row.canonicalDraw)}" ${drawEnabled(row.canonicalDraw)?'checked':''}> Sorteo habilitado</label>
        <div class="liz-rc-observations">${(row.observations||[]).map(obs => `<label>
          <input type="checkbox" data-rc-source-draw="${esc(obs.sourceId)}" data-rc-draw="${esc(row.canonicalDraw)}" ${sourceUseChecked(obs.sourceId,row.canonicalDraw)?'checked':''}>
          <b>${esc(obs.source || obs.sourceId)}</b>
          <span>${(obs.numbers||[]).map(esc).join(' ')}</span>
        </label>`).join('')}</div>
        ${row.stability ? `<div class="small">Estabilidad: ${Number(row.stability.count||0)}/${Number(row.stability.threshold||2)}</div>` : ''}
        ${row.variants?.length>1 ? `<div class="liz-rc-variants">${row.variants.map(v=>`<div>${esc(v.sourceIds.join(', '))} → <b>${v.numbers.map(esc).join(' ')}</b></div>`).join('')}</div>`:''}
      </div>`).join('') || '<div class="small">No hay observaciones para esta fecha.</div>'}</div>
    </div>`;
  }

  function conflictsHtml() {
    const conflicts = (RC.state.comparisons || []).filter(row => row.state === 'conflict');
    const legacy = RC.state.legacyConflicts || [];
    return `<div class="card">
      <h2>Conflictos</h2>
      <p class="small">Los conflictos permanecen visibles para diagnóstico y nunca salen por el feed público.</p>
      <div class="liz-rc-conflicts">${conflicts.map(row => `<div class="liz-rc-conflict">
        <div>${statusBadge(row.state)} <b>${esc(row.canonicalDraw)}</b> · ${esc(row.date)}</div>
        ${row.variants.map(v=>`<div class="small">${esc(v.sourceIds.join(', '))}: <b>${v.numbers.map(esc).join(' ')}</b></div>`).join('')}
      </div>`).join('') || '<div class="small">Sin conflictos del motor para esta fecha.</div>'}</div>
    </div>
    <div class="card"><h2>Revisión protegida de LIZLOTTERY</h2>
      <div class="small">${legacy.length} conflicto(s) del sistema base.</div>
    </div>`;
  }

  function diagnosticsHtml() {
    const cap = RC.state.capabilities || {};
    return `<div class="card">
      <h2>Diagnóstico del escáner</h2>
      <div class="liz-rc-capabilities">
        <span>JSON/API ✓</span><span>HTML ✓</span><span>JSON incrustado ✓</span><span>API/XHR discovery ✓</span>
        <span>Playwright ${cap.playwright?.available?'✓':'—'}</span>
      </div>
      ${cap.playwright?.reason ? `<div class="liz-rc-note">${esc(cap.playwright.reason)}</div>` : ''}
      <div class="liz-rc-diag-list">${(RC.state.diagnostics || []).map(item => `<div class="liz-rc-diag">
        <div><b>${esc(item.source || item.sourceId || 'Origen')}</b><span>${esc(item.mode || '')}</span></div>
        <div class="small">Detectados ${Number(item.detectedCount||0)} · APIs ${Number(item.apiUrlsFound||0)} · XHR ${Number(item.xhrResponses||0)}</div>
        ${item.lastError?`<div class="liz-rc-error small">${esc(item.lastError)}</div>`:''}
      </div>`).join('') || '<div class="small">Todavía no hay diagnósticos.</div>'}</div>
    </div>`;
  }

  async function syncDate() {
    if (RC.busy) return;
    const selected=normalizeCenterDate(RC.date,'');
    if(!selected){
      setWorkingDate(today());
      toast('La fecha anterior no era válida. Se restauró la fecha de hoy.',true);
    }else{
      setWorkingDate(selected);
    }

    RC.busy = true;
    try {
      toast(`Sincronizando ${RC.date}…`);
      await request('/api/results-center/sync-date', { method: 'POST', body: { date: RC.date } });
      await loadState(RC.tab==='scanner');
      if (typeof window.vf189SearchResults === 'function') {
        const from = document.getElementById('vf189DrawFrom');
        const to = document.getElementById('vf189DrawTo');
        if (from) from.value = RC.date;
        if (to) to.value = RC.date;
        await window.vf189SearchResults();
      }
      toast('Resultados sincronizados.');
    } catch (error) {
      toast(friendlyCenterError(error), true);
    } finally {
      RC.busy = false;
    }
  }

  function onToolbarClick(event) {
    const tab = event.target.closest('[data-rc-tab]');
    if (tab) {
      RC.tab = tab.dataset.rcTab;
      sessionStorage.setItem('liz_rc_tab', RC.tab);
      applyTab();
      return;
    }
    if (event.target.closest('[data-rc-action="sync-date"]')) void syncDate();
  }

  function onToolbarChange(event) {
    if (event.target.id === 'lizRcDate') {
      const selected=normalizeCenterDate(event.target.value,'');
      if(!selected){
        event.target.value=RC.date;
        toast('Seleccione una fecha válida del calendario.',true);
        return;
      }
      setWorkingDate(selected);
      void syncDate();
    }
  }

  async function onPanelClick(event) {
    const action = event.target.closest('[data-rc-action]')?.dataset.rcAction;
    if (action === 'sync-date') return void syncDate();

    if (action === 'scan-url') {
      const rawUrl = document.getElementById('lizRcScanUrl')?.value?.trim();
      const dateValue=document.getElementById('lizRcScanDate')?.value || RC.date;
      const date=normalizeCenterDate(dateValue,'');
      if(!date){
        toast('Seleccione una fecha válida para buscar resultados.',true);
        return;
      }
      setWorkingDate(date);
      try {
        normalizeScanUrl(rawUrl);
        RC.scanUrl=rawUrl;
        RC.scanError='';
        RC.scanning=true;
        sessionStorage.setItem('liz_rc_scan_url',RC.scanUrl);
        renderPanel();
        const data = await request('/api/results-center/scan', { method: 'POST', body: { url: rawUrl, date } });
        RC.preview = data.data;
        RC.scanError='';
        toast(`Búsqueda completada: ${Number(data.data.matchedDateCount||0)} resultado(s) de la fecha solicitada.`);
      } catch (error) {
        RC.preview=null;
        RC.scanError=friendlyScanError(error);
        toast(RC.scanError,true);
      } finally {
        RC.scanning=false;
        renderPanel();
        requestAnimationFrame(() => document.querySelector(RC.preview?'.liz-rc-scan-preview':'.liz-rc-scan-error')?.scrollIntoView({block:'nearest',behavior:'smooth'}));
      }
      return;
    }

    if (action === 'save-origin' && RC.preview) {
      try {
        await request('/api/results-center/origins', {
          method: 'POST',
          body: { url: RC.preview.finalUrl || RC.preview.normalizedUrl || RC.preview.requestedUrl, name: RC.preview.source }
        });
        toast('Origen guardado.');
        RC.tab = 'origenes';
        sessionStorage.setItem('liz_rc_tab', RC.tab);
        await loadState();
      } catch (error) { toast(error.message, true); }
      return;
    }

    if (action === 'hub-sync') {
      try {
        await request('/api/results-center/hub/sync', { method:'POST', body:{ date:RC.date } });
        await loadState();
        toast('Hub sincronizado.');
      } catch (error) { toast(error.message, true); }
      return;
    }

    const syncOrigin = event.target.closest('[data-rc-sync-origin]')?.dataset.rcSyncOrigin;
    if (syncOrigin) {
      try {
        await request(`/api/results-center/origins/${encodeURIComponent(syncOrigin)}/sync`, { method:'POST', body:{date:RC.date} });
        await loadState();
        toast('Origen sincronizado.');
      } catch (error) { toast(error.message, true); }
      return;
    }

    const del = event.target.closest('[data-rc-delete-origin]')?.dataset.rcDeleteOrigin;
    if (del && confirm('¿Eliminar este origen?')) {
      try {
        await request(`/api/results-center/origins/${encodeURIComponent(del)}`, { method:'DELETE' });
        await loadState();
        toast('Origen eliminado.');
      } catch (error) { toast(error.message, true); }
    }
  }

  async function onPanelChange(event) {
    const originId = event.target.dataset.rcOriginActive;
    if (originId) {
      try {
        await request(`/api/results-center/origins/${encodeURIComponent(originId)}`, {
          method:'PATCH', body:{active:event.target.checked}
        });
        await loadState();
      } catch (error) { toast(error.message, true); }
      return;
    }

    const draw = event.target.dataset.rcDrawEnabled;
    if (draw) {
      try {
        RC.state = await request(`/api/results-center/policy/draw/${encodeURIComponent(draw)}?date=${encodeURIComponent(RC.date)}`, {
          method:'PATCH', body:{enabled:event.target.checked}
        });
        renderPanel();
      } catch (error) { toast(error.message, true); }
      return;
    }

    const sourceId = event.target.dataset.rcSourceDraw;
    const canonicalDraw = event.target.dataset.rcDraw;
    if (sourceId && canonicalDraw) {
      try {
        RC.state = await request(`/api/results-center/policy/source-draw?date=${encodeURIComponent(RC.date)}`, {
          method:'PATCH',
          body:{sourceId,canonicalDraw,enabled:event.target.checked}
        });
        renderPanel();
      } catch (error) { toast(error.message, true); }
    }
  }

  function hookLegacyDateInputs(root) {
    let timer = null;
    root.addEventListener('change', event => {
      if (!['vf189DrawFrom','vf189DrawTo'].includes(event.target.id)) return;
      const from = normalizeCenterDate(document.getElementById('vf189DrawFrom')?.value,'');
      const to = normalizeCenterDate(document.getElementById('vf189DrawTo')?.value,'');
      if (!from || !to || from !== to) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        setWorkingDate(from);
        void syncDate();
      }, 300);
    });
  }

  let enhanceQueued = false;
  function scheduleEnhance() {
    if (enhanceQueued) return;
    enhanceQueued = true;
    requestAnimationFrame(() => {
      enhanceQueued = false;
      enhance();
    });
  }
  function startEnhanceObserver() {
    const app = document.getElementById('app');
    if (!app) return;
    const observer = new MutationObserver(scheduleEnhance);
    observer.observe(app, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { enhance(); startEnhanceObserver(); }, { once:true });
  } else {
    enhance();
    startEnhanceObserver();
  }
})();
