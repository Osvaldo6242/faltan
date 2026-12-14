// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// ═══════════════════════════ ARGENTINA ═══════════════════════════
module.exports = {
  pendingYear: { 2027: 'Los días no laborables con fines turísticos de 2027 todavía no se publicaron. Los agregaremos en cuanto salga la resolución oficial.' },
  code: 'ar', name: 'Argentina', de: 'de Argentina', en: 'en Argentina', locale: 'es-AR', hemisphere: 'S',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Argentina/Buenos_Aires', 'America/Argentina/Cordoba', 'America/Argentina/Salta', 'America/Argentina/Jujuy', 'America/Argentina/Tucuman', 'America/Argentina/Catamarca', 'America/Argentina/La_Rioja', 'America/Argentina/San_Juan', 'America/Argentina/Mendoza', 'America/Argentina/San_Luis', 'America/Argentina/Rio_Gallegos', 'America/Argentina/Ushuaia', 'America/Buenos_Aires'],
  law: 'Ley 27.399 de feriados nacionales y días no laborables',
  sources: [
    ['Feriados nacionales (argentina.gob.ar)', 'https://www.argentina.gob.ar/feriados'],
    ['Ley 27.399 de feriados nacionales', 'https://www.argentina.gob.ar/normativa/nacional/ley-27399-281835/texto'],
    ['Decreto 614/2025 (traslado de feriados que caen en fin de semana)', 'https://www.argentina.gob.ar/normativa/nacional/norma-416911/texto'],
    ['Resolución JGM 164/2025 (días turísticos 2026)', 'https://www.argentina.gob.ar/normativa/nacional/421799/texto'],
    ['DNU 1103/2026 (feriado por la visita del Papa)', 'https://www.argentina.gob.ar/normativa/nacional/norma-430580/texto'],
  ],
  note: 'Los feriados inamovibles se cumplen siempre en su fecha. Los trasladables que caen martes o miércoles pasan al lunes anterior, y los que caen jueves o viernes pasan al lunes siguiente. Desde el Decreto 614/2025, la Jefatura de Gabinete también puede pasar al viernes anterior o al lunes siguiente un feriado trasladable que cae en fin de semana. Además, cada año se fijan hasta tres días no laborables con fines turísticos.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Feriado inamovible.' },
    { id: 'carnaval-lunes', name: 'Carnaval (lunes)', type: 'feriado', on: fromEaster(-48), countdown: false, desc: 'Lunes de Carnaval, previo al Miércoles de Ceniza. Feriado inamovible.' },
    { id: 'carnaval', name: 'Carnaval (martes)', type: 'feriado', on: fromEaster(-47), desc: 'Martes de Carnaval, previo al Miércoles de Ceniza. Feriado inamovible.' },
    { id: 'dia-de-la-memoria', name: 'Día Nacional de la Memoria por la Verdad y la Justicia', short: 'Día de la Memoria', type: 'feriado', on: fixed(3, 24), desc: 'Recuerda a las víctimas de la última dictadura cívico-militar, iniciada con el golpe de Estado del 24 de marzo de 1976. Feriado inamovible.' },
    { id: 'malvinas', name: 'Día del Veterano y de los Caídos en la Guerra de Malvinas', short: 'Día de Malvinas', type: 'feriado', on: fixed(4, 2), desc: 'Homenaje a los veteranos y caídos en la Guerra de Malvinas de 1982. Feriado inamovible.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'no-laborable', on: fromEaster(-3), desc: 'Día no laborable: cada empleador decide si se trabaja. Para la administración pública es día de descanso.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Feriado inamovible de Semana Santa.' },
    { id: 'dia-del-trabajador', name: 'Día del Trabajador', type: 'feriado', on: fixed(5, 1), desc: 'Feriado inamovible.' },
    { id: 'revolucion-de-mayo', name: 'Día de la Revolución de Mayo', type: 'feriado', on: fixed(5, 25), desc: 'Recuerda la formación del Primer Gobierno Patrio el 25 de mayo de 1810. Feriado inamovible.' },
    { id: 'guemes', name: 'Paso a la Inmortalidad del Gral. Martín Miguel de Güemes', short: 'Día de Güemes', type: 'feriado', on: (y) => arMove(iso(y, 6, 17)), base: fixed(6, 17), rule: 'Feriado trasladable: puede moverse a un lunes.', desc: 'Homenaje a Martín Miguel de Güemes, héroe de la guerra de independencia en el norte, fallecido el 17 de junio de 1821.' },
    { id: 'dia-de-la-bandera', name: 'Paso a la Inmortalidad del Gral. Manuel Belgrano', short: 'Día de la Bandera', type: 'feriado', on: fixed(6, 20), desc: 'Día de la Bandera: homenaje a Manuel Belgrano, su creador, fallecido el 20 de junio de 1820. Feriado inamovible.' },
    { id: 'dia-de-la-independencia', name: 'Día de la Independencia', type: 'feriado', on: fixed(7, 9), desc: 'Recuerda la declaración de la Independencia en San Miguel de Tucumán, el 9 de julio de 1816. Feriado inamovible.' },
    { id: 'san-martin', name: 'Paso a la Inmortalidad del Gral. José de San Martín', short: 'Día de San Martín', type: 'feriado', on: (y) => arMove(iso(y, 8, 17)), base: fixed(8, 17), rule: 'Feriado trasladable: puede moverse a un lunes.', desc: 'Homenaje al Libertador José de San Martín, fallecido el 17 de agosto de 1850.' },
    { id: 'diversidad-cultural', name: 'Día del Respeto a la Diversidad Cultural', type: 'feriado', on: (y) => arMove(iso(y, 10, 12)), base: fixed(10, 12), rule: 'Feriado trasladable: puede moverse a un lunes.', desc: 'Antes llamado Día de la Raza, invita a reflexionar sobre la diversidad cultural de América.' },
    { id: 'soberania-nacional', name: 'Día de la Soberanía Nacional', type: 'feriado', on: (y) => arMove(iso(y, 11, 20)), base: fixed(11, 20), rule: 'Feriado trasladable: puede moverse a un lunes.', desc: 'Recuerda la Vuelta de Obligado (20 de noviembre de 1845), combate contra la flota anglo-francesa en el río Paraná.', pending: { 2027: 'En 2027 cae sábado. Por el Decreto 614/2025 la Jefatura de Gabinete podría pasarlo al viernes 19 o al lunes 22 de noviembre; todavía no hay resolución.' } },
    { id: 'inmaculada-concepcion', name: 'Inmaculada Concepción de María', type: 'feriado', on: fixed(12, 8), desc: 'Feriado inamovible.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Feriado inamovible.' },
  ],
  extras: {
    2026: [
      { id: 'turistico-marzo-2026', name: 'Día no laborable con fines turísticos', type: 'puente', date: '2026-03-23', desc: 'Día no laborable con fines turísticos (Resolución JGM 164/2025). En el sector privado lo decide cada empleador.' },
      { id: 'turistico-julio-2026', name: 'Día no laborable con fines turísticos', type: 'puente', date: '2026-07-10', desc: 'Día no laborable con fines turísticos (Resolución JGM 164/2025). En el sector privado lo decide cada empleador.' },
      { id: 'visita-del-papa', name: 'Visita de Su Santidad el Papa León XIV', type: 'especial', date: '2026-11-09', desc: 'Feriado nacional por única vez (DNU 1103/2026). También fue feriado el 10 de noviembre sólo en Córdoba y CABA, y el 11 sólo en la Provincia de Buenos Aires.' },
      { id: 'turistico-diciembre-2026', name: 'Día no laborable con fines turísticos', type: 'puente', date: '2026-12-07', desc: 'Día no laborable con fines turísticos (Resolución JGM 164/2025). Con el feriado del martes 8 arma un fin de semana largo de cuatro días.' },
    ],
  },
  payday: { id: 'aguinaldo', name: 'el aguinaldo', title: 'Aguinaldo (SAC)', deadline: [[6, 30], [12, 18]], text: 'El Sueldo Anual Complementario se paga en dos cuotas: la primera hasta el 30 de junio y la segunda hasta el 18 de diciembre. Cada cuota es el 50% de la mejor remuneración mensual del semestre.' },
};
