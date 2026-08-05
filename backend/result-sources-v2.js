'use strict';

const axios = require('axios');
const cheerio = require('cheerio');
const cron = require('node-cron');
const crypto = require('crypto');
const dns = require('dns').promises;
const net = require('net');
const { query } = require('./postgres');

const MARKER = 'LIZLOTTERY_HF47_RESULT_SOURCES_V2';
const TIME_ZONE = 'America/Santo_Domingo';
const NUMBER_RE = /^\d{2}$/;
const DEFAULT_CRON = '*/5 8-23 * * *';
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36';
const MAX_HTML_BYTES = 4 * 1024 * 1024;
const PRIVATE_IPV4 = [
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\./,
  /^224\./,
  /^255\./
];

function cleanDisplayText(value) {
  return String(value || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeText(value) {
  return cleanDisplayText(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/anguilla/g, 'anguila')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function dateKeyInTimeZone(date = new Date(), timeZone = TIME_ZONE) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function validDateKey(value) {
  const text = String(value || '').trim();
  const iso = text.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/);
  const latin = text.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/);
  const match = iso || latin;
  if (!match) return '';
  const y = Number(iso ? match[1] : match[3]);
  const m = Number(match[2]);
  const d = Number(iso ? match[3] : match[1]);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (parsed.getUTCFullYear() !== y || parsed.getUTCMonth() !== m - 1 || parsed.getUTCDate() !== d) return '';
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function parseFlexibleDate(value, fallback = '') {
  const direct = validDateKey(value);
  if (direct) return direct;
  const normalized = normalizeText(value);
  const months = {
    ene: 1, enero: 1, feb: 2, febrero: 2, mar: 3, marzo: 3, abr: 4, abril: 4,
    may: 5, mayo: 5, jun: 6, junio: 6, jul: 7, julio: 7, ago: 8, agosto: 8,
    sep: 9, sept: 9, septiembre: 9, oct: 10, octubre: 10, nov: 11, noviembre: 11,
    dic: 12, diciembre: 12
  };
  const spanish = normalized.match(/(?:^|\D)(\d{1,2})\s*(?:de\s+)?([a-z]{3,10})\s*,?\s*(?:de\s+)?(\d{4})(?:\D|$)/);
  if (spanish && months[spanish[2]]) {
    return validDateKey(`${spanish[3]}-${months[spanish[2]]}-${spanish[1]}`);
  }
  const embeddedIso = normalized.match(/(?:^|\D)(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})(?:\D|$)/);
  if (embeddedIso) return validDateKey(embeddedIso[1]);
  const embeddedLatin = normalized.match(/(?:^|\D)(\d{1,2}[-\/]\d{1,2}[-\/]\d{4})(?:\D|$)/);
  if (embeddedLatin) return validDateKey(embeddedLatin[1]);
  return fallback;
}

function strictNumber(value) {
  const text = String(value ?? '').trim();
  return NUMBER_RE.test(text) ? text : '';
}

function normalizeResultRow(row, today, options = {}) {
  const name = cleanDisplayText(row?.sorteoNombre || row?.lottery || row?.loteria || row?.sorteo || row?.name || row?.nombre || row?.title);
  const rawNumbers = Array.isArray(row?.numeros) ? row.numeros
    : Array.isArray(row?.numbers) ? row.numbers
      : Array.isArray(row?.resultados) ? row.resultados
        : Array.isArray(row?.results) ? row.results
          : [row?.primera ?? row?.first ?? row?.premio1 ?? row?.resultado1,
            row?.segunda ?? row?.second ?? row?.premio2 ?? row?.resultado2,
            row?.tercera ?? row?.third ?? row?.premio3 ?? row?.resultado3];
  const numbers = rawNumbers.slice(0, 3).map(strictNumber);
  const date = parseFlexibleDate(row?.fecha || row?.date || row?.drawDate || row?.fechaSorteo || '', options.assumeToday ? today : '');
  if (!name || !date || date !== today || numbers.length !== 3 || !numbers.every(number => NUMBER_RE.test(number))) return null;
  return { sorteoNombre: name, fecha: date, primera: numbers[0], segunda: numbers[1], tercera: numbers[2] };
}

function walkJson(value, visitor, depth = 0) {
  if (depth > 10 || value == null) return;
  if (Array.isArray(value)) {
    for (const item of value) walkJson(item, visitor, depth + 1);
    return;
  }
  if (typeof value !== 'object') return;
  visitor(value);
  for (const child of Object.values(value)) walkJson(child, visitor, depth + 1);
}

function parseJsonPayload(payload, options = {}) {
  const today = options.today || dateKeyInTimeZone();
  const rows = [];
  walkJson(payload, object => {
    const row = normalizeResultRow(object, today, options);
    if (row) rows.push(row);
  });
  return dedupeParsedRows(rows);
}

function textCandidates(element, selectors) {
  for (const selector of selectors) {
    const found = element.find(selector).first();
    if (found.length) {
      const value = cleanDisplayText(found.attr('content') || found.attr('datetime') || found.text());
      if (value) return value;
    }
  }
  return '';
}

function parseHtmlCss(html, config = {}, options = {}) {
  const today = options.today || dateKeyInTimeZone();
  const $ = cheerio.load(String(html || ''));
  const cardSelector = cleanDisplayText(config.cardSelector);
  if (!cardSelector) return [];
  const rows = [];
  $(cardSelector).each((_index, node) => {
    const card = $(node);
    const name = textCandidates(card, [config.nameSelector].filter(Boolean));
    const dateRaw = textCandidates(card, [config.dateSelector].filter(Boolean));
    const row = normalizeResultRow({
      sorteoNombre: name,
      fecha: dateRaw,
      primera: textCandidates(card, [config.firstSelector].filter(Boolean)),
      segunda: textCandidates(card, [config.secondSelector].filter(Boolean)),
      tercera: textCandidates(card, [config.thirdSelector].filter(Boolean))
    }, today, options);
    if (row) rows.push(row);
  });
  return dedupeParsedRows(rows);
}

function parseGenericHtml(html, options = {}) {
  const today = options.today || dateKeyInTimeZone();
  const $ = cheerio.load(String(html || ''));
  const rows = [];
  const candidates = $('article,.result,.resultado,.lottery-result,.sorteo,[class*="result"],[class*="sorteo"],[class*="lottery"]');
  candidates.each((_index, node) => {
    const card = $(node);
    const heading = cleanDisplayText(card.find('h1,h2,h3,h4,h5,h6,.title,.name,.nombre').first().text());
    if (!heading) return;
    const cardText = cleanDisplayText(card.text());
    const date = parseFlexibleDate(
      card.find('time').first().attr('datetime') || card.find('time').first().text() || cardText,
      options.assumeToday ? today : ''
    );
    const exact = [];
    card.find('*').each((_i, child) => {
      const text = cleanDisplayText($(child).clone().children().remove().end().text());
      if (NUMBER_RE.test(text)) exact.push(text);
    });
    const unique = [];
    for (const number of exact) if (!unique.includes(number)) unique.push(number);
    const row = normalizeResultRow({ sorteoNombre: heading, fecha: date, numeros: unique.slice(0, 3) }, today, options);
    if (row) rows.push(row);
  });
  return dedupeParsedRows(rows);
}

function dedupeParsedRows(rows) {
  const unique = new Map();
  for (const row of rows || []) {
    const key = `${normalizeText(row.sorteoNombre)}|${row.fecha}|${row.primera}${row.segunda}${row.tercera}`;
    if (!unique.has(key)) unique.set(key, row);
  }
  return [...unique.values()];
}

function rootPublisherKey(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/^www\./, '');
  const parts = host.split('.').filter(Boolean);
  if (parts.length <= 2) return host;
  const commonSecondLevel = new Set(['com.do', 'net.do', 'org.do', 'com.mx', 'com.ar', 'co.uk']);
  const lastTwo = parts.slice(-2).join('.');
  const lastThree = parts.slice(-3).join('.');
  return commonSecondLevel.has(lastTwo) ? lastThree : lastTwo;
}

