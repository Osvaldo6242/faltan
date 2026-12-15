#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════════════
//  LA FÁBRICA DE PÁGINAS
//  1. Mira qué páginas traen visitas de Google (Search Console).
//  2. Busca páginas parecidas: la misma para cada país, más del mismo tipo y lo que Google ya busca.
//  3. Las crea y las revisa (build + control de calidad + revisión de Claude cuando hace falta).
//  4. Las publica y avisa a los buscadores. Si la cola baja, amplía las familias que mejor funcionan.
//  5. Aprende (scripts/lib/aprender.js): familias, países y vecinas que funcionan, público por país e
//     idioma (activa el inglés si llega público de EE. UU.) y experimentos de títulos (revierte los malos).
//
//  node scripts/fabrica.js iniciar             crea el estado (día 0: lo que ya está publicado)
//  node scripts/fabrica.js ciclo [--max N]      un ciclo completo (el workflow lo corre cada hora)
//  node scripts/fabrica.js datos                descarga Search Console y Analytics
//  node scripts/fabrica.js analizar             sólo análisis e informe (factory/informe.md)
//  node scripts/fabrica.js estado               resumen
//  node scripts/fabrica.js revisar              páginas que esperan revisión, con extracto
//  node scripts/fabrica.js aprobar <ruta|familia:x|pais:xx>
//  node scripts/fabrica.js rechazar <ruta> "motivo"
//  node scripts/fabrica.js idioma en [activar|desactivar]   sección en inglés (normalmente la activan los datos)
//  Opciones: --demo (datos simulados en factory/demo, nunca se mezclan con los reales)
// ═══════════════════════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const CFG = require('../site.config');
const FAB = require('../src/lib/factory');
const G = require('./lib/google');
const AP = require('./lib/aprender');

