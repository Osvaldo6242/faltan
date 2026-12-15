// ═══════════════════════════════════════════════════════════════════════════
//  SECCIÓN EN INGLÉS (/en/) PARA EL PÚBLICO DE ESTADOS UNIDOS
//  La fábrica la publica sola cuando Search Console o Analytics muestran visitas de EE. UU.
//  (ver scripts/fabrica.js → audiencia). Mientras tanto sus páginas esperan en la cola.
//
//  • /en/                                   portada en inglés
//  • /en/us/  y  /en/us/federal-holidays-YYYY/   feriados federales (5 U.S.C. 6103, OPM)
//  • /en/days-until-<evento>/               cuentas regresivas (Christmas, Thanksgiving, 4th of July…)
//  • /en/how-many-days-until-<month>-<d>/   los 366 días del año (la familia que más funciona en español)
//
//  Las fechas salen de las mismas reglas que el sitio en español (src/data/countries/us.js y
//  src/lib/dates.js): aquí sólo cambian los textos. Cada página en inglés enlaza con hreflang a su
//  equivalente en español y viceversa (build.js lo hace con pairs()).
// ═══════════════════════════════════════════════════════════════════════════
const D = require('../lib/dates');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const mslug = (m) => MONTHS[m - 1].toLowerCase();
const longEn = (s) => `${DAYS[D.weekday(s)]}, ${MONTHS[D.month(s) - 1]} ${D.day(s)}, ${D.year(s)}`;
const shortEn = (s) => `${MONTHS[D.month(s) - 1]} ${D.day(s)}`;
const num = (n) => n.toLocaleString('en-US');
const plural = (n, w) => `${num(n)} ${n === 1 ? w : w + 's'}`;
const weeksTxt = (n) => { const w = Math.floor(n / 7), d = n % 7; return w ? `${plural(w, 'week')}${d ? ` and ${plural(d, 'day')}` : ''}` : plural(d, 'day'); };
const fx = (m, d) => (y) => D.iso(y, m, d);
const nth = (m, wd, n) => (y) => D.nthWeekday(y, m, wd, n);
const thanksgiving = nth(11, 4, 4);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

// Feriados federales: nombre oficial en inglés (OPM) para cada id de src/data/countries/us.js.
// Si Claude añade un decreto nuevo en us.js (extras), debe ponerle `en: { name, desc }`.
const FED = {
  'ano-nuevo': { name: 'New Year’s Day', ev: 'new-year', desc: 'The first day of the year. Federal offices, banks and the Postal Service are closed.' },
  'martin-luther-king': { name: 'Birthday of Martin Luther King, Jr.', short: 'Martin Luther King Jr. Day', ev: 'mlk-day', desc: 'Honors civil rights leader Martin Luther King Jr., born January 15, 1929. Always the third Monday in January.' },
  'dia-de-los-presidentes': { name: 'Washington’s Birthday', short: 'Presidents’ Day', ev: 'presidents-day', desc: 'Officially named Washington’s Birthday and widely called Presidents’ Day. Always the third Monday in February.' },
  'memorial-day': { name: 'Memorial Day', ev: 'memorial-day', desc: 'Honors the men and women who died while serving in the U.S. military. Last Monday in May; the unofficial start of summer.' },
  juneteenth: { name: 'Juneteenth National Independence Day', short: 'Juneteenth', ev: 'juneteenth', desc: 'Marks the end of slavery in the United States. A federal holiday since 2021.' },
  'dia-de-la-independencia': { name: 'Independence Day', short: '4th of July', ev: '4th-of-july', desc: 'Celebrates the adoption of the Declaration of Independence on July 4, 1776.' },
  'dia-del-trabajo': { name: 'Labor Day', ev: 'labor-day', desc: 'Honors American workers. First Monday in September; the unofficial end of summer.' },
  'dia-de-colon': { name: 'Columbus Day', ev: 'columbus-day', desc: 'Second Monday in October. Many states and cities observe it as Indigenous Peoples’ Day.' },
  'dia-de-los-veteranos': { name: 'Veterans Day', ev: 'veterans-day', desc: 'Honors everyone who served in the U.S. Armed Forces. Always November 11, observed on a weekday when it falls on a weekend.' },
  'accion-de-gracias': { name: 'Thanksgiving Day', short: 'Thanksgiving', ev: 'thanksgiving', desc: 'Fourth Thursday in November: family dinner, parades and football.' },
  navidad: { name: 'Christmas Day', short: 'Christmas', ev: 'christmas', desc: 'December 25. Federal offices, banks and the Postal Service are closed.' },
  'cierre-nochebuena-2026': { name: 'Christmas Eve federal closure', short: 'Christmas Eve closure', desc: 'An executive order closes federal executive departments and agencies on December 24, 2026. It is not a legal public holiday: most private businesses and many states stay open.' },
};
const fedName = (h) => (h.en && h.en.name) || (FED[h.id] && FED[h.id].name) || null;
const fedShort = (h) => (FED[h.id] && FED[h.id].short) || fedName(h);
const fedDesc = (h) => (h.en && h.en.desc) || (FED[h.id] && FED[h.id].desc) || '';

// Cuentas regresivas en inglés. fed = id del feriado federal en us.js; es = página equivalente en español.
// season: índice de seasonInstant (0 equinoccio de marzo, 1 solsticio de junio, 2 equinoccio de septiembre, 3 solsticio de diciembre).
const EVENTS = [
  { slug: 'christmas', name: 'Christmas', emoji: '🎄', at: fx(12, 25), fed: 'navidad', es: '/cuanto-falta-para-navidad/',
    lead: 'Christmas Day is December 25 every year, and it is a federal holiday across the United States.',
    body: ['Most families celebrate on Christmas Eve and Christmas morning. Stores close or shorten their hours on December 25, and federal offices, banks and the Postal Service are closed.'],
    faq: [['Is Christmas Eve a federal holiday?', 'No. December 24 is not a legal public holiday, although the President sometimes closes federal agencies by executive order, as happened in 2026.']] },
  { slug: 'new-year', name: 'New Year', the: 'the New Year', emoji: '🎆', at: fx(1, 1), fed: 'ano-nuevo', es: '/cuanto-falta-para-ano-nuevo/',
    lead: 'The New Year starts at midnight on January 1. This countdown reaches zero at 12:00 a.m. in your own time zone.',
    body: ['New Year’s Day is a federal holiday. When January 1 falls on a Saturday, federal employees get Friday, December 31 off instead.'],
    faq: [['What time does the New Year start?', 'At 12:00:00 a.m. on January 1 in your local time. The countdown above uses your device’s clock.']] },
  { slug: 'christmas-eve', name: 'Christmas Eve', emoji: '⭐', at: fx(12, 24), es: '/cuanto-falta-para-nochebuena/',
    lead: 'Christmas Eve is the evening of December 24, the night before Christmas.',
    body: ['It is not a federal holiday, but many businesses close early. In 2026 an executive order closed federal executive agencies on December 24.'] },
  { slug: 'new-years-eve', name: 'New Year’s Eve', emoji: '🥂', at: fx(12, 31),
    lead: 'New Year’s Eve is December 31, the last day of the year, ending with the midnight countdown.',
    body: ['It is a regular workday for most people. Federal offices close on December 31 only when New Year’s Day falls on a Saturday.'] },
  { slug: 'thanksgiving', name: 'Thanksgiving', emoji: '🦃', at: thanksgiving, fed: 'accion-de-gracias',
    lead: 'Thanksgiving is always the fourth Thursday in November.',
    body: ['It is a federal holiday and one of the busiest travel weekends of the year. Many people also take Friday off for Black Friday.'] },
  { slug: 'black-friday', name: 'Black Friday', emoji: '🛍️', at: (y) => D.addDays(thanksgiving(y), 1), es: '/cuanto-falta-para-black-friday/',
    lead: 'Black Friday is the day after Thanksgiving: the Friday after the fourth Thursday in November.',
    body: ['It is not a federal holiday, but it is the traditional start of the holiday shopping season, with sales online and in stores.'] },
  { slug: 'cyber-monday', name: 'Cyber Monday', emoji: '💻', at: (y) => D.addDays(thanksgiving(y), 4),
    lead: 'Cyber Monday is the Monday after Thanksgiving, four days after the holiday.',
    body: ['Online stores extend their Black Friday deals through Monday. It is a regular workday.'] },
  { slug: 'halloween', name: 'Halloween', emoji: '🎃', at: fx(10, 31), es: '/cuanto-falta-para-halloween/',
    lead: 'Halloween is October 31 every year.',
    body: ['Trick-or-treating usually starts at dusk. It is not a federal holiday, so schools and offices stay open.'] },
  { slug: 'day-of-the-dead', name: 'Day of the Dead', the: 'the Day of the Dead (Día de los Muertos)', emoji: '💀', at: fx(11, 2), es: '/cuanto-falta-para-dia-de-muertos/',
    lead: 'The Day of the Dead (Día de los Muertos) is celebrated on November 1 and 2, with November 2 as the main day.',
    body: ['Families build altars (ofrendas) with photos, marigolds and favorite foods to remember loved ones who have died. It is celebrated across Mexico and in many U.S. communities.'] },
  { slug: 'valentines-day', name: 'Valentine’s Day', emoji: '❤️', at: fx(2, 14), es: '/cuanto-falta-para-san-valentin/',
    lead: 'Valentine’s Day is February 14 every year.',
    body: ['Book a restaurant early: it is one of the busiest nights of the year. It is not a federal holiday.'] },
  { slug: 'st-patricks-day', name: 'St. Patrick’s Day', emoji: '☘️', at: fx(3, 17),
    lead: 'St. Patrick’s Day is March 17 every year.',
    body: ['Cities like New York, Boston and Chicago hold parades, and Chicago dyes its river green. It is not a federal holiday.'] },
  { slug: 'easter', name: 'Easter', emoji: '🐣', at: (y) => D.easter(y),
    lead: 'Easter Sunday changes every year: it is the first Sunday after the first full moon on or after March 21.',
    body: ['Good Friday is two days earlier. Neither Easter nor Good Friday is a federal holiday, but some states and many schools close on Good Friday.'] },
  { slug: 'mardi-gras', name: 'Mardi Gras', emoji: '🎭', at: (y) => D.addDays(D.easter(y), -47),
    lead: 'Mardi Gras (Fat Tuesday) is the day before Ash Wednesday, 47 days before Easter Sunday.',
    body: ['It is a legal holiday in Louisiana parishes that celebrate it, with the biggest parades in New Orleans. It is not a federal holiday.'] },
  { slug: 'mothers-day', name: 'Mother’s Day', emoji: '💐', at: nth(5, 0, 2), es: '/us/cuanto-falta-para-el-dia-de-las-madres/',
    lead: 'In the United States, Mother’s Day is the second Sunday in May.',
    body: ['Mexico celebrates it on May 10 every year, so families with ties to both countries often celebrate twice.'] },
  { slug: 'fathers-day', name: 'Father’s Day', emoji: '👔', at: nth(6, 0, 3), es: '/us/cuanto-falta-para-el-dia-del-padre/',
    lead: 'In the United States, Father’s Day is the third Sunday in June.',
    body: ['It falls on the same Sunday in Mexico, Colombia, Argentina, Chile and Peru, while Spain celebrates it on March 19.'] },
  { slug: 'cinco-de-mayo', name: 'Cinco de Mayo', emoji: '🇲🇽', at: fx(5, 5),
    lead: 'Cinco de Mayo is May 5 every year.',
    body: ['It remembers the Mexican army’s victory at the Battle of Puebla in 1862. It is widely celebrated in the U.S.; it is not Mexico’s Independence Day, which is September 16.'] },
  { slug: 'groundhog-day', name: 'Groundhog Day', emoji: '🦫', at: fx(2, 2),
    lead: 'Groundhog Day is February 2 every year.',
    body: ['In Punxsutawney, Pennsylvania, Phil the groundhog “predicts” whether winter will last six more weeks.'] },
  { slug: 'mlk-day', name: 'Martin Luther King Jr. Day', emoji: '✊', at: nth(1, 1, 3), fed: 'martin-luther-king',
    lead: 'Martin Luther King Jr. Day is the third Monday in January.' },
  { slug: 'presidents-day', name: 'Presidents’ Day', emoji: '🇺🇸', at: nth(2, 1, 3), fed: 'dia-de-los-presidentes',
    lead: 'Presidents’ Day (officially Washington’s Birthday) is the third Monday in February.' },
  { slug: 'memorial-day', name: 'Memorial Day', emoji: '🎖️', at: nth(5, 1, -1), fed: 'memorial-day',
    lead: 'Memorial Day is the last Monday in May.' },
  { slug: 'juneteenth', name: 'Juneteenth', emoji: '✊🏾', at: fx(6, 19), fed: 'juneteenth',
    lead: 'Juneteenth is June 19 every year.' },
  { slug: '4th-of-july', name: '4th of July', the: 'the 4th of July', emoji: '🎆', at: fx(7, 4), fed: 'dia-de-la-independencia',
    lead: 'Independence Day is July 4 every year.',
    body: ['Expect fireworks after dark, parades and barbecues. When July 4 falls on a weekend, federal workers get the nearest weekday off.'] },
  { slug: 'labor-day', name: 'Labor Day', emoji: '🛠️', at: nth(9, 1, 1), fed: 'dia-del-trabajo',
    lead: 'Labor Day is the first Monday in September.' },
  { slug: 'columbus-day', name: 'Columbus Day', emoji: '⚓', at: nth(10, 1, 2), fed: 'dia-de-colon',
    lead: 'Columbus Day (also Indigenous Peoples’ Day) is the second Monday in October.' },
  { slug: 'veterans-day', name: 'Veterans Day', emoji: '🎖️', at: fx(11, 11), fed: 'dia-de-los-veteranos',
    lead: 'Veterans Day is November 11 every year.' },
  { slug: 'election-day', name: 'Election Day', emoji: '🗳️', at: (y) => (y % 2 ? null : D.addDays(D.nthWeekday(y, 11, 1, 1), 1)),
    lead: 'Federal Election Day is the Tuesday after the first Monday in November of every even-numbered year (2 U.S.C. 7).',
    body: ['Presidential elections are held every four years (2028, 2032…); the years in between have midterm elections for Congress. It is not a federal holiday, but some states give the day off.'] },
  { slug: 'spring', name: 'Spring', the: 'the first day of spring', emoji: '🌸', season: 0, es: '/cuanto-falta-para-la-primavera/',
    lead: 'Spring begins at the March equinox, on March 19, 20 or 21 depending on the year.' },
  { slug: 'summer', name: 'Summer', the: 'the first day of summer', emoji: '☀️', season: 1, es: '/cuanto-falta-para-el-verano/',
    lead: 'Summer begins at the June solstice, the longest day of the year, on June 20 or 21.' },
  { slug: 'fall', name: 'Fall', the: 'the first day of fall', emoji: '🍂', season: 2, es: '/cuanto-falta-para-el-otono/',
    lead: 'Fall (autumn) begins at the September equinox, on September 22 or 23.' },
  { slug: 'winter', name: 'Winter', the: 'the first day of winter', emoji: '❄️', season: 3, es: '/cuanto-falta-para-el-invierno/',
    lead: 'Winter begins at the December solstice, the shortest day of the year, on December 21 or 22.' },
];
const evPath = (e) => `/en/days-until-${e.slug}/`;
const dayPath = (m, d) => `/en/how-many-days-until-${mslug(m)}-${d}/`;
const yearPath = (y) => `/en/us/federal-holidays-${y}/`;
const esDayPath = (m, d) => `/cuantos-dias-faltan-para-el-${d}-de-${D.monthName(m).normalize('NFD').replace(/[̀-ͯ]/g, '')}/`;

// Páginas en español con versión en inglés (español → inglés). build.js añade el hreflang en ambas.
function pairs({ FER_YEARS }) {
  const out = { '/us/': '/en/us/' };
  for (const y of FER_YEARS) out[`/us/dias-feriados-${y}/`] = yearPath(y);
  for (const e of EVENTS) {
    if (e.es) out[e.es] = evPath(e);
    else if (e.fed) out[`/us/${e.fed}/`] = evPath(e);
  }
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= D.daysInMonth(2024, m); d++) out[esDayPath(m, d)] = dayPath(m, d);
  return out;
}

function build(api) {
  const { emit, U, H, CFG, TODAY, BY, FER_YEARS, esc, PAGESET, ALTS } = api;
  const L = (ctx, p) => ctx.L(p);
  // hreflang: la página en inglés repite el grupo de su equivalente en español (que ya la incluye).
  const altsFor = (es, self) => {
    if (!es || !PAGESET.has(es)) return [];
    const cl = ALTS[es];
    return cl && cl.some(([, h]) => h === self) ? cl : [['en-US', self], ['es', es], ['x-default', es]];
  };
  const esOf = (e) => (e.es ? e.es : e.fed ? `/us/${e.fed}/` : null);
  const crumbHome = ['Home', '/en/'];

  // Fechas de un evento: próximos años (las estaciones son un instante en milisegundos).
  const occOf = (e, n = 7) => {
    const out = [];
    for (let y = BY; y < BY + n + 2 && out.length < n; y++) { const x = e.season != null ? D.seasonInstant(y, e.season) : e.at(y); if (x != null) out.push(x); }
    return out;
  };
  const dayOf = (x) => (typeof x === 'number' ? new Date(x).toLocaleString('sv-SE', { timeZone: 'America/New_York' }).slice(0, 10) : x.slice(0, 10));
  const etTime = (ms) => new Date(ms).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
  const nextOf = (e) => occOf(e).find((x) => dayOf(x) >= TODAY) || occOf(e)[0];
  const when = (x) => (typeof x === 'number' ? `${longEn(dayOf(x))}, ${etTime(x)} ET` : longEn(x));

  // Feriados federales (con el día que se descansa) de los años del sitio.
  const fedYear = (y) => H.getHolidays('us', y).filter((h) => h.type !== 'observancia').map((h) => ({ ...h, en: fedName(h), short: fedShort(h), desc: fedDesc(h) })).filter((h) => h.en);
  const fedUpcoming = () => { const l = []; for (const y of [BY, BY + 1, BY + 2]) l.push(...fedYear(y)); return l.filter((h) => h.date >= TODAY); };
  // Feriados legales de un año (por su fecha real: el Año Nuevo 2028 observado el 31/12/2027 cuenta en 2028).
  const legalOf = (y) => fedYear(y).filter((h) => h.type === 'feriado' && (h.base || h.date).slice(0, 4) === String(y));
  const fedById = (id, y) => { for (const yy of [y - 1, y, y + 1]) { const h = H.getHolidays('us', yy).find((x) => x.id === id && (x.base || x.date).slice(0, 4) === String(y)); if (h) return h; } return null; };
  const holLink = (h) => (FED[h.id] && FED[h.id].ev ? evPath(EVENTS.find((e) => e.slug === FED[h.id].ev)) : null);
  const relSpan = (d) => `<span data-rel="${d}"></span>`;

  const related = (ctx, skip) => U.tiles(ctx, EVENTS.filter((e) => e.slug !== skip).map((e) => [e, dayOf(nextOf(e))]).sort((a, b) => (a[1] < b[1] ? -1 : 1)).slice(0, 8)
    .map(([e, d]) => [e.Name || e.name, evPath(e), shortEn(d), relSpan(d)]));

  // ═══════════════ Cuentas regresivas ═══════════════
  for (const e of EVENTS) {
    const p = evPath(e);
    const occ = occOf(e).filter((x) => dayOf(x) >= TODAY || typeof x === 'number');
    const nx = nextOf(e);
    const nd = dayOf(nx);
    const label = e.Name || e.name;
    const the = e.the || e.name;
    emit(p, (ctx) => {
      const n = D.diffDays(TODAY, nd);
      const fed = e.fed && fedById(e.fed, D.year(nd));
      const obs = fed && fed.base && fed.date !== fed.base ? fed.date : null;
      const rows = occOf(e, 8).filter((x) => dayOf(x) >= TODAY).slice(0, 6).map((x) => { const d = dayOf(x); const f = e.fed && fedById(e.fed, D.year(d)); const o = f && f.base && f.date !== f.base ? f.date : null; return `<tr${d === nd ? ' class="now"' : ''}><td>${D.year(d)}</td><td>${esc(longEn(d))}${typeof x === 'number' ? `, ${esc(etTime(x))} ET` : ''}</td>${e.fed ? `<td>${o ? esc(longEn(o)) : 'Same day'}</td>` : ''}</tr>`; }).join('');
      const fedBox = e.fed ? `<div class="box"><p><b>Federal holiday.</b> ${esc(fed ? fedDesc(fed) : '')} ${obs ? `In ${D.year(nd)} it falls on a ${DAYS[D.weekday(nd)]}, so federal employees get <b>${esc(longEn(obs))}</b> off.` : `In ${D.year(nd)} federal offices, banks and the Postal Service are closed on ${esc(longEn(fed ? fed.date : nd))}.`} Private employers decide on their own whether to give the day off.</p></div>` : '';
      const faqs = [
        [`How many days until ${the}?`, n === 0 ? `${cap(the)} is today!` : `From ${longEn(TODAY)} there are ${plural(n, 'day')} until ${the} on ${longEn(nd)}: that is ${weeksTxt(n)}. The countdown above updates every second.`],
        [`What day of the week is ${the} in ${D.year(nd)}?`, `${cap(the)} ${D.year(nd)} falls on a ${DAYS[D.weekday(nd)]} (${shortEn(nd)}).`],
        e.fed ? [`Is ${the} a federal holiday?`, `Yes. ${fed ? fedName(fed) : label} is one of the legal public holidays in 5 U.S.C. 6103. ${obs ? `In ${D.year(nd)} the day off is ${longEn(obs)}.` : 'When it falls on a Saturday it is observed on Friday, and on a Sunday it is observed on Monday.'}`]
          : [`Is ${the} a federal holiday?`, `No. ${cap(the)} is not one of the 11 federal holidays, so banks, schools and federal offices follow their normal schedule unless a state or employer says otherwise.`],
        ...(e.faq || []),
      ];
      const f = U.faq(faqs, 'en');
      return {
        lang: 'en', cc: e.fed ? 'us' : null,
        title: [`How Many Days Until ${label} ${D.year(nd)}? Live Countdown`, `How Many Days Until ${label}? Countdown`, `Days Until ${label} ${D.year(nd)}`],
        description: `${label} ${D.year(nd)} is on ${longEn(nd)}${typeof nx === 'number' ? ` at ${etTime(nx)} ET` : ''}. Live countdown in days, hours, minutes and seconds${e.fed ? ', plus the federal day off' : ''}.`,
        og: `en-${e.slug}`, ogSpec: { title: `${label} countdown`, sub: when(nx), date: nd },
        alternates: altsFor(esOf(e), p), data: { kind: 'event' },
        crumbs: [crumbHome, [`Days until ${label}`, p]], jsonld: [f.ld],
        body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Countdown${e.fed ? ' · Federal holiday' : ''}</p><h1>How many days until ${esc(the)}?</h1>
<p class="when" data-when>${esc(when(nx))}</p>
${U.countdown({ occ, lang: 'en', todayText: `It’s ${the}! ${e.emoji || ''}`.trim() })}
${U.share({ text: `{d} days until ${label} ${e.emoji || ''}`.trim(), url: CFG.domain + p, lang: 'en' })}
</div>${U.leaf(nd, label, 'en')}</div></section>
<div class="wrap"><section class="sec prose"><p class="lead">${esc(e.lead)}</p>${(e.body || []).map((x) => `<p>${esc(x)}</p>`).join('')}
<p>${n === 0 ? `${esc(label)} is today.` : `There are <b>${num(n)}</b> days left, or ${esc(weeksTxt(n))}.`}</p></section>
${fedBox}
<section class="sec"><h2>When is ${esc(the)} in the next few years?</h2><div class="scroll"><table><thead><tr><th>Year</th><th>Date</th>${e.fed ? '<th>Federal day off</th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>
<div class="btns"><button class="btn" type="button" data-ics data-title="${esc(label)}" data-date="${nd}">${U.ICONS.cal}Add to calendar</button></div></section>
${U.ad('middle')}
${f.html}
<section class="sec"><h2>More countdowns</h2>${related(ctx, e.slug)}<p class="small"><a href="${L(ctx, '/en/how-many-days-until/')}">How many days until any date →</a></p></section></div>`,
      };
    }, { pri: 0.8, freq: 'daily', date: nd });
  }

  // ═══════════════ Feriados federales: portada y años ═══════════════
  const sources = U.sources([['U.S. Office of Personnel Management: Federal Holidays', 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/'], ['5 U.S. Code § 6103: Holidays', 'https://www.law.cornell.edu/uscode/text/5/6103']], 'When a holiday falls on a Saturday, federal employees observe it on the Friday before; on a Sunday, the Monday after (Executive Order 11582).', 'en');
  const holRows = (ctx, list) => `<div class="scroll"><table><thead><tr><th>Holiday</th><th>Date</th><th>Day off</th></tr></thead><tbody>${list.map((h) => { const u = holLink(h); return `<tr data-date="${h.date}"><td>${u ? `<a href="${L(ctx, u)}">${esc(h.en)}</a>` : esc(h.en)}${h.type !== 'feriado' ? ' <small>(closure, not a legal holiday)</small>' : ''}</td><td>${esc(longEn(h.base || h.date))}</td><td>${h.base && h.base !== h.date ? `<b>${esc(longEn(h.date))}</b>` : 'Same day'} ${relSpan(h.date)}</td></tr>`; }).join('')}</tbody></table></div>`;
  const longWeekends = (list) => list.filter((h) => h.type === 'feriado' && (D.weekday(h.date) === 1 || D.weekday(h.date) === 5));

  emit('/en/us/', (ctx) => {
    const up = fedUpcoming();
    const legalUp = up.filter((h) => h.type === 'feriado');
    const h0 = legalUp[0];
    const closure = up.find((h) => h.type !== 'feriado' && h.date < h0.date); // cierre por orden ejecutiva antes del próximo feriado
    const f = U.faq([
      ['When is the next federal holiday?', `The next federal holiday is ${h0.en} on ${longEn(h0.date)}${h0.base && h0.base !== h0.date ? ` (observed; the holiday itself is ${longEn(h0.base)})` : ''}.${closure ? ` Before that, federal agencies close on ${longEn(closure.date)} by executive order.` : ''}`],
      ['How many federal holidays are there?', 'There are 11 legal public holidays in 5 U.S.C. 6103. The President can also close federal agencies on other days by executive order.'],
      ['Do private employers have to give federal holidays off?', 'No. Federal holidays apply to federal employees, and most banks and the Postal Service follow them. Private employers set their own holiday schedules.'],
      ['What happens when a federal holiday falls on a weekend?', 'If it falls on a Saturday, federal employees take the Friday before; if it falls on a Sunday, they take the Monday after.'],
    ], 'en');
    return {
      lang: 'en', cc: 'us', title: [`Next Federal Holiday: ${h0.short} ${D.year(h0.date)} Countdown`, 'Next Federal Holiday: Countdown and Full List'],
      description: `The next U.S. federal holiday is ${h0.en} on ${longEn(h0.date)}. Live countdown, the full list of federal holidays and the observed days off.`,
      og: 'en-us', ogSpec: { title: 'Next federal holiday', sub: `${h0.short} · ${longEn(h0.date)}`, date: h0.date },
      alternates: altsFor('/us/', '/en/us/'), data: { kind: 'next', list: legalUp.slice(0, 15).map((h) => ({ d: h.date, n: h.short })) },
      crumbs: [crumbHome, ['US federal holidays', '/en/us/']], jsonld: [f.ld],
      body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Next federal holiday · United States</p>
<h1><span id="n-title">${esc(h0.short)}</span></h1><p class="when" id="n-when">${esc(longEn(h0.date))}</p>
${U.countdown({ occ: legalUp.slice(0, 15).map((h) => h.date), lang: 'en' })}
${U.share({ text: `{d} days until the next federal holiday 🇺🇸`, url: `${CFG.domain}/en/us/`, lang: 'en' })}
</div>${U.leaf(h0.date, h0.short, 'en')}</div></section>
<div class="wrap">${closure ? `<div class="box"><p><b>Before that:</b> federal agencies close on ${esc(longEn(closure.date))} (${esc(closure.en)}) by executive order. It is a one-time closure, not a legal public holiday.</p></div>` : ''}<section class="sec prose"><p class="lead">There are 11 federal holidays in the United States. Federal offices, most banks and the Postal Service close; private employers choose their own days off.</p></section>
<section class="sec"><h2>Upcoming federal holidays</h2>${holRows(ctx, up.slice(0, 12))}</section>
<section class="sec"><h2>Federal holidays by year</h2>${U.tiles(ctx, FER_YEARS.map((y) => [`Federal holidays ${y}`, yearPath(y), `${legalOf(y).length} holidays`, '→']))}</section>
${U.ad('middle')}
${f.html}
${sources}
<section class="sec"><h2>Countdowns</h2>${related(ctx, '')}</section></div>`,
    };
  }, { pri: 0.9, freq: 'daily' });

  for (const y of FER_YEARS) {
    const p = yearPath(y);
    emit(p, (ctx) => {
      const list = fedYear(y);
      const inY = (h) => (h.base || h.date).slice(0, 4) === String(y);
      const legal = list.filter((h) => h.type === 'feriado' && inY(h));
      const cross = list.filter((h) => h.type === 'feriado' && !inY(h)); // p. ej. Año Nuevo del año siguiente, observado el 31 de diciembre
      const lw = longWeekends(legal.concat(cross));
      const moved = legal.concat(cross).filter((h) => h.base && h.base !== h.date);
      const crossTxt = cross.map((h) => `${longEn(h.date)} is also a day off: it is the observed ${h.en} ${(h.base || h.date).slice(0, 4)}.`).join(' ');
      const f = U.faq([
        [`How many federal holidays are there in ${y}?`, `${legal.length} legal public holidays${list.filter((h) => h.type !== 'feriado').length ? `, plus ${list.filter((h) => h.type !== 'feriado').length} extra closure by executive order` : ''}.${crossTxt ? ' ' + crossTxt : ''}`],
        [`How many three-day weekends are there in ${y}?`, `${lw.length} federal holidays fall on a Monday or a Friday in ${y}, which makes ${lw.length} three-day weekends for federal employees.`],
        [`Which ${y} holidays are observed on a different day?`, moved.length ? moved.map((h) => `${h.en}: ${longEn(h.base)} is observed on ${longEn(h.date)}`).join('. ') + '.' : `None: in ${y} every federal holiday falls on a weekday.`],
        ['Do private employers have to give federal holidays off?', 'No. Federal holidays apply to federal employees, and most banks and the Postal Service follow them. Private employers set their own holiday schedules.'],
      ], 'en');
      return {
        lang: 'en', cc: 'us', title: [`US Federal Holidays ${y}: Full List and Dates`, `Federal Holidays ${y}: Full List`],
        description: `All ${legal.length} U.S. federal holidays in ${y} with their dates and observed days off, three-day weekends and the official OPM rules.`,
        og: `en-us-${y}`, ogSpec: { title: `Federal holidays ${y}`, sub: 'United States · full list', date: legal[0].date },
        alternates: altsFor(`/us/dias-feriados-${y}/`, p),
        crumbs: [crumbHome, ['US federal holidays', '/en/us/'], [String(y), p]], jsonld: [f.ld],
        body: `<section class="hero"><div class="wrap"><p class="eyebrow">United States · ${y}</p><h1>US federal holidays ${y}</h1>
<p class="lead">${y} has <b>${legal.length}</b> federal holidays and <b>${lw.length}</b> three-day weekends.${moved.length ? ` ${moved.length === 1 ? 'One holiday is' : `${moved.length} holidays are`} observed on a different day because ${moved.length === 1 ? 'it falls' : 'they fall'} on a weekend.` : ''}${crossTxt ? ' ' + esc(crossTxt) : ''}</p></div></section>
<div class="wrap"><section class="sec"><h2>Full list</h2>${holRows(ctx, list)}</section>
<section class="sec prose"><h2>About each holiday</h2><ul>${legal.map((h) => `<li><b>${esc(h.en)}</b>: ${esc(h.desc)}</li>`).join('')}</ul></section>
${U.ad('middle')}
${f.html}
${sources}
<section class="sec"><h2>Other years</h2>${U.tiles(ctx, FER_YEARS.filter((x) => x !== y).map((x) => [`Federal holidays ${x}`, yearPath(x), 'Full list', '→']).concat([['Next federal holiday', '/en/us/', 'Countdown', '→']]))}</section></div>`,
      };
    }, { pri: 0.8, freq: 'weekly' });
  }

  // ═══════════════ How many days until <month> <day>? ═══════════════
  const allDays = [];
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= D.daysInMonth(2024, m); d++) allDays.push([m, d]);
  const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const pad = (n) => String(n).padStart(2, '0');
  const nextOcc = (m, d) => { for (let y = D.year(TODAY); y < D.year(TODAY) + 9; y++) { if (m === 2 && d === 29 && !leap(y)) continue; const s = `${y}-${pad(m)}-${pad(d)}`; if (s >= TODAY) return s; } return null; };
  const occList = (m, d, n = 6) => { const out = []; for (let y = BY; out.length < n && y < BY + 30; y++) { if (m === 2 && d === 29 && !leap(y)) continue; out.push(`${y}-${pad(m)}-${pad(d)}`); } return out; };
  const offUS = new Set();
  for (let y = BY; y <= BY + 9; y++) for (const h of H.getHolidays('us', y)) if (h.type === 'feriado') offUS.add(h.date);
  const workdays = (from, to) => { let n = 0; for (let x = D.addDays(from, 1); x <= to; x = D.addDays(x, 1)) { const w = D.weekday(x); if (w !== 0 && w !== 6 && !offUS.has(x)) n++; } return n; };
  const onDate = (date) => {
    const out = [];
    for (const h of H.getHolidays('us', D.year(date))) if (h.date === date && fedName(h)) out.push([`${fedName(h)} (federal day off)`, holLink(h)]);
    for (const e of EVENTS) { const x = e.season != null ? D.seasonInstant(D.year(date), e.season) : e.at(D.year(date)); if (x != null && dayOf(x) === date) out.push([e.Name || e.name, evPath(e)]); }
    return out;
  };
  allDays.forEach(([m, d], i) => {
    const p = dayPath(m, d);
    const nx = nextOcc(m, d);
    const name = `${MONTHS[m - 1]} ${d}`;
    emit(p, (ctx) => {
      const n = D.diffDays(TODAY, nx);
      const on = onDate(nx);
      const prev = allDays[(i + allDays.length - 1) % allDays.length], next = allDays[(i + 1) % allDays.length];
      const yrs = occList(m, d, 8).filter((x) => x >= TODAY).slice(0, 6);
      const wk = workdays(TODAY, nx);
      const doy = D.diffDays(`${D.year(nx)}-01-01`, nx) + 1;
      const f = U.faq([
        [`How many days until ${name}?`, n === 0 ? `Today is ${name}.` : `From ${longEn(TODAY)} there are ${plural(n, 'day')} until ${longEn(nx)}, or ${weeksTxt(n)}. The countdown above updates every second.`],
        [`What day of the week is ${name}, ${D.year(nx)}?`, `${name}, ${D.year(nx)} is a ${DAYS[D.weekday(nx)]}.`],
        [`How many business days until ${name}?`, `${plural(wk, 'business day')}, counting Monday to Friday and skipping U.S. federal holidays.`],
        [`What day of the year is ${name}?`, `In ${D.year(nx)} it is day ${doy} of ${leap(D.year(nx)) ? 366 : 365}.`],
      ], 'en');
      return {
        lang: 'en', title: [`How Many Days Until ${name}? Countdown`, `How Many Days Until ${name}?`, `Days Until ${name}`],
        description: `How many days until ${name}? In ${D.year(nx)} it falls on a ${DAYS[D.weekday(nx)]}. Live countdown, weeks, business days and what happens that day.`,
        og: `en-day-${pad(m)}-${pad(d)}`, ogSpec: { title: `How long until ${name}?`, sub: 'Live countdown', date: nx },
        alternates: altsFor(esDayPath(m, d), p),
        crumbs: [crumbHome, ['How many days until…', '/en/how-many-days-until/'], [name, p]], jsonld: [f.ld],
        body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Countdown</p><h1>How many days until ${esc(name)}?</h1>
<p class="when">${esc(longEn(nx))}</p>
${U.countdown({ occ: yrs.filter((x) => x >= TODAY), lang: 'en', todayText: `Today is ${name}!` })}
<p class="lead">There are <b data-days-to="${nx}">${num(n)}</b> days left, or <span data-weeks-to="${nx}">${esc(weeksTxt(n))}</span>.</p>
${U.share({ text: `{d} days until ${name} ⏳`, url: `${CFG.domain}${p}`, lang: 'en' })}
</div>${U.leaf(nx, '', 'en')}</div></section>
<div class="wrap"><section class="sec prose"><h2>${esc(name)}, ${D.year(nx)} at a glance</h2><ul>
<li>It falls on a <b>${DAYS[D.weekday(nx)]}</b>.</li>
<li>It is day <b>${doy}</b> of ${D.year(nx)}.</li>
<li>Business days until then: <b>${num(wk)}</b> (Monday to Friday, without U.S. federal holidays).</li>
${on.length ? `<li>That day: ${on.map(([t, u]) => (u ? `<a href="${L(ctx, u)}">${esc(t)}</a>` : esc(t))).join(', ')}.</li>` : ''}
</ul></section>
<section class="sec"><h2>${esc(name)} in the next few years</h2><div class="scroll"><table><thead><tr><th>Year</th><th>Day of the week</th><th>Days from today</th></tr></thead><tbody>${yrs.map((x) => `<tr data-date="${x}"><td>${D.year(x)}</td><td>${DAYS[D.weekday(x)]}</td><td>${x >= TODAY ? num(D.diffDays(TODAY, x)) : '—'}</td></tr>`).join('')}</tbody></table></div>
<div class="btns"><button class="btn" type="button" data-ics data-title="${esc(name)}" data-date="${nx}">${U.ICONS.cal}Add to calendar</button></div></section>
${U.ad('middle')}
${f.html}
<section class="sec"><h2>Nearby dates</h2>${U.tiles(ctx, [[`${MONTHS[prev[0] - 1]} ${prev[1]}`, dayPath(prev[0], prev[1]), 'Day before', '←'], [`${MONTHS[next[0] - 1]} ${next[1]}`, dayPath(next[0], next[1]), 'Day after', '→'], ['All dates', '/en/how-many-days-until/', 'Pick any day', '→']])}</section></div>`,
      };
    }, { pri: 0.5, freq: 'daily', date: nx });
  });

  emit('/en/how-many-days-until/', (ctx) => ({
    lang: 'en', title: 'How Many Days Until…? Countdown to Any Date',
    description: 'Pick any day of the year and see how many days, weeks and business days are left until it, with a live countdown.',
    crumbs: [crumbHome, ['How many days until…', '/en/how-many-days-until/']],
    body: `<section class="hero"><div class="wrap"><p class="eyebrow">Countdown to any date</p><h1>How many days until…?</h1><p class="lead">Choose a day of the year. Each page has a live countdown, the day of the week and the business days left.</p></div></section>
<div class="wrap">${MONTHS.map((mn, k) => `<section class="sec"><h2>${mn}</h2><p class="days-list">${allDays.filter(([m]) => m === k + 1).map(([m, d]) => `<a href="${L(ctx, dayPath(m, d))}">${d}</a>`).join(' ')}</p></section>`).join('')}
<section class="sec"><h2>Popular countdowns</h2>${related(ctx, '')}</section></div>`,
  }), { pri: 0.6, freq: 'weekly' });

  // ═══════════════ Portada en inglés ═══════════════
  emit('/en/', (ctx) => {
    const up = fedUpcoming();
    const h0 = up.find((h) => h.type === 'feriado');
    const evs = EVENTS.map((e) => [e, dayOf(nextOf(e))]).sort((a, b) => (a[1] < b[1] ? -1 : 1));
    return {
      lang: 'en', title: 'Faltan: Live Countdowns and US Federal Holidays',
      description: `Live countdowns to Christmas, Thanksgiving, the 4th of July and any date, plus every U.S. federal holiday. Next: ${h0.short} on ${shortEn(h0.date)}.`,
      crumbs: [crumbHome],
      body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Next federal holiday</p><h1>${esc(h0.short)}</h1><p class="when">${esc(longEn(h0.date))}</p>
${U.countdown({ occ: [h0.date], lang: 'en' })}
<p><a class="btn main" href="${L(ctx, '/en/us/')}">All federal holidays</a></p></div>${U.leaf(h0.date, h0.short, 'en')}</div></section>
<div class="wrap"><section class="sec"><h2>Countdowns</h2>${U.tiles(ctx, evs.map(([e, d]) => [e.Name || e.name, evPath(e), shortEn(d), relSpan(d)]))}</section>
<section class="sec"><h2>Federal holidays</h2>${U.tiles(ctx, FER_YEARS.map((y) => [`Federal holidays ${y}`, yearPath(y), 'Full list', '→']))}</section>
<section class="sec"><h2>Any date</h2><p class="prose"><a href="${L(ctx, '/en/how-many-days-until/')}">How many days until any day of the year →</a></p></section>
<section class="sec prose"><p>${esc(CFG.name)} is also available in Spanish, with official holidays for Mexico, Spain and Latin America: <a href="${L(ctx, '/')}" lang="es">Faltan en español</a>.</p></section></div>`,
    };
  }, { pri: 0.9, freq: 'daily' });
}

module.exports = { build, pairs, EVENTS, MONTHS, DAYS, longEn, evPath, dayPath, yearPath };
