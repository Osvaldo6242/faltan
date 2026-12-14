// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Traslado de feriados en Ecuador: Código del Trabajo, art. 65, incisos 3.º y 4.º (y LOSEP,
// Disposición General Cuarta), según la Ley Orgánica Reformatoria publicada en el Registro
// Oficial Suplemento 906 del 20 de diciembre de 2016.
//  · martes → lunes anterior; miércoles o jueves → viernes de esa misma semana.
//    No se aplica al 1 de enero, al 25 de diciembre ni al martes de carnaval (fixedMidweek).
//  · sábado → viernes anterior; domingo → lunes siguiente. Este inciso no tiene excepciones,
//    por eso también mueve el 1 de enero y el 25 de diciembre (así se aplicó en 2021 y 2022).
function ecMove(s, fixedMidweek) {
  const w = D.weekday(s);
  if (w === 6) return addDays(s, -1);
  if (w === 0) return addDays(s, 1);
  if (fixedMidweek) return s;
  if (w === 2) return addDays(s, -1);
  if (w === 3 || w === 4) return addDays(s, 5 - w);
  return s;
}
const movable = (m, d) => (y) => ecMove(iso(y, m, d), false);
const weekendOnly = (m, d) => (y) => ecMove(iso(y, m, d), true);

// Feriados seguidos (2 y 3 de noviembre): Disposición General Primera de la misma ley.
// Devuelve [descanso por el día 2, descanso por el día 3].
function ecNovember(y) {
  const a = iso(y, 11, 2), b = iso(y, 11, 3);
  switch (D.weekday(a)) {
    case 2: return [a, addDays(a, -1)]; // martes-miércoles: el miércoles pasa al lunes anterior al martes
    case 3: return [addDays(a, 2), b]; // miércoles-jueves: el miércoles pasa al viernes siguiente
    case 5: return [a, addDays(a, -1)]; // viernes-sábado: el sábado pasa al jueves anterior al viernes
    case 6: return [addDays(a, -1), addDays(b, 1)]; // sábado-domingo: regla general (viernes 1 y lunes 4)
    case 0: return [addDays(b, 1), b]; // domingo-lunes: el domingo pasa al martes siguiente al lunes
    default: return [a, b]; // lunes-martes y jueves-viernes: no se trasladan
  }
}

const MOVE_RULE = 'Si cae martes se descansa el lunes anterior; si cae miércoles o jueves, el viernes de esa semana; si cae sábado o domingo, el viernes anterior o el lunes siguiente (Código del Trabajo, art. 65).';
const WEEKEND_RULE = 'Entre semana no se traslada. Si cae sábado o domingo, el descanso pasa al viernes anterior o al lunes siguiente (Código del Trabajo, art. 65).';
const NOV_RULE = 'El 2 y el 3 de noviembre siguen las reglas de feriados seguidos de la Ley Reformatoria de 2016: por ejemplo, si caen martes y miércoles se descansa lunes y martes.';
const SUSP = 'No es un feriado de ley: es una suspensión de la jornada de trabajo para los sectores público y privado en todo el país, y no se recupera.';

