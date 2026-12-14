// Familia lunar. Fases calculadas con el algoritmo de Meeus (src/lib/moon.js), error < 2 min.
//   • luna        /cuando-es-la-proxima-luna-llena/
//   • luna-mes    /fases-de-la-luna/enero-2027/
//   • luna-pais   /mx/calendario-lunar-2027/
//   • luna-indice /fases-de-la-luna/
const M = require('../lib/moon');

module.exports = (api) => {
  const { emit, U, D, C, CFG, CCS, LIVE_CCS, TODAY, BY, esc, ld, monthSlug } = api;
  const all = M.phases(BY - 1, BY + 2);
  const startMs = Date.UTC(D.year(TODAY), D.month(TODAY) - 1, D.day(TODAY));
  const fmtCache = {};
  const local = (ms, tz) => {
    const f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
    const o = Object.fromEntries(f.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
    return { date: `${o.year}-${o.month}-${o.day}`, time: `${o.hour}:${o.minute}` };
  };
  const tzOf = (cc) => C[cc].tz[0];
  const SHAPE = { nueva: '🌑', creciente: '🌓', llena: '🌕', menguante: '🌗' };
  const BETWEEN = { nueva: '🌒', creciente: '🌔', llena: '🌖', menguante: '🌘' };
  const BETWEEN_NAME = { nueva: 'Creciente', creciente: 'Gibosa creciente', llena: 'Gibosa menguante', menguante: 'Menguante' };
  // Estado de la Luna en un día local: fase principal si ocurre ese día; si no, la intermedia.
  function dayState(date, tz) {
    const hit = all.find((p) => local(p.ms, tz).date === date);
    if (hit) return { e: SHAPE[hit.phase], n: M.NAMES[hit.phase], main: true, p: hit };
    const noon = Date.parse(`${date}T12:00:00Z`);
    const prev = [...all].reverse().find((p) => p.ms <= noon);
    const news = all.filter((p) => p.phase === 'nueva');
    const lastNew = [...news].reverse().find((p) => p.ms <= noon), nextNew = news.find((p) => p.ms > noon);
    const illum = lastNew && nextNew ? Math.round(((1 - Math.cos((2 * Math.PI * (noon - lastNew.ms)) / (nextNew.ms - lastNew.ms))) / 2) * 100) : null;
    return { e: BETWEEN[prev.phase], n: BETWEEN_NAME[prev.phase], main: false, illum };
  }
  const monthPath = (y, m) => `/fases-de-la-luna/${monthSlug(m)}-${y}/`;
  const countryPath = (cc, y) => `/${cc}/calendario-lunar-${y}/`;
  const hemiNote = (cc) => (C[cc].hemisphere === 'S' ? 'En el hemisferio sur la Luna se ve "al revés" que en el norte: el cuarto creciente tiene forma de C y el menguante, de D.' : '');

  // ── Próxima luna llena ──
  const fulls = all.filter((p) => p.phase === 'llena' && p.ms >= startMs).slice(0, 13);
  emit('/cuando-es-la-proxima-luna-llena/', (ctx) => {
    const f0 = fulls[0];
    const nameOf = (p) => M.FULL_NAMES[new Date(p.ms).getUTCMonth()];
    const fq = U.faq([
      ['¿Cuándo es la próxima luna llena?', `La próxima luna llena es el ${ld(local(f0.ms, 'America/Mexico_City').date)} a las ${local(f0.ms, 'America/Mexico_City').time} h de Ciudad de México (${local(f0.ms, 'Europe/Madrid').time} h en España peninsular).`],
      ['¿Cada cuánto hay luna llena?', 'Cada 29,5 días en promedio (el mes sinódico). Por eso casi todos los años tienen 12 lunas llenas y algunos, 13.'],
      ['¿Por qué la luna llena tiene nombres como "Luna del Lobo"?', 'Son nombres tradicionales de origen norteamericano, uno por mes, que se popularizaron en almanaques y medios. No son nombres astronómicos oficiales.'],
    ]);
    return {
      title: '¿Cuándo es la próxima luna llena? Fecha y hora exacta',
      description: `La próxima luna llena es el ${ld(local(f0.ms, 'America/Mexico_City').date)} (${local(f0.ms, 'Europe/Madrid').date !== local(f0.ms, 'America/Mexico_City').date ? `${ld(local(f0.ms, 'Europe/Madrid').date, false)} en España` : 'mismo día en España'}). Hora exacta en tu país, cuenta regresiva y calendario de lunas llenas de los próximos 12 meses.`,
      og: 'luna-llena', ogSpec: { title: '¿Cuándo es la próxima luna llena?', sub: 'Fecha y hora en tu país', date: local(f0.ms, 'UTC').date },
      crumbs: [['Inicio', '/'], ['Fases de la Luna', '/fases-de-la-luna/'], ['Próxima luna llena', '/cuando-es-la-proxima-luna-llena/']], jsonld: [fq.ld],
      data: { kind: 'moon' },
      body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">🌕 Próxima luna llena</p><h1>¿Cuándo es la próxima luna llena?</h1>
<p class="when" data-local-ms="${f0.ms}">${esc(D.cap(ld(local(f0.ms, 'America/Mexico_City').date)))}, ${local(f0.ms, 'America/Mexico_City').time} h (Ciudad de México)</p>
${U.countdown({ occ: fulls.map((p) => p.ms), todayText: '¡Hoy hay luna llena! 🌕' })}
${U.share({ text: 'Faltan {d} días para la próxima luna llena 🌕', url: `${CFG.domain}/cuando-es-la-proxima-luna-llena/` })}
</div><div class="moon-big" aria-hidden="true">🌕</div></div></section>
<div class="wrap">
<section class="sec"><h2>Hora exacta en cada país</h2><div class="scroll"><table><thead><tr><th>País</th><th>Fecha</th><th>Hora</th></tr></thead><tbody>${LIVE_CCS.map((cc) => { const l = local(f0.ms, tzOf(cc)); return `<tr><td>${esc(C[cc].name)}</td><td>${esc(D.cap(ld(l.date)))}</td><td>${l.time} h</td></tr>`; }).join('')}</tbody></table></div><p class="mute small">Hora de la capital o de la zona horaria principal de cada país. Tu hora local aparece arriba.</p></section>
${U.ad('top')}
<section class="sec"><h2>Lunas llenas de los próximos 12 meses</h2><div class="scroll"><table><thead><tr><th>Fecha (UTC)</th><th>Hora UTC</th><th>Nombre tradicional</th></tr></thead><tbody>${fulls.slice(0, 12).map((p) => { const l = local(p.ms, 'UTC'); return `<tr><td>${esc(D.cap(ld(l.date)))}</td><td>${l.time}</td><td>${esc(nameOf(p))}</td></tr>`; }).join('')}</tbody></table></div></section>
<section class="sec"><h2>Calendario lunar por país</h2><div class="tiles">${LIVE_CCS.map((cc) => [`Calendario lunar ${C[cc].name}`, countryPath(cc, BY + (D.month(TODAY) >= 11 ? 1 : 0)), 'Con la hora local']).filter(([, h]) => ctx.live(h)).map(([n, h, s]) => `<a href="${ctx.L(h)}"><span>${esc(n)}<small>${esc(s)}</small></span><em>🌙</em></a>`).join('')}<a href="${ctx.L('/fases-de-la-luna/')}"><span>Fases de la Luna por mes<small>Calendario</small></span><em>→</em></a></div></section>
${fq.html}
${U.sources([['Algoritmo: Jean Meeus, Astronomical Algorithms (2.ª ed.), cap. 49', 'https://www.willbell.com/math/mc1.htm'], ['Comparación: fases de la Luna del Observatorio Naval de EE. UU.', 'https://aa.usno.navy.mil/data/MoonPhases']])}
</div>`,
    };
  }, { pri: 0.7, date: local(fulls[0].ms, 'UTC').date });

  // ── Fases por mes (global, con hora de cada país) ──
  const months = [];
  for (const y of [BY, BY + 1]) for (let m = 1; m <= 12; m++) months.push([y, m]);
  for (const [y, m] of months) {
    const p = monthPath(y, m);
    const list = all.filter((x) => { const d = new Date(x.ms); return d.getUTCFullYear() === y && d.getUTCMonth() + 1 === m; });
    emit(p, (ctx) => {
      const mName = D.monthName(m);
      const days = Array.from({ length: D.daysInMonth(y, m) }, (_, k) => `${y}-${String(m).padStart(2, '0')}-${String(k + 1).padStart(2, '0')}`);
      const ref = 'America/Mexico_City';
      const first = D.weekday(days[0]);
      const grid = `<div class="mg moon-grid"><div class="mg-h">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => `<b>${x}</b>`).join('')}</div><div class="mg-b">${'<span></span>'.repeat((first + 6) % 7)}${days.map((d) => { const s = dayState(d, ref); return `<span data-date="${d}" class="${s.main ? 'main' : ''}" title="${esc(s.n)}"><i>${D.day(d)}</i>${s.e}</span>`; }).join('')}</div></div>`;
      const prev = months[months.findIndex(([a, b]) => a === y && b === m) - 1], next = months[months.findIndex(([a, b]) => a === y && b === m) + 1];
      const fq = U.faq([
        [`¿Cuándo es la luna llena de ${mName} de ${y}?`, list.filter((x) => x.phase === 'llena').map((x) => `${ld(local(x.ms, 'UTC').date)} a las ${local(x.ms, 'UTC').time} UTC`).join(' y ') || `En ${mName} de ${y} no hay luna llena (cae a final del mes anterior y a principio del siguiente).`],
        [`¿Cuándo es la luna nueva de ${mName} de ${y}?`, list.filter((x) => x.phase === 'nueva').map((x) => `${ld(local(x.ms, 'UTC').date)} a las ${local(x.ms, 'UTC').time} UTC`).join(' y ') || `En ${mName} de ${y} no hay luna nueva.`],
      ]);
      return {
        title: [`Fases de la Luna ${mName} ${y}: luna llena, nueva y cuartos`, `Fases de la Luna ${mName} ${y}: llena, nueva y cuartos`, `Fases de la Luna ${mName} ${y}`],
        description: [`Calendario lunar de ${mName} de ${y}: fechas y horas de la luna nueva, cuarto creciente, luna llena y cuarto menguante en México, España, Colombia, Argentina y más.`, `Fases de la Luna de ${mName} de ${y}: fecha y hora de la luna llena, la luna nueva y los cuartos en cada país, y cómo se ve la Luna cada día.`, `Fases de la Luna de ${mName} de ${y}: fecha y hora de la luna llena, la nueva y los cuartos en cada país.`],
        og: `luna-${y}-${m}`, ogSpec: { title: `Fases de la Luna ${mName} ${y}`, sub: 'Luna llena, nueva y cuartos', date: days[0] },
        crumbs: [['Inicio', '/'], ['Fases de la Luna', '/fases-de-la-luna/'], [`${D.cap(mName)} ${y}`, p]], jsonld: [fq.ld],
        body: `<section class="hero"><div class="wrap"><p class="eyebrow">Calendario lunar</p><h1>Fases de la Luna en ${esc(mName)} de ${y}</h1>
<div class="phases">${list.map((x) => `<div><span>${SHAPE[x.phase]}</span><b>${esc(M.NAMES[x.phase])}</b><small>${esc(D.cap(ld(local(x.ms, 'UTC').date, false)))} · ${local(x.ms, 'UTC').time} UTC</small></div>`).join('')}</div></div></section>
<div class="wrap">
<section class="sec"><h2>Hora de cada fase por país</h2><div class="scroll"><table><thead><tr><th>Fase</th>${LIVE_CCS.map((cc) => `<th>${esc(C[cc].name)}</th>`).join('')}</tr></thead><tbody>${list.map((x) => `<tr><td>${SHAPE[x.phase]} ${esc(M.NAMES[x.phase])}</td>${LIVE_CCS.map((cc) => { const l = local(x.ms, tzOf(cc)); return `<td>${D.day(l.date)} ${esc(D.MONTHS[D.month(l.date) - 1].slice(0, 3))}, ${l.time}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>
${U.ad('top')}
<section class="sec"><h2>La Luna día por día</h2>${grid}<p class="mute small">Forma de la Luna cada día de ${esc(mName)} (hora de Ciudad de México). Los días marcados tienen fase principal.</p></section>
<section class="sec"><div class="tiles">${[[prev, '← Mes anterior'], [next, 'Mes siguiente →']].filter(([x]) => x).map(([[yy, mm], lab]) => `<a href="${ctx.L(monthPath(yy, mm))}"><span>${esc(D.cap(D.monthName(mm)))} ${yy}<small>${esc(lab)}</small></span><em>→</em></a>`).join('')}<a href="${ctx.L('/cuando-es-la-proxima-luna-llena/')}"><span>Próxima luna llena<small>Cuenta regresiva</small></span><em>🌕</em></a></div></section>
${fq.html}
${U.sources([['Algoritmo: Jean Meeus, Astronomical Algorithms (2.ª ed.), cap. 49', 'https://www.willbell.com/math/mc1.htm'], ['Comparación: fases de la Luna del Observatorio Naval de EE. UU.', 'https://aa.usno.navy.mil/data/MoonPhases']])}
</div>`,
      };
    }, { pri: 0.5, date: `${y}-${String(m).padStart(2, '0')}-01` });
  }

  // ── Calendario lunar de un país (hora local) ──
  for (const cc of CCS) for (const y of [BY, BY + 1]) {
    const p = countryPath(cc, y);
    const tz = tzOf(cc);
    const list = all.filter((x) => D.year(local(x.ms, tz).date) === y);
    emit(p, (ctx) => {
      const byM = Array.from({ length: 12 }, (_, k) => list.filter((x) => D.month(local(x.ms, tz).date) === k + 1));
      const fullsY = list.filter((x) => x.phase === 'llena');
      const fq = U.faq([
        [`¿Cuántas lunas llenas hay en ${y} ${C[cc].en}?`, `${fullsY.length} lunas llenas, con la hora de ${C[cc].name}.`],
        [`¿Cuándo es la próxima luna llena ${C[cc].en}?`, (() => { const nx = fullsY.find((x) => local(x.ms, tz).date >= TODAY) || fullsY[0]; const l = local(nx.ms, tz); return `El ${ld(l.date)} a las ${l.time} h.`; })()],
      ]);
      return {
        alternates: CCS.map((k) => [C[k].locale, `/${k}/calendario-lunar-${y}/`]),
        cc, title: [`Calendario lunar ${y} ${C[cc].en}: fases de la Luna y hora local`, `Calendario lunar ${y} ${C[cc].en}: fases de la Luna`, `Calendario lunar ${y} ${C[cc].en}`],
        description: `Todas las fases de la Luna de ${y} ${C[cc].en} con su hora local: lunas llenas, lunas nuevas y cuartos, mes por mes.`,
        og: `luna-${cc}-${y}`, ogSpec: { title: `Calendario lunar ${y}`, sub: `${C[cc].name}, con hora local`, date: `${y}-01-01` },
        crumbs: [['Inicio', '/'], [C[cc].name, `/${cc}/`], [`Calendario lunar ${y}`, p]], jsonld: [fq.ld],
        body: `<section class="hero"><div class="wrap"><p class="eyebrow">🌙 ${esc(C[cc].name)}</p><h1>Calendario lunar ${y} ${esc(C[cc].en)}</h1><p class="lead">Fechas y horas de cada fase de la Luna en la hora oficial de ${esc(C[cc].name)}${C[cc].tz.length > 1 ? ' (zona horaria de la capital)' : ''}. ${esc(hemiNote(cc))}</p></div></section>
<div class="wrap"><section class="sec"><div class="months-moon">${byM.map((ph, k) => `<div class="box"><h3>${esc(D.cap(D.monthName(k + 1)))}</h3><ul>${ph.map((x) => { const l = local(x.ms, tz); return `<li>${SHAPE[x.phase]} <b>${esc(M.NAMES[x.phase])}</b>: ${D.day(l.date)} de ${esc(D.monthName(D.month(l.date)))}, ${l.time} h</li>`; }).join('')}</ul></div>`).join('')}</div></section>
${U.ad('top')}
<section class="sec"><div class="tiles"><a href="${ctx.L('/cuando-es-la-proxima-luna-llena/')}"><span>Próxima luna llena<small>Cuenta regresiva</small></span><em>🌕</em></a><a href="${ctx.L(`/${cc}/`)}"><span>${esc(C[cc].Word)} ${esc(C[cc].en)}<small>Próximo ${esc(C[cc].one)}</small></span><em>→</em></a></div></section>
${fq.html}
${U.sources([['Algoritmo: Jean Meeus, Astronomical Algorithms (2.ª ed.), cap. 49', 'https://www.willbell.com/math/mc1.htm']])}
</div>`,
      };
    }, { pri: 0.5, date: `${y}-01-01` });
  }

  emit('/fases-de-la-luna/', (ctx) => {
    const st = dayState(TODAY, 'America/Mexico_City');
    return {
      title: `Fases de la Luna ${BY} y ${BY + 1}: calendario lunar mes a mes`,
      description: 'Calendario lunar con las fechas y horas de luna llena, luna nueva y cuartos de cada mes, con la hora de cada país hispanohablante.',
      og: 'luna', ogSpec: { title: 'Fases de la Luna', sub: 'Calendario lunar mes a mes', date: TODAY },
      crumbs: [['Inicio', '/'], ['Fases de la Luna', '/fases-de-la-luna/']],
      body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Calendario lunar</p><h1>Fases de la Luna</h1><p class="lead">El ${esc(ld(TODAY))} la Luna está en fase <b>${esc(st.n.toLowerCase())}</b>${st.illum != null ? `, iluminada al ${st.illum}% aproximadamente` : ''}.</p>
<div class="btns"><a class="btn main" href="${ctx.L('/cuando-es-la-proxima-luna-llena/')}">¿Cuándo es la próxima luna llena?</a></div></div><div class="moon-big" aria-hidden="true">${st.e}</div></div></section>
<div class="wrap">${[BY, BY + 1].map((y) => { const ms = months.filter(([yy]) => yy === y).filter(([yy, mm]) => ctx.live(monthPath(yy, mm))); return ms.length ? `<section class="sec"><h2>${y}</h2><div class="tiles">${ms.map(([yy, mm]) => `<a href="${ctx.L(monthPath(yy, mm))}"><span>${esc(D.cap(D.monthName(mm)))} ${yy}<small>Luna llena, nueva y cuartos</small></span><em>🌙</em></a>`).join('')}</div></section>` : ''; }).join('')}
${(() => { const ls = LIVE_CCS.flatMap((cc) => [BY, BY + 1].map((y) => [cc, y])).filter(([cc, y]) => ctx.live(countryPath(cc, y))); return ls.length ? `<section class="sec"><h2>Calendario lunar por país</h2><div class="tiles">${ls.map(([cc, y]) => `<a href="${ctx.L(countryPath(cc, y))}"><span>${esc(C[cc].name)} ${y}<small>Con hora local</small></span><em>→</em></a>`).join('')}</div></section>` : ''; })()}
</div>`,
    };
  }, { pri: 0.6 });
};
