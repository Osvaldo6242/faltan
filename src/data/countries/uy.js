// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Uruguay, Ley 16.805 art. 1 (1996): el feriado que cae martes o miércoles se observa el lunes anterior;
// el de jueves o viernes, el lunes siguiente; sábado, domingo y lunes quedan en su día.
// El art. 2 (redacción de la Ley 17.414, 2001) exceptúa Carnaval, Turismo, 1 y 6 de enero, 1 de mayo,
// 19 de junio, 18 de julio, 25 de agosto, 2 de noviembre y 25 de diciembre: sólo se mueven
// el 19 de abril, el 18 de mayo y el 12 de octubre.
function uyMove(s) {
  const w = D.weekday(s);
  if (w === 2 || w === 3) return addDays(s, 1 - w);
  if (w === 4 || w === 5) return addDays(s, 8 - w);
  return s;
}
const movable = (m, d) => (y) => uyMove(iso(y, m, d));
const MOVE_RULE = 'Si cae martes o miércoles, se observa el lunes anterior; si cae jueves o viernes, el lunes siguiente. En sábado, domingo o lunes queda en su día (Ley 16.805, modificada por la Ley 17.414).';

// Feriados "laborables" (Decreto-Ley 14.977): en la actividad privada se trabaja; en la Administración
// Central sólo hay guardias y quien trabaja suma ese tiempo a su licencia (Ley 19.121, art. 10).
const LAB = 'Feriado laborable: en la actividad privada se trabaja, salvo que el empleador dé el día; en la Administración Central es día libre.';
const PAGO = 'Feriado no laborable pago: quien lo trabaja cobra doble.';
const FIXED_RULE = 'No se traslada: se celebra en su fecha aunque caiga en fin de semana (Ley 16.805, art. 2, con la redacción de la Ley 17.414).';
const EASTER_RULE = 'Depende de la fecha de Pascua y no se traslada (Ley 16.805, art. 2).';
const TURISMO = (dia) => `${dia} de la Semana de Turismo, que va del lunes al domingo de Semana Santa. ${LAB}`;

