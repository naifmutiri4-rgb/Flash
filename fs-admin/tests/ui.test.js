// The dashboard in a real browser against the mock API. Skipped, with the reason shown, when Chromium cannot start.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createMock } from './mock/server.js';
import { routes } from '../client/routes.js';
import { FIELD_TYPES } from '../../fs-custom/schema/engine.js';
import { sectionSchemas } from '../../fs-custom/schema/sections.js';
import { PALETTES } from '../../fs-custom/schema/palettes.js';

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
/** The password dialog in front of a sensitive action. */
const confirmPassword = async (p, password = 'fs-dev-password') => { await p.waitForSelector('.fs-admin-modal input[autocomplete="current-password"]'); await p.fill('.fs-admin-modal input[autocomplete="current-password"]', password); await p.click('.fs-admin-modal button:has-text("Confirm")'); };
const saved = (p) => p.waitForFunction(() => document.querySelector('.fs-admin-theme-customizer__status')?.dataset.state === 'saved');
const customizer = async (p, n = 0) => { await p.goto(`${p.store}/themes/${server.copies[n].id}`); await p.waitForSelector('[data-section]'); };
/** The last such request; the counters of the order tabs ask for one row each and do not count. */
const last = (method, re) => server.log.filter((x) => x.method === method && re.test(x.path) && !/pageSize=1(?!\d)/.test(x.search || '')).at(-1);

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

ui('theme colours: a ready palette fills all colours in one step, is marked, can be undone, and a colour changed by hand clears the mark', async () => {
  const p = await open(); await customizer(p, 1); await p.getByRole('tab', { name: 'Colours and fonts' }).click();
  const chip = (id) => p.locator(`[data-palette="${id}"]`); if (!(await chip('lapis').isVisible())) await p.locator('details:has([data-palette]) > summary').click();
  const before = structuredClone(server.copies[1].settings); assert.equal(await p.locator('[data-palette]').count(), Object.keys(PALETTES).length);
  const other = (await chip('lapis').getAttribute('aria-pressed')) === 'true' ? 'rose' : 'lapis';
  await chip(other).click(); assert.equal(await chip(other).getAttribute('aria-pressed'), 'true'); assert.equal(await p.locator('[data-palette][aria-pressed=true]').count(), 1);
  assert.equal(await p.evaluate(() => document.activeElement.dataset.palette), other); await saved(p); await p.waitForFunction((x) => document.querySelector(`[data-palette="${x}"]`), other);
  const now = server.copies[1].settings; for (const [k, v] of Object.entries(PALETTES[other].settings)) if (k in before || k === 'color_primary') assert.equal(now[k], v, k);
  for (const k of Object.keys(before)) if (!(k in PALETTES[other].settings)) assert.deepEqual(now[k], before[k], k);
  const hex = p.locator('[data-field="color_primary"] input[type=text]'); await hex.fill('#123456'); await hex.blur(); assert.equal(await p.locator('[data-palette][aria-pressed=true]').count(), 0); assert.ok(await p.getByText('These are your own colours').isVisible());
  await p.click('button[aria-label="Undo"]'); assert.equal(await chip(other).getAttribute('aria-pressed'), 'true');
  await p.click('button[aria-label="Undo"]'); assert.equal(await chip(other).getAttribute('aria-pressed'), 'false'); await saved(p); assert.equal(server.copies[1].settings.color_primary, before.color_primary);
  assert.deepEqual(p.problems, []);
});

ui('ready pages: only what the theme allows, after or in place of the sections there, and undone in one step', async () => {
  const p = await open(); await customizer(p, 1); const start = await ids(p); const other = server.copies[1].sections.filter((x) => x.slot !== 'home.main').map((x) => x.id);
  const pick = async (answer) => { await p.getByRole('button', { name: 'Ready pages' }).click(); await p.locator('.fs-admin-modal [data-page="saas-landing"]').click(); await p.locator('[role=alertdialog]').getByRole('button', { name: answer }).click(); };
  assert.ok(start.length > 0); await pick('Add at the end'); const added = await ids(p); assert.deepEqual(added.slice(0, start.length), start); const n = added.length - start.length; assert.ok(n > 0);
  await p.click('button[aria-label="Undo"]'); assert.deepEqual(await ids(p), start);
  await pick('Replace sections'); assert.equal((await ids(p)).length, n); await saved(p); assert.deepEqual(server.copies[1].sections.filter((x) => x.slot !== 'home.main').map((x) => x.id), other);
  await p.click('button[aria-label="Undo"]'); assert.deepEqual(await ids(p), start); await saved(p); assert.deepEqual(p.problems, []);
});

ui('waiting: the home screen shows its outline, inner screens one ring, both said to a screen reader', async () => {
  const p = await open(); await p.route('**/api/**', async (r) => { if (/\/orders|\/reports|\/products/.test(r.request().url())) await new Promise((ok) => { setTimeout(ok, 1500); }); await r.continue().catch(() => {}); });
  await p.goto(p.store); await p.locator('.fs-admin-main__skeleton[role=status]').first().waitFor(); assert.equal(await p.locator('.fs-admin-main__loader').count(), 0);
  await p.goto(`${p.store}/orders`); const wait = p.locator('.fs-admin-main__loader[role=status]'); await wait.waitFor(); assert.equal((await wait.innerText()).trim(), 'Loading…'); assert.equal(await p.locator('.fs-admin-main__skeleton').count(), 0);
  await p.locator('.fs-admin-main__data[data-fs-state=ready]').waitFor(); await p.unrouteAll({ behavior: 'ignoreErrors' });
});

ui('tabs: the lamp sits under the open tab in both directions, also when the row scrolls', async () => {
  for (const lang of ['ar', 'en']) {
    const p = await open(undefined, { lang, width: 390 }); await p.goto(`${p.store}/settings`); await p.waitForSelector('[role=tab]');
    for (const n of [0, 1]) {
      await p.locator('[role=tab]').nth(n).click(); await p.waitForTimeout(500);
      const off = await p.evaluate(() => { const list = document.querySelector('[role=tablist]'); const l = list.getBoundingClientRect(); const s = getComputedStyle(list, '::before'); const b = list.querySelector('[aria-selected=true]').getBoundingClientRect(); return Math.abs(l.left + parseFloat(s.left) - list.scrollLeft + parseFloat(s.width) / 2 - (b.left + b.width / 2)); });
      assert.ok(off < 2, `${lang} tab ${n}: ${off}px off`);
    }
  }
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
  const d = await open('designer@demo.test'); assert.deepEqual(await nav(d), ['Store design', 'Pages', 'Blog']);
  const s = await open('support@demo.test'); assert.deepEqual(await nav(s), ['Orders', 'Customers', 'Messages']);
  const before = server.log.length;
  await s.goto(`${s.store}/payments`); await s.waitForSelector('text=No access');
  assert.ok(!server.log.slice(before).some((x) => /payments/.test(x.path)));
});

