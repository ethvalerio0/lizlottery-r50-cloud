'use strict';

const { getCatalogEntry } = require('./draw-catalog');

function latestUpdatedAt(observations) {
  return (observations || [])
    .map(item => item.updatedAt)
    .filter(Boolean)
    .sort()
    .at(-1) || new Date().toISOString();
}

function resultSources(observations) {
  return [...new Set(
    (observations || [])
      .map(item => item.source || item.sourceId)
      .filter(Boolean)
  )];
}

function buildFinalResult(comparison) {
  if (!comparison?.published) return null;
  if (!['approved', 'single_source_stable'].includes(comparison.state)) return null;

  const catalog = getCatalogEntry(comparison.canonicalDraw);
  const observations = comparison.observations || [];
  const first = observations[0] || {};
  const timeKey = String(comparison.timeKey || first.timeKey || '');

  return {
    id: timeKey
      ? `${comparison.date}|${timeKey}|${comparison.canonicalDraw}`
      : `${comparison.date}|${comparison.canonicalDraw}`,
    draw: catalog?.label || comparison.canonicalDraw,
    canonicalDraw: comparison.canonicalDraw,
    date: comparison.date,
    time: comparison.time || first.time || timeKey || '',
    timeKey,
    numbers: [...comparison.numbers],
    state: 'approved',
    published: true,
    validationType: comparison.validationType,
    matched: comparison.matched,
    sourceCount: comparison.sourceCount,
    sources: resultSources(observations),
    updatedAt: latestUpdatedAt(observations)
  };
}

function buildFinalFeed(comparisons, options = {}) {
  const dateFilter = String(options.date || '').trim();
  const generatedAt = new Date(options.generatedAt || Date.now()).toISOString();

  const results = (Array.isArray(comparisons) ? comparisons : [])
    .filter(item => !dateFilter || item.date === dateFilter)
    .map(buildFinalResult)
    .filter(Boolean)
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    ok: true,
    schemaVersion: '1.1',
    date: dateFilter || (results.length && results.every(r => r.date === results[0].date) ? results[0].date : ''),
    generatedAt,
    count: results.length,
    results
  };
}

module.exports = {
  buildFinalResult,
  buildFinalFeed
};
