// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// ═══════════════════════════ ESPAÑA ═══════════════════════════
module.exports = {
  code: 'es', name: 'España', de: 'de España', en: 'en España', locale: 'es-ES', hemisphere: 'N',
  word: 'festivos', Word: 'Festivos', slug: 'festivos', one: 'festivo',
  bridge: 'puentes', Bridge: 'Puentes', bridgeOne: 'puente', bridgeSlug: 'puentes',
  tz: ['Europe/Madrid', 'Atlantic/Canary', 'Africa/Ceuta'],
  law: 'Estatuto de los Trabajadores, art. 37.2, y resolución anual de la Dirección General de Trabajo (BOE)',
  sources: [
    ['Estatuto de los Trabajadores, art. 37 (BOE)', 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430'],
    ['Fiestas laborales 2027 (BOE-A-2026-21254)', 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-21254'],
    ['Fiestas laborales 2026 (BOE-A-2025-21667)', 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-21667'],
  ],
  note: 'En España hay un máximo de 14 festivos laborables al año: hasta 12 nacionales o autonómicos y 2 locales. Cada comunidad autónoma puede sustituir algunos festivos nacionales por fiestas propias.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Festivo nacional.' },
    { id: 'reyes', name: 'Epifanía del Señor (Reyes)', type: 'feriado', on: fixed(1, 6), desc: 'Día de Reyes, festivo nacional.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'regional', on: fromEaster(-3), desc: 'Festivo en todas las comunidades salvo Cataluña y la Comunidad Valenciana, que suelen celebrar el Lunes de Pascua.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Festivo nacional de Semana Santa.' },
    { id: 'lunes-de-pascua', name: 'Lunes de Pascua', type: 'regional', on: fromEaster(1), desc: 'Festivo sólo en algunas comunidades, como Cataluña, Comunidad Valenciana, País Vasco, Navarra, La Rioja o Baleares (varía cada año).' },
    { id: 'fiesta-del-trabajo', name: 'Fiesta del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Festivo nacional.' },
    { id: 'asuncion', name: 'Asunción de la Virgen', type: 'feriado', on: fixed(8, 15), desc: 'Festivo nacional en pleno verano.' },
    { id: 'fiesta-nacional', name: 'Fiesta Nacional de España', type: 'feriado', on: fixed(10, 12), desc: 'Día de la Hispanidad: conmemora la llegada de Colón a América el 12 de octubre de 1492.' },
    { id: 'todos-los-santos', name: 'Todos los Santos', type: 'feriado', on: fixed(11, 1), desc: 'Festivo nacional.' },
    { id: 'dia-de-la-constitucion', name: 'Día de la Constitución Española', type: 'feriado', on: fixed(12, 6), desc: 'Conmemora el referéndum del 6 de diciembre de 1978 que aprobó la Constitución.' },
    { id: 'inmaculada-concepcion', name: 'Inmaculada Concepción', type: 'feriado', on: fixed(12, 8), desc: 'Festivo nacional. Junto al 6 de diciembre forma el famoso puente de la Constitución.' },
    { id: 'navidad', name: 'Natividad del Señor', type: 'feriado', on: fixed(12, 25), desc: 'Navidad, festivo nacional.' },
  ],
  extras: {},
  regionsSource: ['Resolución de 8 de octubre de 2026, de la Dirección General de Trabajo (BOE-A-2026-21254)', 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-21254'],
  regionWord: 'comunidad autónoma',
  regions: {
    'andalucia': { name: "Andalucía", years: { 2027: [
      { date: '2027-03-01', name: "Día de Andalucía (trasladado del domingo 28 de febrero)", id: 'dia-de-andalucia-trasladado-del-domingo-28-de-febrero' },
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-08-16', name: "Lunes siguiente a la Asunción", id: 'lunes-siguiente-a-la-asuncion' },
    ] } },
    'aragon': { name: "Aragón", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-04-23', name: "San Jorge, Día de Aragón", id: 'san-jorge-dia-de-aragon' },
      { date: '2027-08-16', name: "Lunes siguiente a la Asunción", id: 'lunes-siguiente-a-la-asuncion' },
    ] } },
    'asturias': { name: "Asturias", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-08-16', name: "Lunes siguiente a la Asunción", id: 'lunes-siguiente-a-la-asuncion' },
      { date: '2027-09-08', name: "Día de Asturias", id: 'dia-de-asturias' },
    ] } },
    'baleares': { name: "Illes Balears", years: { 2027: [
      { date: '2027-03-01', name: "Día de les Illes Balears", id: 'dia-de-les-illes-balears' },
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-03-29', name: "Lunes de Pascua", id: 'lunes-de-pascua' },
    ] } },
    'canarias': { name: "Canarias", note: "Además, cada isla tiene su propia fiesta insular en 2027 (Decreto 115/2026): Tenerife el 2 de febrero, La Palma el 5 de agosto, Gran Canaria el 8 de septiembre, Lanzarote y La Graciosa el 15 de septiembre, Fuerteventura el 17 de septiembre, El Hierro el 24 de septiembre y La Gomera el 4 de octubre. El Día de Canarias (30 de mayo) cae en domingo en 2027.", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-08-16', name: "Lunes siguiente a la Asunción", id: 'lunes-siguiente-a-la-asuncion' },
    ] } },
    'cantabria': { name: "Cantabria", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-07-28', name: "Día de las Instituciones de Cantabria", id: 'dia-de-las-instituciones-de-cantabria' },
      { date: '2027-09-15', name: "La Bien Aparecida", id: 'la-bien-aparecida' },
    ] } },
    'castilla-la-mancha': { name: "Castilla-La Mancha", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-05-27', name: "Corpus Christi", id: 'corpus-christi' },
      { date: '2027-05-31', name: "Día de Castilla-La Mancha", id: 'dia-de-castilla-la-mancha' },
    ] } },
    'castilla-y-leon': { name: "Castilla y León", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-04-23', name: "Fiesta de Castilla y León", id: 'fiesta-de-castilla-y-leon' },
      { date: '2027-08-16', name: "Lunes siguiente a la Asunción", id: 'lunes-siguiente-a-la-asuncion' },
    ] } },
    'cataluna': { name: "Cataluña", note: "Cataluña no celebra el Jueves Santo. En el Valle de Arán el Lunes de Pascua se sustituye por la Fiesta de Arán, el 17 de junio (Orden EMT/52/2026).", years: { 2027: [
      { date: '2027-03-29', name: "Lunes de Pascua", id: 'lunes-de-pascua' },
      { date: '2027-06-24', name: "San Juan", id: 'san-juan' },
      { date: '2027-09-11', name: "Diada Nacional de Cataluña", id: 'diada-nacional-de-cataluna' },
    ] } },
    'comunitat-valenciana': { name: "Comunitat Valenciana", note: "La Comunitat Valenciana no celebra el Jueves Santo; a cambio tiene San José y el Lunes de Pascua.", years: { 2027: [
      { date: '2027-03-19', name: "San José", id: 'san-jose' },
      { date: '2027-03-29', name: "Lunes de Pascua", id: 'lunes-de-pascua' },
      { date: '2027-10-09', name: "Día de la Comunitat Valenciana", id: 'dia-de-la-comunitat-valenciana' },
    ] } },
    'extremadura': { name: "Extremadura", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-09-08', name: "Día de Extremadura", id: 'dia-de-extremadura' },
      { date: '2027-10-11', name: "Fiesta en sustitución del 15 de agosto", id: 'fiesta-en-sustitucion-del-15-de-agosto' },
    ] } },
    'galicia': { name: "Galicia", years: { 2027: [
      { date: '2027-03-19', name: "San José", id: 'san-jose' },
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-05-17', name: "Día de las Letras Gallegas", id: 'dia-de-las-letras-gallegas' },
    ] } },
    'madrid': { name: "Comunidad de Madrid", years: { 2027: [
      { date: '2027-03-19', name: "San José", id: 'san-jose' },
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-08-16', name: "Lunes siguiente a la Asunción", id: 'lunes-siguiente-a-la-asuncion' },
    ] } },
    'murcia': { name: "Región de Murcia", years: { 2027: [
      { date: '2027-03-19', name: "San José", id: 'san-jose' },
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-06-09', name: "Día de la Región de Murcia", id: 'dia-de-la-region-de-murcia' },
    ] } },
    'navarra': { name: "Navarra", years: { 2027: [
      { date: '2027-03-19', name: "San José", id: 'san-jose' },
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-03-29', name: "Lunes de Pascua", id: 'lunes-de-pascua' },
    ] } },
    'pais-vasco': { name: "País Vasco", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-03-29', name: "Lunes de Pascua", id: 'lunes-de-pascua' },
      { date: '2027-10-07', name: "Aniversario del primer Gobierno Vasco", id: 'aniversario-del-primer-gobierno-vasco' },
    ] } },
    'la-rioja': { name: "La Rioja", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-03-29', name: "Lunes de Pascua", id: 'lunes-de-pascua' },
      { date: '2027-06-09', name: "Día de La Rioja", id: 'dia-de-la-rioja' },
    ] } },
    'ceuta': { name: "Ceuta", years: { 2027: [
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-05-17', name: "Fiesta del Sacrificio (Eid al-Adha)", id: 'fiesta-del-sacrificio-eid-al-adha' },
      { date: '2027-08-05', name: "Nuestra Señora de África", id: 'nuestra-senora-de-africa' },
    ] } },
    'melilla': { name: "Melilla", years: { 2027: [
      { date: '2027-03-10', name: "Fiesta del Eid al-Fitr", id: 'fiesta-del-eid-al-fitr' },
      { date: '2027-03-25', name: "Jueves Santo", id: 'jueves-santo' },
      { date: '2027-05-17', name: "Fiesta del Sacrificio (Aid Al Adha)", id: 'fiesta-del-sacrificio-aid-al-adha' },
    ] } },
  },

  payday: null,
};