ui('no page scrolls sideways at 390px, in Arabic or English', async () => {
  for (const lang of ['ar', 'en']) {
    const p = await open('merchant@demo.test', { lang, width: 390 });
    for (const path of ['', '/orders', '/products', '/categories', '/customers', '/subscribers', '/messages', '/coupons', '/shipping', '/payments', '/reviews', '/pages', '/blog', '/domains', '/members', '/automation', '/automation?tab=deliveries', '/automation?tab=notifications', '/settings', '/audit', '/themes', '/products/new?type=subscription', `/themes/${server.copies[0].id}`]) {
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
  await bank.locator('[data-field="enabled"] input').check({ force: true }); await bank.locator('button[type=submit]').click(); await confirmPassword(p);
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

ui('home: what needs doing leads with one primary action, and the figures say how they changed', async () => {
  const p = await open(); await p.goto(p.store); await p.waitForSelector('.fs-admin-stats__task');
  assert.deepEqual(await p.$$eval('h2', (e) => e.map((x) => x.textContent)), ['Needs you now', 'Store performance', 'Latest orders', 'Top products']);
  // The counter, the title, the hint and the action are separate things, not one run of text.
  const boxes = await p.locator('.fs-admin-stats__task').first().evaluate((a) => ['.fs-admin-stats__count', 'strong', 'strong + span', '.fs-admin-stats__go'].map((q) => { const r = a.querySelector(q).getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; }));
  assert.ok(boxes[0][1] <= boxes[1][0] && boxes[1][3] <= boxes[2][2] + 1 && boxes[2][1] <= boxes[3][0], JSON.stringify(boxes));
  assert.equal(await p.locator('.fs-admin-stats__task--first').count(), 1); assert.match(await p.locator('.fs-admin-stats__task--first').getAttribute('href'), /awaiting_confirmation/);
  assert.equal(await p.locator('.fs-admin-kpi__delta').count(), 2); await p.getByRole('radio', { name: '90 days' }).check(); await p.waitForFunction(() => !document.querySelector('.fs-admin-kpi__delta')); // nothing longer to compare with
  await p.route('**/orders?*', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x"}}' })); await p.goto(p.store); await p.waitForSelector('.fs-admin-stats__side [role=alert]'); assert.ok(await p.locator('.fs-admin-chart').isVisible());
});
ui('orders: the work queues are one press away and stay in the address; a repeated status is shown once', async () => {
  const p = await open(); await p.goto(`${p.store}/orders`); await p.waitForSelector('tbody tr'); await p.getByRole('radio', { name: 'To prepare' }).check(); await p.waitForFunction(() => /todo=to_prepare/.test(location.href));
  await p.waitForFunction(() => document.querySelector('.fs-admin-main__data')?.dataset.fsState !== 'loading'); assert.match(last('GET', /\/orders$/).search, /status=paid/); await p.reload(); await p.waitForSelector('.fs-admin-filters'); assert.ok(await p.getByRole('radio', { name: 'To prepare' }).isChecked());
  await p.goto(`${p.store}/orders`); await p.waitForSelector('tbody tr'); for (const x of await p.$$eval('.fs-admin-orders__states', (e) => e.map((c) => [...c.children].map((y) => y.textContent)))) assert.equal(new Set(x).size, x.length, x.join());
});
ui('orders: tabs count what waits, ticked orders move together, and a row has its own next steps', async () => {
  const p = await open(); await p.goto(`${p.store}/orders`); await p.waitForSelector('tbody tr'); await p.waitForFunction(() => [...document.querySelectorAll('.fs-admin-filters__count')].every((e) => /^\d+$/.test(e.textContent)));
  const paid = p.locator('tbody tr', { has: p.locator('.fs-admin-status-badge', { hasText: /^Paid$/ }) }); const n = await paid.count(); assert.ok(n > 0);
  await p.locator('thead input').check(); const all = await p.locator('tbody tr').count(); await p.waitForSelector(`text=Selected: ${all}`); assert.equal(await p.locator('[role=search]').isVisible(), false);
  await p.getByRole('button', { name: 'Clear selection' }).click(); assert.equal(await p.locator('tbody input:checked').count(), 0); assert.ok(await p.locator('[role=search]').isVisible());
  await paid.first().locator('input').check(); const number = (await paid.first().locator('th a').textContent()).replace(/\D/g, ''); await p.getByLabel('New status').selectOption('processing'); await p.getByRole('button', { name: 'Change status' }).click();
  await p.locator('.fs-admin-modal .fs-admin-app__button--primary').click(); await p.waitForSelector('text=Orders changed: 1'); assert.deepEqual(last('PATCH', new RegExp(`/orders/${number}$`)).body, { status: 'processing' });
  const s = await open('support@demo.test'); await s.goto(`${s.store}/orders`); await s.waitForSelector('tbody tr'); assert.equal(await s.locator('.fs-admin-table__pick').count() > 0, await s.evaluate(() => Boolean(document.querySelector('thead input')))); assert.deepEqual(p.problems, []);
});
ui('products: the price is changed from the list as exact minor units, without touching anything else', async () => {
  const p = await open(); await p.goto(`${p.store}/products`); await p.waitForSelector('.fs-admin-products__quick'); await p.locator('.fs-admin-products__quick').first().click();
  await p.fill('.fs-admin-modal [data-field="price"] input', '12.35'); await p.locator('.fs-admin-modal .fs-admin-app__button--primary').click(); await p.waitForSelector('.fs-admin-modal', { state: 'detached' });
  const { body } = last('PATCH', /\/products\/[^/]+$/); assert.equal(body.price, 1235); assert.ok(Object.keys(body).every((k) => ['price', 'stock'].includes(k)));
  await p.locator('.fs-admin-app__toast').getByRole('button', { name: 'Undo' }).click(); await p.waitForSelector('text=Change undone'); assert.notEqual(last('PATCH', /\/products\/[^/]+$/).body.price, 1235);
});
ui('on a phone every row can still be selected at once, and the links of the overview are tall enough', async () => {
  const p = await open('merchant@demo.test', { width: 390 }); await p.goto(`${p.store}/orders`); await p.waitForSelector('tbody tr'); assert.ok(await p.getByText('Select all rows').isVisible());
  const box = await p.locator('thead label').boundingBox(); assert.ok(box.height >= 44 && box.x >= 0 && box.x + box.width <= 390, JSON.stringify(box));
  await p.goto(p.store); await p.waitForSelector('.fs-admin-stats__order'); for (const l of await p.locator('.fs-admin-stats__order').all()) assert.ok((await l.boundingBox()).height >= 44);
});
ui('the phone menu covers the page, and a wider window gives the page back', async () => {
  const p = await open('merchant@demo.test', { width: 390 }); await p.goto(p.store); await p.waitForSelector('.fs-admin-stats__today'); const inert = () => p.locator('#fs-admin-main').evaluate((m) => m.inert);
  await p.locator('.fs-admin-topbar__menu').click(); assert.equal(await inert(), true); await p.keyboard.press('Escape'); assert.equal(await inert(), false);
  await p.locator('.fs-admin-topbar__menu').click(); await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForFunction(() => !document.getElementById('fs-admin-main').inert);
});
ui('the overview opens with the figures of today, and the activity log groups its entries by day', async () => {
  const p = await open(); await p.goto(`${p.store}`); await p.waitForSelector('.fs-admin-stats__today'); assert.deepEqual(await p.locator('.fs-admin-stats__today dt').allInnerTexts(), ['Sales today', 'Orders today', 'Waiting for you']);
  await p.goto(`${p.store}/audit`); await p.waitForSelector('.fs-admin-main__log li'); const log = p.locator('.fs-admin-main__log'); assert.equal(await log.locator('h2').count(), await log.locator('ol').count());
  assert.equal(await log.locator('li time').count(), await log.locator('ol > li').count()); assert.deepEqual(p.problems, []);
});
ui('theme copies: every copy has its picture and its own colours, and the live one comes first', async () => {
  const p = await open(); await p.goto(`${p.store}/themes`); await p.waitForSelector('.fs-admin-theme-customizer__copy'); const all = p.locator('.fs-admin-theme-customizer__copy');
  assert.match(await all.first().getAttribute('class'), /--live/); assert.equal(await all.locator('.fs-admin-theme-customizer__thumb').count(), await all.count());
  assert.equal(await p.locator('.fs-admin-theme-customizer__copies .fs-admin-app__button--primary').count(), 1); assert.ok(await p.getByRole('img', { name: 'Colours of this copy' }).count() > 0); assert.deepEqual(p.problems, []);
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

ui('blog: an article is written as a draft, published from the form, found by its state, and deleted', async () => {
  const p = await open('designer@demo.test'); await p.goto(`${p.store}/blog`); const row = (name) => p.locator('tbody tr', { hasText: name });
  await row('Keeping coffee fresh').getByText('Published', { exact: true }).waitFor(); await p.click('.fs-admin-main__head a:has-text("Add article")'); await p.waitForSelector('form.fs-admin-form');
  await p.locator('input[type=text]').first().fill('A new one'); await p.click('button[type=submit]'); await row('A new one').getByText('Draft', { exact: true }).waitFor(); const { body } = last('POST', /articles/); assert.equal(body.status, 'draft'); assert.equal(Object.values(body.title).filter(Boolean)[0], 'A new one'); assert.ok(!('slug' in body));
  await row('A new one').locator('th a').click(); await p.locator('select:has(option[value=published])').selectOption('published'); await p.click('button[type=submit]'); await row('A new one').getByText('Published', { exact: true }).waitFor(); assert.equal(last('PATCH', /articles/).body.status, 'published');
  await p.locator('input[name=view-status][value=draft]').check(); await row('Gifts').waitFor(); await row('A new one').waitFor({ state: 'detached' }); assert.match(p.url(), /status=draft/);
  await row('Gifts').locator('button[aria-label^="Delete"]').click(); await p.click('.fs-admin-modal button:has-text("Delete")'); await row('Gifts').waitFor({ state: 'detached' }); assert.ok(!server.db.articles.some((a) => a.slug === 'gifts'));
  assert.deepEqual(p.problems, []);
});
ui('messages: opening one marks it read, its text is plain text, replies leave by mail or phone, and one can be deleted', async () => {
  const p = await open(); await p.goto(`${p.store}/messages`); const row = (name) => p.locator('tbody tr', { hasText: name });
  await row('نورة').getByText('Unread', { exact: true }).waitFor(); await row('نورة').locator('.fs-admin-table__link').click();
  assert.match(await p.locator('.fs-admin-modal a').getAttribute('href'), /^mailto:noura%40example\.com\?subject=/); await row('نورة').getByText('Read', { exact: true }).waitFor(); assert.deepEqual(last('PATCH', /messages/).body, { read: true });
  await p.click('.fs-admin-modal button:has-text("Keep unread")'); await row('نورة').getByText('Unread', { exact: true }).waitFor(); assert.deepEqual(last('PATCH', /messages/).body, { read: false });
  await row('Omar').locator('.fs-admin-table__link').click(); assert.equal(await p.locator('.fs-admin-modal a').getAttribute('href'), 'tel:+966500000009'); assert.equal(await p.locator('main img, .fs-admin-modal img').count(), 0); await p.keyboard.press('Escape');
  await row('Omar').locator('button[aria-label^="Delete"]').click(); await p.click('.fs-admin-modal button:has-text("Delete")'); await row('Omar').waitFor({ state: 'detached' }); assert.equal(server.db.messages.length, 1);
  assert.deepEqual(p.problems, []);
});
ui('subscribers: only people who are still subscribed are copied, and the picked ones can be deleted together', async () => {
  const p = await open(); await p.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base }); await p.goto(`${p.store}/subscribers`);
  await p.locator('thead input[type=checkbox]').check(); await p.click('button:has-text("Copy subscribed emails")'); await p.waitForSelector('.fs-admin-app__toast');
  assert.deepEqual((await p.evaluate(() => navigator.clipboard.readText())).split('\n'), ['noura@example.com', 'omar@example.com']);
  await p.locator('.fs-admin-filters--picked button:has-text("Delete")').click(); await p.click('.fs-admin-modal button:has-text("Delete")'); await p.waitForSelector('text=No subscribers yet'); assert.equal(server.db.newsletter.length, 0);
  assert.deepEqual(p.problems, []);
});

// Written out by hand on purpose: a table derived from permissions.js would agree with its mistakes.
const M = 'merchant'; const D = 'designer'; const S = 'support'; const O = 'owner';
const WHO = {
  '/': [M, D, S, O], '/stores': [M, D, S, O], '/stores/new': [O], '/platform/reviews': [O], '/platform/guard-log': [O],
  '/s/:sid': [M], '/s/:sid/products': [M], '/s/:sid/products/new': [M], '/s/:sid/products/:pid': [M], '/s/:sid/categories': [M],
  '/s/:sid/orders': [M, S], '/s/:sid/orders/:number': [M, S], '/s/:sid/customers': [M, S], '/s/:sid/subscribers': [M], '/s/:sid/messages': [M, S], '/s/:sid/coupons': [M], '/s/:sid/shipping': [M], '/s/:sid/payments': [M], '/s/:sid/reviews': [M],
  '/s/:sid/automation': [M], '/s/:sid/pages': [M, D], '/s/:sid/pages/:pid': [M, D], '/s/:sid/blog': [M, D], '/s/:sid/blog/:aid': [M, D], '/s/:sid/domains': [M], '/s/:sid/members': [M, O], '/s/:sid/audit': [M, O], '/s/:sid/settings': [M, O], '/s/:sid/themes': [M, D, O], '/s/:sid/themes/:cid': [M, D]
};
ui('every route x every role: allowed screens open, all others show the no-permission view and ask the server for nothing', async () => {
  const guarded = routes.filter((r) => !r.public).map((r) => r.path);
  assert.deepEqual(guarded.toSorted(), Object.keys(WHO).toSorted(), 'every route is listed here with its roles');
  assert.deepEqual(routes.filter((r) => r.public).map((r) => r.path), ['/login', '/invite']);
  const fill = { ':sid': server.store.id, '/products/:pid': `/products/${server.db.products[0].id}`, '/pages/:pid': `/pages/${server.db.pages[0].id}`, ':aid': server.db.articles[0].id, ':number': server.db.orders[0].number, ':cid': server.copies[0].id };
  for (const [role, user] of [[M, 'merchant@demo.test'], [D, 'designer@demo.test'], [S, 'support@demo.test'], [O, 'owner@fs.test']]) {
    const p = await open(user);
    for (const path of guarded) {
      const where = `${role} ${path}`; const url = Object.entries(fill).reduce((u, [k, v]) => u.replace(k, v), path); const from = server.log.length;
      await p.goto(base + url); await p.waitForSelector('.fs-admin-main__title, .fs-admin-theme-customizer');
      const refused = await p.locator('.fs-admin-main__title', { hasText: 'No access' }).count() > 0;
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
    for (const path of ['', '/orders', `/orders/${server.db.orders[2].number}`, '/products', `/products/${server.db.products[0].id}`, '/categories', '/customers', '/subscribers', '/messages', '/coupons', '/shipping', '/payments', '/reviews', '/pages', '/blog', '/domains', '/members', '/settings', '/audit', '/themes', `/themes/${server.copies[0].id}`]) {
      await p.goto(p.store + path); await p.waitForSelector('.fs-admin-main__data[data-fs-state=ready], .fs-admin-main__data[data-fs-state=empty], .fs-admin-form, [data-section]');
      assert.deepEqual(await lowContrast(p), [], `${colorScheme} ${path}`);
    }
    await p.goto(`${p.store}/coupons`); await p.click('.fs-admin-main__actions button'); await p.waitForSelector('.fs-admin-modal__box'); assert.deepEqual(await lowContrast(p), [], `${colorScheme} modal`);
    assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme), colorScheme);
    assert.deepEqual(p.problems, []);
  }
});

ui('colour scheme: chosen by keyboard, kept after a reload from the first paint, and back to the device', async () => {
  const p = await open(undefined, { width: 390 }); await p.waitForSelector('.fs-admin-topbar'); const bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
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
  await p.click('.fs-admin-main__actions button'); await p.fill('[data-field=email] input', 'new@demo.test'); await p.fill('[data-field=name] input', 'New Person'); await p.click('.fs-admin-modal button[type=submit]'); await confirmPassword(p);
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

ui('webhooks: add with plain event names, see the secret once, change it, resume and turn off', async () => {
  const p = await open(); await p.goto(`${p.store}/automation`);
  const panels = p.locator('.fs-admin-main__panel'); await panels.nth(1).waitFor(); assert.equal(await panels.count(), 2);
  await panels.nth(1).getByRole('button', { name: 'Resume sending' }).click(); await p.waitForFunction(() => !document.querySelector('.fs-admin-app__alert--danger')); assert.deepEqual(last('PATCH', /webhooks/).body, { status: 'active' });
  const box = p.locator('.fs-admin-modal__box');
  await p.getByRole('button', { name: 'Add webhook' }).click(); await box.getByLabel('Link').fill('http://x.example.com'); await box.locator('button[type=submit]').click();
  await box.getByText('Choose at least one event.').waitFor(); await box.getByLabel('An order is paid').check(); await box.locator('button[type=submit]').click(); await box.getByText('The link must start with https://.').first().waitFor();
  await box.getByLabel('Link').fill('https://x.example.com'); await box.locator('button[type=submit]').click(); await box.getByText('whsec_once').waitFor();
  assert.deepEqual(last('POST', /webhooks$/).body, { url: 'https://x.example.com', description: '', events: ['order.paid'] });
  await box.getByRole('button', { name: 'Close' }).click(); await panels.nth(2).waitFor(); assert.equal(await p.getByText('whsec_once').count(), 0);
  await panels.nth(2).getByRole('button', { name: 'Change secret' }).click(); await box.getByLabel('Stop the old secret now').check(); await box.getByRole('button', { name: 'Change secret' }).click(); await box.getByText('whsec_rotated').waitFor(); assert.deepEqual(last('POST', /rotate-secret$/).body, { expireOldNow: true });
  await box.getByRole('button', { name: 'Close' }).click(); await panels.nth(2).getByRole('button', { name: 'Turn off' }).click(); await box.getByRole('button', { name: 'Turn off' }).click(); await panels.nth(2).getByRole('button', { name: 'Turn on' }).waitFor();
  await panels.nth(2).getByRole('button', { name: 'Delete' }).click(); await box.getByRole('button', { name: 'Delete' }).click(); await p.waitForFunction(() => document.querySelectorAll('.fs-admin-main__panel').length === 2); assert.deepEqual(p.problems, []);
});
ui('deliveries: failures in plain words, detail as text, send one or all again within the filter', async () => {
  const p = await open(); await p.goto(`${p.store}/automation`); await p.getByRole('link', { name: '2', exact: true }).click(); await p.getByText('The receiving system answered with error 503').waitFor();
  const rows = p.locator('tbody tr'); assert.equal(await rows.count(), 2); assert.equal(await p.getByRole('tab', { selected: true }).innerText(), 'Deliveries');
  await rows.first().getByRole('button', { name: /^Details/ }).click(); const box = p.locator('.fs-admin-modal__box'); await box.getByText('<img src=x>').waitFor(); await box.getByRole('button', { name: 'Send again' }).click();
  await p.waitForFunction(() => document.querySelectorAll('tbody tr').length === 1);
  await p.getByRole('button', { name: 'Send all undelivered again' }).click(); await box.getByText('erp.example.com — All events').waitFor(); await box.getByRole('button', { name: 'Send all undelivered again' }).click(); await p.getByText('Events being sent again: 1').waitFor();
  assert.deepEqual(last('POST', /deliveries\/redrive$/).body, { channel: 'webhook', endpointId: server.db.webhooks[0].id });
  await p.getByRole('button', { name: 'Clear' }).click(); await p.waitForFunction(() => document.querySelectorAll('tbody tr').length === 5); assert.match(p.url(), /tab=deliveries/); assert.deepEqual(p.problems, []);
});
ui('text messages: says when they are not set up, needs a number, and unsaved choices are not lost', async () => {
  const p = await open(); await p.goto(`${p.store}/automation?tab=notifications`); await p.getByText('Text messages are not set up on the platform').waitFor();
  await p.getByLabel('A product is running low').check(); await p.locator('button[type=submit]').click(); await p.getByText('Enter the number that receives these messages.').first().waitFor();
  await p.getByRole('tab', { name: 'Webhooks' }).click(); const box = p.locator('.fs-admin-modal__box'); await box.waitFor(); await box.getByRole('button').nth(1).click();
  assert.equal(await p.getByRole('tab', { selected: true }).innerText(), 'Text messages');
  await p.locator('input[type=tel]').fill('0500000001'); await p.locator('button[type=submit]').click(); await p.getByText('Saved').first().waitFor();
  assert.deepEqual(last('PATCH', /notifications$/).body, { customerEvents: ['order.shipped'], merchantEvents: ['stock.low'], merchantPhone: '0500000001', lowStockThreshold: 5 });
  await p.getByRole('tab', { name: 'Webhooks' }).click(); await p.locator('.fs-admin-main__panel').first().waitFor(); assert.deepEqual(p.problems, []);
});

ui('photos are reduced in the browser before upload; SVG, animations, small files and photos that would grow stay as they are', async () => {
  const p = await open(); await p.goto(`${p.store}/products/${server.db.products[0].id}`); await p.waitForSelector('.fs-admin-uploader__input', { state: 'attached' });
  const out = await p.evaluate(async () => {
    const { shrinkImage, isAnimated } = await import('/assets/fs-admin/client/components/shrink.js');
    const paint = (w, h, type, noisy = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const left = (i / 4) % w < w / 2; d.data[i] = left ? 220 : 20; d.data[i + 2] = left ? 20 : 220; d.data[i + 1] = noisy * 90 * Math.random(); d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return new Promise((r) => { c.toBlob(r, type, 0.95); }); };
    const file = (b, name, type = b.type) => new File([b], name, { type });
    const look = async (f) => { const b = await createImageBitmap(f); const c = new OffscreenCanvas(b.width, b.height).getContext('2d'); c.drawImage(b, 0, 0); const at = (x, y) => { const q = c.getImageData(x, y, 1, 1).data; return q[0] > q[2] ? 'red' : 'blue'; }; return { size: [b.width, b.height], top: at(b.width >> 1, 9), bottom: at(b.width >> 1, b.height - 9), type: f.type, name: f.name }; };
    const jpeg = await paint(2400, 1200, 'image/jpeg');
    // EXIF orientation 6: the camera was held upright, so the picture must be turned a quarter clockwise.
    const exif = new Uint8Array([0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0]);
    const turned = file(new Blob([jpeg.slice(0, 2), exif, jpeg.slice(2)]), 'photo.JPG', 'image/jpeg');
    const big = file(jpeg, 'wide.jpg'); const small = file(await paint(60, 60, 'image/png'), 'logo.png');
    const svg = file(new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>', ' '.repeat(2e5)]), 'a.svg', 'image/svg+xml'); const gif = file(new Blob([new Uint8Array(2e5)]), 'a.gif', 'image/gif'); const broken = file(new Blob([new Uint8Array(2e5)]), 'b.jpg', 'image/jpeg');
    const webp = await shrinkImage(big); const png = new Uint8Array(await small.arrayBuffer());
    const actl = new Uint8Array([0, 0, 0, 8, 0x61, 0x63, 0x54, 0x4c, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0]); const apng = new Uint8Array(await new Blob([png.slice(0, 33), actl, png.slice(33)]).arrayBuffer());
    const vp8x = new Uint8Array(30); vp8x.set(new TextEncoder().encode('RIFF....WEBPVP8X')); const still = vp8x.slice(); vp8x[20] = 2;
    const bigApng = file(new Blob([apng, new Uint8Array(2e5)]), 'c.png', 'image/png');
    const real = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new Blob([new Uint8Array(9e6)], { type: 'image/webp' })); }; const grew = (await shrinkImage(big)) === big;
    HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new Blob(['x'], { type: 'image/png' })); }; const noWebp = (await shrinkImage(big)) === big; HTMLCanvasElement.prototype.toBlob = real;
    const dt = new DataTransfer(); dt.items.add(turned); const input = document.querySelector('.fs-admin-uploader__input'); input.files = dt.files; input.dispatchEvent(new Event('change'));
    return { wide: await look(webp), smaller: webp.size < big.size, turned: await look(await shrinkImage(turned)), kept: [await shrinkImage(svg) === svg, await shrinkImage(gif) === gif, await shrinkImage(small) === small, await shrinkImage(broken) === broken, await shrinkImage(bigApng) === bigApng, grew, noWebp], anim: [isAnimated(apng), isAnimated(png), isAnimated(vp8x), isAnimated(still), isAnimated(new TextEncoder().encode('....ftypavis....')), isAnimated(new TextEncoder().encode('....ftypavif....'))] };
  });
  assert.deepEqual(out.wide.size, [1600, 800]); assert.equal(out.wide.type, 'image/webp'); assert.equal(out.wide.name, 'wide.webp'); assert.ok(out.smaller);
  assert.deepEqual(out.turned, { size: [800, 1600], top: 'red', bottom: 'blue', type: 'image/webp', name: 'photo.webp' });
  assert.deepEqual(out.kept, Array(7).fill(true)); assert.deepEqual(out.anim, [true, false, true, false, true, false]);
  await p.getByText(/Reduced from [\d.,]+ [kM]B to [\d.,]+ [kM]B/).waitFor(); assert.equal([...server.uploads.values()].at(-1).type, 'image/webp'); assert.deepEqual(p.problems, []);
});

ui('product texts: one language on screen, both saved, and a problem in the hidden one is opened, named and spoken', async () => {
  const p = await open(); await p.goto(`${p.store}/products/${server.db.products[0].id}`);
  const ar = p.locator('[data-field="title"] input[lang=ar]'); const en = p.locator('[data-field="title"] input[lang=en]'); await ar.waitFor(); assert.equal(await en.isVisible(), false);
  const lang = (name) => p.locator('.fs-admin-form__foot').getByRole('radio', { name }).check();
  await ar.fill(''); await lang('English'); assert.equal(await ar.isVisible(), false); assert.equal(await p.locator('[data-field="title"] .fs-admin-field__required').isVisible(), false);
  await en.fill('Yirgacheffe'); await p.locator('button[type=submit]').click(); await ar.waitFor(); assert.ok(await ar.evaluate((x) => x === document.activeElement));
  assert.equal(await p.locator('[data-field="title"] .fs-admin-field__error').innerText(), 'Arabic: This field is required.'); assert.equal(await ar.getAttribute('aria-invalid'), 'true'); assert.equal(await en.getAttribute('aria-invalid'), null);
  await p.waitForFunction(() => document.getElementById('fs-admin-live')?.textContent === 'Now showing the texts in Arabic'); assert.ok(await p.getByRole('radio', { name: 'Arabic' }).isChecked());
  // The server can refuse the hidden language too.
  await ar.fill('يرغاشيفي'); await p.route('**/products/*', (r) => r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: { code: 'VALIDATION', message: 'x', fields: { 'seo.title.en': 'at most 70 characters' } } }) }), { times: 1 });
  await p.locator('button[type=submit]').click(); await p.getByText('English: At most 70 characters.').waitFor(); assert.ok(await p.locator('[data-field="seo.title"] input[lang=en]').isVisible());
  await p.locator('button[type=submit]').click(); await p.getByText('Product saved').first().waitFor(); assert.deepEqual(last('PATCH', /products\//).body.title, { ar: 'يرغاشيفي', en: 'Yirgacheffe' });
  await en.waitFor(); assert.equal(await en.inputValue(), 'Yirgacheffe'); assert.deepEqual(p.problems, []); // still English after saving
});
ui('theme copies: less used actions sit in a menu, and an unchanged live copy offers no Publish', async () => {
  const p = await open(); await p.goto(`${p.store}/themes`); const live = p.locator('.fs-admin-theme-customizer__copy--live'); await live.waitFor();
  assert.equal(await live.getByRole('button', { name: 'Apply to store', exact: true }).count(), 0); assert.ok(await p.getByRole('button', { name: 'Apply to store', exact: true }).count() > 0);
  const more = live.getByRole('button', { name: /^More options/ }); assert.equal(await live.getByRole('button', { name: 'Duplicate' }).count(), 0);
  await more.focus(); await p.keyboard.press('Enter'); await live.getByRole('button', { name: 'Schedule' }).waitFor(); assert.equal(await more.getAttribute('aria-expanded'), 'true'); assert.equal(await live.getByRole('button', { name: 'Delete' }).count(), 0);
  await p.keyboard.press('Escape'); assert.equal(await more.getAttribute('aria-expanded'), 'false'); assert.ok(await more.evaluate((x) => x === document.activeElement));
  await more.click(); await p.locator('h1').click(); assert.equal(await more.getAttribute('aria-expanded'), 'false');
  await more.click(); await live.getByRole('button', { name: 'Rename' }).click(); await p.locator('.fs-admin-modal__box input').fill('Main'); await p.locator('.fs-admin-modal__box button[type=submit]').click(); await p.getByText('Main').first().waitFor(); assert.deepEqual(p.problems, []);
});

ui('reduced motion stops every transition, and links, tabs and range options are at least 44px tall', async () => {
  const p = await open(); await p.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['', '/coupons', '/automation', '/themes', `/products/${server.db.products[0].id}`]) {
    await p.goto(p.store + path); await p.waitForSelector('.fs-admin-main__data[data-fs-state=ready], .fs-admin-form');
    const slow = await p.evaluate(() => [...document.querySelectorAll('body *')].flatMap((e) => [null, '::before', '::after'].flatMap((x) => { const s = getComputedStyle(e, x); return `${s.transitionDuration},${s.animationDuration}`.split(',').some((d) => parseFloat(d) > 0.001) ? [`${e.className} ${x || ''}`] : []; })));
    assert.deepEqual(slow, [], path);
    const low = await p.evaluate(() => [...document.querySelectorAll('.fs-admin-toolbar__option, .fs-admin-app__alert a, .fs-admin-main__fact a, [role=tab], .fs-admin-app__button')].filter((e) => e.offsetParent && (e.getBoundingClientRect().height < 44 || e.getBoundingClientRect().width < 44)).map((e) => `${e.className} ${e.textContent} ${e.getBoundingClientRect().height}`));
    assert.deepEqual(low, [], path);
  }
});
ui('the actions menu stays on the screen on a phone, in both directions', async () => {
  for (const lang of ['en', 'ar']) {
    const p = await open('merchant@demo.test', { lang, width: 390 }); await p.goto(`${p.store}/themes`); await p.waitForSelector('.fs-admin-toolbar__more');
    for (const more of await p.locator('.fs-admin-toolbar__more').all()) { await more.locator('button').first().click(); const b = await more.locator('ul').boundingBox(); assert.ok(b.x >= 0 && b.x + b.width <= 390, `${lang} ${JSON.stringify(b)}`); await p.keyboard.press('Escape'); }
    assert.ok(await p.locator('.fs-admin-toolbar__more').count() > 0);
  }
});

