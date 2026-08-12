'use strict';

const crypto = require('crypto');
const engine = require('../result-engine');
const {
  BUILTIN_HUB_ID,
  ensureResultCenterState,
  publicOrigin,
  appendDiagnostic
} = require('./store');
const defaultHubAdapter = require('./hub-adapter');
const defaultScanner = require('./scanner/url-scanner');
const browserAdapter = require('./scanner/playwright-adapter');

function isoNow(deps) {
  return typeof deps.now === 'function' ? deps.now() : new Date().toISOString();
}

function santoDomingoDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santo_Domingo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

function isoDate(year, month, day) {
  const y=Number(year),m=Number(month),d=Number(day);
  if(!Number.isInteger(y)||!Number.isInteger(m)||!Number.isInteger(d)||y<2000||y>2100||m<1||m>12||d<1||d>31)return '';
  const probe=new Date(Date.UTC(y,m-1,d));
  if(probe.getUTCFullYear()!==y||probe.getUTCMonth()!==m-1||probe.getUTCDate()!==d)return '';
  return `${String(y).padStart(4,'0')}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}

function normalizeResultCenterDate(value, fallback='') {
  const raw=String(value||'').trim();
  if(!raw)return fallback;
  let match=raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/);
  if(match)return isoDate(match[1],match[2],match[3]) || fallback;
  match=raw.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
  if(match)return isoDate(match[3],match[2],match[1]) || fallback;
  return fallback;
}

function validDate(value) {
  return !!normalizeResultCenterDate(value,'');
}

function safeError(error) {
  return String(error?.message || error || 'Error').slice(0, 500);
}

function sourceNameFor(origin, scan) {
  if (origin.type === 'hub') return 'LIZ Result Hub';
  return String(origin.name || scan.source || new URL(origin.url).hostname || 'URL').slice(0, 80);
}

function normalizeScannedResults(origin, scan, date, nowIso) {
  const output = [];
  for (const item of scan.results || []) {
    if (origin.type !== 'hub') {
      if (item.dateConfirmed !== true || !item.date) continue;
      if (date && item.date !== date) continue;
    }
    try {
      const normalized = engine.normalizer.normalizeResult({
        sourceId: origin.id,
        sourceType: origin.type === 'hub' ? 'hub' : 'url',
        draw: item.draw,
        date: item.date,
        time: item.time || '',
        numbers: item.numbers,
        source: sourceNameFor(origin, scan),
        sourceUrl: origin.type === 'hub' ? scan.finalUrl : origin.url,
        adapter: item.adapter || scan.mode || origin.type,
        confidence: item.confidence,
        updatedAt: item.updatedAt || nowIso,
        metadata: {
          ...(item.metadata || {}),
          requestedUrl: scan.requestedUrl || '',
          finalUrl: scan.finalUrl || '',
          dateConfirmed: item.dateConfirmed === true || origin.type === 'hub',
          dateEvidence: item.dateEvidence || (origin.type === 'hub' ? 'trusted-hub' : ''),
          requestedDate: date || ''
        }
      }, { date });
      output.push(normalized);
    } catch {}
  }
  return output;
}

function comparisonGroups(results) {
  const groups = new Map();
  for (const result of results || []) {
    const timeKey = result.timeKey || engine.normalizer.normalizeTimeKey(result.time || '');
    const key = engine.schema.comparisonKey(result.date, result.canonicalDraw, timeKey);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(result);
  }
  return groups;
}

function compareWithTrustedHub(results, options = {}) {
  if (!Array.isArray(results) || !results.length) throw new Error('RESULT_CENTER_COMPARE_REQUIRED');
  const policy = options.policy || engine.sourcePolicy.createSourcePolicyState();
  const eligible = engine.sourcePolicy.filterEnabledObservations(results, policy);

  const bySource = new Map();
  for (const result of eligible) {
    const prev = bySource.get(result.sourceId);
    if (!prev || String(result.updatedAt) >= String(prev.updatedAt)) bySource.set(result.sourceId, result);
  }
  const unique = [...bySource.values()];

  if (unique.length === 1 && unique[0].sourceType === 'hub' && unique[0].metadata?.hubApproved === true) {
    const only = unique[0];
    return {
      comparisonKey: engine.schema.comparisonKey(only.date, only.canonicalDraw, only.timeKey || engine.normalizer.normalizeTimeKey(only.time || '')),
      date: only.date,
      time: only.time || '',
      timeKey: only.timeKey || engine.normalizer.normalizeTimeKey(only.time || ''),
      canonicalDraw: only.canonicalDraw,
      state: 'approved',
      published: true,
      validationType: 'trusted_hub_final',
      matched: Math.max(1, Number(only.metadata?.matched || 1)),
      sourceCount: Math.max(1, Number(only.metadata?.sourceCount || 1)),
      numbers: [...only.numbers],
      observations: [{
        id: only.id,
        sourceId: only.sourceId,
        source: only.source,
        sourceUrl: only.sourceUrl,
        adapter: only.adapter,
        time: only.time,
        timeKey: only.timeKey || engine.normalizer.normalizeTimeKey(only.time || ''),
        numbers: [...only.numbers],
        updatedAt: only.updatedAt
      }],
      variants: [{
        signature: only.numbers.join('|'),
        numbers: [...only.numbers],
        sourceIds: [only.sourceId]
      }]
    };
  }

  return engine.comparison.compareDraw(results, options);
}

function recomputeComparisons(rc, date = '') {
  const day = String(date || '').trim();
  const results = engine.repository.listResults(rc.repository, day ? { date: day } : {});
  const computed = [...comparisonGroups(results).values()]
    .map(group => compareWithTrustedHub(group, { policy: rc.policy, stability: rc.stability }))
    .sort((a, b) => a.comparisonKey.localeCompare(b.comparisonKey));

  if (day) {
    const keep = (rc.comparisons || []).filter(item => item.date !== day);
    rc.comparisons = [...keep, ...computed].sort((a, b) => a.comparisonKey.localeCompare(b.comparisonKey));
  } else {
    rc.comparisons = computed;
  }
  rc.publication.lastRecomputedAt = new Date().toISOString();
  return rc.comparisons;
}

function ensureComparisonCache(rc, date = '') {
  const day = String(date || '').trim();
  if (day) {
    const hasObservations = engine.repository.listResults(rc.repository, { date: day }).length > 0;
    const hasCached = (rc.comparisons || []).some(item => item.date === day);
    if (hasObservations && !hasCached) recomputeComparisons(rc, day);
  } else if (engine.repository.repositorySize(rc.repository) > 0 && !(rc.comparisons || []).length) {
    recomputeComparisons(rc);
  }
  return rc.comparisons || [];
}

function lotteryCandidateNames(lottery) {
  return [
    lottery?.name,
    lottery?.drawName,
    lottery?.slug,
    lottery?.code
  ].filter(Boolean);
}

function findLotteryForDraw(db, canonicalDraw) {
  for (const lottery of db.lotteries || []) {
    for (const value of lotteryCandidateNames(lottery)) {
      if (engine.canonicalDraws.canonicalizeDrawName(value) === canonicalDraw) return lottery;
    }
  }
  return null;
}

function normalizeLegacyClock(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  let match = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (match) return `${String(Number(match[1])).padStart(2, '0')}:${match[2]}`;
  match = raw.match(/^(\d{1,2}):(\d{2})\s*([AP])\.?M\.?$/i);
  if (!match) return raw;
  let hour = Number(match[1]);
  const minute = match[2];
  const meridiem = match[3].toUpperCase();
  if (hour < 1 || hour > 12) return raw;
  if (meridiem === 'A' && hour === 12) hour = 0;
  if (meridiem === 'P' && hour !== 12) hour += 12;
  return `${String(hour).padStart(2, '0')}:${minute}`;
}

function legacyCandidateFromComparison(db, comparison) {
  const lottery = findLotteryForDraw(db, comparison.canonicalDraw);
  if (!lottery) return null;

  const numbers = [...comparison.numbers];
  const firstObservation = comparison.observations?.[0] || {};
  return {
    lotteryId: lottery.id,
    lottery: lottery.name,
    drawName: engine.catalog.getCatalogEntry(comparison.canonicalDraw)?.label || lottery.name,
    drawSlug: comparison.canonicalDraw,
    date: comparison.date,
    drawTime: normalizeLegacyClock(comparison.time || firstObservation.time || comparison.timeKey || ''),
    first: numbers[0] || '',
    second: numbers[1] || '',
    third: numbers[2] || '',
    fourth: numbers[3] || '',
    numbers,
    source: 'result-center',
    sourceIds: (comparison.observations || []).map(x => x.sourceId),
    sourceNames: (comparison.observations || []).map(x => x.source),
    validationType: comparison.validationType,
    resultCenterKey: comparison.comparisonKey,
    publishedAt: new Date().toISOString()
  };
}

function publicFeedFromState(rc, date, generatedAt) {
  const comparisons = (rc.comparisons || []).filter(item => !date || item.date === date);
  return engine.publication.buildFinalFeed(comparisons, { date, generatedAt });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}

function ordinalLabel(index) {
  if (index === 0) return '1ro';
  if (index === 1) return '2do';
  if (index === 2) return '3ro';
  if (index === 3) return '4to';
  return `${index + 1}to`;
}

function feedHtml(feed) {
  const body = feed.results.map(result => {
    const nums = result.numbers.map((number, index) => `<p>${ordinalLabel(index)}: ${escapeHtml(number)}</p>`).join('\n');
    return `<h2>${escapeHtml(result.draw)}</h2>
<p>Fecha: ${escapeHtml(result.date)}</p>
<p>${escapeHtml(result.time || '')}</p>
${nums}`;
  }).join('\n\n');

  return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><title>Resultados finales LIZLOTTERY</title></head>
<body>
${body}
</body>
</html>`;
}

