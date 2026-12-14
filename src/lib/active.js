// Países activos: primero los de site.config.js (en ese orden) y después cualquier país
// nuevo que la fábrica haya añadido en src/data/countries/. Para ocultar uno: site.config.js → hiddenCountries.
const CFG = require('../../site.config');
const C = require('../data/countries');
const hidden = new Set(CFG.hiddenCountries || []);
const order = [...(CFG.countries || []), ...Object.keys(C).sort((a, b) => C[a].name.localeCompare(C[b].name, 'es'))];
module.exports = [...new Set(order)].filter((k) => C[k] && !hidden.has(k));
