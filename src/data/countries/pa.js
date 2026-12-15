// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Panamá, Código de Trabajo (Decreto de Gabinete 252 de 1971):
//  · Art. 46 (texto de la Ley 28 de 2015, más el 20 de diciembre que agregó la Ley 291 de 2022):
//    fiesta nacional: 1 de enero, martes de Carnaval, 1 de mayo, 3, 5, 10 y 28 de noviembre, 8 y 25 de
//    diciembre y el día de la toma de posesión presidencial; duelo nacional: 9 de enero, Viernes Santo y
//    20 de diciembre; duelo sólo en Changuinola: 8 de julio.
//  · Art. 47 (Ley 28 de 2015): si uno de esos días cae en domingo, el lunes siguiente es de descanso.
//  · La Ley 28 de 2015 quitó el traslado automático del 28 de noviembre (Ley 70 de 2007) y los
//    "días puente": desde 2015 sólo se mueve lo que cae en domingo.
//  · Otros días libres (por ejemplo, el 4 de noviembre) salen por decreto ejecutivo cada año.
const SUNDAY_RULE = 'Si cae en domingo, se descansa el lunes siguiente (Código de Trabajo, art. 47).';
const paSunday = (m, d) => (y) => { const s = iso(y, m, d); return D.weekday(s) === 0 ? addDays(s, 1) : s; };
const PAID = 'Si se trabaja, se paga con recargo del 150 %.';

