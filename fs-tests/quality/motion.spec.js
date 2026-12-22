// prefers-reduced-motion: reduce. Nothing moves for longer than 10ms, sliders wait for the reader; and the opposite check, that a slider can be paused.
import { test, expect, storefront, storefrontStates, THEMES, none } from './lib/fixtures.js';

const byId = (id) => [...storefront, ...storefrontStates].find((r) => r.id === id);
const moving = (page) => page.evaluate(() => {
  const ms = (v) => Math.max(0, ...v.split(',').map((x) => parseFloat(x) * (x.trim().endsWith('ms') ? 1 : 1000)));
  const out = new Set(); const name = (e, p) => `${e.localName}.${[...e.classList].slice(0, 2).join('.')}${p ?? ''}`;
  for (const el of document.querySelectorAll('body, body *')) for (const pseudo of [null, '::before', '::after']) {
    const s = getComputedStyle(el, pseudo);
    if (pseudo && (s.content === 'none' || s.content === 'normal')) continue;
    if (s.animationName !== 'none' && ms(s.animationDuration) > 10) out.add(`animation ${s.animationName} ${s.animationDuration} on ${name(el, pseudo)}`);
    if (s.transitionProperty !== 'none' && ms(s.transitionDuration) > 10) out.add(`transition ${s.transitionDuration} on ${name(el, pseudo)}`);
    if (!pseudo && s.scrollBehavior === 'smooth') out.add(`smooth scrolling on ${name(el)}`);
  }
  for (const a of document.getAnimations()) { const t = a.effect?.getComputedTiming(); if (a.playState === 'running' && t && (t.duration > 10 || t.iterations === Infinity)) out.add(`running ${a.animationName ?? a.transitionProperty ?? 'script animation'} ${t.duration}ms on ${name(a.effect.target)}`); }
  return [...out];
});
const PAGES = ['home', 'home-every-section', 'products', 'product-options', 'cart-guest', 'checkout-customer', 'order-paid', 'account', 'login', 'toast-added', 'confirm-dialog', 'drawer-open'];
for (const theme of THEMES) for (const id of PAGES) test(`reduced motion ${theme} ${id}`, async ({ open }) => {
  const page = await open(byId(id), { theme, locale: 'ar', width: '390' });
  const found = new Set(await moving(page));
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  for (const x of await moving(page)) found.add(x);
  none([...found], `motion left with prefers-reduced-motion on ${id}`);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-fs-animate]')].filter((e) => Number(getComputedStyle(e).opacity) < 1 || e.dataset.fsAnimate === 'wait').length);
  expect(hidden, 'content waiting for an animation').toBe(0);
});
for (const id of ['login', 'dashboard', 'products', 'customizer', 'settings']) test(`reduced motion admin ${id}`, async ({ openAdmin }) => none(await moving(await openAdmin(id, { locale: 'ar', width: '1280' })), `motion left in admin ${id}`));

const position = (page) => page.locator('.fs-slider [data-fs-viewport]').first().evaluate((v) => Math.round(v.scrollLeft));
for (const theme of THEMES) {
  test(`slider does not start by itself with reduced motion: ${theme}`, async ({ open }) => {
    const page = await open(byId('home-every-section'), { theme, locale: 'ar', width: '1280' });
    await page.locator('.fs-slider').first().scrollIntoViewIfNeeded();
    const before = await position(page);
    await page.waitForTimeout(6_000); // interval of the fixture is 4s
    expect(await position(page)).toBe(before);
  });
  test(`slider plays without the preference, and its pause button stops it: ${theme}`, async ({ open }) => {
    const page = await open(byId('home-every-section'), { theme, locale: 'ar', width: '1280', reducedMotion: 'no-preference' });
    const slider = page.locator('.fs-slider').first();
    await slider.scrollIntoViewIfNeeded();
    await page.mouse.move(2, 2);
    const before = await position(page);
    await expect.poll(() => position(page), { timeout: 12_000 }).not.toBe(before);
    const pause = slider.locator('[data-fs-pause], [data-fs-play], [aria-pressed], [data-fs-toggle]').first();
    await expect(pause).toBeVisible();
    await pause.click();
    await page.evaluate(() => document.activeElement.blur()); // focus inside pauses too; the button alone must be enough
    await page.mouse.move(2, 2);
    await page.waitForTimeout(1_200);
    const still = await position(page);
    await page.waitForTimeout(6_000);
    expect(await position(page)).toBe(still);
  });
}
