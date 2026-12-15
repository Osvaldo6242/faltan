#!/usr/bin/env node
// Genera el sitio estático completo en /dist.  Uso: node scripts/build.js
// Variables opcionales: BUILD_DATE=2027-03-01 (simula otra fecha), LINK_INDEX=1 (enlaces a index.html para abrir sin servidor),
// CATALOG=1 (sólo genera factory/catalog.json con TODAS las páginas posibles, para la fábrica; no escribe dist/),
// ALL=1 (ignora la fábrica y publica todo).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const CFG = require('../site.config');
const D = require('../src/lib/dates');
const H = require('../src/lib/holidays');
const C = require('../src/data/countries');
const EVENTS = require('../src/data/events');
const U = require('../src/templates/ui');
const { esc } = U;
const FAB = require('../src/lib/factory');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist');
const now = new Date();
const TODAY = process.env.BUILD_DATE || D.iso(now.getFullYear(), now.getMonth() + 1, now.getDate());
const BY = D.year(TODAY);
const FOCUS = D.month(TODAY) >= 10 ? BY + 1 : BY; // año "principal" (en oct-dic ya se busca el siguiente)
const uniq = (a) => [...new Set(a)];
const FER_YEARS = uniq([BY, BY + 1]);
const PLAN_YEARS = FER_YEARS; // calendarios y puentes de los mismos años
const CCS = require("../src/lib/active");
const VERSION = crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, 'src/assets/app.js')) + fs.readFileSync(path.join(ROOT, 'src/assets/site.css'))).digest('hex').slice(0, 8);

// ── Fábrica: qué está publicado ──
// Las páginas se generan todas, pero sólo se escriben las que la fábrica aprobó (factory/state.json).
const CATALOG = !!process.env.CATALOG;
const STATE = process.env.ALL ? null : FAB.loadState();
const live = FAB.liveChecker(STATE);
const OVERRIDES = FAB.readJson('overrides.json', {}); // títulos y descripciones reescritos por Claude según Search Console
const LEVELS = (STATE && STATE.levels) || {};
const level = (fam, def = 1) => LEVELS[fam] || def;
const LIVE_CCS = CCS.filter((k) => live(`/${k}/`));

const tzMap = {};
for (const k of LIVE_CCS) for (const z of C[k].tz) tzMap[z] = k;
const names = Object.fromEntries(LIVE_CCS.map((k) => [k, C[k].name]));
const slugs = Object.fromEntries(LIVE_CCS.map((k) => [k, { s: C[k].slug, b: C[k].bridgeSlug, one: C[k].one, w: C[k].Word, en: C[k].en, loc: C[k].locale, h: C[k].hemisphere, B: C[k].Bridge }]));

// Sección en inglés (/en/): qué página en español tiene su versión en inglés (para el hreflang de las dos).
const EN = require('../src/en');
const EN_PAIRS = EN.pairs({ FER_YEARS });
const ALTS = {}; // ruta → grupo hreflang final (la versión en inglés copia el de su página en español)

const pages = [];
const sitemap = [];
const ogList = [];

// ── Afiliados: una oferta por tipo de página y país (src/data/afiliados.js) ──
const AFF = require('../src/data/afiliados');
function offerFor(fam, cc, p) {
  const rule = AFF.RULES[fam];
  const ov = OVERRIDES[p] && OVERRIDES[p].aff;
  if (!rule || ov === false) return { prog: null, html: '' };
  const y = FAB.yearOf(p) || FOCUS;
  const lugar = cc && C[cc] ? C[cc].en : '';
  const make = (k) => {
    const o = ov || rule(k);
    if (!o) return null;
    const link = (CFG.affiliateLinks || {})[o.prog];
    const url = !link ? '' : o.q ? `${AFF.AMAZON_HOST[o.prog]}/s?k=${encodeURIComponent(o.q.replace('{y}', y))}&tag=${encodeURIComponent(link)}` : link;
    return { prog: o.prog, label: o.label.replace('{y}', y).replace(' {lugar}', lugar ? ' ' + lugar : ''), cta: o.cta, url };
  };
  const main = make(cc || CFG.defaultCountry);
  const vars = {};
  for (const k of cc ? [cc] : LIVE_CCS) { const v = make(k); if (v && v.url) vars[k] = v; }
  const first = (main && main.url && main) || Object.values(vars)[0];
  if (!first) return { prog: main && main.prog, html: '' };
  return { prog: main && main.prog, html: `<aside class="promo noprint" data-aff="${esc(first.prog)}"${cc ? '' : ` data-affv='${esc(JSON.stringify(vars))}'`}><div><small>Patrocinado</small><b>${esc(first.label)}</b></div><a class="btn main sm" href="${esc(first.url)}" rel="sponsored noopener" target="_blank">${esc(first.cta)}</a></aside>` };
}

// SEO: Google corta los títulos hacia los 60 caracteres y las descripciones hacia los 160.
// Un título puede venir como lista de variantes (de la más completa a la más corta): se usa la primera que quepa.
function fitTitle(t, max = 60) {
  if (!Array.isArray(t)) return t;
  const v = t.filter(Boolean);
  return v.find((x) => x.length <= max) || v.reduce((a, b) => (b.length < a.length ? b : a));
}
// Descripción: se cortan frases enteras del final hasta que quepa (la respuesta siempre va en la primera).
function fitDesc(d, max = 160) {
  if (Array.isArray(d)) { const v = d.filter(Boolean); d = v.find((x) => x.length <= max) || v[v.length - 1]; }
  if (!d || d.length <= max) return d;
  const parts = d.split(/(?<=[.!?])\s+(?=[¿¡A-ZÁÉÍÓÚÑ0-9])/);
  let out = '';
  for (const x of parts) { const t = out ? `${out} ${x}` : x; if (t.length > max) break; out = t; }
  if (out.length >= 70) return out;
  const cut = d.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '') + '…';
}

function emit(p, fn, opts = {}) {
  const ctx = { path: p, L: opts.abs ? (to) => to : (to) => U.relTo(p, to), v: VERSION, tzMap, names, slugs, nextYear: FOCUS, buildYear: BY, live, liveCcs: LIVE_CCS };
  const params = fn(ctx);
  params.title = fitTitle(params.title);
  params.description = fitDesc(params.description);
  const ov = OVERRIDES[p];
  if (ov) { if (ov.title) params.title = ov.title; if (ov.description) params.description = ov.description; if (ov.nota && params.body) { const n = `<div class="box nota"><p>${esc(ov.nota)}</p></div>`; params.body = params.body.includes('<section class="faq') ? params.body.replace('<section class="faq', n + '<section class="faq') : params.body + `<div class="wrap">${n}</div>`; } }
  // hreflang: si esta página (o su grupo de países) tiene versión en inglés, se enlaza como en-US.
  if (params.lang !== 'en') {
    const enAlt = EN_PAIRS[p] || (params.alternates || []).map(([, h]) => EN_PAIRS[h]).find(Boolean);
    if (enAlt) {
      const alts = params.alternates && params.alternates.length ? [...params.alternates] : [[params.cc ? C[params.cc].locale : 'es', p], ['x-default', p]];
      if (!alts.some(([hl]) => hl === 'en-US')) alts.push(['en-US', enAlt]);
      params.alternates = alts;
    }
  }
  ALTS[p] = params.alternates || [];
  const fam = FAB.famOf(p);
  const off = offerFor(fam, params.cc || FAB.ccOf(p), p);
  if (off.html && params.body) params.body = params.body.includes('<section class="faq') ? params.body.replace('<section class="faq', off.html + '<section class="faq') : params.body + `<div class="wrap">${off.html}</div>`;
  const html = U.layout({ ctx, ...params });
  pages.push({ p, html, fam, lang: params.lang || 'es', cc: params.cc || FAB.ccOf(p), title: params.title, description: params.description, noindex: !!params.noindex, pri: opts.pri || 0.6, date: opts.date || null, og: params.og || null, aff: off.prog || null });
  const isLive = live(p);
  if (!params.noindex && !opts.nositemap && isLive) sitemap.push({ loc: p, pri: opts.pri || 0.6, freq: opts.freq || 'weekly' });
  if (params.og && params.ogSpec && isLive) ogList.push({ key: params.og, ...params.ogSpec, ...(params.lang === 'en' ? { lang: 'en' } : {}) });
}

// ── utilidades de texto ──
const plural = (n, s, p) => `${n} ${n === 1 ? s : p || s + 's'}`;
const dayName = (d) => D.DAYS[D.weekday(d)];
const ld = (d) => D.longDate(d);
const sd = (d) => D.shortDate(d);
const year = (d) => D.year(d);
const firstFuture = (list) => list.find((h) => h.date >= TODAY) || list[list.length - 1];
const isOffType = (t) => H.OFF_TYPES.has(t);
const restWord = (cc) => C[cc].one || 'feriado';
const holidayUrl = (cc, id) => `/${cc}/${id}/`;
const yearUrl = (cc, y, region) => region ? `/${cc}/${C[cc].slug}-${y}/${region}/` : `/${cc}/${C[cc].slug}-${y}/`;
const bridgeUrl = (cc, y, region) => region ? `/${cc}/${C[cc].bridgeSlug}-${y}/${region}/` : `/${cc}/${C[cc].bridgeSlug}-${y}/`;
const calUrl = (cc, y, m) => m ? `/${cc}/calendario-${y}/${D.monthName(m)}/` : `/${cc}/calendario-${y}/`;
const icsUrl = (cc, y, region) => region ? `/${cc}/${C[cc].slug}-${y}-${region}.ics` : `/${cc}/${C[cc].slug}-${y}.ics`;

// Ocurrencias (para la cuenta regresiva) de un feriado por id, varios años.
function occurrencesOf(cc, id, from = BY, n = 6) {
  const out = [];
  for (let y = from; y < from + n; y++) for (const h of H.getHolidays(cc, y)) if (h.id === id) out.push(h);
  return out;
}
// ¿Forma parte de un fin de semana largo? devuelve el bloque o null.
function blockOf(cc, date, region) {
  const y = year(date);
  return H.longWeekends(cc, y, region).find((b) => b.start <= date && date <= b.end) || null;
}
// Feriados con página de detalle.
function detailHolidays(cc) {
  const ids = new Map();
  for (const y of [BY, BY + 1]) for (const h of H.getHolidays(cc, y)) if (h.countdown !== false && !ids.has(h.id) && !/^turistico|^no-laborable-|^cierre-/.test(h.id)) ids.set(h.id, h);
  return [...ids.values()];
}
const DETAIL = Object.fromEntries(CCS.map((k) => [k, new Set(detailHolidays(k).map((h) => h.id))]));
const linkH = (cc) => (h) => (DETAIL[cc].has(h.id) ? holidayUrl(cc, h.id) : null);

// Próximos días libres (sin observancias) para los contadores.
function nextOff(cc, n = 8) {
  return H.upcoming(cc, TODAY, 40).filter((h) => h.type !== 'observancia' && h.type !== 'regional').slice(0, n);
}
const jsHol = (h, cc) => ({ d: h.date, n: h.short || h.name, u: DETAIL[cc].has(h.id) ? holidayUrl(cc, h.id) : null, t: h.type });

// Fines de semana largos futuros (desde hoy) de varios años.
function upcomingBridges(cc, n = 3) {
  return uniq([BY, BY + 1]).flatMap((y) => H.longWeekends(cc, y)).filter((b) => b.end >= TODAY).filter((b, i, a) => a.findIndex((x) => x.start === b.start) === i).slice(0, n);
}

function bridgeCard(ctx, cc, b, extra = '') {
  const off = new Set();
  for (let d = b.start; d <= b.end; d = D.addDays(d, 1)) if (b.holidays.some((h) => h.date === d)) off.add(d);
  const names = uniq(b.holidays.map((h) => h.short || h.name)).join(' y ');
  return `<div class="card" data-end="${b.end}"><div class="n">${b.days}<small>días</small></div><h3>${esc(names)}</h3><p>Del ${dayName(b.start)} ${sd(b.start)} al ${dayName(b.end)} ${sd(b.end)}${year(b.end) !== year(b.start) ? ` de ${year(b.end)}` : ''}</p>${U.strip(b.start, b.end, off)}<p data-rel="${b.start}"></p>${extra}</div>`;
}

function planCard(p) {
  const off = new Set();
  for (const h of p.holidays) off.add(h.date);
  const take = new Set(p.take);
  const takeTxt = p.take.map((d) => `${dayName(d)} ${D.day(d)}`).join(', ');
  const names = uniq(p.holidays.map((h) => h.short || h.name)).join(' y ');
  return `<div class="card" data-end="${p.end}"><div class="n">${p.days}<small>días libres</small></div><h3>${esc(names)}</h3><p class="take">Pide ${plural(p.cost, 'día', 'días')}: ${esc(takeTxt)} de ${D.monthName(D.month(p.take[0]))}</p><p>Descansas del ${dayName(p.start)} ${sd(p.start)} al ${dayName(p.end)} ${sd(p.end)}</p>${U.strip(p.start, p.end, off, take)}</div>`;
}

