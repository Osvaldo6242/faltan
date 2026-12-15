// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Nicaragua, Código del Trabajo (Ley 185):
//  · Art. 66, texto de la Ley 1272 (La Gaceta 11 del 20 de enero de 2026): 1 y 18 de enero; 2 y 21 de
//    febrero; Jueves y Viernes Santos; 1 y 30 de mayo; 19 de julio; 14 y 15 de septiembre; 8 de
//    noviembre; 8 y 25 de diciembre. La Ley 1272 entró en vigor el 20 de enero de 2026, así que el
//    18 de enero cuenta desde 2027. El 30 de mayo ya era feriado por la Ley 1118 de 2022.
//  · Art. 67: asueto remunerado el 1 y el 10 de agosto sólo en la ciudad de Managua (Santo Domingo).
//  · Art. 68: el feriado que coincide con el séptimo día "será compensado". No hay regla automática:
//    el MITRAB anuncia cada vez si el descanso pasa al lunes (lo hizo con el 19 de julio de 2026).

// ═══════════════════════════ NICARAGUA ═══════════════════════════
module.exports = {
  pendingYear: {
    2027: 'En 2027 caen en domingo el 21 de febrero, el 30 de mayo y, en Managua, el 1 de agosto. El art. 68 del Código del Trabajo manda compensar el feriado que coincide con el séptimo día, pero el Ministerio del Trabajo (MITRAB) decide cada vez si da libre el lunes: lo hizo con el 19 de julio de 2026 y no con el 8 de noviembre de 2026. Los comunicados de 2027 todavía no se publican; los agregaremos cuando salgan.',
  },
  code: 'ni', name: 'Nicaragua', de: 'de Nicaragua', en: 'en Nicaragua', locale: 'es-NI', hemisphere: 'N',
  word: 'feriados', Word: 'Feriados', slug: 'feriados', one: 'feriado',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Managua'],
  law: 'Código del Trabajo (Ley 185), arts. 66 a 68; art. 66 reformado por la Ley 1272 de 2026',
  sources: [
    ['Ley 1272: reforma del art. 66 del Código del Trabajo, La Gaceta 11 del 20 de enero de 2026 (Asamblea Nacional, PDF)', 'http://legislacion.asamblea.gob.ni/SILEG/Gacetas.nsf/15a7e7ceb5efa9c6062576eb0060b321/4aa0914f0a235df506258d85005e1f35/$FILE/Ley%20N%C2%B0.%201272,%20Ley%20que%20Declara%20el%2018%20de%20ene,%2002%20de%20feb,%20%2021%20de%20Feb%20y%2008%20de%20nov%20Feriados%20Nacionales.pdf'],
    ['Ley 1272 en el registro de leyes publicadas en La Gaceta (Asamblea Nacional)', 'http://legislacion.asamblea.gob.ni/SILEG/Gacetas.nsf/15a7e7ceb5efa9c6062576eb0060b321/4aa0914f0a235df506258d85005e1f35'],
    ['Código del Trabajo, Ley 185, La Gaceta 205 del 30 de octubre de 1996 (arts. 67, 68 y 93 a 99; copia de la Biblioteca Enrique Bolaños, PDF)', 'https://sajurin.enriquebolanos.org/docs/96LEY%20185.pdf'],
    ['MITRAB: el lunes 20 de julio de 2026, reposición del feriado del domingo 19 (El 19 Digital)', 'https://www.el19digital.com/articulos/ver/179374-declaran-el-20-de-julio-como-dia-de-reposicion-del-feriado-nacional-del-domingo-19'],
    ['Comunicado del MITRAB: 8 de diciembre de 2026, feriado nacional (El 19 Digital)', 'https://www.el19digital.com/articulos/ver/184947-comunicado-de-nuestro-ministerio-del-trabajo-vacaciones-8-de-diciembre'],
  ],
  note: 'En Nicaragua los feriados nacionales los fija el artículo 66 del Código del Trabajo. La Ley 1272, vigente desde el 20 de enero de 2026, sumó cuatro: el 18 de enero, el 2 y el 21 de febrero y el 8 de noviembre. Los feriados se descansan en su fecha. Si uno cae en domingo, el artículo 68 manda compensarlo, y el Ministerio del Trabajo (MITRAB) decide cada vez si da libre el lunes siguiente. En la ciudad de Managua también son asueto el 1 y el 10 de agosto, por las fiestas de Santo Domingo (art. 67); en otros municipios, el día principal de su fiesta patronal. El Gobierno puede declarar asuetos extra, con goce de salario o a cuenta de vacaciones, y suele dar vacaciones colectivas a los empleados del Estado en Semana Santa y fin de año.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año. Feriado nacional con derecho a descanso y salario (Código del Trabajo, art. 66).' },
    { id: 'ruben-dario', name: 'Natalicio de Rubén Darío', short: 'Día de Rubén Darío', type: 'feriado', on: fixed(1, 18), from: 2027, desc: 'Recuerda el nacimiento del poeta Rubén Darío, el 18 de enero de 1867, figura mayor del modernismo. Es feriado desde 2027, porque la Ley 1272 entró en vigor el 20 de enero de 2026, dos días después de la fecha.' },
    { id: 'reconciliacion-y-paz', name: 'Día Nacional de la Reconciliación y la Paz', short: 'Día de la Reconciliación', type: 'feriado', on: fixed(2, 2), from: 2026, desc: 'Celebra la vida del cardenal Miguel Obando y Bravo, nacido el 2 de febrero de 1926. Feriado nacional desde 2026 (Ley 1272).' },
    { id: 'augusto-c-sandino', name: 'Día de Augusto C. Sandino', short: 'Día de Sandino', type: 'feriado', on: fixed(2, 21), from: 2026, desc: 'Homenaje al general Augusto C. Sandino, asesinado el 21 de febrero de 1934. Feriado nacional desde 2026 (Ley 1272).', pending: { 2027: 'En 2027 cae domingo; falta saber si el MITRAB da libre el lunes 22 de febrero.' } },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), desc: 'Semana Santa. Depende de la fecha de Pascua. Muchas familias van a la playa o a los ríos.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Semana Santa: recuerda la muerte de Jesús, con procesiones en todo el país. El Sábado Santo no es feriado.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Día Internacional de los Trabajadores.' },
    { id: 'dia-de-las-madres', name: 'Día de las Madres', type: 'feriado', on: fixed(5, 30), desc: 'Nicaragua lo celebra siempre el 30 de mayo. Es feriado nacional, con descanso y salario, desde la Ley 1118 de 2022.', pending: { 2027: 'En 2027 cae domingo; falta saber si el MITRAB da libre el lunes 31 de mayo.' } },
    { id: 'revolucion', name: 'Día de la Revolución (19 de Julio)', short: '19 de Julio', type: 'feriado', on: fixed(7, 19), desc: 'Aniversario del triunfo de la Revolución Popular Sandinista, el 19 de julio de 1979, que puso fin a la dictadura de los Somoza.' },
    { id: 'santo-domingo-bajada', name: 'Santo Domingo en Managua: bajada (1 de agosto)', short: 'Santo Domingo (Managua)', type: 'regional', on: fixed(8, 1), countdown: false, desc: 'Asueto remunerado sólo en la ciudad de Managua, por la bajada de Santo Domingo de Guzmán (Código del Trabajo, art. 67). En el resto del país es un día laboral.', pending: { 2027: 'En 2027 cae domingo; falta saber si el MITRAB da libre el lunes 2 de agosto en Managua.' } },
    { id: 'santo-domingo-subida', name: 'Santo Domingo en Managua: subida (10 de agosto)', short: 'Santo Domingo (Managua)', type: 'regional', on: fixed(8, 10), countdown: false, desc: 'Asueto remunerado sólo en la ciudad de Managua, cuando la imagen de Santo Domingo regresa a su santuario (Código del Trabajo, art. 67). En el resto del país es un día laboral.' },
    { id: 'batalla-de-san-jacinto', name: 'Batalla de San Jacinto', type: 'feriado', on: fixed(9, 14), desc: 'Recuerda la victoria del 14 de septiembre de 1856 sobre los filibusteros de William Walker en la hacienda San Jacinto. Con el 15 forma las fiestas patrias.' },
    { id: 'independencia', name: 'Día de la Independencia', type: 'feriado', on: fixed(9, 15), desc: 'Recuerda la firma del Acta de Independencia de Centroamérica, el 15 de septiembre de 1821. Hay desfiles patrios en todo el país.' },
    { id: 'carlos-fonseca', name: 'Día de Carlos Fonseca Amador', short: 'Día de Carlos Fonseca', type: 'feriado', on: fixed(11, 8), from: 2026, desc: 'Homenaje a Carlos Fonseca Amador, fundador del Frente Sandinista, muerto el 8 de noviembre de 1976. Feriado nacional desde 2026 (Ley 1272).' },
    { id: 'purisima', name: 'Inmaculada Concepción de María (La Purísima)', short: 'La Purísima', type: 'feriado', on: fixed(12, 8), desc: 'Fiesta de la Inmaculada Concepción. La noche del 7 de diciembre es La Gritería, con altares y cantos a la Virgen; el 7 no es feriado.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús. El 24 de diciembre no es feriado.' },
  ],
  // Respuesta a "¿Qué pasa si trabajo un feriado?" (la usa build.js).
  work: 'Si trabajas un feriado, ese día se paga como jornada extraordinaria, es decir, con el doble del salario ordinario (Código del Trabajo, arts. 62 y 68). La ley sólo permite trabajar en feriado en servicios que no pueden interrumpirse, reparaciones urgentes, labores que dependen del clima y la venta de alimentos (art. 69).',
  extras: {
    2026: [
      { id: 'reposicion-19-de-julio-2026', name: 'Reposición del 19 de Julio', type: 'feriado', date: '2026-07-20', desc: 'El 19 de julio de 2026 cayó domingo. El MITRAB declaró el lunes 20 día de reposición, con goce de salario para el sector público y el privado (Código del Trabajo, art. 68).' },
    ],
  },
  payday: { id: 'decimo-tercer-mes', slug: 'el-decimo-tercer-mes', name: 'el décimo tercer mes', title: 'Décimo tercer mes', deadline: [[12, 10]], text: 'El décimo tercer mes, que muchos llaman aguinaldo, es un mes de salario adicional por cada año de trabajo, o la parte proporcional si trabajaste más de un mes y menos de un año. Se calcula con el último salario mensual y no paga impuestos ni deducciones. Debe pagarse dentro de los primeros diez días de diciembre; si se atrasa, el empleador debe un día de salario por cada día de retraso (Código del Trabajo, arts. 93 a 97).' },
};