ui('quiet states and plain records: reviews, domains, activity log, order history and delivery days', async () => {
  const p = await open(); const { db } = server; const keep = { reviews: db.reviews.splice(0), domains: db.domains.splice(0) }; const order = db.orders[0]; const timeline = order.timeline; const method = db['shipping-methods'][0]; const days = [method.minDays, method.maxDays];
  try {
    db.reviews.push({ ...keep.reviews[0], status: 'approved' });
    await p.goto(`${p.store}/reviews`); await p.getByText('No reviews are waiting for your approval').waitFor(); assert.equal(await p.getByText('No matches').count(), 0);
    await p.getByRole('button', { name: 'All reviews' }).click(); await p.waitForSelector('tbody tr'); assert.equal(await p.locator('.fs-admin-filters select').inputValue(), '');
    await p.locator('.fs-admin-filters select').selectOption('rejected'); await p.getByRole('button', { name: 'Clear' }).waitFor();
    await p.goto(`${p.store}/domains`); await p.getByText('No connected domain').waitFor(); assert.equal(await p.getByRole('button', { name: 'Connect a domain' }).count(), 1);
    db.domains.push(...keep.domains); await p.reload(); await p.getByText('shop.example.com').first().waitFor(); assert.equal(await p.getByRole('button', { name: 'Connect a domain' }).count(), 1);
    order.timeline = [{ status: 'pending_payment', at: order.createdAt }, { status: 'pending_payment', at: order.createdAt, note: 'transfer_submitted' }, { status: 'pending_payment', at: order.createdAt }, { status: 'paid', at: order.createdAt, note: 'payment_confirmed' }];
    await p.goto(`${p.store}/orders/${order.number}`); await p.waitForSelector('.fs-admin-orders__timeline li'); assert.deepEqual(await p.locator('.fs-admin-orders__timeline strong').allInnerTexts(), ['Awaiting payment', 'Customer reported a transfer', 'Paid']);
    Object.assign(method, { minDays: 1, maxDays: 1 }); await p.goto(`${p.store}/shipping`); await p.waitForSelector('tbody tr'); assert.equal(await p.locator('tbody td[data-label="Delivery days"]').first().innerText(), '1');
    const names = await p.evaluate(async () => { const { subjectOf } = await import('/assets/fs-admin/client/screens/store-admin.js'); return [{ after: { themeId: 'aurora', version: '1.0.0', hash: 'x' } }, { before: { code: 'EID' } }, { after: { title: { ar: 'كوب', en: 'Mug' } } }, { after: { name: 'Eid', themeId: 'mono', version: '1.0.0' } }, { before: { price: 1 }, after: { price: 2 } }, {}].map(subjectOf); });
    assert.deepEqual(names, ['aurora 1.0.0', 'EID', 'Mug', 'Eid mono 1.0.0', null, null]); assert.deepEqual(p.problems, []);
  } finally { db.reviews.splice(0, db.reviews.length, ...keep.reviews); db.domains.splice(0, db.domains.length, ...keep.domains); order.timeline = timeline; [method.minDays, method.maxDays] = days; }
});