// ═══════════════════════════════ PORTADA ═══════════════════════════════
emit('/', (ctx) => {
  const cc0 = CFG.defaultCountry;
  const next = Object.fromEntries(LIVE_CCS.map((k) => [k, nextOff(k, 6).map((h) => jsHol(h, k))]));
  const h0 = nextOff(cc0, 1)[0];
  const evTiles = [
    ['Navidad', '/cuanto-falta-para-navidad/', null, 'navidad'], ['Año Nuevo', '/cuanto-falta-para-ano-nuevo/', null, 'ano-nuevo'], ['Día de Reyes', '/cuanto-falta-para-reyes-magos/', null, 'reyes'],
    ['San Valentín', '/cuanto-falta-para-san-valentin/', null, 'san-valentin'], ['Semana Santa', '/cuanto-falta-para-semana-santa/', null, 'semana-santa'], ['Día de las Madres', '/cuanto-falta-para-el-dia-de-las-madres/', 'Fecha según tu país'],
    ['El verano', '/cuanto-falta-para-el-verano/', 'Según tu hemisferio'], ['Mi cumpleaños', '/cuanto-falta-para-mi-cumpleanos/', 'Calcúlalo en 2 segundos'], ['Crea tu cuenta regresiva', '/cuenta-regresiva/', 'Boda, viaje, graduación…'],
  ];
  const evDates = Object.fromEntries(EVENTS.filter((e) => e.at).map((e) => [e.id, nextEventDate(e)]));
  const f = U.faq([
    ['¿Cuál es el próximo feriado?', `Depende de tu país. Arriba ves la cuenta regresiva del próximo feriado en el país que detectamos por tu zona horaria; puedes cambiarlo en el selector de países.`],
    ['¿De dónde salen las fechas?', 'De las leyes y boletines oficiales de cada país (Ley Federal del Trabajo en México, Ley Emiliani en Colombia, Ley 27.399 en Argentina, BOE en España, entre otras). Cada página enlaza a sus fuentes.'],
    ['¿Puedo añadir los feriados a mi calendario del celular?', 'Sí. En la página de feriados de tu país hay un botón "Añadir a mi calendario" que funciona con Google Calendar, iPhone y Outlook.'],
    ['¿Tengo que registrarme?', 'No. Todo es gratis y sin registro. Tus cuentas regresivas personales se guardan sólo en tu navegador.'],
  ]);
  return {
    title: [`¿Cuánto falta para el próximo feriado? Calendario ${FOCUS}`],
    description: `Cuenta regresiva en vivo para el próximo feriado o puente en México, Colombia, Argentina, España, Chile, Perú y EE. UU. Días festivos ${FOCUS}, calendario y cuántos días faltan para Navidad.`,
    og: 'home', ogSpec: { title: '¿Cuánto falta para el próximo feriado?', sub: 'Cuentas regresivas y días festivos de tu país', date: h0.date },
    alternates: LIVE_CCS.map((k) => [C[k].locale, `/${k}/`]).concat([['x-default', '/']]),
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: CFG.name, url: CFG.domain + '/', inLanguage: 'es' }, f.ld],
    data: { kind: 'home', next, def: cc0 },
    body: `<section class="hero"><div class="wrap hero-grid"><div>
<p class="eyebrow" id="h-eyebrow">Próximo ${esc(C[cc0].one)} ${esc(C[cc0].en)}</p>
<h1 id="h-title">${esc(h0.short || h0.name)}</h1>
<p class="when" id="h-when">${esc(D.cap(ld(h0.date)))}</p>
${U.countdown({ occ: [h0.date], label: 'Tiempo para el próximo feriado', todayText: '¡Hoy es feriado!' })}
<div class="btns"><a class="btn main" id="h-link" href="${ctx.L(yearUrl(cc0, FOCUS))}">Ver todos los ${esc(C[cc0].word)} ${FOCUS}</a><a class="btn" id="h-bridge" href="${ctx.L(bridgeUrl(cc0, FOCUS))}">${esc(C[cc0].Bridge)} ${FOCUS}</a></div>
</div>${U.leaf(h0.date, h0.short || h0.name)}</div></section>
<div class="wrap">
<section class="sec"><h2>Elige tu país</h2><div class="countries">${LIVE_CCS.map((k) => { const h = nextOff(k, 1)[0]; return `<a href="${ctx.L(`/${k}/`)}" data-cc-link="${k}"><span><span class="cc">${k}</span> ${esc(C[k].name)}</span><small>${esc(h.short || h.name)} · <span data-rel="${h.date}">${esc(sd(h.date))}</span></small></a>`; }).join('')}</div></section>
${U.ad('top')}
<section class="sec"><h2>Cuentas regresivas más buscadas</h2>${U.tiles(ctx, evTiles.map(([n, h, sub, id]) => [n, h, sub || (id && evDates[id] ? D.cap(sd(evDates[id])) : ''), id && evDates[id] ? `<span data-rel="${evDates[id]}"></span>` : '→']))}</section>
<section class="sec"><h2>Crea tu propia cuenta regresiva</h2><p class="lead">Para tu boda, tus vacaciones, la graduación o el día que llega el bebé. Te damos un enlace para compartir por WhatsApp.</p>
<form class="form" action="${ctx.L('/cuenta-regresiva/')}" method="get"><div class="row"><label>¿Qué esperas?<input name="e" maxlength="60" placeholder="Mis vacaciones" required></label><label>Fecha<input name="f" type="date" required></label></div><button class="btn main" type="submit">Crear cuenta regresiva</button></form></section>
<section class="sec prose"><h2>Fechas oficiales, en vivo y sin registro</h2><p>${esc(CFG.name)} calcula los feriados de cada país a partir de su ley (los que se trasladan a lunes, los que dependen de la Semana Santa, los decretos de cada año) y los compara con los boletines oficiales. La cuenta regresiva corre en tu propio dispositivo, segundo a segundo, con tu hora local.</p></section>
${f.html}
</div>`,
  };
}, { pri: 1, freq: 'daily' });

