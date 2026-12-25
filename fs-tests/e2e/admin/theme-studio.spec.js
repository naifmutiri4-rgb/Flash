// Theme copy -> customise -> warning -> preview -> publish -> the store changes -> return to the earlier design; then a real scheduled campaign.
import { test, expect, SHOPS, adminText as a } from '../support/test.js';
import { STAFF, adminLogin, btn, dialog, more, openStore, toast } from '../support/admin.js';
import { ADMIN } from '../support/admin.js';
import { sql } from '../support/api.js';
import * as s from '../support/shop.js';

test.describe.configure({ mode: 'serial' });
const shop = SHOPS.ar;
/** Readable on the store's own background, whether the theme is dark or light: [button, text on it, text nobody can read on it]. */
const PALETTE = { dark: ['#f0b3e0', '#1a0512', '#e8a3d0'], light: ['#7a1f5c', '#ffffff', '#8a2f6c'] };
const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
let RGB;

/** The face of a button: a plain colour, or the first layer of a painted one (both ends of that layer must agree). */
const face = (button) => button.evaluate((n) => {
  const { backgroundColor, backgroundImage } = getComputedStyle(n);
  const layer = /^linear-gradient\(((?:[^()]|\([^()]*\))*)\)/.exec(backgroundImage)?.[1];
  return layer ? [...new Set(layer.match(/(?:rgba?|color|oklab|oklch)\([^()]*\)/g))].join(' ') : backgroundColor;
});

/** What a visitor sees: section order, and the colour the browser really paints the main button with. */
async function look(page) {
  await s.visit(page, shop, '/');
  const order = await page.locator('#fs-main [data-fs-slot="home.main"] > section, #fs-main .fs-layout__slot > section').evaluateAll((l) => l.map((n) => n.querySelector('h1,h2')?.textContent.trim() || n.className));
  await s.visit(page, shop, '/p/table-lamp');
  const button = page.locator('form[data-fs-form="cart.add"] [type="submit"]').first();
  return { order, colour: await face(button) };
}
/** Everything a rollback must not touch, for the shoppers of this file and of the seed (other files keep selling meanwhile). */
const business = (phones) => sql(`
  WITH c AS (SELECT * FROM customers WHERE phone = ANY($1))
  SELECT (SELECT count(*) FROM c)::int AS customers, (SELECT md5(string_agg(c::text, '|' ORDER BY id)) FROM c) AS customer_rows,
    (SELECT count(*) FROM orders WHERE customer_id IN (SELECT id FROM c))::int AS orders,
    (SELECT md5(string_agg(o::text, '|' ORDER BY id)) FROM orders o WHERE customer_id IN (SELECT id FROM c)) AS order_rows,
    (SELECT count(*) FROM subscriptions WHERE customer_id IN (SELECT id FROM c))::int AS subscriptions,
    (SELECT md5(string_agg(x::text, '|' ORDER BY id)) FROM subscriptions x WHERE customer_id IN (SELECT id FROM c)) AS subscription_rows`, [phones]);

const copyCard = (page, name) => page.locator('.fs-admin-theme-customizer__copy').filter({ hasText: name });
const saved = (page) => expect(page.locator('.fs-admin-theme-customizer__status')).toHaveAttribute('data-state', 'saved');
const themes = async (page, sid, tab = '') => { await page.goto(`${ADMIN}/s/${sid}/themes${tab && `?tab=${tab}`}`); };

let before; let after;

