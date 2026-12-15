// Componentes HTML compartidos. Todo texto variable pasa por esc().
const D = require('../lib/dates');
const CFG = require('../../site.config');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Rutas relativas: el sitio funciona en la raíz de un dominio, en una subcarpeta o abierto como archivos.
function relTo(from, to) {
  const dir = from.endsWith('/') ? from : from.slice(0, from.lastIndexOf('/') + 1);
  const depth = dir.split('/').filter(Boolean).length;
  let r = '../'.repeat(depth) + to.replace(/^\//, '');
  if (!r) r = './';
  if (process.env.LINK_INDEX && (r.endsWith('/') || r === '')) r += 'index.html';
  return r;
}

const ICONS = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.6.1a8.2 8.2 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.5 13.5 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.8a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.2A11.8 11.8 0 0 0 1.8 17.8L.1 24l6.4-1.7A11.8 11.8 0 0 0 23.9 12a11.7 11.7 0 0 0-3.5-8.4z"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
};

// ── Documento completo ─────────────────────────────────────────
function layout(p) {
  const { ctx, title, description, body, jsonld = [], alternates = [], og = 'default', cc, noindex, data, crumbs } = p;
  const EN = p.lang === 'en'; // sección en inglés (/en/): mismo diseño, textos de la interfaz en inglés
  const L = ctx.L;
  const canonical = CFG.domain + ctx.path.replace(/index\.html$/, '');
  const ogImg = `${CFG.domain}/og/${og}.png`;
  const a = CFG.analytics;
  const ld = [...jsonld];
  // Página y sitio como entidades: Google entiende quién publica, en qué idioma y cuándo cambió (__LASTMOD__ lo pone build.js).
  const lang = EN ? 'en-US' : cc ? require('../data/countries')[cc].locale : 'es';
  if (!noindex) {
    const isHome = ctx.path === '/';
    if (isHome) ld.push({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebSite', '@id': `${CFG.domain}/#website`, url: `${CFG.domain}/`, name: CFG.name, inLanguage: 'es', publisher: { '@id': `${CFG.domain}/#org` } },
      { '@type': 'Organization', '@id': `${CFG.domain}/#org`, name: CFG.name, url: `${CFG.domain}/`, logo: { '@type': 'ImageObject', url: `${CFG.domain}/icons/icon-512.png`, width: 512, height: 512 } },
    ] });
    ld.push({ '@context': 'https://schema.org', '@type': p.pageType || 'WebPage', '@id': `${canonical}#webpage`, url: canonical, name: title, description, inLanguage: lang,
      isPartOf: { '@id': `${CFG.domain}/#website` }, publisher: { '@id': `${CFG.domain}/#org` }, dateModified: '__LASTMOD__',
      primaryImageOfPage: { '@type': 'ImageObject', url: ogImg, width: 1200, height: 630 } });
  }
  if (crumbs && crumbs.length) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: CFG.domain + c[1] })) });
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
${noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">'}
${alternates.map(([hl, href]) => `<link rel="alternate" hreflang="${hl}" href="${esc(CFG.domain + href)}">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(CFG.name)}">
<meta property="og:title" content="${esc(p.ogTitle || title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImg)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="${EN ? 'en_US' : cc ? require('../data/countries')[cc].locale.replace('-', '_') : 'es_ES'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#d92b1a">
${CFG.verification.google ? `<meta name="google-site-verification" content="${esc(CFG.verification.google)}">` : ''}
${CFG.verification.bing ? `<meta name="msvalidate.01" content="${esc(CFG.verification.bing)}">` : ''}
<link rel="icon" href="${L('/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${L('/icons/apple-touch-icon.png')}">
<link rel="manifest" href="${L('/manifest.webmanifest')}">
<link rel="preload" href="${L('/assets/fonts/archivo-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${L('/assets/site.css')}?v=${ctx.v}">
${ld.map((o) => `<script type="application/ld+json">${json(o)}</script>`).join('\n')}
${CFG.adsense.client ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(CFG.adsense.client)}" crossorigin="anonymous"></script>` : ''}
${a.ga4 ? `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}var G='granted',D='denied';gtag('consent','default',{ad_storage:D,ad_user_data:D,ad_personalization:D,analytics_storage:D,region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'],wait_for_update:500});gtag('consent','default',{ad_storage:G,ad_user_data:G,ad_personalization:G,analytics_storage:G});try{if(localStorage.getItem('consentimiento')==='si')gtag('consent','update',{ad_storage:G,ad_user_data:G,ad_personalization:G,analytics_storage:G})}catch(e){}gtag('js',new Date());gtag('config','${esc(a.ga4)}');</script><script async src="https://www.googletagmanager.com/gtag/js?id=${esc(a.ga4)}"></script>` : ''}
${a.plausible ? `<script defer data-domain="${esc(a.plausible)}" src="https://plausible.io/js/script.js"></script>` : ''}
</head>
<body${cc ? ` data-cc="${cc}"` : ''}>
<a class="skip" href="#main">${EN ? 'Skip to content' : 'Saltar al contenido'}</a>
${EN ? headerEn(ctx) : header(ctx, cc)}
<div class="geo" id="geo" role="status"><div class="wrap"><span id="geo-t"></span><button type="button" id="geo-x" aria-label="Cerrar aviso">×</button></div></div>
<main id="main">
${crumbs && crumbs.length > 1 ? `<nav class="crumbs wrap" aria-label="${EN ? 'Breadcrumb' : 'Migas de pan'}"><ol>${crumbs.map((c, i) => i === crumbs.length - 1 ? `<li aria-current="page">${esc(c[0])}</li>` : `<li><a href="${L(c[1])}">${esc(c[0])}</a></li>`).join('')}</ol></nav>` : ''}
${body}
${noindex ? '' : EN ? `<p class="updated wrap">Updated <time datetime="__LASTMOD__">__LASTMOD_EN__</time>. Dates checked against official sources.</p>` : `<p class="updated wrap">Actualizado el <time datetime="__LASTMOD__">__LASTMOD_TXT__</time>. Datos verificados con fuentes oficiales.</p>`}
</main>
${EN ? footerEn(ctx) : footer(ctx)}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>window.FALTAN=${json({ base: L('/'), cc: EN ? null : cc || null, lang: EN ? 'en' : 'es', tz: ctx.tzMap, names: ctx.names, slugs: ctx.slugs, page: data || null, v: ctx.v })}</script>
<script src="${L('/assets/app.js')}?v=${ctx.v}" defer></script>
${a.cloudflare ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${esc(a.cloudflare)}"}'></script>` : ''}
</body>
</html>`;
}

function header(ctx, cc) {
  const L = ctx.L;
  const C = require('../data/countries');
  const cur = cc || null;
  const items = (ctx.liveCcs || require('../lib/active')).map((k) => `<li><a href="${L(`/${k}/`)}"${k === cur ? ' aria-current="true"' : ''} data-cc-link="${k}">${esc(C[k].name)} <span>${esc(C[k].Word)}</span></a></li>`).join('');
  const c = cur ? C[cur] : null;
  return `<header class="top"><div class="wrap">
<a class="logo" href="${L('/')}" aria-label="${esc(CFG.name)}, inicio"><i></i><span>${esc(CFG.name.toLowerCase())}<b>.</b></span></a>
<nav class="nav" aria-label="Principal">
${c ? `<a class="keep" href="${L(`/${cur}/proximo-feriado/`)}">Próximo ${esc(c.one)}</a><a href="${L(`/${cur}/${c.bridgeSlug}-${ctx.nextYear}/`)}">${esc(c.Bridge)}</a><a href="${L(`/${cur}/calendario-${ctx.nextYear}/`)}">Calendario</a>` : `<a class="keep" href="${L('/cuenta-regresiva/')}">Crear cuenta regresiva</a><a href="${L('/que-dia-es-hoy/')}">¿Qué día es hoy?</a>`}
<details class="pick"><summary aria-label="Elegir país">${cur ? `<span class="cc">${cur}</span>` : 'País'}</summary><ul>${items}</ul></details>
</nav></div></header>`;
}

function footer(ctx) {
  const L = ctx.L;
  const C = require('../data/countries');
  const y = ctx.nextYear;
  const col = (t, links) => `<div><h4>${esc(t)}</h4><ul>${links.map(([n, h]) => `<li><a href="${L(h)}">${esc(n)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="foot"><div class="wrap">
<div class="foot-grid">
${col(`Feriados ${y} por país`, (ctx.liveCcs || require('../lib/active')).map((k) => [C[k].name, `/${k}/${C[k].slug}-${y}/`]))}
${col('Cuentas regresivas', [['Navidad', '/cuanto-falta-para-navidad/'], ['Año Nuevo', '/cuanto-falta-para-ano-nuevo/'], ['Día de las Madres', '/cuanto-falta-para-el-dia-de-las-madres/'], ['Semana Santa', '/cuanto-falta-para-semana-santa/'], ['Mi cumpleaños', '/cuanto-falta-para-mi-cumpleanos/'], ['Crea la tuya', '/cuenta-regresiva/']])}
${col('Herramientas', [['¿Qué día es hoy?', '/que-dia-es-hoy/'], ...(C.mx && C.mx.school ? [['Calendario escolar SEP', `/mx/${C.mx.school.slug}/`]] : []), ['Festivos por comunidad (España)', `/es/festivos-${y}/`], ['Todas las páginas', '/mapa-del-sitio/']])}
${col(CFG.name, [['Acerca de y metodología', '/acerca/'], ['Contacto', '/contacto/'], ['Privacidad', '/privacidad/'], ['Aviso legal', '/aviso-legal/']])}
</div>
<p class="legal">© ${ctx.buildYear} ${esc(CFG.name)}. Fechas verificadas con leyes y boletines oficiales de cada país. Revisa siempre la publicación oficial si tienes que tomar una decisión laboral o legal.</p>
</div></footer>`;
}

// Cabecera y pie de la sección en inglés (/en/). Enlaces sólo a páginas en inglés y a la portada en español.
function headerEn(ctx) {
  const L = ctx.L;
  return `<header class="top"><div class="wrap">
<a class="logo" href="${L('/en/')}" aria-label="${esc(CFG.name)}, home"><i></i><span>${esc(CFG.name.toLowerCase())}<b>.</b></span></a>
<nav class="nav" aria-label="Main">
<a class="keep" href="${L('/en/us/')}">US holidays</a><a href="${L('/en/how-many-days-until/')}">Days until…</a><a href="${L('/')}" hreflang="es" lang="es">Español</a>
</nav></div></header>`;
}
function footerEn(ctx) {
  const L = ctx.L;
  const y = ctx.nextYear;
  const col = (t, links) => `<div><h4>${esc(t)}</h4><ul>${links.map(([n, h]) => `<li><a href="${L(h)}">${esc(n)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="foot"><div class="wrap">
<div class="foot-grid">
${col('United States', [['Next federal holiday', '/en/us/'], [`Federal holidays ${y}`, `/en/us/federal-holidays-${y}/`], ['Feriados en español', '/us/']])}
${col('Countdowns', [['Christmas', '/en/days-until-christmas/'], ['New Year', '/en/days-until-new-year/'], ['Thanksgiving', '/en/days-until-thanksgiving/'], ['4th of July', '/en/days-until-4th-of-july/'], ['Halloween', '/en/days-until-halloween/']])}
${col('Tools', [['How many days until…', '/en/how-many-days-until/'], ['All countdowns', '/en/'], ['Faltan en español', '/']])}
${col(CFG.name, [['About (Spanish)', '/acerca/'], ['Contact', '/contacto/'], ['Privacy', '/privacidad/']])}
</div>
<p class="legal">© ${ctx.buildYear} ${esc(CFG.name)}. Federal holiday dates follow 5 U.S.C. 6103 and the U.S. Office of Personnel Management. Always check the official source before making a work or legal decision.</p>
</div></footer>`;
}

// ── Piezas ────────────────────────────────────────────────────
// Cuenta regresiva. occ: lista de fechas 'YYYY-MM-DD' / 'YYYY-MM-DDTHH:MM' o milisegundos.
function countdown({ occ, label, todayText, big, lang }) {
  const EN = lang === 'en';
  return `<div class="cd" data-occ='${esc(JSON.stringify(occ))}'>
<div class="count" aria-live="off" aria-label="${esc(label || (EN ? 'Countdown' : 'Cuenta regresiva'))}">
<div class="big"><b data-u="d">–</b><span>${esc(big || (EN ? 'days' : 'días'))}</span></div><div><b data-u="h">–</b><span>${EN ? 'hours' : 'horas'}</span></div><div><b data-u="m">–</b><span>min</span></div><div><b data-u="s">–</b><span>${EN ? 'sec' : 'seg'}</span></div>
</div>
<p class="today-msg">${esc(todayText || (EN ? 'It’s today!' : '¡Es hoy!'))}</p>
</div>`;
}

const EN_M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN_D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function leaf(date, note, lang) {
  const EN = lang === 'en';
  return `<div class="leaf" aria-hidden="true" data-leaf="${date}"><div class="leaf-m">${EN ? EN_M[D.month(date) - 1] : D.monthName(D.month(date))}</div><div class="leaf-d">${D.day(date)}</div><div class="leaf-w">${EN ? EN_D[D.weekday(date)] : D.DAYS[D.weekday(date)]} ${D.year(date)}</div>${note ? `<div class="leaf-n">${esc(note)}</div>` : ''}</div>`;
}

function mini(date, alt) {
  return `<div class="mini${alt ? ' alt' : ''}" aria-hidden="true"><b>${MONTHS_SHORT[D.month(date) - 1]}</b><span>${D.day(date)}</span></div>`;
}

const TYPE_TAG = {
  feriado: ['f', 'Feriado'], especial: ['f', 'Feriado especial'], puente: ['p', 'No laborable turístico'],
  'no-laborable': ['n', 'No laborable'], regional: ['n', 'Regional'], observancia: ['o', 'No es feriado'],
};
function tag(type, cc) {
  let [k, t] = TYPE_TAG[type] || ['o', type];
  if (type === 'feriado') t = cc === 'mx' ? 'Descanso obligatorio' : cc === 'gt' || cc === 'sv' ? 'Asueto' : cc === 'co' || cc === 'es' ? 'Festivo' : 'Feriado';
  if (type === 'regional' && cc === 'es') t = 'Según comunidad';
  // Uruguay: "no laborable" es el feriado pago (se descansa); los demás son "feriados laborables".
  if (cc === 'uy') t = type === 'feriado' ? 'No laborable pago' : type === 'no-laborable' ? 'Feriado laborable' : t;
  return `<span class="tag ${k}">${esc(t)}</span>`;
}

// Lista de feriados de un año. link(h) devuelve la URL de detalle o null.
function holidayList(ctx, cc, list, link) {
  return `<ul class="hl">${list.map((h) => {
    const url = link && link(h);
    const name = url ? `<a href="${ctx.L(url)}">${esc(h.name)}</a>` : esc(h.name);
    const moved = h.base ? `Se conmemora el ${D.shortDate(h.base)} y se traslada al ${D.DAYS[D.weekday(h.date)]}. ` : '';
    return `<li data-d="${h.date}">${mini(h.date, h.type === 'observancia')}<div><h3>${name}${tag(h.type, cc)}</h3><p>${esc(moved + (h.desc || ''))}</p></div><div class="rt"><b>${D.DAYS[D.weekday(h.date)]}</b><span data-rel="${h.date}"></span></div></li>`;
  }).join('')}</ul>`;
}

// Mes en cuadrícula (semana empieza en lunes).
function monthGrid(y, m, list, opts = {}) {
  const map = new Map();
  for (const h of list) if (!map.has(h.date)) map.set(h.date, h);
  const first = D.iso(y, m, 1);
  const pad = (D.weekday(first) + 6) % 7;
  const n = D.daysInMonth(y, m);
  let cells = '';
  for (let i = 0; i < pad; i++) cells += '<span></span>';
  for (let d = 1; d <= n; d++) {
    const s = D.iso(y, m, d);
    const h = map.get(s);
    const w = D.weekday(s);
    let cls = w === 0 || w === 6 ? 'we' : '';
    if (h) cls += h.type === 'observancia' ? ' o' : h.type === 'feriado' || h.type === 'especial' ? ' h' : ' r';
    const t = h ? ` title="${esc(h.name)}"` : '';
    cells += `<span class="${cls.trim()}" data-date="${s}"${t}>${d}${opts.big && h ? `<small>${esc(h.short)}</small>` : ''}</span>`;
  }
  const head = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => `<b>${x}</b>`).join('');
  const title = opts.href ? `<a href="${opts.href}">${D.monthName(m)}</a>` : D.monthName(m);
  return `<div class="month${opts.big ? ' big-month' : ''}">${opts.noTitle ? '' : `<h3>${title}${opts.big ? '' : ''}</h3>`}<div class="mg">${head}${cells}</div></div>`;
}

const legend = (cc) => `<div class="legend"><span><i class="h"></i>${cc === 'co' || cc === 'es' ? 'Festivo' : cc === 'gt' || cc === 'sv' ? 'Asueto' : cc === 'uy' ? 'No laborable pago' : 'Feriado'}</span><span><i class="r"></i>${cc === 'uy' ? 'Feriado laborable' : 'No laborable o regional'}</span><span><i class="o"></i>Fecha especial (se trabaja)</span></div>`;

// Tira de días de un bloque (para puentes).
function strip(start, end, offSet, takeSet) {
  let out = '';
  for (let d = start; d <= end; d = D.addDays(d, 1)) {
    const w = D.weekday(d);
    const cls = takeSet && takeSet.has(d) ? 'v' : offSet.has(d) ? 'h' : w === 0 || w === 6 ? 'w' : '';
    out += `<i class="${cls}" title="${D.longDate(d, false)}">${D.DAYS_SHORT[w]}</i>`;
  }
  return `<div class="strip" aria-hidden="true">${out}</div>`;
}

function share({ text, url, title, lang }) {
  const EN = lang === 'en';
  return `<div class="btns noprint">
<a class="btn wa" data-share="wa" data-text="${esc(text)}" data-url="${esc(url)}" href="https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}" rel="noopener" target="_blank">${ICONS.wa}${EN ? 'Share on WhatsApp' : 'Compartir por WhatsApp'}</a>
<button class="btn" type="button" data-share="native" data-text="${esc(text)}" data-url="${esc(url)}" data-title="${esc(title || text)}">${ICONS.share}${EN ? 'Share' : 'Compartir'}</button>
<button class="btn" type="button" data-copy="${esc(url)}">${ICONS.link}${EN ? 'Copy link' : 'Copiar enlace'}</button>
</div>`;
}

function faq(items, lang) {
  if (!items || !items.length) return { html: '', ld: null };
  const html = `<section class="faq sec"><h2>${lang === 'en' ? 'Frequently asked questions' : 'Preguntas frecuentes'}</h2>${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  return { html, ld };
}

function sources(list, extra, lang) {
  if (!list || !list.length) return '';
  return `<section class="sec prose"><h2>${lang === 'en' ? 'Official sources' : 'Fuentes oficiales'}</h2><ul>${list.map(([n, u]) => `<li><a href="${esc(u)}" rel="nofollow noopener" target="_blank">${esc(n)}</a></li>`).join('')}</ul>${extra ? `<p class="mute small">${esc(extra)}</p>` : ''}</section>`;
}

function ad(slot) {
  if (!CFG.adsense.client || !CFG.adsense.slots[slot]) return '';
  return `<div class="ad noprint"><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(CFG.adsense.client)}" data-ad-slot="${esc(CFG.adsense.slots[slot])}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
}

function travel(cc) {
  const t = (CFG.travel[cc] && CFG.travel[cc].url ? CFG.travel[cc] : CFG.travel.default);
  if (!t || !t.url) return '';
  return `<aside class="promo noprint"><div><small>Patrocinado</small><b>${esc(t.label)}</b></div><a class="btn main sm" href="${esc(t.url)}" rel="sponsored noopener" target="_blank">${esc(t.cta)}</a></aside>`;
}

const tiles = (ctx, items) => `<div class="tiles">${items.map(([n, h, sub, em]) => `<a href="${ctx.L(h)}"><span>${esc(n)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${em ? `<em${em.startsWith('data-') ? '' : ''}>${em}</em>` : ''}</a>`).join('')}</div>`;

module.exports = { esc, json, relTo, layout, countdown, leaf, mini, tag, holidayList, monthGrid, legend, strip, share, faq, sources, ad, travel, tiles, ICONS, MONTHS_SHORT };