// ═══════════════════════════ ECUADOR ═══════════════════════════
module.exports = {
  pendingYear: { 2027: 'Falta el decreto anual con el cronograma de feriados 2027. El sábado 25 de diciembre de 2027 y el sábado 1 de enero de 2028 se trasladan, según la ley, a los viernes 24 y 31 de diciembre (como se hizo en 2021), pero el calendario del Viceministerio de Turismo deja la Navidad en el sábado 25. Además, el Gobierno suele decretar días de descanso extra durante el año: los agregaremos cuando se publiquen.' },
  code: 'ec', name: 'Ecuador', de: 'de Ecuador', en: 'en Ecuador', locale: 'es-EC', hemisphere: 'EQ',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'feriados largos', Bridge: 'Feriados largos', bridgeOne: 'feriado largo', bridgeSlug: 'feriados-largos',
  tz: ['America/Guayaquil', 'Pacific/Galapagos'],
  law: 'Código del Trabajo, art. 65, y Ley Orgánica Reformatoria a la LOSEP y al Código del Trabajo (R. O. Supl. 906, 2016)',
  sources: [
    ['Registro Oficial del Ecuador', 'https://www.registroficial.gob.ec/'],
    ['Asamblea Nacional: el Pleno aprueba la reforma de feriados (diciembre de 2016)', 'https://www.asambleanacional.gob.ec/es/node/47354'],
    ['Presidencia de la República (decretos ejecutivos 249, 354, 431 y 507 de 2026)', 'https://www.presidencia.gob.ec/'],
  ],
  note: 'Ecuador tiene 11 días de descanso obligatorio nacional. Desde 2016, el feriado que cae martes se pasa al lunes anterior, el de miércoles o jueves al viernes de esa semana, y el de sábado o domingo al viernes anterior o al lunes siguiente; el 1 de enero, el 25 de diciembre y el martes de Carnaval no se mueven entre semana. Además, el Presidente puede suspender la jornada laboral por decreto para alargar un feriado.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: weekendOnly(1, 1), base: fixed(1, 1), rule: WEEKEND_RULE, desc: 'Primer día del año. Es día de descanso obligatorio con remuneración completa.' },
    { id: 'carnaval-lunes', name: 'Carnaval (lunes)', type: 'feriado', on: fromEaster(-48), countdown: false, desc: 'Lunes previo al Miércoles de Ceniza. Es feriado nacional desde la reforma de 2016 y no se traslada.' },
    { id: 'carnaval', name: 'Carnaval (martes)', type: 'feriado', on: fromEaster(-47), desc: 'Martes previo al Miércoles de Ceniza. Junto con el lunes forma un fin de semana de cuatro días; no se traslada.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Recuerda la muerte de Jesús en la cruz, dentro de la Semana Santa. Depende de la fecha de Pascua. El Jueves Santo no es feriado.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: movable(5, 1), base: fixed(5, 1), rule: MOVE_RULE, desc: 'Día Internacional de los Trabajadores, en recuerdo de la lucha obrera por la jornada de ocho horas.' },
    { id: 'batalla-de-pichincha', name: 'Batalla de Pichincha', type: 'feriado', on: movable(5, 24), base: fixed(5, 24), rule: MOVE_RULE, desc: 'Recuerda la victoria de las tropas de Antonio José de Sucre en las faldas del volcán Pichincha, el 24 de mayo de 1822, que selló la independencia de Quito.' },
    { id: 'primer-grito-de-independencia', name: 'Primer Grito de Independencia', type: 'feriado', on: movable(8, 10), base: fixed(8, 10), rule: MOVE_RULE, desc: 'Recuerda el 10 de agosto de 1809, cuando un grupo de criollos de Quito formó la primera Junta de Gobierno autónoma frente a la Corona española.' },
    { id: 'independencia-de-guayaquil', name: 'Independencia de Guayaquil', type: 'feriado', on: movable(10, 9), base: fixed(10, 9), rule: MOVE_RULE, desc: 'Recuerda la proclamación de la independencia de Guayaquil el 9 de octubre de 1820.' },
    { id: 'dia-de-los-difuntos', name: 'Día de los Difuntos', type: 'feriado', on: (y) => ecNovember(y)[0], base: fixed(11, 2), rule: NOV_RULE, desc: 'Día para recordar a los seres queridos fallecidos. Es tradición visitar los cementerios y tomar colada morada con guaguas de pan.' },
    { id: 'independencia-de-cuenca', name: 'Independencia de Cuenca', type: 'feriado', on: (y) => ecNovember(y)[1], base: fixed(11, 3), rule: NOV_RULE, desc: 'Recuerda la proclamación de la independencia de Cuenca el 3 de noviembre de 1820. Es feriado nacional, no sólo en Cuenca.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: weekendOnly(12, 25), base: fixed(12, 25), rule: WEEKEND_RULE, desc: 'Celebración del nacimiento de Jesús. El 24 y el 31 de diciembre suelen ser laborables; cuando Navidad o Año Nuevo caen en sábado, el descanso pasa a esos viernes.' },
  ],
  extras: {
    2026: [
      { id: 'suspension-2-enero-2026', name: 'Descanso por decreto (2 de enero)', type: 'especial', date: '2026-01-02', desc: `Decreto Ejecutivo 249, para alargar el feriado de Año Nuevo del 1 al 4 de enero. ${SUSP}` },
      { id: 'suspension-30-abril-2026', name: 'Descanso por decreto (30 de abril)', type: 'especial', date: '2026-04-30', desc: `Decreto Ejecutivo 354, para alargar el feriado del Día del Trabajo del 30 de abril al 3 de mayo. ${SUSP}` },
      { id: 'suspension-26-junio-2026', name: 'Descanso por decreto (26 de junio)', type: 'especial', date: '2026-06-26', desc: `Decreto Ejecutivo 431, dictado tras la victoria de la selección ante Alemania en el Mundial 2026. ${SUSP}` },
      { id: 'suspension-20-noviembre-2026', name: 'Descanso por decreto (20 de noviembre)', type: 'especial', date: '2026-11-20', desc: `Decreto Ejecutivo 507, para facilitar la asistencia al Festival Internacional de Artes Vivas de Loja. ${SUSP}` },
    ],
  },
  payday: { id: 'decimo-tercero', slug: 'el-decimo-tercer-sueldo', name: 'el décimo tercer sueldo', title: 'Décimo tercer sueldo', deadline: [[12, 24]], text: 'El décimo tercer sueldo o bono navideño equivale a la doceava parte de lo que ganaste en el año. Si lo cobras acumulado, la fecha límite de pago es el 24 de diciembre; si pediste recibirlo cada mes, ya llega con tu sueldo (Código del Trabajo, art. 111). El décimo cuarto es otro pago: hasta el 15 de marzo en la Costa y Galápagos, y hasta el 15 de agosto en la Sierra y la Amazonía (art. 113).' },
};
