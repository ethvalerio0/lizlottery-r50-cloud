'use strict';

function cleanText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function normalizeCandidateNumbers(value) {
  const source = Array.isArray(value) ? value : [value];
  const out = [];
  for (const token of source) {
    if (token === null || token === undefined) continue;
    const raw = cleanText(token);
    if (/^\d{1,2}$/.test(raw)) out.push(raw.padStart(2, '0'));
  }
  return out;
}

function objectValue(obj, keys) {
  for (const key of keys) {
    if (obj && obj[key] !== undefined && obj[key] !== null && cleanText(obj[key]) !== '') return obj[key];
  }
  return undefined;
}

function candidateFromObject(obj, context = {}) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;

  const draw = objectValue(obj, [
    'draw', 'drawName', 'lottery', 'lotteryName', 'name', 'sorteo', 'loteria',
    'quiniela', 'game', 'title'
  ]);

  let numbers = objectValue(obj, ['numbers', 'results', 'winningNumbers', 'numeros', 'premios']);
  if (!Array.isArray(numbers)) {
    numbers = [
      objectValue(obj, ['first', 'firstPrize', 'primero', 'primera', '1ro', 'one']),
      objectValue(obj, ['second', 'secondPrize', 'segundo', 'segunda', '2do', 'two']),
      objectValue(obj, ['third', 'thirdPrize', 'tercero', 'tercera', '3ro', 'three']),
      objectValue(obj, ['fourth', 'fourthPrize', 'cuarto', 'cuarta', '4to', 'four'])
    ].filter(v => v !== undefined);
  }

  const normalizedNumbers = normalizeCandidateNumbers(numbers);
  if (!draw || !normalizedNumbers.length) return null;

  return {
    draw: cleanText(draw),
    date: cleanText(objectValue(obj, ['date', 'drawDate', 'fecha']) || context.date || ''),
    time: cleanText(objectValue(obj, ['time', 'drawTime', 'hora']) || ''),
    numbers: normalizedNumbers,
    adapter: context.adapter || 'json',
    confidence: Number(context.confidence || 92),
    original: obj
  };
}

function extractJsonCandidates(payload, context = {}) {
  const found = [];
  const seenObjects = new WeakSet();
  let visited = 0;
  const maxNodes = Number(context.maxNodes || 12000);

  function walk(value, depth) {
    if (visited++ > maxNodes || depth > 20) return;
    if (!value || typeof value !== 'object') return;

    if (!Array.isArray(value)) {
      if (seenObjects.has(value)) return;
      seenObjects.add(value);
      const candidate = candidateFromObject(value, context);
      if (candidate) found.push(candidate);
    }

    const values = Array.isArray(value) ? value : Object.values(value);
    for (const child of values) {
      if (child && typeof child === 'object') walk(child, depth + 1);
    }
  }

  walk(payload, 0);
  return dedupeCandidates(found);
}

function parseDateFromText(text, fallback = '') {
  const iso = String(text || '').match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (iso) return iso[1];
  const slash = String(text || '').match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);
  if (slash) return `${slash[3]}-${slash[2].padStart(2, '0')}-${slash[1].padStart(2, '0')}`;
  return fallback;
}

function parseTimeFromText(text) {
  const match = String(text || '').match(/\b(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)\b/i) ||
    String(text || '').match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  return match ? cleanText(match[0]).toUpperCase() : '';
}

function labeledNumbers(text) {
  const patterns = [
    /(?:1ro|1ero|primero|primera)\s*[:\-]?\s*(\d{1,2})/i,
    /(?:2do|segundo|segunda)\s*[:\-]?\s*(\d{1,2})/i,
    /(?:3ro|tercero|tercera)\s*[:\-]?\s*(\d{1,2})/i,
    /(?:4to|cuarto|cuarta)\s*[:\-]?\s*(\d{1,2})/i
  ];
  return patterns.map(re => {
    const m = String(text || '').match(re);
    return m ? m[1].padStart(2, '0') : null;
  }).filter(Boolean);
}

