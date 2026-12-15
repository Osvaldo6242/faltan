#!/usr/bin/env node
// Da a la fábrica TU permiso de Google (Search Console y Analytics), sin cuenta de servicio.
// Sirve cuando Google no deja añadir la cuenta de servicio como usuario ("correo no encontrado").
//
// Uso:  GOOGLE_OAUTH_CLIENT_ID=… GOOGLE_OAUTH_CLIENT_SECRET=… node scripts/google-permiso.js [--local]
//   · El ID y el secreto son los del cliente OAuth de tipo "App de escritorio" del proyecto de Google Cloud
//     (Google Auth Platform → Clientes). En una app de escritorio ese "secreto" no es confidencial.
//   · Se abre Google en el navegador: entra con la cuenta dueña de Search Console y Analytics y pulsa Permitir.
//   · El permiso (un refresh token) se guarda directo como secreto GOOGLE_OAUTH del repositorio con `gh`;
//     nunca se muestra en pantalla. Con --local se guarda en factory/secrets/google-oauth.json (fuera de git).
//   · Para quitarlo: https://myaccount.google.com/permissions → "Faltan fábrica" → Quitar acceso.
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const CFG = require('../site.config');

const ID = process.env.GOOGLE_OAUTH_CLIENT_ID;
const SECRET = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
const LOCAL = process.argv.includes('--local');
const SCOPES = 'https://www.googleapis.com/auth/webmasters https://www.googleapis.com/auth/analytics.readonly';
if (!ID || !SECRET) { console.error('Faltan GOOGLE_OAUTH_CLIENT_ID y GOOGLE_OAUTH_CLIENT_SECRET (cliente OAuth "App de escritorio").'); process.exit(1); }

const b64u = (b) => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const verifier = b64u(crypto.randomBytes(32));
const challenge = b64u(crypto.createHash('sha256').update(verifier).digest());
const state = b64u(crypto.randomBytes(16));

function ghBin() {
  for (const c of [process.env.GH, path.join(process.env.HOME || '', '.local/bin/gh'), '/opt/homebrew/bin/gh', '/usr/local/bin/gh']) if (c && fs.existsSync(c)) return c;
  return 'gh';
}
function guardar(json) {
  if (LOCAL) {
    const f = path.join(__dirname, '..', 'factory', 'secrets', 'google-oauth.json');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, json, { mode: 0o600 });
    return Promise.resolve(`guardado en ${path.relative(process.cwd(), f)}`);
  }
  return new Promise((res, rej) => {
    const p = spawn(ghBin(), ['secret', 'set', 'GOOGLE_OAUTH'], { cwd: path.join(__dirname, '..'), stdio: ['pipe', 'ignore', 'inherit'] });
    p.on('error', rej);
    p.on('close', (code) => (code === 0 ? res('guardado como secreto GOOGLE_OAUTH en GitHub') : rej(new Error('gh secret set falló'))));
    p.stdin.end(json);
  });
}
async function post(url, form) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form).toString() });
  return r.json();
}
async function probar(access) {
  const out = [];
  const h = { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' };
  const prop = (CFG.searchConsole || {}).property;
  const sites = await (await fetch('https://www.googleapis.com/webmasters/v3/sites', { headers: h })).json();
  const site = (sites.siteEntry || []).find((s) => s.siteUrl === prop);
  out.push(site ? `Search Console: ${prop} (${site.permissionLevel})` : `Search Console: NO veo ${prop} con esta cuenta`);
  if (CFG.ga4Property) {
    const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${CFG.ga4Property}:runReport`, { method: 'POST', headers: h, body: JSON.stringify({ dateRanges: [{ startDate: '7daysAgo', endDate: 'today' }], metrics: [{ name: 'sessions' }] }) });
    const j = await r.json();
    out.push(r.ok ? `Analytics: propiedad ${CFG.ga4Property}, ${j.rows ? j.rows[0].metricValues[0].value : 0} sesiones en 7 días` : `Analytics: sin acceso (${(j.error && j.error.status) || r.status})`);
  }
  return out;
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (!u.searchParams.has('code') && !u.searchParams.has('error')) { res.writeHead(404); return res.end(); }
  const fin = (msg) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(`<meta charset="utf-8"><body style="font:20px system-ui;padding:3em">${msg}</body>`); };
  try {
    if (u.searchParams.get('state') !== state) throw new Error('respuesta inesperada (state)');
    if (u.searchParams.get('error')) throw new Error(`Google: ${u.searchParams.get('error')}`);
    const t = await post('https://oauth2.googleapis.com/token', { code: u.searchParams.get('code'), client_id: ID, client_secret: SECRET, redirect_uri: redirect, grant_type: 'authorization_code', code_verifier: verifier });
    if (!t.refresh_token) throw new Error(`Google no dio el permiso: ${t.error_description || t.error || 'sin refresh_token'}`);
    const donde = await guardar(JSON.stringify({ type: 'authorized_user', client_id: ID, client_secret: SECRET, refresh_token: t.refresh_token }));
    const pruebas = await probar(t.access_token).catch((e) => [`(no pude comprobar el acceso: ${e.message})`]);
    fin('Listo: la fábrica ya tiene permiso. Puedes cerrar esta pestaña.');
    console.log(`✓ Permiso ${donde}.`);
    for (const l of pruebas) console.log('  ' + l);
    server.close(); process.exit(0);
  } catch (e) {
    fin('No se pudo: ' + e.message);
    console.error('✗ ' + e.message); server.close(); process.exit(1);
  }
});
let redirect;
server.listen(0, '127.0.0.1', () => {
  redirect = `http://127.0.0.1:${server.address().port}`;
  const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: ID, redirect_uri: redirect, response_type: 'code', scope: SCOPES, access_type: 'offline', prompt: 'consent', code_challenge: challenge, code_challenge_method: 'S256', state }).toString();
  console.log('Se abre Google en tu navegador. Entra con la cuenta dueña de Search Console y Analytics y pulsa Permitir.');
  console.log('(Si no se abre, copia esta dirección en el navegador:)\n' + url + '\n');
  try { execFileSync(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore' }); } catch (e) { /* ya se mostró la dirección */ }
});
setTimeout(() => { console.error('✗ Pasaron 10 minutos sin respuesta de Google. Vuelve a correr el comando.'); process.exit(1); }, 600000).unref();
