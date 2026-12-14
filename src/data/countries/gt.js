// Ver src/data/countries/README del formato en CLAUDE.md.
const H = require('./_helpers');
const { D, iso, easter, addDays, nthWeekday, toNextMonday, arMove, clMove, clEvangelical, usObserved, juneSolsticeChile, fixed, fromEaster, emiliani, emilianiEaster } = H;

// Guatemala, Decreto 42-2010 art. 2 (reformado por el Decreto 19-2018): martes o miércoles → lunes anterior;
// jueves, viernes, sábado o domingo → lunes siguiente. Tras la sentencia de la Corte de Constitucionalidad
// (expediente 5536-2018) sólo se aplica al 30 de junio.
function gtMove(s) {
  const w = D.weekday(s);
  if (w === 2 || w === 3) return addDays(s, 1 - w);
  if (w >= 4) return addDays(s, 8 - w);
  if (w === 0) return addDays(s, 1);
  return s;
}

// ═══════════════════════════ GUATEMALA ═══════════════════════════
module.exports = {
  pendingYear: {
    2026: 'Todavía no se publicó si el Gobierno dará permiso extra a los servidores públicos por Navidad y Fin de Año 2026 (en 2025 lo hizo con el Acuerdo Gubernativo 222-2025). Si sale el acuerdo, lo agregaremos.',
    2027: 'Los permisos con goce de salario sólo para el sector público (como el Miércoles Santo o el lunes antes de un asueto) se aprueban cada año por acuerdo gubernativo; los de 2027 aún no se publican. En el Congreso hay iniciativas para ampliar el descanso de Semana Santa, pero ninguna se ha aprobado.',
  },
  code: 'gt', name: 'Guatemala', de: 'de Guatemala', en: 'en Guatemala', locale: 'es-GT', hemisphere: 'N',
  word: 'asuetos', Word: 'Asuetos', slug: 'asuetos', one: 'asueto',
  bridge: 'fines de semana largos', Bridge: 'Fines de semana largos', bridgeOne: 'fin de semana largo', bridgeSlug: 'fines-de-semana-largos',
  tz: ['America/Guatemala'],
  law: 'Código de Trabajo (Decreto 1441), art. 127, y Ley que Promueve el Turismo Interno (Decreto 42-2010, reformado por el Decreto 19-2018)',
  sources: [
    ['Código de Trabajo, art. 127 (Ministerio de Trabajo y Previsión Social)', 'https://mintrabajo.gob.gt/wp-content/uploads/2026/06/Codigo-de-Trabajo.pdf'],
    ['Decreto 42-2010, Ley que Promueve el Turismo Interno (Mintrab)', 'https://mintrabajo.gob.gt/wp-content/uploads/2026/06/Ley-que-Promueve-el-Turismo-Interno-Decreto-42-2010.pdf'],
    ['Decreto 19-2018, reforma al traslado de asuetos (Mintrab)', 'https://mintrabajo.gob.gt/wp-content/uploads/2026/06/Reforma-a-la-ley-que-promueve-el-turismo-interno-Decreto-19-2018.pdf'],
    ['Decreto 1794, Día de la Madre (Mintrab)', 'https://mintrabajo.gob.gt/wp-content/uploads/2026/06/Dia-de-la-Madre-Decreto-1794.pdf'],
    ['Acuerdo Gubernativo 34-2026, permiso del 1 de abril (AGN)', 'https://agn.gt/gobierno-concede-permiso-laboral-el-1-de-abril-para-el-sector-publico-por-semana-santa/'],
    ['Acuerdo Gubernativo 149-2026, permiso del 14 de septiembre (Diario de Centro América)', 'https://dca.gob.gt/noticias-guatemala-diario-centro-america/conceden-permiso-laboral-a-servidores-publicos-para-el-lunes-14-de-septiembre/'],
    ['Acuerdo Gubernativo 167-2026, permiso del 19 de octubre (Mintrab)', 'https://mintrabajo.gob.gt/wp-content/uploads/2026/10/Acuerdo-Gubernativo-No.-167-2026-Permisos-laboral-19-de-octubre-2026.pdf'],
    ['Acuerdo Gubernativo 178-2026, permiso del 2 de noviembre (Mintrab)', 'https://mintrabajo.gob.gt/wp-content/uploads/2026/10/Acuerdo-Gubernativo-No.-178-2026-Permiso-Laboral-2-de-noviembre.pdf'],
    ['Ley Reguladora del Aguinaldo, Decreto 76-78 (Mintrab)', 'https://mintrabajo.gob.gt/wp-content/uploads/2026/06/Ley-Reguladora-del-Aguinaldo-Decreto-76-78.pdf'],
  ],
  note: 'En Guatemala los asuetos con goce de salario los fija el artículo 127 del Código de Trabajo: el 24 y el 31 de diciembre son de medio día, desde las 12:00, y cada municipio suma el día de su fiesta patronal (en la Ciudad de Guatemala, el 15 de agosto). Sólo el Día del Ejército (30 de junio) se traslada a un lunes, por la Ley que Promueve el Turismo Interno; los demás se descansan en su fecha aunque caigan en fin de semana. Además, el Gobierno suele dar permisos con goce de salario sólo a los servidores públicos, por acuerdo gubernativo de cada año.',
  holidays: [
    { id: 'ano-nuevo', name: 'Año Nuevo', type: 'feriado', on: fixed(1, 1), desc: 'Primer día del año. Asueto con goce de salario (Código de Trabajo, art. 127); no se traslada.' },
    { id: 'jueves-santo', name: 'Jueves Santo', type: 'feriado', on: fromEaster(-3), desc: 'Asueto de Semana Santa. Depende de la fecha de Pascua y no se traslada.' },
    { id: 'viernes-santo', name: 'Viernes Santo', type: 'feriado', on: fromEaster(-2), desc: 'Asueto de Semana Santa, día de las procesiones más grandes del país. Depende de la fecha de Pascua y no se traslada.' },
    { id: 'sabado-santo', name: 'Sábado Santo', type: 'feriado', on: fromEaster(-1), countdown: false, desc: 'También es asueto con goce de salario por el art. 127 del Código de Trabajo. Importa sobre todo a quienes trabajan los sábados.' },
    { id: 'dia-del-trabajo', name: 'Día del Trabajo', type: 'feriado', on: fixed(5, 1), desc: 'Día Internacional de los Trabajadores. Se descansa en su fecha: la Corte de Constitucionalidad (expediente 5536-2018) lo excluyó del traslado a lunes.' },
    { id: 'dia-de-la-madre', name: 'Día de la Madre', type: 'no-laborable', on: fixed(5, 10), countdown: false, desc: 'Asueto con goce de salario sólo para las madres trabajadoras, del sector público y del privado (Decreto 1794). Para los demás es un día laboral normal.' },
    { id: 'dia-del-ejercito', name: 'Día del Ejército', type: 'feriado', on: (y) => gtMove(iso(y, 6, 30)), base: fixed(6, 30), rule: 'Si el 30 de junio cae martes o miércoles, se descansa el lunes anterior; si cae de jueves a domingo, el lunes siguiente (Decreto 42-2010, reformado por el Decreto 19-2018).', desc: 'Recuerda el triunfo de la Revolución Liberal del 30 de junio de 1871. Es el único asueto nacional que se traslada a lunes.' },
    { id: 'independencia', name: 'Día de la Independencia', type: 'feriado', on: fixed(9, 15), desc: 'Recuerda la firma del Acta de Independencia de Centroamérica, el 15 de septiembre de 1821. No se traslada.' },
    { id: 'revolucion-de-1944', name: 'Día de la Revolución', type: 'feriado', on: fixed(10, 20), desc: 'Recuerda la Revolución del 20 de octubre de 1944, que derrocó al gobierno de Federico Ponce Vaides. Se descansa en su fecha: la Corte de Constitucionalidad lo excluyó del traslado a lunes.' },
    { id: 'todos-los-santos', name: 'Día de Todos los Santos', type: 'feriado', on: fixed(11, 1), desc: 'Día del fiambre y de los barriletes gigantes de Sumpango y Santiago Sacatepéquez. No se traslada aunque caiga en domingo.' },
    { id: 'nochebuena', name: 'Nochebuena (medio día)', short: 'Nochebuena', type: 'no-laborable', on: fixed(12, 24), desc: 'Asueto de medio día: desde las 12:00 se descansa con goce de salario (Código de Trabajo, art. 127). La mañana es laboral.' },
    { id: 'navidad', name: 'Navidad', type: 'feriado', on: fixed(12, 25), desc: 'Celebración del nacimiento de Jesús. Asueto nacional; no se traslada.' },
    { id: 'fin-de-ano', name: 'Fin de Año (medio día)', short: 'Fin de Año', type: 'no-laborable', on: fixed(12, 31), desc: 'Asueto de medio día: desde las 12:00 se descansa con goce de salario (Código de Trabajo, art. 127). La mañana es laboral.' },
  ],
  extras: {
    2026: [
      { id: 'no-laborable-1-abril-2026', name: 'Miércoles Santo (permiso sector público)', type: 'no-laborable', date: '2026-04-01', desc: 'Permiso con goce de salario sólo para los servidores públicos (Acuerdo Gubernativo 34-2026). En el sector privado fue día laboral, salvo acuerdo con el empleador.' },
      { id: 'no-laborable-14-septiembre-2026', name: 'Permiso laboral (sector público)', type: 'no-laborable', date: '2026-09-14', desc: 'Permiso con goce de salario sólo para los servidores públicos, víspera de la Independencia (Acuerdo Gubernativo 149-2026). En el sector privado fue día laboral.' },
      { id: 'no-laborable-19-octubre-2026', name: 'Permiso laboral (sector público)', type: 'no-laborable', date: '2026-10-19', desc: 'Permiso con goce de salario sólo para los servidores públicos, víspera del Día de la Revolución (Acuerdo Gubernativo 167-2026). En el sector privado fue día laboral.' },
      { id: 'no-laborable-2-noviembre-2026', name: 'Permiso laboral (sector público)', type: 'no-laborable', date: '2026-11-02', desc: 'Permiso con goce de salario sólo para los servidores públicos, después de Todos los Santos (Acuerdo Gubernativo 178-2026). En el sector privado fue día laboral.' },
    ],
  },
  payday: { id: 'aguinaldo', name: 'el aguinaldo', title: 'Aguinaldo', deadline: [[12, 15]], text: 'El aguinaldo equivale a un salario mensual por año trabajado (o la parte proporcional). La ley obliga a pagar al menos el 50% en la primera quincena de diciembre, es decir, a más tardar el 15, y el resto en enero; muchas empresas lo pagan completo en diciembre (Decreto 76-78). Aparte está el Bono 14, otro salario que se paga en la primera quincena de julio (Decreto 42-92).' },
};