ui('login and invitations say only what is true: no unsaved changes, a dead link has no retry, a load error does not speak of saving', async () => {
  const c = await browser.newContext(); contexts.push(c); await c.addCookies([{ name: 'fs_admin_lang', value: 'en', url: base }]); const p = await c.newPage(); p.setDefaultTimeout(6000);
  await p.goto(`${base}/login`); await p.fill('input[type=email]', 'merchant@demo.test'); await p.fill('input[type=password]', 'wrong'); await p.click('button[type=submit]'); await p.waitForSelector('.fs-admin-form__summary [role=alert]'); assert.equal(await p.getByText('Unsaved').count(), 0);
  for (const status of [400, 404, 422]) {
    await p.route('**/auth/invite', (r) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ error: { code: 'VALIDATION', message: 'x', fields: { token: 'invalid' } } }) }), { times: 1 });
    await p.goto('about:blank'); await p.goto(`${base}/invite#bad`); await p.getByText('Ask the person who invited you for a new one.').waitFor(); assert.equal(await p.getByRole('button', { name: 'Try again' }).count(), 0); assert.equal(await p.getByRole('link', { name: 'Log in' }).count(), 1);
    const gap = await p.evaluate(() => document.querySelector('.fs-admin-app__alert').getBoundingClientRect().top - document.querySelector('h1').getBoundingClientRect().bottom); assert.ok(gap >= 12, String(gap));
  }
  await p.route('**/auth/invite', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x"}}' }), { times: 1 });
  await p.goto('about:blank'); await p.goto(`${base}/invite#later`); await p.getByRole('button', { name: 'Try again' }).waitFor(); await p.getByText('Something went wrong on our side. Try again.').waitFor(); assert.equal(await p.getByText('nothing was saved').count(), 0);
  const m = await open(); await m.goto(`${m.store}/nothing-here`); await m.getByRole('heading', { name: 'Page not found' }).waitFor(); assert.equal(await m.getByText('Page not found').count(), 1);
});