// ═══════════════════════════════ HUB POR PAÍS ═══════════════════════════════
for (const cc of CCS) {
  const c = C[cc];
  emit(`/${cc}/`, (ctx) => {
    const nx = nextOff(cc, 8);
    const h0 = nx[0];
    const br = upcomingBridges(cc, 3);
    const evs = countryEvents(cc);
    const f = U.faq([
      [`¿Cuál es el próximo ${c.one} ${c.en}?`, `El próximo ${c.one} es ${h0.name}, el ${ld(h0.date)}.`],
      [`¿Cuántos ${c.word} hay en ${FOCUS} ${c.en}?`, `${D.cap(c.en)} hay ${H.getHolidays(cc, FOCUS).filter((h) => h.type === 'feriado' || h.type === 'especial').length} ${c.word} nacionales en ${FOCUS}. Consulta la lista completa con sus fechas y los ${c.bridge}.`],
      [`¿Cuándo es el próximo ${c.bridgeOne}?`, br[0] ? `El próximo ${c.bridgeOne} es del ${dayName(br[0].start)} ${sd(br[0].start)} al ${dayName(br[0].end)} ${sd(br[0].end)}: ${br[0].days} días seguidos de descanso.` : `Consulta la página de ${c.bridge}.`],
    ]);
    return {
      cc, title: [`${c.Word} ${c.en}: próximo ${c.one} y calendario ${FOCUS}`, `Próximo ${c.one} ${c.en} y calendario ${FOCUS}`, `${c.Word} ${FOCUS} ${c.en}: próximo ${c.one}`, `Próximo ${c.one} ${c.en}`],
      description: [`¿Cuándo es el próximo ${c.one} ${c.en}? Cuenta regresiva en vivo, lista oficial de ${c.word} ${FOCUS}, ${c.bridge} y calendario para imprimir.`, `¿Cuándo es el próximo ${c.one} ${c.en}? Cuenta regresiva en vivo, lista oficial ${FOCUS}, ${c.bridge} y calendario.`, `¿Cuándo es el próximo ${c.one} ${c.en}? Cuenta regresiva en vivo, lista oficial ${FOCUS} y calendario para imprimir.`],
      og: `${cc}`, ogSpec: { title: `${c.Word} ${c.en}`, sub: `Próximo ${c.one}, ${c.bridge} y calendario ${FOCUS}`, date: h0.date },
      alternates: LIVE_CCS.map((k) => [C[k].locale, `/${k}/`]).concat([['x-default', '/']]),
      crumbs: [['Inicio', '/'], [c.name, `/${cc}/`]], jsonld: [f.ld],
      data: { kind: 'next', list: nx.map((h) => jsHol(h, cc)) },
      body: `<section class="hero"><div class="wrap hero-grid"><div>
<p class="eyebrow">Próximo ${esc(c.one)} ${esc(c.en)}</p>
<h1><span id="n-title">${esc(h0.short || h0.name)}</span></h1>
<p class="when" id="n-when">${esc(D.cap(ld(h0.date)))}</p>
${U.countdown({ occ: [h0.date], todayText: `¡Hoy es ${c.one}!` })}
${U.share({ text: `Faltan {d} días para el próximo ${c.one} ${c.en} 🗓️`, url: `${CFG.domain}/${cc}/proximo-feriado/` })}
</div>${U.leaf(h0.date, h0.short || h0.name)}</div></section>
<div class="wrap">
<section class="sec"><h2>Los próximos ${esc(c.word)}</h2>${U.holidayList(ctx, cc, nx, linkH(cc))}
<div class="btns"><a class="btn main" href="${ctx.L(yearUrl(cc, FOCUS))}">${esc(c.Word)} ${FOCUS} completos</a>${FER_YEARS.filter((y) => y !== FOCUS).map((y) => `<a class="btn" href="${ctx.L(yearUrl(cc, y))}">${esc(c.Word)} ${y}</a>`).join('')}<a class="btn" href="${ctx.L(`/${cc}/proximo-feriado/`)}">Próximo ${esc(c.one)}</a></div></section>
${U.ad('top')}
${br.length ? `<section class="sec"><h2>Próximos ${esc(c.bridge)}</h2><div class="cards">${br.map((b) => bridgeCard(ctx, cc, b)).join('')}</div><a class="btn" href="${ctx.L(bridgeUrl(cc, FOCUS))}">Todos los ${esc(c.bridge)} ${FOCUS} y cómo aprovecharlos</a></section>` : ''}
${U.travel(cc)}
<section class="sec"><h2>Más ${esc(c.en)}</h2>${U.tiles(ctx, [
  [`Calendario ${FOCUS}`, calUrl(cc, FOCUS), `Con ${c.word}, para imprimir`],
  ...(cc === 'es' && c.regions ? [[`Festivos ${FOCUS} por comunidad`, `/${cc}/${c.slug}-${FOCUS}/#comunidades`, '19 comunidades y ciudades']] : []),
  ...(c.school ? [[c.school.name, `/${cc}/${c.school.slug}/`, 'Puentes y vacaciones escolares']] : []),
  ...evs.map((e) => [e.t, e.u, e.sub, e.d ? `<span data-rel="${e.d}"></span>` : '→']),
])}</section>
<section class="sec prose"><h2>Cómo funcionan los ${esc(c.word)} ${esc(c.en)}</h2><p>${esc(c.note)}</p><p class="mute small">Base legal: ${esc(c.law)}.</p></section>
${f.html}
${U.sources(c.sources)}
</div>`,
    };
  }, { pri: 0.9, freq: 'daily' });
}

// Eventos con página propia en un país (para enlazar desde el hub).
function countryEvents(cc) {
  const out = [];
  for (const e of EVENTS) {
    if (e.payday) { const p = C[cc].payday; if (p) out.push({ t: `¿Cuánto falta para ${p.name}?`, u: `/${cc}/cuanto-falta-para-${paySlug(p)}/`, sub: p.title, d: paydayDates(cc)[0] }); continue; }
    if (e.byCountry && e.byCountry[cc]) out.push({ t: `${e.Title || e.title}`, u: `/${cc}/cuanto-falta-para-${e.slug}/`, sub: e.byCountry[cc].rule, d: countryEventDates(e, cc).find((x) => x.slice(0, 10) >= TODAY) });
  }
  return out;
}

// ═══════════════════════════ FERIADOS DE UN AÑO ═══════════════════════════
function yearPage(cc, y, region) {
  const c = C[cc];
  const r = region ? c.regions[region] : null;
  const where = r ? `en ${r.name}` : c.en;
  emit(yearUrl(cc, y, region), (ctx) => {
    const list = H.getHolidays(cc, y, region);
    const nat = list.filter((h) => h.type === 'feriado' || h.type === 'especial' || (region && h.type === 'regional'));
    // Uruguay distingue los feriados no laborables pagos (los que se descansan) de los feriados laborables (Carnaval, Turismo…).
    // Puerto Rico: los federales (feriado) y los que sólo cierra el Gobierno de Puerto Rico (no-laborable).
    const natWord = cc === 'uy' ? 'feriados no laborables pagos' : cc === 'pr' ? 'días feriados federales' : c.word;
    const labN = list.filter((h) => h.type === 'no-laborable').length;
    const labNote = !labN ? '' : cc === 'uy' ? ` Además hay ${labN} días de feriado laborable (Reyes, Carnaval, Turismo y otros): en la actividad privada se trabajan.` : cc === 'pr' ? ` Además, el Gobierno de Puerto Rico cierra ${labN} días feriados propios (Reyes, Ciudadanía Americana, Constitución y otros).` : '';
    const wk = nat.filter((h) => H.isWeekend(h.date));
    const lw = H.longWeekends(cc, y, region);
    const months = Array.from({ length: 12 }, (_, i) => U.monthGrid(y, i + 1, list, { href: ctx.L(calUrl(cc, y, i + 1)) })).join('');
    const pend = (c.pendingYear && c.pendingYear[y]) || '';
    const pendH = list.filter((h) => { const src = c.holidays.find((x) => x.id === h.id); return src && src.pending && src.pending[y]; }).map((h) => `${h.short}: ${c.holidays.find((x) => x.id === h.id).pending[y]}`);
    const nxt = list.find((h) => h.date >= TODAY && h.type !== 'observancia');
    // c.work: respuesta propia del país (con su artículo de ley). Sin ella, un texto prudente: el de EE. UU. no sirve para otros países.
    const work = c.work || (cc === 'mx' ? 'Si trabajas un día de descanso obligatorio, la Ley Federal del Trabajo te da derecho a un salario doble adicional al de ese día (en total, salario triple).' : cc === 'co' ? 'El trabajo en festivo se paga con un recargo del 75% sobre el valor ordinario (o se compensa con un día de descanso), según el Código Sustantivo del Trabajo.' : cc === 'ar' ? 'Si trabajas un feriado nacional, la Ley de Contrato de Trabajo establece que se paga doble. En los días no laborables decide el empleador y se paga simple.' : cc === 'es' ? 'Si trabajas un festivo, el convenio colectivo fija la compensación: descanso en otro día o un recargo en la nómina.' : cc === 'cl' ? 'En los feriados irrenunciables los trabajadores del comercio no pueden trabajar (salvo excepciones legales); en el resto, el trabajo en feriado se paga con recargo o se compensa.' : cc === 'pe' ? 'Si trabajas en feriado sin descanso sustitutorio, te corresponde una sobretasa del 100% además de tu remuneración.' : cc === 'us' ? 'Las empresas privadas no están obligadas a dar libres los feriados federales ni a pagarlos con recargo, salvo que su contrato o política lo indique.' : `Depende de la ley laboral ${c.de} y de tu contrato: por lo general, trabajar un ${c.one} da derecho a un pago con recargo o a un día de descanso compensatorio. Para tu caso concreto, consulta al Ministerio de Trabajo.`);
    const f = U.faq([
      [`¿Cuántos ${c.word} hay en ${y} ${where}?`, `Hay ${nat.length} ${natWord}${r ? ' (sin contar las 2 fiestas locales de cada municipio)' : cc === 'uy' || cc === 'pr' ? '' : ' nacionales'}.${labNote} ${wk.length ? `${plural(wk.length, 'cae', 'caen')} en sábado o domingo: ${wk.map((h) => h.short).join(', ')}.` : 'Ninguno cae en fin de semana.'}`],
      [`¿Cuántos ${c.bridge} hay en ${y}?`, `${D.cap(where)} hay ${plural(lw.length, c.bridgeOne, c.bridge)} en ${y}, contando bloques de tres o más días seguidos de descanso.`],
      ...(nxt ? [[`¿Cuál es el próximo ${c.one}?`, `${nxt.name}, el ${ld(nxt.date)}.`]] : []),
      [`¿Qué pasa si trabajo un ${c.one}?`, work],
    ]);
    const regionTiles = !r && c.regions && Object.values(c.regions).some((x) => x.years[y]) ? `<section class="sec" id="comunidades"><h2>Festivos ${y} por comunidad autónoma</h2>${U.tiles(ctx, Object.entries(c.regions).filter(([, x]) => x.years[y]).map(([k, x]) => [x.name, yearUrl(cc, y, k), x.years[y].map((e) => e.name.split(' (')[0]).slice(0, 3).join(', ')]))}</section>` : '';
    return {
      cc, title: r ? [`Festivos ${y} en ${r.name}: calendario laboral oficial y puentes`, `Festivos ${y} en ${r.name}: calendario laboral y puentes`, `Festivos ${y} en ${r.name}: calendario laboral`, `Festivos ${y} ${r.name}`] : [`${c.Word} ${y} ${c.en}: lista oficial y ${c.bridge}`, `${c.Word} ${y} ${c.en}: lista oficial y puentes`, `${c.Word} ${y} ${c.en}: lista oficial`, `${c.Word} ${y} ${c.en}`],
      description: r ? `Calendario laboral ${y} de ${r.name}: los 12 festivos del BOE con fechas, puentes y cuenta regresiva. Añádelos a tu calendario del móvil.` : cc === 'uy' ? `Feriados ${y} en Uruguay: los ${nat.length} no laborables pagos, Carnaval, Turismo y los demás feriados laborables, con fechas oficiales y fines de semana largos.` : cc === 'pr' ? `Días feriados ${y} en Puerto Rico: los ${nat.length} federales y los ${labN} del Gobierno de Puerto Rico, con fechas oficiales, fines de semana largos y calendario.` : [`Los ${nat.length} ${c.word} ${y} ${c.en} con sus fechas oficiales, cuáles se trasladan, los ${c.bridge} y calendario para imprimir o añadir al celular.`, `Los ${nat.length} ${c.word} ${y} ${c.en} con sus fechas oficiales, cuáles se trasladan, los ${c.bridge} y calendario para imprimir.`, `Los ${nat.length} ${c.word} ${y} ${c.en} con sus fechas oficiales, los ${c.bridge} y calendario para imprimir.`],
      og: r ? `${cc}-${y}-${region}` : `${cc}-${y}`, ogSpec: { title: r ? `Festivos ${y} · ${r.name}` : `${c.Word} ${y}`, sub: r ? 'Calendario laboral oficial' : `${c.name} · lista oficial y ${c.bridge}`, date: nat[0] && nat[0].date },
      alternates: r ? [] : CCS.filter((k) => true).map((k) => [C[k].locale, yearUrl(k, y)]),
      crumbs: [['Inicio', '/'], [c.name, `/${cc}/`], [`${c.Word} ${y}`, yearUrl(cc, y)], ...(r ? [[r.name, yearUrl(cc, y, region)]] : [])],
      jsonld: [f.ld, { '@context': 'https://schema.org', '@type': 'ItemList', name: `${c.Word} ${y} ${where}`, itemListElement: nat.map((h, i) => ({ '@type': 'ListItem', position: i + 1, name: `${h.name} (${h.date})` })) }],
      body: `<section class="hero"><div class="wrap"><p class="eyebrow">Calendario oficial ${esc(where)}</p><h1>${r ? `Festivos ${y} en ${esc(r.name)}` : `${esc(c.Word)} ${y} ${esc(c.en)}`}</h1>
<p class="lead">${D.cap(where)} hay <b>${nat.length} ${esc(natWord)}</b> en ${y}${wk.length ? `, de los que ${wk.length === 1 ? 'uno cae' : `${wk.length} caen`} en fin de semana` : ''}, y <b>${plural(lw.length, esc(c.bridgeOne), esc(c.bridge))}</b>.${nxt ? ` El próximo es <b>${esc(nxt.name)}</b>, el ${esc(ld(nxt.date))}.` : ''}${esc(labNote)}</p>
<div class="btns"><a class="btn main" href="${ctx.L(icsUrl(cc, y, region))}" download>${U.ICONS.cal}Añadir a mi calendario</a><button class="btn" type="button" data-print>${U.ICONS.print}Imprimir</button><a class="btn" href="${ctx.L(bridgeUrl(cc, y, region))}">${esc(c.Bridge)} ${y}</a></div>
</div></section>
<div class="wrap">
${pend || pendH.length || (r && r.note) ? `<div class="note">${[pend, ...pendH, r && r.note].filter(Boolean).map(esc).join('<br>')}</div>` : ''}
${r ? `<p class="mute">Además de estos festivos, cada ayuntamiento fija <b>2 fiestas locales</b>, que publica el boletín oficial de tu provincia o comunidad.</p>` : ''}
${U.holidayList(ctx, cc, list, linkH(cc))}
${U.share({ text: `${c.Word} ${y} ${where}: ${nat.length} ${c.word} y ${lw.length} ${lw.length === 1 ? c.bridgeOne : c.bridge}`, url: CFG.domain + yearUrl(cc, y, region) })}
${U.ad('middle')}
${regionTiles}
<section class="sec"><h2>Calendario ${y} con ${esc(c.word)}</h2>${U.legend(cc)}<div class="year">${months}</div><a class="btn" href="${ctx.L(calUrl(cc, y))}">Calendario ${y} para imprimir</a></section>
${lw.length ? `<section class="sec"><h2>${esc(c.Bridge)} ${y}</h2><div class="cards">${lw.map((b) => bridgeCard(ctx, cc, b)).join('')}</div><a class="btn main" href="${ctx.L(bridgeUrl(cc, y, region))}">Cómo convertirlos en vacaciones largas</a></section>` : ''}
${U.travel(cc)}
<section class="sec prose"><h2>Así funcionan los ${esc(c.word)} ${esc(c.en)}</h2><p>${esc(c.note)}</p><p class="mute small">Base legal: ${esc(c.law)}.</p></section>
${f.html}
${U.sources(r ? [c.regionsSource, ...c.sources] : c.sources, `Última verificación: ${ld(TODAY)}.`)}
</div>`,
    };
  }, { pri: y === FOCUS ? 0.9 : 0.7 });
}
for (const cc of CCS) for (const y of FER_YEARS) {
  yearPage(cc, y);
  if (C[cc].regions) for (const [k, r] of Object.entries(C[cc].regions)) if (r.years[y]) yearPage(cc, y, k);
}

// ═══════════════════════════ PUENTES / FINES DE SEMANA LARGOS ═══════════════════════════
function bridgePage(cc, y, region) {
  const c = C[cc];
  const r = region ? c.regions[region] : null;
  const where = r ? `en ${r.name}` : c.en;
  emit(bridgeUrl(cc, y, region), (ctx) => {
    const lw = H.longWeekends(cc, y, region);
    const plan = H.vacationPlan(cc, y, region);
    const cost = plan.reduce((s, p) => s + p.cost, 0);
    const total = plan.reduce((s, p) => s + p.days, 0);
    const best = plan.slice().sort((a, b) => b.ratio - a.ratio || b.days - a.days)[0];
    const sch = c.school && cc === 'mx' ? c.school : null;
    const f = U.faq([
      [`¿Cuántos ${c.bridge} hay en ${y}?`, `${D.cap(where)} hay ${plural(lw.length, c.bridgeOne, c.bridge)} en ${y} sin pedir días de vacaciones.`],
      ...(best ? [[`¿Cuál es el mejor ${c.bridgeOne} de ${y}?`, `Pidiendo ${plural(best.cost, 'día', 'días')} (${best.take.map((d) => `${dayName(d)} ${sd(d)}`).join(', ')}) descansas ${best.days} días seguidos, del ${sd(best.start)} al ${sd(best.end)}.`]] : []),
      [`¿Cómo se calcula un ${c.bridgeOne}?`, `Juntamos fines de semana y ${c.word} oficiales. Un bloque de tres o más días libres seguidos es un ${c.bridgeOne}. Las recomendaciones de vacaciones buscan los días laborables que, si los pides, unen un ${c.one} con el fin de semana.`],
    ]);
    return {
      cc, title: r ? [`Puentes ${y} en ${r.name}: fechas y cómo aprovecharlos`, `Puentes ${y} en ${r.name}: todas las fechas`, `Puentes ${y} ${r.name}`] : [`${c.Bridge} ${y} ${c.en}: fechas y cómo aprovecharlos`, `${c.Bridge} ${y} ${c.en}: todas las fechas`, `${c.Bridge} ${y} ${c.en}`],
      description: `${D.cap(where)} hay ${lw.length} ${lw.length === 1 ? c.bridgeOne : c.bridge} en ${y}. Con ${cost} días de vacaciones bien elegidos puedes descansar ${total} días. Fechas, calendario y trucos.`,
      og: r ? `${cc}-puentes-${y}-${region}` : `${cc}-puentes-${y}`, ogSpec: { title: `${r ? 'Puentes' : c.Bridge} ${y}`, sub: `${r ? r.name : c.name} · ${lw.length} ${lw.length === 1 ? c.bridgeOne : c.bridge}`, date: lw[0] && lw[0].start },
      alternates: r ? [] : CCS.map((k) => [C[k].locale, bridgeUrl(k, y)]),
      crumbs: [['Inicio', '/'], [c.name, `/${cc}/`], [`${c.Bridge} ${y}`, bridgeUrl(cc, y)], ...(r ? [[r.name, bridgeUrl(cc, y, region)]] : [])], jsonld: [f.ld],
      body: `<section class="hero"><div class="wrap"><p class="eyebrow">${esc(r ? r.name : c.name)} · ${y}</p><h1>${r ? 'Puentes' : esc(c.Bridge)} ${y} ${esc(where)}</h1>
<p class="lead">Hay <b>${plural(lw.length, esc(c.bridgeOne), esc(c.bridge))}</b> sin pedir vacaciones. Y si pides <b>${plural(cost, 'día', 'días')}</b> en las fechas justas, sumas <b>${total} días de descanso</b>.</p>
${U.share({ text: `${D.cap(where)} hay ${lw.length} ${lw.length === 1 ? c.bridgeOne : c.bridge} en ${y} y con ${cost} días de vacaciones descansas ${total} 🏖️`, url: CFG.domain + bridgeUrl(cc, y, region) })}
</div></section>
<div class="wrap">
<section class="sec"><h2>${esc(r ? 'Puentes' : c.Bridge)} ${y} sin pedir vacaciones</h2>${U.legend(cc)}<div class="cards">${lw.map((b) => bridgeCard(ctx, cc, b)).join('') || '<p>No hay bloques de tres o más días este año.</p>'}</div></section>
${U.travel(cc)}
${U.ad('middle')}
<section class="sec"><h2>Cómo convertir ${cost} días de vacaciones en ${total} días libres</h2><p class="lead">Pide estos días (en verde) y une cada ${esc(c.one)} con el fin de semana.</p><div class="cards">${plan.map(planCard).join('')}</div></section>
${sch ? `<section class="sec"><h2>Puentes escolares SEP</h2><p>Los niños tienen además días sin clases por Consejo Técnico Escolar y suspensiones oficiales. Consulta el <a href="${ctx.L(`/${cc}/${sch.slug}/`)}">${esc(sch.name)}</a>.</p></section>` : ''}
${!r && c.regions && Object.values(c.regions).some((x) => x.years[y]) ? `<section class="sec"><h2>Puentes ${y} por comunidad</h2><p>Cada comunidad tiene festivos distintos, así que sus puentes cambian.</p>${U.tiles(ctx, Object.entries(c.regions).filter(([, x]) => x.years[y]).map(([k, x]) => [x.name, bridgeUrl(cc, y, k)]))}</section>` : ''}
<p><a class="btn" href="${ctx.L(yearUrl(cc, y, region))}">Lista completa de ${esc(c.word)} ${y}</a></p>
${f.html}
${U.sources(r ? [c.regionsSource] : c.sources)}
</div>`,
    };
  }, { pri: 0.85 });
}
for (const cc of CCS) for (const y of PLAN_YEARS) {
  bridgePage(cc, y);
  if (C[cc].regions) for (const [k, r] of Object.entries(C[cc].regions)) if (r.years[y]) bridgePage(cc, y, k);
}

// ═══════════════════════════ CALENDARIOS ═══════════════════════════
function isoWeeks(y) { const p = (x) => (x + Math.floor(x / 4) - Math.floor(x / 100) + Math.floor(x / 400)) % 7; return p(y) === 4 || p(y - 1) === 3 ? 53 : 52; }
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const UN_DAYS = require('../src/data/dias-internacionales');
const MOON = require('../src/lib/moon');
const moonCache = {};
// Datos de un mes para la página de calendario mensual (todo calculado, nada inventado).
function monthFacts(cc, y, m, list) {
  const tz = C[cc].tz[0];
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const loc = (ms) => { const o = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return { date: `${o.year}-${o.month}-${o.day}`, time: `${o.hour}:${o.minute}` }; };
  const ph = (moonCache[y] = moonCache[y] || MOON.phases(y - 1, y + 1));
  const inM = (d) => D.year(d) === y && D.month(d) === m;
  const ph2 = ph.map((x) => ({ ...x, ...loc(x.ms) })).filter((x) => inM(x.date));
  let weekendDays = 0;
  for (let d = 1; d <= D.daysInMonth(y, m); d++) if (H.isWeekend(D.iso(y, m, d))) weekendDays++;
  const isoW = (s) => { const w = (D.weekday(s) + 6) % 7; const th = D.addDays(s, 3 - w); const yy = D.year(th); return { y: yy, w: Math.floor(D.diffDays(`${yy}-01-01`, th) / 7) + 1 }; };
  const a = isoW(D.iso(y, m, 1)), b = isoW(D.iso(y, m, D.daysInMonth(y, m)));
  const weekLinks = [];
  for (let d = 1; d <= D.daysInMonth(y, m); d++) { const k = isoW(D.iso(y, m, d)); if (!weekLinks.some(([w]) => w === k.w)) weekLinks.push([k.w, `/semana-${k.w}-de-${k.y}/`]); }
  const lw = H.longWeekends(cc, y).filter((x) => inM(x.start) || inM(x.end));
  const un = Object.entries(UN_DAYS.days).filter(([k]) => /^\d\d-\d\d$/.test(k) && +k.slice(0, 2) === m).sort().map(([k, v]) => [+k.slice(3), [].concat(v)[0]]);
  const nextOff = H.getHolidays(cc, y).concat(H.getHolidays(cc, y + 1)).find((h) => h.date > D.iso(y, m, D.daysInMonth(y, m)) && H.OFF_TYPES.has(h.type)) || null;
  return { weekendDays, w1: a.w, w2: b.w, weekLinks, lw, full: ph2.filter((x) => x.phase === 'llena'), newm: ph2.filter((x) => x.phase === 'nueva'), moonUrl: `/fases-de-la-luna/${D.monthName(m)}-${y}/`, un, nextOff };
}
function workdays(cc, y, m) {
  const off = H.offMap(H.getHolidays(cc, y));
  let n = 0;
  for (let d = 1; d <= D.daysInMonth(y, m); d++) { const s = D.iso(y, m, d); if (!H.isWeekend(s) && !off.has(s)) n++; }
  return n;
}
for (const cc of CCS) for (const y of PLAN_YEARS) {
  const c = C[cc];
  emit(calUrl(cc, y), (ctx) => {
    const list = H.getHolidays(cc, y);
    const months = Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      const hs = list.filter((h) => D.month(h.date) === m && h.type !== 'observancia');
      return `<div>${U.monthGrid(y, m, list, { href: ctx.L(calUrl(cc, y, m)) })}${hs.length ? `<p class="small mute" style="margin:6px 0 0">${hs.map((h) => `<b>${D.day(h.date)}</b> ${esc(h.short)}`).join(' · ')}</p>` : ''}</div>`;
    }).join('');
    const f = U.faq([
      [`¿Qué día empieza ${y}?`, `${y} empieza en ${dayName(D.iso(y, 1, 1))} y termina en ${dayName(D.iso(y, 12, 31))}.`],
      [`¿${y} es año bisiesto?`, leap(y) ? `Sí, ${y} tiene 366 días: febrero tiene 29.` : `No, ${y} tiene 365 días. El próximo bisiesto es ${[1, 2, 3, 4].map((i) => y + i).find(leap)}.`],
      [`¿Cuántas semanas tiene ${y}?`, `${y} tiene ${isoWeeks(y)} semanas según la norma ISO 8601 (la que usan los calendarios con número de semana).`],
      [`¿Cuántos días hábiles tiene ${y} ${c.en}?`, `Descontando fines de semana y ${c.word} nacionales, ${y} tiene ${Array.from({ length: 12 }, (_, i) => workdays(cc, y, i + 1)).reduce((a, b) => a + b, 0)} días hábiles ${c.en}.`],
    ]);
    return {
      cc, title: [`Calendario ${y} ${c.de} con ${c.word} para imprimir`, `Calendario ${y} ${c.de} con ${c.word}`, `Calendario ${y} ${c.de}`],
      description: `Calendario ${y} ${c.de} con todos los ${c.word} marcados en rojo, ${c.bridge} y días hábiles por mes. Listo para imprimir o guardar en PDF.`,
      og: `${cc}-cal-${y}`, ogSpec: { title: `Calendario ${y}`, sub: `${c.name} · con ${c.word}`, date: D.iso(y, 1, 1) },
      alternates: CCS.map((k) => [C[k].locale, calUrl(k, y)]),
      crumbs: [['Inicio', '/'], [c.name, `/${cc}/`], [`Calendario ${y}`, calUrl(cc, y)]], jsonld: [f.ld],
      body: `<section class="hero"><div class="wrap"><h1>Calendario ${y} ${esc(c.de)} con ${esc(c.word)}</h1><p class="lead">Los ${esc(c.word)} están en rojo. Toca un mes para verlo en grande con los días hábiles.</p>
<div class="btns"><button class="btn main" type="button" data-print>${U.ICONS.print}Imprimir o guardar PDF</button><a class="btn" href="${ctx.L(icsUrl(cc, y))}" download>${U.ICONS.cal}Añadir ${esc(c.word)} a mi calendario</a></div></div></section>
<div class="wrap"><section class="sec">${U.legend(cc)}<div class="year">${months}</div></section>
${U.ad('middle')}
${f.html}
${U.sources(c.sources)}</div>`,
    };
  }, { pri: 0.8 });
  for (let m = 1; m <= 12; m++) {
    emit(calUrl(cc, y, m), (ctx) => {
      const list = H.getHolidays(cc, y);
      const hs = list.filter((h) => D.month(h.date) === m);
      const wd = workdays(cc, y, m);
      const mn = D.monthName(m);
      const prev = m === 1 ? null : calUrl(cc, y, m - 1);
      const next = m === 12 ? null : calUrl(cc, y, m + 1);
      const M = monthFacts(cc, y, m, list);
      const hsOff = hs.filter((h) => h.type !== 'observancia');
      const hTxt = hsOff.length ? `${plural(hsOff.length, c.one, c.word)} (${hsOff.map((h) => `${D.day(h.date)} ${h.short}`).join(', ')})` : `ningún ${c.one}`;
      const fm = U.faq([
        [`¿Cuántos días hábiles tiene ${mn} de ${y} ${c.en}?`, `${D.cap(mn)} de ${y} tiene ${wd} días hábiles ${c.en}: los días de lunes a viernes, sin contar ${c.word}. Tiene ${M.weekendDays} días de fin de semana.`],
        [`¿Hay ${c.one} en ${mn} de ${y} ${c.en}?`, hsOff.length ? `Sí: ${hsOff.map((h) => `${h.name}, el ${ld(h.date)}`).join('; ')}.` : `No, ${mn} de ${y} no tiene ${c.word} ${c.en}.${M.nextOff ? ` El siguiente es ${M.nextOff.name}, el ${ld(M.nextOff.date)}.` : ''}`],
        M.full.length ? [`¿Cuándo es la luna llena de ${mn} de ${y}?`, `${M.full.length > 1 ? `Hay dos lunas llenas: ${M.full.map((x) => `el ${sd(x.date)} a las ${x.time}`).join(' y ')}` : `El ${ld(M.full[0].date)} a las ${M.full[0].time}`} (hora ${c.de.replace(/^de /, 'de ')}).`] : null,
        [`¿Qué semanas del año son ${mn} de ${y}?`, `${D.cap(mn)} de ${y} va de la semana ${M.w1} a la semana ${M.w2} (norma ISO 8601, semanas de lunes a domingo).`],
      ].filter(Boolean));
      return {
        cc, title: [`Calendario ${mn} ${y} ${c.de}: ${c.word} y días hábiles`, `Calendario ${mn} ${y} ${c.de} con ${c.word}`, `Calendario ${mn} ${y} ${c.de}`],
        description: [`${D.cap(mn)} de ${y} ${c.en}: ${wd} días hábiles y ${hsOff.length ? hTxt : `sin ${c.word}`}. Para imprimir, con luna llena y días internacionales.`, `${D.cap(mn)} de ${y} ${c.en}: ${wd} días hábiles y ${hsOff.length ? hTxt : `sin ${c.word}`}.`, `${D.cap(mn)} de ${y} ${c.en}: ${wd} días hábiles y ${plural(hsOff.length, c.one, c.word)} (${hsOff.slice(0, 2).map((h) => `${D.day(h.date)} ${h.short}`).join(', ')} y ${hsOff.length - 2} más). Para imprimir, con luna llena.`], jsonld: [fm.ld],
        og: `${cc}-cal-${y}`, alternates: CCS.map((k) => [C[k].locale, calUrl(k, y, m)]),
        crumbs: [['Inicio', '/'], [c.name, `/${cc}/`], [`Calendario ${y}`, calUrl(cc, y)], [D.cap(mn), calUrl(cc, y, m)]],
        body: `<section class="hero"><div class="wrap"><h1>Calendario ${esc(mn)} ${y} ${esc(c.de)}</h1><p class="lead">${D.cap(mn)} de ${y} tiene <b>${D.daysInMonth(y, m)} días</b> y <b>${wd} días hábiles</b> ${esc(c.en)}${hs.filter((h) => h.type !== 'observancia').length ? `, con ${plural(hs.filter((h) => h.type !== 'observancia').length, esc(c.one), esc(c.word))}` : `, sin ${esc(c.word)}`}. Empieza en ${dayName(D.iso(y, m, 1))}.</p></div></section>
<div class="wrap"><section class="sec">${U.legend(cc)}${U.monthGrid(y, m, list, { big: true, noTitle: true })}
<div class="btns">${prev ? `<a class="btn" href="${ctx.L(prev)}">← ${esc(D.monthName(m - 1))}</a>` : ''}<a class="btn" href="${ctx.L(calUrl(cc, y))}">Año ${y} completo</a>${next ? `<a class="btn" href="${ctx.L(next)}">${esc(D.monthName(m + 1))} →</a>` : ''}<button class="btn" type="button" data-print>${U.ICONS.print}Imprimir</button></div></section>
${hs.length ? `<section class="sec"><h2>Fechas de ${esc(mn)} ${y}</h2>${U.holidayList(ctx, cc, hs, linkH(cc))}</section>` : ''}
${U.ad('middle')}
<section class="sec"><h2>${esc(D.cap(mn))} de ${y} en números</h2><ul class="facts">
<li><b>${D.daysInMonth(y, m)}</b> días: <b>${wd}</b> hábiles, <b>${M.weekendDays}</b> de fin de semana${hsOff.length ? ` y <b>${hsOff.length}</b> ${esc(hsOff.length === 1 ? c.one : c.word)}` : ''}.</li>
<li>Empieza el ${esc(dayName(D.iso(y, m, 1)))} 1 y termina el ${esc(dayName(D.iso(y, m, D.daysInMonth(y, m))))} ${D.daysInMonth(y, m)}.</li>
<li>Semanas ${M.weekLinks.map(([w, href]) => (href && ctx.live(href) ? `<a href="${ctx.L(href)}">${w}</a>` : w)).join(', ')} del año (ISO 8601).</li>
${M.lw.length ? `<li>${esc(D.cap(c.bridge))}: ${M.lw.map((b) => `del ${esc(dayName(b.start))} ${esc(sd(b.start))} al ${esc(dayName(b.end))} ${esc(sd(b.end))} (${b.days} días)`).join('; ')}.</li>` : `<li>Sin ${esc(c.bridge)} este mes.</li>`}
${M.full.length || M.newm.length ? `<li>${M.full.map((x) => `🌕 Luna llena: ${esc(sd(x.date))}, ${x.time} h`).concat(M.newm.map((x) => `🌑 Luna nueva: ${esc(sd(x.date))}, ${x.time} h`)).join(' · ')} (hora ${esc(c.de)}).${ctx.live(M.moonUrl) ? ` <a href="${ctx.L(M.moonUrl)}">Fases de la Luna de ${esc(mn)}</a>` : ''}</li>` : ''}
</ul></section>
${M.un.length ? `<section class="sec"><h2>Días internacionales de ${esc(mn)}</h2><ul class="links">${M.un.map(([d, n]) => `<li><b>${d} de ${esc(mn)}</b>: ${esc(n)}</li>`).join('')}</ul><p class="note">Fuente: <a href="${esc(UN_DAYS.source[1])}" rel="noopener">${esc(UN_DAYS.source[0])}</a>. Son jornadas de concienciación: no son ${esc(c.word)}.</p></section>` : ''}
${fm.html}</div>`,
      };
    }, { pri: 0.5, freq: 'monthly' });
  }
}

// ═══════════════════════════ PRÓXIMO FERIADO ═══════════════════════════
for (const cc of CCS) {
  const c = C[cc];
  emit(`/${cc}/proximo-feriado/`, (ctx) => {
    const nx = nextOff(cc, 12);
    const h0 = nx[0];
    const br = upcomingBridges(cc, 2);
    const f = U.faq([
      [`¿Cuándo es el próximo ${c.one} ${c.en}?`, `El próximo ${c.one} ${c.en} es ${h0.name}, el ${ld(h0.date)}. Faltan los días que marca la cuenta regresiva.`],
      [`¿Y el siguiente?`, nx[1] ? `Después viene ${nx[1].name}, el ${ld(nx[1].date)}.` : ''],
      [`¿Cuándo es el próximo ${c.bridgeOne}?`, br[0] ? `Del ${dayName(br[0].start)} ${sd(br[0].start)} al ${dayName(br[0].end)} ${sd(br[0].end)} (${br[0].days} días).` : `Consulta la página de ${c.bridge}.`],
    ]);
    return {
      cc, title: [`¿Cuándo es el próximo ${c.one} ${c.en}? Cuenta regresiva en vivo`, `¿Cuándo es el próximo ${c.one} ${c.en}? Cuenta regresiva`, `¿Cuándo es el próximo ${c.one} ${c.en}?`, `Próximo ${c.one} ${c.en}`],
      description: `El próximo ${c.one} ${c.en} es ${h0.name} (${sd(h0.date)}). Mira cuántos días faltan, el próximo ${c.bridgeOne} y los ${c.word} que siguen.`,
      og: `${cc}`, alternates: CCS.map((k) => [C[k].locale, `/${k}/proximo-feriado/`]),
      crumbs: [['Inicio', '/'], [c.name, `/${cc}/`], [`Próximo ${c.one}`, `/${cc}/proximo-feriado/`]], jsonld: [f.ld],
      data: { kind: 'next', list: nx.map((h) => jsHol(h, cc)) },
      body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Próximo ${esc(c.one)} ${esc(c.en)}</p>
<h1><span id="n-title">${esc(h0.name)}</span></h1><p class="when" id="n-when">${esc(D.cap(ld(h0.date)))}</p>
${U.countdown({ occ: [h0.date], todayText: `¡Hoy es ${c.one}!` })}
${U.share({ text: `Faltan {d} días para el próximo ${c.one} ${c.en} 🗓️`, url: `${CFG.domain}/${cc}/proximo-feriado/` })}
</div>${U.leaf(h0.date, h0.short || h0.name)}</div></section>
<div class="wrap"><section class="sec"><h2>Los que siguen</h2>${U.holidayList(ctx, cc, nx.slice(1), linkH(cc))}</section>
${br.length ? `<section class="sec"><h2>Próximo ${esc(c.bridgeOne)}</h2><div class="cards">${br.map((b) => bridgeCard(ctx, cc, b)).join('')}</div></section>` : ''}
${U.travel(cc)}${U.ad('middle')}${f.html}${U.sources(c.sources)}</div>`,
    };
  }, { pri: 0.9, freq: 'daily' });
}

