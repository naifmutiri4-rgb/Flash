import fs from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { fileURLToPath } from 'node:url';
import { sha256hex } from '../lib/crypto.js';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');
const LOCK = 72019001;

async function connect(url) { const c = new pg.Client({ connectionString: url, application_name: 'fs-migrate' }); await c.connect(); return c; }

/** Create roles and database when missing. Roles are cluster-wide, so the lock is taken in the maintenance database. */
export async function ensureDatabase(config, { recreate = false } = {}) {
  if (!config.adminUrl) throw new Error('DATABASE_ADMIN_URL is required to run migrations');
  if (recreate && !config.dbName.endsWith('_test')) throw new Error('refusing to recreate a database whose name does not end with _test');
  const c = await connect(config.adminUrl);
  try {
    await c.query('SELECT pg_advisory_lock($1)', [LOCK]);
    const has = async (r) => (await c.query('SELECT rolbypassrls, rolsuper FROM pg_roles WHERE rolname = $1', [r])).rows[0];
    const ignoreRace = async (sql) => { try { await c.query(sql); } catch (e) { if (!['42710', '23505', '42P04'].includes(e.code)) throw e; } };
    const app = await has('fs_app');
    if (!app) await ignoreRace(`CREATE ROLE fs_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS NOINHERIT PASSWORD ${pg.escapeLiteral(config.appPassword)}`);
    else if (app.rolbypassrls || app.rolsuper) throw new Error('role fs_app can bypass row level security; fix it before continuing');
    if (!await has('fs_definer')) await ignoreRace('CREATE ROLE fs_definer NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE BYPASSRLS');
    const db = pg.escapeIdentifier(config.dbName);
    if (recreate) await c.query(`DROP DATABASE IF EXISTS ${db} WITH (FORCE)`);
    if (!(await c.query('SELECT 1 FROM pg_database WHERE datname = $1', [config.dbName])).rowCount) await ignoreRace(`CREATE DATABASE ${db}`);
    await c.query(`REVOKE ALL ON DATABASE ${db} FROM PUBLIC`);
    await c.query(`GRANT CONNECT ON DATABASE ${db} TO fs_app`);
  } finally { await c.end(); }
}

export async function migrate(config, { log = () => {}, recreate = false } = {}) {
  await ensureDatabase(config, { recreate });
  const c = await connect(config.adminDbUrl);
  try {
    await c.query('SELECT pg_advisory_lock($1)', [LOCK]);
    await c.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, hash text NOT NULL, at timestamptz NOT NULL DEFAULT now())');
    const done = new Map((await c.query('SELECT name, hash FROM schema_migrations')).rows.map((r) => [r.name, r.hash]));
    for (const name of (await fs.readdir(DIR)).filter((f) => f.endsWith('.sql')).sort()) {
      const sql = await fs.readFile(path.join(DIR, name), 'utf8'); const hash = sha256hex(sql);
      if (done.has(name)) { if (done.get(name) !== hash) throw new Error(`migration ${name} changed after it was applied; add a new migration (development: npm run db:seed -- --reset)`); continue; }
      await c.query('BEGIN');
      try { await c.query(sql); await c.query('INSERT INTO schema_migrations (name, hash) VALUES ($1, $2)', [name, hash]); await c.query('COMMIT'); log(`applied ${name}`); }
      catch (e) { await c.query('ROLLBACK'); e.message = `${name}: ${e.message}`; throw e; }
    }
    await c.query('UPDATE platform_settings SET mode = $1 WHERE mode <> $1', [config.platformMode]);
  } finally { await c.end(); }
}
