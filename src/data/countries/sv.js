// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// El Salvador no traslada asuetos: si uno cae en el día de descanso semanal, el trabajador sólo
// recibe su salario básico (Código de Trabajo, art. 194). Por eso todas las reglas son fechas fijas
// o dependen de la Pascua.
//  · Art. 190 (reformado por el D.L. 408 de 1995): 1 de enero; jueves, viernes y sábado santos;
//    1 de mayo; 6 de agosto; 15 de septiembre; 2 de noviembre; 25 de diciembre. Además, el 3 y el
//    5 de agosto sólo en la ciudad de San Salvador, y en el resto del país el día principal de la
//    fiesta patronal de cada lugar.
//  · D.L. 339 de 2016: 10 de mayo, Día de la Madre, asueto nacional para el sector público y privado.
//  · D.L. 208 de 2012: 17 de junio, Día del Padre, con asueto remunerado.
//  · Ley de Asuetos, Vacaciones y Licencias de los Empleados Públicos, art. 1: 22 de junio, sólo
//    para los educadores del sector público.

// ═══════════════════════════ EL SALVADOR ═══════════════════════════
module.exports = {
  code: 'sv', name: 'El Salvador', de: 'de El Salvador', en: 'en El Salvador', locale: 'es-SV', hemisphere: 'N',
  word: 'asuetos', Word: 'Asuetos', slug: 'asuetos', one: 'asueto',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/El_Salvador'],
  law: 'Código de Trabajo (Decreto Legislativo 15 de 1972), arts. 190 a 194; Decreto Legislativo 339 de 2016 (Día de la Madre) y Decreto Legislativo 208 de 2012 (Día del Padre)',
  sources: [
    ['Código de Trabajo, arts. 190 a 202: días de asueto y aguinaldo (Asamblea Legislativa, PDF)', 'https://www.asamblea.gob.sv/sites/default/files/documents/decretos/AD778A29-F1B3-495E-AE19-E2B05D93685D.pdf'],
    ['Decreto Legislativo 339 de 2016: 10 de mayo, Día de la Madre, asueto nacional (Corte Suprema de Justicia, PDF)', 'https://www.jurisprudencia.gob.sv/DocumentosBoveda/D/2/2010-2019/2016/04/B815C.PDF'],
    ['Decreto Legislativo 208 de 2012: 17 de junio, Día del Padre, con asueto remunerado (Corte Suprema de Justicia, PDF)', 'https://www.jurisprudencia.gob.sv/DocumentosBoveda/D/2/2010-2019/2012/12/9DCC7.PDF'],
    ['Ministerio de Trabajo: asuetos del 3, 5 y 6 de agosto de 2026', 'https://www.mtps.gob.sv/2026/07/31/despliegue-nacional-de-inspeccion-laboral-durante-las-vacaciones-agostinas/'],
    ['Ministerio de Trabajo: asuetos de Semana Santa 2026', 'https://www.mtps.gob.sv/2026/03/23/voceria-oficial-informa-sobre-derechos-laborales-en-fechas-de-asueto/'],
    ['Ley de Asuetos, Vacaciones y Licencias de los Empleados Públicos (Ministerio de Trabajo)', 'https://www.mtps.gob.sv/download/decreto-no-17-asuetos-vacaciones-licencias-de-empleados-publicos/'],
    ['Decreto Legislativo 669 de 2026: nuevo plazo del aguinaldo (Asamblea Legislativa, PDF)', 'https://www.asamblea.gob.sv/sites/default/files/documents/decretos/98633F21-1B35-4C57-90DF-AE27B1CB102F.pdf'],
  ],
  note: 'En El Salvador los días de asueto remunerado los fija el artículo 190 del Código de Trabajo, más el Día de la Madre (10 de mayo) y el Día del Padre (17 de junio), que se sumaron por decreto. Se descansan en su fecha: si un asueto cae en domingo no pasa al lunes, y el trabajador sólo recibe su salario básico (art. 194). En la ciudad de San Salvador también son asueto el 3 y el 5 de agosto; en el resto del país, cada municipio suma el día principal de su fiesta patronal. En el sector privado, el 24 y el 31 de diciembre son días laborales. Los empleados públicos tienen además vacaciones en Semana Santa, del 1 al 6 de agosto y del 24 de diciembre al 2 de enero, por la Ley de Asuetos de los Empleados Públicos. La Asamblea Legislativa puede decretar asuetos extra, como hizo con el 26 de diciembre de 2022.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año. Asueto remunerado (Código de Trabajo, art. 190).' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), desc: 'Primer asueto de Semana Santa. Depende de la fecha de Pascua. El Código de Trabajo da libres el jueves, el viernes y el sábado santos.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Asueto de Semana Santa. Recuerda la muerte de Jesús, con procesiones del Santo Entierro y alfombras en muchas ciudades. Depende de la fecha de Pascua.' },
    { id: 'sabado-santo', name: 'Sábado Santo', type: 'feriado', on: fromEaster(-1), countdown: false, desc: 'Tercer asueto de Semana Santa según el art. 190 del Código de Trabajo. Importa sobre todo a quienes trabajan los sábados.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Día Internacional de los Trabajadores. Asueto remunerado en todo el país.' },
    { id: 'dia-de-la-madre', name: 'Día de la Madre', type: 'feriado', on: fixed(5, 10), desc: 'Asueto nacional remunerado para el sector público y el privado desde el Decreto Legislativo 339 de 2016. Antes sólo lo tenían los empleados públicos.' },
    { id: 'dia-del-padre', name: 'Día del Padre', type: 'feriado', on: fixed(6, 17), desc: 'Asueto remunerado desde el Decreto Legislativo 208 de 2012. A diferencia de otros países, no se celebra el tercer domingo de junio sino siempre el 17.' },
    { id: 'dia-del-maestro', name: 'Día del Maestro', type: 'no-laborable', on: fixed(6, 22), countdown: false, desc: 'Asueto remunerado sólo para los educadores del sector público (Ley de Asuetos de los Empleados Públicos, art. 1). Para los demás es un día laboral normal.' },
    { id: 'fiestas-agostinas-3', name: 'Fiestas Agostinas en San Salvador (3 de agosto)', short: 'Fiestas Agostinas (San Salvador)', type: 'regional', on: fixed(8, 3), countdown: false, desc: 'Asueto remunerado sólo en la ciudad de San Salvador, por las fiestas del Divino Salvador del Mundo (Código de Trabajo, art. 190). En el resto del país es un día laboral.' },
    { id: 'fiestas-agostinas-5', name: 'Fiestas Agostinas en San Salvador (5 de agosto)', short: 'Fiestas Agostinas (San Salvador)', type: 'regional', on: fixed(8, 5), countdown: false, desc: 'Asueto remunerado sólo en la ciudad de San Salvador, víspera del día del Divino Salvador del Mundo (Código de Trabajo, art. 190). En el resto del país es un día laboral.' },
    { id: 'fiestas-agostinas', name: 'Día del Divino Salvador del Mundo (Fiestas Agostinas)', short: 'Día del Salvador del Mundo', type: 'feriado', on: fixed(8, 6), desc: 'Fiesta del patrono del país y de San Salvador, con la que culminan las Fiestas Agostinas. Es el único día de agosto que es asueto en todo el país.' },
    { id: 'independencia', name: 'Día de la Independencia', type: 'feriado', on: fixed(9, 15), desc: 'Recuerda la firma del Acta de Independencia de Centroamérica, el 15 de septiembre de 1821. Hay desfiles patrios en todo el país.' },
    { id: 'dia-de-los-difuntos', name: 'Día de los Difuntos', type: 'feriado', on: fixed(11, 2), desc: 'Día de los Fieles Difuntos: las familias visitan y adornan las tumbas de sus seres queridos. El 1 de noviembre no es asueto.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús. El 24 de diciembre es un día laboral, aunque muchas empresas dan la tarde libre.' },
  ],
  // Respuesta a "¿Qué pasa si trabajo un asueto?" (la usa build.js).
  work: 'Si trabajas un asueto, se te paga el salario ordinario más un recargo del 100%, es decir, el doble (Código de Trabajo, arts. 192 y 193). Si el asueto coincide con tu día de descanso semanal y lo trabajas, además te corresponde un día de descanso compensatorio remunerado (art. 194).',
  extras: {},
  payday: { id: 'aguinaldo', name: 'el aguinaldo', title: 'Aguinaldo', deadline: [[12, 20]], text: 'El aguinaldo es una prima anual: 15 días de salario si tienes de uno a tres años con el mismo patrono, 19 días de tres a diez años y 21 días desde diez años; si al 12 de diciembre no cumples un año, recibes la parte proporcional (Código de Trabajo, arts. 196 a 198). Desde el Decreto Legislativo 669 de 2026, el patrono puede pagarlo entre el 1 de octubre y el 20 de diciembre, en un solo pago y nunca después del 20 de diciembre (art. 200).' },
};
