'use strict';

const BUILTIN_HUB_ID = 'hub-liz';

function freshResultCenterState(engine) {
  return {
    schemaVersion: '1.1',
    origins: [{
      id: BUILTIN_HUB_ID,
      type: 'hub',
      name: 'LIZ Result Hub',
      active: true,
      builtIn: true,
      createdAt: null,
      updatedAt: null,
      lastRunAt: null,
      lastStatus: 'never',
      lastDetected: 0,
      lastError: ''
    }],
    repository: engine.repository.createEmptyRepositoryState(),
    policy: engine.sourcePolicy.createSourcePolicyState(),
    stability: engine.stability.createStabilityState(2),
    diagnostics: [],
    comparisons: [],
    publication: {
      lastPublished: {},
      lastRecomputedAt: null
    },
    settings: {
      autoSync: true,
      autoSyncMinutes: 5,
      singleSourceCaptures: 2,
      browserScannerEnabled: true
    }
  };
}

function ensureResultCenterState(db, engine) {
  if (!db || typeof db !== 'object') throw new Error('RESULT_CENTER_DB_REQUIRED');
  let rc = db.resultCenter;
  if (!rc || typeof rc !== 'object' || Array.isArray(rc)) {
    rc = freshResultCenterState(engine);
    db.resultCenter = rc;
  }

  const hf80SchemaChanged = String(rc.schemaVersion || '1.0') !== '1.1';
  rc.schemaVersion = '1.1';
  if (!Array.isArray(rc.origins)) rc.origins = [];
  if (!rc.origins.some(item => item && item.id === BUILTIN_HUB_ID)) {
    rc.origins.unshift(freshResultCenterState(engine).origins[0]);
  }

  const hub = rc.origins.find(item => item && item.id === BUILTIN_HUB_ID);
  if (hub) {
    hub.type = 'hub';
    hub.name = 'LIZ Result Hub';
    hub.builtIn = true;
    if (hub.active === undefined) hub.active = true;
  }

  rc.repository = engine.repository.ensureRepositoryState(rc.repository);
  if (!rc.policy || typeof rc.policy !== 'object') rc.policy = engine.sourcePolicy.createSourcePolicyState();
  rc.policy.drawEnabled ||= {};
  rc.policy.sourceDrawEnabled ||= {};

  if (!rc.stability || typeof rc.stability !== 'object') {
    rc.stability = engine.stability.createStabilityState(2);
  }
  rc.stability.threshold = Number(rc.stability.threshold || 2);
  if (!Number.isInteger(rc.stability.threshold) || rc.stability.threshold < 2) rc.stability.threshold = 2;
  rc.stability.entries ||= {};

  if (!Array.isArray(rc.diagnostics)) rc.diagnostics = [];
  if (!Array.isArray(rc.comparisons)) rc.comparisons = [];
  rc.publication ||= { lastPublished: {}, lastRecomputedAt: null };
  rc.publication.lastPublished ||= {};
  if (hf80SchemaChanged) {
    rc.comparisons = [];
    rc.publication.lastPublished = {};
    rc.publication.lastRecomputedAt = null;
  }
  rc.settings ||= {};
  if (rc.settings.autoSync === undefined) rc.settings.autoSync = true;
  rc.settings.autoSyncMinutes = Math.max(1, Number(rc.settings.autoSyncMinutes || 5));
  rc.settings.singleSourceCaptures = Math.max(2, Number(rc.settings.singleSourceCaptures || 2));
  if (rc.settings.browserScannerEnabled === undefined) rc.settings.browserScannerEnabled = true;
  rc.stability.threshold = rc.settings.singleSourceCaptures;

  return rc;
}

function publicOrigin(origin) {
  if (!origin) return null;
  return {
    id: origin.id,
    type: origin.type,
    name: origin.name,
    url: origin.type === 'url' ? origin.url : undefined,
    active: origin.active !== false,
    builtIn: origin.builtIn === true,
    createdAt: origin.createdAt || null,
    updatedAt: origin.updatedAt || null,
    lastRunAt: origin.lastRunAt || null,
    lastStatus: origin.lastStatus || 'never',
    lastDetected: Number(origin.lastDetected || 0),
    lastError: origin.lastError || ''
  };
}

function appendDiagnostic(rc, item, nowIso) {
  const safe = {
    id: item.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    sourceId: item.sourceId || '',
    source: item.source || '',
    requestedUrl: item.requestedUrl || '',
    finalUrl: item.finalUrl || '',
    mode: item.mode || '',
    detectedCount: Number(item.detectedCount || 0),
    xhrResponses: Number(item.xhrResponses || 0),
    apiUrlsFound: Number(item.apiUrlsFound || 0),
    browserAvailable: item.browserAvailable === true,
    stages: Array.isArray(item.stages) ? item.stages.slice(0, 20) : [],
    lastSuccessAt: item.lastSuccessAt || null,
    lastError: item.lastError || null,
    createdAt: item.createdAt || nowIso || new Date().toISOString()
  };
  rc.diagnostics.unshift(safe);
  rc.diagnostics = rc.diagnostics.slice(0, 300);
  return safe;
}

module.exports = {
  BUILTIN_HUB_ID,
  freshResultCenterState,
  ensureResultCenterState,
  publicOrigin,
  appendDiagnostic
};
