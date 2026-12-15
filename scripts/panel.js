#!/usr/bin/env node
// "Mi panel": Visitas · Fábrica · Ingresos. Genera panel/index.html (un solo archivo, sin dependencias).
// Lee el estado de la fábrica y los datos de Search Console / Analytics. PANEL_DEMO=1 usa factory/demo.
// No se publica en el sitio: ábrelo con `node scripts/serve.js` en http://localhost:4321/panel/
const fs = require('fs');
const path = require('path');
const CFG = require('../site.config');
const FAB = require('../src/lib/factory');
const AFF = require('../src/data/afiliados');

const DEMO = !!process.env.PANEL_DEMO;
const dir = path.join(FAB.DIR, DEMO ? 'demo' : 'data');
const rd = (n, d) => { try { return JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')); } catch (e) { return d; } };
const st = FAB.loadState() || { pages: {}, runs: [], levels: {} };
const stats = FAB.readJson('stats.json', { days: {}, recordHour: { n: 0 }, recordDay: { n: 0 } });
const cat = FAB.readJson('catalog.json', { pages: [] });
const an = FAB.readJson('analisis.json', {});
const log = FAB.readLog(2000).reverse();

// ── Fábrica ──
const by = {};
for (const s of Object.values(st.pages)) by[s.st] = (by[s.st] || 0) + 1;
const core = cat.pages.filter((x) => FAB.CORE.has(x.fam)).length;
const live = (by.publicada || 0) + core;
const lastRun = (st.runs || [])[st.runs.length - 1] || null;
const lastRunEv = lastRun ? log.filter((e) => e.t >= lastRun.start && e.t <= (lastRun.end || '9')) : [];
const pick = (stage, n = 8) => lastRunEv.filter((e) => e.st === stage).slice(0, n).map((e) => ({ p: e.p, cc: e.cc, t: e.t, msg: e.msg }));
const queueTop = Object.entries(st.pages).filter(([, s]) => s.st === 'cola').sort((a, b) => (b[1].score || 0) - (a[1].score || 0)).slice(0, 8).map(([p, s]) => ({ p, cc: s.cc, msg: `puntuación ${s.score ?? '–'}` }));
const reviewing = Object.entries(st.pages).filter(([, s]) => s.st === 'revisando').slice(0, 8).map(([p, s]) => ({ p, cc: s.cc, msg: s.why }));
const lastPub = log.filter((e) => e.st === 'publicada' && e.p).slice(0, 8).map((e) => ({ p: e.p, cc: e.cc, t: e.t }));
const famRows = {};
for (const [, s] of Object.entries(st.pages)) { const r = (famRows[s.fam] = famRows[s.fam] || { fam: s.fam, name: FAB.FAMILY[s.fam] || s.fam, publicada: 0, cola: 0, revisando: 0, rechazada: 0 }); if (r[s.st] != null) r[s.st]++; }
for (const r of Object.values(famRows)) r.factor = an.famFactor ? an.famFactor[r.fam] || null : null;
const days = Object.keys(stats.days).sort();
let pagesPerDay = days.map((d) => ({ d, v: stats.days[d].total || null, pub: stats.days[d].publicadas || 0 })).filter((x) => x.v);
// En modo demo, con poco historial, se simula el crecimiento de 30 días (el panel lo marca como demostración).
if (DEMO && pagesPerDay.length < 7) { const end = pagesPerDay.length ? pagesPerDay[pagesPerDay.length - 1].v : 0; pagesPerDay = Array.from({ length: 30 }, (_, i) => ({ d: new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10), v: Math.round(417 + (end - 417) * (i / 29) ** 1.3) })); }
const titleOf = Object.fromEntries(cat.pages.map((x) => [x.p, x.t]));
const runs = (st.runs || []).slice(-48).map((r) => ({ t: r.start, v: r.published || 0, review: r.review || 0, rej: r.rejected || 0 }));
const working = lastRun && Date.now() - Date.parse(lastRun.end || lastRun.start) < 75 * 60000;

// ── Visitas ──
const gDays = rd('gsc-dias.json', { rows: [] }).rows;
const gPages = rd('gsc-paginas.json', { rows: [] }).rows;
const gCountries = rd('gsc-paises.json', { rows: [] }).rows;
const srcRows = rd('ga4-fuentes.json', { rows: [] }).rows;
const ga4Days = rd('ga4-dias.json', { rows: [] }).rows;
const affClicks = rd('ga4-afiliados.json', { clicks: null }).clicks;
const AI = /chatgpt|openai|perplexity|gemini|bard|copilot|claude\.ai|you\.com|phind/;
const OTHER_SE = /bing|yahoo|duckduckgo|ecosia|yandex|baidu|brave|qwant|naver|seznam/;
const groups = { Google: 0, 'Sin origen': 0, 'Otros buscadores': 0, YouTube: 0, 'IA (ChatGPT y otros)': 0, 'Redes sociales': 0, Otros: 0 };
for (const r of srcRows) {
  const s = r.source.toLowerCase();
  const g = /^google/.test(s) ? 'Google' : s === '(direct)' ? 'Sin origen' : AI.test(s) ? 'IA (ChatGPT y otros)' : /youtube/.test(s) ? 'YouTube' : OTHER_SE.test(s) ? 'Otros buscadores' : /facebook|instagram|t\.co|twitter|tiktok|whatsapp|pinterest|reddit|linkedin|threads/.test(s) ? 'Redes sociales' : 'Otros';
  groups[g] += r.sessions;
}
const COUNTRY = { MEX: 'México', ESP: 'España', COL: 'Colombia', ARG: 'Argentina', USA: 'Estados Unidos', PER: 'Perú', CHL: 'Chile', ECU: 'Ecuador', GTM: 'Guatemala', VEN: 'Venezuela', BOL: 'Bolivia', DOM: 'Rep. Dominicana', HND: 'Honduras', URY: 'Uruguay', PRY: 'Paraguay', CRI: 'Costa Rica', PAN: 'Panamá', SLV: 'El Salvador', NIC: 'Nicaragua', CUB: 'Cuba', PRI: 'Puerto Rico' };
const LANG = { es: 'Español', en: 'Inglés', pt: 'Portugués', fr: 'Francés', de: 'Alemán', it: 'Italiano', ca: 'Catalán', zh: 'Chino', ja: 'Japonés' };
const sum = (a, k) => a.reduce((x, r) => x + (r[k] || 0), 0);
const last7 = gDays.slice(-7);
const visitsDay = ga4Days.length ? sum(ga4Days.slice(-7), 'sessions') / Math.max(1, ga4Days.slice(-7).length) : last7.length ? sum(last7, 'clicks') / last7.length : 0;

// ── Ingresos ──
const R = Object.assign({ currency: 'USD', rpm: 3, affiliateCtr: 0.01, affiliateEpc: 0.1, goalPerDay: 100 }, CFG.revenue || {});
const affCount = {};
for (const x of cat.pages) if (x.aff && (FAB.CORE.has(x.fam) || (st.pages[x.p] && st.pages[x.p].st === 'publicada'))) affCount[x.aff] = (affCount[x.aff] || 0) + 1;
const affRows = Object.entries(AFF.PROGRAMS).map(([k, n]) => ({ k, n, pages: affCount[k] || 0, linked: !!(CFG.affiliateLinks || {})[k] }));

const DATA = {
  demo: DEMO, built: new Date().toISOString(), domain: CFG.domain, name: CFG.name,
  factory: { live, queue: by.cola || 0, review: by.revisando || 0, rejected: by.rechazada || 0, today: (stats.days[new Date().toISOString().slice(0, 10)] || {}).publicadas || 0, recordHour: stats.recordHour, recordDay: stats.recordDay, perDay: (CFG.factory || {}).perDay, working, lastRun, levels: st.levels,
    kanban: { cola: queueTop, construyendo: pick('construyendo'), comprobando: pick('comprobando'), revisando: reviewing, publicada: lastPub },
    counts: { cola: by.cola || 0, construyendo: lastRunEv.filter((e) => e.st === 'construyendo').length, comprobando: lastRunEv.filter((e) => e.st === 'comprobando').length, revisando: by.revisando || 0, publicada: live },
    log: log.filter((e) => e.p || e.st === 'claude' || e.st === 'ampliada').slice(0, 80).map((e) => ({ t: e.t, p: e.p, cc: e.cc, st: e.st, msg: e.msg })), fams: Object.values(famRows).sort((a, b) => b.publicada - a.publicada), pagesPerDay, runs },
  visits: { has: gDays.length > 0, days: gDays.map((r) => ({ d: r.date, v: r.clicks })), total28: sum(gDays.slice(-28), 'clicks'), impr28: sum(gDays.slice(-28), 'impressions'), yesterday: gDays.length ? gDays[gDays.length - 1].clicks : 0,
    top: [...gPages].sort((a, b) => b.clicks - a.clicks).slice(0, 10).map((r) => ({ p: r.page, t: (titleOf[r.page] || r.page).split(/:\s| \| /)[0], v: r.clicks, i: r.impressions, pos: +r.position.toFixed(1) })),
    sources: Object.entries(groups).filter(([, v]) => v > 0).map(([k, v]) => ({ k, v })), countries: [...gCountries].sort((a, b) => b.clicks - a.clicks).slice(0, 8).map((r) => ({ k: COUNTRY[r.country.toUpperCase()] || r.country.toUpperCase(), v: r.clicks })) },
  revenue: { ...R, visitsDay: Math.round(visitsDay), affClicks, aff: affRows },
  // Lo que aprendió la fábrica (scripts/lib/aprender.js, vía factory/analisis.json).
  learn: { confianza: an.confianza || 0, en: (st.idiomas && st.idiomas.en) || null, enUs: an.audiencia ? an.audiencia.english : null,
    audience: an.audiencia ? an.audiencia.countries.slice(0, 10).map((r) => ({ k: r.name, v: +(r.share * 100).toFixed(1) })) : [],
    langs: an.audiencia ? an.audiencia.langs.slice(0, 6).map((r) => ({ k: LANG[r.lang] || r.lang, v: +(r.share * 100).toFixed(1) })) : [],
    nuevos: (an.paisesNuevos || []).map((r) => ({ k: r.name, v: +(r.share * 100).toFixed(1) })),
    top: (an.top || []).slice(0, 8).map((r) => ({ p: r.page, t: (titleOf[r.page] || r.page).split(/:\s| \| /)[0], v: r.v, why: [r.clicks ? `${r.clicks} clic${r.clicks === 1 ? '' : 's'}` : '', r.impressions ? `${r.impressions} impr.` : '', r.visits ? `${r.visits} visita${r.visits === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ') })),
    exp: (an.experiments || []).map((x) => ({ p: x.page, v: x.v, title: x.title })) },
  informe: fs.existsSync(path.join(FAB.DIR, 'informe.md')) ? fs.readFileSync(path.join(FAB.DIR, 'informe.md'), 'utf8') : '',
};

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Mi panel · ${CFG.name}</title>
<style>
:root{color-scheme:light dark;--bg:light-dark(#f6f4f1,#111010);--card:light-dark(#fff,#1b1a19);--ink:light-dark(#151413,#f2efe9);--mute:light-dark(#69635c,#a39d95);--line:light-dark(#e7e2db,#2c2a27);--grid:light-dark(#efebe5,#252321);--red:light-dark(#d92b1a,#ff5d47);--wash:light-dark(rgba(217,43,26,.1),rgba(255,93,71,.12));--ok:light-dark(#1d7a3e,#4cc77a);--warn:light-dark(#9a6200,#f0b44c);--bad:light-dark(#b42318,#ff7a6b)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:18px 22px 0;max-width:1240px;margin:0 auto}
header h1{font-size:22px;margin:0;letter-spacing:-.01em}header h1 b{color:var(--red)}
.badge{display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:99px;font-size:13px;font-weight:700;background:var(--card);border:1px solid var(--line)}
.badge i{width:8px;height:8px;border-radius:50%;background:var(--mute)}.badge.on i{background:var(--ok);box-shadow:0 0 0 4px color-mix(in srgb,var(--ok) 25%,transparent);animation:p 1.6s infinite}
@keyframes p{50%{box-shadow:0 0 0 7px transparent}}
.demo{background:var(--warn);color:#fff;border:0}
nav{display:flex;gap:4px;margin-left:auto;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:4px}
nav button{border:0;background:none;color:var(--mute);font:inherit;font-weight:700;padding:8px 16px;border-radius:9px;cursor:pointer}
nav button[aria-selected=true]{background:var(--ink);color:var(--bg)}
main{max-width:1240px;margin:0 auto;padding:16px 22px 60px}
section[role=tabpanel]{display:none}section[role=tabpanel].on{display:block}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:6px 0 14px}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px}
.kpi small{display:block;color:var(--mute);font-weight:600;font-size:13px}.kpi b{display:block;font-size:30px;letter-spacing:-.02em;font-variant-numeric:tabular-nums;margin-top:2px}
.kpi span{font-size:12.5px;color:var(--mute)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:12px;align-items:start}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;min-width:0}
.card h2{font-size:15px;margin:0 0 2px}.card .sub{color:var(--mute);font-size:13px;margin:0 0 10px}
.chart{position:relative}.chart svg{display:block;width:100%;height:auto;overflow:visible}
.tip{position:absolute;pointer-events:none;background:var(--ink);color:var(--bg);font-size:12.5px;padding:6px 9px;border-radius:8px;white-space:nowrap;transform:translate(-50%,-115%);opacity:0;transition:opacity .1s}
.hbars{display:grid;gap:7px}.hb{display:grid;grid-template-columns:minmax(0,1.2fr) 2fr auto;gap:10px;align-items:center;font-size:13.5px}
.hb span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hbars.stack .hb{grid-template-columns:1fr auto;row-gap:3px}.hbars.stack .hb span{grid-column:1/-1}.hbars.stack .hb span a{font-weight:600}.hb i{display:block;height:12px;background:var(--red);border-radius:0 4px 4px 0;min-width:2px}.hb em{font-style:normal;font-variant-numeric:tabular-nums;color:var(--mute);min-width:44px;text-align:right}
.kanban{display:grid;grid-template-columns:repeat(5,minmax(180px,1fr));gap:10px;overflow-x:auto;padding-bottom:4px;scroll-snap-type:x mandatory}.kanban .col{scroll-snap-align:start}
.col{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px;min-height:220px}
.col h3{display:flex;justify-content:space-between;font-size:13px;margin:0 0 10px;text-transform:uppercase;letter-spacing:.04em;color:var(--mute)}.col h3 b{color:var(--ink)}
.it{border:1px solid var(--line);border-radius:10px;padding:8px 9px;margin-bottom:7px;font-size:12.5px;background:var(--bg)}
.it a{color:var(--ink);text-decoration:none;font-weight:650;overflow-wrap:break-word}.it small{display:block;color:var(--mute);margin-top:3px}
.cc{display:inline-block;font-size:10.5px;font-weight:800;text-transform:uppercase;background:var(--line);border-radius:5px;padding:1px 5px;margin-right:5px}
table{width:100%;border-collapse:collapse;font-size:13.5px}th{text-align:left;color:var(--mute);font-weight:600;font-size:12.5px;border-bottom:1px solid var(--line);padding:6px 8px}td{padding:6px 8px;border-bottom:1px solid var(--grid);vertical-align:top}td.n{text-align:right;font-variant-numeric:tabular-nums}
.scroll{overflow:auto;max-height:440px}
.st{font-weight:700;font-size:12px;padding:2px 7px;border-radius:6px;background:var(--line);white-space:nowrap}
.st.publicada{color:var(--ok)}.st.claude{background:var(--ink);color:var(--bg)}.st.rechazada{color:var(--bad)}.st.revisando{color:var(--warn)}
.empty{border:1.5px dashed var(--line);border-radius:14px;padding:18px;color:var(--mute);text-align:center}
details{margin-top:8px}summary{cursor:pointer;color:var(--mute);font-size:13px}
.calc{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:16px}.calc input{font:inherit;font-weight:700;width:110px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.big{font-size:34px;font-weight:800;letter-spacing:-.02em}
.md h1{font-size:18px}.md h2{font-size:15px;margin:16px 0 6px}.md li{margin:3px 0}.md code{background:var(--line);padding:1px 5px;border-radius:5px;font-size:12.5px}
.ok{color:var(--ok)}.no{color:var(--mute)}
@media(max-width:700px){.kpis{grid-template-columns:1fr 1fr}.kpi b{font-size:24px}header{padding:14px 14px 0}main{padding:12px 14px 40px}nav{margin-left:0;width:100%}nav button{flex:1;padding:8px 6px}.grid{grid-template-columns:1fr}}
</style></head><body>
<header><h1>Mi panel <b>·</b> ${CFG.name}</h1><span class="badge${working ? ' on' : ''}" id="badge"><i></i>${working ? 'Trabajando' : 'En pausa'}</span>${DEMO ? '<span class="badge demo">DATOS DE DEMOSTRACIÓN</span>' : ''}
<nav role="tablist"><button role="tab" aria-selected="true" data-t="visitas">Visitas</button><button role="tab" aria-selected="false" data-t="fabrica">Fábrica</button><button role="tab" aria-selected="false" data-t="ingresos">Ingresos</button></nav></header>
<main>
<section role="tabpanel" id="visitas" class="on"></section>
<section role="tabpanel" id="fabrica"></section>
<section role="tabpanel" id="ingresos"></section>
</main>
<script>const D=${JSON.stringify(DATA).replace(/</g, '\\u003c')};
${CLIENT.toString().slice(CLIENT.toString().indexOf('{') + 1, -1)}
</script></body></html>`;

function CLIENT() {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nf = (n) => (n == null ? '–' : Math.round(n).toLocaleString('es-MX'));
  const money = (n) => (D.revenue.currency === 'USD' ? 'US$' : '') + (n < 100 ? n.toFixed(2) : Math.round(n).toLocaleString('es-MX'));
  const hm = (t) => new Date(t).toLocaleString('es', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });
  const link = (p) => `<a href="${esc(D.domain + p)}" target="_blank" rel="noopener">${esc(p).replace(/([/-])/g, "$1<wbr>")}</a>`;
  // Gráfico de columnas o línea, una sola serie, con tooltip al pasar el cursor y tabla de datos.
  function chart(rows, { type = 'bar', fmtX = (x) => x, label = 'Valor', h = 190 } = {}) {
    if (!rows.length) return '<div class="empty">Sin datos todavía</div>';
    const W = 640, H = h, L = 44, B = 22, T = 10;
    const max = Math.max(...rows.map((r) => r.v)) || 1;
    const step = Math.pow(10, Math.floor(Math.log10(max)));
    const top = Math.ceil(max / step) * step;
    const ticks = [0, top / 2, top];
    const x = (i) => L + (rows.length === 1 ? (W - L) / 2 : (i * (W - L - 10)) / (rows.length - 1)) + (type === 'bar' ? 0 : 0);
    const y = (v) => T + (H - T - B) * (1 - v / top);
    const bw = Math.min(24, ((W - L - 10) / rows.length) * 0.62);
    let marks = '';
    if (type === 'bar') marks = rows.map((r, i) => { const cx = L + 5 + ((i + 0.5) * (W - L - 10)) / rows.length; const yy = y(r.v); const hh = H - B - yy; return `<path d="M${cx - bw / 2},${H - B}V${yy + Math.min(4, hh)}q0,-4 4,-4h${bw - 8}q4,0 4,4V${H - B}Z" fill="var(--red)" data-i="${i}" data-x="${cx}" data-y="${yy}"/><rect x="${cx - ((W - L - 10) / rows.length) / 2}" y="${T}" width="${(W - L - 10) / rows.length}" height="${H - T - B}" fill="transparent" data-i="${i}" data-x="${cx}" data-y="${yy}"/>`; }).join('');
    else { const pts = rows.map((r, i) => `${x(i)},${y(r.v)}`).join(' '); marks = `<polygon points="${x(0)},${H - B} ${pts} ${x(rows.length - 1)},${H - B}" fill="var(--wash)"/><polyline points="${pts}" fill="none" stroke="var(--red)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(rows.length - 1)}" cy="${y(rows[rows.length - 1].v)}" r="4.5" fill="var(--red)" stroke="var(--card)" stroke-width="2"/>` + rows.map((r, i) => `<rect x="${x(i) - (W - L) / rows.length / 2}" y="${T}" width="${(W - L) / rows.length}" height="${H - T - B}" fill="transparent" data-i="${i}" data-x="${x(i)}" data-y="${y(r.v)}"/>`).join(''); }
    const grid = ticks.map((t) => `<line x1="${L}" x2="${W}" y1="${y(t)}" y2="${y(t)}" stroke="var(--grid)"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="var(--mute)">${t >= 10000 ? Math.round(t / 1000) + 'K' : nf(t)}</text>`).join('');
    const lab = [0, Math.floor(rows.length / 2), rows.length - 1].filter((v, i, a) => a.indexOf(v) === i).map((i) => `<text x="${type === 'bar' ? L + 5 + ((i + 0.5) * (W - L - 10)) / rows.length : x(i)}" y="${H - 5}" text-anchor="middle" font-size="11" fill="var(--mute)">${esc(fmtX(rows[i].d))}</text>`).join('');
    const lastV = `<text x="${W}" y="${Math.max(12, y(rows[rows.length - 1].v) - 10)}" text-anchor="end" font-size="12" font-weight="700" fill="var(--ink)">${nf(rows[rows.length - 1].v)}</text>`;
    const id = 'c' + Math.random().toString(36).slice(2, 8);
    setTimeout(() => {
      const box = document.getElementById(id); if (!box) return;
      const tip = box.querySelector('.tip'); const svg = box.querySelector('svg');
      svg.addEventListener('mousemove', (e) => { const t = e.target.closest('[data-i]'); if (!t) { tip.style.opacity = 0; return; } const r = rows[+t.dataset.i]; const k = svg.getBoundingClientRect().width / W; tip.style.left = (+t.dataset.x * k) + 'px'; tip.style.top = (+t.dataset.y * k) + 'px'; tip.textContent = `${fmtX(r.d)} · ${nf(r.v)} ${label}`; tip.style.opacity = 1; });
      svg.addEventListener('mouseleave', () => { tip.style.opacity = 0; });
    });
    return `<div class="chart" id="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${grid}${marks}${lab}${lastV}</svg><div class="tip"></div></div><details><summary>Ver tabla</summary><div class="scroll"><table><tr><th>Fecha</th><th>${esc(label)}</th></tr>${rows.map((r) => `<tr><td>${esc(fmtX(r.d))}</td><td class="n">${nf(r.v)}</td></tr>`).join('')}</table></div></details>`;
  }
  const hbars = (rows, fmt = nf, cls = '') => { if (!rows.length) return '<div class="empty">Sin datos todavía</div>'; const max = Math.max(...rows.map((r) => r.v)) || 1; return `<div class="hbars ${cls}">${rows.map((r) => `<div class="hb"><span title="${esc(r.k)}">${r.html || esc(r.k)}</span><i style="width:${(100 * r.v) / max}%"></i><em>${fmt(r.v, r)}</em></div>`).join('')}</div>`; };
  const day = (d) => { const [y, m, dd] = String(d).split('-'); return `${+dd} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][+m - 1]}`; };
  const md = (s) => s.split('\n').map((l) => l.startsWith('# ') ? `<h1>${esc(l.slice(2))}</h1>` : l.startsWith('## ') ? `<h2>${esc(l.slice(3))}</h2>` : /^\s*(\d+\.|-) /.test(l) ? `<li style="margin-left:${l.match(/^\s*/)[0].length * 6}px">${esc(l.replace(/^\s*(\d+\.|-) /, ''))}</li>` : l.startsWith('|') ? (/^\|[-:| ]+\|$/.test(l) ? '' : `<div style="font-family:ui-monospace,monospace;font-size:12px">${esc(l)}</div>`) : l ? `<p>${esc(l)}</p>` : '').join('').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/_(.+?)_/g, '<i>$1</i>');

  // ── Visitas ──
  const V = D.visits, L = D.learn;
  const pct = (v) => `${String(v).replace('.', ',')}%`;
  const share = (k) => { const t = V.sources.reduce((a, b) => a + b.v, 0) || 1; return (100 * k) / t; };
  $('#visitas').innerHTML = `<div class="kpis">
<div class="kpi"><small>Visitas de Google · 28 días</small><b>${nf(V.total28)}</b><span>${nf(V.impr28)} impresiones</span></div>
<div class="kpi"><small>Visitas de Google · último día</small><b>${nf(V.yesterday)}</b><span>Search Console va 2 días atrasado</span></div>
<div class="kpi"><small>Páginas en la web</small><b>${nf(D.factory.live)}</b><span>${nf(D.factory.today)} publicadas hoy</span></div>
<div class="kpi"><small>En cola</small><b>${nf(D.factory.queue)}</b><span>esperando su turno</span></div></div>
${V.has ? '' : `<div class="empty" style="margin-bottom:12px">Todavía no hay datos de Google. Conecta Search Console (pasos en <code>factory/README.md</code>) y el panel se llena solo cada hora.</div>`}
<div class="grid">
<div class="card"><h2>Páginas en la web</h2><p class="sub">Total publicado al final de cada día${D.demo ? ' (simulado)' : ''}</p>${chart(D.factory.pagesPerDay.map((r) => ({ d: r.d, v: r.v })), { fmtX: day, label: 'páginas' })}</div>
<div class="card"><h2>Visitas de Google por día</h2><p class="sub">Clics desde Google (Search Console)</p>${chart(V.days, { type: 'line', fmtX: day, label: 'visitas' })}</div>
<div class="card"><h2>Páginas que más traen de Google</h2><p class="sub">Clics en 28 días</p>${hbars(V.top.map((r) => ({ k: r.p, v: r.v, html: `<a href="${esc(D.domain + r.p)}" target="_blank" rel="noopener" title="${esc(r.p)} · posición media ${r.pos}">${esc(r.t)}</a>` })), nf, 'stack')}</div>
<div class="card"><h2>Cómo llegan</h2><p class="sub">Sesiones por origen (Analytics 4)</p>${hbars(V.sources.sort((a, b) => b.v - a.v).map((r) => ({ k: r.k, v: r.v })), (v) => `${nf(v)} · ${share(v).toFixed(0)}%`)}</div>
<div class="card"><h2>Público por país</h2><p class="sub">Impresiones de Google y visitas no directas (sin las tuyas)</p>${hbars(L.audience, pct)}</div>
<div class="card"><h2>Idioma del navegador</h2><p class="sub">Visitas no directas (Analytics 4)</p>${hbars(L.langs, pct)}<p class="sub" style="margin-top:10px">${L.en && L.en.activo ? `<b>Sección en inglés activa</b> desde ${esc(L.en.desde)}.` : `Sección en inglés <b>en espera</b>: se activa sola cuando el público de EE. UU. llegue al 8%${L.enUs ? ` (hoy ${(L.enUs.usShare * 100).toFixed(1)}%)` : ''}.`}</p></div>
</div>`;

  // ── Fábrica ──
  const F = D.factory;
  const STAGES = [['cola', 'En cola'], ['construyendo', 'Construyendo'], ['comprobando', 'Comprobando'], ['revisando', 'Revisando'], ['publicada', 'Publicada']];
  const it = (x) => `<div class="it">${x.cc ? `<span class="cc">${esc(x.cc)}</span>` : ''}${x.p ? link(x.p) : ''}<small>${[x.t ? hm(x.t) : '', esc(x.msg || '')].filter(Boolean).join(' · ')}</small></div>`;
  const stLabel = { cola: 'En cola', construyendo: 'Construyendo', comprobando: 'Comprobando', revisando: 'Revisando', publicada: 'Publicada', rechazada: 'Rechazada', retirada: 'Retirada', aprobada: 'Aprobada', ampliada: 'Ampliada', claude: 'Claude' };
  $('#fabrica').innerHTML = `<div class="kpis">
<div class="kpi"><small>Publicadas hoy</small><b>${nf(F.today)}</b><span>límite ${nf(F.perDay)} al día</span></div>
<div class="kpi"><small>Páginas en la web</small><b>${nf(F.live)}</b><span>${nf(F.queue)} en cola · ${nf(F.review)} en revisión</span></div>
<div class="kpi"><small>Récord en una hora</small><b>${nf(F.recordHour.n)}</b><span>${esc(F.recordHour.at || '')}</span></div>
<div class="kpi"><small>Récord en un día</small><b>${nf(F.recordDay.n)}</b><span>${esc(F.recordDay.date || '')}</span></div></div>
<div class="kanban">${STAGES.map(([k, n]) => `<div class="col"><h3>${n}<b>${nf(F.counts[k])}</b></h3>${(F.kanban[k] || []).map(it).join('') || '<div class="it"><small>Nada ahora mismo</small></div>'}${k === 'construyendo' || k === 'comprobando' ? `<small class="no">Último ciclo${F.lastRun ? ': ' + hm(F.lastRun.start) : ''}</small>` : ''}</div>`).join('')}</div>
<div class="grid" style="margin-top:12px">
<div class="card"><h2>Publicadas por ciclo</h2><p class="sub">Últimos ${F.runs.length} ciclos (uno por hora)</p>${chart(F.runs.map((r) => ({ d: r.t, v: r.v })), { fmtX: (t) => hm(t), label: 'publicadas' })}</div>
<div class="card"><h2>Familias</h2><p class="sub">Publicadas · en cola · factor según Google</p><div class="scroll"><table><tr><th>Familia</th><th>Publ.</th><th>Cola</th><th>Rev.</th><th>Factor</th></tr>${F.fams.map((r) => `<tr><td>${esc(r.name)}</td><td class="n">${nf(r.publicada)}</td><td class="n">${nf(r.cola)}</td><td class="n">${nf(r.revisando)}</td><td class="n">${r.factor ? '×' + r.factor.toFixed(2) : '–'}</td></tr>`).join('')}</table></div></div>
</div>
<div class="grid" style="margin-top:12px">
<div class="card"><h2>Lo que aprendió</h2><p class="sub">Confianza en los datos: <b>${Math.round(L.confianza * 100)}%</b>. Con pocos datos la fábrica casi no cambia su orden; con más, los datos mandan.</p>
${L.top.length ? `<p class="sub" style="margin:10px 0 4px">Lo que mejor funciona (y la fábrica multiplica: sus vecinas y el mismo tipo en otros países)</p>${hbars(L.top.map((r) => ({ k: r.p, v: r.v, why: r.why, html: `<a href="${esc(D.domain + r.p)}" target="_blank" rel="noopener" title="${esc(r.p)}">${esc(r.t)}</a>` })), (v, r) => esc(r.why), 'stack')}` : ''}
${L.nuevos.length ? `<p class="sub" style="margin:12px 0 4px"><b>Países con público que el sitio aún no tiene</b></p>${hbars(L.nuevos, pct)}` : ''}</div>
<div class="card"><h2>Experimentos de títulos</h2><p class="sub">Cada título que Claude reescribe se mide 14 días antes y 14 después; si empeora, vuelve al anterior solo</p>${L.exp.length ? `<table><tr><th>Página</th><th>Resultado</th></tr>${L.exp.map((x) => `<tr><td>${link(x.p)}<br><small class="no">${esc(x.title)}</small></td><td><span class="st ${x.v === 'mejoró' ? 'publicada' : x.v === 'empeoró' ? 'rechazada' : 'cola'}">${esc(x.v)}</span></td></tr>`).join('')}</table>` : '<div class="empty">Todavía no hay títulos con 14 días de datos.</div>'}</div></div>
<div class="card" style="margin-top:12px"><h2>Actividad</h2><p class="sub">Claude y la fábrica, en tiempo real</p><div class="scroll"><table><tr><th>Hora</th><th>Página</th><th>País</th><th>Estado</th></tr>${F.log.map((e) => `<tr><td>${hm(e.t)}</td><td>${e.p ? link(e.p) + '<br>' : ''}<small class="no">${esc(e.msg || '')}</small></td><td>${e.cc ? `<span class="cc">${esc(e.cc)}</span>` : ''}</td><td><span class="st ${esc(e.st)}">${esc(stLabel[e.st] || e.st)}</span></td></tr>`).join('')}</table></div></div>
<div class="card md" style="margin-top:12px">${md(D.informe) || '<div class="empty">Sin informe todavía</div>'}</div>`;

  // ── Ingresos ──
  const R = D.revenue;
  const perVisit = R.rpm / 1000 + R.affiliateCtr * R.affiliateEpc;
  const est = (v) => ({ ads: (v * R.rpm) / 1000, aff: v * R.affiliateCtr * R.affiliateEpc });
  const e = est(R.visitsDay);
  $('#ingresos').innerHTML = `<div class="kpis">
<div class="kpi"><small>Estimado por día</small><b>${money(e.ads + e.aff)}</b><span>${nf(R.visitsDay)} visitas/día (promedio 7 días)</span></div>
<div class="kpi"><small>Estimado por mes</small><b>${money((e.ads + e.aff) * 30)}</b><span>AdSense + afiliados</span></div>
<div class="kpi"><small>Estimado por año</small><b>${money((e.ads + e.aff) * 365)}</b><span>si el tráfico se mantiene</span></div>
<div class="kpi"><small>Clics en afiliados · 28 días</small><b>${R.affClicks == null ? '–' : nf(R.affClicks)}</b><span>evento "afiliado" en Analytics 4</span></div></div>
<div class="grid">
<div class="card"><h2>De dónde sale</h2><p class="sub">Supuestos editables en site.config.js → revenue</p><table>
<tr><td>AdSense: ${money(R.rpm)} por cada 1.000 visitas</td><td class="n">${money(e.ads)}/día</td></tr>
<tr><td>Afiliados: ${(R.affiliateCtr * 100).toFixed(1)}% de clics × ${money(R.affiliateEpc)} por clic</td><td class="n">${money(e.aff)}/día</td></tr>
<tr><td><b>Total por cada 1.000 visitas</b></td><td class="n"><b>${money(perVisit * 1000)}</b></td></tr></table>
<p class="sub" style="margin-top:10px">Es una estimación: cambia el RPM por el real de tu cuenta de AdSense en cuanto lo tengas.</p></div>
<div class="card"><h2>¿Cuántas visitas necesito?</h2><p class="sub">Meta de ingresos por día</p><div class="calc"><label>Quiero ganar <input id="goal" type="number" min="1" value="${R.goalPerDay}"> al día</label></div><p class="big" id="need"></p><p class="sub" id="need2"></p></div>
<div class="card"><h2>Afiliados por tipo de página y país</h2><p class="sub">Asignados automáticamente (src/data/afiliados.js); se muestran cuando pegas tu enlace</p><table><tr><th>Programa</th><th>Páginas</th><th>Enlace</th></tr>${R.aff.map((a) => `<tr><td>${esc(a.n)}</td><td class="n">${nf(a.pages)}</td><td>${a.linked ? '<span class="ok">✓ activo</span>' : '<span class="no">falta darse de alta</span>'}</td></tr>`).join('')}</table></div>
</div>`;
  const upd = () => { const g = +$('#goal').value || 0; const v = perVisit ? g / perVisit : 0; $('#need').textContent = `${nf(v)} visitas al día`; $('#need2').textContent = R.visitsDay ? `Hoy tienes ${nf(R.visitsDay)}: te falta multiplicar por ${(v / Math.max(1, R.visitsDay)).toFixed(1)}.` : `Unas ${nf(v * 30)} al mes.`; };
  $('#goal').addEventListener('input', upd); upd();

  // Pestañas
  for (const b of document.querySelectorAll('nav button')) b.addEventListener('click', () => { for (const x of document.querySelectorAll('nav button')) x.setAttribute('aria-selected', x === b); for (const s of document.querySelectorAll('[role=tabpanel]')) s.classList.toggle('on', s.id === b.dataset.t); location.hash = b.dataset.t; });
  const h = location.hash.slice(1); if (h) { const b = document.querySelector(`nav button[data-t="${h}"]`); if (b) b.click(); }
  // Se recarga sola cada 5 minutos (la fábrica corre cada hora).
  setTimeout(() => location.reload(), 300000);
}

fs.mkdirSync(path.join(FAB.ROOT, 'panel'), { recursive: true });
fs.writeFileSync(path.join(FAB.ROOT, 'panel', 'index.html'), html);
console.log(`✓ panel/index.html${DEMO ? ' (DEMO)' : ''}`);
