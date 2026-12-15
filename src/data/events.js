// ─────────────────────────────────────────────────────────────
//  EVENTOS CON CUENTA REGRESIVA
//  global  → una página /cuanto-falta-para-<slug>/ (misma fecha en todos lados)
//  byCountry → una página por país /<pais>/cuanto-falta-para-<slug>/
//              y además una página resumen global con la tabla de países.
//  at(y, cc) devuelve 'YYYY-MM-DD' o 'YYYY-MM-DDTHH:MM' (hora local) o un
//  número (instante UTC en ms, para equinoccios y solsticios).
// ─────────────────────────────────────────────────────────────
const D = require('../lib/dates');
const { iso, easter, addDays, nthWeekday, weekday, daysInMonth, seasonInstant } = D;

const fixed = (m, d) => (y) => iso(y, m, d);

module.exports = [
  // ═══════════════ GLOBALES ═══════════════
  {
    id: 'navidad', slug: 'navidad', title: 'Navidad', para: 'Navidad', emoji: '🎄', at: fixed(12, 25),
    lead: 'Navidad se celebra cada 25 de diciembre, con la cena de Nochebuena la noche del 24.',
    body: [
      'La Navidad conmemora el nacimiento de Jesús y es feriado en todos los países hispanohablantes. En muchas familias la celebración principal es la cena de Nochebuena, el 24 por la noche, y los regalos se abren a medianoche o la mañana del 25.',
      'En México las posadas ocupan los nueve días previos (del 16 al 24 de diciembre); en Colombia la novena de aguinaldos se reza en esas mismas fechas; en España y buena parte de Latinoamérica los regalos también pueden llegar el 6 de enero, Día de Reyes.',
    ],
    faq: [
      ['¿Cuántas semanas faltan para Navidad?', 'La cuenta de arriba muestra los días exactos; divide entre 7 para las semanas. La cifra se actualiza sola cada segundo.'],
      ['¿El 24 de diciembre es feriado?', 'En casi ningún país hispanohablante el 24 es feriado oficial, aunque muchas empresas dan la tarde libre. El feriado es el 25.'],
    ],
  },
  {
    id: 'ano-nuevo', slug: 'ano-nuevo', title: 'Año Nuevo', para: 'Año Nuevo', emoji: '🎆', at: (y) => iso(y, 1, 1), nextYear: true,
    lead: 'El Año Nuevo empieza a las 00:00 del 1 de enero. Esta cuenta regresiva llega a cero justo a medianoche en tu zona horaria.',
    body: [
      'La medianoche del 31 de diciembre al 1 de enero se recibe con las doce uvas (una por cada campanada), abrazos y fuegos artificiales. El 1 de enero es feriado en todos los países hispanohablantes.',
      'Algunas tradiciones populares: comer las 12 uvas pidiendo un deseo con cada una, salir a la calle con una maleta para viajar en el año nuevo, usar ropa interior amarilla para la buena suerte o roja para el amor.',
    ],
    faq: [
      ['¿A qué hora empieza el Año Nuevo?', 'A las 00:00:00 del 1 de enero en tu hora local. La cuenta regresiva usa la hora de tu dispositivo.'],
      ['¿El 31 de diciembre es feriado?', 'Por lo general no: el feriado es el 1 de enero. En algunos países los bancos no atienden al público el 31.'],
    ],
  },
  {
    id: 'nochebuena', slug: 'nochebuena', title: 'Nochebuena', para: 'Nochebuena', emoji: '⭐', at: fixed(12, 24),
    lead: 'Nochebuena es la noche del 24 de diciembre, víspera de Navidad.',
    body: ['Es la noche de la gran cena familiar de Navidad. En muchos países los regalos se abren a las 12 de la noche, cuando empieza el 25.'],
    faq: [['¿Nochebuena es feriado?', 'El 24 de diciembre no suele ser feriado oficial, pero es habitual que muchas empresas cierren antes.']],
  },
  {
    id: 'reyes', slug: 'reyes-magos', title: 'Día de Reyes', para: 'el Día de Reyes', emoji: '👑', at: fixed(1, 6), nextYear: true,
    lead: 'El Día de Reyes es el 6 de enero, cuando según la tradición Melchor, Gaspar y Baltasar traen regalos a los niños.',
    body: ['Recuerda la visita de los Reyes Magos al niño Jesús. En México se parte la Rosca de Reyes y quien encuentra el muñeco invita los tamales el 2 de febrero; en España la noche del 5 se celebra la cabalgata. Es festivo en España y en Colombia (que lo traslada al lunes).'],
    faq: [['¿El 6 de enero es feriado?', 'Es festivo nacional en España y festivo en Colombia (se pasa al lunes siguiente). En México no es día de descanso obligatorio.']],
  },
  {
    id: 'san-valentin', slug: 'san-valentin', title: 'San Valentín', para: 'San Valentín', emoji: '💘', at: fixed(2, 14), nextYear: true,
    lead: 'San Valentín, el Día del Amor y la Amistad, se celebra el 14 de febrero.',
    body: ['Es el día de los enamorados en casi todo el mundo hispanohablante. En Colombia, en cambio, el gran Día del Amor y la Amistad es el tercer sábado de septiembre.'],
    faq: [['¿San Valentín es feriado?', 'No, el 14 de febrero no es feriado en ningún país hispanohablante.']],
  },
  {
    id: 'dia-de-la-mujer', slug: 'el-dia-de-la-mujer', title: 'Día Internacional de la Mujer', para: 'el Día de la Mujer', emoji: '💜', at: fixed(3, 8), nextYear: true,
    lead: 'El Día Internacional de la Mujer es el 8 de marzo, fecha reconocida por la ONU desde 1975.',
    body: ['Es una jornada de reivindicación por la igualdad de derechos. No es feriado nacional en los países hispanohablantes, aunque hay marchas y actividades en todo el mundo.'],
    faq: [['¿El 8 de marzo es feriado?', 'No es feriado oficial en México, Colombia, Argentina, España, Chile, Perú ni Estados Unidos.']],
  },
  {
    id: 'carnaval', slug: 'carnaval', title: 'Carnaval', para: 'Carnaval', emoji: '🎭', at: (y) => addDays(easter(y), -48),
    lead: 'El Carnaval se celebra los días previos al Miércoles de Ceniza; su fecha cambia cada año porque depende de la Pascua.',
    body: [
      'El lunes y martes de Carnaval caen 48 y 47 días antes del Domingo de Pascua. En Argentina ambos días son feriado nacional, y hay carnavales famosos en Barranquilla (Colombia), Oruro (Bolivia), Veracruz y Mazatlán (México), Cádiz y Santa Cruz de Tenerife (España).',
    ],
    faq: [['¿Cuándo es el lunes de Carnaval?', 'Es 48 días antes del Domingo de Pascua. La tabla de abajo muestra las fechas de los próximos años.']],
  },
  {
    id: 'semana-santa', slug: 'semana-santa', title: 'Semana Santa', para: 'Semana Santa', emoji: '✝️', at: (y) => addDays(easter(y), -7),
    lead: 'La Semana Santa va del Domingo de Ramos al Domingo de Pascua, y su fecha cambia cada año.',
    body: [
      'El Domingo de Pascua es el primer domingo después de la primera luna llena de primavera (en el hemisferio norte), por eso puede caer entre el 22 de marzo y el 25 de abril.',
      'Jueves y Viernes Santo son feriado en Colombia y Perú; Viernes Santo en España, Argentina y Chile (que también descansa el Sábado Santo). En México no son días de descanso obligatorio, aunque escuelas y bancos cierran.',
    ],
    faq: [['¿Cuándo es Semana Santa?', 'La cuenta regresiva apunta al Domingo de Ramos. La tabla muestra Jueves Santo, Viernes Santo y Domingo de Pascua de los próximos años.']],
  },
  {
    id: 'halloween', slug: 'halloween', title: 'Halloween', para: 'Halloween', emoji: '🎃', at: fixed(10, 31),
    lead: 'Halloween se celebra cada 31 de octubre, víspera del Día de Todos los Santos.',
    body: ['Disfraces, calabazas y "dulce o truco". En México se encadena con el Día de Muertos (1 y 2 de noviembre) y en Colombia se celebra como el Día de los Niños, con disfraces y dulces.'],
    faq: [['¿Halloween es feriado?', 'No es feriado en ningún país hispanohablante. En Chile, el 31 de octubre puede ser feriado por el Día de las Iglesias Evangélicas (según el día de la semana).']],
  },
  {
    id: 'dia-de-muertos', slug: 'dia-de-muertos', title: 'Día de Muertos', para: 'el Día de Muertos', emoji: '💀', at: fixed(11, 1),
    lead: 'El Día de Muertos se celebra el 1 y 2 de noviembre: el 1 se recuerda a los niños y el 2 a los adultos.',
    body: ['Es una de las tradiciones más importantes de México, declarada Patrimonio Cultural Inmaterial de la Humanidad por la UNESCO en 2008. Se ponen ofrendas con flor de cempasúchil, pan de muerto, papel picado, velas y la comida favorita de los difuntos.'],
    faq: [['¿El Día de Muertos es feriado en México?', 'No es día de descanso obligatorio según la Ley Federal del Trabajo, pero el 2 de noviembre es día inhábil bancario.']],
  },
  {
    id: 'black-friday', slug: 'black-friday', title: 'Black Friday', para: 'el Black Friday', emoji: '🛍️', at: (y) => addDays(nthWeekday(y, 11, 4, 4), 1),
    lead: 'El Black Friday es el viernes siguiente al Día de Acción de Gracias de Estados Unidos (cuarto jueves de noviembre).',
    body: ['Es el día de grandes descuentos que abre la temporada de compras navideñas. En España y Latinoamérica muchas tiendas lo extienden a toda la semana, y le sigue el Cyber Monday. En México, El Buen Fin se celebra unos días antes.'],
    faq: [['¿Cuándo es el Cyber Monday?', 'Es el lunes siguiente al Black Friday.']],
  },
  // Estaciones: página global con ambos hemisferios.
  { id: 'primavera', slug: 'la-primavera', title: 'la primavera', Title: 'Primavera', para: 'la primavera', emoji: '🌸', season: { N: 0, S: 2 } },
  { id: 'verano', slug: 'el-verano', title: 'el verano', Title: 'Verano', para: 'el verano', emoji: '☀️', season: { N: 1, S: 3 } },
  { id: 'otono', slug: 'el-otono', title: 'el otoño', Title: 'Otoño', para: 'el otoño', emoji: '🍂', season: { N: 2, S: 0 } },
  { id: 'invierno', slug: 'el-invierno', title: 'el invierno', Title: 'Invierno', para: 'el invierno', emoji: '❄️', season: { N: 3, S: 1 } },

  // ═══════════════ POR PAÍS ═══════════════
  {
    id: 'dia-de-las-madres', slug: 'el-dia-de-las-madres', title: 'Día de las Madres', para: 'el Día de las Madres', emoji: '💐',
    byCountry: {
      mx: { at: fixed(5, 10), rule: 'Siempre el 10 de mayo.' },
      co: { at: (y) => nthWeekday(y, 5, 0, 2), rule: 'Segundo domingo de mayo.' },
      ar: { at: (y) => nthWeekday(y, 10, 0, 3), rule: 'Tercer domingo de octubre.' },
      es: { at: (y) => nthWeekday(y, 5, 0, 1), rule: 'Primer domingo de mayo.' },
      cl: { at: (y) => nthWeekday(y, 5, 0, 2), rule: 'Segundo domingo de mayo.' },
      pe: { at: (y) => nthWeekday(y, 5, 0, 2), rule: 'Segundo domingo de mayo.' },
      us: { at: (y) => nthWeekday(y, 5, 0, 2), rule: 'Segundo domingo de mayo (Mother’s Day).' },
      pr: { at: (y) => nthWeekday(y, 5, 0, 2), rule: 'Segundo domingo de mayo (Ley Núm. 25 de 1915).' },
    },
    lead: 'El Día de las Madres no cae en la misma fecha en todos los países: México lo celebra siempre el 10 de mayo, España el primer domingo de mayo y Argentina en octubre.',
    body: ['Es una de las fechas con más reuniones familiares, restaurantes llenos y ventas de flores del año. Reserva con tiempo y no te quedes sin regalo.'],
  },
  {
    id: 'dia-del-padre', slug: 'el-dia-del-padre', title: 'Día del Padre', para: 'el Día del Padre', emoji: '👔',
    byCountry: {
      mx: { at: (y) => nthWeekday(y, 6, 0, 3), rule: 'Tercer domingo de junio.' },
      co: { at: (y) => nthWeekday(y, 6, 0, 3), rule: 'Tercer domingo de junio.' },
      ar: { at: (y) => nthWeekday(y, 6, 0, 3), rule: 'Tercer domingo de junio.' },
      es: { at: fixed(3, 19), rule: 'Siempre el 19 de marzo, día de San José.' },
      cl: { at: (y) => nthWeekday(y, 6, 0, 3), rule: 'Tercer domingo de junio.' },
      pe: { at: (y) => nthWeekday(y, 6, 0, 3), rule: 'Tercer domingo de junio.' },
      us: { at: (y) => nthWeekday(y, 6, 0, 3), rule: 'Tercer domingo de junio (Father’s Day).' },
      ni: { at: fixed(6, 23), rule: 'Siempre el 23 de junio (Ley 811 de 2012). No es feriado.' },
      pr: { at: (y) => nthWeekday(y, 6, 0, 3), rule: 'Tercer domingo de junio (Ley 356 de 1999).' },
    },
    lead: 'En casi toda América el Día del Padre es el tercer domingo de junio; en España es el 19 de marzo, día de San José.',
    body: ['Comidas familiares, asados y regalos para papá. Si vives lejos, la cuenta regresiva te ayuda a mandar el regalo a tiempo.'],
  },
  {
    id: 'dia-del-nino', slug: 'el-dia-del-nino', title: 'Día del Niño', para: 'el Día del Niño', emoji: '🎈',
    byCountry: {
      mx: { at: fixed(4, 30), rule: 'Siempre el 30 de abril.' },
      co: { at: (y) => nthWeekday(y, 4, 6, -1), rule: 'Último sábado de abril.' },
      ar: { at: (y) => nthWeekday(y, 8, 0, 3), rule: 'Tercer domingo de agosto (Día de las Infancias).' },
      cl: { at: (y) => nthWeekday(y, 8, 0, 2), rule: 'Segundo domingo de agosto.' },
      pe: { at: (y) => nthWeekday(y, 4, 0, 2), rule: 'Segundo domingo de abril (Día del Niño Peruano).' },
      py: { at: fixed(8, 16), rule: 'Siempre el 16 de agosto, en memoria de los niños de Acosta Ñu (Decreto 27.484 de 1948).' },
      pa: { at: fixed(11, 1), rule: 'Siempre el 1 de noviembre, Día del Niño y la Niña (Ley 453 de 2024).' },
      pr: { at: (y) => nthWeekday(y, 8, 0, 2), rule: 'Segundo domingo de agosto (Ley 116 de 1979).' },
      sv: { at: (y) => nthWeekday(y, 10, 6, 1), rule: 'Primer sábado de octubre (Decreto Legislativo 975 de 2002). Muchas escuelas lo celebran el 1 de octubre.' },
    },
    lead: 'Cada país celebra el Día del Niño en una fecha distinta: México el 30 de abril, Colombia el último sábado de abril y Argentina en agosto.',
    body: ['Es un día de juegos, regalos y actividades especiales en escuelas y parques. No es feriado en ningún país.'],
  },
  {
    id: 'dia-del-maestro', slug: 'el-dia-del-maestro', title: 'Día del Maestro', para: 'el Día del Maestro', emoji: '🍎',
    byCountry: {
      mx: { at: fixed(5, 15), rule: 'Siempre el 15 de mayo.' },
      co: { at: fixed(5, 15), rule: 'Siempre el 15 de mayo.' },
      ar: { at: fixed(9, 11), rule: 'Siempre el 11 de septiembre, en homenaje a Domingo F. Sarmiento.' },
      es: { at: fixed(11, 27), rule: 'Siempre el 27 de noviembre.' },
      cl: { at: fixed(10, 16), rule: 'Siempre el 16 de octubre (Día del Profesor).' },
      pe: { at: fixed(7, 6), rule: 'Siempre el 6 de julio.' },
      py: { at: fixed(4, 30), rule: 'Siempre el 30 de abril (Ley 4424 de 2011).' },
      sv: { at: fixed(6, 22), rule: 'Siempre el 22 de junio. Es asueto sólo para los docentes del sector público.' },
      ni: { at: fixed(6, 29), rule: 'Siempre el 29 de junio, en honor al maestro Enmanuel Mongalo.' },
      uy: { at: fixed(9, 22), rule: 'Siempre el 22 de septiembre.' },
    },
    lead: 'El Día del Maestro rinde homenaje a los docentes y cambia de fecha según el país.',
    body: ['En muchas escuelas hay festivales y en algunos lugares se suspenden las clases ese día; consulta el calendario escolar de tu región.'],
  },
  { id: 'payday', payday: true }, // aguinaldo, prima o gratificación (ver countries.js)
  {
    id: 'quincena', slug: 'la-quincena', title: 'la quincena', Title: 'Quincena', para: 'la quincena', emoji: '💸',
    byCountry: {
      mx: {
        at: (y, m) => null, // calculado en el navegador: siguiente 15 o último día del mes
        quincena: true, rule: 'El 15 y el último día de cada mes. Si cae en fin de semana, muchas empresas pagan el viernes anterior.',
      },
    },
    lead: 'En México el sueldo quincenal se paga normalmente el 15 y el último día de cada mes.',
    body: ['Si el día de pago cae en sábado o domingo, la mayoría de las empresas deposita el viernes anterior. La cuenta regresiva de arriba ya hace ese ajuste.'],
  },
  {
    id: 'el-grito', slug: 'el-grito', title: 'el Grito de Independencia', Title: 'Grito de Independencia', para: 'el Grito', emoji: '🇲🇽',
    byCountry: { mx: { at: (y) => `${iso(y, 9, 15)}T23:00`, rule: 'La noche del 15 de septiembre, alrededor de las 11 de la noche.' } },
    lead: 'El Grito de Independencia se da la noche del 15 de septiembre, alrededor de las 23:00, en el Palacio Nacional y en las plazas de todo México.',
    body: ['Recuerda el llamado de Miguel Hidalgo en Dolores la madrugada del 16 de septiembre de 1810. Al día siguiente, el 16, es día de descanso obligatorio y hay desfile militar.'],
  },
  {
    id: 'el-18', slug: 'el-18', title: 'el 18', Title: 'Fiestas Patrias (el 18)', para: 'el 18', emoji: '🇨🇱',
    byCountry: { cl: { at: fixed(9, 18), rule: 'El 18 de septiembre; el 19 también es feriado.' } },
    lead: 'Las Fiestas Patrias de Chile se celebran el 18 y 19 de septiembre, ambos feriados irrenunciables.',
    body: ['Fondas, ramadas, cueca, empanadas y asados. Cuando el 18 cae en martes, el 17 también es feriado; cuando el 19 cae en jueves, el 20 también lo es, para formar un fin de semana largo.'],
  },
  {
    id: 'amor-y-amistad', slug: 'amor-y-amistad', title: 'Amor y Amistad', para: 'Amor y Amistad', emoji: '💛',
    byCountry: { co: { at: (y) => nthWeekday(y, 9, 6, 3), rule: 'Tercer sábado de septiembre.' } },
    lead: 'En Colombia el Día del Amor y la Amistad se celebra el tercer sábado de septiembre, no el 14 de febrero.',
    body: ['Es temporada de "amigo secreto" en oficinas y colegios, regalos y planes en pareja.'],
  },
  {
    id: 'dia-del-amigo', slug: 'el-dia-del-amigo', title: 'Día del Amigo', para: 'el Día del Amigo', emoji: '🤝',
    byCountry: { ar: { at: fixed(7, 20), rule: 'Siempre el 20 de julio.' } },
    lead: 'En Argentina el Día del Amigo se celebra cada 20 de julio, en recuerdo de la llegada del hombre a la Luna en 1969.',
    body: ['La idea fue del profesor Enrique Febbraro, que vio en la llegada a la Luna un gesto de amistad de la humanidad. Es uno de los días con más reservas en bares y restaurantes del año.'],
  },
];
