// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// ═══════════════════════════ CHILE ═══════════════════════════
module.exports = {
  code: 'cl', name: 'Chile', de: 'de Chile', en: 'en Chile', locale: 'es-CL', hemisphere: 'S',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Santiago', 'America/Punta_Arenas', 'Pacific/Easter'],
  law: 'Leyes de feriados (Ley 19.668, Ley 20.299, Ley 21.357 y otras)',
  sources: [
    ['Leyes de feriados (Biblioteca del Congreso Nacional)', 'https://www.bcn.cl/leychile/consulta/listado_n_sel?comp=&agr=2&_grupo_aporte=&sub=1151'],
    ['Feriados 2026 (gob.cl)', 'https://www.gob.cl/noticias/feriados-2026-revisa-cuantos-habra-y-cuales-son-irrenunciables/'],
    ['Dirección del Trabajo', 'https://www.dt.gob.cl/'],
  ],
  note: 'Algunos feriados chilenos se trasladan al lunes más cercano (San Pedro y San Pablo, Encuentro de Dos Mundos) y el Día de las Iglesias Evangélicas se mueve a viernes. El 1 de mayo, 18 y 19 de septiembre, 25 de diciembre y 1 de enero son feriados irrenunciables para el comercio.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Feriado irrenunciable.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Feriado de Semana Santa.' },
    { id: 'sabado-santo', name: 'Sábado Santo', type: 'feriado', on: fromEaster(-1), desc: 'Feriado de Semana Santa.' },
    { id: 'dia-del-trabajo', name: 'Día Nacional del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Feriado irrenunciable.' },
    { id: 'glorias-navales', name: 'Día de las Glorias Navales', type: 'feriado', on: fixed(5, 21), desc: 'Recuerda el Combate Naval de Iquique (1879) y al capitán Arturo Prat.' },
    { id: 'pueblos-indigenas', name: 'Día Nacional de los Pueblos Indígenas', type: 'feriado', on: juneSolsticeChile, rule: 'Se celebra el día del solsticio de invierno (20 o 21 de junio).', desc: 'Coincide con el año nuevo de varios pueblos originarios (We Tripantu, Inti Raymi, Machaq Mara). Es feriado desde 2021.' },
    { id: 'san-pedro-y-san-pablo', name: 'San Pedro y San Pablo', type: 'feriado', on: (y) => clMove(iso(y, 6, 29)), base: fixed(6, 29), rule: 'Si cae entre martes y jueves pasa al lunes de esa semana; si cae viernes, al lunes siguiente.', desc: 'Fiesta de los apóstoles Pedro y Pablo.' },
    { id: 'virgen-del-carmen', name: 'Día de la Virgen del Carmen', type: 'feriado', on: fixed(7, 16), desc: 'Fiesta de la patrona de Chile.' },
    { id: 'asuncion-de-la-virgen', name: 'Asunción de la Virgen', type: 'feriado', on: fixed(8, 15), desc: 'Feriado religioso.' },
    { id: 'independencia-nacional', name: 'Independencia Nacional', type: 'feriado', on: fixed(9, 18), desc: 'Recuerda la Primera Junta Nacional de Gobierno, el 18 de septiembre de 1810. Es el corazón de las Fiestas Patrias. Feriado irrenunciable.' },
    { id: 'fiestas-patrias-17', name: 'Feriado adicional de Fiestas Patrias (17 de septiembre)', type: 'feriado', on: fixed(9, 17), when: (y) => [1, 5].includes(D.weekday(iso(y, 9, 17))), countdown: false, desc: 'El 17 de septiembre es feriado cuando cae lunes (el 18 es martes, Ley 20.215) o viernes (el 18 y 19 caen en fin de semana, Ley 20.983), para alargar las Fiestas Patrias.' },
    { id: 'glorias-del-ejercito', name: 'Día de las Glorias del Ejército', type: 'feriado', on: fixed(9, 19), desc: 'Segundo día de las Fiestas Patrias. Feriado irrenunciable.' },
    { id: 'fiestas-patrias-20', name: 'Fiestas Patrias (20 de septiembre)', type: 'feriado', on: fixed(9, 20), when: (y) => D.weekday(iso(y, 9, 20)) === 5, countdown: false, desc: 'Es feriado sólo cuando cae en viernes (el 19 cae en jueves), para formar un fin de semana largo de Fiestas Patrias.' },
    { id: 'encuentro-de-dos-mundos', name: 'Encuentro de Dos Mundos', type: 'feriado', on: (y) => clMove(iso(y, 10, 12)), base: fixed(10, 12), rule: 'Si cae entre martes y jueves pasa al lunes de esa semana; si cae viernes, al lunes siguiente.', desc: 'Recuerda el encuentro entre Europa y América iniciado el 12 de octubre de 1492.' },
    { id: 'iglesias-evangelicas', name: 'Día de las Iglesias Evangélicas y Protestantes', type: 'feriado', on: (y) => clEvangelical(iso(y, 10, 31)), base: fixed(10, 31), rule: 'Si cae martes pasa al viernes anterior; si cae miércoles, al viernes siguiente.', desc: 'Recuerda el inicio de la Reforma Protestante en 1517.' },
    { id: 'todos-los-santos', name: 'Día de Todos los Santos', type: 'feriado', on: fixed(11, 1), desc: 'Feriado religioso.' },
    { id: 'inmaculada-concepcion', name: 'Inmaculada Concepción', type: 'feriado', on: fixed(12, 8), desc: 'Feriado religioso.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Feriado irrenunciable.' },
  ],
  extras: {},
  payday: null,
};
