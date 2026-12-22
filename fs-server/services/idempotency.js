import { badRequest, unprocessable } from '../lib/errors.js';
import { canonicalJson, sha256hex } from '../lib/crypto.js';
/**
 * Runs fn at most once per (store, scope, key), inside the caller's transaction. A concurrent duplicate blocks on the unique
 * index until the first transaction ends, then replays its stored response. A failed first attempt rolls everything back, so a retry is allowed.
 */
export async function once(c, storeId, scope, key, body, fn) {
  if (typeof key !== 'string' || !/^[\x21-\x7e]{8,200}$/.test(key)) throw badRequest('IDEMPOTENCY_KEY_REQUIRED', 'Send an Idempotency-Key header of 8 to 200 characters.');
  const hash = sha256hex(canonicalJson(body ?? null));
  const ins = await c.query('INSERT INTO idempotency_keys (store_id, scope, key, request_hash) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING', [storeId, scope, key, hash]);
  if (!ins.rowCount) {
    const { rows: [r] } = await c.query('SELECT * FROM idempotency_keys WHERE scope = $1 AND key = $2', [scope, key]);
    if (r.request_hash !== hash) throw unprocessable('IDEMPOTENCY_KEY_REUSED', 'This Idempotency-Key was used with a different request.');
    return { status: r.status, body: r.response, replayed: true };
  }
  const out = await fn();
  await c.query('UPDATE idempotency_keys SET status = $3, response = $4 WHERE scope = $1 AND key = $2', [scope, key, out.status, JSON.stringify(out.body)]);
  return out;
}
