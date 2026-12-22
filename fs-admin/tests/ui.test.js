// The dashboard in a real browser against the mock API. Skipped, with the reason shown, when Chromium cannot start.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createMock } from './mock/server.js';
import { routes } from '../client/routes.js';
import { FIELD_TYPES } from '../../fs-custom/schema/engine.js';
import { sectionSchemas } from '../../fs-custom/schema/sections.js';

let server; let base; let browser; let why = false;
const contexts = [];
before(async () => {
  try {
    const { chromium } = await import('playwright');
    browser = await chromium.launch({ args: ['--host-resolver-rules=MAP *.localhost 127.0.0.1'] });
  } catch (e) { why = `Chromium is not available: ${e.message.split('\n')[0]}`; return; }
  server = await createMock();
  await new Promise((ok) => { server.listen(0, '127.0.0.1', ok); });
  base = `http://admin.localhost:${server.address().port}`;
});
after(async () => { await browser?.close(); server?.closeAllConnections(); server?.close(); });

async function open(user = 'merchant@demo.test', { lang = 'en', width = 1280, colorScheme = 'light' } = {}) {
  const c = await browser.newContext({ viewport: { width, height: 900 }, colorScheme });
  contexts.push(c);
  await c.addCookies([{ name: 'fs_admin_lang', value: lang, url: base }]);
  const p = await c.newPage();
  p.setDefaultTimeout(6000);
  p.problems = [];
  p.on('pageerror', (e) => p.problems.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.problems.push(m.text()); });
  await p.goto(`${base}/login`);
  await p.fill('input[type=email]', user); await p.fill('input[type=password]', 'fs-dev-password'); await p.click('button[type=submit]');
  await p.waitForURL((u) => !u.pathname.startsWith('/login'));
  p.store = `${base}/s/${server.store.id}`;
  return p;
}
const ui = (name, fn) => test(name, async (t) => { if (why) return t.skip(why); await fn(t); for (const c of contexts.splice(0)) await c.close(); return undefined; });
const ids = (p) => p.$$eval('[data-section]', (x) => x.map((e) => e.dataset.section));
const saved = (p) => p.waitForFunction(() => document.querySelector('.fs-admin-theme-customizer__status')?.dataset.state === 'saved');
const customizer = async (p, n = 0) => { await p.goto(`${p.store}/themes/${server.copies[n].id}`); await p.waitForSelector('[data-section]'); };
const last = (method, re) => server.log.filter((x) => x.method === method && re.test(x.path)).at(-1);

ui('login: the button is as wide as the fields and a wrong password is explained', async () => {
  const c = await browser.newContext(); contexts.push(c);
  const p = await c.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`${base}/login`); await p.waitForSelector('input[type=password]');
  const [a, b] = await p.evaluate(() => ['input[type=password]', 'button[type=submit]'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.right]; }));
  assert.deepEqual(a, b);
  await p.fill('input[type=email]', 'merchant@demo.test'); await p.fill('input[type=password]', 'wrong'); await p.click('button[type=submit]');
  await p.waitForSelector('[role=alert]:not([hidden])');
  assert.deepEqual(errors, []);
});

ui('every schema field type and every section field becomes a working control', async () => {
  const p = await open(); await customizer(p);
  const out = await p.evaluate(async ({ types }) => {
    const { createField, schemaField } = await import('/assets/fs-admin/client/components/fields.js');
    const { fieldEnv } = await import('/assets/fs-admin/client/components/env.js');
    const { sectionSchemas: all } = await import('/assets/fs-custom/schema/sections.js');
    const { defaults } = await import('/assets/fs-custom/schema/engine.js');
    const bad = [];
    const build = (f, v) => { const x = createField(schemaField(f), v, fieldEnv()); if (!x.el.querySelector('input,select,textarea,button,[contenteditable]')) bad.push(`${f.type}: no control`); if (!x.el.querySelector('label,legend')) bad.push(`${f.type}: no label`); return x; };
    for (const type of types) build({ id: 'x', type, label: { ar: 'س', en: 'X' }, options: [{ value: 'a', label: { ar: 'أ', en: 'A' } }], fields: [{ id: 'y', type: 'text', label: { ar: 'ص', en: 'Y' } }], min: 0, max: 5, step: 1 }, undefined);
    let n = 0;
    for (const s of Object.values(all)) { const d = defaults(s); for (const f of s.fields) { const x = build(f, d[f.id]); n += 1; if (JSON.stringify(x.get()) !== JSON.stringify(d[f.id]) && d[f.id] != null && typeof d[f.id] !== 'object') bad.push(`${s.type}.${f.id}: ${JSON.stringify(d[f.id])} became ${JSON.stringify(x.get())}`); } }
    return { bad, n };
  }, { types: [...FIELD_TYPES] });
  assert.deepEqual(out.bad, []);
  assert.equal(out.n, Object.values(sectionSchemas).reduce((a, s) => a + s.fields.length, 0));
});