// ═══════════════════════════ DETALLE DE CADA FERIADO ═══════════════════════════
for (const cc of CCS) {
  const c = C[cc];
  for (const h of detailHolidays(cc)) {
    emit(holidayUrl(cc, h.id), (ctx) => {
      const occ = occurrencesOf(cc, h.id, BY, 6);
      const nx = occ.find((o) => o.date >= TODAY) || occ[occ.length - 1];
      const y = year(nx.date);
      const src = c.holidays.find((x) => x.id === h.id) || {};
      const b = blockOf(cc, nx.date);
      const isOff = isOffType(nx.type);
      const status = nx.type === 'observancia' ? `No es ${restWord(cc)} oficial: es un día laborable normal.` : nx.type === 'no-laborable' ? (cc === 'uy' ? 'Es feriado laborable: en la actividad privada se trabaja normalmente; en la Administración Central es día libre, salvo guardias.' : 'Es día no laborable: el empleador decide si se trabaja.') : nx.type === 'regional' ? (cc === 'es' ? 'Es festivo sólo en algunas comunidades autónomas.' : `Es ${restWord(cc)} sólo en una parte del país, no en todo el territorio.`) : `Sí, es ${restWord(cc)} oficial${cc === 'mx' ? ' (descanso obligatorio con goce de sueldo)' : ''}.`;
      const rows = occ.map((o) => { const bb = isOffType(o.type) ? blockOf(cc, o.date) : null; return `<tr${o.date === nx.date ? ' class="now"' : ''}><td>${year(o.date)}</td><td>${esc(D.cap(dayName(o.date)))} ${esc(sd(o.date))}</td><td>${o.base ? `Trasladado del ${esc(sd(o.base))}` : '—'}</td><td>${bb ? `Sí, ${bb.days} días` : 'No'}</td></tr>`; }).join('');
      const f = U.faq([
        [`¿Cuándo es ${h.name} ${y}?`, `${D.cap(ld(nx.date))}.${nx.base ? ` Se conmemora el ${sd(nx.base)}, pero el descanso se pasa a ese día.` : ''}`],
        [`¿Es ${restWord(cc)}?`, status],
        ...(isOff ? [[`¿Hay ${c.bridgeOne} por ${h.short} ${y}?`, b ? `Sí: del ${dayName(b.start)} ${sd(b.start)} al ${dayName(b.end)} ${sd(b.end)}, ${b.days} días de descanso.` : `No forma ${c.bridgeOne} por sí solo en ${y}. Revisa los ${c.bridge} para ver si te conviene pedir un día de vacaciones.`]] : []),
        ...(src.rule ? [[`¿Se cambia de fecha?`, src.rule]] : []),
      ]);
      const others = nextOff(cc, 7).filter((x) => x.id !== h.id).slice(0, 6);
      const pend = src.pending && src.pending[y];
      return {
        alternates: CCS.filter((k) => DETAIL[k].has(h.id)).length > 1 ? CCS.filter((k) => DETAIL[k].has(h.id)).map((k) => [C[k].locale, holidayUrl(k, h.id)]) : [],
        cc, title: [isOff && b && `${h.short} ${y} ${c.en}: ¿cuándo es y hay ${c.bridgeOne}?`, `${h.short} ${y} ${c.en}: ¿cuándo es?`, `${h.short} ${y} ${c.en}: fecha`, `${h.short} ${y} ${c.en}`, `${h.short} ${y}: ¿cuándo es?`],
        description: `${h.name} ${y} ${c.en} es el ${ld(nx.date)}. ${status} ${b ? `Arma ${c.bridgeOne} de ${b.days} días.` : ''} Cuenta regresiva y fechas de los próximos años.`.replace(/\s+/g, ' ').trim(),
        og: `${cc}-${h.id}`, ogSpec: { title: h.short || h.name, sub: `${c.name} · ${D.cap(dayName(nx.date))} ${sd(nx.date)} de ${y}`, date: nx.date },
        crumbs: [['Inicio', '/'], [c.name, `/${cc}/`], [`${c.Word} ${y}`, yearUrl(cc, y)], [h.short || h.name, holidayUrl(cc, h.id)]], jsonld: [f.ld],
        body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">${esc(c.Word)} ${esc(c.de)}</p><h1>${esc(h.name)} ${y}</h1>
<p class="when">${esc(D.cap(ld(nx.date)))}<small>${esc(status)}</small></p>
${U.countdown({ occ: occ.map((o) => o.date), todayText: `¡Hoy es ${h.short || h.name}!` })}
${U.share({ text: `Faltan {d} días para ${h.short || h.name} ${c.en} 🗓️`, url: CFG.domain + holidayUrl(cc, h.id) })}
</div>${U.leaf(nx.date, b ? `${c.bridgeOne} de ${b.days} días` : (h.short || h.name))}</div></section>
<div class="wrap">${pend ? `<div class="note">${esc(pend)}</div>` : ''}
<section class="sec prose"><h2>¿Qué se conmemora?</h2><p>${esc(src.desc || nx.desc || '')}</p>${src.rule ? `<p><b>Regla:</b> ${esc(src.rule)}</p>` : ''}</section>
<section class="sec"><h2>${esc(h.short || h.name)}: fechas de los próximos años</h2><div class="scroll"><table><thead><tr><th>Año</th><th>Día</th><th>Traslado</th><th>${esc(D.cap(c.bridgeOne))}</th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="btns"><button class="btn" type="button" data-ics data-title="${esc(h.short || h.name)}" data-date="${nx.date}">${U.ICONS.cal}Añadir al calendario</button></div></section>
${U.travel(cc)}${U.ad('middle')}
${others.length ? `<section class="sec"><h2>Otros ${esc(c.word)} próximos</h2>${U.holidayList(ctx, cc, others, linkH(cc))}</section>` : ''}
${f.html}${U.sources(c.sources)}</div>`,
      };
    }, { pri: 0.7 });
  }
}

// ═══════════════════════════ EVENTOS (cuentas regresivas) ═══════════════════════════
function eventDates(e, n = 7) { const out = []; for (let y = BY; y < BY + n; y++) { const d = e.at(y); if (d) out.push(d); } return out; }
function nextEventDate(e) { const l = eventDates(e); const d = l.find((x) => x.slice(0, 10) >= TODAY); return d ? d.slice(0, 10) : l[0].slice(0, 10); }
function countryEventDates(e, cc, n = 7) {
  const r = e.byCountry[cc];
  if (r.quincena) {
    const out = [];
    for (let i = 0; out.length < 30; i++) {
      const y = BY + Math.floor((D.month(TODAY) - 1 + Math.floor(i / 2)) / 12), m = ((D.month(TODAY) - 1 + Math.floor(i / 2)) % 12) + 1;
      let d = i % 2 === 0 ? D.iso(y, m, 15) : D.iso(y, m, D.daysInMonth(y, m));
      const w = D.weekday(d); if (w === 6) d = D.addDays(d, -1); if (w === 0) d = D.addDays(d, -2);
      if (d >= D.addDays(TODAY, -1)) out.push(d);
    }
    return out;
  }
  const out = []; for (let y = BY; y < BY + n; y++) { const d = r.at(y); if (d) out.push(d); }
  return out.filter((d) => d.slice(0, 10) >= D.addDays(TODAY, -1)).concat(out.filter((d) => d.slice(0, 10) < D.addDays(TODAY, -1))).sort();
}
// Slug de la página de pago: el país puede fijarlo con payday.slug.
function paySlug(p) { return p.slug || (p.id === 'aguinaldo' ? 'el-aguinaldo' : p.id === 'prima' ? 'la-prima' : 'la-gratificacion'); }
function paydayDates(cc) {
  const p = C[cc].payday; const out = [];
  for (let y = BY; y < BY + 4; y++) for (const [m, d] of p.deadline) out.push(D.iso(y, m, d));
  return out.sort().filter((d) => d >= TODAY);
}
const fmtWhen = (d) => (d.length > 10 ? `${D.cap(ld(d.slice(0, 10)))}, ${d.slice(11)} h` : D.cap(ld(d)));

function eventPage({ path: p, e, occ, title, h1, description, lead, body, faqs, cc, extra = '', tableRows, og, ogSub, data, crumbsTail, alternates }) {
  emit(p, (ctx) => {
    const nx = occ.find((d) => d.slice(0, 10) >= TODAY) || occ[0];
    const f = U.faq(faqs);
    const shareTxt = `Faltan {d} días para ${e.para} ${e.emoji || ''}`.trim();
    const related = EVENTS.filter((x) => x.at && x.id !== e.id).slice(0, 8).map((x) => [x.Title || x.title, `/cuanto-falta-para-${x.slug}/`, D.cap(sd(nextEventDate(x))), `<span data-rel="${nextEventDate(x)}"></span>`]);
    return {
      cc, title, description, og, ogSpec: og ? { title: h1, sub: ogSub || fmtWhen(nx), date: nx.slice(0, 10) } : null, data, alternates,
      crumbs: [['Inicio', '/'], ...(cc ? [[C[cc].name, `/${cc}/`]] : []), ...(crumbsTail || [[e.Title || e.title, p]])], jsonld: [f.ld],
      body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Cuenta regresiva${cc ? ` · ${esc(C[cc].name)}` : ''}</p><h1>${esc(h1)}</h1>
<p class="when" data-when>${esc(fmtWhen(nx))}</p>
${U.countdown({ occ, todayText: `¡Hoy es ${e.Title || e.title}! ${e.emoji || ''}` })}
${U.share({ text: shareTxt, url: CFG.domain + p })}
</div>${U.leaf(nx.slice(0, 10), e.Title || e.title)}</div></section>
<div class="wrap"><section class="sec prose"><p class="lead">${esc(lead)}</p>${(body || []).map((x) => `<p>${esc(x)}</p>`).join('')}</section>
${extra}
${tableRows ? `<section class="sec"><h2>¿Qué día cae ${esc(e.title)} en los próximos años?</h2><div class="scroll"><table><thead><tr><th>Año</th><th>Fecha</th></tr></thead><tbody>${tableRows}</tbody></table></div><div class="btns"><button class="btn" type="button" data-ics data-title="${esc(e.Title || e.title)}" data-date="${nx.slice(0, 10)}">${U.ICONS.cal}Añadir al calendario</button></div></section>` : ''}
${U.ad('middle')}
${f.html}
<section class="sec"><h2>Otras cuentas regresivas</h2>${U.tiles(ctx, related.concat([['Mi cumpleaños', '/cuanto-falta-para-mi-cumpleanos/', 'Calcúlalo', '→'], ['Crea la tuya', '/cuenta-regresiva/', 'Y compártela', '→']]))}</section></div>`,
    };
  }, { pri: 0.8, freq: 'daily' });
}

for (const e of EVENTS) {
  if (e.at) {
    const occ = eventDates(e);
    const nx = occ.find((d) => d >= TODAY) || occ[0];
    const y = year(nx);
    eventPage({
      path: `/cuanto-falta-para-${e.slug}/`, e, occ, og: `ev-${e.id}`,
      title: [`¿Cuánto falta para ${e.para}? Cuenta regresiva ${y}`, `¿Cuánto falta para ${e.para} ${y}?`, `${D.cap(e.title)} ${y}: cuenta regresiva`], h1: `¿Cuánto falta para ${e.para}?`,
      description: `Cuenta regresiva en vivo para ${e.para} ${y} (${ld(nx)}): días, horas, minutos y segundos. Compártela por WhatsApp y mira qué día cae en los próximos años.`,
      lead: e.lead, body: e.body,
      faqs: [[`¿Qué día cae ${e.title} ${y}?`, `${D.cap(ld(nx))}.`], ...(e.faq || [])],
      tableRows: occ.map((d) => `<tr${d === nx ? ' class="now"' : ''}><td>${year(d)}</td><td>${esc(D.cap(ld(d)))}</td></tr>`).join(''),
      extra: e.id === 'semana-santa' ? `<section class="sec"><h2>Fechas de Semana Santa</h2><div class="scroll"><table><thead><tr><th>Año</th><th>Jueves Santo</th><th>Viernes Santo</th><th>Domingo de Pascua</th></tr></thead><tbody>${[0, 1, 2, 3, 4].map((i) => { const ea = D.easter(BY + i); return `<tr><td>${BY + i}</td><td>${sd(D.addDays(ea, -3))}</td><td>${sd(D.addDays(ea, -2))}</td><td>${sd(ea)}</td></tr>`; }).join('')}</tbody></table></div></section>` : '',
    });
  } else if (e.season) {
    const N = [], S = [];
    for (let y = BY; y < BY + 6; y++) { N.push(D.seasonInstant(y, e.season.N)); S.push(D.seasonInstant(y, e.season.S)); }
    const nN = N.find((ms) => ms > now.getTime()) || N[0], nS = S.find((ms) => ms > now.getTime()) || S[0];
    const dN = D.isoAtOffset(nN, -6), dS = D.isoAtOffset(nS, -3);
    const hh = (ms, off) => { const t = new Date(ms + off * 36e5); return `${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')}`; };
    const yN = year(dN);
    emit(`/cuanto-falta-para-${e.slug}/`, (ctx) => {
      const f = U.faq([
        [`¿Cuándo empieza ${e.title} ${yN} en el hemisferio norte?`, `El ${ld(dN)}, a las ${hh(nN, -6)} h de Ciudad de México (${hh(nN, 1)} h de Madrid).`],
        [`¿Cuándo empieza ${e.title} en Argentina, Chile o Perú?`, `En el hemisferio sur empieza el ${ld(dS)}, a las ${hh(nS, -3)} h de Buenos Aires.`],
        ['¿Por qué cambia de fecha cada año?', 'Las estaciones empiezan en el equinoccio o el solsticio, un instante astronómico que se adelanta o atrasa unas horas cada año. Por eso puede caer en días distintos.'],
      ]);
      return {
        title: [`¿Cuánto falta para ${e.para}? Fecha exacta ${yN} en tu país`, `¿Cuánto falta para ${e.para}? Fecha exacta ${yN}`, `¿Cuánto falta para ${e.para} ${yN}?`],
        description: `Cuenta regresiva al minuto para ${e.para}: empieza el ${sd(dN)} en México, España y EE. UU., y el ${sd(dS)} en Argentina, Chile y Perú. Hora exacta del equinoccio o solsticio.`,
        og: `ev-${e.id}`, ogSpec: { title: `¿Cuánto falta para ${e.para}?`, sub: `Norte: ${sd(dN)} · Sur: ${sd(dS)}`, date: dN },
        crumbs: [['Inicio', '/'], [e.Title, `/cuanto-falta-para-${e.slug}/`]], jsonld: [f.ld],
        data: { kind: 'season', N, S },
        body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Cuenta regresiva · <span id="hemi">hemisferio norte</span></p><h1>¿Cuánto falta para ${esc(e.para)}?</h1>
<p class="when" data-when>${esc(D.cap(ld(dN)))}, ${hh(nN, -6)} h (CDMX)</p>
${U.countdown({ occ: N, todayText: `¡Ya empezó ${e.title}! ${e.emoji}` })}
${U.share({ text: `Faltan {d} días para ${e.para} ${e.emoji}`, url: `${CFG.domain}/cuanto-falta-para-${e.slug}/` })}
</div>${U.leaf(dN, e.Title)}</div></section>
<div class="wrap"><section class="sec"><h2>Fechas de inicio por hemisferio</h2><p>México, España, Estados Unidos y Centroamérica están en el hemisferio norte; Argentina, Chile, Uruguay, Paraguay, Perú y Bolivia, en el sur. Colombia y Ecuador están sobre el ecuador y casi no tienen estaciones.</p>
<div class="scroll"><table><thead><tr><th>Año</th><th>Hemisferio norte</th><th>Hemisferio sur</th></tr></thead><tbody>${N.map((ms, i) => `<tr><td>${BY + i}</td><td>${esc(sd(D.isoAtOffset(ms, -6)))}, ${hh(ms, -6)} h CDMX</td><td>${esc(sd(D.isoAtOffset(S[i], -3)))}, ${hh(S[i], -3)} h Buenos Aires</td></tr>`).join('')}</tbody></table></div></section>
${U.ad('middle')}${f.html}</div>`,
      };
    }, { pri: 0.7 });
  } else if (e.byCountry) {
    const ccs = Object.keys(e.byCountry).filter((k) => CCS.includes(k));
    for (const cc of ccs) {
      const occ = countryEventDates(e, cc);
      const nx = occ.find((x) => x.slice(0, 10) >= TODAY) || occ[0]; // la próxima fecha, no la de un año que ya pasó
      const y = year(nx.slice(0, 10));
      eventPage({
        path: `/${cc}/cuanto-falta-para-${e.slug}/`, e, cc, occ, og: `ev-${e.id}-${cc}`, ogSub: `${C[cc].name} · ${fmtWhen(nx)}`,
        title: [`¿Cuánto falta para ${e.para} ${y} ${C[cc].en}? Cuenta regresiva`, `¿Cuánto falta para ${e.para} ${y} ${C[cc].en}?`, `¿Cuánto falta para ${e.para} ${C[cc].en}?`, `${D.cap(e.title)} ${y} ${C[cc].en}`], h1: `¿Cuánto falta para ${e.para}${ccs.length > 1 ? ` ${C[cc].en}` : ''}?`,
        description: `${D.cap(e.title)} ${y} ${C[cc].en} es el ${ld(nx.slice(0, 10))}. ${e.byCountry[cc].rule} Cuenta regresiva en vivo para compartir.`,
        lead: e.lead, body: [`${C[cc].en.replace(/^en/, 'En')}: ${e.byCountry[cc].rule}`, ...(e.body || [])],
        faqs: [[`¿Cuándo es ${e.title} ${y} ${C[cc].en}?`, `${fmtWhen(nx)}.`], [`¿Se celebra siempre el mismo día?`, e.byCountry[cc].rule]],
        tableRows: e.byCountry[cc].quincena ? null : occ.slice(0, 6).map((d) => `<tr${d === nx ? ' class="now"' : ''}><td>${year(d.slice(0, 10))}</td><td>${esc(fmtWhen(d))}</td></tr>`).join(''),
        extra: e.byCountry[cc].quincena ? `<section class="sec"><h2>Próximas quincenas</h2><ul class="hl">${occ.slice(0, 8).map((d) => `<li>${U.mini(d)}<div><h3>${esc(D.cap(dayName(d)))} ${esc(sd(d))}</h3></div><div class="rt"><span data-rel="${d}"></span></div></li>`).join('')}</ul></section>` : ccs.length > 1 ? `<section class="sec"><h2>${esc(e.Title || e.title)} en otros países</h2>${U.tiles({ L: (t) => U.relTo(`/${cc}/cuanto-falta-para-${e.slug}/`, t) }, ccs.filter((k) => k !== cc).map((k) => [C[k].name, `/${k}/cuanto-falta-para-${e.slug}/`, e.byCountry[k].rule]))}</section>` : '',
        alternates: ccs.length > 1 ? ccs.map((k) => [C[k].locale, `/${k}/cuanto-falta-para-${e.slug}/`]).concat([['x-default', `/cuanto-falta-para-${e.slug}/`]]) : [],
      });
    }
    if (ccs.length > 1) {
      // Página resumen global con la tabla de todos los países.
      const occBy = Object.fromEntries(ccs.map((k) => [k, countryEventDates(e, k)]));
      const def = ccs.includes(CFG.defaultCountry) ? CFG.defaultCountry : ccs[0];
      const nx = occBy[def][0];
      emit(`/cuanto-falta-para-${e.slug}/`, (ctx) => {
        const rows = ccs.map((k) => `<tr data-cc-row="${k}"><td><a href="${ctx.L(`/${k}/cuanto-falta-para-${e.slug}/`)}">${esc(C[k].name)}</a></td><td>${esc(e.byCountry[k].rule)}</td><td>${esc(D.cap(ld(occBy[k][0].slice(0, 10))))}</td></tr>`).join('');
        const f = U.faq([[`¿${D.cap(e.title)} es el mismo día en todos los países?`, 'No. Cada país tiene su propia fecha; mira la tabla.'], ...ccs.map((k) => [`¿Cuándo es ${e.title} ${C[k].en}?`, `${D.cap(ld(occBy[k][0].slice(0, 10)))}. ${e.byCountry[k].rule}`])]);
        return {
          title: [`¿Cuánto falta para ${e.para}? Fechas ${year(nx)} en cada país`, `¿Cuánto falta para ${e.para}? Fechas ${year(nx)}`, `¿Cuánto falta para ${e.para} ${year(nx)}?`],
          description: [`${e.lead} Cuenta regresiva en vivo para tu país y tabla con la fecha ${year(nx)} en México, Colombia, Argentina, España, Chile, Perú y EE. UU.`, `¿Cuánto falta para ${e.para}? La fecha cambia según el país: cuenta regresiva en vivo y tabla con la fecha ${year(nx)} en México, España, Argentina y más.`, `¿Cuánto falta para ${e.para}? Cuenta regresiva en vivo y fecha ${year(nx)} en cada país.`],
          og: `ev-${e.id}`, ogSpec: { title: `¿Cuánto falta para ${e.para}?`, sub: 'Fechas en cada país', date: nx.slice(0, 10) },
          crumbs: [['Inicio', '/'], [e.Title || e.title, `/cuanto-falta-para-${e.slug}/`]], jsonld: [f.ld],
          alternates: ccs.map((k) => [C[k].locale, `/${k}/cuanto-falta-para-${e.slug}/`]).concat([['x-default', `/cuanto-falta-para-${e.slug}/`]]),
          data: { kind: 'bycc', occBy, def },
          body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Cuenta regresiva · <span data-cc-name>${esc(C[def].name)}</span></p><h1>¿Cuánto falta para ${esc(e.para)}?</h1>
<p class="when" data-when>${esc(fmtWhen(nx))}</p>
${U.countdown({ occ: occBy[def], todayText: `¡Hoy es ${e.Title || e.title}! ${e.emoji || ''}` })}
${U.share({ text: `Faltan {d} días para ${e.para} ${e.emoji || ''}`, url: `${CFG.domain}/cuanto-falta-para-${e.slug}/` })}
</div>${U.leaf(nx.slice(0, 10), e.Title || e.title)}</div></section>
<div class="wrap"><section class="sec prose"><p class="lead">${esc(e.lead)}</p>${(e.body || []).map((x) => `<p>${esc(x)}</p>`).join('')}</section>
<section class="sec"><h2>${esc(e.Title || e.title)} ${year(nx)} en cada país</h2><div class="scroll"><table><thead><tr><th>País</th><th>Regla</th><th>Próxima fecha</th></tr></thead><tbody>${rows}</tbody></table></div></section>
${U.ad('middle')}${f.html}</div>`,
        };
      }, { pri: 0.8, freq: 'daily' });
    }
  } else if (e.payday) {
    for (const cc of CCS) {
      const p = C[cc].payday; if (!p) continue;
      const occ = paydayDates(cc);
      const slug = paySlug(p);
      const nx = occ[0];
      const ev = { id: p.id, title: p.title, Title: p.title, para: p.name, emoji: '💰' };
      eventPage({
        path: `/${cc}/cuanto-falta-para-${slug}/`, e: ev, cc, occ, og: `ev-${p.id}-${cc}`, ogSub: `${C[cc].name} · fecha límite ${sd(nx)}`,
        title: [`¿Cuánto falta para ${p.name} ${year(nx)}? Fecha límite de pago ${C[cc].en}`, `¿Cuánto falta para ${p.name} ${year(nx)} ${C[cc].en}?`, `${D.cap(p.name)} ${year(nx)} ${C[cc].en}: fecha límite`, `${D.cap(p.name)} ${year(nx)} ${C[cc].en}`], h1: `¿Cuánto falta para ${p.name}?`,
        description: `${p.title} ${year(nx)} ${C[cc].en}: la fecha límite de pago es el ${ld(nx)}. Cuenta regresiva y lo que dice la ley.`,
        lead: p.text, body: ['La cuenta regresiva apunta a la fecha límite que marca la ley. Muchas empresas pagan antes: consulta con tu área de recursos humanos.'],
        faqs: [[`¿Cuándo se paga ${p.name} ${year(nx)}?`, `A más tardar el ${ld(nx)}.`], ['¿Qué dice la ley?', p.text]],
        tableRows: occ.slice(0, 6).map((d) => `<tr${d === nx ? ' class="now"' : ''}><td>${year(d)}</td><td>${esc(D.cap(ld(d)))}</td></tr>`).join(''),
        crumbsTail: [[p.title, `/${cc}/cuanto-falta-para-${slug}/`]],
      });
    }
  }
}