const ROOT = FAB.ROOT;
const argv = process.argv.slice(2);
const cmd = argv[0] || 'estado';
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true; };
const DEMO = !!opt('demo', false);
const FC = Object.assign({ perDay: 800, perRun: 120, lowQueue: 300, review: { newCountry: true, newFamilySample: 3 } }, CFG.factory || {});
const nowIso = () => new Date().toISOString();
const today = () => process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const DATA_DIR = DEMO ? 'demo' : 'data';
const dataF = (n) => path.join(FAB.DIR, DATA_DIR, n);
const readData = (n, d) => { try { return JSON.parse(fs.readFileSync(dataF(n), 'utf8')); } catch (e) { return d; } };
const writeData = (n, o) => { fs.mkdirSync(path.dirname(dataF(n)), { recursive: true }); fs.writeFileSync(dataF(n), JSON.stringify(o, null, 1) + '\n'); };
const node = (script, env = {}) => execFileSync(process.execPath, [path.join(ROOT, 'scripts', script)], { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const say = (...a) => console.log(...a);

// Familias que pueden crecer por niveles cuando la cola se vacía (ver src/families).
const LEVELABLE = { hora: 2, edad: 2 };
// Demanda base estimada de cada familia (0-1). Los datos reales la corrigen.
const PRIOR = { 'en-inicio': 1, 'en-us': 0.95, 'en-us-anio': 0.9, 'en-evento': 0.85, 'en-dias-hasta': 0.55, pais: 1, proximo: 0.95, 'feriados-anio': 0.95, evento: 0.9, puentes: 0.85, 'evento-pais': 0.8, escolar: 0.7, 'calendario-anio': 0.7, 'diferencia-horaria': 0.55, hora: 0.65, luna: 0.7, 'luna-mes': 0.5, 'luna-pais': 0.5, 'feriado-detalle': 0.6, 'feriados-region': 0.6, 'dias-hasta': 0.55, edad: 0.5, 'calendario-mes': 0.45, semana: 0.4 };
const HUB = { 'dias-hasta': () => '/cuantos-dias-faltan-para/', edad: () => '/cuantos-anos-tengo/', semana: (p) => `/numero-de-semana-${FAB.yearOf(p)}/`, 'luna-mes': () => '/fases-de-la-luna/', 'luna-pais': () => '/fases-de-la-luna/', luna: () => '/fases-de-la-luna/', hora: () => '/hora/', 'diferencia-horaria': () => '/diferencia-horaria/', 'en-dias-hasta': () => '/en/how-many-days-until/' };
// Familia en español de la que cada familia en inglés hereda lo aprendido mientras no tenga datos propios.
const EN_FROM = { 'en-dias-hasta': 'dias-hasta', 'en-evento': 'evento', 'en-us-anio': 'feriados-anio', 'en-us': 'pais', 'en-inicio': 'portada' };
const enOn = (st) => !!(st.idiomas && st.idiomas.en && st.idiomas.en.activo);

// ── Estado ─────────────────────────────────────────────────────────────────
function catalog() {
  node('build.js', { CATALOG: '1' });
  return FAB.readJson('catalog.json', null);
}
function emptyState() { return { version: 1, created: nowIso(), pages: {}, levels: {}, approved: { countries: [], families: [] }, runs: [] }; }
const ORIGINAL = new Set(['pais', 'proximo', 'feriados-anio', 'feriados-region', 'puentes', 'calendario-anio', 'calendario-mes', 'feriado-detalle', 'evento', 'evento-pais', 'escolar']);
const ORIGINAL_CC = ['mx', 'co', 'ar', 'es', 'cl', 'pe', 'us'];

function iniciar() {
  if (FAB.loadState() && !opt('forzar', false)) { say('Ya existe factory/state.json (usa --forzar para empezar de cero).'); return; }
  const st = emptyState();
  const cat = catalog();
  const t = nowIso();
  const ev = [];
  for (const x of cat.pages) {
    if (FAB.CORE.has(x.fam)) continue;
    const day0 = ORIGINAL.has(x.fam) && (!x.cc || ORIGINAL_CC.includes(x.cc));
    st.pages[x.p] = { st: day0 ? 'publicada' : 'cola', fam: x.fam, cc: x.cc || null, t: day0 ? { publicada: t } : { cola: t } };
    ev.push({ t, p: x.p, cc: x.cc || null, fam: x.fam, st: day0 ? 'publicada' : 'cola', msg: day0 ? 'día 0' : 'catálogo' });
  }
  st.approved.countries = [...ORIGINAL_CC];
  st.approved.families = [...ORIGINAL];
  FAB.saveState(st);
  FAB.log(ev);
  const n = Object.values(st.pages).filter((x) => x.st === 'publicada').length;
  say(`✓ Fábrica iniciada: ${n} páginas publicadas (día 0) y ${Object.keys(st.pages).length - n} en cola.`);
}

// Sincroniza el estado con el catálogo actual: páginas nuevas a la cola, desaparecidas a "retirada".
function sync(st, cat) {
  const t = nowIso();
  const ev = [];
  const inCat = new Set(cat.pages.map((x) => x.p));
  for (const x of cat.pages) {
    if (FAB.CORE.has(x.fam) || st.pages[x.p]) continue;
    st.pages[x.p] = { st: 'cola', fam: x.fam, cc: x.cc || null, t: { cola: t } };
    ev.push({ t, p: x.p, cc: x.cc || null, fam: x.fam, st: 'cola', msg: 'nueva en el catálogo' });
  }
  for (const [p, s] of Object.entries(st.pages)) {
    if (!inCat.has(p) && s.st !== 'retirada') {
      ev.push({ t, p, cc: s.cc, fam: s.fam, st: 'retirada', msg: s.st === 'publicada' ? 'ya no existe: redirige a la versión actual' : 'salió del catálogo' });
      if (s.st === 'publicada') { s.st = 'retirada'; s.t.retirada = t; } else delete st.pages[p];
    }
  }
  FAB.log(ev);
  return ev.length;
}

// ── Datos de Google ────────────────────────────────────────────────────────
const toPath = (u) => { try { const x = new URL(u); return x.pathname; } catch (e) { return u; } };
const isoDaysAgo = (n) => { const d = new Date(Date.now() - n * 864e5); return d.toISOString().slice(0, 10); };

async function datos() {
  if (DEMO) return demoData();
  const sa = G.credentials();
  const prop = CFG.searchConsole && CFG.searchConsole.property;
  if (!sa || !prop) { say('· Sin Search Console conectado (falta el permiso de Google —node scripts/google-permiso.js— o searchConsole.property en site.config.js). La fábrica sigue con prioridades base.'); return false; }
  const end = isoDaysAgo(2), start = isoDaysAgo(29);
  say(`· Search Console ${prop}: ${start} → ${end}`);
  const pagesRows = await G.gsc(sa, prop, { start, end, dimensions: ['page'] });
  writeData('gsc-paginas.json', { start, end, rows: pagesRows.map((r) => ({ page: toPath(r.keys[0]), clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })) });
  const q = await G.gsc(sa, prop, { start, end, dimensions: ['query', 'page'] });
  writeData('gsc-consultas.json', { start, end, rows: q.map((r) => ({ query: r.keys[0], page: toPath(r.keys[1]), clicks: r.clicks, impressions: r.impressions, position: r.position })) });
  const days = await G.gsc(sa, prop, { start: isoDaysAgo(92), end, dimensions: ['date'] });
  writeData('gsc-dias.json', { rows: days.map((r) => ({ date: r.keys[0], clicks: r.clicks, impressions: r.impressions })) });
  const co = await G.gsc(sa, prop, { start, end, dimensions: ['country'] });
  writeData('gsc-paises.json', { rows: co.map((r) => ({ country: r.keys[0], clicks: r.clicks, impressions: r.impressions })) });
  say(`  ${pagesRows.length} páginas, ${q.length} búsquedas, ${days.length} días, ${co.length} países.`);
  // Experimentos: cada título reescrito se mide 14 días antes y 14 días después del cambio.
  const ov = FAB.readJson('overrides.json', {});
  const exps = {};
  const add = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
  for (const [p, o] of Object.entries(ov).filter(([, o]) => o.title && o.fecha && !(o.exp && o.exp.v && o.exp.v !== 'sin datos')).slice(0, 15)) {
    if (add(o.fecha, 13) > end) continue; // todavía no hay 14 días de datos después del cambio
    const tot = async (a, b) => { const r = (await G.gsc(sa, prop, { start: a, end: b, page: CFG.domain + p }))[0]; return r ? { clicks: r.clicks, impressions: r.impressions, position: r.position } : { clicks: 0, impressions: 0, position: 0 }; };
    try { exps[p] = { fecha: o.fecha, title: o.title, before: await tot(add(o.fecha, -14), add(o.fecha, -1)), after: await tot(o.fecha, add(o.fecha, 13)) }; } catch (e) { say('  Experimento ' + p + ': ' + e.message.split('\n')[0]); }
  }
  writeData('experimentos.json', { end, rows: exps });
  if (Object.keys(exps).length) say(`  ${Object.keys(exps).length} títulos medidos (antes y después del cambio).`);
  if (CFG.ga4Property) {
    try {
      const src = await G.ga4(sa, CFG.ga4Property, { dateRanges: [{ startDate: '28daysAgo', endDate: 'yesterday' }], dimensions: [{ name: 'sessionSource' }, { name: 'sessionMedium' }], metrics: [{ name: 'sessions' }], limit: 500 });
      writeData('ga4-fuentes.json', { rows: (src.rows || []).map((r) => ({ source: r.dimensionValues[0].value, medium: r.dimensionValues[1].value, sessions: +r.metricValues[0].value })) });
      const daily = await G.ga4(sa, CFG.ga4Property, { dateRanges: [{ startDate: '90daysAgo', endDate: 'yesterday' }], dimensions: [{ name: 'date' }], metrics: [{ name: 'sessions' }], limit: 200 });
      writeData('ga4-dias.json', { rows: (daily.rows || []).map((r) => ({ date: r.dimensionValues[0].value.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3'), sessions: +r.metricValues[0].value })) });
      const aff = await G.ga4(sa, CFG.ga4Property, { dateRanges: [{ startDate: '28daysAgo', endDate: 'yesterday' }], dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }], dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: 'afiliado' } } } });
      writeData('ga4-afiliados.json', { clicks: aff.rows && aff.rows[0] ? +aff.rows[0].metricValues[0].value : 0 });
      // Por país, idioma y página (con el canal, para descontar las visitas directas: ahí están las del dueño).
      const r28 = { startDate: '28daysAgo', endDate: 'yesterday' };
      const dim = (a, b) => [{ name: a }, { name: b }];
      const val = (r, i) => r.dimensionValues[i].value;
      const gc = await G.ga4(sa, CFG.ga4Property, { dateRanges: [r28], dimensions: dim('countryId', 'sessionDefaultChannelGroup'), metrics: [{ name: 'sessions' }], limit: 2000 });
      writeData('ga4-paises.json', { rows: (gc.rows || []).map((r) => ({ country: val(r, 0), channel: val(r, 1), sessions: +r.metricValues[0].value })) });
      const gl = await G.ga4(sa, CFG.ga4Property, { dateRanges: [r28], dimensions: dim('languageCode', 'sessionDefaultChannelGroup'), metrics: [{ name: 'sessions' }], limit: 2000 });
      writeData('ga4-idiomas.json', { rows: (gl.rows || []).map((r) => ({ lang: val(r, 0), channel: val(r, 1), sessions: +r.metricValues[0].value })) });
      const gp = await G.ga4(sa, CFG.ga4Property, { dateRanges: [r28], dimensions: dim('landingPage', 'sessionDefaultChannelGroup'), metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }], limit: 10000 });
      writeData('ga4-paginas.json', { rows: (gp.rows || []).map((r) => ({ page: val(r, 0).split('?')[0], channel: val(r, 1), sessions: +r.metricValues[0].value, engaged: +r.metricValues[1].value })) });
      say('  Analytics 4: fuentes, países, idiomas, páginas de entrada y clics de afiliados.');
    } catch (e) { say('  Analytics 4 no respondió: ' + e.message); }
  }
  return true;
}

