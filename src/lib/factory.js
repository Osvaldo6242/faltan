// Estado compartido de la fábrica: qué páginas existen, en qué etapa está cada una y a qué
// familia pertenecen. Lo usan scripts/build.js (para publicar sólo lo aprobado) y scripts/fabrica.js.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '../..');
const DIR = path.join(ROOT, 'factory');
const F = (n) => path.join(DIR, n);

// Etapas del tablero (igual que en el video): En cola → Construyendo → Comprobando → Revisando → Publicada.
const STAGES = ['cola', 'construyendo', 'comprobando', 'revisando', 'publicada'];
const STAGE_LABEL = { cola: 'En cola', construyendo: 'Construyendo', comprobando: 'Comprobando', revisando: 'Revisando', publicada: 'Publicada', rechazada: 'Rechazada', retirada: 'Retirada' };

// Familias que existen siempre (no pasan por la cola).
const CORE = new Set(['portada', 'institucional', 'herramienta']);

// Nombre legible de cada familia (panel e informes).
const FAMILY = {
  portada: 'Portada', institucional: 'Institucional', herramienta: 'Herramientas',
  pais: 'Portada de país', proximo: 'Próximo feriado', 'feriados-anio': 'Feriados del año', 'feriados-region': 'Festivos por comunidad',
  puentes: 'Puentes y fines de semana largos', 'calendario-anio': 'Calendario anual', 'calendario-mes': 'Calendario mensual',
  'feriado-detalle': 'Ficha de un feriado', evento: 'Cuenta regresiva', 'evento-pais': 'Cuenta regresiva por país', escolar: 'Calendario escolar',
  'dias-hasta': '¿Cuántos días faltan para…? (cada día del año)', 'dias-hasta-indice': 'Índice de días',
  edad: '¿Cuántos años tengo si nací en…?', 'edad-indice': 'Índice de edades',
  semana: 'Número de semana', 'semana-indice': 'Semanas del año',
  luna: 'Próxima luna llena', 'luna-mes': 'Fases de la Luna por mes', 'luna-pais': 'Calendario lunar por país', 'luna-indice': 'Índice lunar',
  hora: '¿Qué hora es en…?', 'hora-indice': 'Índice de horas', 'diferencia-horaria': 'Diferencia horaria', 'diferencia-indice': 'Índice de diferencias horarias',
  // Sección en inglés (/en/): se activa sola cuando el público de EE. UU. crece (ver fabrica.js → audiencia).
  'en-inicio': 'Inglés · portada', 'en-us': 'Inglés · feriados federales de EE. UU.', 'en-us-anio': 'Inglés · feriados federales del año',
  'en-evento': 'Inglés · cuenta regresiva', 'en-dias-hasta': 'Inglés · How many days until… (cada día)', 'en-dias-hasta-indice': 'Inglés · índice de días',
};

