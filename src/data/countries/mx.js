// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// ═══════════════════════════ MÉXICO ═══════════════════════════
module.exports = {
  code: 'mx', name: 'México', de: 'de México', en: 'en México', locale: 'es-MX', hemisphere: 'N',
  word: 'días festivos', Word: 'Días festivos', slug: 'dias-festivos', one: 'día festivo',
  bridge: 'puentes', Bridge: 'Puentes', bridgeOne: 'puente', bridgeSlug: 'puentes',
  tz: ['America/Mexico_City', 'America/Monterrey', 'America/Tijuana', 'America/Cancun', 'America/Merida', 'America/Chihuahua', 'America/Hermosillo', 'America/Mazatlan', 'America/Matamoros', 'America/Bahia_Banderas', 'America/Ciudad_Juarez', 'America/Ojinaga'],
  law: 'Ley Federal del Trabajo, artículo 74',
  sources: [
    ['Ley Federal del Trabajo, art. 74 (Cámara de Diputados)', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf'],
    ['Secretaría del Trabajo y Previsión Social', 'https://www.gob.mx/stps'],
    ['Calendario de días inhábiles bancarios (CNBV)', 'https://www.gob.mx/cnbv'],
    ['Calendario escolar SEP 2026-2027 (Acuerdo 07/07/26, DOF)', 'https://www.gob.mx/sep/prensa/boletin-235-publica-sep-calendario-escolar-2026-2027-para-educacion-basica-y-normal'],
  ],
  note: 'En México sólo los días del artículo 74 de la Ley Federal del Trabajo son de descanso obligatorio. Si te toca trabajarlos, la ley te da derecho a cobrar salario doble además de tu sueldo normal (salario triple en total).',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año. Es día de descanso obligatorio con goce de sueldo.' },
    { id: 'dia-de-la-constitucion', name: 'Día de la Constitución', type: 'feriado', on: (y) => nthWeekday(y, 2, 1, 1), base: fixed(2, 5), rule: 'Se conmemora el 5 de febrero y se descansa el primer lunes de febrero.', desc: 'Recuerda la promulgación de la Constitución Política de los Estados Unidos Mexicanos, firmada en Querétaro el 5 de febrero de 1917.' },
    { id: 'natalicio-de-benito-juarez', name: 'Natalicio de Benito Juárez', type: 'feriado', on: (y) => nthWeekday(y, 3, 1, 3), base: fixed(3, 21), rule: 'Se conmemora el 21 de marzo y se descansa el tercer lunes de marzo.', desc: 'Recuerda el nacimiento de Benito Juárez (21 de marzo de 1806, San Pablo Guelatao, Oaxaca), presidente de México y figura central de las Leyes de Reforma.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'no-laborable', on: fromEaster(-3), desc: 'No es descanso obligatorio por ley, pero escuelas, muchas oficinas de gobierno y los bancos cierran.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'no-laborable', on: fromEaster(-2), desc: 'No es descanso obligatorio por ley, pero escuelas, muchas oficinas de gobierno y los bancos cierran.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Homenaje a la lucha obrera por la jornada de ocho horas y a los Mártires de Chicago de 1886.' },
    { id: 'batalla-de-puebla', name: 'Batalla de Puebla', type: 'observancia', on: fixed(5, 5), desc: 'Recuerda la victoria del ejército mexicano sobre el francés el 5 de mayo de 1862. No es descanso obligatorio, pero no hay clases en las escuelas SEP.' },
    { id: 'dia-de-la-independencia', name: 'Día de la Independencia', type: 'feriado', on: fixed(9, 16), desc: 'Celebra el inicio de la lucha de Independencia con el Grito de Dolores de Miguel Hidalgo, la madrugada del 16 de septiembre de 1810. La noche del 15 se da el Grito en todas las plazas del país.' },
    { id: 'transmision-del-poder-ejecutivo', name: 'Transmisión del Poder Ejecutivo Federal', type: 'feriado', on: fixed(10, 1), when: (y) => y >= 2024 && (y - 2024) % 6 === 0, desc: 'Día en que la persona electa asume la Presidencia. Es descanso obligatorio sólo cada seis años: el próximo es el 1 de octubre de 2030.' },
    { id: 'dia-de-muertos', name: 'Día de Muertos', type: 'observancia', on: fixed(11, 2), desc: 'Tradición mexicana declarada Patrimonio Cultural Inmaterial por la UNESCO en 2008. No es descanso obligatorio por ley; es día inhábil para los bancos.' },
    { id: 'dia-de-la-revolucion', name: 'Día de la Revolución Mexicana', type: 'feriado', on: (y) => nthWeekday(y, 11, 1, 3), base: fixed(11, 20), rule: 'Se conmemora el 20 de noviembre y se descansa el tercer lunes de noviembre.', desc: 'Recuerda el inicio de la Revolución Mexicana, convocada por Francisco I. Madero en el Plan de San Luis para el 20 de noviembre de 1910.' },
    { id: 'dia-de-la-virgen-de-guadalupe', name: 'Día de la Virgen de Guadalupe', type: 'observancia', on: fixed(12, 12), desc: 'Millones de peregrinos llegan a la Basílica de Guadalupe. No es descanso obligatorio por ley; es día inhábil para los bancos.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús. Es día de descanso obligatorio con goce de sueldo.' },
  ],
  extras: {
    2027: [{ id: 'jornada-electoral', name: 'Jornada electoral federal', type: 'especial', date: '2027-06-06', desc: 'Elecciones federales intermedias. La Ley Federal del Trabajo (art. 74, fracción IX) hace descanso obligatorio el día de la jornada electoral ordinaria.' }],
  },
  school: {
    name: 'Calendario escolar SEP 2026-2027', slug: 'calendario-escolar-sep-2026-2027', cycle: '2026-2027',
    source: ['Acuerdo 07/07/26 (DOF, 15 de julio de 2026)', 'https://www.gob.mx/sep/prensa/boletin-235-publica-sep-calendario-escolar-2026-2027-para-educacion-basica-y-normal'],
    note: 'Calendario de educación básica (preescolar, primaria y secundaria) con 185 días de clase. Algunos estados publican ajustes propios.',
    start: '2026-08-31', end: '2027-07-09',
    off: [
      ['2026-09-16', 'Suspensión de clases: Día de la Independencia'],
      ['2026-09-25', 'Consejo Técnico Escolar (sin clases)'],
      ['2026-10-30', 'Consejo Técnico Escolar (sin clases)'],
      ['2026-11-02', 'Suspensión de clases: Día de Muertos'],
      ['2026-11-16', 'Suspensión de clases: Revolución Mexicana'],
      ['2026-11-27', 'Consejo Técnico Escolar (sin clases)'],
      ['2027-01-06', 'Suspensión de clases: Día de Reyes'],
      ['2027-01-29', 'Consejo Técnico Escolar (sin clases)'],
      ['2027-02-01', 'Suspensión de clases: Día de la Constitución'],
      ['2027-02-26', 'Consejo Técnico Escolar (sin clases)'],
      ['2027-03-15', 'Suspensión de clases: Natalicio de Benito Juárez'],
      ['2027-04-30', 'Consejo Técnico Escolar (sin clases)'],
      ['2027-05-05', 'Suspensión de clases: Batalla de Puebla'],
      ['2027-05-28', 'Consejo Técnico Escolar (sin clases)'],
      ['2027-06-25', 'Consejo Técnico Escolar (sin clases)'],
    ],
    breaks: [
      ['2026-12-21', '2027-01-05', 'Vacaciones de invierno', 'Regreso a clases el jueves 7 de enero de 2027 (el 6 es suspensión por Día de Reyes).'],
      ['2027-03-22', '2027-04-02', 'Vacaciones de primavera (Semana Santa y de Pascua)', 'Regreso a clases el lunes 5 de abril de 2027.'],
    ],
  },
  payday: { id: 'aguinaldo', name: 'el aguinaldo', title: 'Aguinaldo', deadline: [[12, 20]], text: 'La Ley Federal del Trabajo (art. 87) obliga a pagar el aguinaldo antes del 20 de diciembre: mínimo 15 días de salario, o la parte proporcional si no trabajaste el año completo.' },
};