// ═══════════════════════════ URUGUAY ═══════════════════════════
module.exports = {
  code: 'uy', name: 'Uruguay', de: 'de Uruguay', en: 'en Uruguay', locale: 'es-UY', hemisphere: 'S',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Montevideo'],
  law: 'Decreto-Ley 14.977 de feriados nacionales, Ley 16.805 de traslado de feriados (modificada por la Ley 17.414) y Ley 12.590, art. 18 (feriados pagos)',
  sources: [
    ['Ministerio de Trabajo y Seguridad Social: feriados', 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/feriados'],
    ['Decreto-Ley 14.977: feriados nacionales (IMPO)', 'https://www.impo.com.uy/bases/decretos-ley/14977-1979'],
    ['Ley 16.805: traslado de feriados (IMPO)', 'https://www.impo.com.uy/bases/leyes/16805-1996'],
    ['Ley 17.414: feriados que no se trasladan (IMPO)', 'https://www.impo.com.uy/bases/leyes/17414-2001'],
    ['Ley 6.997 de 1919: Día de los Niños, Día de la Familia y Semana de Turismo (IMPO)', 'https://www.impo.com.uy/bases/leyes/6997-1919'],
    ['Ley 12.590, art. 18: feriados pagos (IMPO)', 'https://www.impo.com.uy/bases/leyes/12590-1958/18'],
    ['Ley 19.121, art. 10: feriados en la Administración Central (IMPO)', 'https://www.impo.com.uy/bases/leyes/19121-2013/10'],
    ['Ministerio de Defensa Nacional: Día del Respeto a la Diversidad Cultural (PDF)', 'https://www.gub.uy/ministerio-defensa-nacional/sites/ministerio-defensa-nacional/files/2022-10/sugerencias%20fin%20de%20semana%208%20de%20octubre.pdf'],
    ['Ley 12.840: aguinaldo (IMPO)', 'https://www.impo.com.uy/bases/leyes/12840-1960'],
    ['Decreto-Ley 14.525: aguinaldo en dos etapas (IMPO)', 'https://www.impo.com.uy/bases/decretos-ley/14525-1976'],
    ['Decreto 113/026: aguinaldo de junio y diciembre de 2026 (IMPO)', 'https://www.impo.com.uy/bases/decretos/113-2026'],
  ],
  note: 'En Uruguay hay cinco feriados no laborables pagos: el 1 de enero, el 1 de mayo, el 18 de julio, el 25 de agosto y el 25 de diciembre. Si se trabajan, se cobran doble. Los demás, incluidos Carnaval y la Semana de Turismo, son feriados laborables: en la actividad privada se trabaja, salvo que el empleador o el convenio colectivo den el día, y en la Administración Central es día libre, salvo guardias. Sólo se trasladan el 19 de abril, el 18 de mayo y el 12 de octubre: si caen martes o miércoles, al lunes anterior; si caen jueves o viernes, al lunes siguiente. Los demás se celebran en su fecha aunque caigan en fin de semana.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), rule: FIXED_RULE, desc: `Primer día del año. ${PAGO}` },
    { id: 'dia-de-reyes', name: 'Día de Reyes', type: 'no-laborable', on: fixed(1, 6), rule: FIXED_RULE, desc: `Epifanía; la Ley 6.997 de 1919 lo llama Día de los Niños. ${LAB}` },
    { id: 'carnaval', name: 'Carnaval', type: 'no-laborable', on: fromEaster(-48), rule: EASTER_RULE, desc: `Primer día de Carnaval: son feriados el lunes y el martes antes del Miércoles de Ceniza. ${LAB}` },
    { id: 'carnaval-martes', name: 'Carnaval (martes)', short: 'Carnaval', type: 'no-laborable', on: fromEaster(-47), rule: EASTER_RULE, countdown: false, desc: `Segundo día de Carnaval. ${LAB}` },
    { id: 'semana-de-turismo', name: 'Semana de Turismo', type: 'no-laborable', on: fromEaster(-6), rule: EASTER_RULE, desc: TURISMO('Primer día') },
    { id: 'semana-de-turismo-2', name: 'Semana de Turismo (martes)', short: 'Semana de Turismo', type: 'no-laborable', on: fromEaster(-5), countdown: false, desc: TURISMO('Martes') },
    { id: 'semana-de-turismo-3', name: 'Semana de Turismo (miércoles)', short: 'Semana de Turismo', type: 'no-laborable', on: fromEaster(-4), countdown: false, desc: TURISMO('Miércoles') },
    { id: 'semana-de-turismo-4', name: 'Semana de Turismo (Jueves Santo)', short: 'Semana de Turismo', type: 'no-laborable', on: fromEaster(-3), countdown: false, desc: TURISMO('Jueves') },
    { id: 'semana-de-turismo-5', name: 'Semana de Turismo (Viernes Santo)', short: 'Semana de Turismo', type: 'no-laborable', on: fromEaster(-2), countdown: false, desc: TURISMO('Viernes') },
    { id: 'desembarco-de-los-33', name: 'Desembarco de los Treinta y Tres Orientales', short: 'Desembarco de los 33', type: 'no-laborable', on: movable(4, 19), base: fixed(4, 19), rule: MOVE_RULE, desc: `Recuerda el desembarco de los Treinta y Tres Orientales, encabezados por Juan Antonio Lavalleja, en la playa de la Agraciada el 19 de abril de 1825. ${LAB}` },
    { id: 'dia-de-los-trabajadores', name: 'Día de los Trabajadores', type: 'feriado', on: fixed(5, 1), rule: FIXED_RULE, desc: `Día Internacional de los Trabajadores. ${PAGO}` },
    { id: 'batalla-de-las-piedras', name: 'Batalla de Las Piedras', type: 'no-laborable', on: movable(5, 18), base: fixed(5, 18), rule: MOVE_RULE, desc: `Recuerda la victoria de José Artigas sobre las fuerzas españolas en Las Piedras, el 18 de mayo de 1811. ${LAB}` },
    { id: 'natalicio-de-artigas', name: 'Natalicio de José Artigas', short: 'Natalicio de Artigas', type: 'no-laborable', on: fixed(6, 19), rule: FIXED_RULE, desc: `Recuerda el nacimiento de José Gervasio Artigas, el 19 de junio de 1764. ${LAB}` },
    { id: 'jura-de-la-constitucion', name: 'Jura de la Constitución', type: 'feriado', on: fixed(7, 18), rule: FIXED_RULE, desc: `Recuerda la jura de la primera Constitución, el 18 de julio de 1830. ${PAGO}` },
    { id: 'declaratoria-de-la-independencia', name: 'Declaratoria de la Independencia', type: 'feriado', on: fixed(8, 25), rule: FIXED_RULE, desc: `Recuerda la Declaratoria de la Independencia, aprobada en la Florida el 25 de agosto de 1825. ${PAGO}` },
    { id: 'diversidad-cultural', name: 'Día del Respeto a la Diversidad Cultural', short: 'Día de la Diversidad Cultural', type: 'no-laborable', on: movable(10, 12), base: fixed(10, 12), rule: MOVE_RULE, desc: `Recuerda la llegada de Cristóbal Colón a América en 1492; también se lo llama Día de la Raza. ${LAB}` },
    { id: 'dia-de-los-difuntos', name: 'Día de los Difuntos', type: 'no-laborable', on: fixed(11, 2), rule: FIXED_RULE, desc: `Día para recordar a los seres queridos fallecidos. ${LAB}` },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), rule: FIXED_RULE, desc: `Nacimiento de Jesús; la Ley 6.997 de 1919 lo llama Día de la Familia. ${PAGO}` },
  ],
  // Respuesta a "¿Qué pasa si trabajo un feriado?" (la usa build.js).
  work: 'Los cinco feriados no laborables pagos (1 de enero, 1 de mayo, 18 de julio, 25 de agosto y 25 de diciembre) se cobran aunque no se trabajen, y si los trabajas recibes doble paga (Ley 12.590, art. 18). Los feriados laborables se trabajan y se pagan como un día común.',
  extras: {},
  payday: { id: 'aguinaldo', name: 'el aguinaldo', title: 'Aguinaldo (sueldo anual complementario)', deadline: [[6, 30], [12, 20]], text: 'El aguinaldo equivale a la doceava parte de lo que ganaste en el año y se cobra en dos partes: lo generado de diciembre a mayo se paga en junio, y lo generado de junio a noviembre, en diciembre (Ley 12.840 y Decreto-Ley 14.525). La ley exige pagar la segunda parte antes del 24 de diciembre, y cada año un decreto fija los plazos para la actividad privada: en 2026, durante junio y hasta el 20 de diciembre (Decreto 113/026).' },
};
