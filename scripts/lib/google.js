// Cliente mínimo de las APIs de Google (sin dependencias): Search Console y Analytics 4.
// Credencial, en este orden:
//  1. Tu propio permiso de Google (OAuth): variable GOOGLE_OAUTH o factory/secrets/google-oauth.json.
//     Se crea con `node scripts/google-permiso.js`. Sirve aunque Google no deje añadir la cuenta de servicio.
//  2. Una cuenta de servicio de Google Cloud: variable GOOGLE_SERVICE_ACCOUNT (el JSON completo)
//     o factory/secrets/google.json.
// Los archivos de factory/secrets/ nunca se suben a git.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SECRETS = path.join(__dirname, '..', '..', 'factory', 'secrets');
const leer = (env, file) => process.env[env] || (fs.existsSync(path.join(SECRETS, file)) ? fs.readFileSync(path.join(SECRETS, file), 'utf8') : '');
const json = (raw) => { try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; } };
function credentials() {
  const o = json(leer('GOOGLE_OAUTH', 'google-oauth.json'));
  if (o && o.refresh_token && o.client_id && o.client_secret) return o;
  const sa = json(leer('GOOGLE_SERVICE_ACCOUNT', 'google.json'));
  return sa && sa.client_email && sa.private_key ? sa : null;
}

const b64u = (b) => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
let token = null;
async function accessToken(sa) {
  if (token && token.exp > Date.now() + 60000) return token.value;
  if (sa.refresh_token) return refreshed(sa);
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/webmasters https://www.googleapis.com/auth/analytics.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = b64u(crypto.createSign('RSA-SHA256').update(`${head}.${claim}`).sign(sa.private_key));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${head}.${claim}.${sig}` });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Google no dio acceso: ${j.error_description || j.error || r.status}`);
  token = { value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return token.value;
}
// Con tu propio permiso (OAuth): un token nuevo a partir del refresh token.
async function refreshed(c) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', client_id: c.client_id, client_secret: c.client_secret, refresh_token: c.refresh_token }).toString() });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Google no dio acceso: ${j.error_description || j.error || r.status}${j.error === 'invalid_grant' ? ' (el permiso se quitó o caducó: vuelve a correr node scripts/google-permiso.js)' : ''}`);
  token = { value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return token.value;
}
async function call(sa, url, method = 'GET', body) {
  const r = await fetch(url, { method, headers: { Authorization: `Bearer ${await accessToken(sa)}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  if (!r.ok) throw new Error(`${method} ${url.split('?')[0]} → HTTP ${r.status}: ${txt.slice(0, 300)}`);
  return txt ? JSON.parse(txt) : {};
}

// Search Console: filas con las dimensiones pedidas (máx. 25.000 por consulta, pagina sola).
// page: filtra por una URL completa (para medir un experimento de título).
async function gsc(sa, property, { start, end, dimensions = [], rowLimit = 25000, page }) {
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`;
  const out = [];
  const filter = page ? { dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'equals', expression: page }] }] } : {};
  for (let startRow = 0; ; startRow += rowLimit) {
    const j = await call(sa, url, 'POST', { startDate: start, endDate: end, dimensions, rowLimit, startRow, dataState: 'final', ...filter });
    const rows = j.rows || [];
    out.push(...rows.map((r) => ({ keys: r.keys, clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })));
    if (rows.length < rowLimit || out.length >= 100000) break;
  }
  return out;
}
// Envía (o reenvía) el sitemap a Google. Con tu propio permiso funciona; una cuenta de servicio necesita ser "Propietario".
async function submitSitemap(sa, property, sitemapUrl) {
  return call(sa, `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/sitemaps/${encodeURIComponent(sitemapUrl)}`, 'PUT');
}
// Analytics 4 (Data API).
async function ga4(sa, propertyId, body) {
  return call(sa, `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, 'POST', body);
}

module.exports = { credentials, gsc, ga4, submitSitemap };
