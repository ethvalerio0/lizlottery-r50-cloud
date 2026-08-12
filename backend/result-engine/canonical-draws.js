'use strict';

const {
  DRAW_CATALOG,
  getCatalogEntry
} = require('./draw-catalog');

function slugifyDrawName(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' y ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');
}

function addAlias(map, rawAlias, rawCanonical, origin) {
  const alias = slugifyDrawName(rawAlias);
  const canonical = slugifyDrawName(rawCanonical);
  if (!alias || !canonical) return;

  const previous = map[alias];
  if (previous && previous !== canonical) {
    throw new Error(`DRAW_ALIAS_COLLISION:${alias}:${previous}:${canonical}:${origin || 'unknown'}`);
  }
  map[alias] = canonical;
}

function buildCatalogAliasMap(catalog = DRAW_CATALOG) {
  const map = {};
  for (const [key, entry] of Object.entries(catalog || {})) {
    const canonical = slugifyDrawName(entry?.id || key);
    if (!canonical) throw new Error(`DRAW_CATALOG_INVALID_ID:${key}`);

    addAlias(map, canonical, canonical, `id:${key}`);
    addAlias(map, entry?.label || canonical, canonical, `label:${key}`);

    for (const alias of Array.isArray(entry?.aliases) ? entry.aliases : []) {
      addAlias(map, alias, canonical, `alias:${key}`);
    }
  }
  return map;
}

const DEFAULT_ALIASES = Object.freeze(buildCatalogAliasMap());

function normalizeAliasMap(extraAliases = {}) {
  const map = { ...DEFAULT_ALIASES };
  for (const [rawAlias, rawCanonical] of Object.entries(extraAliases || {})) {
    addAlias(map, rawAlias, rawCanonical, 'extra');
  }
  return map;
}

function canonicalizeDrawName(value, extraAliases = {}) {
  const slug = slugifyDrawName(value);
  if (!slug) return '';
  const aliases = normalizeAliasMap(extraAliases);
  return aliases[slug] || slug;
}

function resolveDrawName(value, extraAliases = {}) {
  const originalDraw = String(value ?? '').trim();
  const canonicalDraw = canonicalizeDrawName(originalDraw, extraAliases);
  const catalog = getCatalogEntry(canonicalDraw);

  return {
    originalDraw,
    canonicalDraw,
    known: Boolean(catalog),
    label: catalog?.label || originalDraw || canonicalDraw,
    aliases: catalog?.aliases || []
  };
}

module.exports = {
  DEFAULT_ALIASES,
  slugifyDrawName,
  buildCatalogAliasMap,
  normalizeAliasMap,
  canonicalizeDrawName,
  resolveDrawName
};