// Familia de una ruta. Fuente única de verdad: build, fábrica y panel la usan.
function famOf(p) {
  if (p === '/') return 'portada';
  if (p.startsWith('/en/')) {
    if (p === '/en/') return 'en-inicio';
    if (p === '/en/us/') return 'en-us';
    if (/^\/en\/us\/federal-holidays-\d{4}\/$/.test(p)) return 'en-us-anio';
    if (p === '/en/how-many-days-until/') return 'en-dias-hasta-indice';
    if (/^\/en\/how-many-days-until-[a-z]+-\d+\/$/.test(p)) return 'en-dias-hasta';
    if (/^\/en\/days-until-[a-z0-9-]+\/$/.test(p)) return 'en-evento';
    return 'otra';
  }
  if (/^\/(acerca|contacto|privacidad|aviso-legal|mapa-del-sitio)\/$|^\/404\.html$/.test(p)) return 'institucional';
  if (/^\/(cuanto-falta-para-mi-cumpleanos|cuenta-regresiva|que-dia-es-hoy)\/$/.test(p)) return 'herramienta';
  if (p === '/cuantos-dias-faltan-para/') return 'dias-hasta-indice';
  if (/^\/cuantos-dias-faltan-para-el-\d+-de-[a-z]+\/$/.test(p)) return 'dias-hasta';
  if (p === '/cuantos-anos-tengo/') return 'edad-indice';
  if (/^\/si-naci-en-\d{4}-cuantos-anos-tengo\/$/.test(p)) return 'edad';
  if (/^\/numero-de-semana-\d{4}\/$/.test(p)) return 'semana-indice';
  if (/^\/semana-\d+-de-\d{4}\/$/.test(p)) return 'semana';
  if (p === '/fases-de-la-luna/') return 'luna-indice';
  if (/^\/fases-de-la-luna\/[a-z]+-\d{4}\/$/.test(p)) return 'luna-mes';
  if (p === '/cuando-es-la-proxima-luna-llena/') return 'luna';
  if (p === '/hora/') return 'hora-indice';
  if (/^\/hora\/[a-z0-9-]+\/$/.test(p)) return 'hora';
  if (p === '/diferencia-horaria/') return 'diferencia-indice';
  if (/^\/diferencia-horaria\/[a-z0-9-]+\/$/.test(p)) return 'diferencia-horaria';
  if (/^\/cuanto-falta-para-[a-z0-9-]+\/$/.test(p)) return 'evento';
  const m = p.match(/^\/([a-z]{2})\/(.*)$/);
  if (m) {
    const rest = m[2];
    if (rest === '') return 'pais';
    if (rest === 'proximo-feriado/') return 'proximo';
    if (/^calendario-\d{4}\/$/.test(rest)) return 'calendario-anio';
    if (/^calendario-\d{4}\/[a-z]+\/$/.test(rest)) return 'calendario-mes';
    if (/^calendario-lunar-\d{4}\/$/.test(rest)) return 'luna-pais';
    if (/^calendario-escolar/.test(rest)) return 'escolar';
    if (/^cuanto-falta-para-/.test(rest)) return 'evento-pais';
    const c = require('../data/countries')[m[1]];
    const y = rest.match(/^([a-z-]+)-\d{4}\/([a-z-]+\/)?$/);
    if (c && y && y[1] === c.bridgeSlug) return 'puentes';
    if (c && y && y[1] === c.slug) return y[2] ? 'feriados-region' : 'feriados-anio';
    return 'feriado-detalle';
  }
  return 'otra';
}
// País de una ruta: /mx/… → mx; en inglés, /en/us/… → us (y /en/… sin país → null).
const ccOf = (p) => { const m = p.match(/^\/(?:en\/)?([a-z]{2})\//); return m && m[1] !== 'en' ? m[1] : null; };
// Idioma de una ruta: todo es español salvo la sección /en/.
const langOf = (p) => (p.startsWith('/en/') ? 'en' : 'es');
const yearOf = (p) => { const m = p.match(/(?:^|[-/])(20\d\d|19\d\d)(?:[-/]|$)/); return m ? +m[1] : null; };

const readJson = (name, def) => { try { return JSON.parse(fs.readFileSync(F(name), 'utf8')); } catch (e) { return def; } };
const writeJson = (name, obj, pretty = true) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(F(name), JSON.stringify(obj, null, pretty ? 1 : 0) + '\n'); };

function loadState() { return readJson('state.json', null); }
function saveState(s) { writeJson('state.json', s); }

// Una página se publica si es del núcleo o si la fábrica la marcó como publicada.
// Sin archivo de estado (primer build, o alguien que sólo quiere el sitio) todo se publica.
function liveChecker(state) {
  if (!state) return () => true;
  return (p) => CORE.has(famOf(p)) || (state.pages[p] && state.pages[p].st === 'publicada');
}

// Registro de actividad (una línea JSON por evento). Se recorta para que no crezca sin fin.
function log(events) {
  if (!events.length) return;
  fs.mkdirSync(DIR, { recursive: true });
  fs.appendFileSync(F('log.jsonl'), events.map((e) => JSON.stringify(e)).join('\n') + '\n');
}
function trimLog(max = 8000) {
  const f = F('log.jsonl');
  if (!fs.existsSync(f)) return;
  const lines = fs.readFileSync(f, 'utf8').trim().split('\n');
  if (lines.length > max) fs.writeFileSync(f, lines.slice(-max).join('\n') + '\n');
}
function readLog(n = 400) {
  const f = F('log.jsonl');
  if (!fs.existsSync(f)) return [];
  const lines = fs.readFileSync(f, 'utf8').trim().split('\n');
  return lines.slice(-n).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
}

module.exports = { ROOT, DIR, F, STAGES, STAGE_LABEL, CORE, FAMILY, famOf, ccOf, langOf, yearOf, readJson, writeJson, loadState, saveState, liveChecker, log, trimLog, readLog };
