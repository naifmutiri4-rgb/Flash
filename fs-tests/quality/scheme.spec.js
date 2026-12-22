// Light and dark: the choice of the reader wins, otherwise the device decides, before the first paint.
import { test, expect, SCHEMES } from './lib/fixtures.js';

const dark = (page) => page.evaluate(() => { const [r, g, b] = [document.body, document.documentElement].map((e) => getComputedStyle(e).backgroundColor).find((c) => c !== 'rgba(0, 0, 0, 0)').match(/[\d.]+/g).map(Number); return (r + g + b) / 3 < 100; });
for (const device of SCHEMES) for (const own of [null, ...SCHEMES]) {
  const want = (own ?? device) === 'dark';
  test(`platform page: device ${device}, choice ${own ?? 'none'}`, async ({ openPlatform }) => { expect(await dark(await openPlatform('/', { width: '1280', scheme: own, colorScheme: device }))).toBe(want); });
  if (own) test(`dashboard: device ${device}, choice ${own}`, async ({ openAdmin }) => { expect(await dark(await openAdmin('dashboard', { locale: 'ar', width: '1280', scheme: own, colorScheme: device }))).toBe(want); });
}
