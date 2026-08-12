'use strict';

const {
  RESULT_SCHEMA_VERSION,
  RESULT_STATES,
  SOURCE_TYPES,
  resultIdentityKey,
  comparisonKey,
  isNormalizedResult
} = require('./schema');
const { canonicalizeDrawName } = require('./canonical-draws');

function pad2(value) {
  return String(value).padStart(2, '0');
}

function validCalendarDate(year, month, day) {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function normalizeDate(value) {
  const raw = String(value ?? '').trim();
  let match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match && validCalendarDate(match[1], match[2], match[3])) return `${match[1]}-${match[2]}-${match[3]}`;

  match = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match && validCalendarDate(match[3], match[2], match[1])) return `${match[3]}-${pad2(match[2])}-${pad2(match[1])}`;

  throw new Error(`INVALID_RESULT_DATE:${raw || 'EMPTY'}`);
}

function normalizeTimeKey(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  const clean = raw.toUpperCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();

  let match = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (match) {
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      return `${pad2(hour)}:${pad2(minute)}`;
    }
    return '';
  }

  match = clean.match(/^(\d{1,2})(?::(\d{2}))?\s*([AP])\s*M$/);
  if (match) {
    let hour = Number(match[1]);
    const minute = Number(match[2] || 0);
    if (hour < 1 || hour > 12 || minute < 0 || minute > 59) return '';
    if (match[3] === 'A' && hour === 12) hour = 0;
    if (match[3] === 'P' && hour !== 12) hour += 12;
    return `${pad2(hour)}:${pad2(minute)}`;
  }

  return '';
}

function normalizeNumberToken(value) {
  if (value === null || value === undefined) throw new Error('INVALID_RESULT_NUMBER:EMPTY');
  const raw = String(value).trim();
  if (!/^\d{1,2}$/.test(raw)) throw new Error(`INVALID_RESULT_NUMBER:${raw || 'EMPTY'}`);
  return raw.padStart(2, '0');
}

function normalizeNumbers(value) {
  const input = Array.isArray(value) ? value : [value];
  if (!input.length) throw new Error('RESULT_NUMBERS_REQUIRED');
  const normalized = input.map(normalizeNumberToken);
  if (!normalized.length) throw new Error('RESULT_NUMBERS_REQUIRED');
  return normalized;
}

function extractNumbers(input) {
  if (Array.isArray(input?.numbers)) return input.numbers;
  const ordered = [input?.first, input?.second, input?.third]
    .filter(value => value !== undefined && value !== null && String(value).trim() !== '');
  if (ordered.length) return ordered;
  throw new Error('RESULT_NUMBERS_REQUIRED');
}

function normalizeSourceType(value) {
  const type = String(value || 'unknown').trim().toLowerCase();
  return SOURCE_TYPES.includes(type) ? type : 'unknown';
}

function normalizeState(value) {
  const state = String(value || 'pending').trim().toLowerCase();
  return RESULT_STATES.includes(state) ? state : 'pending';
}

function normalizeConfidence(value) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function normalizeIsoTimestamp(value) {
  if (!value) return new Date().toISOString();
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`INVALID_UPDATED_AT:${value}`);
  return date.toISOString();
}

function normalizeResult(input, context = {}) {
  if (!input || typeof input !== 'object') throw new Error('RESULT_OBJECT_REQUIRED');

  const sourceId = String(input.sourceId ?? context.sourceId ?? '').trim();
  if (!sourceId) throw new Error('RESULT_SOURCE_ID_REQUIRED');

  const originalDraw = String(
    input.originalDraw ?? input.draw ?? input.sorteo ?? input.lottery ?? input.name ?? ''
  ).trim();
  if (!originalDraw) throw new Error('RESULT_DRAW_REQUIRED');

  const aliases = context.drawAliases || {};
  const canonicalDraw = canonicalizeDrawName(input.canonicalDraw || originalDraw, aliases);
  if (!canonicalDraw) throw new Error('RESULT_CANONICAL_DRAW_REQUIRED');

  const date = normalizeDate(input.date ?? context.date);
  const time = String(input.time ?? input.drawTime ?? '').trim();
  const timeKey = normalizeTimeKey(input.timeKey || time);
  const numbers = normalizeNumbers(extractNumbers(input));
  const sourceType = normalizeSourceType(input.sourceType ?? context.sourceType);
  const state = normalizeState(input.state);
  const id = resultIdentityKey(sourceId, date, canonicalDraw, timeKey);

  const normalized = {
    schemaVersion: RESULT_SCHEMA_VERSION,
    id,
    comparisonKey: comparisonKey(date, canonicalDraw, timeKey),
    sourceId,
    sourceType,
    canonicalDraw,
    originalDraw,
    date,
    time,
    timeKey,
    numbers,
    source: String(input.source ?? context.source ?? '').trim(),
    sourceUrl: String(input.sourceUrl ?? context.sourceUrl ?? '').trim(),
    adapter: String(input.adapter ?? context.adapter ?? '').trim(),
    confidence: normalizeConfidence(input.confidence),
    state,
    published: input.published === true,
    validationType: String(input.validationType ?? '').trim(),
    updatedAt: normalizeIsoTimestamp(input.updatedAt),
    metadata: input.metadata && typeof input.metadata === 'object' && !Array.isArray(input.metadata)
      ? { ...input.metadata }
      : {}
  };

  if (!isNormalizedResult(normalized)) throw new Error('NORMALIZED_RESULT_SCHEMA_INVALID');
  return normalized;
}

function normalizeResultBatch(items, context = {}) {
  if (!Array.isArray(items)) throw new Error('RESULT_BATCH_ARRAY_REQUIRED');
  const byId = new Map();
  for (const item of items) {
    const normalized = normalizeResult(item, context);
    const previous = byId.get(normalized.id);
    if (!previous || normalized.updatedAt >= previous.updatedAt) byId.set(normalized.id, normalized);
  }
  return [...byId.values()];
}

module.exports = {
  normalizeDate,
  normalizeTimeKey,
  normalizeNumberToken,
  normalizeNumbers,
  normalizeResult,
  normalizeResultBatch
};