test('duplicate, customise, warn, preview, publish; then return to the earlier design', async ({ page, another }) => {
  test.setTimeout(120_000);
  const visitor = await another();
  before = await look(visitor);
  expect(before.order.length).toBeGreaterThan(4);

  // A shopper with an order and a plan, bought before the design changes.
  const phone = await s.login(visitor, shop);
  await s.visit(visitor, shop, '/p/fitness-plan');
  await s.addToCart(visitor);
  await s.openCart(visitor);
  await s.toCheckout(visitor);
  await s.placeOrder(visitor);
  await s.pay(visitor, 'paid');
  const phones = [phone.e164, '+966500000001', '+966500000002'];

  await adminLogin(page, STAFF.designer);
  const sid = await openStore(page, /./);
  await themes(page, sid);
  // Nothing new to publish on the live design, so it is not offered there.
  const live = page.locator('.fs-admin-theme-customizer__copy--live');
  await expect(live).toHaveCount(1);
  await expect(btn(live, 'publish.now')).toHaveCount(0);
  await more(live, 'action.duplicate');
  await dialog(page).getByLabel(a('studio.copyName')).fill('E2E copy');
  await btn(dialog(page), 'action.duplicate').click();
  await toast(page, 'studio.duplicated');
  await copyCard(page, 'E2E copy').getByRole('link', { name: a('studio.customize') }).click();
  await page.waitForURL(/\/themes\/[0-9a-f-]+$/);

  // Section order.
  const rows = page.locator('[data-section]');
  const ids = () => rows.evaluateAll((l) => l.map((n) => n.dataset.section));
  await expect(rows).toHaveCount(before.order.length); // the same sections visitors see: every theme ships its FAQ filled in
  const first = await ids();
  await rows.nth(3).locator('[data-act="up"]').click();
  const swapped = [...first]; [swapped[2], swapped[3]] = [swapped[3], swapped[2]];
  expect(await ids()).toEqual(swapped);
  await saved(page);

  // Colours, with a warning when text cannot be read, and the offered repair.
  await page.getByRole('tab', { name: a('studio.design') }).click();
  const primary = page.getByLabel('Primary (buttons and links)', { exact: true });
  const onPrimary = page.getByLabel('Text on primary', { exact: true });
  const warning = page.locator('.fs-admin-theme-customizer__contrast [role="status"], .fs-admin-theme-customizer__contrast .fs-admin-app__alert--warning').first();
  const ground = await page.getByLabel('Store background', { exact: true }).inputValue();
  const [COLOUR, readable, unreadable] = PALETTE[[1, 3, 5].reduce((n, i) => n + parseInt(ground.slice(i, i + 2), 16), 0) < 384 ? 'dark' : 'light'];
  RGB = rgb(COLOUR);
  await primary.fill(COLOUR);
  await onPrimary.fill(readable);
  await expect(warning).toHaveCount(0);
  await onPrimary.fill(unreadable);
  await expect(warning).toBeVisible();
  await expect(warning).toContainText(/Text on primary/);
  await saved(page); // a warning, not a block
  await btn(page, 'publish.now').click();
  await expect(dialog(page)).toContainText(/hard to read/);
  await btn(dialog(page), 'action.cancel').click();
  await btn(warning, 'contrast.fix').first().click();
  await expect(warning).toHaveCount(0);
  await onPrimary.fill(readable);
  await saved(page);

  // Preview shows the draft; the public store does not.
  const frame = page.frameLocator('.fs-admin-theme-customizer__frame:not([data-pending])');
  await expect.poll(() => frame.locator('html').evaluate(() => getComputedStyle(document.querySelector('[data-fs-theme]')).getPropertyValue('--fs-custom-color-primary').trim().toLowerCase())).toBe(COLOUR);
  expect(await look(visitor)).toEqual(before);

  const rowsBefore = await business(phones);
  expect(rowsBefore[0].orders).toBeGreaterThan(1);
  expect(rowsBefore[0].subscriptions).toBeGreaterThan(0);
  await btn(page, 'publish.now').click();
  await btn(dialog(page), 'publish.now').click();
  await toast(page, 'publish.done');
  after = await look(visitor);
  expect(after.colour).toBe(RGB);
  const expected = [...before.order]; [expected[2], expected[3]] = [expected[3], expected[2]];
  expect(after.order).toEqual(expected);
  expect(await business(phones)).toEqual(rowsBefore);

  // Back to the design before it.
  await expect(page).toHaveURL(/tab=history/);
  await btn(page, 'rollback.action').first().click();
  await btn(dialog(page), 'rollback.action').click();
  await toast(page, 'rollback.done');
  expect(await look(visitor)).toEqual(before);
  expect(await business(phones)).toEqual(rowsBefore);
  await s.visit(visitor, shop, '/subscriptions');
  await expect(visitor.locator('[data-fs-subscription]')).toHaveCount(1);
});

test('a scheduled campaign starts by itself and the earlier design returns by itself', async ({ page, another }) => {
  test.setTimeout(300_000);
  const visitor = await another();
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  await themes(page, sid);
  await expect(btn(copyCard(page, 'E2E copy'), 'publish.now')).toBeVisible();
  await more(copyCard(page, 'E2E copy'), 'publish.schedule');
  const box = dialog(page);
  // Local wall time with minute precision, as a person would pick it.
  const local = (ms) => page.evaluate((t) => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }, ms);
  const minute = 60_000;
  const start = Math.ceil((Date.now() + 5000) / minute) * minute;

  await box.getByLabel(a('schedule.at')).fill(await local(start - 10 * minute));
  await btn(box, 'schedule.save').click();
  await expect(box).toContainText(a('schedule.past'));
  await box.getByLabel(a('schedule.at')).fill(await local(start));
  await box.getByLabel(a('schedule.returns')).check();
  await box.getByLabel(a('schedule.revertAt')).fill(await local(start));
  await btn(box, 'schedule.save').click();
  await expect(box).toContainText(a('schedule.order'));
  await box.getByLabel(a('schedule.revertAt')).fill(await local(start + minute));
  await btn(box, 'schedule.save').click();
  await toast(page, 'schedule.saved');

  const colour = async () => { await s.visit(visitor, shop, '/p/table-lamp'); return face(visitor.locator('form[data-fs-form="cart.add"] [type="submit"]').first()); };
  if (Date.now() < start - 1000) expect(await colour()).toBe(before.colour);
  await expect.poll(colour, { timeout: start - Date.now() + 20_000, intervals: [1000] }).toBe(RGB);
  expect(Date.now()).toBeGreaterThanOrEqual(start);
  await expect.poll(colour, { timeout: start + minute - Date.now() + 20_000, intervals: [1000] }).toBe(before.colour);
  expect(Date.now()).toBeGreaterThanOrEqual(start + minute);
  expect(await look(visitor)).toEqual(before);
});

test('a copy of another theme can be made from the market and deleted', async ({ page }) => {
  await adminLogin(page, STAFF.designer);
  const sid = await openStore(page, /./);
  await themes(page, sid, 'market');
  await btn(page, 'studio.useTheme').last().click();
  await dialog(page).getByLabel(a('studio.copyName')).fill('Market copy');
  await btn(dialog(page), 'studio.createCopy').click();
  await page.waitForURL(/\/themes\/[0-9a-f-]+$/);
  await expect(page.locator('[data-section]').first()).toBeVisible();
  await themes(page, sid);
  await more(copyCard(page, 'Market copy'), 'action.delete');
  await btn(dialog(page), 'action.delete').click();
  await toast(page, 'studio.deleted');
  await expect(copyCard(page, 'Market copy')).toHaveCount(0);
});
