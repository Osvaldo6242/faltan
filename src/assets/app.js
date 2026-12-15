/* Faltan — cuentas regresivas en vivo, país del visitante, compartir y herramientas.
   Sin dependencias. Todo se calcula con la hora local del dispositivo. */
(() => {
  'use strict';
  const F = window.FALTAN || {};
  const P = F.page || {};
  const S = F.slugs || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const LI = /index\.html$/.test(F.base || '');
  const B = (F.base || '/').replace(/index\.html$/, '');
  const url = (p) => B + String(p).replace(/^\//, '') + (LI && String(p).endsWith('/') ? 'index.html' : '');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('faltan.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('faltan.' + k, JSON.stringify(v)); } catch (e) { /* modo privado */ } },
  };

  // ── Fechas locales ──
  // Sección en inglés (/en/): mismos cálculos, textos en inglés.
  const EN = F.lang === 'en';
  const LOC = EN ? 'en-US' : 'es';
  const MONTHS = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DAYS = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const T = EN ? { copied: 'Copied. Paste it anywhere', copyFail: 'Could not copy', linkCopied: 'Link copied', tomorrow: 'Tomorrow' } : { copied: 'Copiado. Pégalo donde quieras', copyFail: 'No se pudo copiar', linkCopied: 'Enlace copiado', tomorrow: 'Mañana' };
  const daysW = (n) => (EN ? (n === 1 ? 'day' : 'days') : n === 1 ? 'día' : 'días');
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const pad = (n) => String(n).padStart(2, '0');
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => isoOf(new Date());
  const fromIso = (s) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const toMs = (x) => {
    if (typeof x === 'number') return x;
    const [d, t] = String(x).split('T');
    const [y, m, dd] = d.split('-').map(Number);
    const [hh, mm] = (t || '0:0').split(':').map(Number);
    return new Date(y, m - 1, dd, hh || 0, mm || 0).getTime();
  };
  // Fin de la "ventana" en que se muestra "¡Es hoy!".
  const endMs = (x) => {
    if (typeof x === 'number') return x + 864e5;
    if (String(x).includes('T')) return toMs(x) + 2 * 36e5;
    const d = fromIso(x); d.setDate(d.getDate() + 1); return d.getTime();
  };
  const daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);
  const longDate = (x) => { const d = typeof x === 'number' ? new Date(x) : fromIso(x); return EN ? `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : `${DAYS[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`; };
  const hhmm = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtWhen = (x) => typeof x === 'number' ? `${cap(longDate(x))}, ${hhmm(x)}${EN ? ' (your time)' : ' h (tu hora)'}` : String(x).includes('T') ? `${cap(longDate(x))}, ${String(x).slice(11, 16)}${EN ? '' : ' h'}` : cap(longDate(x));
  const localDay = (x) => isoOf(new Date(toMs(x)));
  const rel = (s) => {
    const n = daysBetween(today(), s);
    if (EN) return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 0 ? `In ${n.toLocaleString(LOC)} days` : `${(-n).toLocaleString(LOC)} days ago`;
    if (n === 0) return 'Hoy';
    if (n === 1) return 'Mañana';
    if (n === -1) return 'Ayer';
    return n > 0 ? `En ${n.toLocaleString('es')} días` : `Hace ${(-n).toLocaleString('es')} días`;
  };
  const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

  // ── País del visitante ──
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  const tzCc = (F.tz || {})[tz] || null;
  const detect = () => { const s = store.get('cc'); return s && S[s] ? s : tzCc; };
  const hemisphere = () => {
    const cc = detect();
    if (cc && S[cc]) return S[cc].h === 'S' ? 'S' : 'N';
    return /^(America\/(Argentina|Santiago|Lima|Montevideo|Asuncion|La_Paz|Sao_Paulo|Punta_Arenas)|Australia|Pacific\/Auckland|Africa\/Johannesburg)/.test(tz) ? 'S' : 'N';
  };

  // ── Toast y portapapeles ──
  let toastT;
  const toast = (msg) => {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400);
  };
  const copy = async (s) => {
    try { await navigator.clipboard.writeText(s); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { /* nada */ }
      ta.remove(); return ok;
    }
  };

  // ── Hoja del calendario ──
  const setLeaf = (x, note) => {
    const el = $('[data-leaf]'); if (!el) return;
    const d = typeof x === 'number' ? new Date(x) : fromIso(String(x));
    const put = (sel, v) => { const n = $(sel, el); if (n) n.textContent = v; };
    put('.leaf-m', MONTHS[d.getMonth()]); put('.leaf-d', d.getDate()); put('.leaf-w', `${DAYS[d.getDay()]} ${d.getFullYear()}`);
    if (note != null) put('.leaf-n', note);
  };

  // ── Cuentas regresivas ──
  const CDS = [];
  const mkCd = (el) => {
    let occ = []; try { occ = JSON.parse(el.dataset.occ || '[]'); } catch (e) { /* vacío */ }
    const u = {}; for (const k of ['d', 'h', 'm', 's']) u[k] = $(`[data-u="${k}"]`, el);
    const c = { el, occ, u, idx: -1, last: {}, onChange: null, label: $('.big span', el) };
    CDS.push(c); return c;
  };
  const pick = (occ, now) => { for (let i = 0; i < occ.length; i++) if (now < endMs(occ[i])) return i; return -1; };
  const tickCd = (c, now) => {
    const i = pick(c.occ, now);
    if (i < 0) { c.idx = -1; return; }
    if (i !== c.idx) { const prev = c.idx; c.idx = i; if (c.onChange) c.onChange(i, c.occ[i], prev); }
    const diff = toMs(c.occ[i]) - now;
    const live = diff <= 0;
    c.el.classList.toggle('is-today', live);
    if (live) return;
    const v = { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 };
    for (const k in v) {
      if (c.last[k] === v[k] || !c.u[k]) continue;
      c.last[k] = v[k];
      c.u[k].textContent = k === 'd' ? v[k].toLocaleString(LOC) : pad(v[k]);
    }
    if (c.label && /^(d[ií]as?|days?)$/.test(c.label.textContent)) c.label.textContent = daysW(v.d);
  };
  const setOcc = (c, occ) => { c.occ = occ; c.idx = -1; c.last = {}; tickCd(c, Date.now()); };
  // Días de calendario que faltan para la cuenta principal (para el texto de compartir).
  const mainDays = () => {
    const c = CDS.find((x) => x.el.offsetParent !== null) || CDS[0];
    if (!c || c.idx < 0) return null;
    if (c.el.classList.contains('is-today')) return 0;
    return Math.max(0, daysBetween(today(), localDay(c.occ[c.idx])));
  };

  // ── Lo que cambia cuando cambia el día ──
  let lastDay = '';
  const refreshDay = () => {
    const t = today(); lastDay = t;
    for (const el of $$('[data-rel]')) el.textContent = rel(el.dataset.rel);
    for (const ul of $$('.hl')) {
      let marked = false;
      for (const li of $$('li[data-d]', ul)) {
        const past = li.dataset.d < t;
        li.classList.toggle('past', past);
        const nx = !past && !marked; li.classList.toggle('next', nx); if (nx) marked = true;
      }
    }
    for (const el of $$('.card[data-end]')) el.classList.toggle('past', el.dataset.end < t);
    for (const el of $$('.mg span[data-date]')) el.classList.toggle('is-today', el.dataset.date === t);
    // Familias masivas: textos que dependen de la fecha de hoy.
    for (const el of $$('[data-days-to]')) el.textContent = Math.max(0, daysBetween(t, el.dataset.daysTo)).toLocaleString(LOC);
    for (const el of $$('[data-weeks-to]')) { const n = Math.max(0, daysBetween(t, el.dataset.weeksTo)); const w = Math.floor(n / 7), d = n % 7; el.textContent = EN ? (w ? `${w} ${w === 1 ? 'week' : 'weeks'}${d ? ` and ${d} ${daysW(d)}` : ''}` : `${d} ${daysW(d)}`) : w ? `${w} ${w === 1 ? 'semana' : 'semanas'}${d ? ` y ${d} ${d === 1 ? 'día' : 'días'}` : ''}` : `${d} ${d === 1 ? 'día' : 'días'}`; }
    const ty = fromIso(t).getFullYear();
    for (const el of $$('[data-this-year]')) el.textContent = ty;
    for (const el of $$('[data-age-y]')) el.textContent = ty - +el.dataset.ageY - (+el.dataset.ageMinus || 0);
    for (const el of $$('[data-week-status]')) { const a = el.dataset.from, b = el.dataset.to; el.textContent = t < a ? `Empieza en ${daysBetween(t, a)} ${daysBetween(t, a) === 1 ? 'día' : 'días'}.` : t > b ? `Terminó hace ${daysBetween(b, t)} ${daysBetween(b, t) === 1 ? 'día' : 'días'}.` : '¡Es la semana actual!'; }
    for (const tr of $$('tr[data-from][data-to]')) tr.classList.toggle('now', t >= tr.dataset.from && t <= tr.dataset.to);
    for (const tr of $$('tr[data-date]')) tr.classList.toggle('now', tr.dataset.date === t);
    for (const el of $$('[data-local-ms]')) el.textContent = fmtWhen(+el.dataset.localMs);
  };

  // ── Relojes (familia "hora") ──
  const clkFmt = {};
  const clockParts = (tz, now) => {
    const k = tz || '_';
    const f = clkFmt[k] || (clkFmt[k] = new Intl.DateTimeFormat('es', { timeZone: tz || undefined, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'long', day: 'numeric', month: 'long' }));
    return Object.fromEntries(f.formatToParts(now).map((p) => [p.type, p.value]));
  };
  const offOf = (tz, now) => { try { const v = new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(now).find((p) => p.type === 'timeZoneName').value; const m = v.match(/GMT([+-])(\d\d):?(\d\d)?/); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0)) : 0; } catch (e) { return 0; } };
  const myOff = () => -new Date().getTimezoneOffset();
  const hrsTxt = (min) => { const h = Math.abs(min) / 60; return `${Number.isInteger(h) ? h : h.toFixed(1).replace('.', ',')} ${h === 1 ? 'hora' : 'horas'}`; };
  const tickClocks = () => {
    const now = new Date();
    for (const el of $$('[data-clock]')) {
      const b = $('b', el); if (!b) continue;
      try {
        const o = clockParts(el.dataset.clock, now);
        b.textContent = `${o.hour}:${o.minute}${el.classList.contains('inline') ? '' : ':' + o.second}`;
        const sp = $('span', el); if (sp) sp.textContent = `${cap(o.weekday)} ${o.day} de ${o.month}`;
      } catch (e) { /* zona desconocida */ }
    }
  };
  function pageClock() {
    for (const el of $$('[data-clock-diff]')) {
      const d = offOf(el.dataset.clockDiff, new Date()) - myOff();
      el.textContent = d === 0 ? 'Es la misma hora que en tu dispositivo.' : `Va ${hrsTxt(d)} ${d > 0 ? 'por delante' : 'por detrás'} de tu hora.`;
    }
    // Conversor: recalcula con la diferencia vigente hoy (por si cambió el horario de verano).
    for (const tb of $$('table[data-conv]')) {
      const [a, b] = tb.dataset.conv.split('|');
      const now = new Date();
      const df = offOf(b, now) - offOf(a, now);
      $$('tbody tr', tb).forEach((tr, h) => { const m = h * 60 + df; const mm = ((m % 1440) + 1440) % 1440; tr.children[1].textContent = `${pad(Math.floor(mm / 60))}:${pad(mm % 60)}${m >= 1440 ? ' (día siguiente)' : m < 0 ? ' (día anterior)' : ''}`; });
    }
  }

  // ── Edad exacta (familia "edad") ──
  function pageAge() {
    const form = $('#age'); if (!form) return;
    const yb = P.y;
    const run = () => {
      const d = +$('#ag-d').value, m = +$('#ag-m').value;
      const maxD = m === 2 ? (leap(yb) ? 29 : 28) : new Date(2001, m, 0).getDate();
      if (d > maxD) { toast('Esa fecha no existe'); return; }
      const t = fromIso(today());
      const born = new Date(yb, m - 1, d);
      if (born > t) { toast('Esa fecha todavía no llega'); return; }
      let years = t.getFullYear() - yb; let months = t.getMonth() - (m - 1); let days = t.getDate() - d;
      if (days < 0) { months--; days += new Date(t.getFullYear(), t.getMonth(), 0).getDate(); }
      if (months < 0) { years--; months += 12; }
      const lived = Math.round((t - born) / 864e5);
      let nb = new Date(t.getFullYear(), m - 1, d); if (nb < t) nb = new Date(t.getFullYear() + 1, m - 1, d);
      const left = Math.round((nb - t) / 864e5);
      const out = $('#ag-out'); out.hidden = false;
      out.innerHTML = '';
      const p1 = document.createElement('p'); p1.className = 'big-answer'; p1.textContent = `Tienes ${years} años, ${months} ${months === 1 ? 'mes' : 'meses'} y ${days} ${days === 1 ? 'día' : 'días'}.`;
      const p2 = document.createElement('p'); p2.textContent = `Has vivido ${lived.toLocaleString('es')} días. Naciste un ${DAYS[born.getDay()]}. ${left === 0 ? '¡Hoy es tu cumpleaños! 🎂' : `Faltan ${left} días para tu cumpleaños número ${years + 1}.`}`;
      out.append(p1, p2);
      store.set('bday', { d, m, a: yb });
    };
    form.addEventListener('submit', (ev) => { ev.preventDefault(); run(); });
    const s = store.get('bday'); if (s && +s.a === yb) { $('#ag-d').value = s.d; $('#ag-m').value = s.m; run(); }
  }

  let HAS_CLOCK = false;
  const loop = () => {
    const now = Date.now();
    for (const c of CDS) tickCd(c, now);
    if (HAS_CLOCK) tickClocks();
    if (today() !== lastDay) refreshDay();
    setTimeout(loop, 1000 - (now % 1000) + 8);
  };

  // ── Compartir ──
  let customName = '';
  const fillText = (t) => {
    const n = mainDays();
    if (EN) { if (n === 1) t = t.replace(/\{d\} days/, '1 day'); if (n === 0) t = t.replace(/\{d\} days until/, 'Today is'); }
    if (n === 1) t = t.replace(/Faltan \{d\} días/, 'Falta 1 día');
    if (n === 0) t = t.replace(/Faltan \{d\} días para/, 'Hoy es').replace(/¡Faltan \{d\} días para/, '¡Hoy es');
    t = t.replace(/\{d\}/g, n == null ? '' : n.toLocaleString(LOC));
    return t.replace(/\{e\}/g, customName);
  };
  const shareUrl = (el, attr) => el.getAttribute(attr) || location.href;

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-share],[data-copy],[data-print],[data-ics],[data-cc-link],[data-idea],#geo-x');
    if (!el) {
      for (const d of $$('details.pick[open]')) if (!d.contains(ev.target)) d.removeAttribute('open');
      return;
    }
    if (el.matches('[data-share="wa"]')) {
      el.href = 'https://wa.me/?text=' + encodeURIComponent(fillText(el.dataset.text || document.title) + ' ' + shareUrl(el, 'data-url'));
      return; // sigue el enlace
    }
    if (el.matches('[data-share="native"]')) {
      const text = fillText(el.dataset.text || document.title); const u = shareUrl(el, 'data-url');
      if (navigator.share) navigator.share({ title: document.title, text, url: u }).catch(() => {});
      else copy(text + ' ' + u).then((ok) => toast(ok ? T.copied : T.copyFail));
      return;
    }
    if (el.matches('[data-copy]')) { copy(shareUrl(el, 'data-copy')).then((ok) => toast(ok ? T.linkCopied : T.copyFail)); return; }
    if (el.matches('[data-print]')) { window.print(); return; }
    if (el.matches('[data-ics]')) { calMenu(el); return; }
    if (el.matches('[data-cc-link]')) { store.set('cc', el.dataset.ccLink); return; }
    if (el.matches('[data-idea]')) {
      ev.preventDefault();
      const e = $('#cr-e'), f = $('#cr-f');
      if (e) { e.value = el.dataset.idea; }
      if (f) { f.focus(); try { f.showPicker && f.showPicker(); } catch (e2) { /* no soportado */ } }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (el.id === 'geo-x') { $('#geo').classList.remove('on'); store.set('geo-x', (F.cc || '') + (detect() || '')); store.set('en-x', 1); }
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') for (const d of $$('details.pick[open]')) d.removeAttribute('open'); });

  // ── Añadir al calendario (Google o .ics) ──
  const ymd = (s) => s.replace(/-/g, '');
  const nextDay = (s) => { const d = fromIso(s); d.setDate(d.getDate() + 1); return isoOf(d); };
  function calMenu(btn) {
    const box = btn.parentElement;
    if ($('.cal-menu', box)) { $('.cal-menu', box).remove(); return; }
    const title = btn.dataset.title || document.title; const date = btn.dataset.date;
    const wrap = document.createElement('span'); wrap.className = 'cal-menu';
    const g = document.createElement('a');
    g.className = 'btn sm'; g.target = '_blank'; g.rel = 'noopener'; g.textContent = 'Google Calendar';
    g.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${ymd(date)}/${ymd(nextDay(date))}&details=${encodeURIComponent(location.href.split('?')[0])}`;
    const i = document.createElement('a');
    i.className = 'btn sm'; i.textContent = 'iPhone / Outlook (.ics)';
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Faltan//ES', 'BEGIN:VEVENT', `UID:${ymd(date)}-${Math.random().toString(36).slice(2)}@faltan`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`, `DTSTART;VALUE=DATE:${ymd(date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(date))}`, `SUMMARY:${title.replace(/[,;\\]/g, (m) => '\\' + m)}`, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${T.tomorrow}: ${title}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    i.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    i.download = title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.ics';
    wrap.append(g, i); box.appendChild(wrap);
  }

  // ── Aviso "Read this page in English" ──
  // En una página en español con versión en inglés publicada, a quien tiene el navegador en inglés.
  function enBanner() {
    if (EN || store.get('en-x')) return false;
    const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map((x) => String(x).toLowerCase());
    if (!langs[0] || !langs[0].startsWith('en') || langs.some((x) => x.startsWith('es'))) return false;
    const alt = $('link[rel="alternate"][hreflang="en-US"]'); const box = $('#geo-t');
    if (!alt || !box) return false;
    let href; try { href = url(new URL(alt.href).pathname); } catch (e) { return false; }
    box.textContent = 'Prefer English? ';
    const a = document.createElement('a'); a.href = href; a.lang = 'en'; a.textContent = 'Read this page in English →';
    box.appendChild(a); box.lang = 'en';
    $('#geo').classList.add('on');
    return true;
  }

  // ── Aviso "¿Estás en otro país?" ──
  function geoBanner() {
    if (enBanner()) return;
    const d = detect();
    if (!F.cc || !d || d === F.cc || !S[d]) return;
    if (store.get('geo-x') === F.cc + d) return;
    const alt = $(`link[rel="alternate"][hreflang="${S[d].loc}"]`);
    let href = url(`/${d}/`);
    if (alt) { try { href = url(new URL(alt.href).pathname); } catch (e) { /* usa el hub */ } }
    const box = $('#geo-t'); if (!box) return;
    box.textContent = `¿Estás en ${F.names[d]}? `;
    const a = document.createElement('a'); a.href = href; a.dataset.ccLink = d; a.textContent = `Ver ${S[d].w.toLowerCase()} ${S[d].en} →`;
    box.appendChild(a);
    $('#geo').classList.add('on');
  }

  // ── Comportamiento por tipo de página ──
  const first = () => CDS[0];
  const setText = (sel, v) => { const n = $(sel); if (n) n.textContent = v; };

  function pageNext() {
    const c = first(); if (!c || !P.list || !P.list.length) return;
    c.onChange = (i) => {
      if (i === 0) return;
      const h = P.list[i];
      setText('#n-title', h.n); setText('#n-when', cap(longDate(h.d))); setLeaf(h.d, h.n);
    };
    setOcc(c, P.list.map((h) => h.d));
  }

  function pageHome() {
    const c = first(); if (!c || !P.next) return;
    const cc = detect();
    const k = cc && P.next[cc] ? cc : P.def;
    const list = P.next[k]; if (!list || !list.length) return;
    const show = (h) => {
      setText('#h-eyebrow', `Próximo ${S[k].one} ${S[k].en}`);
      setText('#h-title', h.n); setText('#h-when', cap(longDate(h.d))); setLeaf(h.d, h.n);
    };
    c.onChange = (i) => { if (i > 0 || k !== P.def) show(list[i]); };
    if (k !== P.def) {
      const year = (($('#h-link') || {}).getAttribute && ($('#h-link').getAttribute('href').match(/-(\d{4})\/(index\.html)?$/) || [])[1]) || new Date().getFullYear();
      const a = $('#h-link'); if (a) { a.href = url(`/${k}/${S[k].s}-${year}/`); a.textContent = `Ver todos los ${S[k].w.toLowerCase()} ${year}`; }
      const b = $('#h-bridge'); if (b) { b.href = url(`/${k}/${S[k].b}-${year}/`); b.textContent = `${S[k].B} ${year}`; }
    }
    setOcc(c, list.map((h) => h.d));
  }

  function pageSeason() {
    const c = first(); if (!c) return;
    const h = hemisphere();
    setText('#hemi', h === 'S' ? 'hemisferio sur' : 'hemisferio norte');
    c.onChange = (i, x) => { setText('[data-when]', fmtWhen(x)); setLeaf(x); };
    setOcc(c, h === 'S' ? P.S : P.N);
  }

  function pageByCc() {
    const c = first(); if (!c || !P.occBy) return;
    const cc = detect();
    const k = cc && P.occBy[cc] ? cc : P.def;
    setText('[data-cc-name]', F.names[k] || '');
    for (const tr of $$('tr[data-cc-row]')) tr.classList.toggle('now', tr.dataset.ccRow === k);
    c.onChange = (i, x) => { setText('[data-when]', fmtWhen(x)); setLeaf(localDay(x)); };
    setOcc(c, P.occBy[k]);
  }

  function pageEvent() {
    // Páginas con una sola cuenta regresiva: si el evento ya pasó desde el último build, actualiza los textos.
    const c = first(); if (!c || c.onChange) return;
    c.onChange = (i, x, prev) => { if (i === 0 && prev === -1) return; setText('[data-when]', fmtWhen(x)); setLeaf(localDay(x)); };
  }

  function pageBirthday() {
    const form = $('#bday'); if (!form) return;
    const c = first();
    const dSel = $('#bd-d'), mSel = $('#bd-m'), aIn = $('#bd-a');
    const run = (d, m, a, save) => {
      const t = today(); const ty = fromIso(t).getFullYear();
      const maxD = m === 2 ? 29 : new Date(2001, m, 0).getDate();
      if (!d || !m || d > maxD) { toast('Esa fecha no existe'); return; }
      const at = (y) => (m === 2 && d === 29 && !leap(y) ? `${y}-03-01` : `${y}-${pad(m)}-${pad(d)}`);
      let y = ty; if (at(y) < t) y++;
      const date = at(y);
      $('#bd-out').hidden = false;
      setText('#bd-when', date === t ? '¡Hoy es tu cumpleaños!' : `Tu próximo cumpleaños es el ${longDate(date)}`);
      const extra = [];
      const yb = parseInt(a, 10);
      if (yb >= 1900 && yb <= ty) {
        extra.push(`Cumplirás ${y - yb} años.`);
        const born = `${yb}-${pad(m)}-${pad(d)}`;
        if (!(m === 2 && d === 29 && !leap(yb))) {
          extra.push(`Has vivido ${daysBetween(born, t).toLocaleString('es')} días.`);
          extra.push(`Naciste un ${DAYS[fromIso(born).getDay()]}.`);
        }
      }
      if (date !== t) extra.push(`${cap(DAYS[fromIso(date).getDay()])}: ${daysBetween(t, date) <= 7 ? '¡ya casi!' : 've planeando la fiesta.'}`);
      setText('#bd-extra', extra.join(' '));
      setLeaf(date, 'Mi cumpleaños 🎂');
      setOcc(c, [date]);
      if (save) store.set('bday', { d, m, a: yb >= 1900 ? yb : '' });
    };
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      run(+dSel.value, +mSel.value, aIn.value.trim(), true);
      $('#bd-out').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const s = store.get('bday');
    if (s && s.d && s.m) { dSel.value = s.d; mSel.value = s.m; aIn.value = s.a || ''; run(+s.d, +s.m, s.a, false); }
  }

  function pageCustom() {
    const c = first();
    const fIn = $('#cr-f'); if (fIn) fIn.min = today();
    const read = () => {
      const q = new URLSearchParams(location.search || location.hash.slice(1));
      const e = (q.get('e') || '').trim().slice(0, 60);
      const f = q.get('f') || '';
      const h = q.get('h') || '';
      if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(f) || isNaN(fromIso(f))) return null;
      return { e, f, h: /^\d{2}:\d{2}$/.test(h) ? h : '' };
    };
    const link = (x) => '?' + new URLSearchParams(Object.entries(x).filter(([, v]) => v)).toString();
    const list = () => store.get('mine', []);
    const renderList = () => {
      const box = $('#cr-list'), sec = $('#cr-mine'); if (!box) return;
      const l = list(); sec.hidden = !l.length; box.textContent = '';
      for (const x of l) {
        const a = document.createElement('a'); a.href = link(x);
        const sp = document.createElement('span'); sp.textContent = x.e;
        const sm = document.createElement('small'); sm.textContent = cap(longDate(x.f)); sp.appendChild(sm);
        const em = document.createElement('em'); em.textContent = rel(x.f);
        a.append(sp, em); box.appendChild(a);
      }
      if (l.length && !$('#cr-clear')) {
        const b = document.createElement('button'); b.type = 'button'; b.id = 'cr-clear'; b.className = 'btn sm'; b.textContent = 'Borrar mi lista';
        b.addEventListener('click', () => { store.set('mine', []); renderList(); b.remove(); });
        sec.appendChild(b);
      }
    };
    const render = () => {
      const x = read();
      $('#cr-view').hidden = !x; $('#cr-make').hidden = !!x;
      if (!x) { renderList(); return; }
      customName = x.e;
      setText('#cr-title', `¿Cuánto falta para ${x.e}?`);
      setText('#cr-when', x.h ? `${cap(longDate(x.f))}, ${x.h} h` : cap(longDate(x.f)));
      document.title = `${x.e}: cuenta regresiva`;
      const occ = x.h ? `${x.f}T${x.h}` : x.f;
      setLeaf(x.f, x.e);
      setOcc(c, [occ]);
      const l = list().filter((y) => !(y.e === x.e && y.f === x.f && y.h === x.h));
      l.unshift(x); store.set('mine', l.slice(0, 12));
      renderList();
    };
    const form = $('#cr-form');
    if (form) form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const e = $('#cr-e').value.trim(), f = $('#cr-f').value, h = $('#cr-h').value;
      if (!e) { toast('Escribe qué estás esperando'); $('#cr-e').focus(); return; }
      if (!f) { toast('Elige la fecha'); $('#cr-f').focus(); return; }
      if (endMs(h ? `${f}T${h}` : f) < Date.now()) { toast('Esa fecha ya pasó: elige una futura'); return; }
      history.pushState(null, '', link({ e, f, h }));
      render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.addEventListener('popstate', render);
    render();
  }

  function pageToday() {
    const now = new Date(); const t = today(); const y = now.getFullYear();
    const start = new Date(y, 0, 1).getTime(), end = new Date(y + 1, 0, 1).getTime();
    const doy = daysBetween(`${y}-01-01`, t) + 1, diy = leap(y) ? 366 : 365;
    const left = daysBetween(t, `${y + 1}-01-01`);
    // Semana ISO 8601: la que contiene el jueves de esta semana.
    const th = fromIso(t); th.setDate(th.getDate() + 3 - ((th.getDay() + 6) % 7));
    const j4 = new Date(th.getFullYear(), 0, 4);
    const week = 1 + Math.round((daysBetween(isoOf(j4), isoOf(th)) - 3 + ((j4.getDay() + 6) % 7)) / 7);
    const pct = ((now - start) / (end - start)) * 100;
    setText('#td-title', cap(longDate(t)));
    setText('#td-sub', `Semana ${week} del año · día ${doy} de ${diy} · ${left === 1 ? 'falta 1 día' : `faltan ${left} días`} para ${y + 1}.`);
    const bar = $('#td-bar'); if (bar) bar.style.width = pct.toFixed(2) + '%';
    setText('#td-bar-t', `Ya pasó el ${pct.toLocaleString('es', { maximumFractionDigits: 1 })}% de ${y}.`);
    setLeaf(t, 'Hoy');
    const cc = detect();
    const k = cc && P.next && P.next[cc] ? cc : null;
    const nx = $('#td-next');
    if (k && nx) {
      const h = P.next[k].find((x) => x.d >= t);
      if (h) {
        nx.textContent = `Próximo ${S[k].one} ${S[k].en}: `;
        const a = document.createElement('a'); a.href = h.u ? url(h.u) : url(`/${k}/proximo-feriado/`); a.textContent = h.n;
        nx.append(a, `, ${rel(h.d).toLowerCase()} (${longDate(h.d)}).`);
      }
    } else if (nx) {
      nx.textContent = '¿Cuál es el próximo feriado en tu país? ';
      const a = document.createElement('a'); a.href = url('/'); a.textContent = 'Míralo aquí'; nx.appendChild(a);
    }
    const box = $('#td-ev');
    if (box && P.events) {
      const evs = P.events.map((e) => ({ ...e, n: e.d.find((d) => d >= t) })).filter((e) => e.n).sort((a, b) => (a.n < b.n ? -1 : 1)).slice(0, 9);
      for (const e of evs) {
        const a = document.createElement('a'); a.href = url(e.u);
        const sp = document.createElement('span'); sp.textContent = e.t;
        const sm = document.createElement('small'); sm.textContent = cap(longDate(e.n)); sp.appendChild(sm);
        const em = document.createElement('em'); em.textContent = rel(e.n);
        a.append(sp, em); box.appendChild(a);
      }
    }
  }

  // ── Afiliados: oferta según el país del visitante y medición de clics ──
  function affiliates() {
    for (const box of $$('[data-aff]')) {
      if (box.dataset.affv) {
        try {
          const v = JSON.parse(box.dataset.affv)[detect()];
          if (v) { box.dataset.aff = v.prog; $('b', box).textContent = v.label; const a = $('a', box); a.href = v.url; a.textContent = v.cta; }
        } catch (e) { /* sin variantes */ }
      }
      const a = $('a', box);
      if (a) a.addEventListener('click', () => {
        const props = { programa: box.dataset.aff, pagina: location.pathname };
        if (window.gtag) window.gtag('event', 'afiliado', props);
        if (window.plausible) window.plausible('Afiliado', { props });
      });
    }
  }

  // ── Arranque ──
  function init() {
    for (const el of $$('.cd[data-occ]')) mkCd(el);
    for (const i of $$('form input[type="date"]')) if (!i.min) i.min = today();
    const k = P.kind;
    if (k === 'next') pageNext();
    else if (k === 'home') pageHome();
    else if (k === 'season') pageSeason();
    else if (k === 'bycc') pageByCc();
    else if (k === 'birthday') pageBirthday();
    else if (k === 'custom') pageCustom();
    else if (k === 'today') pageToday();
    else if (k === 'age') pageAge();
    else if (k === 'clock') pageClock();
    HAS_CLOCK = !!$('[data-clock]');
    pageEvent();
    affiliates();
    geoBanner();
    refreshDay();
    loop();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { for (const c of CDS) tickCd(c, Date.now()); if (today() !== lastDay) refreshDay(); } });
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', () => navigator.serviceWorker.register(B + 'sw.js').catch(() => {}));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

// Aviso de cookies para la UE, el Reino Unido y Suiza (RGPD): sólo si hay medición activa y la persona
// aún no decidió. Mientras no acepte, Google recibe la visita sin cookies (modo de consentimiento).
(function () {
  if (typeof window.gtag !== 'function') return;
  let tz = '';
  let saved = null;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  try { saved = localStorage.getItem('consentimiento'); } catch (e) {}
  if (saved || !/^(Europe\/|Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe))/.test(tz)) return;
  const show = () => {
    const b = document.createElement('div');
    b.className = 'consent';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Cookies');
    b.innerHTML = (window.FALTAN || {}).lang === 'en'
      ? '<p>We use Google Analytics cookies to see which pages people use most. May we? <a href="/privacidad/">Privacy</a></p><div><button type="button" data-c="no">Reject</button><button type="button" data-c="si">Accept</button></div>'
      : '<p>Usamos cookies de Google Analytics para saber qué páginas se usan más. ¿Nos das permiso? <a href="/privacidad/">Privacidad</a></p><div><button type="button" data-c="no">Rechazar</button><button type="button" data-c="si">Aceptar</button></div>';
    b.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const c = btn.dataset.c;
      try { localStorage.setItem('consentimiento', c); } catch (err) {}
      if (c === 'si') { const g = 'granted'; window.gtag('consent', 'update', { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g }); }
      b.remove();
    });
    document.body.appendChild(b);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
})();
