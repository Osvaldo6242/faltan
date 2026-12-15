#!/usr/bin/env node
// Avisa a los buscadores de que hay páginas nuevas o cambiadas.
//  · Bing, Yandex, Seznam y Naver: protocolo IndexNow (al instante).
//  · Google no usa IndexNow: con --nuevas se reenvía el sitemap por la API de Search Console
//    (sólo si hay cuenta de servicio y searchConsole.property en site.config.js).
// Uso: npm run indexnow             → envía todas las URLs del sitemap
//      npm run indexnow -- /mx/     → sólo las URLs que contienen "/mx/"
//      node scripts/indexnow.js --nuevas   → sólo las que publicó el último ciclo de la fábrica (factory/nuevas.txt)
const fs = require('fs');
const path = require('path');
const CFG = require('../site.config');

const ROOT = path.join(__dirname, '..');
const NUEVAS = process.argv.includes('--nuevas');
const host = new URL(CFG.domain).host;
let urls;
if (NUEVAS) {
  const f = path.join(ROOT, 'factory', 'nuevas.txt');
  urls = fs.existsSync(f) ? [...new Set(fs.readFileSync(f, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean))] : [];
  if (!urls.length) { console.log('IndexNow: el último ciclo no publicó páginas nuevas.'); process.exit(0); }
} else {
  const sm = path.join(ROOT, 'dist', 'sitemap.xml');
  if (!fs.existsSync(sm)) { console.error('Primero ejecuta: npm run build'); process.exit(1); }
  const filter = process.argv.slice(2).find((a) => !a.startsWith('--')) || '';
  // sitemap.xml es un índice: las URLs están en dist/sitemaps/*.xml
  const dir = path.join(ROOT, 'dist', 'sitemaps');
  const xml = fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('') : fs.readFileSync(sm, 'utf8');
  urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).filter((u) => u.includes(filter));
}

// --prueba (o --dry): sólo muestra qué se enviaría, sin conectarse a nada.
if (process.argv.includes('--prueba') || process.argv.includes('--dry')) {
  console.log(`IndexNow (prueba, no se envía nada): ${urls.length} URLs de ${host}`); for (const u of urls.slice(0, 5)) console.log('  ' + u);
  process.exit(0);
}

(async () => {
  for (let i = 0; i < urls.length; i += 10000) {
    const body = { host, key: CFG.indexNowKey, keyLocation: `${CFG.domain}/${CFG.indexNowKey}.txt`, urlList: urls.slice(i, i + 10000) };
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
    console.log(`IndexNow: ${body.urlList.length} URLs → HTTP ${r.status} ${r.status === 200 || r.status === 202 ? '(aceptado)' : '(revisa que el sitio ya esté publicado en ' + CFG.domain + ')'}`);
  }
  if (NUEVAS) {
    const G = require('./lib/google');
    const sa = G.credentials();
    const prop = (CFG.searchConsole || {}).property;
    if (!sa || !prop) return console.log('Google: sin Search Console conectado; Google encontrará las páginas por el sitemap.');
    // Si Google no deja (p. ej. la cuenta de servicio aún no es propietaria en Search Console), no se detiene la
    // fábrica: las páginas ya están publicadas y Google lee el sitemap por su cuenta.
    try {
      await G.submitSitemap(sa, prop, `${CFG.domain}/sitemap.xml`);
      console.log(`Google: sitemap reenviado a Search Console (${urls.length} páginas nuevas).`);
    } catch (e) {
      const msg = `Google no aceptó el reenvío del sitemap (${String(e.message).split('\n')[0].slice(0, 160)}). Las páginas ya están publicadas; Google las encontrará por el sitemap.`;
      console.log(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : msg);
    }
  }
})().catch((e) => { console.error('Aviso a buscadores falló:', e.message); process.exit(1); });
