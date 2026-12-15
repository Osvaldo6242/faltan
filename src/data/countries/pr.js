// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Puerto Rico: días feriados del Gobierno de Puerto Rico.
//  · Código Político de 1902, art. 387 (1 LPRA § 71): "siempre que cualquiera de dichos días ocurriere en domingo,
//    será día de fiesta el lunes siguiente". Si cae sábado no se traslada, salvo proclama de la Gobernadora
//    (Ley Núm. 88 de 27 de junio de 1969: puede pasarlo al lunes o viernes más cercano).
//  · Ley 26-2017, art. 2.05, según enmendada (Leyes 152-2018, 126-2020, 8-2021, 61-2022 y 117-2022): lista de los
//    feriados de los empleados públicos. La OATRH publica cada año la lista con las fechas:
//    ME 23-2024 (2025), ME 14-2025 (2026) y ME 12-2026 (2027). Las reglas de abajo dan exactamente esas fechas.
//  · Los 11 que también son feriados federales (5 U.S.C. § 6103) van como 'feriado'. Los 7 que sólo cierran el
//    Gobierno de Puerto Rico van como 'no-laborable'. Ninguno obliga a la empresa privada: la Ley 4-2017 derogó
//    la Ley de Cierre (art. 3.17) y la obligación de los decretos mandatorios (art. 3.22, Ley 180-1998 art. 17);
//    sólo quedó el cierre de ciertos comercios en Viernes Santo y Domingo de Resurrección (art. 3.17a).
const pr387 = (s) => (D.weekday(s) === 0 ? addDays(s, 1) : s);
const fixedPR = (m, d) => (y) => pr387(iso(y, m, d));
const RULE = 'Fecha fija. Si cae domingo, se celebra el lunes siguiente (Código Político, art. 387). Si cae sábado, el Gobierno de Puerto Rico no lo traslada, salvo proclama de la Gobernadora.';
const RULE_FED = `${RULE} Las oficinas federales, en cambio, lo pasan al viernes anterior.`;
const FED = 'Cierran las oficinas del Gobierno de Puerto Rico, las federales y el correo; en la empresa privada decide el patrono.';
const LOCAL = 'Sólo cierran las oficinas del Gobierno de Puerto Rico: las federales y el correo abren, y en la empresa privada decide el patrono.';
const OE = (n) => `Orden Ejecutiva ${n}: día libre sin cargo a licencia para los empleados de la Rama Ejecutiva. No es feriado para la empresa privada.`;

