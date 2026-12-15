// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Paraguay, Ley 7544/2025 (vigente desde el 3 de septiembre de 2025; derogó las Leyes 08/90, 715/95,
// 1601/2000, 1723/2001 y 4531/2011):
//  · art. 2: son móviles el 1 de marzo, el 12 de junio, el 20 de junio y el 29 de septiembre.
//  · art. 3: el Poder Ejecutivo "podrá" trasladarlos cada año, por decreto, al lunes anterior o siguiente.
//    No hay regla automática: las reglas devuelven la fecha de la ley y cada traslado va en `extras`.
//  · art. 4: hasta tres feriados adicionales por año, por decreto, con los mismos efectos (tipo 'especial').
//  · art. 7: los asuetos sólo para funcionarios públicos son días hábiles (no son feriados).
const MOVE_RULE = 'Feriado móvil: cada año el Poder Ejecutivo puede pasarlo por decreto al lunes anterior o al siguiente (Ley 7544/2025, art. 3). Si no hay decreto, se queda en su fecha.';
const FIXED_RULE = 'No es móvil: se queda en su fecha cada año, aunque caiga en fin de semana (Ley 7544/2025, art. 2).';
const EASTER_RULE = 'Depende de la fecha de Pascua y no se traslada (Ley 7544/2025, art. 2).';
const moved = (decreto) => `El traslado lo dispuso el Decreto ${decreto}.`;
const PENDING_2027 = (dia, a, b) => `En 2027 cae ${dia}: el Poder Ejecutivo puede pasarlo al lunes ${a} o al lunes ${b}, pero todavía no hay decreto.`;