function isPrivateIp(address) {
  if (!address) return true;
  if (net.isIPv4(address)) return PRIVATE_IPV4.some(pattern => pattern.test(address));
  if (net.isIPv6(address)) {
    const normalized = address.toLowerCase();
    return normalized === '::1' || normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe80:') || normalized.startsWith('::ffff:127.') || normalized.startsWith('::ffff:10.') || normalized.startsWith('::ffff:192.168.');
  }
  return true;
}

async function validatePublicUrl(rawUrl) {
  let parsed;
  try { parsed = new URL(String(rawUrl || '').trim()); } catch { throw new Error('URL_INVALIDA'); }
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('PROTOCOLO_NO_PERMITIDO');
  if (parsed.username || parsed.password) throw new Error('CREDENCIALES_EN_URL_NO_PERMITIDAS');
  const addresses = await dns.lookup(parsed.hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(item => isPrivateIp(item.address))) throw new Error('DESTINO_PRIVADO_NO_PERMITIDO');
  return parsed;
}

async function secureGet(rawUrl, source = {}, redirects = 0) {
  if (redirects > 3) throw new Error('DEMASIADAS_REDIRECCIONES');
  const parsed = await validatePublicUrl(rawUrl);
  const response = await axios.get(parsed.toString(), {
    timeout: Math.max(5000, Math.min(60000, Number(source.timeoutMs || 20000))),
    responseType: 'text',
    maxRedirects: 0,
    validateStatus: status => status >= 200 && status < 400,
    maxContentLength: MAX_HTML_BYTES,
    maxBodyLength: MAX_HTML_BYTES,
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
      'Accept-Language': 'es-DO,es;q=0.9,en;q=0.7',
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
      ...(source.headers && typeof source.headers === 'object' ? source.headers : {})
    }
  });
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.location;
    if (!location) throw new Error('REDIRECCION_SIN_DESTINO');
    return secureGet(new URL(location, parsed).toString(), source, redirects + 1);
  }
  return { response, finalUrl: parsed.toString() };
}