// ═══════════════════════════ CALENDARIO ESCOLAR SEP ═══════════════════════════
for (const cc of CCS) {
  const s = C[cc].school; if (!s) continue;
  emit(`/${cc}/${s.slug}/`, (ctx) => {
    const offs = s.off.map(([d, n]) => ({ date: d, name: n, short: n, type: /Consejo/.test(n) ? 'no-laborable' : 'feriado', desc: /Consejo/.test(n) ? 'Los docentes se reúnen; los alumnos no tienen clases.' : 'Día de suspensión de labores docentes.' }));
    const nextOffD = offs.find((o) => o.date >= TODAY);
    const brk = s.breaks.map(([a, b, n, note]) => ({ start: a, end: b, n, note }));
    const allOcc = [...offs.map((o) => o.date), ...brk.map((b) => b.start)].filter((d) => d >= TODAY).sort();
    const f = U.faq([
      ['¿Cuándo empiezan las vacaciones de invierno SEP?', `Del ${ld(brk[0].start)} al ${ld(brk[0].end)}. ${brk[0].note}`],
      ['¿Cuándo son las vacaciones de Semana Santa SEP 2027?', `Del ${ld(brk[1].start)} al ${ld(brk[1].end)}. ${brk[1].note}`],
      ['¿Cuándo terminan las clases?', `El ciclo ${s.cycle} termina el ${ld(s.end)}.`],
      ['¿Qué es el Consejo Técnico Escolar?', 'Una reunión mensual de maestros, normalmente el último viernes del mes. Ese día los alumnos no tienen clases, así que se forma un puente de tres días.'],
    ]);
    return {
      cc, title: [`Calendario escolar SEP ${s.cycle}: puentes, vacaciones y días sin clases`, `Calendario escolar SEP ${s.cycle}: puentes y vacaciones`],
      description: `Todos los días sin clases del ciclo SEP ${s.cycle}: puentes, Consejo Técnico, vacaciones de invierno y Semana Santa, y fin de clases el ${sd(s.end)} de 2027. Cuenta regresiva al próximo día libre.`,
      og: `${cc}-sep`, ogSpec: { title: `Calendario SEP ${s.cycle}`, sub: 'Puentes, vacaciones y días sin clases', date: nextOffD ? nextOffD.date : s.end },
      crumbs: [['Inicio', '/'], [C[cc].name, `/${cc}/`], ['Calendario SEP', `/${cc}/${s.slug}/`]], jsonld: [f.ld],
      body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Educación básica · ciclo ${esc(s.cycle)}</p><h1>Calendario escolar SEP ${esc(s.cycle)}</h1>
<p class="when">Próximo día sin clases: <span data-next-off>${nextOffD ? esc(D.cap(ld(nextOffD.date))) : ''}</span></p>
${U.countdown({ occ: allOcc.length ? allOcc : [s.end], todayText: '¡Hoy no hay clases!' })}
${U.share({ text: 'Faltan {d} días para el próximo día sin clases de la SEP 🎒', url: `${CFG.domain}/${cc}/${s.slug}/` })}
</div>${U.leaf(nextOffD ? nextOffD.date : s.end, nextOffD ? nextOffD.name.replace('Suspensión de clases: ', '') : 'Fin de clases')}</div></section>
<div class="wrap"><p class="mute">${esc(s.note)}</p>
<section class="sec"><h2>Vacaciones</h2><div class="cards">${brk.map((b) => `<div class="card"><div class="n">${D.diffDays(b.start, b.end) + 1}<small>días</small></div><h3>${esc(b.n)}</h3><p>Del ${dayName(b.start)} ${sd(b.start)} al ${dayName(b.end)} ${sd(b.end)}</p><p>${esc(b.note)}</p><p data-rel="${b.start}"></p></div>`).join('')}
<div class="card"><div class="n">${sd(s.end).split(' ')[0]}<small>${D.monthName(D.month(s.end))}</small></div><h3>Fin de clases</h3><p>${esc(D.cap(ld(s.end)))}</p><p data-rel="${s.end}"></p></div></div></section>
<section class="sec"><h2>Días sin clases y puentes</h2>${U.holidayList(ctx, cc, offs, null)}</section>
${U.ad('middle')}${f.html}${U.sources([s.source])}</div>`,
    };
  }, { pri: 0.85, freq: 'weekly' });
}

// ═══════════════════════════ HERRAMIENTAS ═══════════════════════════
emit('/cuanto-falta-para-mi-cumpleanos/', (ctx) => {
  const f = U.faq([
    ['¿Cómo sé cuántos días faltan para mi cumpleaños?', 'Elige el día y el mes en que naciste. La cuenta regresiva se calcula al segundo con la hora de tu dispositivo.'],
    ['¿Y si nací el 29 de febrero?', 'En los años que no son bisiestos lo contamos hasta el 1 de marzo, que es como lo celebra la mayoría.'],
    ['¿Se guarda mi fecha de nacimiento?', 'No. El cálculo ocurre en tu navegador; sólo queda en el enlace si decides compartirlo.'],
  ]);
  return {
    title: '¿Cuántos días faltan para mi cumpleaños? Cuenta regresiva',
    description: 'Pon tu fecha de cumpleaños y mira cuántos días, horas y minutos faltan, qué día de la semana cae y cuántos años cumples. Compártelo por WhatsApp.',
    og: 'cumple', ogSpec: { title: '¿Cuánto falta para mi cumpleaños?', sub: 'Tu cuenta regresiva personal', date: TODAY },
    crumbs: [['Inicio', '/'], ['Mi cumpleaños', '/cuanto-falta-para-mi-cumpleanos/']], jsonld: [f.ld], data: { kind: 'birthday' },
    body: `<section class="hero"><div class="wrap"><p class="eyebrow">Cuenta regresiva personal</p><h1>¿Cuántos días faltan para mi cumpleaños?</h1>
<form class="form" id="bday" novalidate><div class="row"><label>Día<select name="d" id="bd-d">${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></label><label>Mes<select name="m" id="bd-m">${D.MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select></label><label>Año de nacimiento (opcional)<input name="a" id="bd-a" inputmode="numeric" maxlength="4" placeholder="1995"></label></div><button class="btn main" type="submit">Calcular</button></form>
<div id="bd-out" hidden><p class="when" id="bd-when"></p>${U.countdown({ occ: [TODAY], todayText: '¡Feliz cumpleaños! 🎂' })}<p id="bd-extra" class="lead"></p>
${U.share({ text: '¡Faltan {d} días para mi cumpleaños! 🎂 Calcula el tuyo:', url: `${CFG.domain}/cuanto-falta-para-mi-cumpleanos/` })}</div>
</div></section><div class="wrap">${U.ad('middle')}${f.html}</div>`,
  };
}, { pri: 0.8 });

emit('/cuenta-regresiva/', (ctx) => {
  const ideas = [['Mi boda', 'Para compartir con los invitados'], ['Mis vacaciones', 'El mejor día del año'], ['Mi graduación', 'Ya casi'], ['Llegada del bebé', 'Fecha probable de parto'], ['Concierto', 'Cuenta los días'], ['Mi viaje', 'Maletas listas']];
  const f = U.faq([
    ['¿Cómo creo una cuenta regresiva?', 'Escribe el nombre del evento, elige la fecha (y la hora, si quieres) y pulsa Crear. Te damos un enlace que puedes mandar por WhatsApp.'],
    ['¿Dónde se guardan mis cuentas regresivas?', 'En tu navegador, en este dispositivo. No necesitas cuenta. El enlace que compartes lleva el nombre y la fecha.'],
    ['¿Es gratis?', 'Sí, totalmente gratis y sin registro.'],
  ]);
  return {
    title: 'Crea tu cuenta regresiva gratis y compártela por WhatsApp',
    description: 'Crea una cuenta regresiva para tu boda, viaje, graduación o cualquier fecha. Días, horas, minutos y segundos en vivo, con un enlace para compartir. Gratis y sin registro.',
    og: 'crear', ogSpec: { title: 'Crea tu cuenta regresiva', sub: 'Boda, viaje, graduación… y compártela', date: TODAY },
    crumbs: [['Inicio', '/'], ['Cuenta regresiva', '/cuenta-regresiva/']], jsonld: [f.ld], data: { kind: 'custom' },
    body: `<section class="hero"><div class="wrap"><div id="cr-view" hidden><p class="eyebrow">Cuenta regresiva</p><h2 class="h1" id="cr-title"></h2><p class="when" id="cr-when"></p>${U.countdown({ occ: [TODAY], todayText: '¡Llegó el día! 🎉' })}
${U.share({ text: 'Faltan {d} días para {e} ⏳', url: '' })}<p><a class="btn sm" href="${ctx.L('/cuenta-regresiva/')}">Crear otra</a></p></div>
<div id="cr-make"><p class="eyebrow">Gratis y sin registro</p><h1>Crea tu cuenta regresiva</h1><p class="lead">Ponle nombre, elige la fecha y comparte el enlace. Tus amigos verán los días, horas y minutos en vivo.</p>
<form class="form" id="cr-form" novalidate><label>¿Qué esperas?<input name="e" id="cr-e" maxlength="60" placeholder="Nuestra boda" required></label><div class="row"><label>Fecha<input name="f" id="cr-f" type="date" required></label><label>Hora (opcional)<input name="h" id="cr-h" type="time"></label></div><button class="btn main" type="submit">Crear cuenta regresiva</button></form></div></div></section>
<div class="wrap"><section class="sec" id="cr-mine" hidden><h2>Mis cuentas regresivas</h2><div class="tiles" id="cr-list"></div></section>
<section class="sec"><h2>Ideas</h2><div class="tiles">${ideas.map(([n, s]) => `<a href="#" data-idea="${esc(n)}"><span>${esc(n)}<small>${esc(s)}</small></span><em>+</em></a>`).join('')}</div></section>
${U.ad('middle')}${f.html}</div>`,
  };
}, { pri: 0.8 });

emit('/que-dia-es-hoy/', (ctx) => {
  const f = U.faq([
    ['¿En qué semana del año estamos?', 'Arriba ves el número de semana según la norma ISO 8601 (las semanas empiezan en lunes y la semana 1 es la que contiene el primer jueves del año).'],
    ['¿Cuántos días faltan para que termine el año?', 'Lo calculamos en vivo con tu fecha local: aparece arriba junto con el porcentaje del año que ya pasó.'],
  ]);
  return {
    title: ['¿Qué día es hoy? Fecha de hoy, número de semana y días que faltan para fin de año', '¿Qué día es hoy? Fecha de hoy y número de semana'],
    description: 'La fecha de hoy, el día de la semana, el número de semana del año, cuántos días han pasado, cuántos faltan para Año Nuevo y el próximo feriado de tu país.',
    og: 'hoy', ogSpec: { title: '¿Qué día es hoy?', sub: 'Fecha, número de semana y próximo feriado', date: TODAY },
    crumbs: [['Inicio', '/'], ['¿Qué día es hoy?', '/que-dia-es-hoy/']], jsonld: [f.ld],
    data: { kind: 'today', next: Object.fromEntries(LIVE_CCS.map((k) => [k, nextOff(k, 3).map((h) => jsHol(h, k))])), events: EVENTS.filter((e) => e.at).map((e) => ({ t: e.Title || e.title, u: `/cuanto-falta-para-${e.slug}/`, d: eventDates(e, 3).map((x) => x.slice(0, 10)) })) },
    body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Hoy es</p><h1 id="td-title">${esc(D.cap(ld(TODAY)))}</h1>
<p class="lead" id="td-sub"></p><div class="bar"><i id="td-bar" style="width:0"></i></div><p class="small mute" id="td-bar-t"></p>
<p class="when" id="td-next"></p></div>${U.leaf(TODAY, 'Hoy')}</div></section>
<div class="wrap"><section class="sec"><h2>Hoy también</h2><div class="tiles" id="td-ev"></div></section>${U.ad('middle')}${f.html}</div>`,
  };
}, { pri: 0.7, freq: 'daily' });

// ═══════════════════════════ FAMILIAS MASIVAS (src/families) ═══════════════════════════
// Cada archivo de src/families genera una familia de páginas a partir de datos verificables.
// La fábrica decide cuáles se publican y en qué orden.
require('../src/families')({ emit, U, D, H, C, CFG, EVENTS, CCS, LIVE_CCS, TODAY, BY, FOCUS, esc, plural, dayName, ld, sd, live, level, nextOff, holidayUrl, yearUrl, calUrl, DETAIL, eventDates, countryEventDates });

// ═══════════════════════════ SECCIÓN EN INGLÉS (src/en) ═══════════════════════════
// Se genera siempre; la fábrica sólo la publica cuando el público de EE. UU. lo justifica.
EN.build({ emit, U, H, CFG, TODAY, BY, FER_YEARS, esc, PAGESET: new Set(pages.map((x) => x.p)), ALTS });

// ═══════════════════════════ PÁGINAS INSTITUCIONALES ═══════════════════════════
const simple = (p, title, desc, html, crumb) => emit(p, () => ({ title: `${title} | ${CFG.name}`, description: desc, crumbs: [['Inicio', '/'], [crumb || title, p]], body: `<section class="hero"><div class="wrap"><h1>${esc(title)}</h1></div></section><div class="wrap prose sec">${html}</div>` }), { pri: 0.3, freq: 'yearly' });
simple('/acerca/', 'Acerca de Faltan y metodología', `Cómo calcula ${CFG.name} los feriados de cada país y de dónde salen los datos.`,
  `<p>${esc(CFG.name)} nació para responder en un segundo la pregunta que todos nos hacemos: <b>¿cuánto falta?</b> Para el próximo feriado, para el puente, para Navidad o para tu cumpleaños.</p>
<h2>Cómo calculamos las fechas</h2><p>Cada feriado está programado como una regla de su ley: los que se trasladan a lunes (Ley Emiliani en Colombia, Ley 27.399 en Argentina, Ley 19.668 en Chile), los que dependen de la Pascua, los que se recorren a un lunes concreto (Ley Federal del Trabajo en México) o los que se observan otro día (reglas de la OPM en EE. UU.). Los decretos de cada año (días turísticos, elecciones, feriados especiales) se agregan a mano después de leer la publicación oficial.</p>
<h2>Verificación</h2><p>Antes de publicar comparamos cada lista con el boletín oficial del país (DOF, Diario Oficial, Boletín Oficial, BOE, El Peruano…). Cada página enlaza a sus fuentes. Última revisión: ${esc(ld(TODAY))}.</p>
<h2>Equinoccios y solsticios</h2><p>Se calculan con el algoritmo de Jean Meeus (<i>Astronomical Algorithms</i>, cap. 27), con un error menor a un minuto.</p>
<h2>¿Encontraste un error?</h2><p>Escríbenos a <b>${esc(CFG.email)}</b> y lo corregimos el mismo día.</p>`);
simple('/contacto/', 'Contacto', `Escríbenos para reportar un error en una fecha, proponer un país o una cuenta regresiva nueva.`, `<p>Para reportar un error en una fecha, sugerir un país o una cuenta regresiva, o para temas comerciales, escribe a:</p><p style="font-size:22px"><b>${esc(CFG.email)}</b></p>`);
simple('/privacidad/', 'Política de privacidad', `Qué datos usa ${CFG.name}, cómo funcionan las cookies, la publicidad y los enlaces de afiliados.`,
  `<p>${esc(CFG.name)} no pide registro ni datos personales. Las cuentas regresivas que creas y tu país preferido se guardan sólo en tu navegador (almacenamiento local) y puedes borrarlos limpiando los datos del sitio.</p>
<h2>Detección de país</h2><p>Para mostrarte los feriados de tu país usamos la zona horaria que tu navegador ya conoce. No usamos tu ubicación ni tu dirección IP para eso.</p>
<h2>Estadísticas y publicidad</h2><p>Podemos usar herramientas de medición de audiencia y, si se activa, publicidad de Google AdSense. Google y sus socios pueden usar cookies para mostrar anuncios basados en visitas anteriores a este u otros sitios. Puedes desactivar la publicidad personalizada en <a href="https://adssettings.google.com" rel="nofollow noopener" target="_blank">la configuración de anuncios de Google</a>.</p><p>Usamos Google Analytics para contar visitas de forma agregada. Si estás en la Unión Europea, el Reino Unido o Suiza, te pedimos permiso antes de guardar cookies de medición o publicidad; mientras no aceptes, Google sólo recibe datos sin cookies. Puedes cambiar tu decisión borrando los datos de este sitio en tu navegador.</p>
<h2>Enlaces de afiliados</h2><p>Algunos enlaces marcados como "Patrocinado" son de afiliados: si reservas a través de ellos podemos recibir una comisión, sin costo extra para ti.</p>
<h2>Contacto</h2><p>${esc(CFG.email)}</p>`);
simple('/aviso-legal/', 'Aviso legal', `Condiciones de uso de ${CFG.name} y alcance de la información sobre feriados.`,
  `<p>La información de ${esc(CFG.name)} es orientativa. Aunque verificamos cada fecha con fuentes oficiales, los gobiernos pueden modificar feriados por decreto. Para decisiones laborales, legales o de viaje, consulta siempre la publicación oficial.</p><p>El contenido del sitio es propiedad de sus autores. Puedes enlazar cualquier página libremente.</p><p>Contacto: ${esc(CFG.email)}</p>`);

// Mapa del sitio en HTML (ayuda a que Google descubra todo).
emit('/mapa-del-sitio/', (ctx) => {
  const all = sitemap.map((s) => s.loc).filter((l) => l !== '/mapa-del-sitio/');
  const groups = {};
  for (const l of all) { const k = l.split('/')[1] || 'inicio'; (groups[k] = groups[k] || []).push(l); }
  const label = (k) => (C[k] ? C[k].name : k === 'en' ? 'English (Estados Unidos)' : 'General');
  const merged = {};
  for (const [k, v] of Object.entries(groups)) { const g = label(k); (merged[g] = merged[g] || []).push(...v); }
  return { title: `Mapa del sitio | ${CFG.name}`, description: 'Todas las páginas de feriados, puentes, calendarios y cuentas regresivas.', crumbs: [['Inicio', '/'], ['Mapa del sitio', '/mapa-del-sitio/']],
    body: `<section class="hero"><div class="wrap"><h1>Mapa del sitio</h1></div></section><div class="wrap">${Object.entries(merged).map(([g, ls]) => `<section class="sec"><h2>${esc(g)}</h2><ul class="prose">${ls.map((l) => `<li><a href="${ctx.L(l)}">${esc(l.replace(/^\/|\/$/g, '').replace(/\//g, ' › ').replace(/-/g, ' ') || 'inicio')}</a></li>`).join('')}</ul></section>`).join('')}</div>` };
}, { pri: 0.2 });

emit('/404.html', (ctx) => ({ title: `Página no encontrada | ${CFG.name}`, description: 'Esta página no existe.', noindex: true,
  body: `<section class="hero"><div class="wrap hero-grid"><div><h1>Esta página no existe</h1><p class="lead">Pero el próximo feriado sí. Elige tu país:</p><div class="countries">${LIVE_CCS.map((k) => `<a href="${CFG.domain}/${k}/">${esc(C[k].name)}</a>`).join('')}</div></div>${U.leaf(TODAY, 'Error 404')}</div></section>` }), { nositemap: true, abs: true });

// ═══════════════════════════ ARCHIVOS .ICS ═══════════════════════════
function ics(name, list) {
  const stamp = TODAY.replace(/-/g, '') + 'T000000Z'; // estable: mismo build, mismo archivo
  const fold = (s) => s.replace(/[,;\\]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
  const ev = list.map((h) => `BEGIN:VEVENT\r\nUID:${h.date}-${h.id}@${CFG.domain.replace(/^https?:\/\//, '')}\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${h.date.replace(/-/g, '')}\r\nDTEND;VALUE=DATE:${D.addDays(h.date, 1).replace(/-/g, '')}\r\nSUMMARY:${fold(h.name)}\r\nDESCRIPTION:${fold((h.desc || '') + ' — ' + CFG.domain)}\r\nTRANSP:TRANSPARENT\r\nEND:VEVENT`).join('\r\n');
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//${CFG.name}//Feriados//ES\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\nX-WR-CALNAME:${fold(name)}\r\nX-WR-TIMEZONE:UTC\r\n${ev}\r\nEND:VCALENDAR\r\n`;
}
const files = [];
for (const cc of LIVE_CCS) for (const y of FER_YEARS) {
  files.push([icsUrl(cc, y), ics(`${C[cc].Word} ${y} ${C[cc].en} (${CFG.name})`, H.getHolidays(cc, y).filter((h) => h.type !== 'observancia'))]);
  if (C[cc].regions) for (const [k, r] of Object.entries(C[cc].regions)) if (r.years[y]) files.push([icsUrl(cc, y, k), ics(`Festivos ${y} ${r.name} (${CFG.name})`, H.getHolidays(cc, y, k))]);
}

// ═══════════════════════════ CATÁLOGO PARA LA FÁBRICA ═══════════════════════════
const words = (html) => { const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/); return m ? m[1].replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length : 0; };
if (CATALOG) {
  const cat = pages.filter((x) => !x.noindex).map((x) => ({ p: x.p, fam: x.fam, cc: x.cc, t: x.title, d: x.description, w: words(x.html), date: x.date, pri: x.pri, y: FAB.yearOf(x.p), aff: x.aff }));
  FAB.writeJson('catalog.json', { built: TODAY, by: BY, focus: FOCUS, pages: cat }, false);
  const byFam = {};
  for (const x of cat) byFam[x.fam] = (byFam[x.fam] || 0) + 1;
  console.log(`✓ Catálogo: ${cat.length} páginas posibles → factory/catalog.json`);
  console.log(Object.entries(byFam).sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${String(v).padStart(5)}  ${k}`).join('\n'));
  process.exit(0);
}

// ═══════════════════════════ ESCRITURA ═══════════════════════════
// Enlaces a páginas que todavía no se publican: se convierten en texto (sin 404 jamás).
const ALL_PATHS = new Set(pages.map((x) => x.p));
const toAbs = (from, href) => {
  let h = href.startsWith(CFG.domain) ? href.slice(CFG.domain.length) || '/' : href;
  if (/^[a-z]+:|^\/\/|^#/.test(h)) return null;
  h = h.split('#')[0].split('?')[0];
  if (!h) return null;
  const abs = h.startsWith('/') ? h : path.posix.normalize(path.posix.join(from.endsWith('/') ? from : path.posix.dirname(from) + '/', h));
  const out = abs.replace(/index\.html$/, '');
  return out.endsWith('/') || out.endsWith('.html') ? out : null;
};
function unlink(p, html) {
  if (!STATE) return html;
  html = html.replace(/<a\b([^>]*?)\bhref="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (m, a, href, b, inner) => {
    const t = toAbs(p, href);
    if (!t || !ALL_PATHS.has(t) || live(t)) return m;
    const cls = (a + b).match(/class="([^"]*)"/);
    return `<span class="off${cls ? ' ' + cls[1] : ''}">${inner}</span>`;
  });
  return html.replace(/<link rel="alternate" hreflang="[^"]*" href="([^"]*)">\n?/g, (m, href) => { const t = toAbs(p, href); return t && ALL_PATHS.has(t) && !live(t) ? '' : m; });
}
fs.rmSync(OUT, { recursive: true, force: true });
const write = (p, content) => {
  const f = path.join(OUT, p.endsWith('/') ? p + 'index.html' : p);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
};
// Fecha de modificación real de cada página: sólo cambia cuando cambia su contenido (huella del HTML).
// Va al sitemap, a dateModified y al "Actualizado el…" visible. Google confía en lastmod sólo si es exacto.
const LASTMOD_F = path.join(ROOT, 'factory', 'lastmod.json');
const KEEP_LASTMOD = !process.env.ALL && !process.env.BUILD_DATE;
const LASTMOD = fs.existsSync(LASTMOD_F) ? JSON.parse(fs.readFileSync(LASTMOD_F, 'utf8')) : {};
const lastmodOf = {};
let written = 0;
for (const x of pages) if (live(x.p)) {
  let html = unlink(x.p, x.html);
  const core = ((html.match(/<title>[\s\S]*?<\/title>/) || [''])[0] + (html.match(/<meta name="description"[^>]*>/) || [''])[0] + (html.match(/<main[\s\S]*?<\/main>/) || [html])[0]).replace(/\?v=[0-9a-f]+/g, '');
  const h = crypto.createHash('md5').update(core).digest('hex').slice(0, 12);
  const prev = LASTMOD[x.p];
  const d = prev && prev.h === h && prev.d <= TODAY ? prev.d : TODAY;
  LASTMOD[x.p] = { h, d };
  lastmodOf[x.p] = d;
  html = html.replace(/__LASTMOD__/g, d).replace(/__LASTMOD_TXT__/g, `${D.day(d)} de ${D.monthName(D.month(d))} de ${D.year(d)}`).replace(/__LASTMOD_EN__/g, `${EN.MONTHS[D.month(d) - 1]} ${D.day(d)}, ${D.year(d)}`);
  write(x.p, html); written++;
}
if (KEEP_LASTMOD) { for (const k of Object.keys(LASTMOD)) if (!lastmodOf[k] && !ALL_PATHS.has(k)) delete LASTMOD[k]; fs.mkdirSync(path.dirname(LASTMOD_F), { recursive: true }); fs.writeFileSync(LASTMOD_F, JSON.stringify(LASTMOD, Object.keys(LASTMOD).sort(), 0).replace(/},"/g, '},\n"') + '\n'); }
// Páginas que estuvieron publicadas y ya no existen (p. ej. un año que pasó): redirección suave,
// para no perder visitas ni dejar errores 404 en Google.
let retired = 0;
if (STATE) for (const [p, st] of Object.entries(STATE.pages)) {
  if ((st.st !== 'publicada' && st.st !== 'retirada') || ALL_PATHS.has(p) || !p.endsWith('/')) continue;
  let to = p.replace(/(20\d\d)/, String(FOCUS));
  if (!ALL_PATHS.has(to) || !live(to)) { const parts = p.split('/').filter(Boolean); to = '/'; while (parts.length) { parts.pop(); const c = '/' + parts.join('/') + (parts.length ? '/' : ''); if (ALL_PATHS.has(c) && live(c)) { to = c; break; } } }
  write(p, `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc(CFG.name)}</title><link rel="canonical" href="${esc(CFG.domain + to)}"><meta http-equiv="refresh" content="0;url=${esc(U.relTo(p, to))}"></head><body><p><a href="${esc(U.relTo(p, to))}">Esta página se movió: ir a la versión actual</a></p></body></html>`);
  retired++;
}
for (const [p, c] of files) write(p, c);
// Recursos estáticos
const copyDir = (a, b) => { if (!fs.existsSync(a)) return; for (const f of fs.readdirSync(a)) { const s = path.join(a, f), t = path.join(b, f); if (fs.statSync(s).isDirectory()) { fs.mkdirSync(t, { recursive: true }); copyDir(s, t); } else fs.copyFileSync(s, t); } };
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
copyDir(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'));
copyDir(path.join(ROOT, 'static'), OUT);
fs.rmSync(path.join(OUT, 'fonts'), { recursive: true, force: true }); // la TTF de static/fonts sólo sirve para dibujar imágenes

// Sitemaps: uno por familia (en Search Console se ve qué familias indexa Google y cuáles no) y un índice.
// Sólo <loc> y <lastmod> exacto: Google ignora changefreq y priority.
const famOfP = Object.fromEntries(pages.map((x) => [x.p, x.fam]));
const smGroup = (p) => { const f = famOfP[p] || 'general'; return FAB.CORE.has(f) ? 'general' : f === 'diferencia-indice' ? 'diferencia-horaria' : f.replace(/-indice$/, ''); };
const groups = {};
for (const s of sitemap) (groups[smGroup(s.loc)] = groups[smGroup(s.loc)] || []).push(s.loc);
const smNames = Object.keys(groups).sort();
for (const g of smNames) write(`/sitemaps/${g}.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${groups[g].map((l) => `<url><loc>${CFG.domain}${l}</loc><lastmod>${lastmodOf[l] || TODAY}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${smNames.map((g) => `<sitemap><loc>${CFG.domain}/sitemaps/${g}.xml</loc><lastmod>${groups[g].map((l) => lastmodOf[l] || TODAY).sort().pop()}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
write('/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${CFG.domain}/sitemap.xml\n`);
write(`/${CFG.indexNowKey}.txt`, CFG.indexNowKey);
if (CFG.adsense.client) write('/ads.txt', `google.com, ${CFG.adsense.client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
write('/manifest.webmanifest', JSON.stringify({ name: `${CFG.name}: cuentas regresivas y feriados`, short_name: CFG.name, start_url: './', scope: './', display: 'standalone', background_color: '#ffffff', theme_color: '#d92b1a', lang: 'es', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
write('/llms.txt', `# ${CFG.name}\n\n> Cuentas regresivas en vivo y feriados oficiales (días festivos, puentes, calendarios) de países hispanohablantes, verificados con leyes y boletines oficiales.\n\n## Feriados por país\n${LIVE_CCS.map((k) => `- [${C[k].Word} ${FOCUS} ${C[k].en}](${CFG.domain}${yearUrl(k, FOCUS)}): lista oficial, ${C[k].bridge} y base legal (${C[k].law}).`).join('\n')}\n\n## Próximo feriado\n${LIVE_CCS.map((k) => `- [Próximo ${C[k].one} ${C[k].en}](${CFG.domain}/${k}/proximo-feriado/)`).join('\n')}\n\n## Cuentas regresivas\n${EVENTS.filter((e) => e.at || e.season).map((e) => `- [¿Cuánto falta para ${e.para}?](${CFG.domain}/cuanto-falta-para-${e.slug}/)`).join('\n')}\n\n## Metodología\n- [Cómo calculamos y verificamos las fechas](${CFG.domain}/acerca/)\n`);
write('/_headers', `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/og/*\n  Cache-Control: public, max-age=604800\n/*.ics\n  Content-Type: text/calendar; charset=utf-8\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
write('/sw.js', `const V='${VERSION}';self.addEventListener('install',e=>{self.skipWaiting()});self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))))});`);
write('/og-manifest.json', JSON.stringify(ogList, null, 0));
// CNAME sólo para dominio propio (GitHub Pages lo usa si publicas la carpeta dist tal cual).
const dom = new URL(CFG.domain);
if (dom.pathname === '/' && !/github\.io$|pages\.dev$|netlify\.app$/.test(dom.host)) write('/CNAME', dom.host + '\n');

console.log(`✓ ${written} páginas publicadas${STATE ? ` (de ${pages.length} posibles; el resto espera en la fábrica)` : ''}${retired ? `, ${retired} redirecciones` : ''}, ${files.length} calendarios .ics, ${sitemap.length} URLs en el sitemap → dist/  (fecha de build ${TODAY}, año foco ${FOCUS})`);
