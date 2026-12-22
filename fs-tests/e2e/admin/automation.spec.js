// A merchant connects their own system: the message really arrives, its signature checks out, and one that failed can be sent again.
import crypto from 'node:crypto';
import http from 'node:http';
import { test, expect, SHOPS, adminText as a } from '../support/test.js';
import { ADMIN, STAFF, adminLogin, btn, dialog, field, openStore, toast } from '../support/admin.js';
import { sql } from '../support/api.js';
import * as s from '../support/shop.js';

test.describe.configure({ mode: 'serial' });
const shop = SHOPS.demoEn;

/** The merchant's system. It keeps the messages about one customer, because other tests sell in the same store meanwhile. `answer` is the status it gives to those. */
async function receiver() {
  const got = [];
  const it = { got, answer: 200, customer: null };
  const server = http.createServer((req, res) => {
    const parts = [];
    req.on('data', (d) => parts.push(d));
    req.on('end', () => {
      const raw = Buffer.concat(parts);
      const mine = Boolean(it.customer) && raw.includes(it.customer);
      if (mine) got.push({ method: req.method, path: req.url, headers: req.headers, raw });
      res.writeHead(mine ? it.answer : 200).end();
    });
  });
  await new Promise((ok) => { server.listen(0, '127.0.0.1', ok); });
  it.url = `http://127.0.0.1:${server.address().port}/orders-in`;
  it.close = () => new Promise((ok) => { server.close(ok); server.closeAllConnections(); });
  return it;
}
/** The check from fs-server/README.md, written out here on its own: which of the message's signatures this secret made. */
function signedBy(message, secret) {
  const [t, ...v1] = message.headers['x-fs-signature'].split(',').map((x) => x.split('=')[1]);
  expect(Math.abs(Date.now() / 1000 - Number(t))).toBeLessThan(300);
  const mine = crypto.createHmac('sha256', secret).update(`${t}.`).update(message.raw).digest('hex');
  return { count: v1.length, ok: v1.includes(mine) };
}
async function buy(page) {
  await s.visit(page, shop, '/p/home-organising-guide');
  await s.addToCart(page);
  await s.openCart(page);
  await s.toCheckout(page);
  await s.placeOrder(page);
  await s.pay(page, 'paid');
  return s.orderNumber(page);
}
const secretIn = async (page) => {
  await expect(dialog(page)).toContainText(a('webhook.secretOnce'));
  const secret = (await dialog(page).locator('.fs-admin-main__code').innerText()).match(/whsec_[\w-]+/)[0];
  await page.keyboard.press('Escape');
  await expect(page.locator('.fs-admin-modal')).toHaveCount(0);
  return secret;
};

let system;
test.beforeAll(async () => { system = await receiver(); });
test.afterAll(async () => { await system.close(); });

