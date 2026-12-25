// A store that has been running since migration 005 is upgraded with the command an operator uses. Its people, orders and money must be what they were, and it must work.
// The database, port and server are this file's own; see make-fixture.js for the data.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import pg from 'pg';
import { test, expect, SHOPS, adminText as a } from '../support/test.js';
import { STAFF, adminLogin, btn, confirmPassword, dialog, field, loaded, toast } from '../support/admin.js';
import { DATA_DIR, DB_NAME, PORT, ROOT, serverEnv } from '../support/env.js';
import * as s from '../support/shop.js';

const OWN = PORT + 10;
const DB = process.env.FS_E2E_UPGRADE_DB || `${DB_NAME}_upgrade_test`; // recreated on every run, hence the _test name
const DIR = path.join(DATA_DIR, 'upgrade');
const env = { ...serverEnv(), FS_DB_NAME: DB, FS_PORT: String(OWN), PORT: String(OWN), FS_PUBLIC_PORT: String(OWN), FS_DATA_DIR: DIR, FS_UPLOAD_DIR: path.join(DIR, 'uploads') };
const ADMIN = `http://admin.localhost:${OWN}`;
const shop = { ...SHOPS.ar, origin: `http://demo.localhost:${OWN}` };
const atlas = { ...SHOPS.en, origin: `http://atlas.localhost:${OWN}` };
const migrate = () => spawnSync(process.execPath, ['fs-server/scripts/migrate.js'], { cwd: ROOT, env, encoding: 'utf8' });

test.describe.configure({ mode: 'serial' });
let db, server, before, migrated;
const rows = async (text, values) => (await db.query(text, values)).rows;
/** Every row of every table, as text, by table. */
async function everything() {
  const out = {};
  for (const { t } of await rows("SELECT tablename AS t FROM pg_tables WHERE schemaname = 'public' ORDER BY 1")) out[t] = (await rows(`SELECT to_jsonb(x) AS r FROM ${pg.escapeIdentifier(t)} x`)).map((x) => x.r);
  return out;
}

test.beforeAll(async () => {
  test.setTimeout(120_000);
  const load = (file) => import(pathToFileURL(path.join(ROOT, file)));
  const { loadConfig } = await load('fs-server/config.js');
  const { ensureDatabase } = await load('fs-server/db/migrate.js');
  const config = loadConfig(env);
  const fixture = JSON.parse(gunzipSync(readFileSync(path.join(import.meta.dirname, 'at-005.json.gz'))));
  rmSync(DIR, { recursive: true, force: true });
  for (const [file, data] of Object.entries(fixture.uploads)) { const p = path.join(DIR, 'uploads', file); mkdirSync(path.dirname(p), { recursive: true }); writeFileSync(p, Buffer.from(data, 'base64')); }

  await ensureDatabase(config, { recreate: true });
  db = new pg.Client({ connectionString: config.adminDbUrl });
  await db.connect();
  const folder = path.join(ROOT, 'fs-server/db/migrations');
  await db.query('CREATE TABLE schema_migrations (name text PRIMARY KEY, hash text NOT NULL, at timestamptz NOT NULL DEFAULT now())');
  for (const name of readdirSync(folder).filter((f) => /^00[1-5]_.*\.sql$/.test(f)).sort()) await db.query(readFileSync(path.join(folder, name), 'utf8'));
  // The dump brings its own copy of the rows the migrations insert, and the hashes of the migrations as they were applied then.
  const tables = (await rows("SELECT string_agg(quote_ident(tablename), ', ') AS t FROM pg_tables WHERE schemaname = 'public'"))[0].t;
  await db.query(`SET session_replication_role = 'replica'; TRUNCATE ${tables}; ${fixture.sql}; SET session_replication_role = 'origin'`);
  before = await everything();
  migrated = migrate();
});
test.afterAll(async () => {
  if (server && server.exitCode === null) { const gone = new Promise((ok) => { server.once('exit', ok); }); server.kill('SIGTERM'); await gone; }
  await db?.end();
});

test('the migrations apply once, and every row is what it was', async () => {
  expect(migrated.status, migrated.stderr).toBe(0);
  for (const name of ['006_automation', '007_bound_invites']) expect(migrated.stdout).toContain(`applied ${name}.sql`);
  expect(migrated.stdout).not.toMatch(/applied 00[1-5]_/);
  expect(before.orders.length).toBeGreaterThan(8);
  expect(before.store_members.length).toBe(4);
  const after = await everything();

  // Unfinished refunds are the one thing 007 restates: the payment now says where the refund stands.
  const refund = new Map(before.refunds.map((r) => [r.order_id, r.status]));
  expect([...refund.values()].sort()).toEqual(['failed', 'pending', 'succeeded']);
  for (const o of before.orders) if (refund.has(o.id)) o.payment_status = { succeeded: 'refunded', pending: 'refund_pending', failed: 'refund_failed' }[refund.get(o.id)];

  const skip = new Set(['schema_migrations', 'user_invites', ...Object.keys(before).filter((t) => /^theme_(versions|version_files|transitions)$/.test(t))]); // built-in themes are imported by the same command
  const key = (r) => JSON.stringify(Object.entries(r).sort(([x], [y]) => (x < y ? -1 : 1)));
  for (const [table, old] of Object.entries(before)) {
    if (skip.has(table)) continue;
    expect(after[table], `table ${table} is gone`).toBeDefined();
    // Outside production a built-in theme edited without a new version number is replaced in place, and its publications take the new hash. The hash is checked below instead.
    const columns = Object.keys(old[0] ?? {}).filter((c) => table !== 'theme_publications' || c !== 'hash');
    const same = (list) => list.map((r) => key(Object.fromEntries(columns.map((c) => [c, r[c]])))).sort();
    if (/^theme_|^platform_/.test(table)) { const now = new Set(same(after[table])); expect(same(old).filter((r) => !now.has(r)), `rows lost or changed in ${table}`).toEqual([]); } else expect(same(after[table]), `rows of ${table}`).toEqual(same(old));
  }
  expect(after.user_invites, 'old links were bound to nothing and stop working').toEqual([]);
  const versions = new Map(after.theme_versions.map((v) => [v.id, v.hash]));
  for (const p of after.theme_publications) expect(p.hash, `publication of ${p.theme_id}@${p.version} points at the files that are served`).toBe(versions.get(p.theme_version_id));

  const again = migrate();
  expect(again.status, again.stderr).toBe(0);
  expect(again.stdout).not.toContain('applied');
});

