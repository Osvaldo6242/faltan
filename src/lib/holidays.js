// Motor de feriados: lista de un año, fines de semana largos y "cómo aprovechar
// tus días de vacaciones" (puentes recomendados).
const D = require('./dates');
const COUNTRIES = require('../data/countries');

// Tipos que cuentan como día libre para calcular puentes.
const OFF_TYPES = new Set(['feriado', 'especial', 'puente']);

// Reglas de un año concreto (puede devolver fechas que caen en el año vecino,
// p. ej. EE. UU. observa el 1 de enero de 2028 el viernes 31/12/2027).
function rulesFor(cc, y, region) {
  const c = COUNTRIES[cc];
  const out = [];
  for (const h of c.holidays) {
    if (h.when && !h.when(y)) continue;
    if (h.from && y < h.from) continue;
    if (h.until && y > h.until) continue;
    const date = h.on(y);
    const base = h.base ? h.base(y) : null;
    out.push({ id: h.id, name: h.name, short: h.short || h.name, type: h.type, date, base: base && base !== date ? base : null, desc: h.desc, rule: h.rule || '', countdown: h.countdown !== false });
  }
  for (const e of (c.extras && c.extras[y]) || []) {
    const i = out.findIndex((h) => h.id === e.id);
    const item = { short: e.name, base: null, rule: '', countdown: false, ...e };
    if (i >= 0) out[i] = { ...out[i], ...item };
    else out.push(item);
  }
  for (const id of (c.remove && c.remove[y]) || []) {
    const i = out.findIndex((h) => h.id === id);
    if (i >= 0) out.splice(i, 1);
  }
  // Festivos autonómicos (España): reemplazan la lista "regional" genérica.
  if (region && c.regions && c.regions[region] && c.regions[region].years[y]) {
    const r = c.regions[region].years[y];
    for (let i = out.length - 1; i >= 0; i--) if (out[i].type === 'regional') out.splice(i, 1);
    for (const e of r) out.push({ short: e.name, base: null, rule: '', countdown: false, type: 'regional', desc: e.desc || 'Festivo autonómico.', ...e, id: e.id || slugify(e.name) });
  }
  return out;
}

function getHolidays(cc, y, region) {
  const all = [y - 1, y, y + 1].flatMap((yy) => rulesFor(cc, yy, region)).filter((h) => D.year(h.date) === y);
  const seen = new Set();
  const out = all.filter((h) => { const k = h.id + h.date; if (seen.has(k)) return false; seen.add(k); return true; });
  out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return out;
}

function slugify(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Mapa fecha → feriados de ese día (sólo los que son día libre).
function offMap(list, withRegional) {
  const m = new Map();
  for (const h of list) if (OFF_TYPES.has(h.type) || (withRegional && h.type === 'regional')) {
    if (!m.has(h.date)) m.set(h.date, []);
    m.get(h.date).push(h);
  }
  return m;
}

const isWeekend = (s) => { const w = D.weekday(s); return w === 0 || w === 6; };

// Fines de semana largos: bloques de ≥3 días libres seguidos que incluyen un feriado.
function longWeekends(cc, y, region) {
  const list = getHolidays(cc, y, region).concat(getHolidays(cc, y + 1, region).filter((h) => h.date <= `${y + 1}-01-05`));
  const off = offMap(list, !!region);
  const isOff = (s) => isWeekend(s) || off.has(s);
  const res = [];
  let d = `${y - 1}-12-29`;
  const end = `${y}-12-31`;
  while (d <= end) {
    if (isOff(d)) {
      let s = d, e = d;
      while (isOff(D.addDays(e, 1))) e = D.addDays(e, 1);
      const len = D.diffDays(s, e) + 1;
      const hol = [];
      for (let x = s; x <= e; x = D.addDays(x, 1)) if (off.has(x)) hol.push(...off.get(x));
      if (len >= 3 && hol.length && D.year(e) >= y && D.year(s) <= y) res.push({ start: s, end: e, days: len, holidays: hol });
      d = D.addDays(e, 1);
    } else d = D.addDays(d, 1);
  }
  return res;
}

// Puentes recomendados: dónde pedir 1 a 4 días de vacaciones para encadenar
// feriados y fines de semana. Devuelve bloques ordenados por fecha.
function vacationPlan(cc, y, region, maxCost = 4) {
  const list = getHolidays(cc, y, region).concat(getHolidays(cc, y + 1, region).filter((h) => h.date <= `${y + 1}-01-10`));
  const off = offMap(list, !!region);
  const isOff = (s) => isWeekend(s) || off.has(s);
  const cands = [];
  for (let s = `${y}-01-01`; s <= `${y}-12-31`; s = D.addDays(s, 1)) {
    if (isOff(D.addDays(s, -1))) continue; // el bloque debe empezar justo después de un día laborable
    let cost = 0, hasHol = false;
    for (let len = 1; len <= 16; len++) {
      const e = D.addDays(s, len - 1);
      if (!isOff(e)) cost++;
      if (off.has(e)) hasHol = true;
      if (cost > maxCost) break;
      if (isOff(D.addDays(e, 1))) continue; // seguir hasta el final natural del bloque
      if (cost >= 1 && hasHol && len >= cost + 3) {
        const take = [];
        for (let x = s; x <= e; x = D.addDays(x, 1)) if (!isOff(x)) take.push(x);
        const hol = [];
        for (let x = s; x <= e; x = D.addDays(x, 1)) if (off.has(x)) hol.push(...off.get(x));
        cands.push({ start: s, end: e, days: len, cost, take, holidays: hol, ratio: len / cost });
      }
    }
  }
  // Elegir los mejores sin solaparse: primero mejor ratio, luego más días.
  cands.sort((a, b) => b.ratio - a.ratio || b.days - a.days);
  const chosen = [];
  for (const c of cands) {
    if (chosen.some((o) => !(c.end < o.start || c.start > o.end))) continue;
    if (c.ratio < 2) continue;
    chosen.push(c);
  }
  chosen.sort((a, b) => (a.start < b.start ? -1 : 1));
  return chosen;
}

// Próximos feriados (días libres) a partir de una fecha.
function upcoming(cc, from, n = 12) {
  const y = D.year(from);
  return [y, y + 1, y + 2].flatMap((yy) => getHolidays(cc, yy)).filter((h) => h.date >= from).slice(0, n);
}

module.exports = { getHolidays, longWeekends, vacationPlan, upcoming, offMap, isWeekend, slugify, OFF_TYPES, COUNTRIES };
