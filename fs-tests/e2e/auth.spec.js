import { test, expect, SHOPS } from './support/test.js';
import * as s from './support/shop.js';

const VERIFY = /\/api\/v1\/auth\/otp\/verify$/;
const wrong = (code) => String((Number(code) + 1) % 1e6).padStart(6, '0');
const codeInput = (page) => page.locator('[data-fs-form="auth.verify"] [name="code"]');
const codeError = (page) => page.locator('[data-fs-form="auth.verify"] .fs-app__field-error');
async function type(page, code) {
  const answered = page.waitForResponse((r) => VERIFY.test(new URL(r.url()).pathname));
  await codeInput(page).fill(code);
  return (await answered).status();
}

for (const [name, shop] of Object.entries({ ar: SHOPS.ar, en: SHOPS.en })) {
  test(`wrong code, ${name}: explained, then the right one still works`, async ({ page, watch }) => {
    watch.allow('POST', VERIFY, 400, 401, 422);
    await s.visit(page, shop, '/login');
    await s.requestCode(page, s.newPhone(shop));
    const code = (await page.locator('.fs-otp__dev bdi').innerText()).trim();
    expect(await type(page, wrong(code))).toBeGreaterThanOrEqual(400);
    await expect(codeError(page)).toBeVisible();
    if (name === 'ar') await expect(codeError(page)).toHaveText(/[\u0600-\u06ff]/);
    await expect(codeInput(page)).toBeFocused();
    await expect(codeInput(page)).toHaveValue('');
    expect(await type(page, code)).toBe(200);
    await s.registerStep(page);
    await expect(page).toHaveURL(/\/account$/);
  });
}

test('lockout: after five wrong codes the right one is refused; a new code works', async ({ page, watch }) => {
  watch.allow('POST', VERIFY, 400, 401, 422, 429);
  const shop = SHOPS.ar;
  await page.clock.install();
  await s.visit(page, shop, '/login');
  await s.requestCode(page, s.newPhone(shop));
  const code = (await page.locator('.fs-otp__dev bdi').innerText()).trim();
  for (let i = 0; i < 5; i++) { expect(await type(page, wrong(code))).toBeGreaterThanOrEqual(400); await expect(codeInput(page)).toBeEnabled(); }
  expect(await type(page, code)).toBeGreaterThanOrEqual(400);
  await expect(page.locator('[data-fs-form="auth.verify"]')).toBeVisible();

  const resend = page.locator('[data-fs-action="auth.resend"]');
  await expect(resend).toBeHidden(); // one message a minute
  await page.clock.runFor(61_000);
  await resend.click();
  await expect(page.locator('.fs-otp__dev bdi')).not.toHaveText(code);
  await s.enterCode(page);
  await s.registerStep(page);
  await expect(page).toHaveURL(/\/account$/);
});

test('login returns to the page that asked for it', async ({ page }) => {
  const shop = SHOPS.ar;
  await page.goto(`${shop.origin}/orders`);
  await expect(page).toHaveURL(/\/login\?redirect=/);
  await s.ready(page);
  await s.requestCode(page, s.newPhone(shop));
  await s.enterCode(page);
  await s.registerStep(page);
  await expect(page).toHaveURL(`${shop.origin}/orders`);
});

for (const target of ['https://evil.example/x', '//evil.example/x', '/\\evil.example', '/%5Cevil.example', '/\t/evil.example', 'javascript:alert(1)', 'http:evil.example']) {
  test(`open redirect refused: ${JSON.stringify(target)}`, async ({ page, watch }) => {
    if (target === '/%5Cevil.example') watch.allow('GET', /^\/%5Cevil\.example$/i, 404); // a page of this shop that does not exist
    const shop = SHOPS.ar;
    const asked = [];
    page.on('request', (r) => { if (r.isNavigationRequest()) asked.push(new URL(r.url()).hostname); });
    await s.login(page, shop, s.newPhone(shop), { redirect: target });
    expect(new URL(page.url()).origin).toBe(shop.origin);
    // Someone already signed in goes through the same check on the server.
    await page.goto(`${shop.origin}/login?redirect=${encodeURIComponent(target)}`);
    expect(new URL(page.url()).origin).toBe(shop.origin);
    expect(asked.filter((h) => h !== 'demo.localhost')).toEqual([]);
  });
}

test('log out closes the account pages', async ({ page }) => {
  const shop = SHOPS.ar;
  await s.login(page, shop);
  await s.visit(page, shop, '/account');
  await page.locator('[data-fs-action="auth.logout"]:visible').first().click();
  await page.waitForURL(`${shop.origin}/`);
  await page.goto(`${shop.origin}/account`);
  await expect(page).toHaveURL(/\/login/);
});