// Datos simulados para probar la fábrica y el panel sin tráfico real (se marcan como DEMO).
function demoData() {
  const st = FAB.loadState();
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pub = Object.entries(st.pages).filter(([, s]) => s.st === 'publicada');
  const rows = [];
  const qrows = [];
  for (const [p, s] of pub) {
    const base = (PRIOR[s.fam] || 0.4) * (s.cc === 'mx' ? 1.6 : s.cc === 'es' ? 1.3 : s.cc === 'co' || s.cc === 'ar' ? 1.1 : 0.8);
    const impressions = Math.round(base * 220 * rnd() ** 1.6);
    const position = 4 + rnd() * 30;
    const ctr = Math.max(0.002, 0.3 / position ** 1.1);
    rows.push({ page: p, clicks: Math.round(impressions * ctr), impressions, ctr, position });
  }
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  for (let i = 0; i < 40; i++) { const m = 1 + Math.floor(rnd() * 12), d = 1 + Math.floor(rnd() * 28); qrows.push({ query: `cuantos dias faltan para el ${d} de ${months[m - 1]}`, page: '/', clicks: 0, impressions: Math.round(20 + rnd() * 200), position: 40 + rnd() * 30 }); }
  for (const q of ['diferencia horaria entre mexico y espana', 'que hora es en colombia', 'si naci en 1990 cuantos anos tengo', 'fases de la luna enero 2027', 'hora en valencia venezuela', 'feriados 2027 uruguay', 'calendario lunar 2027 chile']) qrows.push({ query: q, page: '/', clicks: 0, impressions: Math.round(50 + rnd() * 400), position: 30 + rnd() * 20 });
  const dd = [];
  for (let i = 60; i >= 2; i--) { const k = 60 - i; dd.push({ date: isoDaysAgo(i), clicks: Math.round(8 + k * k * 0.75 + rnd() * 25), impressions: Math.round(300 + k * k * 22 + rnd() * 400) }); }
  // Todo cuadra con el total de 28 días: páginas, países y fuentes suman lo mismo.
  const t28 = dd.slice(-28).reduce((a, r) => a + r.clicks, 0);
  const sumC = rows.reduce((a, r) => a + r.clicks, 0) || 1;
  for (const r of rows) { const k = t28 / sumC; r.clicks = Math.round(r.clicks * k); r.impressions = Math.round(r.impressions * k); }
  writeData('gsc-paginas.json', { demo: true, rows });
  writeData('gsc-consultas.json', { demo: true, rows: qrows });
  writeData('gsc-dias.json', { demo: true, rows: dd });
  writeData('gsc-paises.json', { demo: true, rows: [['MEX', 0.34], ['ESP', 0.21], ['COL', 0.12], ['ARG', 0.09], ['USA', 0.07], ['PER', 0.06], ['CHL', 0.05], ['ECU', 0.03], ['GTM', 0.02], ['VEN', 0.01]].map(([c, f]) => ({ country: c, clicks: Math.round(f * t28) })) });
  const s7 = dd.slice(-7).reduce((a, r) => a + r.clicks, 0) * 4 / 0.87;
  writeData('ga4-fuentes.json', { demo: true, rows: [['google', 'organic', 0.87], ['(direct)', '(none)', 0.073], ['bing', 'organic', 0.033], ['chatgpt.com', 'referral', 0.014], ['youtube.com', 'referral', 0.006], ['duckduckgo', 'organic', 0.004]].map(([source, medium, f]) => ({ source, medium, sessions: Math.round(f * s7) })) });
  writeData('ga4-dias.json', { demo: true, rows: dd.map((r) => ({ date: r.date, sessions: Math.round(r.clicks / 0.87) })) });
  writeData('ga4-afiliados.json', { demo: true, clicks: Math.round(t28 * 0.009) });
  say('· Datos DEMO generados en factory/demo/ (no son reales).');
  return true;
}

