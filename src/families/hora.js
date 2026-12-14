// Familia de horas, calculada con la base de datos IANA de zonas horarias (Intl de Node).
//   • hora                /hora/espana/                       ¿Qué hora es en España?
//   • diferencia-horaria  /diferencia-horaria/mexico-y-espana/
//   • índices            /hora/   /diferencia-horaria/
const Z = require('../data/zonas');

module.exports = (api) => {
  const { emit, U, D, CFG, TODAY, BY, esc, ld, sd, level, plural } = api;
  const LV = level('hora');
  const ents = Z.filter((e) => e.nivel <= LV);
  const byK = Object.fromEntries(Z.map((e) => [e.k, e]));
  const idx = Object.fromEntries(Z.map((e, i) => [e.k, i]));

  // ── Utilidades de zona horaria ──
  const offCache = {};
  const offMin = (tz, ms) => {
    const f = offCache[tz] || (offCache[tz] = new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'longOffset' }));
    const v = f.formatToParts(new Date(ms)).find((p) => p.type === 'timeZoneName').value; // GMT+05:30
    const m = v.match(/GMT([+-])(\d\d):?(\d\d)?/);
    return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0)) : 0;
  };
  const nameCache = {};
  const tzName = (tz, ms) => {
    const f = nameCache[tz] || (nameCache[tz] = new Intl.DateTimeFormat('es', { timeZone: tz, timeZoneName: 'long' }));
    return f.formatToParts(new Date(ms)).find((p) => p.type === 'timeZoneName').value;
  };
  const utc = (min) => `UTC${min < 0 ? '−' : '+'}${Math.floor(Math.abs(min) / 60)}${Math.abs(min) % 60 ? ':' + String(Math.abs(min) % 60).padStart(2, '0') : ''}`;
  const hrs = (min) => { const h = Math.abs(min) / 60; const s = Number.isInteger(h) ? String(h) : h.toFixed(1).replace('.', ',').replace(',0', ''); return `${s} ${h === 1 ? 'hora' : 'horas'}`; };
  const noon = (date) => Date.parse(`${date}T12:00:00Z`);
  const localDate = (tz, ms) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
  // Cambios de hora de un año: fecha local, offset antes y después.
  const transCache = {};
  function transitions(tz, y) {
    const key = tz + y;
    if (transCache[key]) return transCache[key];
    const out = [];
    let d = `${y}-01-01`, prev = offMin(tz, noon(d));
    while (D.year(d) === y) {
      const nd = D.addDays(d, 1);
      const o = offMin(tz, noon(nd));
      if (o !== prev && D.year(nd) === y) {
        let lo = noon(d), hi = noon(nd);
        while (hi - lo > 60000) { const mid = Math.floor((lo + hi) / 2 / 60000) * 60000; if (offMin(tz, mid) === prev) lo = mid; else hi = mid; }
        out.push({ ms: hi, date: localDate(tz, hi), from: prev, to: o });
      }
      prev = o; d = nd;
    }
    return (transCache[key] = out);
  }
  const hasDst = (tz, y) => transitions(tz, y).length > 0;
  const nowMs = noon(TODAY);
  const curOff = (tz) => offMin(tz, nowMs);
  // Periodos del año con una diferencia constante entre dos zonas.
  function diffPeriods(a, b, y) {
    const out = [];
    for (let d = `${y}-01-01`; D.year(d) === y; d = D.addDays(d, 1)) {
      const df = offMin(b.tz, noon(d)) - offMin(a.tz, noon(d));
      const last = out[out.length - 1];
      if (last && last.diff === df) last.to = d; else out.push({ from: d, to: d, diff: df });
    }
    return out;
  }
  const ahead = (a, b, df) => (df === 0 ? `${a.n} y ${b.n} tienen la misma hora` : df > 0 ? `${b.n} va ${hrs(df)} por delante de ${a.n}` : `${b.n} va ${hrs(-df)} por detrás de ${a.n}`);
  const label = (e) => e.ref || e.n;
  const fmtH = (min) => { const m = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const dayShift = (min) => (min >= 1440 ? ' (día siguiente)' : min < 0 ? ' (día anterior)' : '');

  // ── Pares: cada país hispanohablante con todos los lugares (sin repetir y sin "Madrid y España") ──
  const pairs = [];
  const seen = new Set();
  for (const a of ents.filter((e) => e.es && e.kind === 'pais')) for (const b of ents) {
    if (a.k === b.k || b.pais === a.k || a.pais === b.k) continue;
    const [x, y] = idx[a.k] < idx[b.k] ? [a, b] : [b, a];
    const key = `${x.k}-y-${y.k}`;
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push([x, y]);
  }
  const pairPath = (x, y) => `/diferencia-horaria/${x.k}-y-${y.k}/`;
  const pairOf = (k1, k2) => { const a = byK[k1], b = byK[k2]; if (!a || !b) return null; const [x, y] = idx[a.k] < idx[b.k] ? [a, b] : [b, a]; return seen.has(`${x.k}-y-${y.k}`) ? pairPath(x, y) : null; };
  const horaPath = (e) => `/hora/${e.k}/`;
  const esCountries = ents.filter((e) => e.es && e.kind === 'pais');

  // ═══════════════ ¿Qué hora es en …? ═══════════════
  for (const e of ents) {
    const p = horaPath(e);
    emit(p, (ctx) => {
      const o = curOff(e.tz);
      const tr = transitions(e.tz, BY);
      const trN = transitions(e.tz, BY + 1);
      const dstTxt = tr.length >= 2
        ? `${e.n} cambia la hora dos veces al año. En ${BY} los relojes se ${tr[0].to > tr[0].from ? 'adelantan' : 'atrasan'} una hora el ${ld(tr[0].date)} y se ${tr[1].to > tr[1].from ? 'adelantan' : 'atrasan'} el ${ld(tr[1].date)}.`
        : tr.length === 1 ? `En ${BY} hay un único cambio de hora, el ${ld(tr[0].date)} (pasa de ${utc(tr[0].from)} a ${utc(tr[0].to)}).`
          : `${e.n} no tiene horario de verano: la hora es ${utc(o)} todo el año.`;
      const ref = 12 * 60; // 12:00 en el lugar
      const rows = esCountries.filter((x) => x.k !== e.k && x.k !== e.pais).map((x) => { const df = curOff(x.tz) - o; return [x, df, fmtH(ref + df) + dayShift(ref + df)]; });
      const others = (e.otras || []).map(([n, tz]) => [n, utc(curOff(tz))]);
      const pl = ctx.live ? pairs.filter(([x, y]) => x.k === e.k || y.k === e.k).map(([x, y]) => [x.k === e.k ? y : x, pairPath(x, y)]).filter(([, h]) => ctx.live(h)) : [];
      const f = U.faq([
        [`¿Qué hora es ${e.en} ahora?`, `El reloj de arriba muestra la hora oficial ${e.en}${e.ref ? ` (${e.ref})` : ''} en vivo, segundo a segundo. Hoy ${e.en} rige ${utc(o)}.`],
        [`¿${e.n} cambia la hora en ${BY}?`, dstTxt],
        ...(rows.length ? [[`¿Qué hora es en México cuando ${e.en} son las 12:00?`, (() => { const r = rows.find(([x]) => x.k === 'mexico'); return r ? `Cuando ${e.en} son las 12:00, en Ciudad de México son las ${r[2]}.` : ''; })()]].filter(([, a]) => a) : []),
      ]);
      return {
        title: [`¿Qué hora es ${e.en}? Hora exacta ahora y diferencia horaria`, `¿Qué hora es ${e.en}? Hora exacta ahora`, `¿Qué hora es ${e.en}?`],
        description: [`Hora exacta ${e.en} en vivo${e.ref ? ` (${e.ref})` : ''}, zona horaria ${utc(o)}, ${hasDst(e.tz, BY) ? 'fechas del cambio de horario' : 'sin horario de verano'} y diferencia con ${['México', 'España', 'Colombia', 'Argentina'].filter((x) => x !== e.n).slice(0, 3).join(', ')} y más.`, `Hora exacta ${e.en} en vivo, zona horaria ${utc(o)}, ${hasDst(e.tz, BY) ? 'fechas del cambio de horario' : 'sin horario de verano'} y diferencia horaria con otros países.`, `Hora exacta ${e.en} en vivo, zona horaria ${utc(o)} y diferencia horaria con otros países.`],
        og: `hora-${e.k}`, ogSpec: { title: `¿Qué hora es ${e.en}?`, sub: `Hora exacta y zona horaria (${utc(o)})`, date: TODAY },
        crumbs: [['Inicio', '/'], ['Hora en el mundo', '/hora/'], [e.n, p]], jsonld: [f.ld],
        data: { kind: 'clock' },
        body: `<section class="hero"><div class="wrap"><p class="eyebrow">Hora oficial${e.ref ? ` · ${esc(e.ref)}` : ''}</p><h1>¿Qué hora es ${esc(e.en)}?</h1>
<div class="clock" data-clock="${esc(e.tz)}"><b>--:--:--</b><span>&nbsp;</span></div>
<p class="lead">Zona horaria: <b>${esc(tzName(e.tz, nowMs))}</b> (${utc(o)}). <span class="mute" data-clock-diff="${esc(e.tz)}"></span></p></div></section>
<div class="wrap">
<section class="sec prose"><h2>Cambio de hora ${esc(e.en)}</h2><p>${esc(dstTxt)}</p>${trN.length ? `<p>En ${BY + 1}: ${trN.map((t) => `${ld(t.date)} (${utc(t.from)} → ${utc(t.to)})`).join('; ')}.</p>` : ''}</section>
${others.length ? `<section class="sec"><h2>Zonas horarias ${esc(e.en)}</h2><div class="scroll"><table><thead><tr><th>Zona</th><th>Hoy</th></tr></thead><tbody>${others.map(([n, u]) => `<tr><td>${esc(n)}</td><td>${u}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
${U.ad('top')}
${rows.length ? `<section class="sec"><h2>Cuando ${esc(e.en)} son las 12:00…</h2><div class="scroll"><table><thead><tr><th>Lugar</th><th>Hora</th><th>Diferencia</th></tr></thead><tbody>${rows.map(([x, df, h]) => { const pp = pairOf(e.k, x.k); return `<tr><td>${pp && ctx.live(pp) ? `<a href="${ctx.L(pp)}">${esc(x.n)}</a>` : esc(x.n)}</td><td>${h}</td><td>${df === 0 ? 'Misma hora' : `${df > 0 ? '+' : '−'}${hrs(Math.abs(df))}`}</td></tr>`; }).join('')}</tbody></table></div><p class="mute small">Con la hora vigente el ${esc(ld(TODAY))}. Los cambios de horario de verano pueden mover la diferencia una hora.</p></section>` : ''}
${pl.length ? `<section class="sec"><h2>Diferencia horaria ${esc(e.en.replace(/^en /, 'de '))} con…</h2><div class="tiles">${pl.slice(0, 24).map(([x, h]) => `<a href="${ctx.L(h)}"><span>${esc(x.n)}<small>${esc(ahead(e, x, curOff(x.tz) - o))}</small></span><em>→</em></a>`).join('')}</div></section>` : ''}
${f.html}
${U.sources([['IANA Time Zone Database (zonas horarias oficiales)', 'https://www.iana.org/time-zones']])}
</div>`,
      };
    }, { pri: e.kind === 'pais' ? 0.6 : 0.5 });
  }

  // ═══════════════ Diferencia horaria entre A y B ═══════════════
  for (const [a, b] of pairs) {
    const p = pairPath(a, b);
    emit(p, (ctx) => {
      const per = diffPeriods(a, b, BY);
      const now = curOff(b.tz) - curOff(a.tz);
      const main = [...per].sort((x, y) => (D.diffDays(y.from, y.to) - D.diffDays(x.from, x.to)))[0];
      const varies = per.length > 1;
      const conv = Array.from({ length: 24 }, (_, h) => [fmtH(h * 60), fmtH(h * 60 + now) + dayShift(h * 60 + now)]);
      const good = []; for (let h = 0; h < 24; h++) { const hb = h * 60 + now; const hbn = ((hb % 1440) + 1440) % 1440; if (h >= 8 && h <= 21 && hbn >= 8 * 60 && hbn <= 21 * 60) good.push(h); }
      const goodTxt = good.length ? `Entre las ${fmtH(good[0] * 60)} y las ${fmtH(good[good.length - 1] * 60 + 60)} ${a.en.replace(/^en /, 'de ')} (de ${fmtH(good[0] * 60 + now)} a ${fmtH(good[good.length - 1] * 60 + now + 60)} ${b.en}) es de día en los dos lugares: ambos están entre las 8 de la mañana y las 10 de la noche.` : `No hay ninguna hora en que ambos lugares estén a la vez entre las 8:00 y las 22:00: tocará madrugar o trasnochar.`;
      const distinct = [...new Set(per.map((x) => x.diff))];
      let summary;
      if (!varies) summary = `${D.cap(ahead(a, b, now))} todo el año; el horario de verano no altera la diferencia.`;
      else if (distinct.length === 2 && per.length === 3 && per[0].diff === per[2].diff && Math.sign(per[0].diff) === Math.sign(per[1].diff)) summary = `${D.cap(ahead(a, b, per[1].diff))} del ${sd(per[1].from)} al ${sd(per[1].to)} de ${BY}, y ${hrs(Math.abs(per[0].diff))} el resto del año. El cambio se debe al horario de verano.`;
      else summary = `La diferencia cambia ${per.length - 1} veces en ${BY} por el horario de verano: ${per.map((x) => `del ${sd(x.from)} al ${sd(x.to)}, ${x.diff === 0 ? 'misma hora' : hrs(Math.abs(x.diff))}`).join('; ')}.`;
      const f = U.faq([
        [`¿Cuántas horas de diferencia hay entre ${a.n} y ${b.n}?`, `Hoy, ${ld(TODAY)}: ${ahead(a, b, now)}. ${varies ? 'La diferencia cambia durante el año por el horario de verano: mira las fechas en esta página.' : 'La diferencia no cambia durante el año.'}`],
        [`Si ${a.en} son las 10:00, ¿qué hora es ${b.en}?`, `Son las ${fmtH(600 + now)}${dayShift(600 + now)} (con la diferencia vigente hoy).`],
        [`Si ${b.en} son las 10:00, ¿qué hora es ${a.en}?`, `Son las ${fmtH(600 - now)}${dayShift(600 - now)}.`],
        [`¿A qué hora conviene llamar de ${a.n} a ${b.n}?`, goodTxt],
      ]);
      return {
        title: [`Diferencia horaria entre ${a.n} y ${b.n}: ¿cuántas horas son?`, `Diferencia horaria entre ${a.n} y ${b.n}: horas y conversor`, `Diferencia horaria entre ${a.n} y ${b.n}`, `Diferencia horaria ${a.n} y ${b.n}`, `Hora en ${a.n} y ${b.n}`],
        description: [`${D.cap(ahead(a, b, now))}${varies ? ' (cambia con el horario de verano)' : ''}. Hora en vivo de ${a.n} y ${b.n}, conversor de horas y mejor hora para llamar.`, `${D.cap(ahead(a, b, now))}${varies ? ' (cambia con el horario de verano)' : ''}. Hora en vivo, conversor de horas y mejor hora para llamar.`, `${D.cap(ahead(a, b, now))}. Hora en vivo, conversor de horas y mejor hora para llamar.`],
        og: `dif-${a.k}-${b.k}`, ogSpec: { title: `${a.n} y ${b.n}`, sub: now === 0 ? 'Misma hora' : `${hrs(Math.abs(now))} de diferencia`, date: TODAY },
        crumbs: [['Inicio', '/'], ['Diferencia horaria', '/diferencia-horaria/'], [`${a.n} y ${b.n}`, p]], jsonld: [f.ld],
        data: { kind: 'clock', pair: [a.tz, b.tz] },
        body: `<section class="hero"><div class="wrap"><p class="eyebrow">Diferencia horaria</p><h1>Diferencia horaria entre ${esc(a.n)} y ${esc(b.n)}</h1>
<p class="lead big-answer">${esc(D.cap(ahead(a, b, now)))}.</p>
<div class="clocks"><div class="clock" data-clock="${esc(a.tz)}"><small>${esc(label(a))}</small><b>--:--:--</b><span>&nbsp;</span></div><div class="clock" data-clock="${esc(b.tz)}"><small>${esc(label(b))}</small><b>--:--:--</b><span>&nbsp;</span></div></div>
${U.share({ text: `Diferencia horaria entre ${a.n} y ${b.n} 🕐`, url: `${CFG.domain}${p}` })}</div></section>
<div class="wrap">
<section class="sec prose"><h2>¿Cambia durante el año?</h2><p>${esc(summary)}</p></section>
${varies ? `<section class="sec"><h2>Diferencia en ${BY}, por fechas</h2><div class="scroll"><table><thead><tr><th>Desde</th><th>Hasta</th><th>Diferencia</th></tr></thead><tbody>${per.map((x) => `<tr><td>${esc(sd(x.from))}</td><td>${esc(sd(x.to))}</td><td>${esc(D.cap(ahead(a, b, x.diff)))}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
${U.ad('top')}
<section class="sec"><h2>Conversor de horas</h2><div class="scroll"><table class="conv" data-conv="${esc(a.tz)}|${esc(b.tz)}"><thead><tr><th>${esc(a.n)}</th><th>${esc(b.n)}</th></tr></thead><tbody>${conv.map(([x, y]) => `<tr><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table></div><p class="mute small">Con la diferencia vigente el ${esc(ld(TODAY))}.</p></section>
<section class="sec prose"><h2>Mejor hora para llamar</h2><p>${esc(goodTxt)}</p></section>
<section class="sec"><h2>Más</h2><div class="tiles">${[[horaPath(a), `¿Qué hora es ${a.en}?`, 'Hora exacta'], [horaPath(b), `¿Qué hora es ${b.en}?`, 'Hora exacta'], ['/diferencia-horaria/', 'Otras diferencias horarias', 'Todos los países']].filter(([h]) => ctx.live(h)).map(([h, n, s]) => `<a href="${ctx.L(h)}"><span>${esc(n)}<small>${esc(s)}</small></span><em>→</em></a>`).join('')}</div></section>
${f.html}
${U.sources([['IANA Time Zone Database (zonas horarias oficiales)', 'https://www.iana.org/time-zones']])}
</div>`,
      };
    }, { pri: 0.5 });
  }

  // ── Índices ──
  emit('/hora/', (ctx) => {
    const ls = ents.filter((e) => ctx.live(horaPath(e)));
    return {
      title: '¿Qué hora es en…? Hora exacta en países y ciudades',
      description: 'Hora exacta en vivo en México, España, Colombia, Argentina, Estados Unidos y más países y ciudades, con su zona horaria y el cambio de horario.',
      og: 'hora', ogSpec: { title: '¿Qué hora es en…?', sub: 'Hora exacta en el mundo', date: TODAY }, crumbs: [['Inicio', '/'], ['Hora en el mundo', '/hora/']], data: { kind: 'clock' },
      body: `<section class="hero"><div class="wrap"><p class="eyebrow">Hora en el mundo</p><h1>¿Qué hora es en…?</h1><p class="lead">Tu hora: <span class="clock inline" data-clock=""><b>--:--:--</b></span></p></div></section>
<div class="wrap">${[['Países', ls.filter((e) => e.kind === 'pais')], ['Ciudades', ls.filter((e) => e.kind === 'ciudad')]].filter(([, l]) => l.length).map(([t, l]) => `<section class="sec"><h2>${t}</h2><div class="tiles">${l.map((e) => `<a href="${ctx.L(horaPath(e))}"><span>${esc(e.n)}<small class="clock inline" data-clock="${esc(e.tz)}"><b>${utc(curOff(e.tz))}</b></small></span><em>→</em></a>`).join('')}</div></section>`).join('')}</div>`,
    };
  }, { pri: 0.6 });
  emit('/diferencia-horaria/', (ctx) => {
    const ls = pairs.filter(([a, b]) => ctx.live(pairPath(a, b)));
    const groups = {};
    for (const [a, b] of ls) (groups[a.n] = groups[a.n] || []).push([a, b]);
    return {
      title: 'Diferencia horaria entre países y ciudades: conversor',
      description: 'Cuántas horas de diferencia hay entre países hispanohablantes y el resto del mundo, con conversor de horas y fechas del horario de verano.',
      og: 'diferencia', ogSpec: { title: 'Diferencia horaria', sub: 'Entre países y ciudades', date: TODAY }, crumbs: [['Inicio', '/'], ['Diferencia horaria', '/diferencia-horaria/']],
      body: `<section class="hero"><div class="wrap"><p class="eyebrow">Zonas horarias</p><h1>Diferencia horaria entre países</h1><p class="lead">${plural(ls.length, 'comparación', 'comparaciones')} con hora en vivo, conversor y cambios de horario.</p></div></section>
<div class="wrap">${Object.entries(groups).map(([n, l]) => `<section class="sec"><h2>${esc(n)}</h2><ul class="links">${l.map(([a, b]) => `<li><a href="${ctx.L(pairPath(a, b))}">${esc(a.n)} y ${esc(b.n)}</a></li>`).join('')}</ul></section>`).join('')}</div>`,
    };
  }, { pri: 0.6 });
};
