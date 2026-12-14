// ─────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DEL SITIO — lo único que necesitas tocar.
//  Cambia los valores, ejecuta `npm run build` y sube la carpeta /dist.
// ─────────────────────────────────────────────────────────────
module.exports = {
  // Marca y dominio final (sin barra al final). Cambia el dominio por el tuyo.
  name: 'Faltan',
  domain: 'https://faltandias.com',
  // Correo público de contacto (aparece en /contacto y en el aviso legal).
  email: 'hola@faltandias.com',
  // País que ve quien entra a la portada si no se detecta el suyo.
  defaultCountry: 'mx',
  // Orden de países en menús.
  countries: ['mx', 'co', 'ar', 'es', 'cl', 'pe', 'us'],

  // ── Analítica (deja vacío lo que no uses) ──────────────────
  analytics: {
    ga4: 'G-61P5M4ZMEB',  // Google Analytics 4 (flujo web de faltandias.com)
    cloudflare: '',  // Cloudflare Web Analytics (gratis, sin cookies): token del snippet
    plausible: '',   // Plausible: dominio registrado
  },
  // Verificación en buscadores (sólo el valor de content="…").
  verification: { google: '', bing: '' },
  // Clave IndexNow (Bing, Yandex, Seznam, Naver). Se publica sola en /<clave>.txt
  indexNowKey: 'faltan-indexnow-7c1e2b9a',

  // ── Publicidad: Google AdSense ────────────────────────────
  // Mientras `client` esté vacío no aparece ningún hueco de anuncio.
  adsense: { client: '', slots: { top: '', middle: '' } },

  // ── Afiliados ──
  // Los programas y qué oferta va en cada tipo de página y país están en src/data/afiliados.js.
  // Aquí sólo pegas tus enlaces cuando te des de alta (vacío = no se muestra nada).
  affiliateLinks: {
    booking: '',     // Booking.com Partner Programme
    despegar: '',    // Despegar afiliados (Latinoamérica)
    civitatis: '',   // Civitatis afiliados (tours y actividades, en español)
    holafly: '',     // Holafly (eSIM para viajar)
    amazonMx: '',    // Amazon Afiliados México (tag)
    amazonEs: '',    // Amazon Afiliados España (tag)
    amazonUs: '',    // Amazon Associates EE. UU. (tag)
  },
  // Compatibilidad: enlace único de viajes que ya existía.
  travel: { default: { url: '', label: 'Busca hotel para tu próximo puente', cta: 'Ver hoteles' } },

  social: { instagram: '', tiktok: '', youtube: '', x: '', whatsappChannel: '' },

  // ── LA FÁBRICA (scripts/fabrica.js) ───────────────────────
  // Publica páginas nuevas cada hora según lo que funciona en Google. Ver factory/README.md.
  factory: {
    perDay: 800,        // máximo de páginas nuevas por día (el video: "hasta 800 en un día")
    perRun: 120,        // máximo por ciclo (el workflow corre cada hora)
    lowQueue: 300,      // si la cola baja de esto, la fábrica amplía las familias que mejor funcionan
    review: {
      newCountry: true,     // las páginas de un país nuevo esperan la revisión de Claude
      newFamilySample: 3,   // las 3 primeras páginas de una familia nueva también
    },
  },
  // Datos para que la fábrica decida (se leen con una cuenta de servicio de Google; ver factory/README.md).
  searchConsole: { property: 'sc-domain:faltandias.com' },   // propiedad de dominio en Search Console
  ga4Property: '569567870',                   // ID numérico de la propiedad de GA4 (no el G-XXXX), para "Cómo llegan"

  // ── Ingresos estimados (pantalla "Ingresos" del panel) ────
  revenue: {
    currency: 'USD',
    rpm: 3,                // AdSense: dólares por cada 1.000 visitas (ajústalo con tus datos reales)
    affiliateCtr: 0.01,    // 1 de cada 100 visitas hace clic en un afiliado
    affiliateEpc: 0.10,    // dólares por clic de afiliado
    goalPerDay: 100,       // meta diaria para la calculadora del panel
  },
};