ui('conditions show and hide fields while editing', async () => {
  const p = await open(); await customizer(p);
  const def = Object.values(sectionSchemas).find((d) => d.slots.includes('home.main') && d.fields.some((f) => f.id === 'category' && f.conditions));
  assert.ok(def);
  await p.click('.fs-admin-section-builder > button');
  await p.click(`.fs-admin-section-builder__choice:has(strong:text-is("${def.label.en}"))`);
  const state = () => p.evaluate(() => ['category', 'products'].map((id) => !document.querySelector(`.fs-admin-section-builder [data-field="${id}"]`).hidden));
  await p.selectOption('[data-field="source"] select', 'category'); assert.deepEqual(await state(), [true, false]);
  await p.selectOption('[data-field="source"] select', 'manual'); assert.deepEqual(await state(), [false, true]);
});

ui('sections: keyboard and drag reorder, disabled mark, undo, one confirmation at a time', async () => {
  const p = await open(); await customizer(p, 1);
  const [a, b, c, d] = await ids(p);
  assert.equal(await p.locator('.fs-admin-section-builder__row--disabled .fs-admin-section-builder__flag').count(), 1);
  await p.focus(`[data-section="${a}"] [data-act=down]`); await p.keyboard.press('Enter');
  assert.deepEqual(await ids(p), [b, a, c, d]);
  assert.equal(await p.evaluate(() => document.activeElement.dataset.act), 'down');
  const h = p.locator('.fs-admin-section-builder__handle').first(); await h.scrollIntoViewIfNeeded();
  const box = await h.boundingBox(); const row = await p.locator('[data-section]').first().boundingBox();
  await p.mouse.move(box.x + 6, box.y + 4); await p.mouse.down(); await p.mouse.move(box.x + 6, box.y + 4 + row.height * 1.1, { steps: 5 }); await p.mouse.up();
  assert.deepEqual(await ids(p), [a, b, c, d]);
  await saved(p);
  assert.deepEqual(server.copies[1].sections.map((s) => s.id), [a, b, c, d]);
  await p.click(`[data-section="${d}"] [data-act=delete]`); await p.click(`[data-section="${c}"] [data-act=delete]`);
  assert.equal(await p.locator('.fs-admin-app__toast').count(), 1);
  await p.click('button[aria-label="Undo"]'); await p.click('button[aria-label="Undo"]');
  assert.deepEqual(await ids(p), [a, b, c, d]);
  assert.deepEqual(p.problems, []);
});

ui('autosave conflict asks, and keeping mine wins with the new revision', async () => {
  const p = await open(); await customizer(p, 1);
  server.copies[1].revision += 5;
  const id = (await ids(p))[0];
  await p.click(`[data-section="${id}"] [data-act=hide]`);
  await p.waitForSelector('[role=alertdialog]');
  await p.click('[role=alertdialog] .fs-admin-modal__foot button:last-child');
  await saved(p);
  assert.equal(server.copies[1].sections.find((s) => s.id === id).hidden, true);
});

ui('dialogs trap focus, close with Escape and give focus back', async () => {
  const p = await open(); await p.goto(`${p.store}/coupons`); await p.waitForSelector('.fs-admin-main__actions button');
  await p.focus('.fs-admin-main__actions button'); await p.keyboard.press('Enter'); await p.waitForSelector('.fs-admin-modal');
  for (let i = 0; i < 30; i += 1) { await p.keyboard.press(i % 3 ? 'Tab' : 'Shift+Tab'); assert.ok(await p.evaluate(() => Boolean(document.activeElement.closest('.fs-admin-modal')))); }
  await p.keyboard.press('Escape'); await p.waitForSelector('.fs-admin-modal', { state: 'detached' });
  assert.ok(await p.evaluate(() => Boolean(document.activeElement.closest('.fs-admin-main__actions'))));
});

