'use strict';

function createSourcePolicyState() {
  return {
    drawEnabled: {},
    sourceDrawEnabled: {}
  };
}

function canonicalKey(value) {
  const key = String(value || '').trim();
  if (!key) throw new Error('POLICY_CANONICAL_DRAW_REQUIRED');
  return key;
}

function sourceDrawKey(sourceId, canonicalDraw) {
  const source = String(sourceId || '').trim();
  if (!source) throw new Error('POLICY_SOURCE_ID_REQUIRED');
  return `${source}|${canonicalKey(canonicalDraw)}`;
}

function setDrawEnabled(state, canonicalDraw, enabled) {
  state.drawEnabled[canonicalKey(canonicalDraw)] = enabled !== false;
  return state;
}

function isDrawEnabled(state, canonicalDraw) {
  const key = canonicalKey(canonicalDraw);
  return state?.drawEnabled?.[key] !== false;
}

function setSourceDrawEnabled(state, sourceId, canonicalDraw, enabled) {
  state.sourceDrawEnabled[sourceDrawKey(sourceId, canonicalDraw)] = enabled !== false;
  return state;
}

function isSourceDrawEnabled(state, sourceId, canonicalDraw) {
  return state?.sourceDrawEnabled?.[sourceDrawKey(sourceId, canonicalDraw)] !== false;
}

function isObservationEnabled(state, result) {
  if (!result) return false;
  return isDrawEnabled(state, result.canonicalDraw) &&
    isSourceDrawEnabled(state, result.sourceId, result.canonicalDraw);
}

function filterEnabledObservations(results, state) {
  return (Array.isArray(results) ? results : []).filter(result => isObservationEnabled(state, result));
}

module.exports = {
  createSourcePolicyState,
  setDrawEnabled,
  isDrawEnabled,
  setSourceDrawEnabled,
  isSourceDrawEnabled,
  isObservationEnabled,
  filterEnabledObservations
};
