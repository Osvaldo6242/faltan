// ═══════════════════════════════════════════════════════════════════════════
//  CÓMO APRENDE LA FÁBRICA
//  Con los datos de Search Console y Analytics decide qué construir primero:
//   1. Familias y países: cuánto rinde cada página publicada (clics, impresiones y visitas
//      que no son directas), comparado con la media del sitio. Con pocos datos casi no cambia
//      nada (confianza baja); con más datos pesa más. Las páginas con 7 días o más sin
//      resultados cuentan en contra de su familia.
//   2. Vecinas: si /diferencia-horaria/espana-y-alemania/ funciona, suben las demás de "España"
//      en esa familia; si el 16 de diciembre funciona, suben los días cercanos.
//   3. Público: de qué países e idiomas llegan las visitas. Si EE. UU. pesa lo suficiente se
//      activa la sección en inglés; si llega gente de un país que el sitio no tiene, se avisa.
//   4. Experimentos: cada título que Claude reescribe se compara 14 días antes y 14 después;
//      si empeoró, la fábrica vuelve al título anterior.
// Nada de esto inventa fechas ni textos: sólo reordena la cola y deja tareas para Claude.
// ═══════════════════════════════════════════════════════════════════════════

// Países: Search Console usa ISO 3166 alfa-3 y Analytics alfa-2.
const A3 = { mex: 'mx', col: 'co', arg: 'ar', esp: 'es', chl: 'cl', per: 'pe', usa: 'us', ven: 've', bol: 'bo', ecu: 'ec', gtm: 'gt', hnd: 'hn', dom: 'do', ury: 'uy', pry: 'py', cri: 'cr', pan: 'pa', slv: 'sv', nic: 'ni', cub: 'cu', pri: 'pr', gnq: 'gq', can: 'ca', bra: 'br', gbr: 'gb', deu: 'de', fra: 'fr', ita: 'it', prt: 'pt', nld: 'nl', che: 'ch', bel: 'be', aut: 'at', irl: 'ie', aus: 'au', jpn: 'jp', ind: 'in', phl: 'ph', chn: 'cn', kor: 'kr', rus: 'ru', tur: 'tr', mar: 'ma', and: 'ad', swe: 'se', nor: 'no', dnk: 'dk', pol: 'pl', isr: 'il', are: 'ae', zaf: 'za', nzl: 'nz' };
const NAME = (() => { try { const dn = new Intl.DisplayNames(['es'], { type: 'region' }); return (cc) => { try { return dn.of(cc.toUpperCase()) || cc.toUpperCase(); } catch (e) { return cc.toUpperCase(); } }; } catch (e) { return (cc) => cc.toUpperCase(); } })();
const to2 = (c) => { const k = String(c || '').toLowerCase(); return k.length === 2 ? k : A3[k] || k; };

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const DAY = 864e5;

// Confianza en los datos (0 a 1) según cuántas impresiones hay: 100 → 0.06 · 1.500 → 0.5 · 10.000 → 0.87.
const confidence = (impressions) => impressions / (impressions + 1500);

// Factor de una familia o un país: valor por página comparado con la media, suavizado.
// α páginas "promedio" imaginarias evitan que una sola página con suerte dispare el factor.
function factors(groups, siteRate, w, alpha = 30, lo = 0.5, hi = 3) {
  const out = {};
  for (const [k, g] of Object.entries(groups)) {
    if (!g.n) continue;
    const rate = (g.v + alpha * siteRate) / (g.n + alpha);
    const raw = siteRate > 0 ? rate / siteRate : 1;
    out[k] = +clamp(Math.pow(raw, w), lo, hi).toFixed(3);
  }
  return out;
}

const STOP = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y', 'para', 'en', 'a', 'cuantos', 'cuanto', 'cuantas', 'dias', 'faltan', 'falta', 'que', 'es', 'hora', 'diferencia', 'horaria', 'calendario', 'feriados', 'festivos', 'dias-feriados', 'si', 'naci', 'anos', 'tengo', 'semana', 'fases', 'luna', 'how', 'many', 'days', 'until', 'the', 'of', 'en', 'us', 'federal', 'holidays']);
const tokens = (p) => p.split(/[/-]/).filter((t) => t && !STOP.has(t) && !/^\d+$/.test(t) && !/^[a-z]{2}$/.test(t));

// Vecinas: peso de cada palabra de la ruta dentro de su familia, según las páginas que mejor funcionan.
function neighbours(rows, famOf) {
  const best = rows.filter((r) => r.v > 0).sort((a, b) => b.v - a.v).slice(0, 40);
  if (!best.length) return {};
  const max = best[0].v;
  const W = {};
  for (const r of best) {
    const f = famOf(r.page);
    for (const t of tokens(r.page)) { const k = `${f}|${t}`; W[k] = Math.max(W[k] || 0, r.v / max); }
  }
  return W;
}
const neighbourBoost = (W, fam, p) => tokens(p).reduce((m, t) => Math.max(m, W[`${fam}|${t}`] || 0), 0);

