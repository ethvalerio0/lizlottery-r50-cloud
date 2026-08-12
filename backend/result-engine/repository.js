'use strict';

const { normalizeResult } = require('./normalizer');

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function sameNumbers(a, b) {
  return Array.isArray(a) &&
    Array.isArray(b) &&
    a.length === b.length &&
    a.every((value, index) => value === b[index]);
}

function createEmptyRepositoryState() {
  return {
    schemaVersion: '1.0',
    resultsById: {},
    order: []
  };
}

function ensureRepositoryState(state) {
  const target = state && typeof state === 'object'
    ? state
    : createEmptyRepositoryState();

  if (!target.resultsById || typeof target.resultsById !== 'object' || Array.isArray(target.resultsById)) {
    target.resultsById = {};
  }
  if (!Array.isArray(target.order)) target.order = [];

  return target;
}

function revisionFromCurrent(current, changedAt) {
  return {
    numbers: [...current.numbers],
    time: current.time || '',
    state: current.state || 'pending',
    published: current.published === true,
    validationType: current.validationType || '',
    confidence: current.confidence ?? null,
    sourceUrl: current.sourceUrl || '',
    adapter: current.adapter || '',
    updatedAt: current.updatedAt,
    changedAt
  };
}

function upsertResult(state, input, context = {}, options = {}) {
  const repo = ensureRepositoryState(state);
  const normalized = normalizeResult(input, context);
  const current = repo.resultsById[normalized.id] || null;

  if (!current) {
    const inserted = { ...normalized, revisions: [] };
    repo.resultsById[inserted.id] = inserted;
    if (!repo.order.includes(inserted.id)) repo.order.push(inserted.id);

    return {
      action: 'inserted',
      changed: true,
      revisionAdded: false,
      previous: null,
      result: cloneJson(inserted)
    };
  }

  const numbersChanged = !sameNumbers(current.numbers, normalized.numbers);
  const revisions = Array.isArray(current.revisions) ? [...current.revisions] : [];

  if (numbersChanged) {
    const changedAt = new Date(options.changedAt || normalized.updatedAt).toISOString();
    revisions.push(revisionFromCurrent(current, changedAt));
  }

  const updated = {
    ...current,
    ...normalized,
    revisions,
    metadata: {
      ...(current.metadata || {}),
      ...(normalized.metadata || {})
    }
  };

  repo.resultsById[updated.id] = updated;

  return {
    action: numbersChanged ? 'corrected' : 'refreshed',
    changed: numbersChanged,
    revisionAdded: numbersChanged,
    previous: cloneJson(current),
    result: cloneJson(updated)
  };
}

function getResultById(state, id) {
  const repo = ensureRepositoryState(state);
  const value = repo.resultsById[String(id || '').trim()];
  return value ? cloneJson(value) : null;
}

function listResults(state, filters = {}) {
  const repo = ensureRepositoryState(state);
  const date = String(filters.date || '').trim();
  const canonicalDraw = String(filters.canonicalDraw || '').trim();
  const sourceId = String(filters.sourceId || '').trim();

  return repo.order
    .map(id => repo.resultsById[id])
    .filter(Boolean)
    .filter(result => !date || result.date === date)
    .filter(result => !canonicalDraw || result.canonicalDraw === canonicalDraw)
    .filter(result => !sourceId || result.sourceId === sourceId)
    .map(cloneJson);
}

function repositorySize(state) {
  return listResults(state).length;
}

module.exports = {
  createEmptyRepositoryState,
  ensureRepositoryState,
  upsertResult,
  getResultById,
  listResults,
  repositorySize,
  sameNumbers
};
