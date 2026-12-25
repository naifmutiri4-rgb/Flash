// Development stand-in for the admin API. In-memory, test data only, never served by the platform.
// Run: node fs-admin/tests/mock/server.js  (PORT, default 4194) and open http://admin.localhost:4194
import http from 'node:http';
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { permissionsOf } from '../../../fs-server/services/rbac.js';
import { handleAdminPage } from '../../index.js';
import { mergeSchema, defaults, validateSettings, validateSections } from '../../../fs-custom/schema/engine.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const id = () => crypto.randomUUID();
const L = (ar, en) => ({ ar, en });
const ago = (days) => new Date(Date.now() - days * 864e5).toISOString();
const json = async (p) => JSON.parse(await readFile(path.join(ROOT, p), 'utf8'));
const MIME = { '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
const ALLOWED = [/^fs-admin\/(client|styles|i18n)\//, /^fs-core\/shared\//, /^fs-custom\/(schema|shared)\//, /^fs-assets\/.*\.(woff2|svg|webp|png)$/];
class Fail extends Error { constructor(status, code, fields) { super(code); Object.assign(this, { status, code, fields }); } }

export async function createMock() {
  const base = await json('fs-themes/theme.schema.json').catch(() => json('fs-custom/theme.schema.json'));
  const schema = mergeSchema(base);
  const users = [
    { id: id(), email: 'owner@fs.test', name: 'Platform Owner', platformRole: 'platform_owner' }, { id: id(), email: 'merchant@demo.test', name: 'Demo Merchant', role: 'merchant' },
    { id: id(), email: 'designer@demo.test', name: 'Demo Designer', role: 'designer' }, { id: id(), email: 'support@demo.test', name: 'Demo Support', role: 'support' },
    { id: id(), email: 'me@demo.test', name: 'Owner And Merchant', role: 'merchant', platformRole: 'platform_owner' }   // one person who runs the platform and this store
  ];
  const sessions = new Map(); const passwords = new Map(); const confirmed = new Set();
  const uploads = new Map();
  const st = { id: id(), slug: 'demo', name: 'متجر النخبة', status: 'active' };
  const settings = { name: st.name, slug: st.slug, logo: null, favicon: null, description: L('كل ما تحتاجه في مكان واحد', 'Everything in one place'), locales: ['ar', 'en'], defaultLocale: 'ar', baseCurrency: 'SAR', currencies: [{ code: 'SAR', rate: 1 }, { code: 'USD', rate: 0.2666 }], tax: { rateBps: 1500, included: true, number: '300000000000003' }, policies: {}, contact: { email: 'hi@demo.test' }, social: {}, seo: {}, sandbox: true };
  const cat = [{ id: id(), slug: 'coffee', title: L('قهوة', 'Coffee'), parentId: null, sort: 0, hidden: false, productCount: 2 }, { id: id(), slug: 'plans', title: L('اشتراكات', 'Subscriptions'), parentId: null, sort: 1, hidden: true, productCount: 1 }];
  const product = (type, title, price, more = {}) => ({ id: id(), slug: title.en.toLowerCase().replace(/\W+/g, '-'), type, title, description: L('<p>وصف قصير</p>', '<p>Short description</p>'), price, compareAt: null, images: [], options: [], variants: [], stock: 24, available: 24, sku: 'SKU-1', plan: null, digital: null, fields: [], categoryIds: [], featured: false, badge: null, status: 'active', seo: {}, ...more });
  const products = [
    product('physical', L('بن إثيوبي', 'Ethiopian beans'), 6900, { categoryIds: [cat[0].id], options: [{ id: 'o1', name: L('الوزن', 'Weight'), values: [{ id: 'v1', label: L('250 جم', '250 g') }, { id: 'v2', label: L('1 كجم', '1 kg') }] }],
      stock: null, available: 8, variants: [{ id: id(), optionValueIds: ['v1'], sku: 'ETH-250', price: null, stock: 8, active: true }, { id: id(), optionValueIds: ['v2'], sku: 'ETH-1K', price: 22900, stock: 0, active: true }] }),
    product('digital', L('دليل التحضير', 'Brewing guide'), 2500, { digital: { kind: 'code' }, codesAvailable: 12 }), product('service', L('صيانة ماكينة', 'Machine service'), 15000, { stock: null, available: null }),
    product('booking', L('جلسة تذوق', 'Tasting session'), 9900, { stock: null, available: null }), product('subscription', L('اشتراك شهري', 'Monthly plan'), 4900, { plan: { interval: 'month', intervalCount: 1, features: [L('شحن مجاني', 'Free shipping')] }, status: 'draft' })
  ];
  const m = (amount) => ({ amount, currency: 'SAR', formatted: '' });
  const order = (number, status, pay, total, days) => ({ id: id(), number, status, currency: 'SAR', createdAt: ago(days), items: [{ id: id(), title: 'بن إثيوبي', optionsLabel: '250 جم', type: 'physical', unitPrice: m(6900), quantity: 2, lineTotal: m(13800), fields: [] }], totals: { subtotal: m(13800), discount: m(0), shipping: m(total - 13800), tax: m(1800), total: m(total) }, taxIncluded: true, contact: { name: 'عميل تجريبي', phone: '+966500000001', email: '' }, address: { name: 'عميل تجريبي', city: 'الرياض', country: 'SA', street: 'شارع العليا' }, shipping: { name: 'توصيل سريع' }, payment: { status: pay, method: 'sandbox' }, timeline: [{ status: 'pending_payment', at: ago(days), note: '' }, ...(pay === 'paid' ? [{ status: 'paid', at: ago(days), note: '' }] : [])], deliverables: [], trackingNumber: null, trackingUrl: null, refunds: [] });
  const themes = [];
  for (const t of ['aurora', 'mono', 'oasis']) { const f = await json(`fs-themes/${t}/manifest.json`).catch(() => null); if (f) themes.push({ id: id(), themeId: f.id, version: f.version, name: f.name, description: f.description, author: f.author, isGlobal: true, hash: crypto.createHash('sha256').update(t).digest('hex'), preview: null }); }
  if (!themes.length) themes.push({ id: id(), themeId: 'aurora', version: '1.0.0', name: 'Aurora', description: '', author: 'FS', isGlobal: true, hash: 'a'.repeat(64), preview: null });
  const section = (type, slot, s = {}) => ({ id: `s_${type}`, type, slot, hidden: false, settings: s });
  const copy = (name, published) => ({ id: id(), name, themeId: themes[0].themeId, version: themes[0].version, settings: defaults(schema), sections: [], revision: 1, createdAt: ago(9), updatedAt: ago(1), schedule: null, published, ...(published ? { publishedRevision: 1 } : {}) });
  const copies = [copy('التصميم الأساسي', true), copy('حملة رمضان', false)];
  const { sectionSchemas } = await import('../../../fs-custom/schema/sections.js');
  copies[0].sections = Object.values(sectionSchemas).filter((d) => d.slots.includes('home.main')).slice(0, 4).map((d) => section(d.type, 'home.main', defaults(d)));
  copies[1].sections = structuredClone(copies[0].sections);
  if (copies[1].sections[1]) copies[1].sections[1].disabled = true;
  const pubs = [{ id: id(), copyId: copies[0].id, name: copies[0].name, revision: 1, themeId: themes[0].themeId, version: themes[0].version, hash: themes[0].hash, scheduled: false, publishedAt: ago(2), publishedBy: 'Demo Merchant', active: true }, { id: id(), copyId: copies[0].id, name: 'التصميم الافتراضي', revision: 1, themeId: themes[0].themeId, version: themes[0].version, hash: themes[0].hash, scheduled: false, publishedAt: ago(30), publishedBy: 'Demo Merchant', active: false }];
  const version = (themeId, status, uploadedBy) => ({ id: id(), themeId, version: '1.0.0', name: themeId, status, hash: crypto.createHash('sha256').update(themeId).digest('hex'), storeId: st.id, isGlobal: false, uploadedBy, warnings: [], preview: null, createdAt: ago(3), history: [{ from: 'draft', to: 'validated', note: '', at: ago(3) }] });
  const versions = [version('desert-rose', 'validated', users[1].id), version('own-theme', 'preview', users[0].id), version('night-market', 'preview', users[1].id)];
  const hook = (url, more) => ({ id: id(), url, description: '', events: [], status: 'active', consecutiveFailures: 0, failingSince: null, pausedAt: null, previousSecretUntil: null, waiting: 0, dead: 0, createdAt: ago(9), updatedAt: ago(1), ...more });
  const db = {
    products, categories: cat, orders: [order('1004', 'paid', 'paid', 16300, 0.2), order('1003', 'shipped', 'paid', 15800, 1), order('1002', 'pending_payment', 'pending', 13800, 2), order('1001', 'completed', 'paid', 13800, 6)],
    customers: [{ id: id(), name: 'عميل تجريبي', phone: '+966500000001', email: '', ordersCount: 4, totalSpent: 59700, createdAt: ago(40), lastLoginAt: ago(0.1), walletBalance: 0 }],
    coupons: [{ id: id(), code: 'WELCOME10', type: 'percent', value: 1000, maxDiscount: 5000, minSubtotal: null, usageLimit: 100, perCustomerLimit: 1, usedCount: 12, startsAt: null, endsAt: null, active: true }, { id: id(), code: 'OLD', type: 'fixed', value: 2000, usedCount: 3, endsAt: ago(3), active: true }],
    'shipping-methods': [{ id: id(), name: L('توصيل سريع', 'Express'), description: {}, price: 2500, freeOver: 30000, countries: ['SA'], cities: [], minDays: 1, maxDays: 2, active: true, sort: 0 }],
    invites: [],
    webhooks: [hook('https://erp.example.com/fs', { description: 'ERP', events: ['order.paid', 'stock.low'], waiting: 1, dead: 2 }), hook('https://ship.example.com/in', { events: ['*'], status: 'paused', consecutiveFailures: 20, failingSince: ago(2), pausedAt: ago(1) })],
    members: users.slice(1, 4).map((u) => ({ id: id(), role: u.role, userId: u.id, email: u.email, name: u.name, createdAt: ago(60) })),
    domains: [{ id: id(), domain: 'shop.example.com', status: 'pending', verified: false, record: { type: 'TXT', name: '_fs-verify.shop.example.com', value: 'fs-verify=mock-token' } }],
    pages: [{ id: id(), slug: 'about', title: L('من نحن', 'About us'), body: L('<p>نص</p>', '<p>Text</p>'), published: true, seo: {}, updatedAt: ago(4) }],
    articles: [{ id: id(), slug: 'fresh-beans', title: L('حفظ القهوة', 'Keeping coffee fresh'), summary: L('ملخص', 'Summary'), body: L('<p>نص</p>', '<p>Text</p>'), cover: null, author: 'سارة', status: 'published', publishedAt: ago(3), createdAt: ago(4), updatedAt: ago(3) }, { id: id(), slug: 'gifts', title: L('هدايا', 'Gifts'), summary: {}, body: {}, cover: null, author: '', status: 'draft', publishedAt: null, createdAt: ago(1), updatedAt: ago(1) }],
    reviews: [{ id: id(), productTitle: 'بن إثيوبي', author: 'سارة', rating: 5, body: 'ممتاز', status: 'pending', createdAt: ago(1) }, { id: id(), productTitle: 'بن إثيوبي', author: 'خالد', rating: 3, body: 'جيد', status: 'approved', createdAt: ago(5) }],
    newsletter: ['noura@example.com', 'omar@example.com', 'left@example.com'].map((email, i) => ({ id: id(), email, status: i === 2 ? 'unsubscribed' : 'subscribed', locale: i === 1 ? 'en' : 'ar', consentVersion: '2026-12', subscribedAt: ago(i + 1), unsubscribedAt: i === 2 ? ago(1) : null, unsubscribeUrl: `http://demo.localhost/newsletter/unsubscribe?token=t${i}` })),
    messages: [{ id: id(), name: 'نورة', email: 'noura@example.com', phone: null, topic: 'الطلبات', message: 'أين وصل طلبي؟\nرقمه 1004', locale: 'ar', read: false, readAt: null, createdAt: ago(0.1) }, { id: id(), name: 'Omar', email: null, phone: '+966500000009', topic: '', message: '<img src=x onerror=alert(1)> Do you deliver to Jeddah?', locale: 'en', read: true, readAt: ago(1), createdAt: ago(2) }],
    'booking-slots': [1, 2].map((d) => ({ id: id(), productId: products[3].id, startsAt: ago(-d), endsAt: ago(-d - 1 / 24), capacity: 6, booked: d - 1 })),
    'audit-log': [{ id: 1, actor: { id: users[1].id, name: 'Demo Merchant' }, action: 'product.update', entity: 'product', entityId: products[0].id, before: { price: 5900 }, after: { price: 6900 }, ip: '', at: ago(1) }]
  };
  const delivery = (type, status, w, more = {}) => ({ id: id(), event: { id: id(), type, createdAt: ago(0.5) }, channel: w ? 'webhook' : 'customer_sms', endpoint: w ? { id: w.id, url: w.url, status: w.status } : null, status, attempts: 3, maxAttempts: 10, redrives: 0, nextAttemptAt: null, lastError: null, lastStatus: null, canRedrive: status === 'dead' && w?.status === 'active', createdAt: ago(0.5), updatedAt: ago(0.1), ...more });
  const [erp, ship] = db.webhooks;
  db.deliveries = [delivery('order.paid', 'dead', erp, { lastError: 'http_503', lastStatus: 503, attempts: 10 }), delivery('stock.low', 'dead', erp, { lastError: 'timeout', attempts: 10 }), delivery('order.created', 'dead', ship, { lastError: 'dns_failed' }), delivery('order.paid', 'retrying', erp, { lastError: 'tls_error', nextAttemptAt: ago(-0.01) }), delivery('order.shipped', 'succeeded', null)];
  db.notifications = { smsAvailable: false, customerEvents: ['order.shipped'], merchantEvents: [], merchantPhone: '', lowStockThreshold: 5, available: { customer: ['order.paid', 'order.shipped'], merchant: ['order.created', 'stock.low'] } };
  Object.assign(db.orders[2], { canConfirmPayment: true, amountDue: m(13800) }); Object.assign(db.orders[2].payment, { kind: 'manual', method: 'bank_transfer', transfer: { reference: 'TR-77', senderName: 'سارة', submittedAt: ago(1) } });
  const payments = [{ id: 'sandbox', label: L('دفع تجريبي', 'Test payment'), available: true, enabled: true, configured: true, publicConfig: {}, secretFields: [], webhookPath: '/webhooks/payments/sandbox' }, { id: 'gateway', label: L('بوابة بطاقات', 'Card gateway'), available: true, enabled: false, configured: false, publicConfig: { publicKey: '' }, secretFields: [{ id: 'apiKey', set: false, masked: null }, { id: 'webhookSecret', set: false, masked: null }], webhookPath: '/webhooks/payments/gateway' }];
  const manualMethods = [{ id: 'bank_transfer', label: L('تحويل بنكي', 'Bank transfer'), enabled: false, configured: false, config: { accounts: [], instructions: {}, expiryHours: 48 } }, { id: 'cod', label: L('الدفع عند الاستلام', 'Cash on delivery'), enabled: true, configured: true, config: { fee: 1500, countries: ['SA'], cities: [], instructions: {}, expiryHours: 336 } }];
  const guardLog = [{ id: 1, storeId: st.id, subject: 'desert-rose@1.0.0', ok: true, hash: versions[0].hash, errors: [], warnings: [], at: ago(3) }, { id: 2, storeId: st.id, subject: 'bad-theme.zip', ok: false, hash: null, errors: [{ code: 'PROTECTED_CLASS', file: 'styles.css', line: 12, message: '.fs-cart is protected' }], warnings: [], at: ago(1) }];
  const code = [{ revision: 1, css: '.fs-hero__title {\n  letter-spacing: 0;\n}\n', js: "console.info('store');\n", cssOn: true, jsOn: true, savedAt: ago(1) }];
  const log = [];
  const AREA = { designer: /^(themes|uploads|pages|articles|products$|categories$|settings$)/, support: /^(orders|customers|messages)/ };

  async function api(req, url, body, raw) {
    const sid = /fs_admin=([\w-]+)/.exec(req.headers.cookie || '')?.[1]; const u = sessions.get(sid);
    const p = url.pathname.replace('/api/admin/v1/', '').split('/').map(decodeURIComponent);
    const M = req.method;
    if (p[0] === 'auth' && p[1] === 'login') {
      const who = users.find((x) => x.email === body.email);
      if (!who || body.password !== (passwords.get(who) ?? 'fs-dev-password')) throw new Fail(401, 'INVALID_CREDENTIALS');
      const token = id(); sessions.set(token, who);
      return { data: { ok: true }, cookie: `fs_admin=${token}; HttpOnly; SameSite=Strict; Path=/` };
    }
    if (p[0] === 'auth' && ['invite', 'accept-invite'].includes(p[1])) {
      const i = db.invites.find((x) => x.token === body.token); if (!i) throw new Fail(400, 'INVITE_INVALID');
      const known = users.find((x) => x.email === i.email); const action = !known ? 'set_password' : !u ? 'sign_in' : u === known ? 'accept' : 'switch_account';
      if (p[1] === 'invite') return { data: { email: i.email, role: i.role, storeName: st.name, action } };
      if (action === 'sign_in') throw new Fail(409, 'INVITE_SIGN_IN'); if (action === 'switch_account') throw new Fail(409, 'INVITE_WRONG_ACCOUNT');
      if (action === 'set_password') { if (!body.password) throw new Fail(400, 'INVITE_PASSWORD_REQUIRED'); users.push({ id: id(), email: i.email, name: i.name, role: i.role }); } else known.role = i.role;
      db.invites.splice(db.invites.indexOf(i), 1); return { data: { ok: true, storeId: st.id } };
    }
    if (!u) throw new Fail(401, 'UNAUTHENTICATED');
    if (M !== 'GET' && req.headers['x-fs-csrf'] !== 'mock-csrf') throw new Fail(403, 'CSRF_INVALID');
    if (p[0] === 'auth' && ['confirm', 'password'].includes(p[1])) {
      if ((p[1] === 'confirm' ? body.password : body.current) !== (passwords.get(u) ?? 'fs-dev-password')) throw new Fail(400, 'WRONG_PASSWORD');
      if (p[1] === 'confirm') confirmed.add(sid); else { passwords.set(u, body.password); for (const [k, x] of sessions) if (x === u && k !== sid) sessions.delete(k); }
      return { data: { ok: true } };
    }
    if (p[0] === 'auth') { sessions.clear(); return { data: null }; }
    const role = u.role || u.platformRole;
    if (p[0] === 'session') return { data: { csrf: 'mock-csrf', user: { id: u.id, email: u.email, name: u.name, platformRole: u.platformRole || null }, platformMode: server.platformMode, platformPermissions: permissionsOf(u.platformRole), stores: u.role ? [{ ...st, role, permissions: permissionsOf(u.role, u.platformRole) }] : [] } };
    const list = (rows) => { const q = url.searchParams; const size = Number(q.get('pageSize')) || 20; const page = Number(q.get('page')) || 1; const f = rows.filter((r) => ['status', 'type', 'productId'].every((k) => !q.get(k) || r[k] === q.get(k)) && (!q.get('q') || JSON.stringify(r).includes(q.get('q')))); return { data: { items: f.slice((page - 1) * size, page * size), page, pageSize: size, total: f.length } }; };
    if (['theme-reviews', 'guard-log'].includes(p[0]) || (p[0] === 'stores' && p.length === 1 && M === 'POST')) {
      const own = p[2] === 'transition' && body.to === 'preview';
      if (!u.platformRole && !own) throw new Fail(403, 'FORBIDDEN');
    }
    if (p[0] === 'guard-log') return list(guardLog);
    if (p[0] === 'theme-reviews') {
      if (M === 'GET') return list(versions.map((v) => ({ ...v, store: st })));
      const v = versions.find((x) => x.id === p[1]);
      const self = ['approved', 'published'].includes(body.to) && v.uploadedBy === u.id;
      if (self && server.platformMode !== 'private') throw new Fail(403, 'SELF_APPROVAL');
      if (self && !body.confirmSelfApproval) throw new Fail(403, 'SELF_APPROVAL_CONFIRM');
      if (self && !body.note?.trim()) throw new Fail(400, 'VALIDATION', { note: 'required' });
      v.history.push({ from: v.status, to: body.to, note: body.note, selfApproved: self, at: new Date().toISOString() }); v.status = body.to; return { data: v };
    }
    if (p.length === 1) { if (M === 'GET') return list([{ ...st, role: u.role || null, permissions: permissionsOf(u.role, u.platformRole) }]); if (body.slug === 'admin') throw new Fail(400, 'VALIDATION', { slug: 'reserved' }); return { data: { id: st.id, slug: body.slug, name: body.name, invite: body.merchantEmail ? { token: 'mock-invite-token-000000', expiresIn: 1 } : undefined }, status: 201 }; }
    if (p[1] !== st.id) throw new Fail(404, 'NOT_FOUND');
    if (p[2] === 'status') { st.status = body.status; return { data: { id: st.id, status: st.status } }; }
    if (role === 'platform_owner' && !(M === 'GET' && ['settings', 'audit-log', 'themes'].includes(p[2]))) throw new Fail(403, 'FORBIDDEN');
    const [kind, key, sub, , ] = p.slice(2);
    if (AREA[role] && !(kind === 'settings' && M === 'GET') && !AREA[role].test(kind)) throw new Fail(403, 'FORBIDDEN');
    if (kind === 'code' && M === 'PUT' && !u.platformRole) throw new Fail(403, 'FORBIDDEN');
    if (((M === 'PATCH' || M === 'PUT') && ['payments-settings', 'code', 'members'].includes(kind) || (M === 'POST' && kind === 'members')) && !confirmed.has(sid)) throw new Fail(403, 'PASSWORD_REQUIRED');
    if (kind === 'settings') { if (M === 'PATCH') { if (body.name === '') throw new Fail(400, 'VALIDATION', { name: 'required' }); Object.assign(settings, body); } return { data: settings }; }
    if (kind === 'stats') { const n = Number(url.searchParams.get('range')) || 30; const series = Array.from({ length: n }, (_, i) => ({ date: ago(n - 1 - i).slice(0, 10), sales: Math.round(30000 + 20000 * Math.sin(i / 3) + (i % 7 === 5 ? 26000 : 0)), orders: 3 + (i % 5) })); return { data: { currency: 'SAR', sales: series.reduce((a, s) => a + s.sales, 0), orders: series.reduce((a, s) => a + s.orders, 0), customers: 41, averageOrder: 14250, ordersAwaitingStock: 2, paymentsToConfirm: 1, series, topProducts: products.slice(0, 3).map((x, i) => ({ id: x.id, title: x.title, quantity: 40 - i * 9, sales: 276000 - i * 70000 })) } }; }
    if (kind === 'payments-settings') { if (M === 'PATCH' && body.manualMethods) { for (const x of body.manualMethods) { const y = manualMethods.find((z) => z.id === x.id); if (x.enabled && x.id === 'bank_transfer' && !x.config.accounts.length) throw new Fail(400, 'VALIDATION', { accounts: 'add a bank account before enabling this method' }); if (x.config.accounts?.some((a) => a.iban === 'SA00')) throw new Fail(400, 'VALIDATION', { 'accounts.0.iban': 'this IBAN is not valid' }); Object.assign(y, x); } } else if (M === 'PATCH') { const x = payments.find((y) => y.id === body.id); for (const s of x.secretFields) if (body.secrets?.[s.id]) Object.assign(s, { set: true, masked: '••••••••' }); if (body.enabled && x.secretFields.some((s) => !s.set)) throw new Fail(400, 'VALIDATION', { secrets: 'enter every key before enabling this method' }); x.enabled = body.enabled; x.publicConfig = body.publicConfig; } return { data: { providers: payments, manualMethods } }; }
    if (kind === 'uploads') { const name = `${id()}.png`; uploads.set(name, { raw, type: req.headers['content-type'] }); return { data: { url: `/uploads/${st.id}/${name}`, width: 100, height: 100 }, status: 201 }; }
    if (kind === 'code') {
      const shown = (c) => ({ ...c, maxBytes: 131072, versions: code.map((x) => ({ revision: x.revision, savedAt: x.savedAt, savedBy: 'Demo Merchant', cssBytes: x.css.length, jsBytes: x.js.length })) });
      if (key === 'versions') return { data: code.find((x) => String(x.revision) === sub) };
      if (M === 'PUT') {
        if (body.revision !== code[0].revision) throw new Fail(409, 'STALE_REVISION');
        if (/display:\s*none/.test(body.css)) throw new Fail(400, 'VALIDATION', { css: 'PURCHASE_HIDDEN:2: display none: hides it' });
        code.unshift({ ...body, revision: body.revision + 1, savedAt: new Date().toISOString() });
      }
      return { data: shown(code[0]) };
    }
    if (kind === 'themes') return theme(M, key, p.slice(4), body, url, list, u);
    if (kind === 'products' && sub === 'inventory') { const x = products.find((y) => y.id === key); const fresh = M === 'PATCH' ? new Set(body.codes.map((c) => JSON.stringify(c))).size : 0; x.codesAvailable = (x.codesAvailable || 0) + fresh; return { data: { productId: x.id, stock: x.stock, variants: [], codes: { available: x.codesAvailable }, ...(M === 'PATCH' ? { addedCodes: fresh, fulfilledOrders: x.digital?.fields ? 1 : 0, skippedCodes: body.codes.length - fresh } : {}) } }; }
    if (kind === 'domains' && sub === 'verify') throw new Fail(409, 'DOMAIN_NOT_VERIFIED');
    if (['webhooks', 'deliveries', 'notifications'].includes(kind)) return automation(M, kind, key, sub, body, url, list);
    const rows = db[kind];
    if (!rows) throw new Fail(404, 'NOT_FOUND');
    const find = () => rows.find((r) => r.id === key || r.number === key) || (() => { throw new Fail(404, 'NOT_FOUND'); })();
    if (!key) {
      if (M === 'GET') return list(kind === 'messages' ? rows.map((r) => ({ ...r, status: r.read ? 'read' : 'unread' })) : rows);
      if (kind === 'products' && !(body.title?.ar || body.title?.en)) throw new Fail(400, 'VALIDATION', { title: 'required' });
      if (kind === 'coupons' && rows.some((r) => r.code === body.code)) throw new Fail(409, 'DUPLICATE');
      if (kind === 'members') {
        if (db.members.some((x) => x.email === body.email)) throw new Fail(409, 'ALREADY_MEMBER');
        const old = db.invites.findIndex((x) => x.email === body.email); if (old >= 0) db.invites.splice(old, 1);
        const i = { id: id(), ...body, token: `mock-invite-${id()}`, createdAt: new Date().toISOString(), expiresAt: ago(-7) }; db.invites.unshift(i); const { token, ...pub } = i;
        return { data: { ...pub, status: 'pending', invite: { token, expiresIn: 604800 } }, status: 201 };
      }
      const row = { id: id(), createdAt: new Date().toISOString(), ...body }; rows.unshift(row); return { data: row, status: 201 };
    }
    const row = find();
    if (sub === 'refunds') { const r = row.refunds.find((x) => x.id === p[5]); if (r?.status !== 'failed') throw new Fail(409, 'REFUND_NOT_FAILED'); Object.assign(r, { status: 'pending', canRetry: false }); row.payment.status = 'refund_pending'; return { data: row }; }
    if (sub === 'confirm-payment') {
      if (!req.headers['idempotency-key']) throw new Fail(400, 'IDEMPOTENCY_KEY_REQUIRED');
      if (!row.canConfirmPayment) throw new Fail(409, 'NOT_CONFIRMABLE');
      if (body.amount !== row.amountDue.amount || body.currency !== row.amountDue.currency) throw new Fail(422, 'PAYMENT_MISMATCH');
      Object.assign(row, { status: 'paid', canConfirmPayment: false, amountDue: m(0) }); Object.assign(row.payment, { status: 'paid', confirmedAt: new Date().toISOString(), reference: body.reference });
      row.timeline.push({ status: 'paid', at: new Date().toISOString(), note: 'payment_confirmed' }); return { data: row };
    }
    if (sub === 'wallet') { if (!req.headers['idempotency-key']) throw new Fail(400, 'IDEMPOTENCY_KEY_REQUIRED'); row.walletBalance += body.amount; return { data: { balance: row.walletBalance } }; }
    if (sub === 'refund') { row.status = 'refunded'; row.payment.status = 'refunded'; row.refunds.push({ id: id(), amount: row.totals.total, status: 'succeeded', createdAt: new Date().toISOString() }); return { data: row }; }
    if (M === 'PATCH') { Object.assign(row, body); if (kind === 'orders' && body.status) row.timeline.push({ status: body.status, at: new Date().toISOString(), note: body.note || '' }); }
    if (M === 'DELETE') { rows.splice(rows.indexOf(row), 1); return { data: null }; }
    return { data: row };
  }
  function automation(M, kind, key, sub, body, url, list) {
    if (kind === 'notifications') { if (M === 'PATCH') Object.assign(db.notifications, body); return { data: db.notifications }; }
    const row = db[kind].find((x) => x.id === key);
    if (kind === 'deliveries') {
      if (key === 'redrive') { const rows = db.deliveries.filter((x) => x.canRedrive && (!body.endpointId || x.endpoint.id === body.endpointId) && (!body.type || x.event.type === body.type)); for (const x of rows) Object.assign(x, { status: 'pending', canRedrive: false }); return { data: { redriven: rows.length } }; }
      if (row && sub === 'redrive') { if (row.status !== 'dead') throw new Fail(409, 'NOT_DEAD'); Object.assign(row, { status: 'pending', canRedrive: false, redrives: 1 }); return { data: row }; }
      if (row) return { data: { ...row, data: { number: '1004', note: '<img src=x>' } } };
      const q = url.searchParams; const items = db.deliveries.filter((x) => (!q.get('status') || q.get('status').split(',').includes(x.status)) && (!q.get('type') || x.event.type === q.get('type')) && (!q.get('channel') || x.channel === q.get('channel')) && (!q.get('endpointId') || x.endpoint?.id === q.get('endpointId')));
      return { data: { items, page: 1, pageSize: 20, total: items.length } };
    }
    if (body?.url && !body.url.startsWith('https://')) throw new Fail(400, 'VALIDATION', { url: 'must start with https://' });
    if (sub === 'rotate-secret') { row.previousSecretUntil = body.expireOldNow ? null : ago(-1); return { data: { ...row, secret: 'whsec_rotated' } }; }
    if (!row) { if (M === 'GET') return { data: { items: db.webhooks, eventTypes: ['order.created', 'order.paid', 'order.shipped', 'stock.low'] } }; const w = hook(body.url, body); db.webhooks.push(w); return { data: { ...w, secret: 'whsec_once' }, status: 201 }; }
    if (M === 'DELETE') { db.webhooks.splice(db.webhooks.indexOf(row), 1); return { data: null }; }
    Object.assign(row, body); if (body.status === 'active') Object.assign(row, { consecutiveFailures: 0, failingSince: null, pausedAt: null }); return { data: row };
  }
  function theme(M, area, rest, body, url, list, u) {
    if (area === 'market') return { data: { items: themes } };
    if (area === 'schedules') return { data: { items: [] } };
    if (area === 'publications') { if (rest[1] === 'rollback') { for (const x of pubs) x.active = false; const y = pubs.find((x) => x.id === rest[0]); y.active = true; return { data: y }; } return list(pubs); }
    if (area === 'packages') { if (M === 'POST') throw new Fail(422, 'THEME_REJECTED', { 'styles.css:12#0': 'PROTECTED_CLASS: .fs-cart is protected', 'package#1': 'BAD_ENTRY: script.js is not allowed' }); return list(versions.filter((v) => v.uploadedBy === u.id)); }
    const c = copies.find((x) => x.id === rest[0]);
    if (!rest[0]) { if (M === 'POST') { const src = copies.find((x) => x.id === body.fromCopyId); const n = { ...structuredClone(src || copy('', false)), id: id(), name: body.name, revision: 1, published: false, schedule: null }; copies.push(n); return { data: n, status: 201 }; } return list(copies); }
    if (!c) throw new Fail(404, 'NOT_FOUND');
    if (rest[1] === 'schema') return { data: schema };
    if (rest[1] === 'preview') return { data: { url: `http://demo.${url.host.replace(/^admin\./, '')}/?fs_preview=mock`, expiresAt: ago(-0.02) } };
    if (rest[1] === 'publish') { for (const x of copies) x.published = x === c; for (const x of pubs) x.active = false; pubs.unshift({ ...pubs[0], id: id(), copyId: c.id, name: c.name, revision: c.revision, publishedAt: new Date().toISOString(), active: true }); return { data: pubs[0] }; }
    if (rest[1] === 'schedule') { c.schedule = M === 'DELETE' ? null : { at: body.at, revertAt: body.revertAt || null }; return { data: c }; }
    if (M === 'PUT') {
      if (body.revision !== c.revision) throw new Fail(409, 'STALE_REVISION');
      const errors = [...(body.settings ? validateSettings(schema, body.settings).errors : []), ...(body.sections ? validateSections(schema, body.sections).errors : [])];
      if (errors.length) throw new Fail(400, 'VALIDATION', Object.fromEntries(errors.map((e) => [e.field, e.code])));
      Object.assign(c, body, { revision: c.revision + 1 });
    }
    if (M === 'DELETE') { if (c.published) throw new Fail(409, 'COPY_IS_LIVE'); copies.splice(copies.indexOf(c), 1); return { data: null }; }
    return { data: c };
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const send = (status, headers, body) => { res.writeHead(status, headers); res.end(body); };
    const chunks = []; for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks);
    try {
      if (!url.hostname.startsWith('admin.')) { const n = Object.keys(copies[0].settings).length; return send(200, { 'content-type': 'text/html; charset=utf-8' }, `<!doctype html><title>Preview</title><body style="font:20px system-ui;padding:24px;background:${copies[0].settings['color-background'] || '#fff'}"><h1>Preview stand-in</h1><p>${n} settings, ${copies[0].sections.length} sections, revision ${copies[0].revision}</p>`); }
      if (url.pathname.startsWith('/api/admin/v1/')) {
        const isJson = (req.headers['content-type'] || '').includes('json');
        const body = isJson && raw.length ? JSON.parse(raw) : null;
        log.push({ method: req.method, path: url.pathname, search: url.search, body, headers: req.headers });
        if (server.failNext) { const f = server.failNext; server.failNext = null; throw f; }
        const r = await api(req, url, body, raw);
        return send(r.status || 200, { 'content-type': 'application/json', ...(r.cookie ? { 'set-cookie': r.cookie } : {}) }, JSON.stringify(r.data ?? null));
      }
      if (url.pathname.startsWith('/uploads/')) { const f = uploads.get(url.pathname.split('/').pop()); return f ? send(200, { 'content-type': f.type }, f.raw) : send(404, {}, ''); }
      if (url.pathname.startsWith('/assets/')) {
        const rel = path.posix.normalize(url.pathname.slice(8));
        if (!ALLOWED.some((re) => re.test(rel))) return send(404, {}, '');
        const file = await readFile(path.join(ROOT, rel)).catch(() => null);
        return file ? send(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream', 'x-content-type-options': 'nosniff' }, file) : send(404, {}, '');
      }
      const r = await handleAdminPage({ method: req.method, headers: req.headers, url: req.url }, {});
      return send(r.status, r.headers, r.body);
    } catch (e) {
      if (!(e instanceof Fail)) console.error(e);
      return send(e.status || 500, { 'content-type': 'application/json' }, JSON.stringify({ error: { code: e.code || 'INTERNAL', message: e.message, fields: e.fields } }));
    }
  });
  Object.assign(server, { platformMode: 'private', users, passwords, versions, log, db, uploads, copies, Fail, store: st });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4194;
  (await createMock()).listen(port, '127.0.0.1', () => console.log(`admin mock on http://admin.localhost:${port}`));
}
