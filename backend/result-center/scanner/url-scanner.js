'use strict';

const { assertPublicHttpUrl } = require('./url-safety');
const {
  extractJsonCandidates,
  extractHtmlCandidates,
  discoverApiUrls,
  dedupeCandidates
} = require('./extractors');
const playwrightAdapter = require('./playwright-adapter');

function getAxios() {
  return require('axios');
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
        'User-Agent': 'LIZLOTTERY-ResultScanner/1.0',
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

async function scanUrl(url, options = {}) {
  const date = String(options.date || '').trim();
  const stages = [];
  const apiBodies = [];
  let discoveredApiCount = 0;
  let xhrResponses = 0;
  let finalUrl = String(url || '');
  let candidates = [];

  const first = await safeFetch(url, options);
  finalUrl = first.finalUrl;
  const contentType = String(first.headers['content-type'] || '');

  const directJson = parseMaybeJson(first.text, contentType);
  if (directJson) {
    const found = extractJsonCandidates(directJson, { date, adapter: 'json-api', confidence: 98 });
    candidates.push(...found);
    stages.push({ stage: 'json-api', found: found.length, ok: true });
  } else {
    stages.push({ stage: 'json-api', found: 0, ok: true });
  }

  if (!directJson) {
    const htmlFound = extractHtmlCandidates(first.text, { date, adapter: 'html-dom' });
    candidates.push(...htmlFound);
    stages.push({ stage: 'html-static+embedded-json', found: htmlFound.length, ok: true });

    const apiUrls = discoverApiUrls(first.text, first.finalUrl);
    discoveredApiCount = apiUrls.length;
    stages.push({ stage: 'api-xhr-discovery', found: apiUrls.length, ok: true });

    for (const endpoint of apiUrls.slice(0, 8)) {
      try {
        const fetched = await safeFetch(endpoint, options);
        const data = parseMaybeJson(fetched.text, fetched.headers['content-type']);
        let found = [];
        if (data) {
          found = extractJsonCandidates(data, { date, adapter: 'discovered-api', confidence: 96 });
        } else if (String(fetched.headers['content-type'] || '').includes('html')) {
          found = extractHtmlCandidates(fetched.text, { date, adapter: 'discovered-html' });
        }
        if (found.length) {
          apiBodies.push(endpoint);
          candidates.push(...found);
        }
        xhrResponses++;
      } catch {}
    }

    if (options.allowBrowser !== false) {
      const browser = await playwrightAdapter.scanWithPlaywright(first.finalUrl, options);
      stages.push({
        stage: 'playwright',
        found: 0,
        ok: browser.ok === true,
        available: browser.available === true,
        reason: browser.reason || null
      });

      if (browser.ok) {
        const browserHtml = extractHtmlCandidates(browser.html, { date, adapter: 'browser-dom', confidence: 97 });
        candidates.push(...browserHtml);

        for (const response of browser.bodies || []) {
          const data = parseMaybeJson(response.text, response.contentType);
          if (data) {
            candidates.push(...extractJsonCandidates(data, { date, adapter: 'browser-xhr', confidence: 99 }));
          }
        }
        xhrResponses += Number(browser.responses || 0);
        finalUrl = browser.finalUrl || finalUrl;
      }
    }
  }

  candidates = dedupeCandidates(candidates);
  const cap = playwrightAdapter.capability();

  return {
    ok: true,
    requestedUrl: String(url || ''),
    finalUrl,
    source: new URL(finalUrl).hostname,
    mode: stages.filter(s => Number(s.found || 0) > 0).map(s => s.stage).join('+') || 'sin-resultados',
    detectedCount: candidates.length,
    xhrResponses,
    apiUrlsFound: discoveredApiCount,
    browserAvailable: cap.available,
    browserReason: cap.reason,
    stages,
    results: candidates
  };
}

module.exports = {
  safeFetch,
  parseMaybeJson,
  scanUrl
};
