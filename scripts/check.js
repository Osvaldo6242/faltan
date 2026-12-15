#!/usr/bin/env node
// Control de calidad de dist/ (etapa "Comprobando" de la fábrica). Uso: node scripts/check.js [--json]
// Revisa cada página publicada: enlaces rotos, textos rotos (undefined, NaN…), JSON-LD válido,
// un solo <h1>, título y descripción con largo razonable y no duplicados, canonical correcto
// y contenido mínimo. SEO: hreflang recíproco, imágenes con alt, datos estructurados, sitemap coherente
// con lo publicado, páginas huérfanas y profundidad de clics desde la portada. Sale con código 1 si hay errores.
const fs = require('fs');
const path = require('path');
const CFG = require('../site.config');
const FAB = require('../src/lib/factory');

const OUT = path.join(__dirname, '..', 'dist');
function check({ out = OUT, only = null } = {}) {
  const files = [];
  (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) files.push(p); } })(out);
  const toRoute = (f) => '/' + path.relative(out, f).split(path.sep).join('/').replace(/index\.html$/, '');
  const problems = {}; // ruta → [{ level: 'error'|'aviso', msg }]
  const add = (r, level, msg) => (problems[r] = problems[r] || []).push({ level, msg });
  const titles = new Map(), descs = new Map();
  const routeOf = (f) => toRoute(f.endsWith('.html') ? f : path.join(f, 'index.html'));
  const links = {}; // ruta → Set(rutas enlazadas)
  const hreflang = {}; // ruta → Set(rutas alternas)
  const indexable = new Set();
  for (const f of files) {
    const r = toRoute(f);
    if (r === '/404.html') continue;
    const s = fs.readFileSync(f, 'utf8');
    if (/http-equiv="refresh"/.test(s)) continue; // redirecciones de páginas retiradas
    const fam = FAB.famOf(r);
    const noindex = /<meta name="robots" content="noindex/.test(s);
    if (!noindex) indexable.add(r);
    links[r] = new Set();
    if (r.startsWith('/en/') ? !/<html lang="en-US">/.test(s) : !/<html lang="es(-[A-Z]{2})?">/.test(s)) add(r, 'error', r.startsWith('/en/') ? 'falta lang="en-US" en <html>' : 'falta lang="es…" en <html>');
    if (s.length > 350000) add(r, 'aviso', `HTML pesado (${Math.round(s.length / 1024)} KB)`);
    for (const m of s.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(m[0])) add(r, 'error', 'imagen sin alt');
    const alts = [...s.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    if (alts.length) {
      hreflang[r] = new Set(alts.map((m) => m[2].replace(CFG.domain, '')));
      if (!hreflang[r].has(r)) add(r, 'error', 'hreflang sin la propia página');
      const codes = alts.map((m) => m[1]);
      if (new Set(codes).size !== codes.length) add(r, 'error', 'hreflang con códigos repetidos');
      for (const c of codes) if (!/^(x-default|es(-[A-Z]{2})?|en-US)$/.test(c)) add(r, 'error', `hreflang no válido: ${c}`);
    }
    if (!noindex && r !== '/') {
      const types = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1])['@type']; } catch (e) { return null; } });
      if (!types.includes('BreadcrumbList')) add(r, 'aviso', 'sin migas de pan en datos estructurados');
      if (!types.some((x) => /Page$/.test(x || ''))) add(r, 'aviso', 'sin WebPage en datos estructurados');
    }
    const main = (s.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
    const text = main.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
    for (const pat of ['undefined', 'NaN', '[object Object]', '${', ' null ']) if (text.includes(pat)) add(r, 'error', `texto roto: "${pat}"`);
    const t = (s.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
    const d = (s.match(/<meta name="description" content="([^"]*)">/) || [])[1] || '';
    const len = (x) => x.replace(/&[a-z]+;|&#\d+;/g, 'x').length;
    if (!t) add(r, 'error', 'sin <title>'); else { if (len(t) > 70) add(r, 'error', `título de ${len(t)} caracteres (Google lo corta)`); else if (len(t) > 60) add(r, 'aviso', `título de ${len(t)} caracteres`); (titles.get(t) || titles.set(t, []).get(t)).push(r); }
    if (!d) add(r, 'error', 'sin descripción'); else { if (len(d) < 70 || len(d) > 160) add(r, 'aviso', `descripción de ${len(d)} caracteres (ideal 70–160)`); (descs.get(d) || descs.set(d, []).get(d)).push(r); }
    const h1 = (main.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) add(r, 'error', `${h1} etiquetas <h1>`);
    const can = (s.match(/<link rel="canonical" href="([^"]*)">/) || [])[1];
    if (can !== CFG.domain + r) add(r, 'error', `canonical incorrecto: ${can}`);
    for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { add(r, 'error', 'JSON-LD inválido'); } }
    const words = text.split(/\s+/).filter(Boolean).length;
    if (!FAB.CORE.has(fam) && !/indice$/.test(fam) && words < 150) add(r, 'aviso', `poco contenido (${words} palabras)`);
    for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
      let h = m[1];
      if (/^(https?:|mailto:|tel:|#|data:|\?|\/\/)/.test(h)) continue;
      h = h.split('#')[0].split('?')[0];
      if (!h) continue;
      let target = h.startsWith('/') ? path.join(out, h) : path.resolve(path.dirname(f), h);
      if (h.endsWith('/')) target = path.join(target, 'index.html');
      if (!fs.existsSync(target) && !/\/og\/[^/]+\.png$/.test(h)) add(r, 'error', `enlace roto: ${h}`);
      else if (/\.html$|\/$/.test(h) || h === '.' || h === '..') links[r].add(routeOf(target));
    }
  }
  // hreflang recíproco: si A dice que B es su versión para otro país, B tiene que decir lo mismo de A.
  for (const [r, set] of Object.entries(hreflang)) for (const t of set) {
    if (t === r) continue;
    if (!hreflang[t] && !files.some((f) => toRoute(f) === t)) add(r, 'error', `hreflang a una página que no existe: ${t}`);
    else if (!hreflang[t] || !hreflang[t].has(r)) add(r, 'error', `hreflang sin respuesta desde ${t}`);
  }
  // Huérfanas y profundidad: Google descubre y valora mejor lo que está a pocos clics de la portada.
  const inbound = {};
  for (const [r, set] of Object.entries(links)) for (const t of set) if (t !== r) inbound[t] = (inbound[t] || 0) + 1;
  const depth = { '/': 0 };
  const q = ['/'];
  while (q.length) { const r = q.shift(); for (const t of links[r] || []) if (depth[t] == null) { depth[t] = depth[r] + 1; q.push(t); } }
  for (const r of indexable) {
    if (r !== '/' && !inbound[r]) add(r, 'aviso', 'página huérfana: ninguna otra página enlaza aquí');
    else if (depth[r] == null) add(r, 'aviso', 'no se llega desde la portada siguiendo enlaces');
    else if (depth[r] > 5) add(r, 'aviso', `a ${depth[r]} clics de la portada`);
  }
  // Sitemap = exactamente las páginas indexables publicadas.
  const smDir = path.join(out, 'sitemaps');
  if (fs.existsSync(smDir)) {
    const inSm = new Set(fs.readdirSync(smDir).flatMap((f) => [...fs.readFileSync(path.join(smDir, f), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(CFG.domain, ''))));
    for (const r of inSm) if (!indexable.has(r)) add(r, 'error', 'está en el sitemap pero no es una página indexable');
    for (const r of indexable) if (!inSm.has(r) && r !== '/mapa-del-sitio/') add(r, 'aviso', 'indexable pero fuera del sitemap');
  }
  const depths = Object.values(depth);
  check.stats = { maxDepth: Math.max(...depths), avgDepth: +(depths.reduce((a, b) => a + b, 0) / depths.length).toFixed(2), reachable: depths.length, indexable: indexable.size };
  for (const [t, rs] of titles) if (rs.length > 1) for (const r of rs) add(r, 'error', `título duplicado con ${rs.filter((x) => x !== r)[0]}`);
  for (const [d, rs] of descs) if (rs.length > 1) for (const r of rs) add(r, 'aviso', `descripción duplicada con ${rs.filter((x) => x !== r)[0]}`);
  const filtered = only ? Object.fromEntries(Object.entries(problems).filter(([r]) => only.has(r))) : problems;
  const errors = Object.values(filtered).flat().filter((x) => x.level === 'error').length;
  const warns = Object.values(filtered).flat().filter((x) => x.level === 'aviso').length;
  return { pages: files.length, problems: filtered, errors, warns, stats: check.stats };
}

if (require.main === module) {
  const res = check();
  if (process.argv.includes('--json')) { console.log(JSON.stringify(res, null, 1)); process.exit(res.errors ? 1 : 0); }
  const list = Object.entries(res.problems);
  for (const [r, ps] of list.slice(0, 60)) for (const p of ps) console.log(`${p.level === 'error' ? '✗' : '·'} ${r}  ${p.msg}`);
  if (list.length > 60) console.log(`… y ${list.length - 60} páginas más con avisos`);
  const st = res.stats || {};
  console.log(`${res.errors ? '✗' : '✓'} ${res.pages} páginas revisadas: ${res.errors} errores, ${res.warns} avisos · ${st.reachable}/${st.indexable} indexables alcanzables desde la portada (máx. ${st.maxDepth} clics, media ${st.avgDepth})`);
  process.exit(res.errors ? 1 : 0);
}
module.exports = { check };