// ═══════════════════════════ PARAGUAY ═══════════════════════════
module.exports = {
  pendingYear: {
    2026: 'Hasta ahora no hay decreto de feriado adicional ni de asueto para Nochebuena o Fin de Año 2026. Si sale, lo agregaremos.',
    2027: 'Los traslados de 2027 y los hasta tres feriados adicionales que permite la Ley 7544/2025 se fijan por decreto, y todavía no se publicaron. Por ahora mostramos las fechas de la ley.',
  },
  code: 'py', name: 'Paraguay', de: 'de Paraguay', en: 'en Paraguay', locale: 'es-PY', hemisphere: 'S',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Asuncion'],
  law: 'Ley 7544/2025 de feriados nacionales y decretos anuales del Poder Ejecutivo',
  sources: [
    ['Ley 7544/2025: feriados nacionales, feriados móviles y feriados adicionales (BACN)', 'https://www.bacn.gov.py/leyes-paraguayas/12908/ley-n-7544-2025'],
    ['Ley 7544/2025, texto firmado (BACN, PDF)', 'https://www.bacn.gov.py/archivos/12908/2025_7544.pdf'],
    ['Decreto 5508/2026: Día de los Héroes al lunes 2 de marzo (Gaceta Oficial N.º 40)', 'https://www.gacetaoficial.gov.py/index/detalle_publicacion/94430'],
    ['Decreto 6215/2026: Jura de la Constitución al lunes 22 de junio (Gaceta Oficial N.º 150)', 'https://www.gacetaoficial.gov.py/index/detalle_publicacion/96653'],
    ['Decreto 6280/2026: feriado nacional del 30 de junio (Gaceta Oficial N.º 165)', 'https://www.gacetaoficial.gov.py/index/detalle_publicacion/96845'],
    ['Decreto 6601/2026: Batalla de Boquerón al lunes 28 de septiembre (Gaceta Oficial N.º 218)', 'https://www.gacetaoficial.gov.py/index/detalle_publicacion/97308'],
    ['DNIT: comunicado sobre el Decreto 7285/2026, feriado del 7 de diciembre (PDF)', 'https://www.dnit.gov.py/documents/d/portal-institucional/comunicados-feriados-7-y-8-de-diciembre2026'],
    ['Código del Trabajo, Ley 213/93 (BACN)', 'https://www.bacn.gov.py/leyes-paraguayas/2608/codigo-del-trabajo'],
    ['Ministerio de Trabajo, Empleo y Seguridad Social: plazo del aguinaldo', 'https://www.mtess.gov.py/?p=30139'],
  ],
  note: 'En Paraguay los feriados nacionales los fija la Ley 7544/2025. Cuatro son móviles: el 1 de marzo, el 12 de junio, el 20 de junio y el 29 de septiembre. Cada año el Poder Ejecutivo puede pasarlos por decreto al lunes anterior o al siguiente; no hay una regla automática. Además, puede declarar hasta tres feriados adicionales por año, con los mismos efectos que los demás. Los asuetos que declara sólo para los funcionarios públicos no son feriados. Si trabajas un feriado, esas horas se pagan con un recargo del 100% (Código del Trabajo, art. 234).',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), rule: FIXED_RULE, desc: 'Primer día del año.' },
    { id: 'heroes-de-la-patria', name: 'Día de los Héroes de la Patria', short: 'Día de los Héroes', type: 'feriado', on: fixed(3, 1), rule: MOVE_RULE, desc: 'Recuerda la muerte del mariscal Francisco Solano López en Cerro Corá, el 1 de marzo de 1870, al final de la Guerra de la Triple Alianza, y a todos los que dieron la vida por la patria.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), rule: EASTER_RULE, desc: 'Semana Santa: recuerda la última cena de Jesús con sus discípulos.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), rule: EASTER_RULE, desc: 'Semana Santa: recuerda la muerte de Jesús.' },
    { id: 'dia-de-los-trabajadores', name: 'Día de los Trabajadores', type: 'feriado', on: fixed(5, 1), rule: FIXED_RULE, desc: 'Día Internacional de los Trabajadores.' },
    { id: 'independencia', name: 'Día de la Independencia Nacional (14 de mayo)', short: 'Día de la Independencia', type: 'feriado', on: fixed(5, 14), rule: FIXED_RULE, desc: 'Primer día de las fiestas patrias: recuerda la noche del 14 de mayo de 1811, cuando se inició la independencia del Paraguay.' },
    { id: 'independencia-2', name: 'Día de la Independencia Nacional (15 de mayo)', short: 'Día de la Independencia', type: 'feriado', on: fixed(5, 15), countdown: false, rule: FIXED_RULE, desc: 'Segundo día de las fiestas patrias. Ese mismo día se celebra el Día de la Madre.' },
    { id: 'paz-del-chaco', name: 'Día de la Paz del Chaco', short: 'Paz del Chaco', type: 'feriado', on: fixed(6, 12), rule: MOVE_RULE, desc: 'Recuerda la firma del protocolo de paz que puso fin a los combates de la Guerra del Chaco con Bolivia, el 12 de junio de 1935.', pending: { 2027: PENDING_2027('sábado', '7 de junio', '14 de junio') } },
    { id: 'jura-de-la-constitucion', name: 'Día de la Jura de la Constitución Nacional', short: 'Jura de la Constitución', type: 'feriado', on: fixed(6, 20), from: 2026, rule: MOVE_RULE, desc: 'Recuerda la jura de la Constitución Nacional, el 20 de junio de 1992. Es feriado desde la Ley 7544/2025.', pending: { 2027: PENDING_2027('domingo', '14 de junio', '21 de junio') } },
    { id: 'fundacion-de-asuncion', name: 'Fundación de Asunción', type: 'feriado', on: fixed(8, 15), rule: FIXED_RULE, desc: 'Recuerda la fundación de Asunción, el 15 de agosto de 1537. Cada cinco años coincide con la transmisión del mando presidencial.' },
    { id: 'batalla-de-boqueron', name: 'Día de la Batalla de Boquerón', short: 'Batalla de Boquerón', type: 'feriado', on: fixed(9, 29), rule: MOVE_RULE, desc: 'Recuerda la victoria paraguaya en la Batalla de Boquerón, el 29 de septiembre de 1932, durante la Guerra del Chaco.', pending: { 2027: PENDING_2027('miércoles', '27 de septiembre', '4 de octubre') } },
    { id: 'virgen-de-caacupe', name: 'Día de la Virgen de Caacupé', short: 'Virgen de Caacupé', type: 'feriado', on: fixed(12, 8), rule: FIXED_RULE, desc: 'Fiesta de la Virgen de los Milagros de Caacupé: miles de peregrinos caminan hasta su basílica.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), rule: FIXED_RULE, desc: 'Celebración del nacimiento de Jesús.' },
  ],
  extras: {
    // 2025 no se muestra en el sitio; sólo los decretos dictados con la Ley 7544/2025 (Gaceta Oficial):
    // Decreto 4522/2025 (Gaceta N.º 203, /index/detalle_publicacion/93304) y Decreto 5040/2025 (Gaceta N.º 292, /index/detalle_publicacion/93949).
    2025: [
      { id: 'feriado-5-septiembre-2025', name: 'Feriado por la clasificación al Mundial 2026', type: 'especial', date: '2025-09-05', desc: 'Feriado nacional por única vez para celebrar la clasificación de la selección paraguaya al Mundial 2026 (Decreto 4522/2025).' },
      { id: 'feriado-26-diciembre-2025', name: 'Feriado nacional adicional', type: 'especial', date: '2025-12-26', desc: 'Feriado nacional por única vez, al día siguiente de Navidad (Decreto 5040/2025).' },
    ],
    2026: [
      { id: 'heroes-de-la-patria', name: 'Día de los Héroes de la Patria', short: 'Día de los Héroes', type: 'feriado', date: '2026-03-02', base: '2026-03-01', countdown: true, rule: MOVE_RULE, desc: `Recuerda la muerte del mariscal Francisco Solano López en Cerro Corá, el 1 de marzo de 1870. ${moved('5508/2026')}` },
      { id: 'jura-de-la-constitucion', name: 'Día de la Jura de la Constitución Nacional', short: 'Jura de la Constitución', type: 'feriado', date: '2026-06-22', base: '2026-06-20', countdown: true, rule: MOVE_RULE, desc: `Recuerda la jura de la Constitución Nacional, el 20 de junio de 1992; 2026 fue su primer año como feriado. ${moved('6215/2026')}` },
      { id: 'feriado-30-junio-2026', name: 'Feriado por el triunfo de la Albirroja en el Mundial', short: 'Feriado por el Mundial', type: 'especial', date: '2026-06-30', desc: 'Feriado nacional por única vez para celebrar el triunfo de la selección paraguaya sobre Alemania y el pase a los octavos de final del Mundial 2026 (Decreto 6280/2026).' },
      { id: 'batalla-de-boqueron', name: 'Día de la Batalla de Boquerón', short: 'Batalla de Boquerón', type: 'feriado', date: '2026-09-28', base: '2026-09-29', countdown: true, rule: MOVE_RULE, desc: `Recuerda la victoria paraguaya en la Batalla de Boquerón, el 29 de septiembre de 1932. ${moved('6601/2026')}` },
      { id: 'feriado-7-diciembre-2026', name: 'Feriado nacional adicional (víspera de Caacupé)', short: 'Víspera de Caacupé', type: 'especial', date: '2026-12-07', desc: 'Feriado nacional por única vez, víspera del Día de la Virgen de Caacupé (Decreto 7285/2026). Con el martes 8 formó un fin de semana largo de cuatro días.' },
    ],
  },
  payday: { id: 'aguinaldo', name: 'el aguinaldo', title: 'Aguinaldo', deadline: [[12, 30]], text: 'El aguinaldo equivale a la doceava parte de todo lo que ganaste en el año calendario. Debe pagarse antes del 31 de diciembre, o al terminar la relación laboral si eso ocurre antes (Código del Trabajo, art. 243).' },
};