// ═══════════════════════════ PUERTO RICO ═══════════════════════════
module.exports = {
  code: 'pr', name: 'Puerto Rico', de: 'de Puerto Rico', en: 'en Puerto Rico', locale: 'es-PR', hemisphere: 'N',
  word: 'días feriados', Word: 'Días feriados', slug: 'dias-feriados', one: 'día feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Puerto_Rico'],
  law: 'Código Político de 1902, art. 387 (1 LPRA § 71), y Ley 26-2017, art. 2.05, según enmendada',
  sources: [
    ['OATRH, Memorando Especial 12-2026: días feriados de 2027 (PDF)', 'https://docs.pr.gov/files/OATRH/Contenido%20Nuevo/Memos/ME%2012-2026..pdf'],
    ['OATRH, Memorando Especial 14-2025: días feriados de 2026 (PDF)', 'https://docs.pr.gov/files/OATRH/Memorandos/ME%202025/MENum.%2014-2025.pdf'],
    ['OATRH, Memorando Especial 8-2026: 3 y 24 de julio de 2026 libres (OE-2026-031, PDF)', 'https://docs.pr.gov/files/OATRH/Memorandos/ME%202026/ME%208-2026.pdf'],
    ['Orden Ejecutiva OE-2026-055: días libres de Acción de Gracias y Navidad 2026 (Departamento de Estado, PDF)', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE%202026-55.pdf'],
    ['OATRH, Memorando Especial 15-2025: días libres de Acción de Gracias y Navidad 2025 (OE-2025-054, PDF)', 'https://docs.pr.gov/files/OATRH/Memorandos/ME%202025/ME%2015-2025.pdf'],
    ['Ley 26-2017, art. 2.05: días feriados de los empleados públicos (OATRH, PDF)', 'https://docs.pr.gov/files/OATRH/Leyes/Leyes/LEY%20N%C3%9AM.%2026-2017.pdf'],
    ['Ley 4-2017, arts. 3.17 y 3.17a: Ley de Cierre y Viernes Santo (Departamento del Trabajo, PDF)', 'https://trabajo.pr.gov/docs/Oficina%20de%20Medicion%20y%20Adjudicacion/Ley%204-2017%20Reforma%20Laboral.pdf'],
    ['Ley 148-1969 del Bono de Navidad (Departamento del Trabajo, PDF)', 'https://trabajo.pr.gov/docs/Libreria_Laboral/Leyes/Ley%20148-1969,%20Ley%20del%20Bono%20en%20la%20Empresa%20Privada.pdf'],
    ['Código Electoral de 2020, arts. 9.1 y 9.3 (Comisión Estatal de Elecciones, PDF)', 'https://ww2.ceepur.org/sites/ComisionEE/es-pr/Presidencia/DocumentosPresidencia/Ley%2058-2020%20-%20C%C3%B3digo%20Electoral.pdf'],
    ['U.S. Office of Personnel Management – Federal Holidays', 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/'],
  ],
  note: 'El Gobierno de Puerto Rico tiene 18 días feriados oficiales: los fija la ley y la Oficina de Administración y Transformación de los Recursos Humanos (OATRH) publica cada año sus fechas. Aquí contamos como feriados los 11 que también son federales, porque ese día cierran además las oficinas federales y el correo. Los otros siete (Reyes, Ciudadanía Americana, Abolición de la Esclavitud, Viernes Santo, Constitución, José Celso Barbosa y Puertorriqueñidad) sólo cierran el Gobierno de Puerto Rico, y los marcamos como no laborables. Ningún feriado obliga a la empresa privada: el patrono decide si da el día libre y si lo paga, salvo que el contrato o el convenio colectivo diga otra cosa. Si un feriado cae domingo, se celebra el lunes; si cae sábado, no se traslada, salvo que la Gobernadora lo pase a viernes por proclama. Además, la Gobernadora suele conceder por orden ejecutiva días libres extra a los empleados públicos.',
  // Respuesta a "¿Qué pasa si trabajo un feriado?" (la usa build.js).
  work: 'En la empresa privada, la ley no obliga a dar libre un día feriado ni a pagarlo con recargo: depende del contrato, del convenio colectivo o de la política de la empresa.',
  pendingYear: { 2027: 'La Gobernadora suele conceder días libres extra a los empleados públicos por orden ejecutiva, sobre todo en Acción de Gracias y Navidad. Para 2027 todavía no hay ninguna: las añadiremos cuando se publiquen. Las oficinas federales cerrarán además el viernes 31 de diciembre de 2027, porque el Año Nuevo de 2028 cae sábado.' },
  holidays: [
    { id: 'ano-nuevo', name: 'Día de Año Nuevo', short: 'Año Nuevo', type: 'feriado', on: fixedPR(1, 1), base: fixed(1, 1), rule: RULE_FED, desc: `Primer día del año. ${FED}` },
    { id: 'dia-de-reyes', name: 'Día de Reyes', type: 'no-laborable', on: fixedPR(1, 6), base: fixed(1, 6), rule: RULE, desc: `Fiesta de los Reyes Magos, una de las más queridas de la isla: la víspera, los niños dejan hierba en una caja para los camellos. ${LOCAL}` },
    { id: 'martin-luther-king', name: 'Natalicio de Martin Luther King Jr.', short: 'Día de Martin Luther King', type: 'feriado', on: (y) => nthWeekday(y, 1, 1, 3), rule: 'Tercer lunes de enero.', desc: `Honra al líder de los derechos civiles, nacido el 15 de enero de 1929. ${FED}` },
    { id: 'presidentes-y-proceres', name: 'Día de los Presidentes y de los Próceres de Puerto Rico', short: 'Día de los Presidentes y Próceres', type: 'feriado', on: (y) => nthWeekday(y, 2, 1, 3), rule: 'Tercer lunes de febrero.', desc: `Une el natalicio de George Washington con el homenaje a mujeres y hombres próceres de Puerto Rico, como Eugenio María de Hostos, Ramón Emeterio Betances, Julia de Burgos y Roberto Clemente. ${FED}` },
    { id: 'ciudadania-americana', name: 'Día de la Ciudadanía Americana', type: 'no-laborable', on: fixedPR(3, 2), base: fixed(3, 2), rule: RULE, desc: `Recuerda la Ley Jones, firmada el 2 de marzo de 1917, que dio la ciudadanía estadounidense a los puertorriqueños. ${LOCAL}` },
    { id: 'abolicion-de-la-esclavitud', name: 'Día de la Abolición de la Esclavitud', type: 'no-laborable', on: fixedPR(3, 22), base: fixed(3, 22), rule: RULE, desc: `Recuerda la abolición de la esclavitud en Puerto Rico, el 22 de marzo de 1873. ${LOCAL}` },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'no-laborable', on: fromEaster(-2), rule: 'Cambia cada año: es el viernes anterior al Domingo de Resurrección.', desc: 'Recuerda la muerte de Jesús en la cruz. Cierran las oficinas del Gobierno de Puerto Rico, pero no las federales. Los comercios que antes de 2017 debían cerrar este día siguen obligados a cerrar (Ley 4-2017, art. 3.17a); en lo demás, decide el patrono.' },
    { id: 'memorial-day', name: 'Día de la Conmemoración de los Muertos en la Guerra (Memorial Day)', short: 'Memorial Day', type: 'feriado', on: (y) => nthWeekday(y, 5, 1, -1), rule: 'Último lunes de mayo.', desc: `Honra a los militares que murieron en servicio. ${FED}` },
    { id: 'juneteenth', name: 'Juneteenth', type: 'feriado', on: fixedPR(6, 19), base: fixed(6, 19), rule: RULE_FED, desc: `Conmemora el fin de la esclavitud en Estados Unidos. Es feriado federal desde 2021. ${FED}`, pending: { 2027: 'En 2027 cae sábado. El Gobierno de Puerto Rico no lo traslada, salvo proclama de la Gobernadora; las oficinas federales cierran el viernes 18 de junio.' } },
    { id: 'independencia-de-estados-unidos', name: 'Día de la Independencia de los Estados Unidos', short: '4 de julio', type: 'feriado', on: fixedPR(7, 4), base: fixed(7, 4), rule: RULE_FED, desc: `Celebra la Declaración de Independencia del 4 de julio de 1776. ${FED}` },
    { id: 'constitucion', name: 'Día de la Constitución de Puerto Rico', short: 'Día de la Constitución', type: 'no-laborable', on: fixedPR(7, 25), base: fixed(7, 25), rule: RULE, desc: `Recuerda la proclamación de la Constitución del Estado Libre Asociado de Puerto Rico, el 25 de julio de 1952. ${LOCAL}` },
    { id: 'jose-celso-barbosa', name: 'Día de José Celso Barbosa', type: 'no-laborable', on: fixedPR(7, 27), base: fixed(7, 27), rule: RULE, desc: `Natalicio del médico y político José Celso Barbosa, nacido en Bayamón el 27 de julio de 1857. ${LOCAL}` },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: (y) => nthWeekday(y, 9, 1, 1), rule: 'Primer lunes de septiembre.', desc: `Homenaje a los trabajadores. ${FED}` },
    { id: 'dia-de-la-raza', name: 'Día de la Raza (Descubrimiento de América)', short: 'Día de la Raza', type: 'feriado', on: (y) => nthWeekday(y, 10, 1, 2), rule: 'Segundo lunes de octubre.', desc: `Recuerda la llegada de Colón a América en 1492. Coincide con el Columbus Day federal. ${FED}` },
    { id: 'dia-del-veterano', name: 'Día del Veterano', type: 'feriado', on: fixedPR(11, 11), base: fixed(11, 11), rule: RULE_FED, desc: `Honra a los veteranos de las Fuerzas Armadas. ${FED}` },
    { id: 'puertorriquenidad', name: 'Día de la Puertorriqueñidad', type: 'no-laborable', on: fixedPR(11, 19), base: fixed(11, 19), rule: RULE, desc: `Antes se llamaba Día de la Cultura Puertorriqueña y del Descubrimiento de Puerto Rico: recuerda la llegada de Colón a la isla, el 19 de noviembre de 1493 (Ley 117-2022). ${LOCAL}` },
    { id: 'accion-de-gracias', name: 'Día de Acción de Gracias', short: 'Acción de Gracias', type: 'feriado', on: (y) => nthWeekday(y, 11, 4, 4), rule: 'Cuarto jueves de noviembre.', desc: `Fiesta familiar alrededor de la cena, que en la isla suele llevar pavo o pavochón. ${FED}` },
    { id: 'navidad', name: 'Día de Navidad', short: 'Navidad', type: 'feriado', on: fixedPR(12, 25), base: fixed(12, 25), rule: RULE_FED, desc: `Celebra el nacimiento de Jesús. ${FED}`, pending: { 2027: 'En 2027 cae sábado. El Gobierno de Puerto Rico no lo traslada, salvo proclama de la Gobernadora; las oficinas federales cierran el viernes 24 de diciembre.' } },
    // Código Electoral de 2020 (Ley 58-2020): art. 9.1, elecciones cada cuatro años el primer martes después del
    // primer lunes de noviembre; art. 9.3, "será día feriado en Puerto Rico". Ejemplos: 5-XI-2024, 7-XI-2028.
    { id: 'elecciones-generales', name: 'Día de las Elecciones Generales', short: 'Elecciones Generales', type: 'no-laborable', when: (y) => y % 4 === 0, on: (y) => addDays(nthWeekday(y, 11, 1, 1), 1), countdown: false, rule: 'Cada cuatro años, el primer martes después del primer lunes de noviembre (Código Electoral, art. 9.1).', desc: 'El Código Electoral lo declara día feriado en Puerto Rico (art. 9.3). Ese día cierran los parques y otras instalaciones públicas que no use la Comisión Estatal de Elecciones, y no hay carreras de caballos.' },
  ],
  extras: {
    2025: [
      { id: 'cierre-28-noviembre-2025', name: 'Día libre en el Gobierno (viernes de Acción de Gracias)', type: 'no-laborable', date: '2025-11-28', desc: OE('OE-2025-054') },
      { id: 'cierre-26-diciembre-2025', name: 'Día libre en el Gobierno (26 de diciembre)', type: 'no-laborable', date: '2025-12-26', desc: OE('OE-2025-054') },
      { id: 'cierre-31-diciembre-2025', name: 'Medio día libre en el Gobierno (31 de diciembre)', type: 'no-laborable', date: '2025-12-31', desc: 'Orden Ejecutiva OE-2025-054: las agencias de la Rama Ejecutiva cierran desde el mediodía, sin cargo a licencia. No es feriado para la empresa privada.' },
    ],
    2026: [
      { id: 'cierre-3-julio-2026', name: 'Día libre en el Gobierno (250 años de Estados Unidos)', type: 'no-laborable', date: '2026-07-03', desc: 'Orden Ejecutiva OE-2026-031: día libre sin cargo a licencia para los empleados de la Rama Ejecutiva, por el Semiquincentenario de Estados Unidos. Las oficinas federales también cierran ese viernes, porque el 4 de julio cae sábado. No es feriado para la empresa privada.' },
      { id: 'cierre-24-julio-2026', name: 'Día libre en el Gobierno (24 de julio)', type: 'no-laborable', date: '2026-07-24', desc: 'Orden Ejecutiva OE-2026-031: día libre sin cargo a licencia para los empleados de la Rama Ejecutiva, por el Semiquincentenario de Estados Unidos. Es el viernes antes del Día de la Constitución, que en 2026 cae sábado. No es feriado para la empresa privada.' },
      { id: 'cierre-27-noviembre-2026', name: 'Día libre en el Gobierno (viernes de Acción de Gracias)', type: 'no-laborable', date: '2026-11-27', desc: OE('OE-2026-055') },
      { id: 'cierre-31-diciembre-2026', name: 'Medio día libre en el Gobierno (31 de diciembre)', type: 'no-laborable', date: '2026-12-31', desc: 'Orden Ejecutiva OE-2026-055: las agencias de la Rama Ejecutiva cierran desde el mediodía, sin cargo a licencia. No es feriado para la empresa privada.' },
    ],
  },
  payday: { id: 'bono-de-navidad', slug: 'el-bono-de-navidad', name: 'el bono de Navidad', title: 'Bono de Navidad', deadline: [[12, 15]], text: 'El bono de Navidad de la empresa privada se paga entre el 15 de noviembre y el 15 de diciembre (Ley 148 de 1969, art. 2). Si empezaste a trabajar desde el 26 de enero de 2017, es el 2% de lo que ganaste de octubre a septiembre, con un tope de 600 dólares (300 si la empresa tiene 20 empleados o menos), y necesitas 1350 horas trabajadas; el primer año recibes la mitad. Si ya trabajabas antes, es el 6% de hasta 10 000 dólares de salario (3% en empresas de 15 empleados o menos) y bastan 700 horas. Si se paga tarde, el patrono debe una compensación adicional.' },
};
