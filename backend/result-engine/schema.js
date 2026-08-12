'use strict';

const RESULT_SCHEMA_VERSION = '1.1';

const RESULT_STATES = Object.freeze([
  'approved',
  'conflict',
  'pending',
  'single_source_pending',
  'single_source_stable',
  'disabled'
]);

const SOURCE_TYPES = Object.freeze([
  'hub',
  'url',
  'api',
  'manual',
  'unknown'
]);

function resultIdentityKey(sourceId, date, canonicalDraw, timeKey = '') {
  const sid = String(sourceId ?? '').trim();
  const day = String(date ?? '').trim();
  const draw = String(canonicalDraw ?? '').trim();
  const time = String(timeKey ?? '').trim();
  if (!sid || !day || !draw) throw new Error('RESULT_IDENTITY_REQUIRES_SOURCE_DATE_DRAW');
  return time ? `${sid}|${day}|${time}|${draw}` : `${sid}|${day}|${draw}`;
}

function comparisonKey(date, canonicalDraw, timeKey = '') {
  const day = String(date ?? '').trim();
  const draw = String(canonicalDraw ?? '').trim();
  const time = String(timeKey ?? '').trim();
  if (!day || !draw) throw new Error('COMPARISON_KEY_REQUIRES_DATE_DRAW');
  return time ? `${day}|${time}|${draw}` : `${day}|${draw}`;
}

function isNormalizedResult(value) {
  return Boolean(
    value &&
    typeof value === 'object' &&
    typeof value.id === 'string' && value.id &&
    typeof value.sourceId === 'string' && value.sourceId &&
    typeof value.canonicalDraw === 'string' && value.canonicalDraw &&
    typeof value.originalDraw === 'string' && value.originalDraw &&
    typeof value.timeKey === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(String(value.date || '')) &&
    Array.isArray(value.numbers) &&
    value.numbers.length > 0 &&
    value.numbers.every(number => typeof number === 'string' && /^\d{2}$/.test(number))
  );
}

module.exports = {
  RESULT_SCHEMA_VERSION,
  RESULT_STATES,
  SOURCE_TYPES,
  resultIdentityKey,
  comparisonKey,
  isNormalizedResult
};