function parseEmbeddedJsonScripts(html, context = {}) {
  const out = [];
  const scriptRe = /<script\b[^>]*(?:type=["']application\/(?:ld\+)?json["']|id=["']__NEXT_DATA__["'])[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let count = 0;
  while ((match = scriptRe.exec(String(html || ''))) && count++ < 80) {
    const raw = match[1].trim();
    if (!raw) continue;
    try {
      const json = JSON.parse(raw);
      out.push(...extractJsonCandidates(json, { ...context, adapter: 'embedded-json', confidence: 94 }));
    } catch {}
  }
  return dedupeCandidates(out);
}

function extractSimpleHubHtml(html, context = {}) {
  const out = [];
  const blockRe = /<h2\b[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2\b|$)/gi;
  let block;
  while ((block = blockRe.exec(String(html || '')))) {
    const draw = cleanText(block[1].replace(/<[^>]+>/g, ' '));
    const text = cleanText(block[2].replace(/<[^>]+>/g, ' '));
    const nums = labeledNumbers(text);
    if (draw && nums.length) {
      out.push({
        draw,
        date: parseDateFromText(text, context.date || ''),
        time: parseTimeFromText(text),
        numbers: nums,
        adapter: context.adapter || 'simple-html',
        confidence: 98
      });
    }
  }
  return dedupeCandidates(out);
}

function extractHtmlCandidates(html, context = {}) {
  const out = [
    ...extractSimpleHubHtml(html, context),
    ...parseEmbeddedJsonScripts(html, context)
  ];

  let cheerio;
  try { cheerio = require('cheerio'); } catch { return dedupeCandidates(out); }

  const $ = cheerio.load(String(html || ''));
  const selectors = [
    'article', 'section', '[class*="result"]', '[class*="resultado"]',
    '[class*="lottery"]', '[class*="loteria"]', '.card'
  ];

  const visited = new Set();
  $(selectors.join(',')).slice(0, 1200).each((_, el) => {
    if (visited.has(el)) return;
    visited.add(el);
    const node = $(el);
    const text = cleanText(node.text());
    if (!text || text.length > 5000) return;

    const heading = cleanText(node.find('h1,h2,h3,h4,h5,strong,b').first().text());
    const nums = labeledNumbers(text);
    if (!heading || !nums.length) return;

    out.push({
      draw: heading,
      date: parseDateFromText(text, context.date || ''),
      time: parseTimeFromText(text),
      numbers: nums,
      adapter: context.adapter || 'html-dom',
      confidence: 86
    });
  });

  return dedupeCandidates(out);
}

function discoverApiUrls(html, baseUrl) {
  const text = String(html || '');
  const matches = new Set();
  const patterns = [
    /(?:fetch|axios\.(?:get|post)|open)\s*\(\s*["'`]([^"'`]+)["'`]/gi,
    /["'`]((?:https?:\/\/|\/)[^"'`\s]{1,500}(?:api|result|resultado|lotter|loteria|draw)[^"'`\s]{0,500})["'`]/gi
  ];

  for (const re of patterns) {
    let m;
    let guard = 0;
    while ((m = re.exec(text)) && guard++ < 500) {
      try {
        const url = new URL(m[1], baseUrl);
        if (['http:', 'https:'].includes(url.protocol)) matches.add(url.toString());
      } catch {}
    }
  }

  return [...matches].slice(0, 20);
}

function dedupeCandidates(candidates) {
  const map = new Map();
  for (const candidate of candidates || []) {
    if (!candidate?.draw || !Array.isArray(candidate.numbers) || !candidate.numbers.length) continue;
    const key = [
      cleanText(candidate.draw).toLowerCase(),
      cleanText(candidate.date),
      candidate.numbers.join('|')
    ].join('::');

    const previous = map.get(key);
    if (!previous || Number(candidate.confidence || 0) > Number(previous.confidence || 0)) {
      map.set(key, candidate);
    }
  }
  return [...map.values()];
}

module.exports = {
  cleanText,
  normalizeCandidateNumbers,
  candidateFromObject,
  extractJsonCandidates,
  extractSimpleHubHtml,
  parseEmbeddedJsonScripts,
  extractHtmlCandidates,
  discoverApiUrls,
  dedupeCandidates
};
