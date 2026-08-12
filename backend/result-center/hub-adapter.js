'use strict';

const HUB_JSON_URL = 'https://liz-result-hub.onrender.com/compartir/finales.json';
const HUB_HTML_URL = 'https://liz-result-hub.onrender.com/resultados-finales-compartidos';
const { extractSimpleHubHtml } = require('./scanner/extractors');

function getAxios() {
  return require('axios');
}

function approvedHubResults(payload) {
  const list = Array.isArray(payload?.results) ? payload.results : [];
  return list
    .filter(item => item && item.published === true && String(item.state || '').toLowerCase() === 'approved')
    .map(item => ({
      draw: item.draw || item.canonicalDraw || '',
      date: item.date || payload.date || '',
      dateConfirmed: Boolean(item.date || payload.date),
      dateEvidence: item.date ? 'hub-json-item-date' : (payload.date ? 'hub-json-payload-date' : ''),
      time: item.time || '',
      numbers: Array.isArray(item.numbers) ? item.numbers.map(String) : [],
      adapter: 'hub-json-final',
      confidence: 100,
      metadata: {
        hubApproved: true,
        validationType: item.validationType || 'hub_final',
        matched: Number(item.matched || 0),
        sourceCount: Number(item.sourceCount || 0),
        sources: Array.isArray(item.sources) ? item.sources : []
      },
      updatedAt: item.updatedAt || payload.generatedAt || new Date().toISOString()
    }))
    .filter(item => item.draw && item.numbers.length);
}

async function fetchHubResults(date, options = {}) {
  const axios = options.axios || getAxios();
  const jsonUrl = new URL(HUB_JSON_URL);
  const htmlUrl = new URL(HUB_HTML_URL);
  if (date) {
    jsonUrl.searchParams.set('date', date);
    htmlUrl.searchParams.set('date', date);
  }

  const common = {
    timeout: Number(options.timeoutMs || 10000),
    maxRedirects: 3,
    validateStatus: status => status >= 200 && status < 300,
    headers: { 'User-Agent': 'LIZLOTTERY-ResultCenter/1.0' }
  };

  const stages = [];
  try {
    const response = await axios.get(jsonUrl.toString(), {
      ...common,
      responseType: 'json',
      headers: { ...common.headers, 'Accept': 'application/json' }
    });
    const results = approvedHubResults(response.data);
    stages.push({ stage: 'hub-json-final', found: results.length, ok: true });
    if (results.length || response.data?.ok === true) {
      return {
        ok: true,
        requestedUrl: jsonUrl.toString(),
        finalUrl: jsonUrl.toString(),
        source: 'LIZ Result Hub',
        mode: 'hub-json-final',
        detectedCount: results.length,
        xhrResponses: 0,
        apiUrlsFound: 1,
        browserAvailable: false,
        stages,
        results
      };
    }
    stages.push({ stage: 'hub-json-final-empty', found: 0, ok: false });
  } catch (error) {
    stages.push({ stage: 'hub-json-final', found: 0, ok: false, reason: String(error?.message || error).slice(0, 160) });
  }

  const response = await axios.get(htmlUrl.toString(), {
    ...common,
    responseType: 'text',
    headers: { ...common.headers, 'Accept': 'text/html,text/plain;q=0.9' }
  });
  const extracted = extractSimpleHubHtml(String(response.data || ''), { date });
  const now = new Date().toISOString();
  const results = extracted.filter(item => item.dateConfirmed === true).map(item => ({
    ...item,
    adapter: 'hub-html-final',
    confidence: 100,
    metadata: { hubApproved: true, validationType: 'hub_final_html' },
    updatedAt: item.updatedAt || now
  }));
  stages.push({ stage: 'hub-html-final', found: results.length, ok: true });

  return {
    ok: true,
    requestedUrl: jsonUrl.toString(),
    finalUrl: htmlUrl.toString(),
    source: 'LIZ Result Hub',
    mode: 'hub-html-final',
    detectedCount: results.length,
    xhrResponses: 0,
    apiUrlsFound: 1,
    browserAvailable: false,
    stages,
    results
  };
}

module.exports = {
  HUB_JSON_URL,
  HUB_HTML_URL,
  approvedHubResults,
  fetchHubResults
};
