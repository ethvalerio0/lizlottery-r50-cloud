'use strict';

const { assertPublicHttpUrl } = require('./url-safety');
const {
  extractJsonCandidates,
  extractHtmlCandidates,
  discoverApiUrls,
  annotateRequestedDate,
  dedupeCandidates
} = require('./extractors');
const {
  normalizeDateValue,
  discoverDateSearchUrls,
  setRequestedDateOnUrl,
  inferDocumentDate
} = require('./date-discovery');
const playwrightAdapter = require('./playwright-adapter');

function getAxios() {
  return require('axios');
}

function normalizeInputUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) throw new Error('URL_REQUERIDA');
  const hadScheme = /^https?:\/\//i.test(raw);
  const primary = hadScheme ? raw : `https://${raw.replace(/^\/+/, '')}`;
  let parsed;
  try { parsed = new URL(primary); } catch { throw new Error('URL_INVALIDA'); }
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('URL_PROTOCOLO_NO_PERMITIDO');
  if (!parsed.hostname) throw new Error('URL_SIN_DOMINIO');

  const candidates = [parsed.toString()];
  if (!hadScheme && parsed.protocol === 'https:') {
    const fallback = new URL(parsed.toString());
    fallback.protocol = 'http:';
    candidates.push(fallback.toString());
  }

  return {
    raw,
    hadScheme,
    normalizedUrl: parsed.toString(),
    candidates: [...new Set(candidates)]
  };
}

async function safeFetch(inputUrl, options = {}) {
  const axios = options.axios || getAxios();
  let current = (await assertPublicHttpUrl(inputUrl, options)).toString();
  const redirects = [];
  const maxRedirects = Math.min(5, Math.max(0, Number(options.maxRedirects ?? 4)));

  for (let step = 0; step <= maxRedirects; step++) {
    const response = await axios.get(current, {
      maxRedirects: 0,
      timeout: Number(options.timeoutMs || 10000),
      responseType: 'text',
      validateStatus: status => status >= 200 && status < 400,
      maxContentLength: Number(options.maxBytes || 4_000_000),
      maxBodyLength: Number(options.maxBytes || 4_000_000),
      headers: {
        'User-Agent': 'LIZLOTTERY-ResultScanner/1.1',
        'Accept': 'application/json,text/html,text/plain;q=0.9,*/*;q=0.5'
      }
    });

    if (response.status >= 300 && response.status < 400 && response.headers?.location) {
      if (step === maxRedirects) throw new Error('URL_TOO_MANY_REDIRECTS');
      const next = new URL(response.headers.location, current).toString();
      current = (await assertPublicHttpUrl(next, options)).toString();
      redirects.push(current);
      continue;
    }

    return {
      status: response.status,
      finalUrl: current,
      redirects,
      headers: response.headers || {},
      text: typeof response.data === 'string' ? response.data : JSON.stringify(response.data)
    };
  }

  throw new Error('URL_FETCH_FAILED');
}

function parseMaybeJson(text, contentType) {
  if (String(contentType || '').toLowerCase().includes('json')) {
    try { return JSON.parse(text); } catch {}
  }
  const trimmed = String(text || '').trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try { return JSON.parse(trimmed); } catch {}
  }
  return null;
}

function extractFromFetched(fetched, adapter, confidence=96) {
  const contentType=String(fetched.headers?.['content-type']||'');
  const directJson=parseMaybeJson(fetched.text,contentType);
  if(directJson){
    return {
      kind:'json',
      candidates:extractJsonCandidates(directJson,{
        adapter,
        confidence,
        documentDate:inferDocumentDate('',fetched.finalUrl),
        sourceUrl:fetched.finalUrl
      }),
      apiUrls:[]
    };
  }
  const documentDate=inferDocumentDate(fetched.text,fetched.finalUrl);
  return {
    kind:'html',
    candidates:extractHtmlCandidates(fetched.text,{
      adapter,
      confidence,
      documentDate,
      sourceUrl:fetched.finalUrl
    }),
    apiUrls:discoverApiUrls(fetched.text,fetched.finalUrl)
  };
}