// ── Análisis: lo que hace "Claude analiza los datos" en código, con un informe para Claude ──
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,]/g, ' ').replace(/\s+/g, ' ').trim();
function matchQuery(q) {
  const s = norm(q);
  let m;
  if ((m = s.match(/(?:cuantos|cuanto|cuantas) (?:dias )?(?:faltan|falta|quedan) (?:para )?(?:el )?(\d{1,2}) de ([a-z]+)/)) && MONTHS.includes(m[2])) return `/cuantos-dias-faltan-para-el-${+m[1]}-de-${m[2]}/`;
  if ((m = s.match(/naci(?:do|da)? en (?:el )?(19\d\d|20\d\d)/))) return `/si-naci-en-${m[1]}-cuantos-anos-tengo/`;
  if ((m = s.match(/semana (\d{1,2}) (?:de |del )?(?:ano )?(20\d\d)/))) return `/semana-${+m[1]}-de-${m[2]}/`;
  if ((m = s.match(/fases? de la luna (?:de |en )?([a-z]+) (?:de )?(20\d\d)/)) && MONTHS.includes(m[1])) return `/fases-de-la-luna/${m[1]}-${m[2]}/`;
  if (/proxima luna llena|cuando (?:es|hay) luna llena/.test(s)) return '/cuando-es-la-proxima-luna-llena/';
  const Z = require('../src/data/zonas');
  const ent = (txt) => { const t = norm(txt).replace(/^(el|la|los|las) /, ''); return Z.find((e) => norm(e.n) === t || e.k.replace(/-/g, ' ') === t); };
  if ((m = s.match(/diferencia (?:de )?horari[ao] (?:entre )?(.+?) y (.+)$/))) { const a = ent(m[1]), b = ent(m[2]); if (a && b) { const [x, y] = Z.indexOf(a) < Z.indexOf(b) ? [a, b] : [b, a]; return `/diferencia-horaria/${x.k}-y-${y.k}/`; } return { idea: `Diferencia horaria "${m[1]}" y "${m[2]}": falta alguno de los dos lugares en src/data/zonas.js` }; }
  if ((m = s.match(/(?:que )?hora (?:es )?(?:en|de) (.+)$/))) { const e = ent(m[1]); if (e) return `/hora/${e.k}/`; return { idea: `"¿Qué hora es en ${m[1]}?": añade ese lugar a src/data/zonas.js (con su zona IANA)` }; }
  if ((m = s.match(/(?:feriados|festivos|dias festivos|asuetos) (?:de |en )?(20\d\d) (?:de |en )?([a-z ]+)$/))) {
    const C = require('../src/data/countries');
    const cc = Object.keys(C).find((k) => norm(C[k].name) === m[2].trim());
    if (cc) return `/${cc}/${C[cc].slug}-${m[1]}/`;
    return { idea: `Feriados ${m[1]} de "${m[2].trim()}": país que todavía no está en el sitio` };
  }
  if ((m = s.match(/calendario lunar (20\d\d) ([a-z ]+)$/))) { const C = require('../src/data/countries'); const cc = Object.keys(C).find((k) => norm(C[k].name) === m[2].trim()); if (cc) return `/${cc}/calendario-lunar-${m[1]}/`; }
  return null;
}
// CTR esperado según la posición media (curva típica de resultados orgánicos).
const expCtr = (pos) => [0.28, 0.16, 0.11, 0.08, 0.06, 0.045, 0.035, 0.028, 0.023, 0.02][Math.min(9, Math.max(0, Math.round(pos) - 1))] * (pos > 10 ? 0.4 : 1);
const pattern = (p) => p.replace(/^\/[a-z]{2}\//, '/{cc}/').replace(/(19|20)\d\d/g, '{y}');

function analizar(st, cat) {
  const pages = readData('gsc-paginas.json', { rows: [] }).rows;
  const queries = readData('gsc-consultas.json', { rows: [] }).rows;
  // Analytics da la página de entrada sin la barra final (/mx/feriados-2027): se normaliza a la ruta del sitio.
  const slash = (x) => (x.endsWith('/') || /\.[a-z0-9]+$/i.test(x) ? x : x + '/');
  const gaPages = readData('ga4-paginas.json', { rows: [] }).rows.filter((r) => r.page && r.page.startsWith('/') && !/direct|unassigned/i.test(r.channel || '')).map((r) => ({ ...r, page: slash(r.page) }));
  const has = pages.length > 0 || gaPages.length > 0;
  const catBy = Object.fromEntries(cat.pages.map((x) => [x.p, x]));
  const end = readData('gsc-paginas.json', {}).end || isoDaysAgo(2);
  const matureBefore = Date.parse(end) - 7 * 864e5; // una página publicada hace menos de 7 días aún no se juzga
  // Valor de cada página: clics de Google, impresiones (poco peso) y visitas que no son directas (Bing, IA, redes…).
  const val = {};
  for (const r of pages) val[r.page] = (val[r.page] || 0) + r.clicks + r.impressions * 0.03;
  for (const r of gaPages) val[r.page] = (val[r.page] || 0) + 0.5 * r.sessions;
  const totalImpr = pages.reduce((a, r) => a + r.impressions, 0) + 20 * gaPages.reduce((a, r) => a + r.sessions, 0);
  const W = AP.confidence(totalImpr); // 0 = sin datos (manda la demanda estimada) · 1 = muchos datos (mandan los datos)
  const Wb = has ? Math.max(W, 0.25) : 0; // para las vecinas basta poca evidencia: son apuestas baratas
  // Familias y países: sólo páginas publicadas que ya se pueden juzgar (maduras o con resultados).
  const famAgg = {}, ccAgg = {};
  const grp = (o, k) => (o[k] = o[k] || { n: 0, v: 0, clicks: 0, impressions: 0 });
  for (const [p, s] of Object.entries(st.pages)) {
    if (s.st !== 'publicada') continue;
    const v = val[p] || 0;
    const t = Date.parse((s.t && s.t.publicada) || 0);
    if (!v && !(t && t <= matureBefore)) continue;
    grp(famAgg, s.fam).n++; famAgg[s.fam].v += v;
    if (s.cc) { grp(ccAgg, s.cc).n++; ccAgg[s.cc].v += v; }
  }
  for (const r of pages) { const f = FAB.famOf(r.page), c = FAB.ccOf(r.page); if (famAgg[f]) { famAgg[f].clicks += r.clicks; famAgg[f].impressions += r.impressions; } if (c && ccAgg[c]) { ccAgg[c].clicks += r.clicks; ccAgg[c].impressions += r.impressions; } }
  const N = Object.values(famAgg).reduce((a, g) => a + g.n, 0), V = Object.values(famAgg).reduce((a, g) => a + g.v, 0);
  const siteRate = N ? V / N : 0;
  const famFactor = AP.factors(famAgg, siteRate, W);
  const ccFactor = AP.factors(ccAgg, siteRate, W, 30, 0.6, 2.5);
  for (const [e, f] of Object.entries(EN_FROM)) if (famFactor[e] == null && famFactor[f] != null) famFactor[e] = famFactor[f];
  // Público por país e idioma. Un país del sitio con más público que páginas sube en la cola.
  const C = require('../src/data/countries');
  const audiencia = AP.audience({ gscCountries: readData('gsc-paises.json', { rows: [] }).rows, ga4Countries: readData('ga4-paises.json', { rows: [] }).rows, ga4Langs: readData('ga4-idiomas.json', { rows: [] }).rows, queries });
  const pubCc = {};
  let pubCcN = 0;
  for (const s of Object.values(st.pages)) if (s.st === 'publicada' && s.cc) { pubCc[s.cc] = (pubCc[s.cc] || 0) + 1; pubCcN++; }
  for (const r of audiencia.countries) if (C[r.cc] && r.share > 0) {
    const pageShare = Math.max(0.01, (pubCc[r.cc] || 0) / (pubCcN || 1));
    const k = Math.min(2.5, Math.max(0.6, Math.pow(r.share / pageShare, W)));
    ccFactor[r.cc] = +Math.min(2.5, Math.max(0.6, (ccFactor[r.cc] || 1) * Math.sqrt(k))).toFixed(3);
  }
  const paisesNuevos = audiencia.countries.filter((r) => !C[r.cc] && r.share >= 0.03 && (r.gsc >= 20 || r.ga4 >= 10));
  // Vecinas de lo que funciona y fechas cercanas a los días que funcionan.
  const rows = Object.entries(val).map(([page, v]) => ({ page, v }));
  const neigh = AP.neighbours(rows, FAB.famOf);
  const hotRows = rows.filter((r) => r.v > 0 && AP.dayOfYear(r.page) != null).sort((a, b) => b.v - a.v).slice(0, 12);
  const hot = hotRows.map((r) => [AP.dayOfYear(r.page), r.v / hotRows[0].v]);
  // Las páginas que más traen: "la misma página para cada país" y "más del mismo tipo".
  // (Search Console y visitas no directas de Analytics juntas: una página que trae gente desde Bing o ChatGPT también cuenta.)
  const gscBy = Object.fromEntries(pages.map((r) => [r.page, r]));
  const gaBy = {};
  for (const r of gaPages) gaBy[r.page] = (gaBy[r.page] || 0) + r.sessions;
  const top = rows.filter((r) => r.v > 0).sort((a, b) => b.v - a.v).slice(0, 25)
    .map((r) => ({ page: r.page, v: +r.v.toFixed(2), clicks: (gscBy[r.page] || {}).clicks || 0, impressions: (gscBy[r.page] || {}).impressions || 0, position: (gscBy[r.page] || {}).position || null, visits: gaBy[r.page] || 0 }));
  const patBoost = {};
  top.forEach((r, i) => { const k = pattern(r.page); patBoost[k] = Math.max(patBoost[k] || 0, 1.2 - i * 0.04); });
  // Lo que Google ya busca y no tenemos (o tenemos en cola).
  const gaps = {}, ideas = {};
  for (const r of queries) {
    const t = matchQuery(r.query);
    if (!t) continue;
    if (typeof t === 'object') { ideas[t.idea] = (ideas[t.idea] || 0) + r.impressions; continue; }
    if (!gaps[t]) gaps[t] = { target: t, impressions: 0, queries: [] };
    gaps[t].impressions += r.impressions;
    if (gaps[t].queries.length < 3) gaps[t].queries.push(r.query);
  }
  const gapList = Object.values(gaps).map((g) => ({ ...g, status: st.pages[g.target] ? st.pages[g.target].st : catBy[g.target] ? 'cola' : 'no existe' })).sort((a, b) => b.impressions - a.impressions);
  // Títulos que Claude debería reescribir: muchas impresiones, buena posición y CTR bajo.
  const ctr = pages.filter((r) => r.impressions >= 100 && r.position <= 15 && r.ctr < expCtr(r.position) * 0.6).sort((a, b) => b.impressions - a.impressions).slice(0, 30)
    .map((r) => ({ page: r.page, impressions: r.impressions, ctr: +r.ctr.toFixed(4), position: +r.position.toFixed(1), expected: +expCtr(r.position).toFixed(3), title: catBy[r.page] && catBy[r.page].t }));
  const almost = pages.filter((r) => r.position > 8 && r.position <= 20 && r.impressions >= 200).sort((a, b) => b.impressions - a.impressions).slice(0, 20);
  // Experimentos de títulos.
  const experiments = Object.entries(readData('experimentos.json', { rows: {} }).rows || {}).map(([page, x]) => ({ page, fecha: x.fecha, title: x.title, before: x.before, after: x.after, ...AP.verdict(x.before, x.after, expCtr) }));
  return { generated: nowIso(), demo: DEMO, hasData: has, confianza: +W.toFixed(3), famFactor, ccFactor, famAgg, ccAgg, patBoost, neigh, hot, top, audiencia, paisesNuevos, experiments,
    gaps: gapList.slice(0, 60), ideas: Object.entries(ideas).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([idea, impressions]) => ({ idea, impressions })), ctr, almost, Wb };
}

function score(p, s, x, A, todayIso) {
  // 1. Lo que vale la página: demanda estimada de su familia + lo que los datos dicen que funciona.
  let v = PRIOR[s.fam] || 0.4;
  v += (A.patBoost[pattern(p)] || 0) * Math.max(0.5, A.Wb || 0); // con muy pocos datos, apuesta a medias
  if (A.Wb) v += A.Wb * (0.8 * AP.neighbourBoost(A.neigh || {}, s.fam, p) + 1.0 * AP.dateBoost(A.hot || [], p));
  const g = A.gapsBy && A.gapsBy[p];
  if (g) v += Math.min(3, g / 60);
  // 2. Cuándo sirve: fechas cercanas primero; un año que ya pasó o que está por terminar, al final.
  if (x && x.date) {
    const d = Math.round((Date.parse(x.date) - Date.parse(todayIso)) / 864e5);
    v *= d < 0 ? 0.6 : d <= 45 ? 1.6 : d <= 120 ? 1.25 : 1;
  }
  const y = FAB.yearOf(p), by = +todayIso.slice(0, 4), mo = +todayIso.slice(5, 7);
  if (y && ['feriados-anio', 'puentes', 'calendario-anio', 'calendario-mes', 'luna-pais', 'semana', 'luna-mes', 'feriados-region', 'en-us-anio'].includes(s.fam)) {
    const focus = by + (mo >= 10 ? 1 : 0);
    v *= y < by ? 0.3 : y === focus ? 1.2 : y === by && mo >= 11 ? 0.4 : 1;
    // Un mes que ya pasó no sirve (calendario de octubre en diciembre).
    const m = p.match(/\/calendario-\d{4}\/([a-z]+)\/$/);
    if (m && y === by && MONTHS.indexOf(m[1]) + 1 < mo) v *= 0.3;
  }
  // 3. Cuánto rinden su familia y su país según los datos.
  v *= A.famFactor[s.fam] || 1;
  if (s.cc) v *= A.ccFactor[s.cc] || 1;
  if (s.st === 'rechazada') v *= 0.2;
  return +v.toFixed(4);
}

