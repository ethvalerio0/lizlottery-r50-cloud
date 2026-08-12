'use strict';

const { comparisonKey } = require('./schema');
const { normalizeTimeKey } = require('./normalizer');
const {
  isDrawEnabled,
  filterEnabledObservations
} = require('./source-policy');
const { getStability, numbersSignature } = require('./stability-engine');

function resultTimeKey(result) {
  return String(result?.timeKey || normalizeTimeKey(result?.time || '') || '');
}

function observationSummary(result) {
  return {
    id: result.id,
    sourceId: result.sourceId,
    source: result.source,
    sourceUrl: result.sourceUrl,
    adapter: result.adapter,
    time: result.time,
    timeKey: resultTimeKey(result),
    numbers: [...result.numbers],
    updatedAt: result.updatedAt
  };
}

function baseComparison(first, expectedKey) {
  return {
    comparisonKey: expectedKey,
    date: first.date,
    time: first.time || '',
    timeKey: resultTimeKey(first),
    canonicalDraw: first.canonicalDraw
  };
}

function compareDraw(results, options = {}) {
  if (!Array.isArray(results) || !results.length) throw new Error('COMPARE_RESULTS_REQUIRED');

  const first = results[0];
  const firstTimeKey = resultTimeKey(first);
  const expectedKey = comparisonKey(first.date, first.canonicalDraw, firstTimeKey);
  for (const result of results) {
    if (comparisonKey(result.date, result.canonicalDraw, resultTimeKey(result)) !== expectedKey) {
      throw new Error('COMPARE_MIXED_DATE_TIME_OR_DRAW');
    }
  }

  const policy = options.policy || { drawEnabled: {}, sourceDrawEnabled: {} };
  const stability = options.stability || { threshold: 2, entries: {} };

  if (!isDrawEnabled(policy, first.canonicalDraw)) {
    return {
      ...baseComparison(first, expectedKey),
      state: 'disabled',
      published: false,
      validationType: 'disabled',
      matched: 0,
      sourceCount: 0,
      numbers: [],
      observations: results.map(observationSummary),
      variants: []
    };
  }

  const eligible = filterEnabledObservations(results, policy);
  const bySource = new Map();
  for (const result of eligible) {
    const previous = bySource.get(result.sourceId);
    if (!previous || result.updatedAt >= previous.updatedAt) {
      bySource.set(result.sourceId, result);
    }
  }

  const unique = [...bySource.values()];

  if (!unique.length) {
    return {
      ...baseComparison(first, expectedKey),
      state: 'pending',
      published: false,
      validationType: 'no_enabled_sources',
      matched: 0,
      sourceCount: 0,
      numbers: [],
      observations: [],
      variants: []
    };
  }

  if (unique.length === 1) {
    const only = unique[0];
    const stable = getStability(stability, only);
    const isStable = Boolean(stable?.stable);

    return {
      ...baseComparison(only, expectedKey),
      state: isStable ? 'single_source_stable' : 'single_source_pending',
      published: isStable,
      validationType: isStable ? 'single_source_stability' : 'single_source_waiting',
      matched: isStable ? 1 : 0,
      sourceCount: 1,
      numbers: [...only.numbers],
      observations: [observationSummary(only)],
      variants: [{
        signature: numbersSignature(only.numbers),
        numbers: [...only.numbers],
        sourceIds: [only.sourceId]
      }],
      stability: stable
    };
  }

  const variantsMap = new Map();
  for (const result of unique) {
    const signature = numbersSignature(result.numbers);
    const variant = variantsMap.get(signature) || {
      signature,
      numbers: [...result.numbers],
      sourceIds: []
    };
    variant.sourceIds.push(result.sourceId);
    variantsMap.set(signature, variant);
  }

  const variants = [...variantsMap.values()];

  if (variants.length === 1) {
    return {
      ...baseComparison(first, expectedKey),
      state: 'approved',
      published: true,
      validationType: 'multi_source_match',
      matched: unique.length,
      sourceCount: unique.length,
      numbers: [...variants[0].numbers],
      observations: unique.map(observationSummary),
      variants
    };
  }

  return {
    ...baseComparison(first, expectedKey),
    state: 'conflict',
    published: false,
    validationType: 'multi_source_conflict',
    matched: 0,
    sourceCount: unique.length,
    numbers: [],
    observations: unique.map(observationSummary),
    variants
  };
}

function compareAll(results, options = {}) {
  const groups = new Map();

  for (const result of Array.isArray(results) ? results : []) {
    const key = comparisonKey(result.date, result.canonicalDraw, resultTimeKey(result));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(result);
  }

  return [...groups.values()]
    .map(group => compareDraw(group, options))
    .sort((a, b) => a.comparisonKey.localeCompare(b.comparisonKey));
}

module.exports = {
  compareDraw,
  compareAll
};
