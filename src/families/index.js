// Familias masivas de páginas. Cada archivo recibe la misma API que usa scripts/build.js
// y emite páginas con emit(ruta, fn, opciones). Para añadir una familia nueva:
//   1. crea src/families/<nombre>.js con module.exports = (api) => { … api.emit(…) … }
//   2. añádela a la lista de abajo y su patrón de ruta en src/lib/factory.js → famOf()
//   3. node scripts/build.js con CATALOG=1 para ver cuántas páginas aporta.
const FAMILIES = ['fechas', 'luna', 'hora'];

module.exports = (api) => {
  // Utilidades comunes para todas las familias.
  const { D } = api;
  api.monthSlug = (m) => D.monthName(m).normalize('NFD').replace(/[̀-ͯ]/g, '');
  api.liveLinks = (ctx, list) => list.filter(([, href]) => ctx.live(href));
  api.offOn = (cc, date) => api.H.getHolidays(cc, D.year(date)).filter((h) => h.date === date && h.type !== 'observancia');
  // Días hábiles (lunes a viernes sin feriados nacionales) entre dos fechas, sin incluir la primera.
  api.workdaysBetween = (cc, from, to) => {
    if (to <= from) return 0;
    const off = new Set();
    for (let y = D.year(from); y <= D.year(to); y++) for (const h of api.H.getHolidays(cc, y)) if (api.H.OFF_TYPES.has(h.type)) off.add(h.date);
    let n = 0;
    for (let d = D.addDays(from, 1); d <= to; d = D.addDays(d, 1)) { const w = D.weekday(d); if (w !== 0 && w !== 6 && !off.has(d)) n++; }
    return n;
  };
  for (const f of FAMILIES) require('./' + f)(api);
};