function depsOf(p, s, catSet) {
  const out = [];
  const parts = p.split('/').filter(Boolean);
  for (let i = 1; i < parts.length; i++) { const a = '/' + parts.slice(0, i).join('/') + '/'; if (catSet.has(a)) out.push(a); }
  if (HUB[s.fam]) { const h = HUB[s.fam](p); if (catSet.has(h) && h !== p) out.push(h); }
  return out;
}

// ── Lo que la fábrica hace sola con lo aprendido ─────────────────────────────
function aprendizaje(st, A) {
  const ev = [];
  // 1. Inglés: se activa cuando el público de EE. UU. (o en inglés) lo justifica, y queda activo.
  st.idiomas = st.idiomas || {};
  if (A.audiencia && A.audiencia.english.trigger && !enOn(st)) {
    st.idiomas.en = { activo: true, desde: today(), motivo: 'público de Estados Unidos o en inglés' };
    ev.push({ t: nowIso(), p: '/en/', fam: 'en-inicio', st: 'claude', msg: 'Activé la sección en inglés: llega público de Estados Unidos. Sus primeras páginas pasan por revisión.' });
    say('· Público de EE. UU.: ' + A.audiencia.english.why.join('; ') + ' → sección en inglés activada.');
  }
  // 2. Experimentos de títulos: el que empeoró vuelve al título anterior; los demás se cierran.
  const ov = FAB.readJson('overrides.json', {});
  let changed = false;
  for (const x of A.experiments || []) {
    const o = ov[x.page];
    if (!o || o.title !== x.title || o.fecha !== x.fecha) continue;
    const old = x.v === 'sin datos' && Date.parse(today()) - Date.parse(x.fecha) < 42 * 864e5;
    if (old) continue; // se vuelve a medir cuando haya más impresiones
    if (x.v === 'empeoró') {
      delete o.title; delete o.description;
      if (o.previo) { o.title = o.previo.title; if (o.previo.description) o.description = o.previo.description; delete o.previo; }
      ev.push({ t: nowIso(), p: x.page, fam: FAB.famOf(x.page), cc: FAB.ccOf(x.page), st: 'claude', msg: `Volví al título anterior: "${x.title}" recibió menos clics que el original.` });
    } else ev.push({ t: nowIso(), p: x.page, fam: FAB.famOf(x.page), cc: FAB.ccOf(x.page), st: 'claude', msg: x.v === 'mejoró' ? `El título nuevo funciona mejor: se queda.` : x.v === 'igual' ? 'El título nuevo rinde igual: se queda.' : 'Sin datos suficientes para medir el título: se queda.' });
    o.exp = { v: x.v, fecha: today() };
    changed = true;
  }
  if (changed) FAB.writeJson('overrides.json', ov);
  FAB.log(ev);
}