test('webhook: added, delivered with a valid signature, failed, sent again, secret changed, deleted', async ({ page, another }) => {
  test.setTimeout(180_000);
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  const open = (tab = '') => page.goto(`${ADMIN}/s/${sid}/automation${tab && `?tab=${tab}`}`);
  await open();
  await btn(page, 'webhook.add').first().click();
  await field(dialog(page), 'webhook.url').fill(system.url);
  await dialog(page).getByLabel(a('webhook.description')).fill('Accounting');
  await btn(dialog(page), 'webhook.add').click();
  await expect(dialog(page)).toContainText(a('webhook.noEvents'));
  await dialog(page).getByLabel(a('event.order.paid'), { exact: true }).check();
  await btn(dialog(page), 'webhook.add').click();
  const secret = await secretIn(page);
  const card = page.locator('.fs-admin-main__panel').filter({ hasText: system.url });
  await expect(card).toContainText('Accounting');
  await page.reload();
  await expect(card).toBeVisible();
  expect(await page.content()).not.toContain(secret); // shown that once only
  expect(JSON.stringify(await sql("SELECT to_jsonb(w) AS w FROM webhook_endpoints w"))).not.toContain(secret);

  const visitor = await another();
  const phone = await s.login(visitor, shop);
  [{ id: system.customer }] = await sql("SELECT c.id FROM customers c JOIN stores t ON t.id = c.store_id WHERE t.slug = 'demo' AND c.phone = $1", [phone.e164]);
  const first = await buy(visitor);
  await expect.poll(() => system.got.length, { timeout: 20_000 }).toBe(1);
  const [message] = system.got;
  expect([message.method, message.path, message.headers['x-fs-event'], message.headers['content-type']]).toEqual(['POST', '/orders-in', 'order.paid', 'application/json']);
  expect(signedBy(message, secret)).toEqual({ count: 1, ok: true });
  expect(signedBy({ ...message, raw: Buffer.concat([message.raw, Buffer.from(' ')]) }, secret).ok).toBe(false); // the check can fail
  const body = JSON.parse(message.raw);
  expect(body).toMatchObject({ id: message.headers['idempotency-key'], type: 'order.paid', storeId: sid });
  expect(JSON.stringify(body.data)).toContain(first);
  expect(message.raw.toString()).not.toContain(phone.e164.slice(-9)); // no personal data leaves with it

  const state = async (m) => (await sql('SELECT status FROM deliveries WHERE event_id = $1', [m.headers['idempotency-key']])).map((x) => x.status);
  await expect.poll(() => state(message)).toEqual(['succeeded']);
  const rows = page.locator('tbody tr').filter({ hasText: a('event.order.paid') });
  await open('deliveries&status=succeeded');
  await expect(rows.first()).toContainText(a('status.succeeded'));
  await expect(rows.getByRole('button', { name: new RegExp(a('delivery.again')) })).toHaveCount(0);

  system.answer = 400; // refused for good: no automatic retry
  const second = await buy(visitor);
  await expect.poll(() => system.got.length, { timeout: 20_000 }).toBe(2);
  await expect.poll(() => state(system.got[1])).toEqual(['dead']);
  await open('deliveries&status=dead');
  const failed = rows;
  await expect(failed).toHaveCount(1);
  await expect(failed).toContainText(a('status.dead'));
  await expect(failed).toContainText(a('delivery.error.http', { status: '400' }));
  await failed.getByRole('button', { name: new RegExp(a('delivery.details')) }).click();
  await expect(dialog(page).locator('pre')).toContainText(second);
  system.answer = 204;
  await btn(dialog(page), 'delivery.again').click();
  await toast(page, 'delivery.queued');
  await expect.poll(() => system.got.length, { timeout: 20_000 }).toBe(3);
  expect(system.got[2].headers['idempotency-key']).toBe(system.got[1].headers['idempotency-key']);
  expect(system.got[2].raw.equals(system.got[1].raw)).toBe(true);
  expect(signedBy(system.got[2], secret).ok).toBe(true);
  await expect.poll(() => state(system.got[1])).toEqual(['succeeded']);
  await page.reload();
  await expect(page.locator('#fs-admin-main')).toContainText(a('state.noMatch'));

  // A new secret; for a day both sign, so the merchant's system can change over without losing a message.
  await open();
  await btn(card, 'webhook.rotate').click();
  await btn(dialog(page), 'webhook.rotate').click();
  const fresh = await secretIn(page);
  expect(fresh).not.toBe(secret);
  await expect(card).toContainText(a('webhook.oldSecret'));
  await buy(visitor);
  await expect.poll(() => system.got.length, { timeout: 20_000 }).toBe(4);
  expect(signedBy(system.got[3], fresh)).toEqual({ count: 2, ok: true });
  expect(signedBy(system.got[3], secret)).toEqual({ count: 2, ok: true });

  await btn(card, 'action.delete').click();
  await btn(dialog(page), 'action.delete').click();
  await toast(page, 'delete.done');
  await expect(card).toHaveCount(0);
  await buy(visitor);
  await page.waitForTimeout(3000); // three rounds of the jobs
  expect(system.got).toHaveLength(4);
});

test('a link into the private network is refused', async ({ page, watch }) => {
  watch.allow('POST', /^\/api\/admin\/v1\/stores\/[^/]+\/webhooks$/, 400); // the refusal itself
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  await page.goto(`${ADMIN}/s/${sid}/automation`);
  for (const url of ['https://169.254.169.254/latest', 'https://10.0.0.1/x', 'http://example.com/x']) {
    await btn(page, 'webhook.add').first().click();
    await field(dialog(page), 'webhook.url').fill(url);
    await dialog(page).getByLabel(a('event.order.paid'), { exact: true }).check();
    await btn(dialog(page), 'webhook.add').click();
    await expect(dialog(page).locator('[aria-invalid="true"]').first(), url).toBeVisible();
    await expect(dialog(page)).not.toContainText(a('webhook.secretOnce'));
    await btn(dialog(page), 'action.cancel').click();
    await btn(dialog(page), 'unsaved.leave').click();
    await expect(page.locator('.fs-admin-modal')).toHaveCount(0);
  }
  expect(await sql("SELECT count(*)::int AS n FROM webhook_endpoints WHERE url LIKE '%169.254%' OR url LIKE '%10.0.0.1%' OR url LIKE '%example.com%'")).toEqual([{ n: 0 }]);
});

test('text messages: a number is needed first; the choices are kept', async ({ page }) => {
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  await page.goto(`${ADMIN}/s/${sid}/automation?tab=notifications`);
  const mine = page.getByRole('group', { name: a('notify.merchantEvents') });
  const choice = mine.getByRole('checkbox').first();
  await choice.check();
  await btn(page, 'action.save').click();
  await expect(page.locator('#fs-admin-main')).toContainText(a('notify.phoneNeeded'));
  await field(page, 'notify.phone').fill('0500000009');
  await btn(page, 'action.save').click();
  await toast(page, 'state.saved');
  await page.reload();
  await expect(choice).toBeChecked();
  await expect(field(page, 'notify.phone')).toHaveValue(/500000009$/);
  await choice.uncheck();
  await btn(page, 'action.save').click();
  await toast(page, 'state.saved');
});

for (const role of ['designer', 'support']) test(`${role} has no automation`, async ({ page, watch }) => {
  await adminLogin(page, STAFF[role]);
  const sid = await openStore(page, /./);
  await expect(page.locator('#fs-admin-sidebar').getByRole('link', { name: a('nav.automation') })).toHaveCount(0);
  watch.allow('GET', /\/webhooks$/, 403);
  expect(await page.evaluate(async (url) => (await fetch(url)).status, `/api/admin/v1/stores/${sid}/webhooks`)).toBe(403);
});
