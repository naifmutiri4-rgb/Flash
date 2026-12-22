import { ApiError } from '../lib/errors.js';
/** Fixed windows in PostgreSQL, so limits hold across processes. Bucket names are HMACed: no phone or IP is stored in clear. */
export function createRateLimiter({ db, vault, config }) {
  const hit = async (name, subject, windowS) => {
    const bucket = `${name}:${vault.hmac('rate', String(subject)).toString('base64url').slice(0, 27)}`;
    return (await db.call('SELECT fs_rate_hit($1,$2) AS hits', [bucket, windowS]))[0].hits;
  };
  async function limit(rules) {
    for (const [name, subject, max, windowS] of rules) {
      if (await hit(name, subject, windowS) > max * config.rateMultiplier) throw new ApiError(429, 'RATE_LIMITED', 'Too many attempts. Please wait and try again.', { retryAfter: windowS });
    }
  }
  /** Counts without refusing: how many times over `max` this subject is in the window (0 = within it). */
  limit.over = async (name, subject, max, windowS) => Math.max(0, await hit(name, subject, windowS) - max * config.rateMultiplier);
  return limit;
}

/** One household or server owns a whole IPv6 /64, so that is what a limit counts. IPv4 is used as it is. */
export function ipKey(ip) {
  const s = String(ip || 'unknown').toLowerCase().replace(/^::ffff:(?=\d+\.)/, '').split('%')[0];
  if (!s.includes(':')) return s;
  const [head, tail] = s.split('::'), a = head ? head.split(':') : [], b = tail ? tail.split(':') : [];
  const all = tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return `${all.slice(0, 4).map((x) => (parseInt(x, 16) || 0).toString(16)).join(':')}::/64`;
}
