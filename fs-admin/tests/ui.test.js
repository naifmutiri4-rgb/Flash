// The dashboard in a real browser against the mock API. Skipped, with the reason shown, when Chromium cannot start.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createMock } from './mock/server.js';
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

async function open(user = 'merchant@demo.test', { lang = 'en', width = 1280 } = {}) {
  const c = await browser.newContext({ viewport: { width, height: 900 } });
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
