// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Decreto Legislativo 78-2015: los feriados del 3, 12 y 21 de octubre se disfrutan juntos
// "a partir del primer miércoles del mes de octubre" (miércoles, jueves y viernes).
const morazanica = (n) => (y) => addDays(nthWeekday(y, 10, 3, 1), n);
const MORAZANICA_RULE = 'Decreto 78-2015: los feriados del 3, 12 y 21 de octubre se disfrutan juntos desde el primer miércoles de octubre (miércoles, jueves y viernes).';

// ═══════════════════════════ HONDURAS ═══════════════════════════
module.exports = {
  code: 'hn', name: 'Honduras', de: 'de Honduras', en: 'en Honduras', locale: 'es-HN', hemisphere: 'N',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Tegucigalpa'],
  law: 'Código del Trabajo, art. 339, y Decreto Legislativo 78-2015 (Semana Morazánica)',
  sources: [
    ['Código del Trabajo y sus reformas (Secretaría de Trabajo y Seguridad Social, PDF)', 'https://www.trabajo.gob.hn/wp-content/uploads/2022/09/Codigo-del-Trabajo-y-sus-Reformas.pdf'],
    ['Comunicado Semana Morazánica 2026 (Secretaría de Gobernación, Justicia y Descentralización)', 'https://www.sgjd.gob.hn/institucion/blog-de-noticias/comunicado-semana-morazanica-2026'],
    ['Secretaría de Trabajo y Seguridad Social', 'https://www.trabajo.gob.hn/'],
  ],
  note: 'En Honduras los feriados se descansan en su fecha, aunque caigan en domingo. La excepción son los del 3, 12 y 21 de octubre: desde el Decreto 78-2015 se juntan en la Semana Morazánica, del primer miércoles de octubre al viernes de esa semana. En Semana Santa son feriados el jueves, el viernes y el sábado; el Gobierno a veces da días extra a los empleados públicos, a cuenta de vacaciones.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), desc: 'Semana Santa. Depende de la fecha de Pascua. El Código del Trabajo fija como feriados el jueves, el viernes y el sábado santos.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Semana Santa. Recuerda la muerte de Jesús; hay procesiones y alfombras en muchas ciudades.' },
    { id: 'sabado-santo', name: 'Sábado Santo', type: 'feriado', on: fromEaster(-1), countdown: false, desc: 'Tercer feriado de Semana Santa según el Código del Trabajo.' },
    { id: 'dia-de-las-americas', name: 'Día de las Américas', type: 'feriado', on: fixed(4, 14), desc: 'Recuerda la creación de la Unión Panamericana, el 14 de abril de 1890. No se traslada: si coincide con Semana Santa, se paga un solo feriado.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Día Internacional de los Trabajadores.' },
    { id: 'independencia', name: 'Día de la Independencia', type: 'feriado', on: fixed(9, 15), desc: 'Recuerda la firma del Acta de Independencia de Centroamérica, el 15 de septiembre de 1821. Hay desfiles patrios en todo el país.' },
    { id: 'semana-morazanica', name: 'Semana Morazánica (primer día)', short: 'Semana Morazánica', type: 'feriado', on: morazanica(0), rule: MORAZANICA_RULE, desc: 'Primer día de la Semana Morazánica, que agrupa los feriados del 3, 12 y 21 de octubre. Lleva el nombre del general Francisco Morazán, nacido el 3 de octubre de 1792 y héroe de la unión centroamericana.' },
    { id: 'semana-morazanica-2', name: 'Semana Morazánica (segundo día)', short: 'Semana Morazánica', type: 'feriado', on: morazanica(1), rule: MORAZANICA_RULE, countdown: false, desc: 'Segundo día de la Semana Morazánica, que agrupa los feriados del 3, 12 y 21 de octubre.' },
    { id: 'semana-morazanica-3', name: 'Semana Morazánica (tercer día)', short: 'Semana Morazánica', type: 'feriado', on: morazanica(2), rule: MORAZANICA_RULE, countdown: false, desc: 'Último día de la Semana Morazánica; con el sábado y el domingo forma el fin de semana largo de octubre.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús.' },
  ],
  extras: {},
  payday: { id: 'decimo-cuarto', slug: 'el-decimo-cuarto-mes', name: 'el décimo cuarto mes', title: 'Décimo cuarto mes de salario', deadline: [[6, 30]], text: 'El décimo cuarto mes equivale a un salario mensual (o la parte proporcional si al 30 de junio no se cumplió un año de trabajo) y se paga en junio de cada año, salvo que las partes pacten otra fecha (Decreto 135-94, art. 34, y Acuerdo 02-95). El aguinaldo o décimo tercer mes se paga en diciembre.' },
};
