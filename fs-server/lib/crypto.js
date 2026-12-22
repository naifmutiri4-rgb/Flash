import crypto from 'node:crypto';
import { promisify } from 'node:util';
const scryptAsync = promisify(crypto.scrypt);
const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export const sha256 = (v) => crypto.createHash('sha256').update(v).digest();
export const sha256hex = (v) => crypto.createHash('sha256').update(v).digest('hex');
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
export const safeEqual = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(password.normalize('NFKC'), salt, 32, SCRYPT);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${key.toString('base64')}`;
}
const DUMMY = `scrypt$32768$8$1$${Buffer.alloc(16).toString('base64')}$${Buffer.alloc(32).toString('base64')}`;
/** Always performs the KDF, so unknown accounts cost the same as known ones. */
export async function verifyPassword(password, stored) {
  const [, N, r, p, salt, key] = (stored || DUMMY).split('$');
  const got = await scryptAsync(password.normalize('NFKC'), Buffer.from(salt, 'base64'), 32, { N: +N, r: +r, p: +p, maxmem: SCRYPT.maxmem });
  return crypto.timingSafeEqual(got, Buffer.from(key, 'base64')) && Boolean(stored);
}
export function canonicalJson(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
  if (Array.isArray(v)) return `[${v.map(canonicalJson).join(',')}]`;
  return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(v[k])}`).join(',')}}`;
}

/** Purpose-separated keys derived from FS_SECRET. */
export function createVault(secret) {
  const cache = new Map();
  const key = (purpose) => {
    if (!cache.has(purpose)) cache.set(purpose, Buffer.from(crypto.hkdfSync('sha256', secret, 'fs-platform', purpose, 32)));
    return cache.get(purpose);
  };
  const hmac = (purpose, data) => crypto.createHmac('sha256', key(purpose)).update(data).digest();
  return {
    hmac,
    /** aad binds a ciphertext to its row owner so it cannot be moved to another store. */
    encrypt(plain, aad) {
      const iv = crypto.randomBytes(12);
      const c = crypto.createCipheriv('aes-256-gcm', key('encryption'), iv).setAAD(Buffer.from(aad));
      const out = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
      return `v1.${iv.toString('base64url')}.${c.getAuthTag().toString('base64url')}.${out.toString('base64url')}`;
    },
    decrypt(blob, aad) {
      const [v, iv, tag, data] = blob.split('.');
      if (v !== 'v1') throw new Error('unknown ciphertext version');
      const d = crypto.createDecipheriv('aes-256-gcm', key('encryption'), Buffer.from(iv, 'base64url')).setAAD(Buffer.from(aad));
      d.setAuthTag(Buffer.from(tag, 'base64url'));
      return Buffer.concat([d.update(Buffer.from(data, 'base64url')), d.final()]).toString('utf8');
    },
    sign(purpose, payload) {
      const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
      return `${body}.${hmac(purpose, body).toString('base64url')}`;
    },
    /** @returns payload or null when forged, malformed or expired */
    verify(purpose, token, now = Date.now()) {
      if (typeof token !== 'string' || token.length > 2048) return null;
      const [body, mac, extra] = token.split('.');
      if (!body || !mac || extra !== undefined || !safeEqual(mac, hmac(purpose, body).toString('base64url'))) return null;
      try { const p = JSON.parse(Buffer.from(body, 'base64url')); return p.exp > now ? p : null; } catch { return null; }
    },
  };
}
