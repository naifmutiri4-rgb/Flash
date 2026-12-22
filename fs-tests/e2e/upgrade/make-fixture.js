// How at-005.json.gz was made. Not part of a test run: it needs a checkout from before migration 006 (01570b8) and pg_dump.
//   git archive 01570b8 | tar -x -C /some/dir && ln -s "$PWD/node_modules" /some/dir/node_modules
//   node fs-tests/e2e/upgrade/make-fixture.js /some/dir
// All data is the seed's own sample data plus three refunds, one of them unfinished and one failed, and an open invitation.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import pg from 'pg';

const old = path.resolve(process.argv[2]);
const load = (file) => import(pathToFileURL(path.join(old, file)));
const dir = mkdtempSync(path.join(os.tmpdir(), 'fs-at-005-'));
const { loadConfig } = await load('fs-server/config.js');
const { seed } = await load('fs-server/scripts/seed.js');
const { createPool } = await load('fs-server/db/pool.js');
const { createServices } = await load('fs-server/services/index.js');
const { createLogger } = await load('fs-server/lib/log.js');
const { signWebhook } = await load('fs-server/providers/payments/sandbox.js');
const config = loadConfig({ DATABASE_ADMIN_URL: process.env.DATABASE_ADMIN_URL, DATABASE_APP_URL: process.env.DATABASE_APP_URL, FS_ENV: 'development', FS_DB_NAME: 'fs_e2e_at005_test', FS_DATA_DIR: dir });
const { demo, users } = await (async () => { const { ensureDatabase } = await load('fs-server/db/migrate.js'); await ensureDatabase(config, { recreate: true }); return seed(config, { reset: true, log: () => {} }); })();
const pool = createPool(config);
const sv = createServices(pool, { config, log: createLogger('error') });
const merchant = users['merchant@demo.test'];
const root = new pg.Client({ connectionString: config.adminDbUrl });
await root.connect();

/** A paid order of a third customer. */
async function paidOrder(n) {
  const phone = '+966500000003', name = 'نورة';
  const { rows: [customer] } = await root.query('INSERT INTO customers (store_id, phone, name) VALUES ($1,$2,$3) ON CONFLICT (store_id, phone) DO UPDATE SET name = EXCLUDED.name RETURNING id', [demo.id, phone, name]);
  const { session } = await sv.auth.createGuest(demo.id);
  await root.query('UPDATE sessions SET customer_id = $2 WHERE id = $1', [session.id, customer.id]);
  const as = { ...session, customerId: customer.id, customer: { id: customer.id, name, phone } };
  await sv.cart.addItem(demo.id, as, { productId: demo.bySlug['home-organising-guide'].id, quantity: 1 }, { locale: 'ar' });
  const order = await sv.orders.create(demo.id, as, `fixture-order-${n}-0000`, { contact: { phone, name }, paymentMethod: 'sandbox' }, { locale: 'ar' });
  const pay = await sv.payments.create(demo.id, as, `fixture-pay-${n}-00000`, { orderNumber: order.body.number });
  const { raw } = await sv.payments.sandboxEvent(demo.id, customer.id, pay.body.id, 'paid');
  await sv.payments.handleWebhook('sandbox', raw, { 'x-fs-signature': signWebhook(raw, sv.payments.sandboxSecret(demo.id)) });
  return order.body.number;
}
for (const [n, status] of ['succeeded', 'pending', 'failed'].entries()) {
  const number = await paidOrder(n);
  await sv.orders.admin.refund(demo.id, number, { reason: `fixture ${status}` }, merchant, `fixture-refund-${n}-00`, {});
  // Far in the future, so the job does not finish the unfinished one before the test has looked at it.
  if (status !== 'succeeded') await root.query("UPDATE refunds SET status = $1, attempts = $2, provider_ref = NULL, last_error = 'gateway down', next_attempt_at = '2099-01-01' WHERE reason = $3", [status, status === 'failed' ? 8 : 3, `fixture ${status}`]);
}
const { rows: [invited] } = await root.query("INSERT INTO users (email) VALUES ('pending@demo.test') RETURNING id");
await root.query("INSERT INTO user_invites (token_hash, user_id, expires_at) VALUES (sha256('fixture'), $1, '2099-01-01')", [invited.id]);
// The fixture must mean the same next year.
await root.query("UPDATE subscriptions SET ends_at = '2099-01-01' WHERE status = 'active'");
await root.query("UPDATE orders SET expires_at = '2099-01-01' WHERE expires_at IS NOT NULL");
await root.query('DELETE FROM sessions; DELETE FROM idempotency_keys');
await pool.end();
await root.end();

const sql = execFileSync('pg_dump', ['--data-only', '--inserts', '--no-owner', config.adminDbUrl], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] })
  .split('\n').filter((l) => !/^(--|\\|SET |SELECT pg_catalog\.set_config)/.test(l)).join('\n');
const uploads = Object.fromEntries(readdirSync(config.uploadDir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => { const p = path.join(f.parentPath, f.name); return [path.relative(config.uploadDir, p), readFileSync(p).toString('base64')]; }));
writeFileSync(path.join(import.meta.dirname, 'at-005.json.gz'), gzipSync(JSON.stringify({ sql, uploads }), { level: 9 }));
rmSync(dir, { recursive: true, force: true });