// Días cercanos: si "faltan para el 16 de diciembre" funciona, suben las fechas de alrededor.
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MONTHS_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function dayOfYear(p) {
  let m = p.match(/^\/cuantos-dias-faltan-para-el-(\d+)-de-([a-z]+)\/$/);
  if (m && MONTHS.includes(m[2])) return Date.UTC(2024, MONTHS.indexOf(m[2]), +m[1]);
  m = p.match(/^\/en\/how-many-days-until-([a-z]+)-(\d+)\/$/);
  if (m && MONTHS_EN.includes(m[1])) return Date.UTC(2024, MONTHS_EN.indexOf(m[1]), +m[2]);
  return null;
}
function dateBoost(hot, p) {
  const t = dayOfYear(p);
  if (t == null || !hot.length) return 0;
  let best = 0;
  for (const [h, w] of hot) { let d = Math.abs(t - h) / DAY; d = Math.min(d, 366 - d); if (d <= 10) best = Math.max(best, w * (1 - d / 11)); }
  return best;
}

// Público por país e idioma (sin las visitas directas: ahí están las del propio dueño).
function audience({ gscCountries, ga4Countries, ga4Langs, queries }) {
  const g = {}, a = {};
  for (const r of gscCountries) { const c = to2(r.country); g[c] = (g[c] || 0) + (r.impressions || 0) + 10 * (r.clicks || 0); }
  for (const r of ga4Countries) { if (/direct|unassigned/i.test(r.channel || '')) continue; const c = to2(r.country); if (!c || c === '(not set)') continue; a[c] = (a[c] || 0) + (r.sessions || 0); }
  const gT = Object.values(g).reduce((x, y) => x + y, 0), aT = Object.values(a).reduce((x, y) => x + y, 0);
  const all = new Set([...Object.keys(g), ...Object.keys(a)]);
  const rows = [...all].map((c) => {
    const sg = gT ? (g[c] || 0) / gT : null, sa = aT ? (a[c] || 0) / aT : null;
    const share = sg != null && sa != null ? (sg + sa) / 2 : sg != null ? sg : sa || 0;
    return { cc: c, name: NAME(c), share: +share.toFixed(4), gsc: g[c] || 0, ga4: a[c] || 0 };
  }).sort((x, y) => y.share - x.share);
  const langs = {};
  for (const r of ga4Langs) { if (/direct|unassigned/i.test(r.channel || '')) continue; const l = String(r.lang || '').slice(0, 2).toLowerCase(); if (l) langs[l] = (langs[l] || 0) + (r.sessions || 0); }
  const lT = Object.values(langs).reduce((x, y) => x + y, 0);
  const langRows = Object.entries(langs).map(([l, n]) => ({ lang: l, sessions: n, share: lT ? +(n / lT).toFixed(4) : 0 })).sort((x, y) => y.sessions - x.sessions);
  // Búsquedas en inglés con las que Google ya muestra el sitio.
  const EN_Q = /\b(how (many|long)|days? (until|till|left)|countdown|what (day|time)|when is|federal holidays?|holidays? \d{4}|is .* a (federal|bank) holiday)\b/;
  const enQ = queries.filter((r) => EN_Q.test(String(r.query).toLowerCase()));
  const enImpr = enQ.reduce((x, r) => x + (r.impressions || 0), 0);
  const us = rows.find((r) => r.cc === 'us') || { share: 0, gsc: 0, ga4: 0 };
  const en = langRows.find((r) => r.lang === 'en') || { share: 0, sessions: 0 };
  // Regla para activar el inglés (cualquiera de las tres):
  const why = [];
  if (us.share >= 0.08 && (us.gsc >= 30 || us.ga4 >= 15)) why.push(`el ${(us.share * 100).toFixed(0)}% del público llega desde Estados Unidos`);
  if (en.share >= 0.1 && en.sessions >= 15) why.push(`el ${(en.share * 100).toFixed(0)}% de las visitas tiene el navegador en inglés`);
  if (enImpr >= 30) why.push(`Google ya muestra el sitio en ${enImpr} búsquedas en inglés`);
  return { countries: rows.slice(0, 25), langs: langRows.slice(0, 10), enQueries: enQ.sort((x, y) => y.impressions - x.impressions).slice(0, 15), english: { trigger: why.length > 0, why, usShare: us.share, enShare: en.share, enImpr } };
}

// Experimentos de títulos: compara el CTR relativo a la posición (14 días antes y después del cambio).
function verdict(before, after, expCtr) {
  if (!before || !after || before.impressions < 50 || after.impressions < 50) return { v: 'sin datos' };
  const rel = (x) => (x.clicks / x.impressions) / Math.max(0.002, expCtr(x.position));
  const k = rel(after) / Math.max(1e-6, rel(before));
  return { v: k >= 1.15 ? 'mejoró' : k <= 0.85 ? 'empeoró' : 'igual', k: +k.toFixed(2) };
}

module.exports = { to2, NAME, confidence, factors, neighbours, neighbourBoost, dayOfYear, dateBoost, audience, verdict, tokens };