// ═══════════════════════════ PANAMÁ ═══════════════════════════
module.exports = {
  pendingYear: {
    2027: 'El 4 de noviembre (Día de los Símbolos Patrios) no es feriado por ley. En 2025 y 2026 el Gobierno lo declaró libre para las oficinas públicas por decreto; para 2027 todavía no hay decreto. También pueden salir decretos de cierre parcial (Jueves Santo, 2 de noviembre, 24 y 31 de diciembre) que no aparecen aquí hasta que se publiquen.',
  },
  code: 'pa', name: 'Panamá', de: 'de Panamá', en: 'en Panamá', locale: 'es-PA', hemisphere: 'N',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'puentes', Bridge: 'Puentes', bridgeOne: 'puente', bridgeSlug: 'puentes',
  tz: ['America/Panama'],
  law: 'Código de Trabajo (Decreto de Gabinete 252 de 1971), artículos 46 a 49, reformados por la Ley 28 de 2015 y la Ley 291 de 2022',
  sources: [
    ['Ley 28 de 2015, nuevos arts. 46 y 47 del Código de Trabajo (Gaceta Oficial 27772-A, en Legispan)', 'https://s3-legispan.asamblea.gob.pa/legispan/NORMAS/2010/2015/LEY/Administrador%20Legispan_27772-A_2015_5_4_ASAMBLEA%20NACIONAL_28.pdf'],
    ['Ley 291 de 2022, 20 de diciembre día de duelo nacional (Gaceta Oficial 29507-B, en Legispan)', 'https://s3-legispan.asamblea.gob.pa/legispan/NORMAS/2020/2022/LEY/Administrador%20Legispan_29507-B_2022_3_31_ASAMBLEA%20NACIONAL_291/law.pdf'],
    ['Decreto Ejecutivo 27 de 2026: 4 de noviembre libre en oficinas públicas (Gaceta Oficial 30635-B)', 'https://www.gacetaoficial.gob.pa/storage/gacetas/2026/10/30635_B/105806.pdf'],
    ['Decreto de Gabinete 221 de 1971, décimo tercer mes (Gaceta Oficial 16989, en Legispan)', 'https://s3-legispan.asamblea.gob.pa/legispan/NORMAS/1970/1971/DECRETO%20DE%20GABINETE/Administrador%20Legispan_16989_1971_12_1_JUNTA%20PROVISIONAL%20DE%20GOBIERNO_221.pdf'],
    ['Ley 52 de 1974, décimo tercer mes del sector público (en Legispan)', 'https://s3-legispan.asamblea.gob.pa/legispan/NORMAS/1970/1974/LEY/Administrador%20Legispan_17617_1974_6_18_CONSEJO%20NACIONAL%20DE%20LEGISLACION_52.pdf'],
  ],
  note: 'En Panamá hay 12 días de descanso obligatorio en todo el país (Código de Trabajo, art. 46): 9 de fiesta nacional y 3 de duelo nacional (9 de enero, Viernes Santo y 20 de diciembre). Si uno cae en domingo, se descansa el lunes siguiente; si cae en sábado, no se mueve. Quien trabaja un feriado cobra un recargo del 150 %. El Gobierno puede dar días libres extra por decreto, casi siempre sólo para las oficinas públicas. El 8 de julio es día de duelo sólo en el distrito de Changuinola, y el día en que asume un nuevo presidente (el próximo, el 1 de julio de 2029) también es feriado.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: paSunday(1, 1), base: fixed(1, 1), rule: SUNDAY_RULE, desc: `Primer día del año. Fiesta nacional. ${PAID}` },
    { id: 'dia-de-los-martires', name: 'Día de los Mártires', type: 'feriado', on: paSunday(1, 9), base: fixed(1, 9), rule: SUNDAY_RULE, desc: 'Día de duelo nacional: recuerda a los estudiantes y civiles que murieron el 9 de enero de 1964 en la lucha por la soberanía sobre la Zona del Canal.' },
    { id: 'martes-de-carnaval', name: 'Martes de Carnaval', short: 'Carnaval', type: 'feriado', on: fromEaster(-47), desc: 'Último día del Carnaval, la víspera del Miércoles de Ceniza. Es el único día de Carnaval que es feriado por ley; el lunes no lo es.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Día de duelo nacional por la muerte de Jesús. Depende de la fecha de Pascua. El Jueves Santo no es feriado.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: paSunday(5, 1), base: fixed(5, 1), rule: SUNDAY_RULE, desc: `Día Internacional de las Personas Trabajadoras. Fiesta nacional. ${PAID}` },
    { id: 'separacion-de-colombia', name: 'Separación de Panamá de Colombia', short: 'Separación de Colombia', type: 'feriado', on: paSunday(11, 3), base: fixed(11, 3), rule: SUNDAY_RULE, desc: 'Fiesta patria: recuerda el 3 de noviembre de 1903, cuando Panamá se separó de Colombia. Hay desfiles en todo el país.' },
    { id: 'dia-de-colon', name: 'Consolidación de la Separación (Día de Colón)', short: 'Día de Colón', type: 'feriado', on: paSunday(11, 5), base: fixed(11, 5), rule: SUNDAY_RULE, desc: 'Fiesta patria: recuerda el 5 de noviembre de 1903 en la ciudad de Colón, cuando se consolidó la separación. La ciudad celebra con desfiles.' },
    { id: 'grito-de-la-villa', name: 'Primer Grito de Independencia de La Villa de Los Santos', short: 'Grito de La Villa', type: 'feriado', on: paSunday(11, 10), base: fixed(11, 10), rule: SUNDAY_RULE, desc: 'Fiesta patria: recuerda el 10 de noviembre de 1821, cuando La Villa de Los Santos pidió primero la independencia de España.' },
    { id: 'independencia-de-espana', name: 'Independencia de Panamá de España', short: 'Independencia de España', type: 'feriado', on: paSunday(11, 28), base: fixed(11, 28), rule: SUNDAY_RULE, desc: 'Fiesta patria: recuerda el 28 de noviembre de 1821, cuando Panamá se independizó de España.' },
    { id: 'dia-de-las-madres', name: 'Día de las Madres', type: 'feriado', on: paSunday(12, 8), base: fixed(12, 8), rule: SUNDAY_RULE, desc: 'Fiesta nacional para honrar a las madres; coincide con la Inmaculada Concepción. Es feriado desde la Ley 69 de 1930.' },
    { id: 'duelo-20-de-diciembre', name: 'Día de Duelo Nacional por la invasión', short: 'Duelo nacional por la invasión', type: 'feriado', from: 2022, on: paSunday(12, 20), base: fixed(12, 20), rule: SUNDAY_RULE, desc: 'Recuerda a las víctimas de la invasión de Estados Unidos del 20 de diciembre de 1989. Es día de descanso desde la Ley 291 de 2022, que además prohíbe ese día la venta de alcohol y la música en lugares públicos.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: paSunday(12, 25), base: fixed(12, 25), rule: SUNDAY_RULE, desc: `Celebración del nacimiento de Jesús. Fiesta nacional. ${PAID}` },
  ],
  // Respuesta a "¿Qué pasa si trabajo un feriado?" (la usa build.js).
  work: 'Si trabajas un día de fiesta o de duelo nacional, ese día se paga con un recargo del 150% sobre el salario ordinario (Código de Trabajo, art. 49).',
  extras: {
    2026: [
      { id: 'dia-de-los-simbolos-patrios', name: 'Día de los Símbolos Patrios', short: 'Símbolos Patrios', type: 'no-laborable', date: '2026-11-04', desc: 'Libre en las oficinas públicas nacionales y municipales por el Decreto Ejecutivo 27 de 2026. No es feriado por ley: en el sector privado decide el empleador.' },
    ],
  },
  payday: { id: 'decimo-tercer-mes', slug: 'el-decimo-tercer-mes', name: 'el décimo tercer mes', title: 'Décimo tercer mes', deadline: [[4, 15], [8, 15], [12, 15]], text: 'El décimo tercer mes equivale a un día de salario por cada 11 días trabajados. Se paga en tres partidas, a más tardar el 15 de abril, el 15 de agosto y el 15 de diciembre. Lo creó el Decreto de Gabinete 221 de 1971; la Ley 52 de 1974 fija esas tres fechas para el sector público.' },
};
