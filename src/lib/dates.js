// Utilidades de fechas sin dependencias. Todas las fechas son cadenas ISO 'YYYY-MM-DD'
// y se manejan en UTC para que la zona horaria del servidor nunca mueva un día.

const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const fromDate = (dt) => iso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
const addDays = (s, n) => { const dt = toDate(s); dt.setUTCDate(dt.getUTCDate() + n); return fromDate(dt); };
const weekday = (s) => toDate(s).getUTCDay(); // 0 = domingo
const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const year = (s) => +s.slice(0, 4);
const month = (s) => +s.slice(5, 7);
const day = (s) => +s.slice(8, 10);
const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

// Domingo de Pascua (algoritmo gregoriano anónimo / Meeus).
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(y, mo, da);
}

// n-ésimo día de la semana del mes (n = -1 → último). wd: 0 domingo … 6 sábado.
function nthWeekday(y, m, wd, n) {
  if (n > 0) {
    const first = iso(y, m, 1);
    const off = (wd - weekday(first) + 7) % 7;
    return addDays(first, off + (n - 1) * 7);
  }
  const last = iso(y, m, daysInMonth(y, m));
  const off = (weekday(last) - wd + 7) % 7;
  return addDays(last, -off);
}

// Siguiente lunes (o el mismo día si ya es lunes): Ley Emiliani (Colombia).
const toNextMonday = (s) => addDays(s, (8 - weekday(s)) % 7);

// Argentina, Ley 27.399 art. 6: martes y miércoles → lunes anterior; jueves y viernes → lunes siguiente.
function arMove(s) {
  const w = weekday(s);
  if (w === 2 || w === 3) return addDays(s, 1 - w);
  if (w === 4 || w === 5) return addDays(s, 8 - w);
  return s;
}

// Chile, Ley 19.668: martes, miércoles o jueves → lunes de esa semana; viernes → lunes siguiente.
function clMove(s) {
  const w = weekday(s);
  if (w >= 2 && w <= 4) return addDays(s, 1 - w);
  if (w === 5) return addDays(s, 3);
  return s;
}

// Chile, Ley 20.299 (Iglesias Evangélicas): martes → viernes anterior; miércoles → viernes siguiente.
function clEvangelical(s) {
  const w = weekday(s);
  if (w === 2) return addDays(s, -4);
  if (w === 3) return addDays(s, 2);
  return s;
}

// EE. UU. (OPM): sábado → se observa el viernes anterior; domingo → el lunes siguiente.
function usObserved(s) {
  const w = weekday(s);
  if (w === 6) return addDays(s, -1);
  if (w === 0) return addDays(s, 1);
  return s;
}

// Solsticio de invierno austral (Chile, Día de los Pueblos Indígenas): 20 o 21 de junio.
// Aproximación astronómica suficiente para 2000-2100 (error < 15 min) con ajuste UTC-4.
function juneSolsticeChile(y) {
  // Meeus, tabla 27.C (años 2000-3000), JDE del solsticio de junio.
  const Y = (y - 2000) / 1000;
  const jde = 2451716.56767 + 365241.62603 * Y + 0.00325 * Y ** 2 + 0.00888 * Y ** 3 - 0.0003 * Y ** 4;
  const ms = (jde - 2440587.5) * 864e5 - 4 * 36e5; // hora de Chile continental (UTC-4 en junio)
  return fromDate(new Date(ms));
}

// Equinoccios y solsticios (Meeus, cap. 27, con términos periódicos; error < 1 minuto).
// k: 0 = marzo, 1 = junio, 2 = septiembre, 3 = diciembre. Devuelve milisegundos UTC.
const SEASON_BASE = [
  [2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057],
  [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.0003],
  [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078],
  [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032],
];
const SEASON_TERMS = [[485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443], [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226], [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417], [18, 155.12, 67555.328], [17, 288.79, 4562.452], [16, 198.04, 62894.029], [14, 199.76, 31436.921], [12, 95.39, 14577.848], [12, 287.11, 31931.756], [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074]];
function seasonInstant(y, k) {
  const c = SEASON_BASE[k], Y = (y - 2000) / 1000;
  const jde0 = c[0] + c[1] * Y + c[2] * Y ** 2 + c[3] * Y ** 3 + c[4] * Y ** 4;
  const T = (jde0 - 2451545) / 36525, rad = Math.PI / 180;
  const W = (35999.373 * T - 2.47) * rad;
  const dl = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W);
  const S = SEASON_TERMS.reduce((s, [A, B, C]) => s + A * Math.cos((B + C * T) * rad), 0);
  const jde = jde0 + (0.00001 * S) / dl;
  return Math.round((jde - 2440587.5) * 864e5 - 69e3); // TT → UTC (ΔT ≈ 69 s)
}
// Fecha local (ISO) de un instante UTC en un desfase fijo de horas.
const isoAtOffset = (ms, hours) => fromDate(new Date(ms + hours * 36e5));

// Nombres en español
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DAYS_SHORT = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const longDate = (s, withYear = true) => `${DAYS[weekday(s)]} ${day(s)} de ${MONTHS[month(s) - 1]}${withYear ? ` de ${year(s)}` : ''}`;
const shortDate = (s) => `${day(s)} de ${MONTHS[month(s) - 1]}`;
const monthName = (m) => MONTHS[m - 1];

module.exports = {
  pad, iso, toDate, fromDate, addDays, weekday, diffDays, year, month, day, daysInMonth,
  easter, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile,
  seasonInstant, isoAtOffset,
  MONTHS, DAYS, DAYS_SHORT, cap, longDate, shortDate, monthName,
};
