#!/usr/bin/env node
// Pruebas de fechas: si algo falla, NO publiques.  Uso: npm test
const assert = require('assert');
const D = require('../src/lib/dates');
const H = require('../src/lib/holidays');
const CFG = require('../site.config');

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const has = (cc, y, date, id) => {
  const l = H.getHolidays(cc, y);
  ok(l.some((h) => h.date === date && (!id || h.id === id)), `${cc} ${y}: falta ${id || ''} el ${date}. Tiene: ${l.map((h) => h.date + ' ' + h.id).join(', ')}`);
};
const lacks = (cc, y, date) => ok(!H.getHolidays(cc, y).some((h) => h.date === date && h.type !== 'observancia'), `${cc} ${y}: no debería haber feriado el ${date}`);

// ── Algoritmos base ──
ok(D.easter(2026) === '2026-04-05', 'Pascua 2026');
ok(D.easter(2027) === '2027-03-28', 'Pascua 2027');
ok(D.easter(2028) === '2028-04-16', 'Pascua 2028');
ok(D.weekday('2026-12-13') === 0, '13/12/2026 es domingo');
ok(D.nthWeekday(2027, 11, 4, 4) === '2027-11-25', 'Thanksgiving 2027');
ok(D.addDays('2027-02-28', 1) === '2027-03-01', 'addDays febrero');
ok(D.addDays('2028-02-28', 1) === '2028-02-29', 'addDays bisiesto');
const sol = new Date(D.seasonInstant(2026, 2)).toISOString().slice(0, 16);
ok(sol === '2026-09-23T00:05', 'Equinoccio sep 2026 ' + sol);

// ── México: lunes de la LFT ──
has('mx', 2027, '2027-02-01', 'dia-de-la-constitucion');
has('mx', 2027, '2027-03-15', 'natalicio-de-benito-juarez');
has('mx', 2027, '2027-11-15', 'dia-de-la-revolucion');
has('mx', 2027, '2027-06-06', 'jornada-electoral');
// ── Colombia: Ley Emiliani ──
has('co', 2027, '2027-01-11'); // Reyes (miércoles 6 → lunes 11)
has('co', 2027, '2027-03-22'); // San José (viernes 19 → lunes 22)
lacks('co', 2027, '2027-01-06');
// ── Argentina ──
has('ar', 2027, '2027-02-08'); has('ar', 2027, '2027-02-09'); // Carnaval
has('ar', 2027, '2027-03-24'); has('ar', 2027, '2027-04-02');
// ── España ──
has('es', 2027, '2027-03-26'); // Viernes Santo
has('es', 2027, '2027-10-12'); has('es', 2027, '2027-12-08');
// ── Chile: el 17 de septiembre de 2027 es viernes y el 18 sábado ──
has('cl', 2027, '2027-09-17'); has('cl', 2027, '2027-09-18'); has('cl', 2027, '2027-09-19');
// ── Perú ──
has('pe', 2027, '2027-06-29'); has('pe', 2027, '2027-07-28'); has('pe', 2027, '2027-07-29');
// ── EE. UU.: días observados ──
has('us', 2027, '2027-07-05'); // 4 de julio cae domingo
has('us', 2027, '2027-12-31'); // Año Nuevo 2028 cae sábado → viernes 31
has('us', 2027, '2027-11-25');

// ── República Dominicana (Ley 139-97; calendarios del Ministerio de Trabajo 2026 y 2027) ──
has('do', 2026, '2026-01-05'); has('do', 2026, '2026-05-04'); has('do', 2026, '2026-11-09'); has('do', 2026, '2026-08-16');
// ── Honduras (Decreto 78-2015: Semana Morazánica desde el primer miércoles de octubre) ──
has('hn', 2026, '2026-10-07'); has('hn', 2026, '2026-10-09'); has('hn', 2027, '2027-10-06'); has('hn', 2026, '2026-04-04');
// ── Guatemala (Decreto 19-2018: el 30 de junio se traslada a lunes) ──
has('gt', 2026, '2026-06-29'); has('gt', 2027, '2027-06-28'); has('gt', 2026, '2026-04-04');
// ── Bolivia (DS 2750 y DS 5483: domingo → lunes; decretos de 2026) ──
has('bo', 2026, '2026-01-23'); has('bo', 2026, '2026-06-22'); has('bo', 2026, '2026-02-17');

// ── Venezuela (LOTTT art. 184 y Ley de Fiestas Nacionales: no se trasladan; Decreto 5.276, Gaceta 6.998 Ext.) ──
has('ve', 2026, '2026-03-18'); has('ve', 2026, '2026-06-24'); has('ve', 2027, '2027-07-24'); has('ve', 2027, '2027-12-31');
// ── Ecuador (Código del Trabajo art. 65, reforma RO Supl. 906 de 2016; decretos de suspensión 2026) ──
has('ec', 2026, '2026-05-25'); has('ec', 2026, '2026-11-03'); has('ec', 2026, '2026-01-02'); has('ec', 2027, '2027-04-30'); has('ec', 2027, '2027-08-09'); has('ec', 2027, '2027-10-08');
lacks('ec', 2027, '2027-05-01');

// ── Países añadidos por la fábrica: cada uno trae sus pruebas en scripts/tests/<cc>.js ──
// module.exports = ({ has, lacks, ok, H, D }) => { has('uy', 2027, '2027-01-01', 'ano-nuevo'); … }
const TESTS = require('path').join(__dirname, 'tests');
if (require('fs').existsSync(TESTS)) for (const f of require('fs').readdirSync(TESTS).filter((f) => /^[a-z]{2}\.js$/.test(f)).sort()) require(require('path').join(TESTS, f))({ has, lacks, ok, H, D });

// ── Invariantes de todos los países y años ──
const now = new Date().getFullYear();
for (const cc of require("../src/lib/active")) for (const y of [now - 1, now, now + 1, now + 2]) {
  const l = H.getHolidays(cc, y);
  ok(l.length >= 8, `${cc} ${y}: muy pocos feriados (${l.length})`);
  for (let i = 0; i < l.length; i++) {
    const h = l[i];
    ok(/^\d{4}-\d{2}-\d{2}$/.test(h.date) && D.year(h.date) === y, `${cc} ${y}: fecha inválida ${h.date}`);
    ok(D.month(h.date) >= 1 && D.month(h.date) <= 12 && D.day(h.date) <= D.daysInMonth(y, D.month(h.date)), `${cc}: día inexistente ${h.date}`);
    ok(h.name && h.type && h.id, `${cc} ${y}: feriado incompleto ${JSON.stringify(h)}`);
    if (i) ok(l[i - 1].date <= h.date, `${cc} ${y}: lista desordenada`);
  }
  for (const b of H.longWeekends(cc, y)) ok(b.days >= 3 && b.start <= b.end, `${cc} ${y}: puente inválido`);
  for (const p of H.vacationPlan(cc, y)) ok(p.cost >= 1 && p.cost <= 4 && p.take.every((d) => !H.isWeekend(d)), `${cc} ${y}: plan de vacaciones inválido`);
}
// Regiones de España
const ES = H.COUNTRIES.es;
for (const [k, r] of Object.entries(ES.regions || {})) for (const y of Object.keys(r.years)) {
  const l = H.getHolidays('es', +y, k);
  ok(l.length >= 9, `es-${k} ${y}: muy pocos festivos (${l.length})`);
}

console.log(`✓ ${n} comprobaciones de fechas correctas`);
