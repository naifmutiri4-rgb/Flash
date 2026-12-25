import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import pg from 'pg';
import { loadConfig } from '../config.js';
import { seed, PASSWORD } from '../scripts/seed.js';
import { startServer } from '../index.js';
import { signWebhook } from '../providers/payments/sandbox.js';

export const uniq = () => crypto.randomUUID();
let phoneSeq = 0;
export const phone = () => `05${String(10000000 + (phoneSeq += 1)).padStart(8, '0')}`;

export class Client {
  constructor(app, host) { this.app = app; this.host = `${host}.localhost:${app.port}`; this.admin = host === 'admin'; this.base = this.admin ? '/api/admin/v1' : '/api/v1'; this.cookie = ''; this.csrf = ''; }
  raw(method, url, { body, headers = {} } = {}) {
    return new Promise((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port: this.app.port, method, path: url, agent: false, headers: { host: this.host, ...(this.cookie ? { cookie: this.cookie } : {}), ...headers } }, (res) => {
        const parts = []; res.on('data', (d) => parts.push(d));
        res.on('end', () => {
          const buffer = Buffer.concat(parts), text = buffer.toString('utf8');
          const set = res.headers['set-cookie']?.[0]; if (set) this.cookie = set.split(';')[0];
          let json; try { json = JSON.parse(text); } catch { /* not JSON */ }
          resolve({ status: res.statusCode, headers: res.headers, text, buffer, body: json, code: json?.error?.code });
        });
      });
      req.on('error', reject); req.end(body);
    });
  }
  call(method, path_, body, { headers = {}, key, raw } = {}) {
    const mutation = method !== 'GET';
    return this.raw(method, this.base + path_, { body: raw ?? (body === undefined ? undefined : JSON.stringify(body)), headers: { ...(mutation ? { origin: `http://${this.host}`, 'x-fs-csrf': this.csrf, 'content-type': raw ? 'application/octet-stream' : 'application/json' } : {}), ...(key ? { 'idempotency-key': key } : {}), ...headers } });
  }
  get(p, o) { return this.call('GET', p, undefined, o); }
  post(p, b = {}, o) { return this.call('POST', p, b, o); }
  patch(p, b, o) { return this.call('PATCH', p, b, o); }
  put(p, b, o) { return this.call('PUT', p, b, o); }
  del(p, o) { return this.call('DELETE', p, undefined, o); }
  async start() { const r = await this.get('/session'); this.csrf = r.body.csrf; return this; }
  /** Storefront sign-in through the real OTP flow. */
  async login(number = phone()) {
    if (!this.csrf) await this.start();
    const a = await this.post('/auth/otp/request', { phone: number });
    if (a.status !== 200) throw new Error(`otp request ${a.status} ${a.text}`);
    const b = await this.post('/auth/otp/verify', { challengeId: a.body.challengeId, code: a.body.devCode });
    if (b.status !== 200) throw new Error(`otp verify ${b.status} ${b.text}`);
    this.csrf = b.body.csrf; this.customer = b.body.customer; this.phone = number;
    return this;
  }
  /** Types the password again as the dashboard does before sensitive actions; `confirm: false` leaves that out. */
  async signIn(email, { confirm = true } = {}) { const r = await this.post('/auth/login', { email, password: PASSWORD }); if (r.status !== 200) throw new Error(`login ${r.status} ${r.text}`); this.csrf = r.body.csrf; this.user = r.body.user; this.stores = r.body.stores; this.session = r.body; if (confirm) await this.confirm(); return this; }
  async confirm(password = PASSWORD) { const r = await this.post('/auth/confirm', { password }); if (r.status !== 200) throw new Error(`confirm ${r.status} ${r.text}`); return this; }
}