function parseSourcePayload(body, contentType, source, today) {
  const mode = String(source.parser_mode || source.parserMode || 'auto').toLowerCase();
  const options = { today, assumeToday: Boolean(source.assume_today ?? source.assumeToday) };
  if (mode === 'enloteria' || /enloteria\.com$/i.test(new URL(source.url).hostname)) {
    try {
      const { parseEnLoteriaHtml } = require('./enloteria-scraper');
      return parseEnLoteriaHtml(body, options).rows;
    } catch (error) {
      throw new Error(`PARSER_ENLOTERIA_ERROR: ${String(error?.message || error)}`);
    }
  }
  const looksJson = mode === 'json' || /json/i.test(contentType || '') || /^[\s\r\n]*[\[{]/.test(String(body || ''));
  if (looksJson) {
    let payload;
    try { payload = typeof body === 'string' ? JSON.parse(body) : body; } catch { throw new Error('JSON_INVALIDO'); }
    return parseJsonPayload(payload, options);
  }
  if (mode === 'html-css') return parseHtmlCss(body, source.selectors || {}, options);
  return parseGenericHtml(body, options);
}

async function ensureSchema() {
  await query(`
    CREATE SCHEMA IF NOT EXISTS lizlottery;

    CREATE TABLE IF NOT EXISTS lizlottery.result_sources_v2 (
      source_id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      hostname TEXT NOT NULL,
      publisher_key TEXT NOT NULL,
      parser_mode TEXT NOT NULL DEFAULT 'auto',
      source_level TEXT NOT NULL DEFAULT 'comparison',
      active BOOLEAN NOT NULL DEFAULT TRUE,
      priority INTEGER NOT NULL DEFAULT 100,
      allow_single_official BOOLEAN NOT NULL DEFAULT FALSE,
      assume_today BOOLEAN NOT NULL DEFAULT FALSE,
      selectors JSONB NOT NULL DEFAULT '{}'::jsonb,
      headers JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_run_at TIMESTAMPTZ,
      last_success_at TIMESTAMPTZ,
      last_status TEXT NOT NULL DEFAULT 'never',
      last_error TEXT NOT NULL DEFAULT '',
      last_detected INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS lizlottery.result_unmapped_v2 (
      source_id UUID NOT NULL REFERENCES lizlottery.result_sources_v2(source_id) ON DELETE CASCADE,
      external_name_norm TEXT NOT NULL,
      external_name TEXT NOT NULL,
      result_date DATE NOT NULL,
      first CHAR(2) NOT NULL,
      second CHAR(2) NOT NULL,
      third CHAR(2) NOT NULL,
      seen_count INTEGER NOT NULL DEFAULT 1,
      first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY(source_id,external_name_norm,result_date)
    );

    CREATE TABLE IF NOT EXISTS lizlottery.result_source_mappings_v2 (
      source_id UUID NOT NULL REFERENCES lizlottery.result_sources_v2(source_id) ON DELETE CASCADE,
      external_name_norm TEXT NOT NULL,
      external_name TEXT NOT NULL,
      lottery_id BIGINT NOT NULL,
      lottery_name TEXT NOT NULL,
      approved BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (source_id, external_name_norm)
    );

    CREATE TABLE IF NOT EXISTS lizlottery.result_observations_v2 (
      observation_id BIGSERIAL PRIMARY KEY,
      source_id UUID NOT NULL REFERENCES lizlottery.result_sources_v2(source_id) ON DELETE CASCADE,
      publisher_key TEXT NOT NULL,
      lottery_id BIGINT NOT NULL,
      lottery_name TEXT NOT NULL,
      external_name TEXT NOT NULL,
      result_date DATE NOT NULL,
      first CHAR(2) NOT NULL CHECK (first ~ '^\\d{2}$'),
      second CHAR(2) NOT NULL CHECK (second ~ '^\\d{2}$'),
      third CHAR(2) NOT NULL CHECK (third ~ '^\\d{2}$'),
      result_hash CHAR(64) NOT NULL,
      raw_hash CHAR(64) NOT NULL,
      observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (source_id, lottery_id, result_date, result_hash)
    );

    CREATE INDEX IF NOT EXISTS result_observations_v2_lookup_idx
      ON lizlottery.result_observations_v2 (lottery_id, result_date DESC);

    CREATE TABLE IF NOT EXISTS lizlottery.result_consensus_v2 (
      lottery_id BIGINT NOT NULL,
      lottery_name TEXT NOT NULL,
      result_date DATE NOT NULL,
      status TEXT NOT NULL,
      first CHAR(2),
      second CHAR(2),
      third CHAR(2),
      confirmation_count INTEGER NOT NULL DEFAULT 0,
      publisher_count INTEGER NOT NULL DEFAULT 0,
      confidence NUMERIC(6,5) NOT NULL DEFAULT 0,
      evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
      reason TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (lottery_id, result_date)
    );

    CREATE TABLE IF NOT EXISTS lizlottery.result_sources_audit_v2 (
      audit_id BIGSERIAL PRIMARY KEY,
      run_id UUID NOT NULL,
      source_id UUID,
      action TEXT NOT NULL,
      status TEXT NOT NULL,
      details JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function audit(runId, sourceId, action, status, details = {}) {
  try {
    await query(`INSERT INTO lizlottery.result_sources_audit_v2(run_id,source_id,action,status,details) VALUES($1,$2,$3,$4,$5::jsonb)`, [runId, sourceId || null, action, status, JSON.stringify(details)]);
  } catch (error) {
    console.error('[HF47][AUDIT][ERROR]', String(error?.message || error));
  }
}

async function listSources() {
  const result = await query(`SELECT * FROM lizlottery.result_sources_v2 ORDER BY priority ASC, name ASC`);
  return result.rows || [];
}

async function saveSource(input = {}) {
  const url = String(input.url || '').trim();
  const parsed = await validatePublicUrl(url);
  const existingByUrl = await query(`SELECT source_id FROM lizlottery.result_sources_v2 WHERE url=$1 LIMIT 1`, [parsed.toString()]);
  const sourceId = input.sourceId || input.source_id || existingByUrl.rows?.[0]?.source_id || crypto.randomUUID();
  const name = cleanDisplayText(input.name || parsed.hostname);
  const parserMode = ['auto', 'json', 'html-css', 'enloteria'].includes(String(input.parserMode || input.parser_mode || 'auto')) ? String(input.parserMode || input.parser_mode || 'auto') : 'auto';
  const sourceLevel = ['official', 'comparison'].includes(String(input.sourceLevel || input.source_level || 'comparison')) ? String(input.sourceLevel || input.source_level || 'comparison') : 'comparison';
  const selectors = input.selectors && typeof input.selectors === 'object' ? input.selectors : {};
  const publisherKey = rootPublisherKey(parsed.hostname);
  const result = await query(`
    INSERT INTO lizlottery.result_sources_v2(
      source_id,name,url,hostname,publisher_key,parser_mode,source_level,active,priority,
      allow_single_official,assume_today,selectors,headers,updated_at
    ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,NOW())
    ON CONFLICT(source_id) DO UPDATE SET
      name=EXCLUDED.name,url=EXCLUDED.url,hostname=EXCLUDED.hostname,publisher_key=EXCLUDED.publisher_key,
      parser_mode=EXCLUDED.parser_mode,source_level=EXCLUDED.source_level,active=EXCLUDED.active,
      priority=EXCLUDED.priority,allow_single_official=EXCLUDED.allow_single_official,
      assume_today=EXCLUDED.assume_today,selectors=EXCLUDED.selectors,headers=EXCLUDED.headers,updated_at=NOW()
    RETURNING *
  `, [
    sourceId, name, parsed.toString(), parsed.hostname, publisherKey, parserMode, sourceLevel,
    input.active !== false, Number(input.priority || 100), Boolean(input.allowSingleOfficial ?? input.allow_single_official),
    Boolean(input.assumeToday ?? input.assume_today), JSON.stringify(selectors), JSON.stringify(input.headers || {})
  ]);
  return result.rows[0];
}

async function removeSource(sourceId) {
  await query(`DELETE FROM lizlottery.result_sources_v2 WHERE source_id=$1`, [sourceId]);
  return { ok: true };
}

async function saveMapping(input = {}) {
  const sourceId = String(input.sourceId || input.source_id || '');
  const externalName = cleanDisplayText(input.externalName || input.external_name);
  const lotteryId = Number(input.lotteryId || input.lottery_id || 0);
  const lotteryName = cleanDisplayText(input.lotteryName || input.lottery_name);
  if (!sourceId || !externalName || !lotteryId || !lotteryName) throw new Error('MAPEO_INCOMPLETO');
  const norm = normalizeText(externalName);
  await query(`
    INSERT INTO lizlottery.result_source_mappings_v2(source_id,external_name_norm,external_name,lottery_id,lottery_name,approved,updated_at)
    VALUES($1,$2,$3,$4,$5,TRUE,NOW())
    ON CONFLICT(source_id,external_name_norm) DO UPDATE SET lottery_id=EXCLUDED.lottery_id,lottery_name=EXCLUDED.lottery_name,approved=TRUE,updated_at=NOW()
  `, [sourceId, norm, externalName, lotteryId, lotteryName]);
  await query(`DELETE FROM lizlottery.result_unmapped_v2 WHERE source_id=$1 AND external_name_norm=$2`, [sourceId,norm]);
  return { ok: true };
}

async function resolveLottery(source, externalName, listLotteries) {
  const norm = normalizeText(externalName);
  const mapped = await query(`SELECT lottery_id,lottery_name FROM lizlottery.result_source_mappings_v2 WHERE source_id=$1 AND external_name_norm=$2 AND approved=TRUE`, [source.source_id, norm]);
  if (mapped.rowCount) return { id: Number(mapped.rows[0].lottery_id), name: mapped.rows[0].lottery_name, mapped: true };
  const lotteries = (await listLotteries()).filter(item => item && item.active !== false && Number(item.id) > 0);
  const exact = lotteries.filter(item => normalizeText(item.name) === norm);
  if (exact.length === 1) return { id: Number(exact[0].id), name: cleanDisplayText(exact[0].name), mapped: false };
  const targetTokens = norm.split(' ').filter(Boolean);
  const scored = lotteries.map(item => {
    const local = normalizeText(item.name);
    const tokens = local.split(' ').filter(Boolean);
    const intersection = targetTokens.filter(token => tokens.includes(token)).length;
    const allTarget = targetTokens.length && targetTokens.every(token => tokens.includes(token));
    const allLocal = tokens.length && tokens.every(token => targetTokens.includes(token));
    const timeTokens = targetTokens.filter(token => /^(?:\d{1,2}(?:am|pm)|dia|tarde|noche)$/.test(token));
    const timeCompatible = timeTokens.every(token => tokens.includes(token));
    return { item, score: (allTarget ? 100 : 0) + (allLocal ? 80 : 0) + intersection * 10 + (timeCompatible ? 20 : -100) };
  }).filter(entry => entry.score >= 100).sort((a, b) => b.score - a.score);
  if (!scored.length || (scored[1] && scored[0].score === scored[1].score)) return null;
  return { id: Number(scored[0].item.id), name: cleanDisplayText(scored[0].item.name), mapped: false };
}

async function recordObservation(source, resolved, row, rawHash) {
  const resultHash = crypto.createHash('sha256').update(`${resolved.id}|${row.fecha}|${row.primera}|${row.segunda}|${row.tercera}`).digest('hex');
  const inserted = await query(`
    INSERT INTO lizlottery.result_observations_v2(
      source_id,publisher_key,lottery_id,lottery_name,external_name,result_date,first,second,third,result_hash,raw_hash
    ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
    ON CONFLICT(source_id,lottery_id,result_date,result_hash) DO NOTHING
    RETURNING observation_id
  `, [source.source_id, source.publisher_key, resolved.id, resolved.name, row.sorteoNombre, row.fecha, row.primera, row.segunda, row.tercera, resultHash, rawHash]);
  return { inserted: inserted.rowCount > 0, resultHash };
}

function evaluateConsensusRows(observations, sourceById) {
  const byResult = new Map();
  const publisherSet = new Set();
  for (const observation of observations) {
    const publisher = observation.publisher_key;
    publisherSet.add(publisher);
    const key = `${observation.first}${observation.second}${observation.third}`;
    if (!byResult.has(key)) byResult.set(key, { key, publishers: new Set(), observations: [], officialSingleAllowed: false });
    const group = byResult.get(key);
    group.publishers.add(publisher);
    group.observations.push(observation);
    const source = sourceById.get(String(observation.source_id));
    if (source?.source_level === 'official' && source?.allow_single_official) group.officialSingleAllowed = true;
  }
  const groups = [...byResult.values()].sort((a, b) => b.publishers.size - a.publishers.size);
  const top = groups[0];
  if (!top) return { status: 'pending', reason: 'SIN_OBSERVACIONES', groups: [], publisherCount: 0 };
  const tied = groups[1] && groups[1].publishers.size === top.publishers.size;
  const accepted = !tied && (top.publishers.size >= 2 || (top.publishers.size === 1 && top.officialSingleAllowed));
  const status = accepted ? 'accepted' : groups.length > 1 ? 'conflict' : 'pending';
  const reason = accepted ? (top.publishers.size >= 2 ? 'COINCIDENCIA_MULTIFUENTE' : 'FUENTE_OFICIAL_APROBADA') : tied ? 'EMPATE_ENTRE_RESULTADOS' : groups.length > 1 ? 'FUENTES_EN_DESACUERDO' : 'FALTA_SEGUNDA_CONFIRMACION';
  return {
    status,
    reason,
    first: top.key.slice(0, 2), second: top.key.slice(2, 4), third: top.key.slice(4, 6),
    confirmationCount: top.publishers.size,
    publisherCount: publisherSet.size,
    confidence: publisherSet.size ? top.publishers.size / publisherSet.size : 0,
    groups: groups.map(group => ({ numbers: [group.key.slice(0, 2), group.key.slice(2, 4), group.key.slice(4, 6)], publishers: [...group.publishers], sources: group.observations.map(item => item.source_name || item.source_id) }))
  };
}

async function recomputeConsensus(lotteryId, date, applyAccepted) {
  const observationsResult = await query(`
    SELECT * FROM (
      SELECT DISTINCT ON (o.source_id)
        o.*,s.name AS source_name,s.source_level,s.allow_single_official
      FROM lizlottery.result_observations_v2 o
      JOIN lizlottery.result_sources_v2 s ON s.source_id=o.source_id
      WHERE o.lottery_id=$1 AND o.result_date=$2 AND s.active=TRUE
      ORDER BY o.source_id,o.observed_at DESC
    ) latest
    ORDER BY observed_at DESC
  `, [lotteryId, date]);
  const sourceById = new Map();
  for (const row of observationsResult.rows) sourceById.set(String(row.source_id), row);
  const evaluation = evaluateConsensusRows(observationsResult.rows, sourceById);
  const lotteryName = observationsResult.rows[0]?.lottery_name || '';
  await query(`
    INSERT INTO lizlottery.result_consensus_v2(
      lottery_id,lottery_name,result_date,status,first,second,third,confirmation_count,publisher_count,confidence,evidence,reason,updated_at
    ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,NOW())
    ON CONFLICT(lottery_id,result_date) DO UPDATE SET
      lottery_name=EXCLUDED.lottery_name,status=EXCLUDED.status,first=EXCLUDED.first,second=EXCLUDED.second,third=EXCLUDED.third,
      confirmation_count=EXCLUDED.confirmation_count,publisher_count=EXCLUDED.publisher_count,confidence=EXCLUDED.confidence,
      evidence=EXCLUDED.evidence,reason=EXCLUDED.reason,updated_at=NOW()
  `, [lotteryId, lotteryName, date, evaluation.status, evaluation.first || null, evaluation.second || null, evaluation.third || null, evaluation.confirmationCount || 0, evaluation.publisherCount || 0, evaluation.confidence || 0, JSON.stringify(evaluation.groups), evaluation.reason]);
  let applied = null;
  if (evaluation.status === 'accepted') {
    applied = await applyAccepted({ lotteryId, lotteryName, date, first: evaluation.first, second: evaluation.second, third: evaluation.third, evidence: evaluation.groups, confidence: evaluation.confidence, confirmationCount: evaluation.confirmationCount });
  }
  return { ...evaluation, applied };
}

function createResultSourcesV2(options = {}) {
  const listLotteries = typeof options.listLotteries === 'function' ? options.listLotteries : async () => [];
  const applyAccepted = typeof options.applyAccepted === 'function' ? options.applyAccepted : async () => ({ inserted: 0, duplicates: 0, conflicts: 0 });
  const legacySources = typeof options.legacySources === 'function' ? options.legacySources : async () => [];
  const logger = options.logger || console;
  const state = { marker: MARKER, started: false, running: false, lastRunAt: null, lastSuccessAt: null, lastError: '', lastSummary: null, totalRuns: 0, schedule: DEFAULT_CRON };
  let task = null;

  async function seedLegacy() {
    const existing = await listSources();
    if (existing.length) return;
    const legacy = await legacySources();
    const candidates = [];
    for (const source of legacy || []) {
      if (!source || source.active === false || !source.url) continue;
      candidates.push({ name: source.name || new URL(source.url).hostname, url: source.url, parserMode: String(source.type || '').toLowerCase() === 'dgii-rd' ? 'auto' : (source.parserMode || 'auto'), sourceLevel: 'comparison', active: true, priority: source.priority || 100, assumeToday: Boolean(source.assumeToday) });
    }
    if (!candidates.some(item => /enloteria\.com/i.test(item.url))) candidates.push({ name: 'EnLoteria', url: 'https://enloteria.com/', parserMode: 'enloteria', sourceLevel: 'comparison', active: true, priority: 10, assumeToday: false });
    for (const candidate of candidates) {
      try { await saveSource(candidate); } catch (error) { logger.warn('[HF47][SEED][SKIP]', candidate.url, String(error?.message || error)); }
    }
  }

  async function syncSource(source, reason = 'manual') {
    const runId = crypto.randomUUID();
    const today = dateKeyInTimeZone();
    const started = new Date().toISOString();
    try {
      const { response, finalUrl } = await secureGet(source.url, source);
      const body = response.data;
      const contentType = String(response.headers['content-type'] || '');
      const rawHash = crypto.createHash('sha256').update(String(body || '')).digest('hex');
      const rows = parseSourcePayload(body, contentType, source, today);
      let inserted = 0;
      let duplicates = 0;
      let unmapped = 0;
      const touched = new Set();
      const detectedNames = [];
      for (const row of rows) {
        detectedNames.push(row.sorteoNombre);
        const resolved = await resolveLottery(source, row.sorteoNombre, listLotteries);
        if (!resolved) {
          unmapped += 1;
          const externalNorm=normalizeText(row.sorteoNombre);
          await query(`
            INSERT INTO lizlottery.result_unmapped_v2(source_id,external_name_norm,external_name,result_date,first,second,third,seen_count,last_seen_at)
            VALUES($1,$2,$3,$4,$5,$6,$7,1,NOW())
            ON CONFLICT(source_id,external_name_norm,result_date) DO UPDATE SET
              external_name=EXCLUDED.external_name,first=EXCLUDED.first,second=EXCLUDED.second,third=EXCLUDED.third,
              seen_count=lizlottery.result_unmapped_v2.seen_count+1,last_seen_at=NOW()
          `,[source.source_id,externalNorm,row.sorteoNombre,row.fecha,row.primera,row.segunda,row.tercera]);
          continue;
        }
        const observation = await recordObservation(source, resolved, row, rawHash);
        if (observation.inserted) inserted += 1; else duplicates += 1;
        touched.add(`${resolved.id}|${row.fecha}`);
      }
      const consensus = [];
      for (const key of touched) {
        const [lotteryId, date] = key.split('|');
        consensus.push(await recomputeConsensus(Number(lotteryId), date, applyAccepted));
      }
      await query(`UPDATE lizlottery.result_sources_v2 SET last_run_at=NOW(),last_success_at=NOW(),last_status='ok',last_error='',last_detected=$2,url=$3,updated_at=NOW() WHERE source_id=$1`, [source.source_id, rows.length, finalUrl]);
      const summary = { sourceId: source.source_id, sourceName: source.name, reason, today, detected: rows.length, inserted, duplicates, unmapped, consensusAccepted: consensus.filter(item => item.status === 'accepted').length, consensusConflicts: consensus.filter(item => item.status === 'conflict').length, detectedNames };
      await audit(runId, source.source_id, 'SYNC_SOURCE', 'ok', summary);
      return { ok: true, ...summary };
    } catch (error) {
      const message = String(error?.message || error).slice(0, 2000);
      await query(`UPDATE lizlottery.result_sources_v2 SET last_run_at=NOW(),last_status='error',last_error=$2,updated_at=NOW() WHERE source_id=$1`, [source.source_id, message]);
      await audit(runId, source.source_id, 'SYNC_SOURCE', 'error', { reason, error: message, started });
      return { ok: false, sourceId: source.source_id, sourceName: source.name, error: message };
    }
  }

  async function syncAll(reason = 'manual') {
    if (state.running) return { ok: false, skipped: true, reason: 'OVERLAP' };
    state.running = true;
    state.totalRuns += 1;
    state.lastRunAt = new Date().toISOString();
    state.lastError = '';
    try {
      await ensureSchema();
      await seedLegacy();
      const sources = (await listSources()).filter(source => source.active);
      const summaries = [];
      for (const source of sources) summaries.push(await syncSource(source, reason));
      state.lastSuccessAt = new Date().toISOString();
      state.lastSummary = {
        sources: sources.length,
        okSources: summaries.filter(item => item.ok).length,
        detected: summaries.reduce((sum, item) => sum + Number(item.detected || 0), 0),
        inserted: summaries.reduce((sum, item) => sum + Number(item.inserted || 0), 0),
        unmapped: summaries.reduce((sum, item) => sum + Number(item.unmapped || 0), 0),
        accepted: summaries.reduce((sum, item) => sum + Number(item.consensusAccepted || 0), 0),
        conflicts: summaries.reduce((sum, item) => sum + Number(item.consensusConflicts || 0), 0),
        summaries
      };
      return { ok: true, ...state.lastSummary };
    } catch (error) {
      state.lastError = String(error?.message || error);
      return { ok: false, error: state.lastError };
    } finally {
      state.running = false;
    }
  }

  async function getState() {
    await ensureSchema();
    const [sources, mappings, consensus, auditRows] = await Promise.all([
      query(`SELECT * FROM lizlottery.result_sources_v2 ORDER BY priority,name`),
      query(`SELECT * FROM lizlottery.result_source_mappings_v2 ORDER BY updated_at DESC LIMIT 500`),
      query(`SELECT * FROM lizlottery.result_consensus_v2 ORDER BY result_date DESC,lottery_name LIMIT 500`),
      query(`SELECT * FROM lizlottery.result_sources_audit_v2 ORDER BY created_at DESC LIMIT 100`)
    ]);
    const unmapped = await query(`
      SELECT u.*,s.name AS source_name
      FROM lizlottery.result_unmapped_v2 u
      JOIN lizlottery.result_sources_v2 s ON s.source_id=u.source_id
      ORDER BY u.last_seen_at DESC,u.external_name
      LIMIT 500
    `).catch(() => ({ rows: [] }));
    return { marker: MARKER, status: { ...state }, sources: sources.rows, mappings: mappings.rows, consensus: consensus.rows, audit: auditRows.rows, unmapped: unmapped.rows, lotteries: await listLotteries() };
  }

  async function testSource(input) {
    const savedLike = { ...input, url: String(input.url || '').trim(), parser_mode: input.parserMode || input.parser_mode || 'auto', assume_today: Boolean(input.assumeToday ?? input.assume_today), selectors: input.selectors || {} };
    const parsedUrl = await validatePublicUrl(savedLike.url);
    savedLike.publisher_key = rootPublisherKey(parsedUrl.hostname);
    const { response } = await secureGet(savedLike.url, savedLike);
    const today = dateKeyInTimeZone();
    const rows = parseSourcePayload(response.data, String(response.headers['content-type'] || ''), savedLike, today);
    return { ok: true, today, detected: rows.length, sample: rows.slice(0, 20), publisherKey: savedLike.publisher_key };
  }

  async function resolveConsensus(input = {}) {
    const lotteryId = Number(input.lotteryId || input.lottery_id || 0);
    const date = validDateKey(input.date || input.resultDate || input.result_date);
    const numbers = [strictNumber(input.first), strictNumber(input.second), strictNumber(input.third)];
    if (!lotteryId || !date || !numbers.every(Boolean)) throw new Error('RESOLUCION_INCOMPLETA');
    const lottery = (await listLotteries()).find(item => Number(item.id) === lotteryId);
    const applied = await applyAccepted({ lotteryId, lotteryName: cleanDisplayText(lottery?.name || input.lotteryName), date, first: numbers[0], second: numbers[1], third: numbers[2], evidence: [{ manualMaster: true }], confidence: 1, confirmationCount: 1, manual: true });
    await query(`UPDATE lizlottery.result_consensus_v2 SET status='accepted',first=$3,second=$4,third=$5,confirmation_count=1,publisher_count=1,confidence=1,evidence=$6::jsonb,reason='RESUELTO_POR_MASTER',updated_at=NOW() WHERE lottery_id=$1 AND result_date=$2`, [lotteryId, date, numbers[0], numbers[1], numbers[2], JSON.stringify([{ manualMaster: true }])]);
    return { ok: true, applied };
  }

  function start() {
    if (state.started) return { ...state };
    state.started = true;
    task = cron.schedule(DEFAULT_CRON, () => syncAll('cron'), { name: 'lizlottery-result-sources-v2', timezone: TIME_ZONE, noOverlap: true });
    setTimeout(() => syncAll('startup'), 15000).unref?.();
    return { ...state };
  }

  function stop() {
    task?.stop?.();
    task = null;
    state.started = false;
    return { ...state };
  }

  return { start, stop, syncAll, syncSourceById: async id => {
    const result = await query(`SELECT * FROM lizlottery.result_sources_v2 WHERE source_id=$1`, [id]);
    if (!result.rowCount) throw new Error('FUENTE_NO_ENCONTRADA');
    return syncSource(result.rows[0], 'manual-source');
  }, getState, testSource, saveSource, removeSource, saveMapping, resolveConsensus, status: () => ({ ...state }) };
}

module.exports = {
  MARKER,
  TIME_ZONE,
  NUMBER_RE,
  DEFAULT_CRON,
  cleanDisplayText,
  normalizeText,
  dateKeyInTimeZone,
  parseFlexibleDate,
  normalizeResultRow,
  parseJsonPayload,
  parseHtmlCss,
  parseGenericHtml,
  parseSourcePayload,
  rootPublisherKey,
  isPrivateIp,
  evaluateConsensusRows,
  createResultSourcesV2
};
