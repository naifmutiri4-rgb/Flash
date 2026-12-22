import { adminHost, originFor } from '../config.js';
import { forbidden } from '../lib/errors.js';

export function baseHeaders(config) {
  return { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'cross-origin-opener-policy': 'same-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(self)', 'x-permitted-cross-domain-policies': 'none',
    ...(config.production ? { 'strict-transport-security': 'max-age=31536000; includeSubDomains' } : {}) };
}
/** Pages only. Framing is allowed for the admin origin, and only while a valid preview token is present. */
export function pageCsp(config, { preview = false } = {}) {
  return ["default-src 'self'", "script-src 'self'", "style-src 'self'", "img-src 'self' data:", "font-src 'self'", "connect-src 'self'", "frame-src 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'self'",
    `frame-ancestors 'self'${preview ? ` ${originFor(config, adminHost(config))}` : ''}`].join('; ');
}
export const API_CSP = "default-src 'none'; frame-ancestors 'none'";

/** Same-origin check for every state-changing browser request. A missing Origin is refused: browsers always send it on these methods. */
export function checkOrigin(req, config) {
  let o;
  try { o = new URL(req.headers.origin); } catch { throw forbidden('ORIGIN_REQUIRED', 'A same-origin Origin header is required.'); }
  const scheme = config.trustProxy && req.headers['x-forwarded-proto'] ? String(req.headers['x-forwarded-proto']).split(',').at(-1).trim() : config.production ? 'https' : 'http';
  if (o.host !== String(req.headers.host).toLowerCase() || o.protocol !== `${scheme}:`) throw forbidden('ORIGIN_MISMATCH', 'Cross-origin request refused.');
}
