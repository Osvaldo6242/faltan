// Cliente mínimo de las APIs de Google (sin dependencias): Search Console y Analytics 4.
// Credencial: una cuenta de servicio de Google Cloud, en la variable GOOGLE_SERVICE_ACCOUNT
// (el JSON completo) o en el archivo factory/secrets/google.json (que nunca se sube a git).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SECRET_FILE = path.join(__dirname, '..', '..', 'factory', 'secrets', 'google.json');
function credentials() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT || (fs.existsSync(SECRET_FILE) ? fs.readFileSync(SECRET_FILE, 'utf8') : '');
  if (!raw) return null;
  try { const c = JSON.parse(raw); return c.client_email && c.private_key ? c : null; } catch (e) { return null; }
}

const b64u = (b) => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
let token = null;
async function accessToken(sa) {
  if (token && token.exp > Date.now() + 60000) return token.value;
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
async function call(sa, url, method = 'GET', body) {
  const r = await fetch(url, { method, headers: { Authorization: `Bearer ${await accessToken(sa)}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  if (!r.ok) throw new Error(`${method} ${url.split('?')[0]} → HTTP ${r.status}: ${txt.slice(0, 300)}`);
  return txt ? JSON.parse(txt) : {};
}

// Search Console: filas con las dimensiones pedidas (máx. 25.000 por consulta, pagina sola).
async function gsc(sa, property, { start, end, dimensions, rowLimit = 25000 }) {
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`;
  const out = [];
  for (let startRow = 0; ; startRow += rowLimit) {
    const j = await call(sa, url, 'POST', { startDate: start, endDate: end, dimensions, rowLimit, startRow, dataState: 'final' });
    const rows = j.rows || [];
    out.push(...rows.map((r) => ({ keys: r.keys, clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })));
    if (rows.length < rowLimit || out.length >= 100000) break;
  }
  return out;
}
// Envía (o reenvía) el sitemap a Google. Necesita que la cuenta de servicio tenga permiso "Propietario".
async function submitSitemap(sa, property, sitemapUrl) {
  return call(sa, `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/sitemaps/${encodeURIComponent(sitemapUrl)}`, 'PUT');
}
// Analytics 4 (Data API).
async function ga4(sa, propertyId, body) {
  return call(sa, `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, 'POST', body);
}

module.exports = { credentials, gsc, ga4, submitSitemap };
