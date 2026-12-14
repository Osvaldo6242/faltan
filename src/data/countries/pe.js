// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// ═══════════════════════════ PERÚ ═══════════════════════════
module.exports = {
  code: 'pe', name: 'Perú', de: 'del Perú', en: 'en el Perú', locale: 'es-PE', hemisphere: 'S',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'feriados largos', Bridge: 'Feriados largos', bridgeOne: 'feriado largo', bridgeSlug: 'feriados-largos',
  tz: ['America/Lima'],
  law: 'Decreto Legislativo 713 y leyes que incorporan nuevos feriados',
  sources: [
    ['Feriados en el Perú (gob.pe)', 'https://www.gob.pe/feriados'],
    ['Diario Oficial El Peruano', 'https://busquedas.elperuano.pe/'],
    ['Ministerio de Trabajo y Promoción del Empleo', 'https://www.gob.pe/mtpe'],
  ],
  note: 'En el Perú los feriados no se trasladan: se descansan en su fecha. Aparte, el Gobierno suele declarar días no laborables para el sector público, que se compensan con horas de trabajo; en el sector privado sólo aplican si hay acuerdo con el empleador. En diciembre de 2026 el Ejecutivo anunció un proyecto para pasar a lunes algunos feriados desde 2027: si se aprueba, actualizaremos las fechas.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Feriado nacional.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), desc: 'Feriado nacional de Semana Santa.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Feriado nacional de Semana Santa.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Feriado nacional.' },
    { id: 'batalla-de-arica', name: 'Batalla de Arica y Día de la Bandera', type: 'feriado', on: fixed(6, 7), desc: 'Recuerda la Batalla de Arica (1880) y el sacrificio del coronel Francisco Bolognesi.' },
    { id: 'san-pedro-y-san-pablo', name: 'San Pedro y San Pablo', type: 'feriado', on: fixed(6, 29), desc: 'Fiesta de los apóstoles Pedro y Pablo; Día del Pescador.' },
    { id: 'fuerza-aerea', name: 'Día de la Fuerza Aérea del Perú', type: 'feriado', on: fixed(7, 23), desc: 'Homenaje al capitán FAP José Abelardo Quiñones, héroe nacional fallecido el 23 de julio de 1941.' },
    { id: 'fiestas-patrias', name: 'Fiestas Patrias – Día de la Independencia', short: 'Fiestas Patrias', type: 'feriado', on: fixed(7, 28), desc: 'Recuerda la proclamación de la Independencia por José de San Martín en Lima, el 28 de julio de 1821.' },
    { id: 'fiestas-patrias-29', name: 'Fiestas Patrias – Día de la Gran Parada Militar', short: 'Gran Parada Militar', type: 'feriado', on: fixed(7, 29), countdown: false, desc: 'Segundo día de Fiestas Patrias, con la Gran Parada y Desfile Cívico Militar.' },
    { id: 'batalla-de-junin', name: 'Batalla de Junín', type: 'feriado', on: fixed(8, 6), desc: 'Recuerda la victoria patriota en la Pampa de Junín el 6 de agosto de 1824.' },
    { id: 'santa-rosa-de-lima', name: 'Santa Rosa de Lima', type: 'feriado', on: fixed(8, 30), desc: 'Fiesta de Santa Rosa de Lima, patrona de Lima, de América y de Filipinas.' },
    { id: 'combate-de-angamos', name: 'Combate de Angamos', type: 'feriado', on: fixed(10, 8), desc: 'Recuerda al almirante Miguel Grau, caído en el Combate de Angamos el 8 de octubre de 1879.' },
    { id: 'todos-los-santos', name: 'Día de Todos los Santos', type: 'feriado', on: fixed(11, 1), desc: 'Feriado nacional.' },
    { id: 'inmaculada-concepcion', name: 'Inmaculada Concepción', type: 'feriado', on: fixed(12, 8), desc: 'Feriado nacional.' },
    { id: 'batalla-de-ayacucho', name: 'Batalla de Ayacucho', type: 'feriado', on: fixed(12, 9), desc: 'Recuerda la batalla del 9 de diciembre de 1824 que selló la independencia de Sudamérica.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Feriado nacional.' },
  ],
  extras: {
    2026: [
      { id: 'no-laborable-2-enero-2026', name: 'Día no laborable (sector público)', type: 'no-laborable', date: '2026-01-02', desc: 'Día no laborable para el sector público (DS 042-2025-PCM). En el sector privado, sólo con acuerdo del empleador.' },
      { id: 'no-laborable-27-julio-2026', name: 'Día no laborable (sector público)', type: 'no-laborable', date: '2026-07-27', desc: 'Día no laborable para el sector público (DS 075-2026-PCM), víspera de Fiestas Patrias.' },
    ],
  },
  payday: { id: 'gratificacion', name: 'la gratificación', title: 'Gratificación', deadline: [[7, 15], [12, 15]], text: 'Las gratificaciones de Fiestas Patrias y Navidad equivalen a un sueldo cada una (o la parte proporcional) y se pagan en la primera quincena de julio y de diciembre, es decir, a más tardar el 15 (Ley 27735).' },
};
