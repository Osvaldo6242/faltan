// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// ═══════════════════════════ ESTADOS UNIDOS ═══════════════════════════
module.exports = {
  code: 'us', name: 'Estados Unidos', de: 'de Estados Unidos', en: 'en Estados Unidos', locale: 'es-US', hemisphere: 'N',
  word: 'días feriados federales', Word: 'Días feriados federales', slug: 'dias-feriados', one: 'día feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Phoenix', 'America/Anchorage', 'Pacific/Honolulu', 'America/Detroit', 'America/Puerto_Rico', 'America/Indiana/Indianapolis', 'America/Boise'],
  law: '5 U.S. Code § 6103 (feriados federales)',
  sources: [
    ['U.S. Office of Personnel Management – Federal Holidays', 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/'],
    ['USA.gov en español', 'https://www.usa.gov/es'],
    ['Orden ejecutiva: cierre federal el 24 de diciembre de 2026', 'https://www.whitehouse.gov/presidential-actions/2026/12/providing-for-the-closing-of-executive-departments-and-agencies-of-the-federal-government-on-december-24-2026'],
  ],
  note: 'Son los 11 feriados federales: cierran oficinas federales, correos y bancos. Las empresas privadas no están obligadas a darlos libres. Cuando un feriado cae en sábado se observa el viernes anterior; si cae en domingo, el lunes siguiente.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo (New Year’s Day)', short: 'Año Nuevo', type: 'feriado', on: (y) => usObserved(iso(y, 1, 1)), base: fixed(1, 1), desc: 'Feriado federal.' },
    { id: 'martin-luther-king', name: 'Día de Martin Luther King Jr.', type: 'feriado', on: (y) => nthWeekday(y, 1, 1, 3), rule: 'Tercer lunes de enero.', desc: 'Honra al líder de los derechos civiles, nacido el 15 de enero de 1929.' },
    { id: 'dia-de-los-presidentes', name: 'Día de los Presidentes (Washington’s Birthday)', short: 'Día de los Presidentes', type: 'feriado', on: (y) => nthWeekday(y, 2, 1, 3), rule: 'Tercer lunes de febrero.', desc: 'Oficialmente celebra el natalicio de George Washington.' },
    { id: 'memorial-day', name: 'Día de los Caídos (Memorial Day)', short: 'Memorial Day', type: 'feriado', on: (y) => nthWeekday(y, 5, 1, -1), rule: 'Último lunes de mayo.', desc: 'Honra a los militares que murieron en servicio. Marca el inicio no oficial del verano.' },
    { id: 'juneteenth', name: 'Juneteenth (Día de la Liberación)', short: 'Juneteenth', type: 'feriado', on: (y) => usObserved(iso(y, 6, 19)), base: fixed(6, 19), desc: 'Conmemora el fin de la esclavitud en Estados Unidos. Feriado federal desde 2021.' },
    { id: 'dia-de-la-independencia', name: 'Día de la Independencia (4 de julio)', short: '4 de julio', type: 'feriado', on: (y) => usObserved(iso(y, 7, 4)), base: fixed(7, 4), desc: 'Celebra la Declaración de Independencia del 4 de julio de 1776.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo (Labor Day)', short: 'Labor Day', type: 'feriado', on: (y) => nthWeekday(y, 9, 1, 1), rule: 'Primer lunes de septiembre.', desc: 'Homenaje a los trabajadores. Marca el fin no oficial del verano.' },
    { id: 'dia-de-colon', name: 'Día de Colón (Columbus Day)', short: 'Columbus Day', type: 'feriado', on: (y) => nthWeekday(y, 10, 1, 2), rule: 'Segundo lunes de octubre.', desc: 'Recuerda la llegada de Colón a América en 1492. Muchos estados lo celebran como Día de los Pueblos Indígenas.' },
    { id: 'dia-de-los-veteranos', name: 'Día de los Veteranos (Veterans Day)', short: 'Veterans Day', type: 'feriado', on: (y) => usObserved(iso(y, 11, 11)), base: fixed(11, 11), desc: 'Honra a todos los veteranos de las Fuerzas Armadas.' },
    { id: 'accion-de-gracias', name: 'Día de Acción de Gracias (Thanksgiving)', short: 'Thanksgiving', type: 'feriado', on: (y) => nthWeekday(y, 11, 4, 4), rule: 'Cuarto jueves de noviembre.', desc: 'Fiesta familiar con la tradicional cena de pavo.' },
    { id: 'navidad', name: 'Navidad (Christmas Day)', short: 'Navidad', type: 'feriado', on: (y) => usObserved(iso(y, 12, 25)), base: fixed(12, 25), desc: 'Feriado federal.' },
  ],
  extras: {
    2026: [{ id: 'cierre-nochebuena-2026', name: 'Cierre federal por Nochebuena', type: 'no-laborable', date: '2026-12-24', desc: 'Una orden ejecutiva del 11 de diciembre de 2026 cierra ese día las agencias del Poder Ejecutivo federal. No es un feriado legal: el sector privado y muchos estados trabajan con normalidad.' }],
  },
  payday: null,
};