// ── El ciclo completo ──────────────────────────────────────────────────────
async function ciclo() {
  const t0 = Date.now();
  let st = FAB.loadState();
  if (!st) { iniciar(); st = FAB.loadState(); }
  const run = { id: nowIso(), start: nowIso(), demo: DEMO, published: 0, rejected: 0, review: 0, queued: 0, levelUp: null };
  say(`\n🏭 Ciclo de la fábrica · ${run.start}${DEMO ? ' · DEMO' : ''}`);

  // 0. Datos
  if (!opt('sin-datos', false)) { try { await datos(); } catch (e) { say('· No se pudieron leer los datos: ' + e.message); } }

  // 1. Catálogo y cola
  let cat = catalog();
  run.queued = sync(st, cat);
  let A = analizar(st, cat);
  A.gapsBy = Object.fromEntries(A.gaps.map((g) => [g.target, g.impressions]));
  aprendizaje(st, A);
  // Cola baja → ampliar la familia que mejor funciona y que todavía puede crecer.
  const queueN = () => Object.values(st.pages).filter((x) => x.st === 'cola').length;
  if (queueN() < FC.lowQueue) {
    const cands = Object.keys(LEVELABLE).filter((f) => (st.levels[f] || 1) < LEVELABLE[f]).sort((a, b) => (A.famFactor[b] || PRIOR[b] || 0) - (A.famFactor[a] || PRIOR[a] || 0));
    if (cands.length) {
      const f = cands[0];
      st.levels[f] = (st.levels[f] || 1) + 1;
      FAB.saveState(st);
      cat = catalog();
      const added = sync(st, cat);
      run.levelUp = { fam: f, level: st.levels[f], added };
      FAB.log([{ t: nowIso(), p: '', fam: f, st: 'ampliada', msg: `cola baja: familia "${FAB.FAMILY[f] || f}" sube a nivel ${st.levels[f]} (+${added} páginas)` }]);
      say(`· Cola baja: amplío "${FAB.FAMILY[f] || f}" al nivel ${st.levels[f]} → +${added} páginas en cola.`);
    }
  }

  // 2. Elegir el lote: mejor puntuación primero, respetando el límite diario y las dependencias.
  const catBy = Object.fromEntries(cat.pages.map((x) => [x.p, x]));
  const catSet = new Set(Object.keys(catBy));
  const day = today();
  const stats = FAB.readJson('stats.json', { days: {}, recordHour: { n: 0, at: null }, recordDay: { n: 0, date: null } });
  const doneToday = (stats.days[day] && stats.days[day].publicadas) || 0;
  const room = Math.max(0, Math.min(+opt('max', FC.perRun), FC.perDay - doneToday));
  for (const [p, s] of Object.entries(st.pages)) if (s.st === 'cola' || s.st === 'rechazada') s.score = score(p, s, catBy[p], A, day);
  // Variedad: dentro de cada familia, cada página siguiente vale un poco menos (×0,985 por puesto). Así un lote
  // no son 120 páginas de lo mismo y la fábrica sigue probando de todo, que es como descubre lo que funciona.
  const famRank = {};
  const queue = Object.entries(st.pages).filter(([, s]) => s.st === 'cola').sort((a, b) => b[1].score - a[1].score)
    .map(([p, s]) => { const k = (famRank[s.fam] = (famRank[s.fam] || 0) + 1) - 1; return [p, s, s.score * Math.pow(0.985, k)]; })
    .sort((a, b) => b[2] - a[2]);
  const batch = [];
  const inBatch = new Set();
  const isLive = (p) => st.pages[p] ? st.pages[p].st === 'publicada' : true;
  // Puerta de revisión: de un país o una familia sin aprobar sólo pasa una muestra; el resto espera en cola.
  const approvedCc = new Set(st.approved.countries), approvedFam = new Set(st.approved.families);
  const SAMPLE_CC = 6;
  const sampleCc = {}, sampleFam = {};
  for (const s of Object.values(st.pages)) if (s.st === 'revisando') { if (s.cc) sampleCc[s.cc] = (sampleCc[s.cc] || 0) + 1; sampleFam[s.fam] = (sampleFam[s.fam] || 0) + 1; }
  const gate = (p) => {
    const s = st.pages[p];
    if (/indice$/.test(s.fam)) return 'ok'; // los índices se publican junto con su primera página aprobada
    if (FC.review.newCountry && s.cc && !approvedCc.has(s.cc)) return (sampleCc[s.cc] || 0) < SAMPLE_CC ? 'review' : 'wait';
    if (FC.review.newFamilySample && !approvedFam.has(s.fam)) return (sampleFam[s.fam] || 0) < FC.review.newFamilySample ? 'review' : 'wait';
    return 'ok';
  };
  const take = (p) => { const s = st.pages[p]; if (gate(p) === 'review') { if (s.cc && !approvedCc.has(s.cc)) sampleCc[s.cc] = (sampleCc[s.cc] || 0) + 1; else sampleFam[s.fam] = (sampleFam[s.fam] || 0) + 1; s.review = true; } batch.push(p); inBatch.add(p); };
  for (const [p, s] of queue) {
    if (batch.length >= room) break;
    if (inBatch.has(p) || gate(p) === 'wait') continue;
    if (s.fam.startsWith('en-') && !enOn(st)) continue; // el inglés espera a que llegue público de EE. UU.
    const need = depsOf(p, s, catSet).filter((d) => st.pages[d] && !isLive(d) && !inBatch.has(d) && st.pages[d].st !== 'revisando');
    if (depsOf(p, s, catSet).some((d) => st.pages[d] && st.pages[d].st === 'revisando')) continue; // espera a su página madre
    if (batch.length + need.length + 1 > room) continue;
    if (need.some((d) => gate(d) === 'wait')) continue;
    for (const d of need) take(d);
    take(p);
  }
  if (!batch.length) { say(room ? '· No hay nada en cola.' : `· Límite diario alcanzado (${doneToday}/${FC.perDay}).`); }

  const T = () => nowIso();
  const ev = (p, stage, msg) => ({ t: T(), p, cc: st.pages[p].cc, fam: st.pages[p].fam, st: stage, msg });
  // 3. Construyendo
  if (batch.length) {
    FAB.log(batch.map((p) => ev(p, 'construyendo', `puntuación ${st.pages[p].score}`)));
    for (const p of batch) { st.pages[p].st = 'publicada'; st.pages[p].t.construyendo = T(); } // provisional, para generarlas
    FAB.saveState(st);
    node('build.js');
    // 4. Comprobando
    FAB.log(batch.map((p) => ev(p, 'comprobando', 'control de calidad')));
    const { check } = require('./check');
    const res = check({ only: new Set(batch) });
    const bad = new Set(Object.entries(res.problems).filter(([, ps]) => ps.some((x) => x.level === 'error')).map(([p]) => p));
    // 5. Revisando: la muestra de un país nuevo o de una familia nueva espera a Claude.
    const needsReview = (p) => {
      const s = st.pages[p];
      if (!s.review) return null;
      delete s.review;
      return s.cc && !approvedCc.has(s.cc) ? `muestra de un país nuevo (${s.cc.toUpperCase()}): verificar fechas con la fuente oficial y aprobar con "aprobar pais:${s.cc}"` : `muestra de una familia nueva (${FAB.FAMILY[s.fam] || s.fam}): revisar y aprobar con "aprobar familia:${s.fam}"`;
    };
    const published = [], rejected = [], review = [];
    for (const p of batch) {
      const s = st.pages[p];
      if (bad.has(p)) {
        s.st = 'rechazada'; s.t.rechazada = T(); s.why = res.problems[p].filter((x) => x.level === 'error').map((x) => x.msg).join('; ');
        rejected.push(p); continue;
      }
      const why = needsReview(p);
      if (why) { s.st = 'revisando'; s.t.revisando = T(); s.why = why; review.push(p); continue; }
      published.push(p);
    }
    FAB.log([...rejected.map((p) => ev(p, 'rechazada', st.pages[p].why)), ...review.map((p) => ev(p, 'revisando', st.pages[p].why))]);
    // Un índice sin ninguna página publicada que listar vuelve a la cola (nada de páginas vacías).
    const pubSet = new Set(published);
    const liveChild = (hub) => Object.entries(st.pages).some(([q, s]) => q !== hub && (pubSet.has(q) || (s.st === 'publicada' && !inBatch.has(q))) && depsOf(q, s, catSet).includes(hub));
    for (const p of [...published]) if (/indice$/.test(st.pages[p].fam) && !liveChild(p)) { published.splice(published.indexOf(p), 1); pubSet.delete(p); st.pages[p].st = 'cola'; FAB.log([ev(p, 'cola', 'índice: espera a que se publique su primera página')]); }
    // 6. Publicada (las demás). Si algo se apartó, se vuelve a generar sin ello.
    const t = T();
    for (const p of published) { st.pages[p].st = 'publicada'; st.pages[p].t.publicada = t; delete st.pages[p].why; }
    FAB.saveState(st);
    if (rejected.length || review.length || published.length < batch.length) node('build.js');
    FAB.log(published.map((p) => ev(p, 'publicada', 'en el sitemap y avisada a los buscadores')));
    run.published = published.length; run.rejected = rejected.length; run.review = review.length;
    fs.writeFileSync(path.join(FAB.DIR, 'nuevas.txt'), published.map((p) => CFG.domain + p).join('\n') + (published.length ? '\n' : ''));
    // Estadísticas: por día y por hora, con récords.
    const hour = new Date().toISOString().slice(11, 13);
    const d = (stats.days[day] = stats.days[day] || { publicadas: 0, rechazadas: 0, revision: 0, horas: {} });
    d.publicadas += published.length; d.rechazadas += rejected.length; d.revision += review.length;
    d.horas[hour] = (d.horas[hour] || 0) + published.length;
    if (d.horas[hour] > stats.recordHour.n) stats.recordHour = { n: d.horas[hour], at: `${day} ${hour}:00 UTC` };
    if (d.publicadas > stats.recordDay.n) stats.recordDay = { n: d.publicadas, date: day };
    say(`· Lote de ${batch.length}: ✓ ${published.length} publicadas · 👀 ${review.length} a revisión · ✗ ${rejected.length} rechazadas`);
  } else {
    node('build.js');
    fs.writeFileSync(path.join(FAB.DIR, 'nuevas.txt'), '');
  }
  const live = Object.values(st.pages).filter((x) => x.st === 'publicada').length + cat.pages.filter((x) => FAB.CORE.has(x.fam)).length;
  (stats.days[day] = stats.days[day] || { publicadas: 0, rechazadas: 0, revision: 0, horas: {} }).total = live;
  FAB.writeJson('stats.json', stats);
  run.end = nowIso(); run.ms = Date.now() - t0; run.total = live; run.queue = queueN();
  st.runs = [...(st.runs || []), run].slice(-500);
  FAB.saveState(st);
  FAB.writeJson('analisis.json', { ...A, gapsBy: undefined });
  writeInforme(st, A, cat, stats);
  FAB.trimLog();
  say(`· En la web: ${live} páginas · en cola: ${run.queue} · ${(run.ms / 1000).toFixed(1)} s`);
  try { node('panel.js', DEMO ? { PANEL_DEMO: '1' } : {}); say('· Panel actualizado: panel/index.html'); } catch (e) { say('· Panel: ' + e.message.split('\n')[0]); }
}