test('the server starts on the upgraded database', async () => {
  let log = '';
  server = spawn(process.execPath, ['fs-server/index.js'], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const out of [server.stdout, server.stderr]) out.on('data', (d) => { log += d; });
  await expect.poll(async () => (await fetch(`http://127.0.0.1:${OWN}/healthz`).catch(() => null))?.status ?? `not up: ${log.slice(-500)}`, { timeout: 30_000 }).toBe(200);
});

/** Somebody who was a customer before the upgrade. */
async function returning(page, digits) {
  await s.visit(page, shop, '/login');
  await s.requestCode(page, { country: 'SA', typed: digits });
  await s.enterCode(page);
  await page.waitForURL((u) => !u.pathname.endsWith('/login'));
  await s.ready(page);
}
const orderPage = async (page, number) => { await s.visit(page, shop, `/order/${number}`); return page.locator('.fs-order-confirmation'); };

test('customers find their orders, codes and subscription, and can buy again', async ({ page }) => {
  await returning(page, '0500000002');
  await expect(await orderPage(page, '1002')).toContainText(/DEMO-GIFT-\d{4}/); // still readable: encrypted before the upgrade
  await s.visit(page, shop, '/orders');
  await expect(page.locator('.fs-order-history a[href$="/order/1002"]').first()).toBeVisible();
  await s.visit(page, shop, '/p/gift-card');
  await s.addToCart(page);
  await s.visit(page, shop, '/cart');
  await s.toCheckout(page);
  await s.placeOrder(page);
  await s.pay(page, 'paid');
  await expect(page.locator('.fs-order-confirmation')).toContainText(/DEMO-GIFT-\d{4}/);
  expect(Number(s.orderNumber(page)), 'numbers go on').toBe(1012);
  await page.context().clearCookies();

  await returning(page, '0500000001');
  await s.visit(page, shop, '/subscriptions');
  await expect(page.locator('[data-fs-subscription]').first()).toContainText(shop.t('core.subscription.status.active'));
  await page.context().clearCookies();

  await returning(page, '0500000003');
  for (const [number, state] of [['1009', 'refunded'], ['1010', 'refund_pending'], ['1011', 'refund_failed']]) {
    await orderPage(page, number);
    await expect(s.paymentStatus(page)).toContainText(shop.t(`core.payment.status.${state}`));
  }
  await s.visit(page, atlas, '/');
  await expect(page.locator('h1').first()).toBeVisible();
});

test('staff keep their roles; the merchant confirms, retries and invites', async ({ page }) => {
  const [{ id: sid }] = await rows("SELECT id FROM stores WHERE slug = 'demo'");
  const open = async (at) => { await page.goto(`${ADMIN}/s/${sid}${at}`); await loaded(page); };
  await adminLogin(page, STAFF.merchant, undefined, ADMIN);
  await page.waitForURL(/\/s\//);

  await open('/members');
  for (const [email, role] of [[STAFF.merchant, 'merchant'], [STAFF.designer, 'designer'], [STAFF.support, 'support']]) await expect(page.getByRole('row').filter({ hasText: email })).toContainText(a(`role.${role}`));

  await open('/orders/1007'); // the transfer sent before the upgrade
  await btn(page, 'confirmPay.open').click();
  await dialog(page).locator('input[type="checkbox"]').check();
  await btn(dialog(page), 'confirmPay.submit').click();
  await toast(page, 'confirmPay.done');

  await open('/orders/1011');
  await btn(page, 'refund.retry').click();
  await toast(page, 'refund.retried');
  await expect.poll(async () => (await rows("SELECT payment_status FROM orders WHERE number = '1011' AND store_id = $1", [sid]))[0].payment_status).toBe('refunded');

  await open('/members');
  await btn(page, 'members.add').click();
  await field(dialog(page), 'auth.email').fill('pending@demo.test'); // the old link died with the upgrade; a new one replaces it
  await field(dialog(page), 'members.role').selectOption('support');
  await confirmPassword(page, () => btn(dialog(page), 'members.send').click());
  await expect(page.locator('.fs-admin-modal .fs-admin-main__code')).toContainText('/invite#');
});
