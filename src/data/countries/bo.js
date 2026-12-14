// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Bolivia, DS 2750 art. 3 (texto del DS 5483 de 2025): si un feriado nacional cae domingo,
// el lunes siguiente es feriado con suspensión de actividades. Excepto Carnaval, Viernes Santo
// y Corpus Christi (incisos c, d y f), que nunca caen en domingo.
const boSunday = (m, d) => (y) => { const s = iso(y, m, d); return D.weekday(s) === 0 ? addDays(s, 1) : s; };
const SUNDAY_RULE = 'Si cae domingo, se descansa el lunes siguiente (DS 2750, art. 3).';

// ═══════════════════════════ BOLIVIA ═══════════════════════════
module.exports = {
  pendingYear: {
    2026: 'Hasta ahora no se decretó ningún feriado adicional para las fiestas de fin de año 2026 (en 2025 el Gobierno declaró el 26 de diciembre y el 2 de enero pocos días antes). Si sale un decreto, lo agregaremos.',
    2027: 'Para 2026 el Gobierno declaró feriados adicionales y traslados por decreto (DS 5510 y DS 5521). Para 2027 todavía no hay decreto: por ahora mostramos sólo los feriados que fija el DS 2750.',
  },
  code: 'bo', name: 'Bolivia', de: 'de Bolivia', en: 'en Bolivia', locale: 'es-BO', hemisphere: 'S',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'feriados largos', Bridge: 'Feriados largos', bridgeOne: 'feriado largo', bridgeSlug: 'feriados-largos',
  tz: ['America/La_Paz'],
  law: 'Decreto Supremo 2750 de 2016, modificado por los DS 5019 de 2023 y 5483 de 2025',
  sources: [
    ['Decreto Supremo 2750: calendario y traslado de feriados (Gaceta Oficial)', 'https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/153653'],
    ['Decreto Supremo 5019 (Gaceta Oficial)', 'https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/169203'],
    ['Decreto Supremo 5483: traslado al lunes de los feriados en domingo (Gaceta Oficial)', 'https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/280903'],
    ['Decreto Supremo 5510: feriado del 2 de enero de 2026 (Gaceta Oficial)', 'https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/281025'],
    ['Decreto Supremo 5521: feriados nacionales 2026 (Gaceta Oficial)', 'https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/281038'],
    ['Comunicados del Ministerio de Trabajo, Empleo y Previsión Social', 'https://mintrabajo.gob.bo/index.php/lista-comunicados-page/'],
    ['Instructivo de pago del aguinaldo 2026 (Ministerio de Trabajo)', 'https://mintrabajo.gob.bo/wp-content/uploads/2026/11/492309-1.pdf'],
  ],
  note: 'En Bolivia los feriados nacionales los fija el Decreto Supremo 2750 de 2016. Si un feriado de fecha fija cae domingo, se descansa el lunes siguiente; Carnaval, Viernes Santo y Corpus Christi no se mueven porque siempre caen entre semana. Además, el Gobierno suele declarar por decreto feriados adicionales o traslados para cada año, y cada departamento tiene su propio feriado por su efeméride (por ejemplo, La Paz el 16 de julio, Cochabamba el 14 de septiembre y Santa Cruz el 24 de septiembre).',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: boSunday(1, 1), base: fixed(1, 1), rule: SUNDAY_RULE, desc: 'Primer día del año. Feriado nacional con suspensión de actividades públicas y privadas.' },
    { id: 'estado-plurinacional', name: 'Día de la Creación del Estado Plurinacional de Bolivia', short: 'Día del Estado Plurinacional', type: 'feriado', on: boSunday(1, 22), base: fixed(1, 22), rule: SUNDAY_RULE, desc: 'Recuerda la fundación del Estado Plurinacional de Bolivia el 22 de enero de 2010, tras la Constitución de 2009. Es feriado desde el DS 405 de 2010.' },
    { id: 'carnaval', name: 'Carnaval (lunes)', short: 'Carnaval', type: 'feriado', on: fromEaster(-48), desc: 'Primer día del feriado de Carnaval, 48 días antes del Domingo de Pascua. No se traslada.' },
    { id: 'carnaval-martes', name: 'Carnaval (martes)', type: 'feriado', on: fromEaster(-47), countdown: false, desc: 'Martes de ch\'alla: las familias agradecen a la Pachamama por la casa, el negocio y el trabajo. No se traslada.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Feriado de Semana Santa. Depende de la fecha de Pascua y no se traslada.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: boSunday(5, 1), base: fixed(5, 1), rule: SUNDAY_RULE, desc: 'Día Internacional de los Trabajadores, declarado también por la Ley 274 de 2012.' },
    { id: 'corpus-christi', name: 'Corpus Christi', type: 'feriado', on: fromEaster(60), desc: 'Fiesta de la Eucaristía, 60 días después de Pascua; siempre cae jueves. No se traslada.' },
    { id: 'ano-nuevo-andino', name: 'Año Nuevo Andino Amazónico Chaqueño', short: 'Año Nuevo Andino', type: 'feriado', on: boSunday(6, 21), base: fixed(6, 21), rule: SUNDAY_RULE, desc: 'Celebra el solsticio de invierno y el inicio de un nuevo ciclo agrícola (Willkakuti, el regreso del sol). Lleva este nombre desde el DS 5019 de 2023.' },
    { id: 'independencia', name: 'Día de la Independencia de Bolivia', short: 'Día de la Independencia', type: 'feriado', on: boSunday(8, 6), base: fixed(8, 6), rule: SUNDAY_RULE, desc: 'Recuerda la firma del Acta de Independencia en Chuquisaca (hoy Sucre), el 6 de agosto de 1825.' },
    { id: 'integracion-boliviana', name: 'Día Nacional de la Integración Boliviana', short: 'Día de la Integración', type: 'observancia', on: fixed(9, 27), from: 2026, countdown: false, desc: 'Fecha creada por el DS 5521 de 2026 para promover la unidad entre regiones. Se trabaja con normalidad.' },
    { id: 'difuntos', name: 'Día de Todos los Difuntos', short: 'Todos Santos', type: 'feriado', on: boSunday(11, 2), base: fixed(11, 2), rule: 'Si cae domingo, se descansa el lunes siguiente (DS 5483 de 2025; antes no se trasladaba).', desc: 'Todos Santos: las familias reciben a las almas con mesas de t\'antawawas, masitas y la comida favorita de sus difuntos.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: boSunday(12, 25), base: fixed(12, 25), rule: SUNDAY_RULE, desc: 'Celebración del nacimiento de Jesús. Feriado nacional con suspensión de actividades.' },
  ],
  extras: {
    2026: [
      { id: 'feriado-2-enero-2026', name: 'Feriado nacional adicional', type: 'especial', date: '2026-01-02', desc: 'Feriado nacional por única vez para promover el turismo interno (DS 5510 de 29 de diciembre de 2025).' },
      { id: 'estado-plurinacional', name: 'Día de la Creación del Estado Plurinacional de Bolivia', short: 'Día del Estado Plurinacional', type: 'feriado', date: '2026-01-23', base: '2026-01-22', countdown: true, rule: 'En 2026 el descanso pasó del jueves 22 al viernes 23 de enero (DS 5521).', desc: 'Recuerda la fundación del Estado Plurinacional de Bolivia el 22 de enero de 2010. En 2026 el jueves 22 se trabajó y el feriado se descansó el viernes 23 (DS 5521).' },
      { id: 'corpus-christi-viernes-2026', name: 'Feriado adicional de Corpus Christi', type: 'especial', date: '2026-06-05', desc: 'Feriado nacional adicional, sólo en 2026, para promover el turismo interno (DS 5521).' },
      { id: 'independencia-viernes-2026', name: 'Feriado adicional por la Independencia', type: 'especial', date: '2026-08-07', desc: 'Feriado nacional adicional, sólo en 2026, por el 201 aniversario de la Independencia (DS 5521).' },
    ],
  },
  payday: { id: 'aguinaldo', name: 'el aguinaldo', title: 'Aguinaldo de Navidad', deadline: [[12, 20]], text: 'El aguinaldo de Navidad equivale a un mes de sueldo (25 días de salario para obreros), o la parte proporcional si trabajaste menos del año, y debe pagarse a más tardar el 20 de diciembre. Si se paga tarde, el empleador debe pagarlo doble (Ley de 18 de diciembre de 1944 y Resolución Ministerial 712/03).' },
};