function createResultCenterService(deps = {}, adapters = {}) {
  const hubAdapter = adapters.hubAdapter || defaultHubAdapter;
  const scanner = adapters.scanner || defaultScanner;
  let backgroundBusy = false;
  let startupTimer = null;
  let intervalTimer = null;

  if (typeof deps.readDb !== 'function' || typeof deps.writeDb !== 'function') {
    throw new Error('RESULT_CENTER_PERSISTENCE_DEPS_REQUIRED');
  }

  async function scanOrigin(origin, date) {
    if (origin.type === 'hub') {
      return hubAdapter.fetchHubResults(date);
    }
    return scanner.scanUrl(origin.url, {
      date,
      allowBrowser: true,
      timeoutMs: 10000,
      maxBytes: 4_000_000
    });
  }

  async function ingestOrigin(db, rc, origin, date, actor = 'system') {
    const stamp = isoNow(deps);
    try {
      const scan = await scanOrigin(origin, date);
      const normalized = normalizeScannedResults(origin, scan, date, stamp);
      let corrected = 0;
      let inserted = 0;

      for (const result of normalized) {
        const upsert = engine.repository.upsertResult(rc.repository, result, {}, { changedAt: result.updatedAt });
        if (upsert.action === 'corrected') corrected++;
        if (upsert.action === 'inserted') inserted++;
        if (origin.type !== 'hub') {
          engine.stability.recordCapture(rc.stability, upsert.result, {
            threshold: rc.settings.singleSourceCaptures,
            capturedAt: result.updatedAt
          });
        }
      }

      origin.lastRunAt = stamp;
      origin.lastStatus = normalized.length ? 'OK' : 'SIN_RESULTADOS';
      origin.lastDetected = normalized.length;
      origin.lastError = '';
      origin.updatedAt = stamp;

      appendDiagnostic(rc, {
        sourceId: origin.id,
        source: sourceNameFor(origin, scan),
        requestedUrl: scan.requestedUrl,
        finalUrl: scan.finalUrl,
        mode: scan.mode,
        detectedCount: normalized.length,
        scannedCount: Number(scan.detectedCount || 0),
        confirmedDateCount: Number(scan.confirmedDateCount || 0),
        matchedDateCount: Number(scan.matchedDateCount || 0),
        unconfirmedDateCount: Number(scan.unconfirmedDateCount || 0),
        otherDateCount: Number(scan.otherDateCount || 0),
        xhrResponses: scan.xhrResponses,
        apiUrlsFound: scan.apiUrlsFound,
        browserAvailable: scan.browserAvailable,
        stages: scan.stages,
        lastSuccessAt: stamp,
        lastError: null
      }, stamp);

      return { ok: true, detected: normalized.length, inserted, corrected, scan };
    } catch (error) {
      origin.lastRunAt = stamp;
      origin.lastStatus = 'ERROR';
      origin.lastError = safeError(error);
      origin.updatedAt = stamp;
      appendDiagnostic(rc, {
        sourceId: origin.id,
        source: origin.name,
        requestedUrl: origin.url || '',
        finalUrl: '',
        mode: 'error',
        detectedCount: 0,
        browserAvailable: browserAdapter.capability().available,
        stages: [],
        lastSuccessAt: null,
        lastError: origin.lastError
      }, stamp);
      return { ok: false, detected: 0, inserted: 0, corrected: 0, error: origin.lastError };
    }
  }

  function bridgeApproved(db, rc, comparisons, actor) {
    const details = [];
    if (typeof deps.upsertOfficialResult !== 'function') return details;

    for (const comparison of comparisons) {
      if (!comparison.published || !['approved', 'single_source_stable'].includes(comparison.state)) continue;

      const fingerprint = `${comparison.numbers.join('|')}|${comparison.validationType}`;
      if (rc.publication.lastPublished[comparison.comparisonKey] === fingerprint) continue;

      const candidate = legacyCandidateFromComparison(db, comparison);
      if (!candidate) {
        appendDiagnostic(rc, {
          sourceId: '',
          source: comparison.canonicalDraw,
          mode: 'unmapped-draw',
          detectedCount: 0,
          stages: [{ stage: 'legacy-map', ok: false, reason: 'No existe lotería interna compatible' }],
          lastError: `Sorteo sin mapeo interno: ${comparison.canonicalDraw}`
        }, isoNow(deps));
        details.push({ key: comparison.comparisonKey, action: 'unmapped' });
        continue;
      }

      const result = deps.upsertOfficialResult(db, candidate, actor || 'result-center');
      details.push({ key: comparison.comparisonKey, ...result });
      if (result?.ok !== false) rc.publication.lastPublished[comparison.comparisonKey] = fingerprint;
    }
    return details;
  }

  async function syncDate(db, date, actor = 'system', originIds = null) {
    const rawDate=String(date||'').trim();
    const normalizedDate=rawDate ? normalizeResultCenterDate(rawDate,'') : santoDomingoDate();
    if (!normalizedDate) throw new Error('Fecha inválida. Seleccione una fecha válida.');
    date=normalizedDate;
    const rc = ensureResultCenterState(db, engine);
    const selected = rc.origins.filter(origin =>
      origin.active !== false &&
      (!Array.isArray(originIds) || originIds.includes(origin.id))
    );

    const originResults = [];
    for (const origin of selected) {
      originResults.push({
        sourceId: origin.id,
        ...(await ingestOrigin(db, rc, origin, date, actor))
      });
    }

    const comparisons = recomputeComparisons(rc, date);
    const dateComparisons = comparisons.filter(item => item.date === date);
    const bridge = bridgeApproved(db, rc, dateComparisons, actor);
    deps.writeDb(db);

    return {
      ok: true,
      date,
      origins: originResults,
      comparisons: dateComparisons,
      bridge,
      finalFeed: publicFeedFromState(rc, date, isoNow(deps))
    };
  }

  function statePayload(db, date) {
    const rc = ensureResultCenterState(db, engine);
    ensureComparisonCache(rc, date);
    const comparisons = rc.comparisons.filter(item => !date || item.date === date);
    return {
      ok: true,
      date: date || '',
      origins: rc.origins.map(publicOrigin),
      comparisons,
      policy: rc.policy,
      settings: rc.settings,
      diagnostics: rc.diagnostics.slice(0, 100),
      legacyConflicts: (db.resultConflicts || []).filter(item => !date || String(item?.candidate?.date || item?.date || '') === date).slice(0, 100),
      capabilities: {
        hub: true,
        staticHtml: true,
        jsonApi: true,
        embeddedJson: true,
        apiXhrDiscovery: true,
        playwright: browserAdapter.capability()
      },
      counts: {
        observations: engine.repository.repositorySize(rc.repository),
        comparisons: comparisons.length,
        conflicts: comparisons.filter(item => item.state === 'conflict').length,
        approved: comparisons.filter(item => item.published).length
      }
    };
  }

  function requireRead(req, res, db) {
    return typeof deps.requirePerm === 'function' ? deps.requirePerm(req, res, db, 'results:read') : { user: { username: 'test' } };
  }

  function requireWrite(req, res, db) {
    return typeof deps.requirePerm === 'function' ? deps.requirePerm(req, res, db, 'results:create') : { user: { username: 'test' } };
  }

  async function handlePublic(req, res, url, db) {
    if (req.method !== 'GET') return false;
    if (!['/compartir/finales.json', '/resultados-finales-compartidos'].includes(url.pathname)) return false;

    const rc = ensureResultCenterState(db, engine);
    const rawDate = String(url.searchParams.get('date') || '').trim();
    const date = rawDate ? normalizeResultCenterDate(rawDate,'') : '';
    if (rawDate && !date) {
      if (url.pathname.endsWith('.json')) deps.send(res, 400, { ok: false, message: 'Fecha inválida. Use YYYY-MM-DD.' });
      else {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Fecha inválida. Use YYYY-MM-DD.');
      }
      return true;
    }

    ensureComparisonCache(rc, date);
    const feed = publicFeedFromState(rc, date, isoNow(deps));
    if (url.pathname.endsWith('.json')) {
      deps.send(res, 200, feed);
    } else {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(feedHtml(feed));
    }
    return true;
  }

  async function handle(req, res, url, db) {
    if (!url.pathname.startsWith('/api/results-center')) return false;

    const rawDate = String(url.searchParams.get('date') || '').trim();
    const date = rawDate ? normalizeResultCenterDate(rawDate,'') : '';

    if (url.pathname === '/api/results-center/state' && req.method === 'GET') {
      if (!requireRead(req, res, db)) return true;
      if (rawDate && !date) {
        deps.send(res, 400, { ok: false, message: 'Fecha inválida. Seleccione una fecha válida.' });
        return true;
      }
      deps.send(res, 200, statePayload(db, date));
      return true;
    }

    if (url.pathname === '/api/results-center/diagnostics' && req.method === 'GET') {
      if (!requireRead(req, res, db)) return true;
      const rc = ensureResultCenterState(db, engine);
      deps.send(res, 200, { ok: true, data: rc.diagnostics.slice(0, 300) });
      return true;
    }

    if (url.pathname === '/api/results-center/scan' && req.method === 'POST') {
      if (!requireWrite(req, res, db)) return true;
      const body = await deps.readBody(req);
      const rawScanDate=String(body.date || '').trim();
      const scanDate = rawScanDate ? normalizeResultCenterDate(rawScanDate,'') : santoDomingoDate();
      if (!scanDate) {
        deps.send(res, 400, { ok: false, message: 'Fecha inválida. Seleccione una fecha válida.' });
        return true;
      }
      try {
        const scan = await scanner.scanUrl(body.url, {
          date: scanDate,
          allowBrowser: true,
          timeoutMs: 10000,
          maxBytes: 4_000_000
        });
        deps.send(res, 200, {
          ok: true,
          data: {
            requestedUrl: scan.requestedUrl,
            finalUrl: scan.finalUrl,
            source: scan.source,
            mode: scan.mode,
            detectedCount: scan.detectedCount,
            normalizedUrl: scan.normalizedUrl || scan.finalUrl || scan.requestedUrl,
            inputSchemeAdded: scan.inputSchemeAdded === true,
            inputAttempts: Array.isArray(scan.inputAttempts) ? scan.inputAttempts.slice(0, 4) : [],
            confirmedDateCount: scan.confirmedDateCount,
            matchedDateCount: scan.matchedDateCount,
            otherDateCount: scan.otherDateCount,
            unconfirmedDateCount: scan.unconfirmedDateCount,
            requestedDate: scan.requestedDate || scanDate,
            dateSearch: scan.dateSearch || null,
            browserAvailable: scan.browserAvailable,
            browserReason: scan.browserReason || null,
            stages: scan.stages,
            results: scan.results.map(item => ({
              draw: item.draw,
              date: item.date || '',
              dateConfirmed: item.dateConfirmed === true,
              requestedDateMatch: item.requestedDateMatch === true,
              dateStatus: item.dateStatus || (item.date ? 'confirmed' : 'unconfirmed'),
              dateEvidence: item.dateEvidence || '',
              time: item.time || '',
              numbers: item.numbers,
              adapter: item.adapter,
              confidence: item.confidence
            }))
          }
        });
      } catch (error) {
        deps.send(res, 400, { ok: false, message: safeError(error) });
      }
      return true;
    }

    if (url.pathname === '/api/results-center/origins' && req.method === 'POST') {
      const auth = requireWrite(req, res, db);
      if (!auth) return true;
      const body = await deps.readBody(req);
      let urlText='';
      try {
        const normalizedInput=defaultScanner.normalizeInputUrl(body.url);
        urlText=normalizedInput.normalizedUrl;
        await require('./scanner/url-safety').assertPublicHttpUrl(urlText);
      } catch (error) {
        deps.send(res, 400, { ok: false, message: 'Escriba una URL pública válida y accesible.' });
        return true;
      }

      const rc = ensureResultCenterState(db, engine);
      const same = rc.origins.find(item => item.type === 'url' && item.url === urlText);
      if (same) {
        deps.send(res, 409, { ok: false, message: 'Esa URL ya está guardada.', data: publicOrigin(same) });
        return true;
      }

      const stamp = isoNow(deps);
      const origin = {
        id: `src-${crypto.randomUUID()}`,
        type: 'url',
        name: String(body.name || new URL(urlText).hostname).trim().slice(0, 80),
        url: urlText,
        active: true,
        builtIn: false,
        createdAt: stamp,
        updatedAt: stamp,
        lastRunAt: null,
        lastStatus: 'never',
        lastDetected: 0,
        lastError: ''
      };
      rc.origins.push(origin);
      deps.writeDb(db);
      deps.send(res, 201, { ok: true, data: publicOrigin(origin) });
      return true;
    }

    const originMatch = url.pathname.match(/^\/api\/results-center\/origins\/([^/]+)$/);
    if (originMatch && req.method === 'PATCH') {
      if (!requireWrite(req, res, db)) return true;
      const rc = ensureResultCenterState(db, engine);
      const origin = rc.origins.find(item => item.id === originMatch[1]);
      if (!origin) {
        deps.send(res, 404, { ok: false, message: 'Origen no encontrado.' });
        return true;
      }
      const body = await deps.readBody(req);
      if (body.active !== undefined) origin.active = body.active !== false;
      if (origin.type === 'url' && body.name !== undefined) origin.name = String(body.name || '').trim().slice(0, 80) || origin.name;
      origin.updatedAt = isoNow(deps);
      deps.writeDb(db);
      deps.send(res, 200, { ok: true, data: publicOrigin(origin) });
      return true;
    }

    if (originMatch && req.method === 'DELETE') {
      if (!requireWrite(req, res, db)) return true;
      const rc = ensureResultCenterState(db, engine);
      const origin = rc.origins.find(item => item.id === originMatch[1]);
      if (!origin) {
        deps.send(res, 404, { ok: false, message: 'Origen no encontrado.' });
        return true;
      }
      if (origin.builtIn) {
        deps.send(res, 400, { ok: false, message: 'El Hub integrado no se elimina; puede desactivarse.' });
        return true;
      }
      rc.origins = rc.origins.filter(item => item.id !== origin.id);
      deps.writeDb(db);
      deps.send(res, 200, { ok: true });
      return true;
    }

    const originSync = url.pathname.match(/^\/api\/results-center\/origins\/([^/]+)\/sync$/);
    if (originSync && req.method === 'POST') {
      const auth = requireWrite(req, res, db);
      if (!auth) return true;
      const body = await deps.readBody(req);
      const syncDateValue = String(body.date || '');
      const rc = ensureResultCenterState(db, engine);
      if (!rc.origins.some(item => item.id === originSync[1])) {
        deps.send(res, 404, { ok: false, message: 'Origen no encontrado.' });
        return true;
      }
      try {
        deps.send(res, 200, await syncDate(db, syncDateValue, auth.user?.username || 'admin', [originSync[1]]));
      } catch (error) {
        deps.send(res, 400, { ok: false, message: safeError(error) });
      }
      return true;
    }

    if (url.pathname === '/api/results-center/sync-date' && req.method === 'POST') {
      const auth = requireWrite(req, res, db);
      if (!auth) return true;
      const body = await deps.readBody(req);
      try {
        deps.send(res, 200, await syncDate(db, String(body.date || ''), auth.user?.username || 'admin'));
      } catch (error) {
        deps.send(res, 400, { ok: false, message: safeError(error) });
      }
      return true;
    }

    if (url.pathname === '/api/results-center/hub/sync' && req.method === 'POST') {
      const auth = requireWrite(req, res, db);
      if (!auth) return true;
      const body = await deps.readBody(req);
      try {
        deps.send(res, 200, await syncDate(db, String(body.date || ''), auth.user?.username || 'admin', [BUILTIN_HUB_ID]));
      } catch (error) {
        deps.send(res, 400, { ok: false, message: safeError(error) });
      }
      return true;
    }

    const drawPolicy = url.pathname.match(/^\/api\/results-center\/policy\/draw\/([^/]+)$/);
    if (drawPolicy && req.method === 'PATCH') {
      if (!requireWrite(req, res, db)) return true;
      const body = await deps.readBody(req);
      const rc = ensureResultCenterState(db, engine);
      engine.sourcePolicy.setDrawEnabled(rc.policy, decodeURIComponent(drawPolicy[1]), body.enabled !== false);
      recomputeComparisons(rc);
      deps.writeDb(db);
      deps.send(res, 200, statePayload(db, date));
      return true;
    }

    if (url.pathname === '/api/results-center/policy/source-draw' && req.method === 'PATCH') {
      if (!requireWrite(req, res, db)) return true;
      const body = await deps.readBody(req);
      const rc = ensureResultCenterState(db, engine);
      try {
        engine.sourcePolicy.setSourceDrawEnabled(rc.policy, body.sourceId, body.canonicalDraw, body.enabled !== false);
        recomputeComparisons(rc);
        deps.writeDb(db);
        deps.send(res, 200, statePayload(db, date));
      } catch (error) {
        deps.send(res, 400, { ok: false, message: safeError(error) });
      }
      return true;
    }

    deps.send(res, 404, { ok: false, message: 'Ruta del Centro de Resultados no encontrada.' });
    return true;
  }

  async function backgroundSyncToday() {
    if (backgroundBusy) return;
    backgroundBusy = true;
    try {
      const db = deps.readDb();
      const rc = ensureResultCenterState(db, engine);
      if (rc.settings.autoSync !== false) await syncDate(db, santoDomingoDate(), 'result-center-auto');
    } catch (error) {
      console.error('[HF79 RESULT CENTER AUTO]', safeError(error));
    } finally {
      backgroundBusy = false;
    }
  }

  function start() {
    if (startupTimer || intervalTimer) return;
    startupTimer = setTimeout(() => void backgroundSyncToday(), 15000);
    startupTimer.unref?.();
    intervalTimer = setInterval(() => void backgroundSyncToday(), 5 * 60 * 1000);
    intervalTimer.unref?.();
  }

  function stop() {
    if (startupTimer) clearTimeout(startupTimer);
    if (intervalTimer) clearInterval(intervalTimer);
    startupTimer = null;
    intervalTimer = null;
  }

  return {
    handlePublic,
    handle,
    syncDate,
    statePayload,
    start,
    stop,
    _internals: {
      normalizeScannedResults,
      compareWithTrustedHub,
      recomputeComparisons,
      legacyCandidateFromComparison,
      publicFeedFromState,
      feedHtml
    }
  };
}

module.exports = {
  createResultCenterService,
  compareWithTrustedHub,
  legacyCandidateFromComparison,
  publicFeedFromState,
  feedHtml,
  santoDomingoDate,
  normalizeLegacyClock,
  normalizeResultCenterDate
};
