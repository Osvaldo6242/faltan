// Ayudantes para escribir reglas de feriados. Cada país está en su propio archivo (mx.js, co.js…)
// para que la fábrica pueda añadir países nuevos sin tocar los demás.
const D = require('../../lib/dates');
const { iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile } = D;
const fixed = (m, d) => (y) => iso(y, m, d);
const fromEaster = (n) => (y) => addDays(easter(y), n);
const emiliani = (m, d) => (y) => toNextMonday(iso(y, m, d));
const emilianiEaster = (n) => (y) => toNextMonday(addDays(easter(y), n));
module.exports = { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster };
