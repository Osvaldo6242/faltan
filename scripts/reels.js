#!/usr/bin/env node
// Fábrica de reels: videos verticales (1080×1920, 9 s) con la cuenta regresiva del próximo feriado de cada
// país y de las fechas grandes que se acercan, listos para TikTok, Instagram Reels y YouTube Shorts.
// Cada video lleva su texto (con enlace a la página y la llamada "comenta FERIADOS") y una hora sugerida
// distinta para publicarlo. No publica nada: deja los archivos en reels/out/<fecha>/.
//
// Uso: node scripts/reels.js                 → reels de hoy (texto + video)
//      node scripts/reels.js --sin-video     → sólo textos y agenda (sin dibujar)
//      node scripts/reels.js --max 5 --fecha 2027-03-01
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const CFG = require('../site.config');
const D = require('../src/lib/dates');
const H = require('../src/lib/holidays');
const C = require('../src/data/countries');
const EVENTS = require('../src/data/events');
const CCS = require('../src/lib/active');
const FAB = require('../src/lib/factory');

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true; };
const now = new Date();
const TODAY = opt('fecha', D.iso(now.getFullYear(), now.getMonth() + 1, now.getDate())); // fecha local, igual que build.js
const MAX = +opt('max', 40);
const live = FAB.liveChecker(process.env.ALL ? null : FAB.loadState());
const host = new URL(CFG.domain).host;
const OUT = path.join(FAB.ROOT, 'reels', 'out', TODAY);
const FOCUS = D.month(TODAY) >= 10 ? D.year(TODAY) + 1 : D.year(TODAY);

// Semilla fija por día: la agenda no cambia si se vuelve a generar el mismo día.
let seed = [...TODAY].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// Hashtag sin tildes pero con ñ (#AñoNuevo, nunca #AnoNuevo).
const tag = (s) => '#' + s.replace(/ñ/g, '\u0001').replace(/Ñ/g, '\u0002').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ').replace(/\u0002/g, 'Ñ').replace(/[^a-zA-Z0-9ñÑ]/g, '');
const fmtDate = (d) => D.cap(D.longDate(d));
const bridgeOf = (cc, d) => H.longWeekends(cc, D.year(d)).find((b) => b.start <= d && d <= b.end) || null;

const specs = [];
for (const cc of CCS.filter((k) => live(`/${k}/`))) {
  const c = C[cc];
  const next = [D.year(TODAY), D.year(TODAY) + 1].flatMap((y) => H.getHolidays(cc, y)).filter((h) => h.date > TODAY && H.OFF_TYPES.has(h.type) && h.type !== 'regional').slice(0, 2);
  for (const h of next) {
    const days = D.diffDays(TODAY, h.date);
    if (days > 75 || days < 1) continue;
    const b = bridgeOf(cc, h.date);
    const page = [`/${cc}/${h.id}/`, `/${cc}/proximo-feriado/`, `/${cc}/`].find((p) => live(p));
    specs.push({
      id: `${cc}-${h.id}`, cc, country: c.name, tz: c.tz[0], days, date: h.date,
      hook: `¿Cuánto falta para ${h.short || h.name}?`,
      sub: c.name, dateText: fmtDate(h.date),
      pill: b && b.days >= 3 ? `${D.cap(c.bridgeOne)} de ${b.days} días` : D.cap(c.one),
      url: host + page,
      cta: `Comenta ${c.word.toUpperCase()} y te paso el calendario ${FOCUS}`,
      caption: [
        `Faltan ${days} ${days === 1 ? 'día' : 'días'} para ${h.name} ${c.en}: ${D.longDate(h.date)}.${b && b.days >= 3 ? ` Y hay ${c.bridgeOne} de ${b.days} días (del ${D.shortDate(b.start)} al ${D.shortDate(b.end)}).` : ''}`,
        '',
        `Cuenta regresiva en vivo y todos los ${c.word} ${FOCUS}: ${CFG.domain}${page}`,
        '',
        `Comenta ${c.word.toUpperCase()} y te paso el calendario ${FOCUS} completo.`,
        '',
        [tag(c.word), tag(`${c.word}${c.name}`), tag(h.short || h.name), tag(c.bridge.split(' ')[0]), tag(`calendario${FOCUS}`), tag(c.name)].filter((x, i, a) => a.indexOf(x) === i).join(' '),
      ].join('\n'),
    });
  }
}
// Fechas grandes para todo el mundo hispanohablante (Navidad, Año Nuevo, San Valentín…).
for (const e of EVENTS.filter((x) => typeof x.at === 'function')) {
  const d = [D.year(TODAY), D.year(TODAY) + 1].map((y) => e.at(y)).filter(Boolean).map((x) => x.slice(0, 10)).find((x) => x > TODAY);
  if (!d) continue;
  const days = D.diffDays(TODAY, d);
  const page = `/cuanto-falta-para-${e.slug}/`;
  if (days > 45 || !live(page)) continue;
  specs.push({
    id: `ev-${e.id}`, cc: null, country: 'Todos los países', tz: 'America/Mexico_City', days, date: d,
    hook: `¿Cuánto falta para ${e.para}?`, sub: `${D.year(d)}`, dateText: fmtDate(d), pill: 'Cuenta regresiva',
    url: host + page, cta: 'Comenta CUENTA y te paso la tuya',
    caption: [`Faltan ${days} ${days === 1 ? 'día' : 'días'} para ${e.para}: ${D.longDate(d)}.`, '', `Cuenta regresiva en vivo para compartir: ${CFG.domain}${page}`, '', '¿Para qué fecha quieres tu cuenta regresiva? Comenta CUENTA.', '', [tag(e.title || e.para), '#cuentaregresiva', tag(`${e.para}${D.year(d)}`), '#faltan'].join(' ')].join('\n'),
  });
}
specs.sort((a, b) => a.days - b.days);
const list = specs.slice(0, MAX);

// Agenda: una hora distinta por video, entre las 11:00 y las 21:30 de cada país (no todos a la misma hora).
const used = new Set();
for (const s of list) {
  let h, m;
  do { h = 11 + Math.floor(rnd() * 11); m = Math.floor(rnd() * 12) * 5; } while (used.has(`${s.cc}-${h}`) || (h === 21 && m > 30));
  used.add(`${s.cc}-${h}`);
  s.publish = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'specs.json'), JSON.stringify({ date: TODAY, reels: list }, null, 1));
const csv = (x) => `"${String(x).replace(/"/g, '""')}"`;
fs.writeFileSync(path.join(OUT, 'agenda.csv'), ['fecha,hora_local,zona_horaria,pais,video,texto', ...list.sort((a, b) => a.publish.localeCompare(b.publish)).map((s) => [TODAY, s.publish, s.tz, s.country, `${s.id}.mp4`, s.caption].map(csv).join(','))].join('\n') + '\n');
for (const s of list) fs.writeFileSync(path.join(OUT, `${s.id}.txt`), s.caption + '\n');
console.log(`✓ ${list.length} reels para el ${TODAY} → reels/out/${TODAY}/ (agenda.csv con hora sugerida y texto de cada uno)`);

if (!opt('sin-video', false) && list.length) {
  const py = ['run', '--with', 'pillow', 'python', path.join(__dirname, 'reels.py'), path.join(OUT, 'specs.json')];
  try { execFileSync('uv', py, { stdio: 'inherit' }); } catch (e) {
    try { execFileSync('python3', py.slice(3), { stdio: 'inherit' }); } catch (e2) { console.error('✗ No pude dibujar los videos (hace falta Python con Pillow y ffmpeg).'); process.exit(1); }
  }
}
