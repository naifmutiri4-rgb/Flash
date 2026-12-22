// When to try again. Shared by deliveries and by the job runner.
export const SECOND = 1000, MINUTE = 60 * SECOND, HOUR = 60 * MINUTE;

/** Exponential backoff with full jitter: a random moment between now and base * 2^(attempt - 1), so that many failures do not come back together. */
export const backoff = (attempt, { base, cap, random = Math.random, min = SECOND }) => Math.max(min, Math.floor(random() * Math.min(cap, base * 2 ** Math.min(attempt - 1, 30))));

/** `reason` is one of our own words and safe to store and show; what the other side said is not kept. */
export class DeliveryError extends Error {
  constructor(reason, { status = null, permanent = false, retryAfter = null } = {}) { super(reason); this.reason = reason; this.status = status; this.permanent = permanent; this.retryAfter = retryAfter; }
}
/** Nothing for a success. 408, 425, 429 and 5xx may pass; every other 4xx, and any redirect, will be the same next time. */
export function checkStatus(status, retryAfter = null) {
  if (status >= 200 && status < 300) return;
  if (status >= 300 && status < 400) throw new DeliveryError('redirect_refused', { status, permanent: true });
  throw new DeliveryError(`http_${status}`, { status, retryAfter, permanent: status >= 400 && status < 500 && ![408, 425, 429].includes(status) });
}
/** Seconds or an HTTP date -> milliseconds from `now`, or null. */
export function retryAfterMs(value, now) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim(), ms = /^\d{1,9}$/.test(s) ? Number(s) * SECOND : Date.parse(s) - now;
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}
