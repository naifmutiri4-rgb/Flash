// First platform owner. Prints a one-time link; the password is chosen in the browser and never passes through this script.
import pg from 'pg';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { adminHost, loadConfig, originFor } from '../config.js';
import { randomToken, sha256 } from '../lib/crypto.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** @returns {{ email, created, link: string|null }} link is null when the person can already sign in. */
export async function createOwner(config, { email, name = '', force = false, reset = false }) {
  email = String(email || '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 200) throw new Error('--email must be a valid address');
  if (!config.adminDbUrl) throw new Error('DATABASE_ADMIN_URL is required');
  const c = new pg.Client({ connectionString: config.adminDbUrl, application_name: 'fs-create-owner' }); await c.connect();
  try {
    if (!(await c.query("SELECT to_regclass('public.platform_settings') IS NOT NULL AS ok")).rows[0].ok) throw new Error('run scripts/migrate.js first');
    await c.query('BEGIN');
    await c.query("SELECT pg_advisory_xact_lock(hashtext('fs-create-owner'))");
    const { rows: others } = await c.query("SELECT email FROM users WHERE platform_role = 'platform_owner' AND email <> $1", [email]);
    const { rows: [before] } = await c.query('SELECT * FROM users WHERE email = $1', [email]);
    const already = before?.platform_role === 'platform_owner';
    if (!already && others.length && config.platformMode === 'private' && !force) throw new Error(`this private platform already has an owner (${others.map((o) => o.email).join(', ')}); add --force for a second one`);
    if (reset && !already) throw new Error('--reset is only for an existing owner');
    const { rows: [u] } = await c.query(`INSERT INTO users (email, name, platform_role) VALUES ($1,$2,'platform_owner')
      ON CONFLICT (email) DO UPDATE SET platform_role = 'platform_owner', name = CASE WHEN EXCLUDED.name = '' THEN users.name ELSE EXCLUDED.name END RETURNING *`, [email, String(name).trim().slice(0, 120)]);
    // Whoever used this address before is not trusted with the platform: a promoted account starts again with a new password.
    const fresh = reset || !already;
    if (fresh) { await c.query('UPDATE users SET password_hash = NULL WHERE id = $1', [u.id]); await c.query('DELETE FROM admin_sessions WHERE user_id = $1', [u.id]); await c.query('DELETE FROM user_invites WHERE user_id = $1', [u.id]); }
    let link = null;
    if (fresh || !u.password_hash) {
      const token = randomToken();
      await c.query('DELETE FROM user_invites WHERE user_id = $1', [u.id]);   // only the newest link works
      await c.query("INSERT INTO user_invites (token_hash, user_id, expires_at) VALUES ($1,$2, now() + interval '7 days')", [sha256(token), u.id]);
      link = `${originFor(config, adminHost(config))}/invite#${encodeURIComponent(token)}`;
    }
    await c.query('COMMIT');
    return { email, created: !already, link };
  } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { await c.end(); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const { values } = parseArgs({ options: { email: { type: 'string' }, name: { type: 'string' }, force: { type: 'boolean' }, reset: { type: 'boolean' } } });
    const config = loadConfig();
    const r = await createOwner(config, values);
    console.log(r.created ? `platform owner: ${r.email}` : `${r.email} is already a platform owner`);
    console.log(r.link ? `Open once within 7 days to choose a password:\n${r.link}` : 'A password is already set; sign in as usual (--reset makes a new link).');
  } catch (e) { console.error(`create-owner: ${e.message}`); process.exitCode = 1; }
}