// ── Informe para Claude (y para el dueño) ──────────────────────────────────
function writeInforme(st, A, cat, stats) {
  const C = require('../src/data/countries');
  const count = (k) => Object.values(st.pages).filter((x) => x.st === k).length;
  const rev = Object.entries(st.pages).filter(([, s]) => s.st === 'revisando');
  const revByWhy = {};
  for (const [p, s] of rev) (revByWhy[s.why] = revByWhy[s.why] || []).push(p);
  const rej = Object.entries(st.pages).filter(([, s]) => s.st === 'rechazada').slice(0, 30);
  const next = ['uy', 'py', 'cr', 'pa', 'sv', 'ni', 'cu', 'pr'].filter((k) => !C[k]);
  const L = [];
  L.push(`# Informe de la fábrica · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC${A.demo ? ' · DATOS DEMO' : ''}`, '');
  L.push(`En la web: **${Object.values(st.pages).filter((x) => x.st === 'publicada').length}** páginas de la fábrica · en cola **${count('cola')}** · revisando **${count('revisando')}** · rechazadas **${count('rechazada')}** · publicadas hoy **${(stats.days[today()] || {}).publicadas || 0}** (límite ${FC.perDay}) · récord en una hora **${stats.recordHour.n}**.`, '');
  L.push('## Tareas para Claude', '');
  let n = 0;
  if (rev.length) { L.push(`${++n}. **Revisar ${rev.length} páginas** (\`node scripts/fabrica.js revisar\`). Aprueba con \`aprobar pais:xx\` o \`aprobar familia:x\` sólo después de comprobar fechas y textos con las fuentes oficiales.`); for (const [w, ps] of Object.entries(revByWhy)) L.push(`   - ${w}: ${ps.length} (p. ej. ${ps.slice(0, 3).join(', ')})`); }
  if (A.ctr.length) { L.push(`${++n}. **Reescribir títulos con CTR bajo** (\`node scripts/fabrica.js titulo /ruta/ "Título" "Descripción"\`). Respuesta primero, el número o la fecha en el título, sin clickbait:`); for (const r of A.ctr.slice(0, 12)) L.push(`   - ${r.page} · ${r.impressions} impresiones · posición ${r.position} · CTR ${(r.ctr * 100).toFixed(1)}% (esperado ${(r.expected * 100).toFixed(0)}%) · "${r.title || ''}"`); }
  if (A.almost.length) { L.push(`${++n}. **Casi en la primera página** (posición 8-20): mejora el contenido de su familia (preguntas frecuentes, datos útiles, enlaces internos):`); for (const r of A.almost.slice(0, 10)) L.push(`   - ${r.page} · ${r.impressions} impresiones · posición ${r.position.toFixed(1)}`); }
  if (A.ideas.length) { L.push(`${++n}. **Búsquedas sin página** (Google ya muestra el sitio para esto): crea los datos que faltan.`); for (const r of A.ideas.slice(0, 12)) L.push(`   - ${r.idea} · ${r.impressions} impresiones`); }
  if (A.paisesNuevos && A.paisesNuevos.length) { L.push(`${++n}. **Llega público de países que el sitio no tiene.** Investiga sus feriados en la fuente oficial y añádelos (ver CLAUDE.md → Añadir un país):`); for (const r of A.paisesNuevos.slice(0, 5)) L.push(`   - ${r.name} (${r.cc}) · ${(r.share * 100).toFixed(1)}% del público`); }
  const enRev = rev.filter(([, s2]) => s2.fam.startsWith('en-')).length;
  if (enRev) L.push(`${++n}. **Revisar la sección en inglés** (${enRev} páginas): inglés natural de EE. UU., fechas federales iguales a las de la OPM (https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/) y días de la semana correctos. Aprueba con \`aprobar familia:en-…\`.`);
  if (count('cola') < FC.lowQueue) L.push(`${++n}. **La cola se está vaciando.** Siguiente país a investigar y añadir (con fuentes oficiales, ver CLAUDE.md): ${next.slice(0, 3).map((k) => k.toUpperCase()).join(', ') || 'ninguno pendiente'}; o una familia nueva en \`src/families/\`.`);
  if (rej.length) { L.push(`${++n}. **Arreglar páginas rechazadas por el control de calidad:**`); for (const [p, s] of rej.slice(0, 10)) L.push(`   - ${p}: ${s.why}`); }
  if (!n) L.push('Nada urgente. La fábrica sigue sola.');
  L.push('', '## Lo que funciona', '');
  if (!A.hasData) L.push('_Todavía no hay datos de Search Console. Mientras tanto la fábrica usa la demanda estimada de cada familia y la cercanía de las fechas._');
  else {
    L.push(`Confianza en los datos: **${Math.round((A.confianza || 0) * 100)}%** (con pocos datos la fábrica casi no cambia el orden; con más datos, los datos mandan).`, '');
    L.push('| Página | Clics de Google | Impresiones | Posición | Visitas no directas |', '|---|---:|---:|---:|---:|');
    for (const r of A.top.slice(0, 15)) L.push(`| ${r.page} | ${r.clicks} | ${r.impressions} | ${r.position ? r.position.toFixed(1) : '—'} | ${r.visits} |`);
    L.push('', '**Familias** (factor que aplica la fábrica a su cola; <1 = rinde menos que la media):', '');
    for (const [f, v] of Object.entries(A.famFactor).sort((a, b) => b[1] - a[1])) { const g = A.famAgg[f]; L.push(`- ${FAB.FAMILY[f] || f}: ×${v.toFixed(2)}${g ? ` (${g.n} páginas juzgadas, ${g.clicks} clics, ${g.impressions} impresiones)` : ' (heredado de su familia en español)'}`); }
    L.push('', '**Países del sitio:**', '');
    for (const [c, v] of Object.entries(A.ccFactor).sort((a, b) => b[1] - a[1])) L.push(`- ${c.toUpperCase()}: ×${v.toFixed(2)}${A.ccAgg[c] ? ` (${A.ccAgg[c].clicks} clics)` : ''}`);
  }
  const au = A.audiencia;
  if (au && (au.countries.length || au.langs.length)) {
    L.push('', '## Público', '');
    L.push(`Países: ${au.countries.slice(0, 10).map((r) => `${r.name} ${(r.share * 100).toFixed(0)}%`).join(' · ') || '—'}`);
    if (au.langs.length) L.push(`Idiomas del navegador: ${au.langs.slice(0, 6).map((r) => `${r.lang} ${(r.share * 100).toFixed(0)}%`).join(' · ')}`);
    if (au.enQueries.length) L.push(`Búsquedas en inglés: ${au.enQueries.slice(0, 5).map((r) => `"${r.query}" (${r.impressions})`).join(' · ')}`);
  }
  L.push('', `**Sección en inglés (/en/):** ${enOn(st) ? `activa desde ${st.idiomas.en.desde}.` : `en espera; se activa sola cuando el público de EE. UU. llegue al 8% (hoy ${au ? (au.english.usShare * 100).toFixed(1) : 0}%), las visitas en inglés al 10% o haya 30 impresiones de búsquedas en inglés.`}`);
  if (A.experiments && A.experiments.length) { L.push('', '## Experimentos de títulos (14 días antes y después)', ''); for (const x of A.experiments.slice(0, 15)) L.push(`- ${x.page}: **${x.v}**${x.k ? ` (×${x.k} de CTR relativo a la posición)` : ''} · "${x.title}"`); }
  if (A.gaps.length) { L.push('', '## Búsquedas que ya tienen página en la fábrica', ''); for (const g of A.gaps.slice(0, 15)) L.push(`- ${g.target} · ${g.impressions} impresiones · ${g.status} · "${g.queries[0]}"`); }
  fs.writeFileSync(path.join(FAB.DIR, 'informe.md'), L.join('\n') + '\n');
}

