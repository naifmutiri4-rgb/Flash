import { ApiError } from '../lib/errors.js';
/** Fixed windows in PostgreSQL, so limits hold across processes. Bucket names are HMACed: no phone or IP is stored in clear. */
export function createRateLimiter({ db, vault, config }) {
  return async function limit(rules) {
    for (const [name, subject, max, windowS] of rules) {
      const bucket = `${name}:${vault.hmac('rate', String(subject)).toString('base64url').slice(0, 27)}`;
      const [{ hits }] = await db.call('SELECT fs_rate_hit($1,$2) AS hits', [bucket, windowS]);
      if (hits > max * config.rateMultiplier) throw new ApiError(429, 'RATE_LIMITED', 'Too many attempts. Please wait and try again.', { retryAfter: windowS });
    }
  };
}
