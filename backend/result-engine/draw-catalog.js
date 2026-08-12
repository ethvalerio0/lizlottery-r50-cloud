'use strict';

const DRAW_CATALOG = Object.freeze({
  real: Object.freeze({
    id: 'real',
    label: 'Real',
    aliases: Object.freeze(['Real', 'Quiniela Real', 'Lotería Real'])
  }),
  leidsa: Object.freeze({
    id: 'leidsa',
    label: 'Leidsa',
    aliases: Object.freeze(['Leidsa', 'Quiniela Leidsa'])
  }),
  loteka: Object.freeze({
    id: 'loteka',
    label: 'Loteka',
    aliases: Object.freeze(['Loteka', 'Quiniela Loteka'])
  }),
  megalotto: Object.freeze({
    id: 'megalotto',
    label: 'MegaLotto',
    aliases: Object.freeze(['MegaLotto', 'Mega Lotto'])
  }),
  'florida-tarde': Object.freeze({
    id: 'florida-tarde',
    label: 'Florida Tarde',
    aliases: Object.freeze(['Florida Day', 'Florida Día', 'Florida Tarde'])
  }),
  'florida-noche': Object.freeze({
    id: 'florida-noche',
    label: 'Florida Noche',
    aliases: Object.freeze(['Florida Night', 'Florida Noche'])
  }),
  'new-york-tarde': Object.freeze({
    id: 'new-york-tarde',
    label: 'New York Tarde',
    aliases: Object.freeze(['New York Day', 'New York Día', 'New York Tarde'])
  }),
  'new-york-noche': Object.freeze({
    id: 'new-york-noche',
    label: 'New York Noche',
    aliases: Object.freeze(['New York Night', 'New York Noche'])
  }),
  'super-pale': Object.freeze({
    id: 'super-pale',
    label: 'Súper Palé',
    aliases: Object.freeze(['Super Pale', 'Súper Palé', 'Super Palé', 'Súper Pale'])
  })
});

function getCatalogEntries() {
  return Object.values(DRAW_CATALOG).map(entry => ({
    id: entry.id,
    label: entry.label,
    aliases: [...entry.aliases]
  }));
}

function getCatalogEntry(canonicalDraw) {
  const key = String(canonicalDraw || '').trim();
  const entry = DRAW_CATALOG[key];
  return entry
    ? { id: entry.id, label: entry.label, aliases: [...entry.aliases] }
    : null;
}

module.exports = {
  DRAW_CATALOG,
  getCatalogEntries,
  getCatalogEntry
};
