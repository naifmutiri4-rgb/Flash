import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { ApiError, badRequest } from '../lib/errors.js';
const gz = promisify(gzip);

export function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const tooBig = () => { const e = new ApiError(413, 'BODY_TOO_LARGE', `The request is larger than ${limit} bytes.`); e.close = true; req.pause(); reject(e); };
    if (Number(req.headers['content-length']) > limit) return tooBig();
    const parts = []; let size = 0;
    req.on('data', (d) => { size += d.length; if (size > limit) { req.removeAllListeners('data'); tooBig(); } else parts.push(d); });
    req.on('end', () => resolve(Buffer.concat(parts)));
    req.on('error', reject); req.on('aborted', () => reject(badRequest('ABORTED', 'Request aborted.')));
    return undefined;
  });
}
export async function readJson(req, limit = 64 * 1024) {
  const raw = await readBody(req, limit);
  if (!raw.length) return {};
  // Requiring JSON also keeps cross-site "simple" form posts out.
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) throw new ApiError(415, 'JSON_REQUIRED', 'Send application/json.');
  try { return JSON.parse(raw.toString('utf8')); } catch { throw badRequest('INVALID_JSON', 'The body is not valid JSON.'); }
}
export function parseCookies(header = '') {
  const out = Object.create(null);
  for (const part of String(header).slice(0, 8192).split(';')) { const i = part.indexOf('='); if (i > 0) { const k = part.slice(0, i).trim(); if (!(k in out)) out[k] = part.slice(i + 1).trim(); } }
  return out;
}
/** Host-only cookies. In production the __Host- prefix makes browsers enforce Secure, Path=/ and no Domain. */
export function sessionCookie(config, name, value, maxAge) {
  return `${cookieName(config, name)}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${config.production ? '; Secure' : ''}`;
}
export const cookieName = (config, name) => (config.production ? `__Host-${name}` : name);

export function clientIp(req, config) {
  if (config.trustProxy) { const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean); if (xff.length) return xff.at(-1); }
  return req.socket.remoteAddress || 'unknown';
}

const COMPRESSIBLE = /^(text\/|application\/(json|javascript|xml|ld\+json)|image\/svg)/;
export async function send(req, res, { status = 200, headers = {}, body = '' }) {
  if (res.headersSent || res.destroyed) return;
  let data = Buffer.isBuffer(body) ? body : Buffer.from(body ?? '');
  const h = Object.fromEntries(Object.entries(headers).filter(([, x]) => x !== undefined && x !== null).map(([k, x]) => [k.toLowerCase(), x]));
  if (!h['content-encoding'] && data.length > 1400 && COMPRESSIBLE.test(h['content-type'] || '') && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    data = await gz(data); h['content-encoding'] = 'gzip'; h.vary = h.vary ? `${h.vary}, accept-encoding` : 'accept-encoding';
  }
  for (const [k, x] of Object.entries(h)) res.setHeader(k, x);
  if (![204, 304].includes(status)) res.setHeader('content-length', data.length);
  res.writeHead(status);
  res.end(req.method === 'HEAD' || status === 204 || status === 304 ? undefined : data);
}
export const json = (body, status = 200, headers = {}) => ({ status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers }, body: JSON.stringify(body ?? {}) });
