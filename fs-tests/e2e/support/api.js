// Raw HTTP client for the attacks a browser would not let a page make, and direct reads of the database.
import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import pg from 'pg';
import { ADMIN_URL, DB_NAME, PASSWORD, PORT, ROOT, origin } from './env.js';

export function send(host, method, url, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: PORT, method, path: url, headers: { host: `${host}.localhost:${PORT}`, ...(body !== undefined && { 'content-length': Buffer.byteLength(body) }), ...headers } }, (res) => {
      const parts = [];
      res.on('data', (d) => parts.push(d));
      res.on('end', () => { const raw = Buffer.concat(parts); let json = null; try { json = JSON.parse(raw.toString('utf8')); } catch { /* not JSON */ } resolve({ status: res.statusCode, headers: res.headers, raw, text: raw.toString('utf8'), json }); });
    });
    req.on('error', reject);
    req.end(body);
  });
}

/** One visitor of one host: keeps cookies and the CSRF token. */
export class Client {
  constructor(host) { this.host = host; this.jar = new Map(); this.csrf = ''; }
  get cookie() { return [...this.jar].map(([k, v]) => `${k}=${v}`).join('; '); }
  async call(method, url, data, headers = {}) {
    const change = !['GET', 'HEAD'].includes(method);
    const raw = Buffer.isBuffer(data);
    const r = await send(this.host, method, url, {
      headers: { ...(this.jar.size && { cookie: this.cookie }), ...(change && { origin: origin(this.host), 'x-fs-csrf': this.csrf }), ...(data !== undefined && !raw && { 'content-type': 'application/json' }), ...headers },
      body: data === undefined ? undefined : raw ? data : JSON.stringify(data),
    });
    for (const c of r.headers['set-cookie'] ?? []) { const [k, ...v] = c.split(';')[0].split('='); this.jar.set(k, v.join('=')); }
    return r;
  }
  get(url, headers) { return this.call('GET', url, undefined, headers); }
  post(url, data = {}, headers) { return this.call('POST', url, data, headers); }
}
const must = (r, ...ok) => { if (!ok.includes(r.status)) throw new Error(`HTTP ${r.status}: ${r.text.slice(0, 300)}`); return r.json; };

export async function shopper(host, phone) {
  const c = new Client(host);
  await c.get('/', { accept: 'text/html', 'user-agent': 'Mozilla/5.0' });
  c.csrf = must(await c.get('/api/v1/session'), 200).csrf;
  if (phone) {
    const { challengeId, devCode } = must(await c.post('/api/v1/auth/otp/request', { phone }), 200, 201);
    must(await c.post('/api/v1/auth/otp/verify', { challengeId, code: devCode }), 200);
    c.csrf = must(await c.get('/api/v1/session'), 200).csrf;
  }
  return c;
}
export async function staff(email) {
  const c = new Client('admin');
  must(await c.post('/api/admin/v1/auth/login', { email, password: PASSWORD }), 200);
  c.session = must(await c.get('/api/admin/v1/session'), 200);
  c.csrf = c.session.csrf;
  return c;
}
export const key = () => ({ 'idempotency-key': crypto.randomUUID() });
export const product = async (c, slug) => must(await c.get(`/api/v1/products/${slug}`), 200);

/** An unpaid order for one line, and its payment. */
export async function placeOrder(c, slug, { address, extra = {} } = {}) {
  const p = await product(c, slug);
  must(await c.post('/api/v1/cart/items', { productId: p.id, quantity: 1, ...extra }), 200, 201);
  const body = { contact: { name: 'Api Tester', phone: c.host === 'atlas' ? '+12125550100' : '+966550000000' }, paymentMethod: 'sandbox' };
  if (address) {
    body.address = { name: 'Api Tester', phone: body.contact.phone, district: 'Central', street: 'Main 1', ...address };
    body.shippingMethodId = must(await c.get(`/api/v1/shipping/methods?country=${address.country}&city=${encodeURIComponent(address.city)}`), 200).items[0].id;
  }
  const order = must(await c.post('/api/v1/orders', body, key()), 200, 201);
  const payment = must(await c.post('/api/v1/payments', { orderNumber: order.number }, key()), 200, 201);
  return { order, payment };
}

/* ---------- the payment provider's side ---------- */
const load = (file) => import(pathToFileURL(path.join(ROOT, file)));
export async function webhookSecret(storeId) {
  const { createVault } = await load('fs-server/lib/crypto.js');
  return createVault(process.env.FS_SECRET || 'fs-development-secret-do-not-use-in-production').hmac('sandbox-webhook', storeId).toString('hex');
}
export async function webhook(host, event, secret, { at, tamper } = {}) {
  const { signWebhook } = await load('fs-server/providers/payments/sandbox.js');
  const raw = JSON.stringify(event);
  const signature = secret ? signWebhook(raw, secret, at) : 't=1,v1=' + '0'.repeat(64);
  return send(host, 'POST', '/webhooks/payments/sandbox', { headers: { 'content-type': 'application/json', 'x-fs-signature': signature }, body: tamper ? tamper(raw) : raw });
}
export const paidEvent = ({ order, payment }, over = {}, type = 'payment.paid') => ({
  id: `evt_${crypto.randomUUID()}`, type, data: { providerRef: `sbx_${payment.id}`, orderNumber: order.number, amount: order.totals.total.amount, currency: order.totals.total.currency, ...over },
});

export async function sql(text, values) {
  const url = new URL(ADMIN_URL);
  url.pathname = `/${DB_NAME}`;
  const db = new pg.Client({ connectionString: url.href });
  await db.connect();
  try { return (await db.query(text, values)).rows; } finally { await db.end(); }
}
