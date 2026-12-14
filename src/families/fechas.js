// Familias de fechas puras (calculadas, sin datos inventados):
//   • dias-hasta  /cuantos-dias-faltan-para-el-15-de-marzo/   (los 366 días del año)
//   • edad        /si-naci-en-1990-cuantos-anos-tengo/          (un año de nacimiento por página)
//   • semana      /semana-12-de-2027/                           (semanas ISO 8601)
const UN = require('../data/dias-internacionales');

module.exports = (api) => {
  const { emit, U, D, H, C, CFG, EVENTS, CCS, LIVE_CCS, TODAY, BY, esc, plural, ld, sd, level, monthSlug, workdaysBetween } = api;
  const pad = (n) => String(n).padStart(2, '0');
  const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const doy = (s) => D.diffDays(`${D.year(s)}-01-01`, s) + 1;
  const yearLen = (y) => (leap(y) ? 366 : 365);
  const isoWeek = (s) => { const w = (D.weekday(s) + 6) % 7; const th = D.addDays(s, 3 - w); const y = D.year(th); return { y, w: Math.floor(D.diffDays(`${y}-01-01`, th) / 7) + 1 }; };
  const weekStart = (y, w) => { const j4 = `${y}-01-04`; return D.addDays(j4, -((D.weekday(j4) + 6) % 7) + (w - 1) * 7); };
  const weeksIn = (y) => isoWeek(`${y}-12-28`).w;
  const wd = (s) => D.DAYS[D.weekday(s)];
  const weeksTxt = (n) => { const w = Math.floor(n / 7), d = n % 7; return w ? `${plural(w, 'semana')}${d ? ` y ${plural(d, 'día')}` : ''}` : plural(d, 'día'); };
  const dayPath = (m, d) => `/cuantos-dias-faltan-para-el-${d}-de-${monthSlug(m)}/`;
  const nextOcc = (m, d, from = TODAY) => { for (let y = D.year(from); y < D.year(from) + 9; y++) { if (m === 2 && d === 29 && !leap(y)) continue; const s = `${y}-${pad(m)}-${pad(d)}`; if (s >= from) return s; } return null; };
  const occList = (m, d, n = 6) => { const out = []; for (let y = BY; out.length < n && y < BY + 30; y++) { if (m === 2 && d === 29 && !leap(y)) continue; out.push(`${y}-${pad(m)}-${pad(d)}`); } return out; };

  // ¿Qué se celebra ese día? Feriados de los países publicados, cuentas regresivas y días de la ONU.
  function whatsOn(date) {
    const out = [];
    for (const cc of LIVE_CCS) for (const h of H.getHolidays(cc, D.year(date))) if (h.date === date) out.push({ t: `${h.short || h.name}`, where: C[cc].name, type: h.type, cc, id: h.id });
    for (const e of EVENTS) if (e.at) { const x = e.at(D.year(date)); if (x && x.slice(0, 10) === date) out.push({ t: e.Title || e.title, where: 'Cuenta regresiva', u: `/cuanto-falta-para-${e.slug}/` }); }
    for (const n of UN.days[date.slice(5)] || []) out.push({ t: n, where: 'ONU' });
    return out;
  }

  // ═══════════════ ¿Cuántos días faltan para el D de MES? ═══════════════
  const allDays = [];
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= D.daysInMonth(2024, m); d++) allDays.push([m, d]);
  allDays.forEach(([m, d], i) => {
    const p = dayPath(m, d);
    const nx = nextOcc(m, d);
    const name = `${d} de ${D.monthName(m)}`;
    emit(p, (ctx) => {
      const n = D.diffDays(TODAY, nx);
      const on = whatsOn(nx);
      const prev = allDays[(i + allDays.length - 1) % allDays.length], next = allDays[(i + 1) % allDays.length];
      const years = occList(m, d, 6);
      const work = LIVE_CCS.map((cc) => [cc, workdaysBetween(cc, TODAY, nx)]);
      const f = U.faq([
        [`¿Cuántos días faltan para el ${name}?`, n === 0 ? `Hoy es ${name}.` : `Desde el ${ld(TODAY)} faltan ${plural(n, 'día')} para el ${ld(nx)}, es decir, ${weeksTxt(n)}. La cuenta regresiva de arriba se actualiza sola cada segundo.`],
        [`¿Qué día de la semana cae el ${name} de ${D.year(nx)}?`, `El ${name} de ${D.year(nx)} cae en ${wd(nx)}.`],
        [`¿Cuántos días hábiles faltan para el ${name}?`, `Depende del país, porque cada uno tiene sus feriados. Contando de lunes a viernes y descontando los feriados nacionales: ${work.slice(0, 4).map(([cc, w]) => `${C[cc].name} ${w}`).join(', ')}.`],
        [`¿Qué número de día del año es el ${name}?`, `En ${D.year(nx)} es el día ${doy(nx)} de ${yearLen(D.year(nx))}.`],
      ]);
      return {
        title: [`¿Cuántos días faltan para el ${name}? Cuenta regresiva`, `¿Cuántos días faltan para el ${name}?`],
        description: `¿Cuántos días faltan para el ${name}? En ${D.year(nx)} cae en ${wd(nx)}. Cuenta regresiva en vivo, días hábiles por país y qué se celebra ese día.`,
        og: `dia-${pad(m)}-${pad(d)}`, ogSpec: { title: `¿Cuánto falta para el ${name}?`, sub: `Cuenta regresiva en vivo`, date: nx },
        crumbs: [['Inicio', '/'], ['¿Cuántos días faltan?', '/cuantos-dias-faltan-para/'], [D.cap(name), p]], jsonld: [f.ld],
        body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Cuenta regresiva</p><h1>¿Cuántos días faltan para el ${esc(name)}?</h1>
<p class="when">${esc(D.cap(ld(nx)))}</p>
${U.countdown({ occ: years.filter((x) => x >= TODAY), todayText: `¡Hoy es ${name}!` })}
<p class="lead">Faltan <b data-days-to="${nx}">${n.toLocaleString('es')}</b> días, o sea <span data-weeks-to="${nx}">${esc(weeksTxt(n))}</span>.</p>
${U.share({ text: `Faltan {d} días para el ${name} ⏳`, url: `${CFG.domain}${p}` })}
</div>${U.leaf(nx, '')}</div></section>
<div class="wrap">
<section class="sec"><h2>El ${esc(name)} en cifras</h2><div class="facts">
<div><b>${esc(D.cap(wd(nx)))}</b><span>día de la semana en ${D.year(nx)}</span></div>
<div><b>${doy(nx)}</b><span>día del año (de ${yearLen(D.year(nx))})</span></div>
<div><b>${isoWeek(nx).w}</b><span>semana del año</span></div>
<div><b>${yearLen(D.year(nx)) - doy(nx)}</b><span>días hasta fin de año</span></div>
</div></section>
${on.length ? `<section class="sec"><h2>¿Qué se celebra el ${esc(name)}?</h2><ul class="prose">${on.map((x) => `<li><b>${esc(x.t)}</b> <span class="mute">· ${esc(x.where)}${x.type === 'feriado' || x.type === 'especial' ? ' (día de descanso)' : ''}</span>${x.u ? ` · <a href="${ctx.L(x.u)}">cuenta regresiva</a>` : x.cc && api.DETAIL[x.cc].has(x.id) ? ` · <a href="${ctx.L(api.holidayUrl(x.cc, x.id))}">ver ficha</a>` : ''}</li>`).join('')}</ul></section>` : ''}
${U.ad('top')}
<section class="sec"><h2>Días hábiles que faltan, por país</h2><p class="mute small">De lunes a viernes, sin contar los feriados nacionales de cada país. Calculado el ${esc(ld(TODAY))}.</p><div class="scroll"><table><thead><tr><th>País</th><th>Días hábiles</th><th>Días naturales</th></tr></thead><tbody>${work.map(([cc, w]) => `<tr><td><a href="${ctx.L(`/${cc}/`)}">${esc(C[cc].name)}</a></td><td>${w}</td><td>${n}</td></tr>`).join('')}</tbody></table></div></section>
<section class="sec"><h2>¿En qué día cae el ${esc(name)} los próximos años?</h2><div class="scroll"><table><thead><tr><th>Año</th><th>Día</th><th>Faltan</th></tr></thead><tbody>${years.map((x) => `<tr${x === nx ? ' class="now"' : ''}><td>${D.year(x)}</td><td>${esc(D.cap(wd(x)))}</td><td><span data-rel="${x}">${esc(x >= TODAY ? `En ${D.diffDays(TODAY, x).toLocaleString('es')} días` : '')}</span></td></tr>`).join('')}</tbody></table></div>
<div class="btns"><button class="btn" type="button" data-ics data-title="${esc(D.cap(name))}" data-date="${nx}">${U.ICONS.cal}Añadir al calendario</button></div></section>
<section class="sec"><h2>Otras fechas</h2><div class="tiles">${[[prev, '← Día anterior'], [next, 'Día siguiente →']].map(([[mm, dd], lab]) => `<a href="${ctx.L(dayPath(mm, dd))}"><span>${esc(`${dd} de ${D.monthName(mm)}`)}<small>${esc(lab)}</small></span><em>→</em></a>`).join('')}<a href="${ctx.L('/cuantos-dias-faltan-para/')}"><span>Todos los días del año<small>Elige otra fecha</small></span><em>→</em></a><a href="${ctx.L('/cuenta-regresiva/')}"><span>Crea tu cuenta regresiva<small>Con nombre y hora</small></span><em>+</em></a></div></section>
${U.ad('middle')}
${f.html}
${U.sources([UN.source])}
</div>`,
      };
    }, { pri: 0.5, date: nx });
  });

  emit('/cuantos-dias-faltan-para/', (ctx) => {
    const f = U.faq([['¿Cómo sé cuántos días faltan para una fecha?', 'Elige la fecha en la lista o en el formulario. La cuenta regresiva se calcula con la hora de tu dispositivo, al segundo.'], ['¿Cuentan el día de hoy?', 'No: contamos los días que faltan desde hoy hasta la fecha elegida. Si hoy es 1 de enero y eliges el 3, faltan 2 días.']]);
    return {
      title: '¿Cuántos días faltan para…? Elige cualquier fecha del año',
      description: 'Cuenta regresiva para cualquier día del año: cuántos días, semanas y días hábiles faltan, qué día de la semana cae y qué se celebra.',
      og: 'dias', ogSpec: { title: '¿Cuántos días faltan para…?', sub: 'Cualquier fecha del año', date: TODAY },
      crumbs: [['Inicio', '/'], ['¿Cuántos días faltan?', '/cuantos-dias-faltan-para/']], jsonld: [f.ld],
      body: `<section class="hero"><div class="wrap"><p class="eyebrow">Cualquier fecha</p><h1>¿Cuántos días faltan para…?</h1><p class="lead">Elige un día y te decimos cuántos días, semanas y días hábiles faltan.</p>
<form class="form" action="${ctx.L('/cuenta-regresiva/')}" method="get"><div class="row"><label>¿Para qué?<input name="e" maxlength="60" placeholder="Mi viaje" required></label><label>Fecha<input name="f" type="date" required></label></div><button class="btn main" type="submit">Calcular</button></form></div></section>
<div class="wrap">${Array.from({ length: 12 }, (_, k) => { const m = k + 1; const items = allDays.filter(([mm]) => mm === m).filter(([mm, dd]) => ctx.live(dayPath(mm, dd))); return items.length ? `<section class="sec"><h2>${esc(D.cap(D.monthName(m)))}</h2><div class="days">${items.map(([mm, dd]) => `<a href="${ctx.L(dayPath(mm, dd))}">${dd}</a>`).join('')}</div></section>` : ''; }).join('')}${f.html}</div>`,
    };
  }, { pri: 0.6 });

  // ═══════════════ ¿Cuántos años tengo si nací en…? ═══════════════
  // Generaciones según Pew Research Center (Generación Alfa: McCrindle Research).
  const GEN = [[1928, 1945, 'Generación silenciosa', 'a la Generación silenciosa'], [1946, 1964, 'Baby boomers', 'a los baby boomers'], [1965, 1980, 'Generación X', 'a la Generación X'], [1981, 1996, 'Millennials (Generación Y)', 'a los millennials (Generación Y)'], [1997, 2012, 'Generación Z', 'a la Generación Z'], [2013, 2024, 'Generación Alfa', 'a la Generación Alfa']];
  const genOf = (y) => GEN.find(([a, b]) => y >= a && y <= b);
  const ageFrom = level('edad') >= 2 ? 1920 : 1940;
  const agePath = (y) => `/si-naci-en-${y}-cuantos-anos-tengo/`;
  for (let y = ageFrom; y <= BY; y++) {
    const p = agePath(y);
    emit(p, (ctx) => {
      const a = BY - y;
      const g = genOf(y);
      const milestones = [18, 30, 40, 50, 60, 65, 70, 80, 90, 100].map((n) => [n, y + n]);
      const f = U.faq([
        [`Si nací en ${y}, ¿cuántos años tengo?`, a === 0 ? `Si naciste en ${y}, todavía no cumples tu primer año.` : `En ${BY} cumples ${a} años. Si tu cumpleaños ya pasó este año, tienes ${a}; si todavía no llega, tienes ${a - 1}.`],
        [`¿Cuántos años cumplo en ${BY + 1} si nací en ${y}?`, `En ${BY + 1} cumples ${a + 1} años.`],
        ...(g ? [[`¿A qué generación pertenezco si nací en ${y}?`, `${D.cap(g[3])} (nacidos entre ${g[0]} y ${g[1]}), según la clasificación del Pew Research Center${g[0] === 2013 ? ' y McCrindle' : ''}.`]] : []),
        [`¿${y} fue un año bisiesto?`, leap(y) ? `Sí, ${y} fue bisiesto: tuvo 366 días y un 29 de febrero.` : `No, ${y} no fue bisiesto: tuvo 365 días.`],
      ]);
      return {
        title: `Si nací en ${y}, ¿cuántos años tengo en ${BY}?`,
        description: `Si naciste en ${y} cumples ${a} años en ${BY} (${a - 1} si aún no es tu cumpleaños). Calcula tu edad exacta, en qué año cumples 18, 50 o 65 y a qué generación perteneces.`,
        og: `edad-${y}`, ogSpec: { title: `Si nací en ${y}, ¿cuántos años tengo?`, sub: `${a} años en ${BY}`, date: TODAY },
        crumbs: [['Inicio', '/'], ['¿Cuántos años tengo?', '/cuantos-anos-tengo/'], [`Nací en ${y}`, p]], jsonld: [f.ld],
        data: { kind: 'age', y },
        body: `<section class="hero"><div class="wrap"><p class="eyebrow">Calculadora de edad</p><h1>Si nací en ${y}, ¿cuántos años tengo?</h1>
<p class="lead big-answer">En <span data-this-year>${BY}</span> cumples <b data-age-y="${y}">${a}</b> años.</p>
<p class="lead">Si tu cumpleaños ya pasó este año tienes <b data-age-y="${y}">${a}</b>; si todavía no, tienes <b data-age-y="${y}" data-age-minus="1">${a - 1}</b>.</p>
<form class="form" id="age" novalidate><p class="small mute">¿Quieres tu edad exacta? Pon tu día y mes de nacimiento:</p><div class="row"><label>Día<select id="ag-d">${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></label><label>Mes<select id="ag-m">${D.MONTHS.map((mm, i) => `<option value="${i + 1}">${mm}</option>`).join('')}</select></label></div><button class="btn main" type="submit">Calcular mi edad exacta</button></form>
<div id="ag-out" class="box" hidden></div>
</div></section>
<div class="wrap">
<section class="sec"><h2>Tu edad, año por año</h2><div class="scroll"><table><thead><tr><th>Año</th><th>Edad que cumples</th></tr></thead><tbody>${Array.from({ length: 8 }, (_, k) => BY - 1 + k).filter((x) => x >= y).map((x) => `<tr${x === BY ? ' class="now"' : ''}><td>${x}</td><td>${x - y} años</td></tr>`).join('')}</tbody></table></div></section>
${U.ad('top')}
<section class="sec"><h2>¿En qué año cumples…?</h2><div class="facts">${milestones.map(([n, yy]) => `<div><b>${yy}</b><span>${n} años${yy < BY ? ' (ya pasó)' : yy === BY ? ' (este año)' : ''}</span></div>`).join('')}</div></section>
<section class="sec prose"><h2>Datos de ${y}</h2><ul>
<li>${y} ${leap(y) ? 'fue bisiesto (366 días).' : 'no fue bisiesto (365 días).'}</li>
<li>El 1 de enero de ${y} fue ${wd(`${y}-01-01`)} y el 31 de diciembre, ${wd(`${y}-12-31`)}.</li>
${g ? `<li>Quienes nacieron en ${y} pertenecen <b>${esc(g[3])}</b> (${g[0]}–${g[1]}).</li>` : ''}
<li>Desde el 1 de enero de ${y} hasta hoy han pasado ${D.diffDays(`${y}-01-01`, TODAY).toLocaleString('es')} días.</li>
</ul></section>
<section class="sec"><h2>Otros años</h2><div class="tiles">${[y - 1, y + 1].filter((x) => x >= ageFrom && x <= BY).map((x) => `<a href="${ctx.L(agePath(x))}"><span>Nací en ${x}<small>${BY - x} años en ${BY}</small></span><em>→</em></a>`).join('')}<a href="${ctx.L('/cuantos-anos-tengo/')}"><span>Todos los años<small>Desde ${ageFrom}</small></span><em>→</em></a><a href="${ctx.L('/cuanto-falta-para-mi-cumpleanos/')}"><span>¿Cuánto falta para mi cumpleaños?<small>Cuenta regresiva</small></span><em>🎂</em></a></div></section>
${U.ad('middle')}
${f.html}
${U.sources([['Pew Research Center: dónde terminan los millennials y empieza la Generación Z', 'https://www.pewresearch.org/short-reads/2019/01/17/where-millennials-end-and-generation-z-begins/']])}
</div>`,
      };
    }, { pri: 0.5 });
  }
  emit('/cuantos-anos-tengo/', (ctx) => {
    const ys = []; for (let y = BY; y >= ageFrom; y--) if (ctx.live(agePath(y))) ys.push(y);
    return {
      title: '¿Cuántos años tengo? Calcula tu edad por año de nacimiento',
      description: `Elige tu año de nacimiento y mira cuántos años tienes en ${BY}, cuántos cumples, tu generación y en qué año cumples 18, 50 o 65.`,
      og: 'edad', ogSpec: { title: '¿Cuántos años tengo?', sub: 'Por año de nacimiento', date: TODAY },
      crumbs: [['Inicio', '/'], ['¿Cuántos años tengo?', '/cuantos-anos-tengo/']],
      body: `<section class="hero"><div class="wrap"><p class="eyebrow">Calculadora de edad</p><h1>¿Cuántos años tengo?</h1><p class="lead">Elige el año en que naciste.</p></div></section>
<div class="wrap"><section class="sec"><div class="days wide">${ys.map((y) => `<a href="${ctx.L(agePath(y))}">${y}<small>${BY - y} años</small></a>`).join('')}</div></section></div>`,
    };
  }, { pri: 0.6 });

  // ═══════════════ Número de semana ═══════════════
  const weekPath = (y, w) => `/semana-${w}-de-${y}/`;
  for (const y of [BY, BY + 1]) {
    const n = weeksIn(y);
    for (let w = 1; w <= n; w++) {
      const p = weekPath(y, w);
      const a = weekStart(y, w), b = D.addDays(a, 6);
      emit(p, (ctx) => {
        const days = Array.from({ length: 7 }, (_, k) => D.addDays(a, k));
        const hol = days.map((d) => [d, LIVE_CCS.flatMap((cc) => H.getHolidays(cc, D.year(d)).filter((h) => h.date === d && H.OFF_TYPES.has(h.type)).map((h) => `${h.short || h.name} (${C[cc].name})`))]);
        const range = `del ${wd(a)} ${sd(a)}${D.year(a) !== D.year(b) ? ` de ${D.year(a)}` : ''} al ${wd(b)} ${sd(b)} de ${D.year(b)}`;
        const f = U.faq([[`¿Qué días son la semana ${w} de ${y}?`, `La semana ${w} de ${y} va ${range}, según la norma ISO 8601 (semanas de lunes a domingo).`], ['¿Cómo se numeran las semanas?', 'Con la norma ISO 8601: la semana 1 es la que contiene el primer jueves del año, y cada semana empieza en lunes. Así lo usan Europa y la mayoría de agendas y sistemas de nómina en Latinoamérica.']]);
        return {
          title: [`Semana ${w} de ${y}: ${range.replace(/^del /, '')}`, `Semana ${w} de ${y}: del ${D.day(a)}${D.month(a) === D.month(b) ? '' : ` de ${D.MONTHS[D.month(a) - 1]}`} al ${sd(b)}`, `Semana ${w} de ${y}`],
          description: `La semana ${w} de ${y} va ${range}. Días, feriados de esa semana por país y cuántas semanas tiene ${y}.`,
          og: `semana-${y}-${w}`, ogSpec: { title: `Semana ${w} de ${y}`, sub: D.cap(range), date: a },
          crumbs: [['Inicio', '/'], [`Semanas de ${y}`, `/numero-de-semana-${y}/`], [`Semana ${w}`, p]], jsonld: [f.ld],
          body: `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Número de semana ISO</p><h1>Semana ${w} de ${y}</h1><p class="when">${esc(D.cap(range))}</p>
<p class="lead" data-week-status data-from="${a}" data-to="${b}"></p></div>${U.leaf(a, `Semana ${w}`)}</div></section>
<div class="wrap"><section class="sec"><h2>Los 7 días de la semana ${w}</h2><div class="scroll"><table><thead><tr><th>Día</th><th>Fecha</th><th>Feriados</th></tr></thead><tbody>${hol.map(([d, hs]) => `<tr data-date="${d}"><td>${esc(D.cap(wd(d)))}</td><td>${esc(sd(d))}</td><td>${hs.length ? esc(hs.join(' · ')) : '<span class="mute">—</span>'}</td></tr>`).join('')}</tbody></table></div></section>
${U.ad('top')}
<section class="sec"><div class="tiles">${[[w - 1, '← Semana anterior'], [w + 1, 'Semana siguiente →']].filter(([x]) => x >= 1 && x <= n).map(([x, lab]) => `<a href="${ctx.L(weekPath(y, x))}"><span>Semana ${x}<small>${esc(lab)}</small></span><em>→</em></a>`).join('')}<a href="${ctx.L(`/numero-de-semana-${y}/`)}"><span>Las ${n} semanas de ${y}<small>Tabla completa</small></span><em>→</em></a><a href="${ctx.L('/que-dia-es-hoy/')}"><span>¿En qué semana estamos?<small>Hoy</small></span><em>→</em></a></div></section>
${f.html}</div>`,
        };
      }, { pri: 0.4, date: a });
    }
    emit(`/numero-de-semana-${y}/`, (ctx) => ({
      title: [`Números de semana ${y}: calendario con las ${n} semanas del año`, `Números de semana ${y}: las ${n} semanas con sus fechas`],
      description: `Las ${n} semanas de ${y} con sus fechas de lunes a domingo (norma ISO 8601). Mira en qué semana estamos hoy.`,
      og: `semanas-${y}`, ogSpec: { title: `Semanas de ${y}`, sub: `Las ${n} semanas con sus fechas`, date: `${y}-01-01` },
      crumbs: [['Inicio', '/'], [`Semanas de ${y}`, `/numero-de-semana-${y}/`]],
      body: `<section class="hero"><div class="wrap"><p class="eyebrow">Calendario ISO 8601</p><h1>Números de semana ${y}</h1><p class="lead">${y} tiene ${n} semanas. La semana 1 empieza el ${esc(ld(weekStart(y, 1)))}.</p></div></section>
<div class="wrap"><section class="sec"><div class="scroll"><table><thead><tr><th>Semana</th><th>Desde (lunes)</th><th>Hasta (domingo)</th></tr></thead><tbody>${Array.from({ length: n }, (_, k) => { const w = k + 1; const a = weekStart(y, w); const lnk = ctx.live(weekPath(y, w)); return `<tr data-from="${a}" data-to="${D.addDays(a, 6)}"><td>${lnk ? `<a href="${ctx.L(weekPath(y, w))}">Semana ${w}</a>` : `Semana ${w}`}</td><td>${esc(sd(a))}${D.year(a) !== y ? ` de ${D.year(a)}` : ''}</td><td>${esc(sd(D.addDays(a, 6)))}${D.year(D.addDays(a, 6)) !== y ? ` de ${D.year(D.addDays(a, 6))}` : ''}</td></tr>`; }).join('')}</tbody></table></div></section></div>`,
    }), { pri: 0.6 });
  }
};