ui('product form: money goes out as minor units, server errors land on the field, leaving asks first', async () => {
  const p = await open(); await p.goto(`${p.store}/products/new?type=physical`);
  await p.fill('[data-field="title"] input[lang=ar]', 'كوب'); await p.fill('[data-field="price"] input', '١٢٩٫٥');
  server.failNext = new server.Fail(400, 'VALIDATION', { price: 'must be an integer of at least 0' });
  await p.click('.fs-admin-form__foot button[type=submit]');
  await p.waitForSelector('[data-field="price"] .fs-admin-field__error:not([hidden])');
  assert.equal(last('POST', /products$/).body.price, 12950);
  await p.click('.fs-admin-sidebar__link:has-text("Orders")'); await p.waitForSelector('[role=alertdialog]');
  await p.keyboard.press('Escape'); assert.match(p.url(), /products\/new/);
  await p.click('.fs-admin-form__foot button[type=submit]'); await p.waitForURL(/products\/(?!new)/);
  assert.deepEqual(p.problems, []);
});

ui('wallet credit: a retry in the same dialog sends the same idempotency key', async () => {
  const p = await open(); await p.goto(`${p.store}/customers`); await p.click('tbody tr button');
  await p.click('.fs-admin-modal button:has-text("Add wallet credit")'); await p.fill('[data-field="amount"] input', '5.25');
  const sent = []; p.on('request', (r) => { if (r.url().endsWith('/wallet')) sent.push(r.headers()['idempotency-key']); });
  await p.route('**/wallet', (r) => r.abort(), { times: 1 });
  await p.click('.fs-admin-modal button[type=submit]'); await p.waitForSelector('.fs-admin-modal .fs-admin-app__alert');
  await p.click('.fs-admin-modal button[type=submit]'); await p.waitForSelector('.fs-admin-modal', { state: 'detached' });
  assert.equal(sent.length, 2); assert.ok(sent[0]); assert.equal(sent[0], sent[1]);
  assert.equal(last('POST', /wallet$/).body.amount, 525);
});