ui('a digital card is created together with its codes, and a short line is refused before anything is saved', async () => {
  const p = await open(); await p.goto(`${p.store}/products/new?type=card`);
  await p.locator('[data-field="title"] input').first().fill('IPTV'); await p.locator('[data-field="price"] input').fill('50');
  const box = p.locator('[data-field="codes"] textarea'); const before = server.db.products.length;
  await box.fill('u1 | p1 | s.com\nu2 | p2'); await p.click('button[type=submit]');
  assert.match(await p.locator('[data-field="codes"] .fs-admin-field__error').innerText(), /3 values.*: 2$/); assert.equal(server.db.products.length, before);
  await box.fill('u1 | p1 | s.com\nu2 | p2 | s.com'); assert.match(await p.locator('.fs-admin-main__facts').innerText(), /u1[\s\S]*p1[\s\S]*s\.com/);
  await p.click('button[type=submit]'); await p.waitForURL(/products\/(?!new)/);
  assert.deepEqual(last('PATCH', /inventory$/).body.codes, [{ username: 'u1', password: 'p1', server: 's.com' }, { username: 'u2', password: 'p2', server: 's.com' }]);
  assert.equal(last('POST', /products$/).body.type, 'digital');
  await p.goto(`${p.store}/products/new?type=card`); await p.locator('[data-field="digital.format"] select').selectOption('code');
  await p.locator('[data-field="title"] input').first().fill('Gift'); await p.locator('[data-field="price"] input').fill('5'); await box.fill('AAA\nBBB'); await p.click('button[type=submit]'); await p.waitForURL(/products\/(?!new)/);
  assert.deepEqual(last('PATCH', /inventory$/).body.codes, ['AAA', 'BBB']); assert.deepEqual(p.problems, []);
});
ui('store code: found below the designs, two editors, a refused line can be reached, and an old version opens', async () => {
  const p = await open('me@demo.test'); await p.goto(`${p.store}/themes`); assert.equal(await p.locator('[data-code]').count(), 0); await p.click('[data-codes] > summary'); await p.waitForSelector('[data-code="js"]');
  assert.equal(await p.locator('[data-code]').count(), 2);
  const css = p.locator('[data-code="css"] textarea'); assert.equal(await css.isVisible(), false); await p.click('[data-code="css"] > summary'); assert.equal(await css.isVisible(), true);
  await css.fill('.a{}\n.fs-product-card__price{display: none}'); await p.click('button:has-text("Save and publish")'); await confirmPassword(p);
  await p.click('[data-code="css"] button:has-text("Line 2")'); assert.match(await css.evaluate((e) => e.value.slice(e.selectionStart, e.selectionEnd)), /^\.fs-product-card__price/);
  await css.fill('.a{color:red}'); await css.press('Tab'); assert.match(await css.inputValue(), /  $/); await css.press('Escape'); await css.press('Tab'); assert.notEqual(await p.evaluate(() => document.activeElement.tagName), 'TEXTAREA');
  await p.click('[data-code="js"] > summary'); await p.click('[data-code="js"] .fs-admin-field__switch'); await p.click('button:has-text("Save and publish")'); await p.waitForSelector('summary:has-text("Earlier versions")');
  assert.equal(last('PUT', /code$/).body.jsOn, false);
  await p.click('summary:has-text("Earlier versions")'); await p.click('button:has-text("Open in the editor")'); await p.waitForFunction(() => /fs-hero__title/.test(document.querySelector('[data-code="css"] textarea').value)); assert.deepEqual(p.problems, []);
  await p.click('.fs-admin-sidebar__link[href$="/orders"]'); await p.waitForSelector('.fs-admin-modal'); await p.keyboard.press('Escape'); assert.match(p.url(), /themes$/, 'unsaved code asks first');
  const d = await open('designer@demo.test'); await d.goto(`${d.store}/themes`); await d.waitForSelector('.fs-admin-theme-customizer__copy'); assert.equal(await d.locator('[data-codes]').count(), 0);
  const m = await open(); await m.goto(`${m.store}/themes`); await m.click('[data-codes] > summary'); await m.waitForSelector('text=Only the platform owner can save it'); assert.equal(await m.locator('button:has-text("Save and publish")').isDisabled(), true);
});
ui('a sensitive change asks for the password: cancel changes nothing, a wrong one is explained, the right one finishes the same request', async () => {
  const p = await open(); await p.goto(`${p.store}/members`); const sent = () => server.log.filter((x) => x.method === 'POST' && /members$/.test(x.path)).length;
  await p.click('.fs-admin-main__actions button'); await p.fill('[data-field=email] input', 'guarded@demo.test'); await p.click('.fs-admin-modal button[type=submit]'); await p.waitForSelector('text=Confirm your password');
  await p.keyboard.press('Escape'); await p.waitForSelector('text=Nothing was changed'); assert.equal(await p.inputValue('[data-field=email] input'), 'guarded@demo.test'); assert.ok(!server.db.invites.some((x) => x.email === 'guarded@demo.test'));
  const before = sent(); await p.click('.fs-admin-modal button[type=submit]'); await confirmPassword(p, 'nope'); await p.waitForSelector('text=Your current password is not correct'); await confirmPassword(p); await p.waitForSelector('.fs-admin-modal .fs-admin-main__code');
  assert.equal(sent(), before + 2); assert.equal(server.db.invites.filter((x) => x.email === 'guarded@demo.test').length, 1); server.db.invites.splice(0);
  assert.deepEqual(p.problems, []);
});
for (const [lang, width] of [['en', 1280], ['ar', 390]]) ui(`change password from the menu, ${lang} ${width}`, async () => {
  const p = await open('support@demo.test', { lang, width }); const word = (await import(`../i18n/${lang}.json`, { with: { type: 'json' } })).default; const NEW = 'a-new-long-password';
  if (width < 1100) await p.click('.fs-admin-topbar__menu'); const b = p.locator(`.fs-admin-sidebar button[aria-label="${word['password.change']}"]`); await p.waitForSelector('.fs-admin-main__title'); await p.waitForLoadState('networkidle'); const box = await b.boundingBox(); assert.ok(box.width >= 44 && box.height >= 44, JSON.stringify(box)); await b.click();
  const [now, next] = [p.locator('.fs-admin-modal [data-field=current] input'), p.locator('.fs-admin-modal [data-field=password] input')], go = p.locator('.fs-admin-modal button[type=submit]');
  await now.fill('wrong-one'); await next.fill('short'); await go.click(); await p.waitForSelector(`text=${word['invite.short']}`); await next.fill('something-long-enough'); await go.click(); await p.waitForSelector(`text=${word['error.WRONG_PASSWORD']}`);
  await now.fill('fs-dev-password'); await next.fill(NEW); await go.click(); await p.waitForSelector(`text=${word['password.changed']}`); assert.equal(await p.locator('.fs-admin-modal').count(), 0); assert.equal(last('POST', /auth\/password$/).body.password, NEW);
  server.passwords.clear(); assert.deepEqual(p.problems, []);
});
