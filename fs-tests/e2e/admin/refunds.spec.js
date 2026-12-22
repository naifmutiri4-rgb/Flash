// A refund the gateway has not paid out yet: nobody may read "refunded" before the money has gone back.
import { test, expect, SHOPS, adminText as a } from '../support/test.js';
import { ADMIN, STAFF, adminLogin, btn, dialog, loaded, openStore, toast } from '../support/admin.js';
import { sql } from '../support/api.js';
import * as gateway from '../support/gateway.js';
import * as s from '../support/shop.js';

/** The gateway refuses every refund of this order's payment. */
async function breakGateway(id) {
  const [{ provider_ref: ref }] = await sql('SELECT provider_ref FROM payments WHERE order_id = $1', [id]);
  gateway.down(ref);
  return ref;
}
/** Every automatic attempt really runs and really fails; only the hours of waiting between them are skipped. */
async function giveUp(id) {
  await expect.poll(async () => {
    const [r] = await sql('SELECT status FROM refunds WHERE order_id = $1', [id]);
    if (r.status === 'pending') await sql("UPDATE refunds SET next_attempt_at = now() WHERE order_id = $1 AND status = 'pending'", [id]);
    return r.status;
  }, { timeout: 45_000, intervals: [500] }).toBe('failed');
}

for (const [name, shop] of Object.entries({ ar: SHOPS.ar, en: SHOPS.demoEn })) {
  test(`refund, ${name}: in progress, then failed, then sent again and done`, async ({ page, another }) => {
  test.setTimeout(120_000);
    const visitor = await another();
    await s.login(visitor, shop);
    await s.visit(visitor, shop, '/p/home-organising-guide');
    await s.addToCart(visitor);
    await s.openCart(visitor);
    await s.toCheckout(visitor);
    await s.placeOrder(visitor);
    await s.pay(visitor, 'paid');
    const number = s.orderNumber(visitor);
    const [{ id }] = await sql("SELECT o.id FROM orders o JOIN stores t ON t.id = o.store_id WHERE t.slug = 'demo' AND o.number = $1", [number]);
    const ref = await breakGateway(id);

    await adminLogin(page, STAFF.merchant);
    const sid = await openStore(page, /./);
    await page.goto(`${ADMIN}/s/${sid}/orders/${number}`);
    await loaded(page);
    await btn(page, 'refund.open').click();
    await btn(dialog(page), 'refund.confirm').click();
    await expect(page.locator('.fs-admin-modal')).toHaveCount(0);

    const status = page.locator('.fs-admin-orders__status');
    const says = async (key) => {
      await visitor.reload();
      await s.ready(visitor);
      await expect(s.paymentStatus(visitor)).toContainText(shop.t(`core.payment.status.${key}`));
      await s.visit(visitor, shop, '/orders');
      await expect(visitor.locator('.fs-order-history')).toContainText(shop.t(key === 'refunded' ? 'core.order.status.refunded' : `core.payment.status.${key}`));
      await s.visit(visitor, shop, `/order/${number}`);
    };
    await expect(status).toContainText(a('payStatus.refund_pending'));
    await expect(status).not.toContainText(a('status.refunded'));
    await expect(btn(page, 'refund.open')).toHaveCount(0);
    await expect(btn(page, 'refund.retry')).toHaveCount(0); // it is still being tried
    await says('refund_pending');

    await giveUp(id);
    await page.reload();
    await loaded(page);
    await expect(status).toContainText(a('payStatus.refund_failed'));
    await expect(page.locator('#fs-admin-main')).toContainText(a('refund.failedText'));
    await says('refund_failed');

    gateway.up(ref);
    await btn(page, 'refund.retry').click();
    await toast(page, 'refund.retried');
    await expect(status).toContainText(a('status.refunded'));
    await expect(btn(page, 'refund.retry')).toHaveCount(0);
    await says('refunded');
    expect(await sql('SELECT status FROM refunds WHERE order_id = $1', [id])).toEqual([{ status: 'succeeded' }]); // the same refund, not a second one
    // Eight attempts, then the merchant's: one refund id, which is the gateway's idempotency key, and one amount, the whole order.
    const calls = gateway.calls(ref);
    expect(calls.map((c) => c.ok)).toEqual([...Array(8).fill(false), true]);
    const [{ total, currency, refund }] = await sql('SELECT o.total::int AS total, o.currency, r.id AS refund FROM orders o JOIN refunds r ON r.order_id = o.id WHERE o.id = $1', [id]);
    for (const c of calls) expect({ refundId: c.refundId, amount: c.amount }).toEqual({ refundId: refund, amount: { amount: total, currency } });
  });
}

test('support sees a failed refund but cannot send it again', async ({ page, another }) => {
  test.setTimeout(120_000);
  const visitor = await another();
  await s.login(visitor, SHOPS.ar);
  await s.visit(visitor, SHOPS.ar, '/p/home-organising-guide');
  await s.addToCart(visitor);
  await s.openCart(visitor);
  await s.toCheckout(visitor);
  await s.placeOrder(visitor);
  await s.pay(visitor, 'paid');
  const number = s.orderNumber(visitor);
  const [{ id }] = await sql("SELECT o.id FROM orders o JOIN stores t ON t.id = o.store_id WHERE t.slug = 'demo' AND o.number = $1", [number]);
  await breakGateway(id);
  const merchant = await another();
  await adminLogin(merchant, STAFF.merchant);
  const sid = await openStore(merchant, /./);
  await merchant.goto(`${ADMIN}/s/${sid}/orders/${number}`);
  await loaded(merchant);
  await btn(merchant, 'refund.open').click();
  await btn(dialog(merchant), 'refund.confirm').click();
  await expect(merchant.locator('.fs-admin-modal')).toHaveCount(0);
  await giveUp(id);
  await adminLogin(page, STAFF.support);
  await page.goto(`${ADMIN}/s/${sid}/orders/${number}`);
  await loaded(page);
  await expect(page.locator('.fs-admin-orders__status')).toContainText(a('payStatus.refund_failed'));
  await expect(btn(page, 'refund.retry')).toHaveCount(0);
});