ui('a failed list shows the error and Retry loads it', async () => {
  const p = await open(); await p.goto(`${p.store}/orders`); await p.waitForSelector('tbody tr');
  await p.route('**/orders?*', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x"}}' }), { times: 1 });
  await p.reload(); await p.waitForSelector('[data-fs-state=error]');
  await p.click('[data-fs-state=error] button'); await p.waitForSelector('tbody tr');
});

ui('navigation follows the role and a direct address is refused', async () => {
  const nav = async (p) => { await p.waitForSelector('.fs-admin-sidebar__link'); return p.$$eval('.fs-admin-sidebar__link', (x) => x.map((e) => e.textContent.trim())); };
  const d = await open('designer@demo.test'); assert.deepEqual(await nav(d), ['Store design', 'Pages']);
  const s = await open('support@demo.test'); assert.deepEqual(await nav(s), ['Orders', 'Customers']);
  const before = server.log.length;
  await s.goto(`${s.store}/payments`); await s.waitForSelector('text=You do not have permission');
  assert.ok(!server.log.slice(before).some((x) => /payments/.test(x.path)));
});

ui('no page scrolls sideways at 390px, in Arabic or English', async () => {
  for (const lang of ['ar', 'en']) {
    const p = await open('merchant@demo.test', { lang, width: 390 });
    for (const path of ['', '/orders', '/products', '/categories', '/customers', '/coupons', '/shipping', '/payments', '/reviews', '/pages', '/domains', '/members', '/settings', '/audit', '/themes', '/products/new?type=subscription', `/themes/${server.copies[0].id}`]) {
      await p.goto(p.store + path); await p.waitForSelector('[data-fs-state=ready], [data-fs-state=empty], .fs-admin-form');
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang} ${path}`);
    }
    assert.deepEqual(p.problems, []);
  }
});

ui('private platform: approving your own theme needs the checkbox and a note; open platform: it stays blocked', async () => {
  const mine = server.versions.find((v) => v.uploadedBy === server.users[0].id);
  const card = `.fs-admin-theme-review__item:has-text("${mine.themeId}")`;
  const before = server.log.length;
  const posts = () => server.log.slice(before).filter((x) => /transition$/.test(x.path));
  server.platformMode = 'open';
  let p = await open('owner@fs.test'); await p.goto(`${base}/platform/reviews`);
  assert.equal(await p.locator(`${card} .fs-admin-theme-review__actions .fs-admin-app__button--primary`).isDisabled(), true);
  server.platformMode = 'private';
  p = await open('owner@fs.test');
  for (const to of ['approved', 'published']) {
    await p.goto(`${base}/platform/reviews`);
    await p.click(`${card} .fs-admin-theme-review__actions .fs-admin-app__button--primary`);
    const sent = posts().length;
    assert.equal(await p.isChecked('.fs-admin-modal [data-field="confirm"] input'), false);
    await p.fill('.fs-admin-modal textarea', '   '); await p.click('.fs-admin-modal button[type=submit]');
    await p.waitForSelector('[data-field="confirm"] .fs-admin-field__error:not([hidden])');
    await p.check('.fs-admin-modal [data-field="confirm"] input'); await p.click('.fs-admin-modal button[type=submit]');
    await p.waitForSelector('[data-field="note"] .fs-admin-field__error:not([hidden])');
    assert.equal(posts().length, sent);
    await p.fill('.fs-admin-modal textarea', 'checked in preview'); await p.click('.fs-admin-modal button[type=submit]');
    await p.waitForSelector('.fs-admin-modal', { state: 'detached' });
    const { body } = posts().at(-1);
    assert.deepEqual([body.to, body.note, body.confirmSelfApproval], [to, 'checked in preview', true]);
  }
  assert.equal(mine.status, 'published');
  // Someone else's theme keeps the ordinary dialog and never claims a self-approval.
  await p.click('.fs-admin-theme-review__item:has-text("night-market") .fs-admin-theme-review__actions .fs-admin-app__button--primary');
  assert.equal(await p.locator('.fs-admin-modal [data-field="confirm"]').count(), 0);
  await p.click('.fs-admin-modal button[type=submit]'); await p.waitForSelector('.fs-admin-modal', { state: 'detached' });
  assert.ok(!('confirmSelfApproval' in posts().at(-1).body));
  assert.deepEqual(p.problems, []);
});

ui('an owner who also runs a store sees both navigation groups', async () => {
  const owner = server.users[0]; owner.role = 'merchant';
  try {
    const p = await open(owner.email); await p.waitForSelector('.fs-admin-sidebar__link');
    const nav = await p.$$eval('.fs-admin-sidebar__link', (x) => x.map((e) => e.textContent.trim()));
    for (const x of ['Overview', 'Payments', 'Store design', 'Theme reviews', 'Theme check log']) assert.ok(nav.includes(x), x);
  } finally { delete owner.role; }
});

ui('confirming a bank transfer needs the statement, sends the exact amount, and support cannot do it', async () => {
  const { number } = server.db.orders[2];
  const s = await open('support@demo.test'); await s.goto(`${s.store}/orders/${number}`); await s.waitForSelector('.fs-admin-orders__detail');
  assert.equal(await s.locator('button:has-text("Confirm payment received")').count(), 0);
  const p = await open(); await p.goto(`${p.store}/orders/${number}`); await p.click('button:has-text("Confirm payment received")');
  assert.equal(await p.inputValue('[data-field="reference"] input'), 'TR-77');
  await p.click('.fs-admin-modal button[type=submit]'); await p.waitForSelector('[data-field="received"] .fs-admin-field__error:not([hidden])');
  assert.equal(last('POST', /confirm-payment$/), undefined);
  await p.check('[data-field="received"] input'); await p.click('.fs-admin-modal button[type=submit]'); await p.waitForSelector('.fs-admin-modal', { state: 'detached' });
  const sent = last('POST', /confirm-payment$/);
  assert.deepEqual(sent.body, { amount: 13800, currency: 'SAR', reference: 'TR-77', note: '' }); assert.ok(sent.headers['idempotency-key']);
  await p.waitForSelector('text=Payment received and confirmed');
  await p.click('button:has-text("Refund order")'); assert.equal(await p.locator('.fs-admin-modal >> text=No money moves automatically').isVisible(), true);
  await p.selectOption('[data-field="destination"] select', 'wallet'); assert.equal(await p.locator('.fs-admin-modal >> text=No money moves automatically').isVisible(), false);
  assert.deepEqual(p.problems, []);
});

ui('an order that changed meanwhile closes the confirmation and refreshes', async () => {
  const o = server.db.orders[2]; Object.assign(o, { status: 'pending_payment', canConfirmPayment: true, amountDue: { amount: 13800, currency: 'SAR' } }); o.payment.status = 'pending';
  const p = await open(); await p.goto(`${p.store}/orders/${o.number}`); await p.click('button:has-text("Confirm payment received")'); await p.check('[data-field="received"] input');
  Object.assign(o, { status: 'cancelled', canConfirmPayment: false });
  await p.click('.fs-admin-modal button[type=submit]'); await p.waitForSelector('.fs-admin-modal', { state: 'detached' });
  await p.waitForSelector('.fs-admin-app__toast--danger'); await p.waitForFunction(() => !/Confirm payment received/.test(document.body.innerText));
});

ui('bank transfer settings: enabling needs an account, IBAN errors land on the field, other forms keep their text', async () => {
  const p = await open(); await p.goto(`${p.store}/payments`);
  const bank = p.locator('.fs-admin-main__panel:has(h2:text-is("Bank transfer"))'); const cod = p.locator('.fs-admin-main__panel:has(h2:text-is("Cash on delivery"))');
  await cod.locator('[data-field="fee"] input').fill('20');
  await bank.locator('[data-field="enabled"] input').check({ force: true }); await bank.locator('button[type=submit]').click();
  await bank.locator('text=Add a bank account before enabling').first().waitFor();
  await bank.locator('button:has-text("Add item")').click();
  await bank.locator('[data-field="bankName"] input').fill('Test Bank'); await bank.locator('[data-field="accountName"] input').fill('Shop'); await bank.locator('[data-field="iban"] input').fill('SA00');
  await bank.locator('button[type=submit]').click(); await bank.locator('[data-field="iban"] .fs-admin-field__error:not([hidden])').waitFor();
  assert.match(await bank.locator('[data-field="iban"] .fs-admin-field__error').innerText(), /IBAN is not valid/);
  await bank.locator('[data-field="iban"] input').fill('SA0380000000608010167519'); await bank.locator('button[type=submit]').click(); await p.waitForSelector('.fs-admin-app__toast');
  const [m] = last('PATCH', /payments-settings$/).body.manualMethods;
  assert.equal(m.enabled, true); assert.deepEqual(m.config.accounts[0], { bankName: 'Test Bank', accountName: 'Shop', iban: 'SA0380000000608010167519', accountNumber: '', swift: '' }); assert.equal(m.config.expiryHours, 48);
  assert.equal(await cod.locator('[data-field="fee"] input').inputValue(), '20.00');
  assert.deepEqual(p.problems, []);
});

ui('codes with several values: a short line is refused by number, a good paste is sent as named values', async () => {
  const product = server.db.products.find((x) => x.type === 'digital');
  product.digital = { kind: 'code', fields: [{ id: 'username', label: { ar: 'المستخدم', en: 'User name' }, secret: false }, { id: 'password', label: { ar: 'كلمة المرور', en: 'Password' }, secret: true }] };
  const before = server.log.length; const p = await open(); await p.goto(`${p.store}/products/${product.id}`);
  const box = p.locator('[data-field="codes"] textarea'); const add = p.locator('button:has-text("Add codes")');
  await box.fill('u1 | p1\n\nu2'); await add.click(); assert.match(await p.locator('[data-field="codes"] .fs-admin-field__error').innerText(), /2 values.*: 3$/);
  assert.equal(server.log.slice(before).some((r) => r.method === 'PATCH'), false);
  await box.fill('u1 | p1\nu2 | p2'); await add.click(); await p.waitForSelector('text=Waiting orders that received their codes: 1');
  assert.deepEqual(last('PATCH', /inventory$/).body.codes, [{ username: 'u1', password: 'p1' }, { username: 'u2', password: 'p2' }]);
  assert.equal(await box.inputValue(), ''); assert.deepEqual(p.problems, []);
});

ui('the overview links to the orders that need work, and the list asks for exactly those', async () => {
  const p = await open(); await p.goto(p.store); await p.click('a[href*="todo=awaiting_stock"]');
  await p.waitForFunction(() => /orders\?todo=awaiting_stock/.test(location.href)); await p.waitForSelector('.fs-admin-filters');
  await p.waitForSelector('.fs-admin-table'); assert.match(last('GET', /\/orders$/).search, /fulfilment=awaiting_stock/);
  await p.goto(p.store); await p.click('a[href*="todo=awaiting_confirmation"]'); await p.waitForFunction(() => /orders\?todo=/.test(location.href)); await p.waitForSelector('.fs-admin-filters'); await p.waitForSelector('.fs-admin-table');
  assert.match(last('GET', /\/orders$/).search, /payment=awaiting_confirmation/);
});

ui('a pending payment comes before the update form in the document, and after it once paid', async () => {
  const o = server.db.orders[2]; const set = (status, open) => { Object.assign(o, { status, canConfirmPayment: open, amountDue: { amount: open ? 13800 : 0, currency: 'SAR' } }); o.payment.status = open ? 'pending' : 'paid'; };
  const p = await open(undefined, { width: 390 }); const order = () => p.$$eval('.fs-admin-orders__detail h2', (a) => a.map((e) => e.textContent));
  set('pending_payment', true); await p.goto(`${p.store}/orders/${o.number}`); await p.waitForSelector('button:has-text("Confirm payment received")');
  let heads = await order(); assert.equal(heads[0], 'Payment'); assert.equal(await p.locator('.fs-admin-orders .fs-admin-app__button--primary, .fs-admin-orders__detail .fs-admin-app__button--primary').count(), 1); assert.ok(heads.includes('Update order')); assert.equal(heads.filter((x) => x === 'Payment').length, 1);
  const y = async (text) => (await p.locator(`button:has-text("${text}")`).boundingBox()).y; assert.ok(await y('Confirm payment received') < await y('Save update'));
  set('paid', false); await p.reload(); await p.waitForSelector('.fs-admin-orders__detail'); heads = await order(); assert.ok(heads.indexOf('Payment') > heads.indexOf('Update order'));
  assert.deepEqual(p.problems, []);
});

// Written out by hand on purpose: a table derived from permissions.js would agree with its mistakes.
const M = 'merchant'; const D = 'designer'; const S = 'support'; const O = 'owner';
const WHO = {
  '/': [M, D, S, O], '/stores': [M, D, S, O], '/stores/new': [O], '/platform/reviews': [O], '/platform/guard-log': [O],
  '/s/:sid': [M], '/s/:sid/products': [M], '/s/:sid/products/new': [M], '/s/:sid/products/:pid': [M], '/s/:sid/categories': [M],
  '/s/:sid/orders': [M, S], '/s/:sid/orders/:number': [M, S], '/s/:sid/customers': [M, S], '/s/:sid/coupons': [M], '/s/:sid/shipping': [M], '/s/:sid/payments': [M], '/s/:sid/reviews': [M],
  '/s/:sid/pages': [M, D], '/s/:sid/pages/:pid': [M, D], '/s/:sid/domains': [M], '/s/:sid/members': [M, O], '/s/:sid/audit': [M, O], '/s/:sid/settings': [M, O], '/s/:sid/themes': [M, D, O], '/s/:sid/themes/:cid': [M, D]
};
ui('every route x every role: allowed screens open, all others show the no-permission view and ask the server for nothing', async () => {
  const guarded = routes.filter((r) => !r.public).map((r) => r.path);
  assert.deepEqual(guarded.toSorted(), Object.keys(WHO).toSorted(), 'every route is listed here with its roles');
  assert.deepEqual(routes.filter((r) => r.public).map((r) => r.path), ['/login', '/invite']);
  const fill = { ':sid': server.store.id, '/products/:pid': `/products/${server.db.products[0].id}`, '/pages/:pid': `/pages/${server.db.pages[0].id}`, ':number': server.db.orders[0].number, ':cid': server.copies[0].id };
  for (const [role, user] of [[M, 'merchant@demo.test'], [D, 'designer@demo.test'], [S, 'support@demo.test'], [O, 'owner@fs.test']]) {
    const p = await open(user);
    for (const path of guarded) {
      const where = `${role} ${path}`; const url = Object.entries(fill).reduce((u, [k, v]) => u.replace(k, v), path); const from = server.log.length;
      await p.goto(base + url); await p.waitForSelector('.fs-admin-main__title, .fs-admin-theme-customizer');
      const refused = await p.locator('.fs-admin-main__title', { hasText: 'You do not have permission' }).count() > 0;
      // The store overview sends people without it to their first screen instead of refusing them.
      if (path === '/s/:sid' && !WHO[path].includes(role)) { assert.ok(!refused && new URL(p.url()).pathname !== url, where); continue; }
      assert.equal(refused, !WHO[path].includes(role), where);
      if (!refused) continue;
      assert.equal(await p.locator('main form, main input, main table').count(), 0, where);
      assert.deepEqual(server.log.slice(from).map((x) => x.path).filter((x) => !/\/(session|settings)$/.test(x)), [], where);
    }
    assert.deepEqual(p.problems, [], role);
  }
});

/** Real contrast of all visible text on the page: computed colour against the nearest painted background. */
const lowContrast = (p) => p.evaluate(() => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
  const lum = (c) => c.slice(0, 3).map((x) => { const s = x / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0);
  const out = []; let seen = 0;
  for (const el of document.querySelectorAll('body *')) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(checkbox|radio|range|color|file)$/.test(el.type) && el.value);
    if (!own || el.closest('noscript, option') || el.closest(':disabled') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let b = el; let bg = [0, 0, 0, 0]; seen += 1;
    while (b && bg[3] < 255) { bg = rgba(getComputedStyle(b).backgroundColor); b = b.parentElement; }
    const cs = getComputedStyle(el); const [x, y] = [lum(rgba(el instanceof SVGElement ? cs.fill : cs.color)), lum(bg)].sort((m, n) => n - m);
    if ((x + 0.05) / (y + 0.05) < 4.5) out.push(`${el.getAttribute('class') || el.tagName}: ${el.textContent.trim().slice(0, 30)} ${((x + 0.05) / (y + 0.05)).toFixed(2)}`);
  }
  return seen > 10 ? [...new Set(out)] : [`only ${seen} texts on the page`];
});
ui('every screen is readable in light and dark: rendered text reaches 4.5:1', async () => {
  for (const colorScheme of ['light', 'dark']) {
    const p = await open('merchant@demo.test', { colorScheme });
    for (const path of ['', '/orders', `/orders/${server.db.orders[2].number}`, '/products', `/products/${server.db.products[0].id}`, '/categories', '/customers', '/coupons', '/shipping', '/payments', '/reviews', '/pages', '/domains', '/members', '/settings', '/audit', '/themes', `/themes/${server.copies[0].id}`]) {
      await p.goto(p.store + path); await p.waitForSelector('.fs-admin-main__data[data-fs-state=ready], .fs-admin-main__data[data-fs-state=empty], .fs-admin-form, [data-section]');
      assert.deepEqual(await lowContrast(p), [], `${colorScheme} ${path}`);
    }
    await p.goto(`${p.store}/coupons`); await p.click('.fs-admin-main__actions button'); await p.waitForSelector('.fs-admin-modal__box'); assert.deepEqual(await lowContrast(p), [], `${colorScheme} modal`);
    assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme), colorScheme);
    assert.deepEqual(p.problems, []);
  }
});

ui('colour scheme: chosen by keyboard, kept after a reload from the first paint, and back to the device', async () => {
  const p = await open(undefined, { width: 390 }); const bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const theme = () => p.$$eval('meta[name=theme-color]', (m) => m.filter((x) => matchMedia(x.media).matches).length);
  const light = await bg(); const pick = p.getByRole('combobox', { name: 'Colour scheme' });
  assert.equal(await pick.inputValue(), 'system'); const box = await pick.boundingBox(); assert.ok(box.width >= 44 && box.height >= 44);
  await pick.focus(); await p.keyboard.press('d'); // the first letter picks "Dark" without opening the list
  await p.waitForFunction(() => document.documentElement.dataset.fsScheme === 'dark'); const dark = await bg(); assert.notEqual(dark, light); assert.equal(await theme(), 1);
  const html = await p.evaluate(async () => (await fetch(location.href)).text()); assert.match(html, /data-fs-scheme="dark"/); // already in the HTML, so there is no flash
  await p.reload(); await p.waitForSelector('.fs-admin-topbar'); assert.equal(await bg(), dark); assert.equal(await pick.inputValue(), 'dark');
  await pick.selectOption('system'); assert.equal(await bg(), light); await p.emulateMedia({ colorScheme: 'dark' }); assert.equal(await bg(), dark); assert.equal(await theme(), 1);
  await pick.selectOption('light'); assert.equal(await bg(), light); await pick.selectOption('dark');
  await p.emulateMedia({ media: 'print' }); assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme), 'light');
  assert.deepEqual(p.problems, []);
});

ui('an invited person is listed as pending, gets a new link, and joins only by accepting', async () => {
  const p = await open(); await p.goto(`${p.store}/members`); await p.waitForSelector('text=No pending invitations');
  const members = server.db.members.length;
  await p.click('.fs-admin-main__actions button'); await p.fill('[data-field=email] input', 'new@demo.test'); await p.fill('[data-field=name] input', 'New Person'); await p.click('.fs-admin-modal button[type=submit]');
  const link = () => p.locator('.fs-admin-modal .fs-admin-main__code bdi').innerText(); await p.waitForSelector('.fs-admin-modal .fs-admin-main__code'); const first = await link(); assert.match(first, /\/invite#mock-invite-/);
  await p.keyboard.press('Escape'); await p.click('button[aria-label^="New link"]'); await p.waitForSelector('.fs-admin-modal .fs-admin-main__code'); const second = await link(); assert.notEqual(second, first);
  assert.equal(server.db.invites.length, 1); assert.equal(server.db.members.length, members);
  const c = await browser.newContext(); contexts.push(c); const g = await c.newPage(); g.setDefaultTimeout(6000);
  await c.addCookies([{ name: 'fs_admin_lang', value: 'en', url: base }]);
  await g.goto(first); await g.waitForSelector('text=not valid or has expired');
  await g.goto('about:blank'); await g.goto(second); assert.match(await g.locator('.fs-admin-app__login-box').innerText(), /You are invited/);
  assert.equal(await g.inputValue('input[autocomplete=username]'), 'new@demo.test'); await g.fill('input[type=password]', 'short'); await g.click('button[type=submit]'); await g.waitForSelector('text=Use at least 10 characters');
  await g.fill('input[type=password]', 'fs-dev-password'); await g.click('button[type=submit]'); await g.waitForURL(/\/login\?next=/); assert.equal(server.db.invites.length, 0);
  assert.ok(server.log.every((x) => !/mock-invite-/.test(x.path + (x.search || '') + (x.headers.referer || '')))); // the token never leaves in an address
  assert.deepEqual(p.problems, []);
});

ui('an existing account accepts while signed in: log in and come back, or switch account first', async () => {
  const token = 'mock-invite-existing'; const i = { id: 'i1', email: 'support@demo.test', name: 'S', role: 'designer', token, createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 1e8).toISOString() };
  const who = server.users.find((u) => u.email === i.email);
  try {
    server.db.invites.push({ ...i }); const c = await browser.newContext(); contexts.push(c); await c.addCookies([{ name: 'fs_admin_lang', value: 'en', url: base }]); const g = await c.newPage(); g.setDefaultTimeout(6000);
    await g.goto(`${base}/invite#${token}`); await g.click('button:has-text("Log in")'); await g.waitForSelector('text=Log in to accept your invitation'); assert.equal(new URL(g.url()).search, '');
    await g.reload(); await g.fill('input[type=email]', i.email); await g.fill('input[type=password]', 'fs-dev-password'); await g.click('button[type=submit]');
    await g.click('button:has-text("Accept invitation")'); await g.waitForURL(/\/s\//); assert.equal(who.role, 'designer');
    server.db.invites.push({ ...i }); const p = await open(); await p.goto(`${base}/invite#${token}`); await p.waitForSelector('text=You are logged in as merchant@demo.test'); assert.equal(await p.locator('button:has-text("Accept invitation")').count(), 0);
    await p.click('button:has-text("Log out and continue")'); await p.waitForSelector('text=You already have an account'); assert.deepEqual(p.problems, []);
  } finally { who.role = 'support'; server.db.invites.length = 0; }
});

ui('a failed refund says so and can be sent again; support cannot', async () => {
  const o = server.db.orders[1]; const keep = structuredClone(o);
  const fail = () => { Object.assign(o, { status: 'paid', nextStatuses: [], refunds: [{ id: 'r1', amount: 500, currency: 'SAR', status: 'failed', canRetry: true, createdAt: new Date().toISOString() }] }); o.payment.status = 'refund_failed'; };
  try {
    fail(); const s = await open('support@demo.test'); await s.goto(`${s.store}/orders/${o.number}`); await s.waitForSelector('text=The money has not reached the customer'); assert.equal(await s.locator('button:has-text("Try again")').count(), 0);
    const p = await open(); await p.goto(`${p.store}/orders/${o.number}`); await p.waitForSelector('text=Refund failed'); await p.click('button:has-text("Try again")'); await p.waitForSelector('text=Refund in progress');
    assert.ok(last('POST', /refunds\/r1\/retry$/)); assert.equal(await p.locator('button:has-text("Try again")').count(), 0); assert.deepEqual(p.problems, []);
  } finally { for (const k of Object.keys(o)) delete o[k]; Object.assign(o, keep); }
});