async function scanUrl(url, options = {}) {
  const input = normalizeInputUrl(url);
  const requestedDate = normalizeDateValue(options.date || '');
  const stages = [];
  const attemptedDateUrls = [];
  const inputAttempts = [];
  const apiBodies = [];
  let discoveredApiCount = 0;
  let xhrResponses = 0;
  let finalUrl = input.normalizedUrl;
  let candidates = [];
  const fetchedUrls = new Set();

  async function fetchOnce(target, label, confidence=96) {
    const key=String(target||'');
    if(!key||fetchedUrls.has(key))return null;
    fetchedUrls.add(key);
    try{
      const fetched=await safeFetch(key,options);
      attemptedDateUrls.push({url:fetched.finalUrl,stage:label,ok:true});
      const extracted=extractFromFetched(fetched,label,confidence);
      candidates.push(...extracted.candidates);
      return {fetched,extracted};
    }catch(error){
      attemptedDateUrls.push({url:key,stage:label,ok:false,error:String(error?.message||error).slice(0,120)});
      return null;
    }
  }

  let first = null;
  let firstError = null;

  for (const candidateUrl of input.candidates) {
    try {
      first = await safeFetch(candidateUrl, options);
      inputAttempts.push({ url: candidateUrl, ok: true });
      break;
    } catch (error) {
      firstError = error;
      inputAttempts.push({
        url: candidateUrl,
        ok: false,
        error: String(error?.message || error).slice(0, 160)
      });
    }
  }

  if (!first) {
    const reason = String(firstError?.message || firstError || 'No se pudo abrir la URL');
    const error = new Error(`NO_SE_PUDO_ABRIR_URL:${reason}`);
    error.inputAttempts = inputAttempts;
    throw error;
  }

  fetchedUrls.add(input.raw);
  fetchedUrls.add(first.finalUrl);
  finalUrl = first.finalUrl;
  const initial = extractFromFetched(first,'initial',98);
  candidates.push(...initial.candidates);
  stages.push({stage:initial.kind==='json'?'json-api':'html-static+embedded-json',found:initial.candidates.length,ok:true});

  let dateTargets=[];
  if(requestedDate){
    if(initial.kind==='html'){
      dateTargets.push(...discoverDateSearchUrls(first.text,first.finalUrl,requestedDate));
    }else{
      dateTargets.push(...setRequestedDateOnUrl(first.finalUrl,requestedDate,{appendCommon:true}));
    }
    dateTargets=[...new Set(dateTargets)].filter(x=>x!==first.finalUrl).slice(0,8);
    for(const target of dateTargets){
      await fetchOnce(target,'date-source-search',97);
    }
  }
  stages.push({stage:'date-source-search',found:dateTargets.length,ok:true,requestedDate:requestedDate||null});

  const htmlDocs=[{text:first.text,url:first.finalUrl,kind:initial.kind}];
  for(const attempt of attemptedDateUrls.filter(x=>x.ok)){
    // API discovery is also repeated below from the original document; successful
    // date URLs are represented in diagnostics even when not HTML.
  }

  const apiSet=new Set(initial.apiUrls||[]);
  if(initial.kind==='html'){
    for(const target of dateTargets){
      try{
        // Re-fetch is avoided by fetchedUrls in the main flow; URL discovery from
        // the original HTML remains the primary generic source of endpoints.
        for(const endpoint of discoverApiUrls(first.text,target))apiSet.add(endpoint);
      }catch{}
    }
  }

  const apiUrls=[...apiSet].slice(0,20);
  discoveredApiCount=apiUrls.length;
  stages.push({stage:'api-xhr-discovery',found:apiUrls.length,ok:true});

  for(const endpoint of apiUrls.slice(0,10)){
    const targets=requestedDate
      ? [...new Set([endpoint,...setRequestedDateOnUrl(endpoint,requestedDate,{appendCommon:true})])].slice(0,4)
      : [endpoint];
    for(const target of targets){
      const result=await fetchOnce(target,'discovered-api',96);
      if(result){
        if(result.extracted.candidates.length)apiBodies.push(target);
        xhrResponses++;
      }
    }
  }

  if (options.allowBrowser !== false) {
    const browserTarget=(dateTargets[0]||first.finalUrl);
    const browser = await playwrightAdapter.scanWithPlaywright(browserTarget, {
      ...options,
      requestedDate
    });
    stages.push({
      stage: 'playwright',
      found: 0,
      ok: browser.ok === true,
      available: browser.available === true,
      dateControlApplied: browser.dateControlApplied === true,
      reason: browser.reason || null
    });

    if (browser.ok) {
      const documentDate=inferDocumentDate(browser.html,browser.finalUrl);
      const browserHtml = extractHtmlCandidates(browser.html, {
        adapter:'browser-dom', confidence:97, documentDate, sourceUrl:browser.finalUrl
      });
      candidates.push(...browserHtml);

      for (const response of browser.bodies || []) {
        const data = parseMaybeJson(response.text, response.contentType);
        if (data) {
          candidates.push(...extractJsonCandidates(data, {
            adapter:'browser-xhr',
            confidence:99,
            documentDate:inferDocumentDate('',response.url),
            sourceUrl:response.url
          }));
        }
      }
      xhrResponses += Number(browser.responses || 0);
      finalUrl = browser.finalUrl || finalUrl;
    }
  }

  candidates = annotateRequestedDate(dedupeCandidates(candidates),requestedDate);
  const matched=candidates.filter(x=>x.dateConfirmed&&(!requestedDate||x.date===requestedDate));
  const other=candidates.filter(x=>x.dateConfirmed&&requestedDate&&x.date!==requestedDate);
  const unconfirmed=candidates.filter(x=>!x.dateConfirmed);
  const cap = playwrightAdapter.capability();

  return {
    ok: true,
    requestedUrl: input.raw,
    normalizedUrl: input.normalizedUrl,
    inputSchemeAdded: input.hadScheme === false,
    inputAttempts,
    requestedDate,
    finalUrl,
    source: new URL(finalUrl).hostname,
    mode: stages.filter(s => Number(s.found || 0) > 0).map(s => s.stage).join('+') || 'sin-resultados',
    detectedCount: candidates.length,
    confirmedDateCount: candidates.length-unconfirmed.length,
    matchedDateCount: matched.length,
    otherDateCount: other.length,
    unconfirmedDateCount: unconfirmed.length,
    xhrResponses,
    apiUrlsFound: discoveredApiCount,
    browserAvailable: cap.available,
    browserReason: cap.reason,
    dateSearch: {
      requestedDate,
      attempts: attemptedDateUrls.length,
      successfulAttempts: attemptedDateUrls.filter(x=>x.ok).length
    },
    stages,
    results: candidates
  };
}

module.exports = {
  normalizeInputUrl,
  safeFetch,
  parseMaybeJson,
  extractFromFetched,
  scanUrl
};
