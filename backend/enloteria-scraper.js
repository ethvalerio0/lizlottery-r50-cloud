'use strict';

const axios = require('axios');
const cheerio = require('cheerio');
const cron = require('node-cron');
const crypto = require('crypto');
const { query } = require('./postgres');

const MARKER = 'LIZLOTTERY_HF46_ENLOTERIA_SCRAPER_POSTGRES';
const SOURCE_URL = 'https://enloteria.com/';
const TIME_ZONE = 'America/Santo_Domingo';
const NUMBER_RE = /^\d{2}$/;
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36';
const SPANISH_MONTHS = new Map([
  ['ene', 1], ['enero', 1], ['feb', 2], ['febrero', 2], ['mar', 3], ['marzo', 3],
  ['abr', 4], ['abril', 4], ['may', 5], ['mayo', 5], ['jun', 6], ['junio', 6],
  ['jul', 7], ['julio', 7], ['ago', 8], ['agosto', 8], ['sep', 9], ['sept', 9],
  ['septiembre', 9], ['oct', 10], ['octubre', 10], ['nov', 11], ['noviembre', 11],
  ['dic', 12], ['diciembre', 12]
]);

function cleanDisplayText(value) {
  return String(value || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeText(value) {
  return cleanDisplayText(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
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

function clockPartsInTimeZone(date = new Date(), timeZone = TIME_ZONE) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return { hour: Number(values.hour), minute: Number(values.minute) };
}

function isInsideExecutionWindow(date = new Date()) {
  const { hour, minute } = clockPartsInTimeZone(date);
  if (hour < 11 || hour > 22) return false;
  if (hour === 11 && minute < 30) return false;
  if (hour === 22 && minute > 0) return false;
  return true;
}

function validDateKey(year, month, day) {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return '';
  if (y < 2000 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return '';
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return '';
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function parseSpanishDate(text) {
  const normalized = normalizeText(text).toLowerCase();
  if (!normalized) return '';

  // EnLoteria puede concatenar el nombre y la fecha al convertir el HTML a texto,
  // por ejemplo: "Gana Mas05 ago, 2026". No exigimos un límite de palabra antes del día.
  const spanish = normalized.match(/(?:^|[^\d])(\d{1,2})\s*(?:de\s+)?([a-z]{3,10})\.?\s*,?\s*(?:de\s+)?(\d{4})/i);
  if (spanish) {
    const monthToken = spanish[2].toLowerCase();
    const month = SPANISH_MONTHS.get(monthToken);
    const key = validDateKey(spanish[3], month, spanish[1]);
    if (key) return key;
  }

  const iso = normalized.match(/(?:^|[^\d])(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?!\d)/);
  if (iso) {
    const key = validDateKey(iso[1], iso[2], iso[3]);
    if (key) return key;
  }

  const numeric = normalized.match(/(?:^|[^\d])(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})(?!\d)/);
  if (numeric) {
    const key = validDateKey(numeric[3], numeric[2], numeric[1]);
    if (key) return key;
  }

  return '';
}

function extractDateFromCard($, card) {
  let detected = '';
  card.find('time,[datetime],[data-date],[data-fecha]').each((_index, element) => {
    if (detected) return;
    const node = $(element);
    for (const candidate of [
      node.attr('datetime'),
      node.attr('data-date'),
      node.attr('data-fecha'),
      node.text()
    ]) {
      detected = parseSpanishDate(candidate);
      if (detected) break;
    }
  });
  if (detected) return detected;

  // Probar textos de elementos individuales evita que la concatenación del DOM oculte la fecha.
  card.find('span,p,small,div').each((_index, element) => {
    if (!detected) detected = parseSpanishDate($(element).text());
  });
  return detected || parseSpanishDate(card.text());
}

function exactTwoDigitFromText(text) {
  const compact = String(text || '').replace(/\u00a0/g, ' ').trim();
  if (NUMBER_RE.test(compact)) return compact;
  const matches = compact.match(/(?:^|\D)(\d{2})(?=\D|$)/g) || [];
  for (const raw of matches) {
    const candidate = String(raw).replace(/\D/g, '');
    if (NUMBER_RE.test(candidate)) return candidate;
  }
  return '';
}

function prizeIndexFromAlt(value) {
  const alt = normalizeText(value).toLowerCase();
  const match = alt.match(/(?:resultado|premio|bola)\s*(?:numero\s*)?(1|2|3)\b/);
  return match ? Number(match[1]) : 0;
}

function findCard($, anchor) {
  let node = $(anchor);
  for (let depth = 0; depth < 10 && node.length; depth += 1) {
    const prizeIndexes = new Set();
    node.find('img[alt]').each((_i, img) => {
      const index = prizeIndexFromAlt($(img).attr('alt'));
      if (index) prizeIndexes.add(index);
    });
    const heading = node.find('h1,h2,h3,h4,h5,h6').first();
    if (prizeIndexes.has(1) && prizeIndexes.has(2) && prizeIndexes.has(3) && heading.length) {
      return node;
    }
    node = node.parent();
  }
  return null;
}

function nextDomNode(node, boundary) {
  if (!node) return null;
  if (Array.isArray(node.children) && node.children.length) return node.children[0];
  let cursor = node;
  while (cursor && cursor !== boundary) {
    if (cursor.next) return cursor.next;
    cursor = cursor.parent;
  }
  return null;
}

function extractPrizeNearImage($, image, card) {
  const boundary = card && card.get ? card.get(0) : null;
  let cursor = image;
  for (let steps = 0; steps < 80; steps += 1) {
    cursor = nextDomNode(cursor, boundary);
    if (!cursor) break;
    if (cursor.type === 'tag' && String(cursor.name || '').toLowerCase() === 'img') {
      if (prizeIndexFromAlt($(cursor).attr('alt'))) break;
    }
    if (cursor.type === 'text') {
      const candidate = exactTwoDigitFromText(cursor.data);
      if (candidate) return candidate;
    }
  }

  const img = $(image);
  const candidates = [
    img.next().text(),
    img.parent().children().not('img').text()
  ];
  for (const text of candidates) {
    const candidate = exactTwoDigitFromText(text);
    if (candidate) return candidate;
  }
  return '';
}

function extractDrawName($, card) {
  const heading = card.find('h1,h2,h3,h4,h5,h6').first();
  if (heading.length) return cleanDisplayText(heading.text());
  const lotteryLink = card.find('a[href*="loter"],a[href*="sorteo"]').first();
  return cleanDisplayText(lotteryLink.text());
}

function parseEnLoteriaHtml(html, options = {}) {
  const today = options.today || dateKeyInTimeZone(options.now || new Date(), options.timeZone || TIME_ZONE);
  const $ = cheerio.load(String(html || ''));
  const rows = [];
  const rejected = [];
  const seenCards = new Set();

  $('img[alt]').each((_index, image) => {
    if (prizeIndexFromAlt($(image).attr('alt')) !== 1) return;
    const card = findCard($, image);
    if (!card || !card.length) return;
    const domNode = card.get(0);
    if (!domNode || seenCards.has(domNode)) return;
    seenCards.add(domNode);

    const drawName = extractDrawName($, card);
    const date = extractDateFromCard($, card);
    const prizes = ['', '', ''];
    card.find('img[alt]').each((_i, prizeImage) => {
      const prizeIndex = prizeIndexFromAlt($(prizeImage).attr('alt'));
      if (prizeIndex >= 1 && prizeIndex <= 3 && !prizes[prizeIndex - 1]) {
        prizes[prizeIndex - 1] = extractPrizeNearImage($, prizeImage, card);
      }
    });

    const validNumbers = prizes.every(number => NUMBER_RE.test(number));
    if (!drawName || !date || date !== today || !validNumbers) {
      rejected.push({
        sorteoNombre: drawName,
        fecha: date,
        numeros: prizes,
        motivo: !drawName ? 'NOMBRE_AUSENTE' : !date ? 'FECHA_AUSENTE' : date !== today ? 'NO_ES_HOY' : 'NUMEROS_INVALIDOS'
      });
      return;
    }

    rows.push({
      sorteoNombre: drawName,
      fecha: date,
      primera: prizes[0],
      segunda: prizes[1],
      tercera: prizes[2]
    });
  });

  const unique = new Map();
  for (const row of rows) {
    const key = `${normalizeText(row.sorteoNombre).toLowerCase()}|${row.fecha}`;
    if (!unique.has(key)) unique.set(key, row);
  }
  return {
    today,
    rows: [...unique.values()],
    rejected,
    cardCount: seenCards.size
  };
}

async function ensureSchema() {
  await query(`
    CREATE SCHEMA IF NOT EXISTS lizlottery;

    CREATE TABLE IF NOT EXISTS lizlottery.enloteria_resultados (
      id BIGSERIAL PRIMARY KEY,
      sorteo_id BIGINT NOT NULL,
      sorteo_nombre TEXT NOT NULL,
      fecha DATE NOT NULL,
      primera CHAR(2) NOT NULL CHECK (primera ~ '^\\d{2}$'),
      segunda CHAR(2) NOT NULL CHECK (segunda ~ '^\\d{2}$'),
      tercera CHAR(2) NOT NULL CHECK (tercera ~ '^\\d{2}$'),
      fuente_url TEXT NOT NULL DEFAULT 'https://enloteria.com/',
      raw_hash CHAR(64) NOT NULL,
      scraped_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT enloteria_resultados_sorteo_fecha_unique UNIQUE (sorteo_id, fecha)
    );

    CREATE INDEX IF NOT EXISTS enloteria_resultados_fecha_idx
      ON lizlottery.enloteria_resultados (fecha DESC);

    CREATE TABLE IF NOT EXISTS lizlottery.enloteria_scrape_audit (
      id BIGSERIAL PRIMARY KEY,
      run_id UUID NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL,
      source_url TEXT NOT NULL,
      started_at TIMESTAMPTZ NOT NULL,
      finished_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      cards_seen INTEGER NOT NULL DEFAULT 0,
      valid_rows INTEGER NOT NULL DEFAULT 0,
      inserted_rows INTEGER NOT NULL DEFAULT 0,
      duplicate_rows INTEGER NOT NULL DEFAULT 0,
      unmapped_rows INTEGER NOT NULL DEFAULT 0,
      rejected_rows INTEGER NOT NULL DEFAULT 0,
      error_message TEXT NOT NULL DEFAULT ''
    );
  `);
}

async function writeAudit(record) {
  try {
    await query(`
      INSERT INTO lizlottery.enloteria_scrape_audit (
        run_id, reason, status, source_url, started_at, finished_at,
        cards_seen, valid_rows, inserted_rows, duplicate_rows,
        unmapped_rows, rejected_rows, error_message
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
    `, [
      record.runId, record.reason, record.status, SOURCE_URL,
      record.startedAt, record.finishedAt, record.cardsSeen,
      record.validRows, record.insertedRows, record.duplicateRows,
      record.unmappedRows, record.rejectedRows,
      String(record.errorMessage || '').slice(0, 2000)
    ]);
  } catch (error) {
    console.error(`[ENLOTERIA][AUDIT][ERROR] ${String(error?.message || error)}`);
  }
}

function createEnLoteriaScraper(options = {}) {
  const resolveSorteo = typeof options.resolveSorteo === 'function' ? options.resolveSorteo : null;
  const applyToSystem = typeof options.applyToSystem === 'function' ? options.applyToSystem : async () => ({ inserted: 0, duplicates: 0, conflicts: 0 });
  const logger = options.logger || console;
  const requestTimeoutMs = Math.max(5000, Math.min(60000, Number(options.requestTimeoutMs || 20000)));
  const state = {
    marker: MARKER,
    sourceUrl: SOURCE_URL,
    timeZone: TIME_ZONE,
    schedule: ['30,35,40,45,50,55 11 * * *', '*/5 12-21 * * *', '0 22 * * *'],
    started: false,
    running: false,
    startedAt: null,
    lastRunAt: null,
    lastSuccessAt: null,
    lastReason: '',
    lastStatus: 'idle',
    lastError: '',
    lastSummary: null,
    totalRuns: 0,
    totalFailures: 0
  };
  const tasks = [];

  async function scrapeOnce(reason = 'manual') {
    if (state.running) {
      logger.warn('[ENLOTERIA][SKIP] Ya existe una ejecución activa.');
      return { ok: false, skipped: true, reason: 'OVERLAP' };
    }
    state.running = true;
    state.totalRuns += 1;
    state.lastRunAt = new Date().toISOString();
    state.lastReason = reason;
    state.lastStatus = 'running';
    state.lastError = '';
    const runId = crypto.randomUUID();
    const startedAt = new Date().toISOString();
    const audit = {
      runId, reason, status: 'running', startedAt, finishedAt: startedAt,
      cardsSeen: 0, validRows: 0, insertedRows: 0, duplicateRows: 0,
      unmappedRows: 0, rejectedRows: 0, errorMessage: ''
    };

    try {
      await ensureSchema();
      const response = await axios.get(SOURCE_URL, {
        timeout: requestTimeoutMs,
        maxRedirects: 3,
        responseType: 'text',
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'es-DO,es;q=0.9,en;q=0.7',
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
          DNT: '1',
          'Upgrade-Insecure-Requests': '1'
        },
        validateStatus: status => status === 200
      });

      const parsed = parseEnLoteriaHtml(response.data);
      audit.cardsSeen = parsed.cardCount;
      audit.validRows = parsed.rows.length;
      audit.rejectedRows = parsed.rejected.length;
      if (parsed.cardCount === 0) {
        throw new Error('STRUCTURE_CHANGED_NO_RESULT_CARDS');
      }
      if (parsed.rows.length === 0) {
        throw new Error(`NO_VALID_RESULTS_TODAY: tarjetas=${parsed.cardCount}, rechazadas=${parsed.rejected.length}`);
      }

      const mappedRows = [];
      for (const row of parsed.rows) {
        const resolved = resolveSorteo ? await resolveSorteo(row.sorteoNombre) : null;
        const sorteoId = Number(resolved?.id ?? resolved?.sorteoId ?? 0);
        if (!Number.isInteger(sorteoId) || sorteoId <= 0) {
          audit.unmappedRows += 1;
          logger.warn(`[ENLOTERIA][UNMAPPED] ${row.sorteoNombre}`);
          continue;
        }
        const canonicalName = cleanDisplayText(resolved?.name || resolved?.sorteoNombre || row.sorteoNombre);
        const rawHash = crypto.createHash('sha256')
          .update(`${sorteoId}|${row.fecha}|${row.primera}|${row.segunda}|${row.tercera}`, 'utf8')
          .digest('hex');
        const result = await query(`
          INSERT INTO lizlottery.enloteria_resultados (
            sorteo_id, sorteo_nombre, fecha, primera, segunda, tercera, fuente_url, raw_hash
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (sorteo_id, fecha) DO NOTHING
          RETURNING id
        `, [
          sorteoId, canonicalName, row.fecha,
          row.primera, row.segunda, row.tercera,
          SOURCE_URL, rawHash
        ]);
        if (result.rowCount > 0) audit.insertedRows += 1;
        else audit.duplicateRows += 1;
        mappedRows.push({
          ...row,
          sorteoId,
          sorteoNombre: canonicalName,
          sourceUrl: SOURCE_URL,
          rawHash,
          insertedInPostgres: result.rowCount > 0
        });
      }

      const systemSummary = await applyToSystem(mappedRows, {
        runId,
        sourceUrl: SOURCE_URL,
        today: parsed.today
      });
      audit.status = 'ok';
      audit.finishedAt = new Date().toISOString();
      await writeAudit(audit);
      state.lastStatus = 'ok';
      state.lastSuccessAt = audit.finishedAt;
      state.lastSummary = {
        runId,
        today: parsed.today,
        cardsSeen: audit.cardsSeen,
        validRows: audit.validRows,
        insertedRows: audit.insertedRows,
        duplicateRows: audit.duplicateRows,
        unmappedRows: audit.unmappedRows,
        rejectedRows: audit.rejectedRows,
        system: systemSummary || {}
      };
      logger.log(`[ENLOTERIA][OK] válidos=${audit.validRows} insertados=${audit.insertedRows} duplicados=${audit.duplicateRows} sin_mapeo=${audit.unmappedRows}`);
      return { ok: true, ...state.lastSummary };
    } catch (error) {
      state.totalFailures += 1;
      state.lastStatus = 'error';
      state.lastError = String(error?.message || error).slice(0, 2000);
      audit.status = 'error';
      audit.errorMessage = state.lastError;
      audit.finishedAt = new Date().toISOString();
      await writeAudit(audit);
      logger.error(`[ENLOTERIA][ERROR] ${state.lastError}`);
      return { ok: false, error: state.lastError, runId };
    } finally {
      state.running = false;
    }
  }

  function start() {
    if (state.started) return status();
    state.started = true;
    state.startedAt = new Date().toISOString();
    for (const [index, expression] of state.schedule.entries()) {
      const task = cron.schedule(expression, () => scrapeOnce(`cron-${index + 1}`), {
        name: `lizlottery-enloteria-${index + 1}`,
        timezone: TIME_ZONE,
        noOverlap: true
      });
      tasks.push(task);
    }
    logger.log(`[ENLOTERIA][START] ${state.schedule.join(' | ')} · ${TIME_ZONE}`);
    setTimeout(() => scrapeOnce(isInsideExecutionWindow() ? 'startup-window' : 'startup-check'), 1000).unref?.();
    return status();
  }

  function stop() {
    for (const task of tasks) task.stop();
    tasks.length = 0;
    state.started = false;
    return status();
  }

  function status() {
    return JSON.parse(JSON.stringify(state));
  }

  return { start, stop, status, scrapeOnce };
}

module.exports = {
  MARKER,
  SOURCE_URL,
  TIME_ZONE,
  NUMBER_RE,
  cleanDisplayText,
  dateKeyInTimeZone,
  isInsideExecutionWindow,
  parseSpanishDate,
  extractDateFromCard,
  parseEnLoteriaHtml,
  createEnLoteriaScraper
};
