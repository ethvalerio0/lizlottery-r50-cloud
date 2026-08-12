'use strict';

const { isNormalizedResult } = require('./schema');

function createStabilityState(threshold = 2) {
  const n = Number(threshold);
  if (!Number.isInteger(n) || n < 2) throw new Error('STABILITY_THRESHOLD_MIN_2');
  return {
    threshold: n,
    entries: {}
  };
}

function numbersSignature(numbers) {
  if (!Array.isArray(numbers) || !numbers.length) throw new Error('STABILITY_NUMBERS_REQUIRED');
  return numbers.join('|');
}

function recordCapture(state, result, options = {}) {
  if (!state || typeof state !== 'object') throw new Error('STABILITY_STATE_REQUIRED');
  if (!isNormalizedResult(result)) throw new Error('STABILITY_NORMALIZED_RESULT_REQUIRED');

  const threshold = Number(options.threshold || state.threshold || 2);
  if (!Number.isInteger(threshold) || threshold < 2) throw new Error('STABILITY_THRESHOLD_MIN_2');

  const key = result.id;
  const signature = numbersSignature(result.numbers);
  const previous = state.entries[key] || null;
  const capturedAt = new Date(options.capturedAt || result.updatedAt || Date.now()).toISOString();

  const count = previous && previous.signature === signature
    ? previous.count + 1
    : 1;

  const entry = {
    key,
    signature,
    count,
    threshold,
    stable: count >= threshold,
    state: count >= threshold ? 'single_source_stable' : 'single_source_pending',
    firstCapturedAt: previous && previous.signature === signature
      ? previous.firstCapturedAt
      : capturedAt,
    lastCapturedAt: capturedAt,
    numbers: [...result.numbers]
  };

  state.entries[key] = entry;
  return { ...entry, numbers: [...entry.numbers] };
}

function getStability(state, resultOrId) {
  const key = typeof resultOrId === 'string'
    ? resultOrId
    : resultOrId?.id;

  if (!key) return null;
  const entry = state?.entries?.[key];
  return entry ? { ...entry, numbers: [...entry.numbers] } : null;
}

function resetStability(state, resultOrId) {
  const key = typeof resultOrId === 'string'
    ? resultOrId
    : resultOrId?.id;
  if (key && state?.entries) delete state.entries[key];
}

module.exports = {
  createStabilityState,
  numbersSignature,
  recordCapture,
  getStability,
  resetStability
};