// ── Revisión manual (Claude o el dueño) ────────────────────────────────────
function revisar() {
  const st = FAB.loadState();
  const rev = Object.entries(st.pages).filter(([, s]) => s.st === 'revisando');
  if (!rev.length) return say('No hay páginas esperando revisión.');
  const ALL = !!opt('todo', false);
  say(`${rev.length} páginas esperan revisión. Para leer una: ALL=1 node scripts/build.js y abre dist<ruta>index.html, o node scripts/serve.js.\n`);
  for (const [p, s] of rev.slice(0, ALL ? 1e9 : 40)) say(`  ${p}  [${s.fam}${s.cc ? ' · ' + s.cc : ''}]  ${s.why}`);
}
function aprobar(target) {
  const st = FAB.loadState();
  if (!target) return say('Uso: aprobar <ruta|familia:x|pais:xx>');
  const t = nowIso();
  let sel;
  if (target.startsWith('pais:')) { const cc = target.slice(5); sel = ([, s]) => s.cc === cc; if (!st.approved.countries.includes(cc)) st.approved.countries.push(cc); }
  else if (target.startsWith('familia:')) { const f = target.slice(8); sel = ([, s]) => s.fam === f; if (!st.approved.families.includes(f)) st.approved.families.push(f); }
  else sel = ([p]) => p === target;
  const list = Object.entries(st.pages).filter(([p, s]) => s.st === 'revisando' && sel([p, s]));
  for (const [, s] of list) { s.st = 'cola'; s.t.aprobada = t; delete s.why; }
  FAB.saveState(st);
  FAB.log(list.map(([p, s]) => ({ t, p, cc: s.cc, fam: s.fam, st: 'aprobada', msg: `aprobada (${target}); vuelve a la cola para publicarse en el próximo ciclo` })));
  say(`✓ ${list.length} páginas aprobadas (${target}). Se publican en el próximo ciclo.`);
}
function rechazar(target, why) {
  const st = FAB.loadState();
  const s = st.pages[target];
  if (!s) return say('No existe esa ruta en la fábrica.');
  s.st = 'rechazada'; s.why = why || 'rechazada en la revisión'; s.t.rechazada = nowIso();
  FAB.saveState(st);
  FAB.log([{ t: nowIso(), p: target, cc: s.cc, fam: s.fam, st: 'rechazada', msg: s.why }]);
  say('✓ Rechazada.');
}
// Claude reescribe el título y la descripción de una página (para subir el CTR en Google).
function titulo(p, title, description) {
  const st = FAB.loadState();
  if (!p || !title) return say('Uso: titulo <ruta> "Título nuevo" ["Descripción nueva"]');
  const cat = FAB.readJson('catalog.json', { pages: [] });
  const old = cat.pages.find((x) => x.p === p);
  if (!old) return say('✗ Esa ruta no está en el catálogo.');
  const bad = [];
  if (title.length < 25 || title.length > 65) bad.push(`el título tiene ${title.length} caracteres (25–65)`);
  if (description && (description.length < 70 || description.length > 165)) bad.push(`la descripción tiene ${description.length} caracteres (70–165)`);
  if (bad.length) { process.exitCode = 1; return say('✗ No guardado: ' + bad.join('; ')); }
  const ov = FAB.readJson('overrides.json', {});
  const { exp, previo, ...prev } = ov[p] || {};
  // previo: el título propio anterior, al que se vuelve si el nuevo rinde peor (experimento de 14 + 14 días).
  ov[p] = { ...prev, title, ...(description ? { description } : {}), antes: prev.antes || { title: old.t, description: old.d }, ...(prev.title ? { previo: { title: prev.title, description: prev.description } } : {}), fecha: today() };
  FAB.writeJson('overrides.json', ov);
  const s = st && st.pages[p];
  FAB.log([{ t: nowIso(), p, cc: s ? s.cc : FAB.ccOf(p), fam: FAB.famOf(p), st: 'claude', msg: `título nuevo: "${title}"` }]);
  say(`✓ Título guardado para ${p}. Antes: "${old.t}"`);
}
// Claude añade un párrafo útil a una página concreta (se muestra antes de las preguntas frecuentes).
function nota(p, text) {
  if (!p || !text) return say('Uso: nota <ruta> "Párrafo"   (nota <ruta> "" la quita)');
  const ov = FAB.readJson('overrides.json', {});
  ov[p] = { ...(ov[p] || {}), nota: text || undefined, fecha: today() };
  FAB.writeJson('overrides.json', ov);
  FAB.log([{ t: nowIso(), p, cc: FAB.ccOf(p), fam: FAB.famOf(p), st: 'claude', msg: text ? 'añadió un párrafo' : 'quitó el párrafo' }]);
  say(`✓ Nota guardada para ${p}.`);
}
// Texto principal de una página, tal como lo leería una persona (para revisar sin navegador).
function ver(p) {
  if (!p) return say('Uso: ver <ruta>   (por ejemplo: ver /mx/)');
  const dist = path.join(FAB.ROOT, 'dist');
  const mark = path.join(dist, '.todas');
  if (!fs.existsSync(mark)) { node('build.js', { ALL: '1' }); fs.writeFileSync(mark, ''); }
  const f = path.join(dist, p, 'index.html');
  if (!fs.existsSync(f)) return say('✗ No existe esa página: ' + p);
  const s = fs.readFileSync(f, 'utf8');
  const title = (s.match(/<title>(.*?)<\/title>/) || [])[1] || '';
  const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const main = (s.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [, s])[1]
    .replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<(br|\/p|\/li|\/tr|\/h[1-4]|\/div|\/section|\/summary)>/g, '\n')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  say(`TÍTULO: ${title}\nDESCRIPCIÓN: ${desc}\n\n${main}`);
}
// Una línea en la actividad del panel ("Claude analizó…").
function registro(msg, p) {
  if (!msg) return say('Uso: registro "mensaje" [ruta]');
  FAB.log([{ t: nowIso(), p: p || '', st: 'claude', msg }]);
  say('✓ Anotado en la actividad.');
}
function idioma(code, action) {
  const st = FAB.loadState();
  if (code !== 'en') return say('Uso: idioma en [activar|desactivar]');
  st.idiomas = st.idiomas || {};
  if (action === 'activar' || action === 'desactivar') {
    st.idiomas.en = { activo: action === 'activar', desde: today(), motivo: 'decisión manual' };
    FAB.saveState(st);
    FAB.log([{ t: nowIso(), p: '/en/', fam: 'en-inicio', st: 'claude', msg: action === 'activar' ? 'Sección en inglés activada a mano.' : 'Sección en inglés en pausa (decisión manual).' }]);
  }
  const e = st.idiomas.en;
  say(e && e.activo ? `Inglés: activo desde ${e.desde} (${e.motivo}).` : 'Inglés: en espera. Se activa solo cuando llegue público de Estados Unidos (ver factory/informe.md → Público).');
}
function estado() {
  const st = FAB.loadState();
  if (!st) return say('La fábrica no está iniciada: node scripts/fabrica.js iniciar');
  const by = {};
  for (const s of Object.values(st.pages)) by[s.st] = (by[s.st] || 0) + 1;
  const stats = FAB.readJson('stats.json', { days: {}, recordHour: { n: 0 } });
  say(`Fábrica: ${FAB.STAGES.concat(['rechazada', 'retirada']).map((k) => `${FAB.STAGE_LABEL[k]} ${by[k] || 0}`).join(' · ')}`);
  say(`Hoy: ${(stats.days[today()] || {}).publicadas || 0} publicadas · récord en una hora: ${stats.recordHour.n} · niveles: ${JSON.stringify(st.levels)}`);
}

(async () => {
  if (cmd === 'iniciar') iniciar();
  else if (cmd === 'ciclo') await ciclo();
  else if (cmd === 'datos') await datos();
  else if (cmd === 'analizar') { const st = FAB.loadState(); const cat = FAB.readJson('catalog.json', null) || catalog(); const A = analizar(st, cat); FAB.writeJson('analisis.json', A); writeInforme(st, A, cat, FAB.readJson('stats.json', { days: {}, recordHour: { n: 0 } })); say('✓ factory/informe.md'); }
  else if (cmd === 'estado') estado();
  else if (cmd === 'revisar') revisar();
  else if (cmd === 'aprobar') aprobar(argv[1]);
  else if (cmd === 'rechazar') rechazar(argv[1], argv[2]);
  else if (cmd === 'titulo') titulo(argv[1], argv[2], argv[3]);
  else if (cmd === 'nota') nota(argv[1], argv[2]);
  else if (cmd === 'registro') registro(argv[1], argv[2]);
  else if (cmd === 'ver') ver(argv[1]);
  else if (cmd === 'idioma') idioma(argv[1], argv[2]);
  else say('Comandos: iniciar · ciclo [--max N] [--demo] · datos · analizar · estado · revisar · aprobar · rechazar · ver · titulo · nota · registro · idioma');
})().catch((e) => { console.error('✗ ' + (e.stack || e.message)); process.exit(1); });
