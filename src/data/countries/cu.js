// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Cuba: Código de Trabajo, Ley 189/2026 (Gaceta Oficial 78 Ordinaria, 18-IX-2026, GOC-2026-540-O78),
// vigente siete días después de publicada (25-IX-2026). Repite sin cambios las fechas de la Ley 116/2013
// (Gaceta Oficial 29 Extraordinaria, 17-VI-2014, arts. 94 a 100), que regía antes.
//  · Art. 232: días de conmemoración nacional (1 ene, 1 may, 26 jul y 10 oct) y días feriados (2 ene, 25 y 27 jul, 25 y 31 dic).
//  · Art. 233: si el 1 de mayo o el 10 de octubre caen domingo, el descanso dominical pasa al lunes siguiente.
//    El 1 de enero, el 26 de julio y los días feriados no se trasladan.
//  · Art. 234.3: el Viernes Santo es cada año un día de receso laboral adicional retribuido.
//  · Art. 231: días de conmemoración oficial (28 de enero, etc.): se trabaja con normalidad.
const sundayToMonday = (m, d) => (y) => { const s = iso(y, m, d); return D.weekday(s) === 0 ? addDays(s, 1) : s; };
const MOVE_RULE = 'Si cae domingo, el descanso pasa al lunes siguiente (Código de Trabajo, art. 233). Si cae sábado, no se traslada.';
const NO_MOVE = 'No se traslada: si cae sábado o domingo, no se recupera (Código de Trabajo, art. 233).';

