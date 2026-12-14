// Qué afiliado va en cada tipo de página y en cada país (el video: "un afiliado distinto según
// la página y el país"). Los enlaces se pegan en site.config.js → affiliateLinks; mientras estén
// vacíos no se muestra nada. Claude puede afinar esto según los clics que vea en el panel.
//
// Cada oferta: { prog, label, cta, q? }  · prog = clave de affiliateLinks · q = búsqueda en Amazon
// {y} = año de la página · {lugar} = país o ciudad de la página
const VIAJE_LATAM = { prog: 'despegar', label: 'Vuelos y hoteles para tu próximo feriado largo', cta: 'Ver ofertas' };
const VIAJE_ES = { prog: 'civitatis', label: 'Escapadas y excursiones para el puente', cta: 'Ver actividades' };
const VIAJE_US = { prog: 'booking', label: 'Hoteles para tu próximo fin de semana largo', cta: 'Ver hoteles' };
const AMAZON = { mx: 'amazonMx', es: 'amazonEs', us: 'amazonUs' };
const AMAZON_HOST = { amazonMx: 'https://www.amazon.com.mx', amazonEs: 'https://www.amazon.es', amazonUs: 'https://www.amazon.com' };

const viaje = (cc) => (cc === 'es' ? VIAJE_ES : cc === 'us' ? VIAJE_US : VIAJE_LATAM);
const amazon = (cc, label, q) => (AMAZON[cc] ? { prog: AMAZON[cc], label, cta: 'Ver en Amazon', q } : null);

// Reglas por familia. Devuelven una oferta por país (cc = país de la página; en páginas
// globales, el navegador elige la del país del visitante).
const RULES = {
  pais: (cc) => viaje(cc), proximo: (cc) => viaje(cc), puentes: (cc) => viaje(cc), 'feriados-anio': (cc) => viaje(cc),
  'feriados-region': (cc) => viaje(cc), 'feriado-detalle': (cc) => viaje(cc), escolar: (cc) => viaje(cc),
  'calendario-anio': (cc) => amazon(cc, 'Agendas y planificadores {y}', 'agenda {y}'),
  'calendario-mes': (cc) => amazon(cc, 'Agendas y planificadores {y}', 'agenda {y}'),
  'semana-indice': (cc) => amazon(cc, 'Agendas semanales {y}', 'agenda semanal {y}'),
  semana: (cc) => amazon(cc, 'Agendas semanales {y}', 'agenda semanal {y}'),
  'luna-pais': (cc) => amazon(cc, 'Telescopios para ver la Luna', 'telescopio'),
  'luna-mes': (cc) => amazon(cc, 'Telescopios para ver la Luna', 'telescopio'),
  luna: (cc) => amazon(cc, 'Telescopios para ver la Luna', 'telescopio'),
  edad: (cc) => amazon(cc, 'Ideas de regalo de cumpleaños', 'regalos de cumpleaños'),
  'dias-hasta': (cc) => amazon(cc, 'Ideas para regalar', 'ideas de regalo'),
  evento: (cc) => amazon(cc, 'Ideas para regalar', 'ideas de regalo'),
  'evento-pais': (cc) => amazon(cc, 'Ideas para regalar', 'ideas de regalo'),
  hora: () => ({ prog: 'holafly', label: 'Internet en tu viaje {lugar} desde que aterrizas', cta: 'Ver eSIM' }),
  'diferencia-horaria': () => ({ prog: 'holafly', label: 'Internet en tu viaje desde que aterrizas', cta: 'Ver eSIM' }),
};

module.exports = { RULES, AMAZON_HOST, PROGRAMS: { booking: 'Booking.com', despegar: 'Despegar', civitatis: 'Civitatis', holafly: 'Holafly', amazonMx: 'Amazon México', amazonEs: 'Amazon España', amazonUs: 'Amazon EE. UU.' } };
