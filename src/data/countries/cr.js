// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Costa Rica, Código de Trabajo, art. 148 (texto vigente en SINALEVI, versión 64):
//  · De pago obligatorio: 1 de enero, 11 de abril, Jueves y Viernes Santos, 1 de mayo, 25 de julio,
//    15 de agosto, 15 de setiembre y 25 de diciembre.
//  · De pago no obligatorio (también son feriados: nadie está obligado a trabajarlos): 2 y 31 de agosto
//    y 1 de diciembre (Ley 9803 de 2020 y Ley 10050 de 2021).
//  · El 12 de octubre "no regirá como día feriado" y el 25 de julio nunca se traslada (Ley 10438 de 2024).
//  · No hay traslados a lunes: el transitorio de la Ley 9875 (reformado por las leyes 10396 y 10438)
//    sólo movió feriados de 2020 a 2024. Las cartas del MTSS para 2026 y 2027 confirman las fechas.
const NO_OBLIGATORIO = 'Feriado de pago no obligatorio: nadie está obligado a trabajarlo, pero quien cobra por semana no recibe pago por ese día si no lo trabaja.';

// ═══════════════════════════ COSTA RICA ═══════════════════════════
module.exports = {
  pendingYear: {
    2027: 'En la Asamblea Legislativa hay un proyecto de ley (expediente 25.593) para pasar a lunes cinco feriados: el 11 de abril, el 25 de julio, el 2 y el 31 de agosto y el 1 de diciembre. No se ha aprobado, así que cada feriado se celebra en su fecha. Si la ley se aprueba, actualizaremos el calendario.',
  },
  code: 'cr', name: 'Costa Rica', de: 'de Costa Rica', en: 'en Costa Rica', locale: 'es-CR', hemisphere: 'N',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Costa_Rica'],
  law: 'Código de Trabajo, artículos 147 a 152 (art. 148 reformado por las leyes 9803 de 2020, 10050 de 2021 y 10438 de 2024)',
  sources: [
    ['Código de Trabajo, art. 148 (SINALEVI, Procuraduría General de la República)', 'https://sinalevi.go.cr/ResultadosNormativa/Informacion?param1=8045&param2=&param3=1&param4='],
    ['MTSS: aplicación de feriados del año 2027 (PDF)', 'https://www.mtss.go.cr/temas-laborales/feriados/feriados_calendario_2027.pdf'],
    ['MTSS: aplicación de feriados del año 2026 (PDF)', 'https://www.mtss.go.cr/temas-laborales/feriados/feriados_calendario_2026.pdf'],
    ['MTSS: preguntas frecuentes sobre el aguinaldo (PDF)', 'https://www.mtss.go.cr/temas-laborales/aguinaldo/preguntas_frecuentes.pdf'],
  ],
  note: 'En Costa Rica hay 12 feriados (Código de Trabajo, art. 148). Nueve son de pago obligatorio. El 2 y el 31 de agosto y el 1 de diciembre son de pago no obligatorio: nadie está obligado a trabajarlos, pero quien cobra por semana no recibe pago por ese día si no lo trabaja. Con pago mensual, los 12 feriados ya vienen incluidos en el salario. Desde 2025 cada feriado se celebra en su fecha, aunque caiga en fin de semana: los traslados a lunes de 2020 a 2024 fueron temporales.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año. Feriado de pago obligatorio.' },
    { id: 'juan-santamaria', name: 'Día de Juan Santamaría', type: 'feriado', on: fixed(4, 11), desc: 'Recuerda a Juan Santamaría, héroe de la Batalla de Rivas (11 de abril de 1856) contra los filibusteros de William Walker. Feriado de pago obligatorio; no se traslada.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), desc: 'Semana Santa. Depende de la fecha de Pascua. Feriado de pago obligatorio.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Semana Santa: recuerda la muerte de Jesús, con procesiones en todo el país. Feriado de pago obligatorio.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Día Internacional de las Personas Trabajadoras. Feriado de pago obligatorio.' },
    { id: 'anexion-de-nicoya', name: 'Anexión del Partido de Nicoya', short: 'Anexión de Nicoya', type: 'feriado', on: fixed(7, 25), desc: 'Recuerda la incorporación del Partido de Nicoya (hoy Guanacaste) a Costa Rica, el 25 de julio de 1824. Feriado de pago obligatorio; por ley se celebra siempre en su fecha.' },
    { id: 'virgen-de-los-angeles', name: 'Día de la Virgen de los Ángeles', short: 'Virgen de los Ángeles', type: 'feriado', on: fixed(8, 2), desc: `Fiesta de la patrona de Costa Rica: miles de personas caminan en romería hasta la Basílica de Cartago. ${NO_OBLIGATORIO}` },
    { id: 'dia-de-la-madre', name: 'Día de la Madre', type: 'feriado', on: fixed(8, 15), desc: 'Día de la Madre en Costa Rica; coincide con la Asunción de la Virgen. Feriado de pago obligatorio.' },
    { id: 'persona-negra', name: 'Día de la Persona Negra y la Cultura Afrocostarricense', short: 'Día de la Persona Negra', type: 'feriado', on: fixed(8, 31), desc: `Reconoce el aporte de la población afrodescendiente; agosto es el mes histórico de la afrodescendencia (Ley 10050 de 2021). ${NO_OBLIGATORIO}` },
    { id: 'independencia', name: 'Día de la Independencia', type: 'feriado', on: fixed(9, 15), desc: 'Recuerda la independencia de Centroamérica, firmada el 15 de septiembre de 1821. La noche anterior llega la antorcha y hay desfiles de faroles. Feriado de pago obligatorio.' },
    { id: 'dia-de-las-culturas', name: 'Día de las Culturas', type: 'observancia', on: fixed(10, 12), countdown: false, desc: 'Día de las Culturas (Ley 7426 de 1994). No es feriado: es un día laboral normal. Las escuelas y los colegios lo conmemoran con actos cívicos (Código de Trabajo, art. 148).' },
    { id: 'abolicion-del-ejercito', name: 'Día de la Abolición del Ejército', short: 'Abolición del Ejército', type: 'feriado', on: fixed(12, 1), desc: `Recuerda la abolición del ejército, anunciada por José Figueres Ferrer el 1 de diciembre de 1948; es feriado desde la Ley 9803 de 2020. ${NO_OBLIGATORIO}` },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús. Feriado de pago obligatorio.' },
  ],
  // Respuesta a "¿Qué pasa si trabajo un feriado?" (la usa build.js).
  work: 'Nadie está obligado a trabajar un feriado. Si lo trabajas, el patrono te paga el día doble, y las horas extra de ese día se pagan triple (Ministerio de Trabajo, carta de feriados 2027).',
  extras: {},
  payday: { id: 'aguinaldo', name: 'el aguinaldo', title: 'Aguinaldo', deadline: [[12, 20]], text: 'El aguinaldo es un salario adicional: la suma de todos los salarios ordinarios y extraordinarios ganados del 1 de diciembre del año anterior al 30 de noviembre, dividida entre 12. Se paga dentro de los primeros 20 días de diciembre, es decir, a más tardar el 20. Tiene derecho toda persona con al menos un mes de trabajo continuo para el mismo patrono (Ley 2412 y Ministerio de Trabajo).' },
};
