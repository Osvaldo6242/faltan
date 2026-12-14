// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// ═══════════════════════════ COLOMBIA ═══════════════════════════
module.exports = {
  code: 'co', name: 'Colombia', de: 'de Colombia', en: 'en Colombia', locale: 'es-CO', hemisphere: 'EQ',
  word: 'festivos', Word: 'Festivos', slug: 'festivos', one: 'festivo',
  bridge: 'puentes festivos', Bridge: 'Puentes festivos', bridgeOne: 'puente festivo', bridgeSlug: 'puentes-festivos',
  tz: ['America/Bogota'],
  law: 'Ley 51 de 1983 (Ley Emiliani) y Código Sustantivo del Trabajo, art. 177',
  sources: [
    ['Ley 51 de 1983 – Ley Emiliani (Función Pública, Gestor Normativo)', 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4954'],
    ['Código Sustantivo del Trabajo (Secretaría del Senado)', 'http://www.secretariasenado.gov.co/senado/basedoc/codigo_sustantivo_trabajo.html'],
    ['Ministerio del Trabajo', 'https://www.mintrabajo.gov.co/'],
    ['Ley 2578 de 2026 – festivo de la Virgen de Chiquinquirá (Alcaldía de Bogotá)', 'https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=193309'],
  ],
  note: 'Colombia tiene 19 festivos desde 2026. Por la Ley Emiliani, la mayoría se traslada al lunes siguiente, por eso el país tiene tantos puentes festivos.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año. No se traslada.' },
    { id: 'reyes-magos', name: 'Día de los Reyes Magos', type: 'feriado', on: emiliani(1, 6), base: fixed(1, 6), rule: 'Se traslada al lunes siguiente (Ley Emiliani).', desc: 'Epifanía: recuerda la visita de los Reyes Magos al niño Jesús.' },
    { id: 'san-jose', name: 'Día de San José', type: 'feriado', on: emiliani(3, 19), base: fixed(3, 19), rule: 'Se traslada al lunes siguiente (Ley Emiliani).', desc: 'Fiesta de San José, esposo de la Virgen María.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), desc: 'Semana Santa. Depende de la fecha de Pascua y no se traslada.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Semana Santa. Depende de la fecha de Pascua y no se traslada.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Día Internacional de los Trabajadores. No se traslada.' },
    { id: 'ascension', name: 'Ascensión del Señor', type: 'feriado', on: emilianiEaster(39), rule: 'Se celebra 40 días después de Pascua y se traslada al lunes siguiente.', desc: 'Recuerda la ascensión de Jesús al cielo.' },
    { id: 'corpus-christi', name: 'Corpus Christi', type: 'feriado', on: emilianiEaster(60), rule: 'Depende de la Pascua y se traslada al lunes siguiente.', desc: 'Fiesta de la Eucaristía.' },
    { id: 'sagrado-corazon', name: 'Sagrado Corazón de Jesús', type: 'feriado', on: emilianiEaster(68), rule: 'Depende de la Pascua y se traslada al lunes siguiente.', desc: 'Fiesta del Sagrado Corazón de Jesús, al que Colombia está consagrada desde 1902.' },
    { id: 'san-pedro-y-san-pablo', name: 'San Pedro y San Pablo', type: 'feriado', on: emiliani(6, 29), base: fixed(6, 29), rule: 'Se traslada al lunes siguiente (Ley Emiliani).', desc: 'Fiesta de los apóstoles Pedro y Pablo.' },
    { id: 'virgen-de-chiquinquira', name: 'Día de la Virgen de Chiquinquirá', type: 'feriado', on: emiliani(7, 9), base: fixed(7, 9), from: 2026, rule: 'Se conmemora el 9 de julio y se traslada al lunes siguiente.', desc: 'Festivo nuevo creado por la Ley 2578 de 2026 en honor a la patrona de Colombia. Su artículo está demandado ante la Corte Constitucional: si la Corte lo anula, dejaría de ser festivo.' },
    { id: 'dia-de-la-independencia', name: 'Día de la Independencia', type: 'feriado', on: fixed(7, 20), desc: 'Recuerda el Grito de Independencia del 20 de julio de 1810 en Santa Fe de Bogotá. No se traslada.' },
    { id: 'batalla-de-boyaca', name: 'Batalla de Boyacá', type: 'feriado', on: fixed(8, 7), desc: 'Victoria decisiva de la Campaña Libertadora de Simón Bolívar, el 7 de agosto de 1819. No se traslada.' },
    { id: 'asuncion-de-la-virgen', name: 'La Asunción de la Virgen', type: 'feriado', on: emiliani(8, 15), base: fixed(8, 15), rule: 'Se traslada al lunes siguiente (Ley Emiliani).', desc: 'Fiesta de la Asunción de María.' },
    { id: 'dia-de-la-diversidad', name: 'Día de la Diversidad Étnica y Cultural', type: 'feriado', on: emiliani(10, 12), base: fixed(10, 12), rule: 'Se traslada al lunes siguiente (Ley Emiliani).', desc: 'Antes llamado Día de la Raza (la Ley 2347 de 2024 le cambió el nombre). Recuerda el 12 de octubre de 1492 y celebra la diversidad del país.' },
    { id: 'todos-los-santos', name: 'Día de Todos los Santos', type: 'feriado', on: emiliani(11, 1), base: fixed(11, 1), rule: 'Se traslada al lunes siguiente (Ley Emiliani).', desc: 'Fiesta en honor de todos los santos.' },
    { id: 'independencia-de-cartagena', name: 'Independencia de Cartagena', type: 'feriado', on: emiliani(11, 11), base: fixed(11, 11), rule: 'Se traslada al lunes siguiente (Ley Emiliani).', desc: 'Recuerda la declaración de independencia absoluta de Cartagena, el 11 de noviembre de 1811.' },
    { id: 'inmaculada-concepcion', name: 'Día de la Inmaculada Concepción', type: 'feriado', on: fixed(12, 8), desc: 'Va precedido del Día de las Velitas, la noche del 7 de diciembre. No se traslada.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús. No se traslada.' },
  ],
  extras: {},
  payday: { id: 'prima', name: 'la prima', title: 'Prima de servicios', deadline: [[6, 30], [12, 20]], text: 'La prima de servicios equivale a 30 días de salario por año y se paga en dos partes: a más tardar el 30 de junio y dentro de los primeros 20 días de diciembre (Código Sustantivo del Trabajo, art. 306).' },
};