export async function boot({ rateMultiplier = 1000, orders = false, env = {}, ...deps } = {}) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'fs-server-test-'));
  const config = loadConfig({ DATABASE_ADMIN_URL: process.env.DATABASE_ADMIN_URL, DATABASE_APP_URL: process.env.DATABASE_APP_URL, FS_ENV: 'test', FS_DB_NAME: process.env.FS_TEST_DB || 'fs_server_test', FS_DATA_DIR: dir, FS_LOG_LEVEL: process.env.FS_LOG_LEVEL, FS_JOBS: '0', ...env }, { rateMultiplier });
  // Two runs against one test database would destroy each other: the second waits here until the first closes.
  const lock = new pg.Client({ connectionString: config.adminUrl }); await lock.connect();
  await lock.query("SELECT pg_advisory_lock(hashtext('fs-test:' || $1))", [config.dbName]);
  const data = await seed(config, { reset: true, orders, log: () => {} });
  const app = await startServer({ config, port: 0, jobs: false, ...deps });
  const root = new pg.Pool({ connectionString: config.adminDbUrl, max: 4 });
  const app_ = new pg.Client({ connectionString: config.appDbUrl }); await app_.connect();
  const t = { app, config, sv: app.services, jobs: app.jobs, root, fsApp: app_, ...data,
    shop: (slug = 'demo') => new Client(app, slug), admin: () => new Client(app, 'admin'),
    q: async (sql, args) => (await root.query(sql, args)).rows,
    /** The runtime role with a chosen (or missing) tenant context, as an attacker with SQL injection would have. */
    async as(storeId, sql, args) {
      await app_.query('BEGIN');
      try { if (storeId) await app_.query("SELECT set_config('fs.store_id', $1, true)", [storeId]); return await app_.query(sql, args); } finally { await app_.query('ROLLBACK'); }
    },
    async close() { await root.end(); await app_.end(); await app.close(); await fs.rm(dir, { recursive: true, force: true }); await lock.end(); } };
  /** Signed sandbox event, sent over HTTP. `edit` changes the event before signing; `after` changes the bytes after signing. */
  t.webhook = async (paymentId, { type = 'payment.paid', id = `evt_${uniq()}`, edit = (e) => e, after = (r) => r, secret, at, storeId, headers } = {}) => {
    const [p] = await t.q('SELECT p.*, o.number FROM payments p JOIN orders o ON o.id = p.order_id WHERE p.id = $1', [paymentId]);
    const raw = JSON.stringify(edit({ id, type, data: { providerRef: p.provider_ref, orderNumber: p.number, amount: Number(p.amount), currency: p.currency } }));
    const sig = signWebhook(raw, secret ?? app.services.payments.sandboxSecret(storeId ?? p.store_id), at);
    return t.shop().raw('POST', '/webhooks/payments/sandbox', { body: after(raw), headers: { 'content-type': 'application/json', 'x-fs-signature': sig, ...headers } });
  };
  return t;
}

const CONTACT = { name: 'Test Buyer', phone: '0500000009' };
export const ADDRESS = { name: 'Test Buyer', country: 'SA', city: 'الرياض', district: 'النرجس', street: 'شارع', phone: '0500000009' };
export async function shipTo(c, address = ADDRESS) {
  const m = (await c.get(`/shipping/methods?country=${address.country}&city=${encodeURIComponent(address.city)}`)).body.items;
  return m[0]?.id ?? null;
}
export async function order(c, { physical = true, key = uniq(), ...extra } = {}) {
  const ship = physical ? { address: ADDRESS, shippingMethodId: await shipTo(c) } : {};
  return c.post('/orders', { contact: CONTACT, ...ship, paymentMethod: 'sandbox', ...extra }, { key });
}
export const pay = async (c, orderNumber, key = uniq()) => (await c.post('/payments', { orderNumber }, { key })).body;
/** Buy one product and pay for it. */
export async function buy(t, c, product, { quantity = 1, physical = false, ...item } = {}) {
  const a = await c.post('/cart/items', { productId: product.id, quantity, ...item });
  if (a.status !== 201) throw new Error(`add ${a.status} ${a.text}`);
  const o = await order(c, { physical });
  if (o.status !== 201) throw new Error(`order ${o.status} ${o.text}`);
  const p = await pay(c, o.body.number);
  const w = await t.webhook(p.id);
  if (w.status !== 200) throw new Error(`webhook ${w.status} ${w.text}`);
  return { order: o.body, payment: p };
}
