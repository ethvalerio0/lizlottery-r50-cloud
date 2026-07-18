(function (root, factory) {
  const exp = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = exp;
  else root.TicketFontSizes = exp;
})(typeof self !== 'undefined' ? self : this, function () {
  const SIZES = [18, 20, 22, 24, 26, 28];
  const PARTS = [
    { key: 'header', label: 'Encabezado', hint: 'Título, banca, logo' },
    { key: 'info', label: 'Datos', hint: 'Usuario, fecha, código' },
    { key: 'review', label: 'Revisión', hint: 'Mensaje de revisión' },
    { key: 'lotteries', label: 'Loterías', hint: 'Nombres / súper palé' },
    { key: 'plays', label: 'Jugadas', hint: 'Números y montos' },
    { key: 'total', label: 'Total', hint: 'Línea total' },
    { key: 'qr', label: 'Validación QR', hint: 'Texto del código QR' },
    { key: 'footer', label: 'Pie', hint: 'Mensaje final' }
  ];
  const MARKER = '\x1E';

  function normalizePrintSize(v) {
    const n = Number(v) || 0;
    if (n === 16) return 20;
    if (SIZES.includes(n)) return n;
    if (n === 20 || n === 24 || n === 28) return n;
    return 24;
  }

  function normalizeFontSizes(settings) {
    const g = normalizePrintSize(settings?.ticketPrintFontSize ?? settings?.ticketFontSize ?? 24);
    const raw = settings?.ticketFontSizes || {};
    const out = {};
    PARTS.forEach((p) => { out[p.key] = normalizePrintSize(raw[p.key] ?? g); });
    return out;
  }

  function sizeOptions(cur) {
    const c = normalizePrintSize(cur);
    return SIZES.map((sz) => `<option value="${sz}" ${c === sz ? 'selected' : ''}>${sz}px</option>`).join('');
  }

  function encodeSections(sections) {
    return (sections || [])
      .filter((s) => s && Array.isArray(s.lines) && s.lines.length)
      .map((s) => {
        const size = normalizePrintSize(s.size);
        const text = s.lines.map((l) => String(l)).join('\n');
        return MARKER + size + '\n' + text;
      })
      .join('\n');
  }

  function decodeSections(text, defaultSize) {
    const str = String(text || '');
    if (!str.includes(MARKER)) return null;
    const re = new RegExp(MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\d+)\\n', 'g');
    const chunks = [];
    let match;
    let lastEnd = 0;
    let pendingSize = normalizePrintSize(defaultSize || 24);
    while ((match = re.exec(str)) !== null) {
      if (chunks.length) {
        chunks[chunks.length - 1].text = str.slice(lastEnd, match.index).replace(/\n$/, '');
      }
      pendingSize = normalizePrintSize(Number(match[1]));
      chunks.push({ size: pendingSize, text: '' });
      lastEnd = re.lastIndex;
    }
    if (!chunks.length) return null;
    chunks[chunks.length - 1].text = str.slice(lastEnd).replace(/^\n/, '');
    return chunks.map((c) => ({
      size: c.size,
      lines: c.text ? c.text.split('\n') : []
    }));
  }

  function stripMarkers(text) {
    return String(text || '').replace(new RegExp(MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\d+\\n', 'g'), '');
  }

  function hasSectionMarkers(text) {
    return String(text || '').includes(MARKER);
  }

  function collectFromForm(prefix) {
    prefix = prefix || 'ticketFs_';
    const out = {};
    PARTS.forEach((p) => {
      const el = typeof document !== 'undefined' && document.getElementById(prefix + p.key);
      if (el) out[p.key] = normalizePrintSize(el.value);
    });
    return out;
  }

  function previewPx(printPx) {
    return Math.max(9, Math.round(normalizePrintSize(printPx) * 13 / 24));
  }

  return {
    SIZES,
    PARTS,
    MARKER,
    normalizePrintSize,
    normalizeFontSizes,
    sizeOptions,
    encodeSections,
    decodeSections,
    stripMarkers,
    hasSectionMarkers,
    collectFromForm,
    previewPx
  };
});