// ═══════════════════════════ CUBA ═══════════════════════════
module.exports = {
  code: 'cu', name: 'Cuba', de: 'de Cuba', en: 'en Cuba', locale: 'es-CU', hemisphere: 'N',
  word: 'días feriados', Word: 'Días feriados', slug: 'dias-feriados', one: 'día feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Havana'],
  law: 'Código de Trabajo, Ley 189/2026, arts. 231 a 237 (antes, Ley 116/2013, arts. 94 a 100)',
  sources: [
    ['Ley 189/2026, Código de Trabajo, arts. 231 a 237 (Gaceta Oficial 78 Ordinaria, 18 de septiembre de 2026, PDF)', 'https://www.gacetaoficial.gob.cu/sites/default/files/goc-2026-o78.pdf'],
    ['Gaceta Oficial de la República de Cuba', 'https://www.gacetaoficial.gob.cu/es'],
    ['Ley 116/2013, Código de Trabajo anterior, arts. 94 a 100 (Ministerio de Trabajo y Seguridad Social, PDF)', 'https://www.mtss.gob.cu/descargas/codigo-de-trabajo'],
  ],
  note: 'En Cuba la ley distingue los días de conmemoración nacional (1 de enero, 1 de mayo, 26 de julio y 10 de octubre) de los días feriados (2 de enero, 25 y 27 de julio, 25 y 31 de diciembre). En todos se detiene el trabajo y se cobra el salario. El Viernes Santo es, además, un día de receso laboral retribuido. Sólo el 1 de mayo y el 10 de octubre pasan al lunes si caen domingo; los demás no se trasladan. Quien tiene que trabajar un día de conmemoración nacional o feriado cobra doble o, si lo pide, el pago normal y otro día de descanso. El Gobierno puede declarar días de receso extra para una actividad, una provincia o todo el país. Desde el 25 de septiembre de 2026 rige el nuevo Código de Trabajo (Ley 189), que mantuvo las mismas fechas.',
  // Respuesta a "¿Qué pasa si trabajo un feriado?" (la usa build.js).
  work: 'Si tu actividad no puede parar o el día se habilitó como laborable, cobras el doble del salario por las horas trabajadas; si lo pides, puedes acordar con el empleador el pago sencillo más otro día de descanso pagado (Código de Trabajo, art. 237). En Viernes Santo, quien trabaja cobra su salario normal.',
  holidays: [
    { id: 'aniversario-de-la-revolucion', name: 'Aniversario de la Revolución', type: 'feriado', on: fixed(1, 1), rule: 'No se traslada. Si cae domingo, el descanso no pasa al lunes porque el 2 de enero también es feriado (Código de Trabajo, art. 233).', desc: 'Día de conmemoración nacional y primer día del año. Recuerda el triunfo de la Revolución, el 1 de enero de 1959. Se descansa con salario.' },
    { id: 'feriado-2-de-enero', name: 'Feriado del 2 de enero', short: '2 de enero', type: 'feriado', on: fixed(1, 2), rule: NO_MOVE, desc: 'Día feriado por ley que alarga el descanso de Año Nuevo y del aniversario de la Revolución. Se descansa con salario.' },
    { id: 'natalicio-de-jose-marti', name: 'Natalicio de José Martí', type: 'observancia', on: fixed(1, 28), desc: 'Día de conmemoración oficial: recuerda el nacimiento del Héroe Nacional, en La Habana, el 28 de enero de 1853. Hay actos en escuelas y centros de trabajo, pero es un día laborable normal.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), rule: 'Cambia cada año: es el viernes anterior al Domingo de Resurrección.', desc: 'Recuerda la muerte de Jesús en la cruz. La ley lo llama día de receso laboral retribuido: se detiene el trabajo y se paga el salario básico, salvo en los servicios que no pueden parar (Código de Trabajo, art. 234).' },
    { id: 'dia-de-los-trabajadores', name: 'Día Internacional de los Trabajadores', short: 'Primero de Mayo', type: 'feriado', on: sundayToMonday(5, 1), base: fixed(5, 1), rule: MOVE_RULE, desc: 'Día de conmemoración nacional en homenaje a los trabajadores. Se descansa con salario.' },
    { id: 'feriado-25-de-julio', name: 'Feriado del 25 de julio', short: '25 de julio', type: 'feriado', on: fixed(7, 25), countdown: false, rule: NO_MOVE, desc: 'Día feriado por ley, víspera del Día de la Rebeldía Nacional. Se descansa con salario.' },
    { id: 'dia-de-la-rebeldia-nacional', name: 'Día de la Rebeldía Nacional', short: '26 de Julio', type: 'feriado', on: fixed(7, 26), rule: 'No se traslada. Si cae domingo, el descanso no pasa al lunes porque el 25 y el 27 de julio también son feriados (Código de Trabajo, art. 233).', desc: 'Día de conmemoración nacional. Recuerda el asalto a los cuarteles Moncada, en Santiago de Cuba, y Carlos Manuel de Céspedes, en Bayamo, el 26 de julio de 1953. Con el 25 y el 27 forma tres días seguidos de descanso.' },
    { id: 'feriado-27-de-julio', name: 'Feriado del 27 de julio', short: '27 de julio', type: 'feriado', on: fixed(7, 27), countdown: false, rule: NO_MOVE, desc: 'Día feriado por ley, al día siguiente del Día de la Rebeldía Nacional. Se descansa con salario.' },
    { id: 'inicio-de-las-guerras-de-independencia', name: 'Inicio de las Guerras de Independencia', short: '10 de Octubre', type: 'feriado', on: sundayToMonday(10, 10), base: fixed(10, 10), rule: MOVE_RULE, desc: 'Día de conmemoración nacional. Recuerda el 10 de octubre de 1868, cuando Carlos Manuel de Céspedes liberó a sus esclavos en el ingenio La Demajagua y comenzó la Guerra de los Diez Años.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), rule: NO_MOVE, desc: 'Día feriado por ley. Celebra el nacimiento de Jesús.' },
    { id: 'fin-de-ano', name: 'Fin de Año', type: 'feriado', on: fixed(12, 31), rule: NO_MOVE, desc: 'Día feriado por ley: el último día del año. Con el 1 y el 2 de enero forma varios días seguidos de descanso.' },
  ],
  extras: {},
  // En Cuba no hay aguinaldo ni bono de Navidad obligatorio por ley.
  payday: null,
};
