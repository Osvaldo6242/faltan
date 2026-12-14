// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Ley 139-97, art. 1: el feriado que cae martes o miércoles se disfruta el lunes anterior;
// el que cae jueves o viernes, el lunes siguiente. Sábado, domingo y lunes se quedan igual.
const ley139 = (s) => {
  const w = D.weekday(s);
  if (w === 2 || w === 3) return addDays(s, 1 - w);
  if (w === 4 || w === 5) return addDays(s, 8 - w);
  return s;
};
const movable = (m, d) => (y) => ley139(iso(y, m, d));
// Día del Trabajo: misma pauta y, además, si cae domingo se descansa el lunes siguiente (Ley 139-97, párrafo del art. 4).
const labourDay = (y) => { const s = iso(y, 5, 1); return D.weekday(s) === 0 ? addDays(s, 1) : ley139(s); };
const MOVE_RULE = 'Ley 139-97: si cae martes o miércoles se disfruta el lunes anterior; si cae jueves o viernes, el lunes siguiente.';

// ═══════════════════════════ REPÚBLICA DOMINICANA ═══════════════════════════
module.exports = {
  code: 'do', name: 'República Dominicana', de: 'de República Dominicana', en: 'en República Dominicana', locale: 'es-DO', hemisphere: 'N',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Santo_Domingo'],
  law: 'Ley 139-97 sobre traslado de días feriados y calendario anual del Ministerio de Trabajo',
  sources: [
    ['Ministerio de Trabajo: días feriados 2027', 'https://mt.gob.do/ministerio-de-trabajo-informa-dias-feriados-correspondientes-al-ano-2027/'],
    ['Ministerio de Trabajo: días feriados 2026', 'https://mt.gob.do/ministerio-de-trabajo-informa-dias-feriados-correspondientes-al-ano-2026/'],
    ['Calendario oficial de feriados 2026 (Dirección General de Trabajo, PDF)', 'https://mt.gob.do/wp-content/uploads/2025/11/CALENDARIO-FERIADOS-2026_0001-1.pdf'],
    ['Ministerio de Trabajo: el 16 de agosto no se cambia (Ley 139-97 y sentencia de la Suprema Corte de 2008)', 'https://mt.gob.do/ministerio-de-trabajo-reitera-16-de-agosto-dia-de-la-restauracion-no-se-cambia/'],
    ['Código de Trabajo, Ley 16-92 (Ministerio de Trabajo, PDF)', 'https://mt.gob.do/wp-content/uploads/2024/07/codigo_de_trabajo.pdf'],
  ],
  note: 'En República Dominicana, la Ley 139-97 pasa a lunes algunos feriados: si caen martes o miércoles se disfrutan el lunes anterior, y si caen jueves o viernes, el lunes siguiente. Esto sólo aplica a Reyes, Duarte, el Día del Trabajo y el Día de la Constitución; los demás se celebran siempre en su fecha. Cada año el Ministerio de Trabajo publica el calendario oficial.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año. No se traslada.' },
    { id: 'santos-reyes', name: 'Día de los Santos Reyes', type: 'feriado', on: movable(1, 6), base: fixed(1, 6), rule: MOVE_RULE, desc: 'Epifanía: recuerda la visita de los Reyes Magos al niño Jesús. Es uno de los feriados que se pasan a lunes.' },
    { id: 'altagracia', name: 'Día de Nuestra Señora de la Altagracia', short: 'Día de la Altagracia', type: 'feriado', on: fixed(1, 21), desc: 'Fiesta de la Virgen de la Altagracia, protectora del pueblo dominicano; miles de fieles peregrinan a la basílica de Higüey. No se traslada.' },
    { id: 'dia-de-duarte', name: 'Día de Duarte', type: 'feriado', on: movable(1, 26), base: fixed(1, 26), rule: MOVE_RULE, desc: 'Natalicio de Juan Pablo Duarte (26 de enero de 1813), fundador de La Trinitaria y padre de la patria.' },
    { id: 'independencia', name: 'Día de la Independencia Nacional', short: 'Día de la Independencia', type: 'feriado', on: fixed(2, 27), desc: 'Recuerda la proclamación de la independencia en la Puerta del Conde, el 27 de febrero de 1844. No se traslada.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Semana Santa. Depende de la fecha de Pascua y no se traslada. El Jueves Santo no figura en el calendario oficial de feriados.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: labourDay, base: fixed(5, 1), rule: MOVE_RULE + ' Si cae domingo, se descansa el lunes siguiente.', desc: 'Día Internacional de los Trabajadores.' },
    { id: 'corpus-christi', name: 'Corpus Christi', type: 'feriado', on: fromEaster(60), desc: 'Fiesta católica de la Eucaristía, 60 días después del Domingo de Resurrección. Siempre cae jueves y no se traslada.' },
    { id: 'restauracion', name: 'Día de la Restauración', type: 'feriado', on: fixed(8, 16), desc: 'Recuerda el Grito de Capotillo del 16 de agosto de 1863, inicio de la Guerra de la Restauración. No se traslada, y cada cuatro años coincide con la toma de posesión del presidente.' },
    { id: 'las-mercedes', name: 'Día de Nuestra Señora de las Mercedes', short: 'Día de las Mercedes', type: 'feriado', on: fixed(9, 24), desc: 'Fiesta de la Virgen de las Mercedes, patrona de la República Dominicana. No se traslada.' },
    { id: 'constitucion', name: 'Día de la Constitución', type: 'feriado', on: movable(11, 6), base: fixed(11, 6), rule: MOVE_RULE, desc: 'Recuerda la proclamación de la primera Constitución dominicana, en San Cristóbal, el 6 de noviembre de 1844.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús. No se traslada.' },
  ],
  extras: {},
  payday: { id: 'doble-sueldo', slug: 'el-doble-sueldo', name: 'el doble sueldo', title: 'Salario de Navidad (doble sueldo)', deadline: [[12, 20]], text: 'El salario de Navidad, conocido como doble sueldo o regalía pascual, equivale a la doceava parte del salario ordinario ganado en el año, con un tope de cinco salarios mínimos. Se paga a más tardar el 20 de diciembre (Código de Trabajo, arts. 219 y 220).' },
};
