import pg from 'pg';
import { AsyncLocalStorage } from 'node:async_hooks';
import { UUID } from '../lib/validate.js';

const types = { getTypeParser(oid, format) {
  if (format !== 'binary' && oid === 20) return (s) => { const n = Number(s); if (!Number.isSafeInteger(n)) throw new RangeError('bigint out of range'); return n; };
  return pg.types.getTypeParser(oid, format);
} };

export function createPool(config) {
  const pool = new pg.Pool({ connectionString: config.appDbUrl, max: config.poolSize, types, application_name: 'fs-app',
    statement_timeout: 15000, idle_in_transaction_session_timeout: 20000, connectionTimeoutMillis: 8000 });
  pool.on('error', () => {}); // idle client dropped; the pool replaces it
  return pool;
}

/** Request scope: lets helpers that receive no storeId (themes.getFiles) stay tenant-scoped. */
export const requestScope = new AsyncLocalStorage();

export function createDb(pool) {
  async function tx(storeId, userId, fn) {
    if (storeId !== null && !UUID.test(storeId || '')) throw new TypeError('withStore: invalid store id');
    const client = await pool.connect();
    let broken = null;
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('fs.store_id', $1, true), set_config('fs.user_id', $2, true)", [storeId || '', userId || '']);
      const out = await fn(client);
      await client.query('COMMIT');
      return out;
    } catch (e) {
      try { await client.query('ROLLBACK'); } catch (e2) { broken = e2; }
      throw e;
    } finally { client.release(broken || undefined); }
  }
  return {
    pool,
    /** Every tenant query runs here: one transaction, tenant context set with is_local=true so it can never leak to the next request. */
    withStore: (storeId, fn, { userId } = {}) => tx(storeId, userId, fn),
    /** User context without a tenant (admin sessions, platform theme review). RLS shows no tenant rows. */
    withUser: (userId, fn) => tx(null, userId, fn),
    /** Pre-tenant calls: definer functions only. */
    call: async (sql, params) => (await pool.query(sql, params)).rows,
  };
}
