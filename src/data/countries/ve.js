// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Venezuela: los feriados nacionales salen del art. 184 de la LOTTT (Gaceta Oficial 6.076
// Extraordinario, 7-V-2012) y del art. 1 de la Ley de Fiestas Nacionales (G. O. 29.541, 1971).
// La ley no prevé traslados: si un feriado cae sábado o domingo, no se recupera.

// ═══════════════════════════ VENEZUELA ═══════════════════════════
module.exports = {
  pendingYear: { 2027: 'El 4 de diciembre de 2026 la presidenta encargada anunció que evalúa pasar a viernes los feriados que caen entre semana, para crear puentes. Todavía no hay decreto ni reforma en Gaceta Oficial: si se aprueba, actualizaremos las fechas de 2027.' },
  code: 've', name: 'Venezuela', de: 'de Venezuela', en: 'en Venezuela', locale: 'es-VE', hemisphere: 'N',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'puentes', Bridge: 'Puentes', bridgeOne: 'puente', bridgeSlug: 'puentes',
  tz: ['America/Caracas'],
  law: 'Ley Orgánica del Trabajo, los Trabajadores y las Trabajadoras (LOTTT), art. 184, y Ley de Fiestas Nacionales',
  sources: [
    ['Gaceta Oficial de la República Bolivariana de Venezuela', 'http://www.gacetaoficial.gob.ve/'],
    ['LOTTT, art. 184: días feriados (Gaceta Oficial 6.076 Extraordinario, 7 de mayo de 2012)', 'http://www.gacetaoficial.gob.ve/storage/2012/6076-2012-05-07-EXTRAORDINARIA.pdf'],
    ['Decreto 5.276: 18 de marzo de 2026, día de júbilo nacional no laborable (Gaceta Oficial 6.998 Extraordinario)', 'http://www.gacetaoficial.gob.ve/storage/2026/6998-2026-03-17-EXTRAORDINARIA.pdf'],
  ],
  note: 'En Venezuela los feriados nacionales los fijan la LOTTT (art. 184) y la Ley de Fiestas Nacionales, y no se trasladan: si caen sábado o domingo, se pierden. El Gobierno puede declarar por decreto días no laborables adicionales. Los bancos cierran además en otras fechas religiosas que la Sudeban pasa a lunes (los "lunes bancarios"), pero esos días no son feriados para el resto de los trabajadores.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año. Es feriado nacional por la LOTTT.' },
    { id: 'carnaval-lunes', name: 'Carnaval (lunes)', type: 'feriado', on: fromEaster(-48), countdown: false, desc: 'Lunes previo al Miércoles de Ceniza. La LOTTT incluye el lunes y el martes de Carnaval entre los feriados.' },
    { id: 'carnaval', name: 'Carnaval (martes)', type: 'feriado', on: fromEaster(-47), desc: 'Martes previo al Miércoles de Ceniza. Con el lunes forma un fin de semana de cuatro días.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), desc: 'Recuerda la Última Cena de Jesús, en la Semana Santa. Depende de la fecha de Pascua.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Recuerda la muerte de Jesús en la cruz, en la Semana Santa. Depende de la fecha de Pascua.' },
    { id: 'declaracion-de-la-independencia', name: 'Declaración de la Independencia', short: '19 de Abril', type: 'feriado', on: fixed(4, 19), desc: 'Recuerda el 19 de abril de 1810, cuando el Cabildo de Caracas depuso al capitán general Vicente Emparan y formó una Junta Suprema: el inicio del proceso de independencia. Es fiesta nacional.' },
    { id: 'dia-del-trabajador', name: 'Día del Trabajador', type: 'feriado', on: fixed(5, 1), desc: 'Día Internacional de los Trabajadores, en recuerdo de la lucha obrera por la jornada de ocho horas.' },
    { id: 'batalla-de-carabobo', name: 'Batalla de Carabobo', type: 'feriado', on: fixed(6, 24), desc: 'Recuerda la victoria del ejército de Simón Bolívar en la sabana de Carabobo, el 24 de junio de 1821, decisiva para la independencia de Venezuela.' },
    { id: 'dia-de-la-independencia', name: 'Día de la Independencia', short: '5 de Julio', type: 'feriado', on: fixed(7, 5), desc: 'Recuerda la firma del Acta de la Declaración de Independencia por el Congreso, en Caracas, el 5 de julio de 1811.' },
    { id: 'natalicio-del-libertador', name: 'Natalicio del Libertador', type: 'feriado', on: fixed(7, 24), desc: 'Recuerda el nacimiento de Simón Bolívar, el Libertador, en Caracas, el 24 de julio de 1783.' },
    { id: 'dia-de-la-resistencia-indigena', name: 'Día de la Resistencia Indígena', type: 'feriado', on: fixed(10, 12), desc: 'Antes llamado Día de la Raza; desde el Decreto 2.028 de 2002 honra la lucha de los pueblos indígenas desde la llegada de Colón a América en 1492.' },
    { id: 'nochebuena', name: 'Nochebuena', type: 'feriado', on: fixed(12, 24), desc: 'Víspera de Navidad. Es feriado nacional por la LOTTT.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús.' },
    { id: 'fin-de-ano', name: 'Fin de Año', type: 'feriado', on: fixed(12, 31), desc: 'Último día del año. Es feriado nacional por la LOTTT.' },
  ],
  extras: {
    2026: [
      { id: 'jubilo-nacional-2026', name: 'Día de júbilo nacional', type: 'especial', date: '2026-03-18', desc: 'No laborable para los sectores público y privado en todo el país, para celebrar el título de Venezuela en el Clásico Mundial de Béisbol (Decreto 5.276, Gaceta Oficial 6.998 Extraordinario del 17 de marzo de 2026).' },
    ],
  },
  payday: { id: 'aguinaldo', name: 'los aguinaldos', title: 'Aguinaldos (utilidades)', deadline: [[12, 15]], text: 'Las empresas con fines de lucro deben pagar, dentro de los primeros 15 días de diciembre (o en la fecha que fije la convención colectiva), al menos 30 días de salario a cuenta de las utilidades del año (LOTTT, art. 132). Si las utilidades resultan mayores, la diferencia se paga dentro de los dos meses siguientes al cierre del ejercicio (art. 137).' },
};
