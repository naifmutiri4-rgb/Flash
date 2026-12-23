import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers.js';

let t, shop, other;
before(async () => { t = await boot(); shop = t.shop(); other = t.shop('atlas'); });
after(() => t?.close());
const get = async (client, q, headers) => { const r = await client.get(`/products?pageSize=50&${q}`, { headers }); assert.equal(r.status, 200, r.text); return r.body; };
const bounds = (list) => { const all = list.items.map((p) => p.price.amount); return { min: Math.min(...all), max: Math.max(...all) }; };
const amounts = (range) => ({ min: range.min.amount, max: range.max.amount });

test('listing: the price range covers every filter except the price itself', async () => {
  const all = await get(shop, 'priceRange=1');
  assert.deepEqual(amounts(all.priceRange), bounds(all));
  assert.equal(all.priceRange.min.currency, all.items[0].price.currency);
  const { min, max } = bounds(all);
  assert.ok(max > min);
  const cheap = await get(shop, `priceRange=1&maxPrice=${min}`);
  assert.ok(cheap.total > 0 && cheap.total < all.total, 'the price filter still narrows the list');
  assert.equal(cheap.total, cheap.items.length);
  assert.deepEqual(cheap.priceRange, all.priceRange, 'and leaves the ends of the slider where they were');
  const digital = await get(shop, 'priceRange=1&type=digital');
  assert.deepEqual(amounts(digital.priceRange), bounds(digital));
});

test('listing: no range unless asked for, null when nothing matches, and never another store', async () => {
  assert.equal('priceRange' in await get(shop, ''), false);
  assert.equal((await get(shop, 'priceRange=1&q=zzzzqqqq')).priceRange, null);
  const mine = await get(other, 'priceRange=1');
  assert.deepEqual(amounts(mine.priceRange), bounds(mine));
  assert.equal(mine.priceRange.min.currency, 'USD');
});

test('listing: the range is in the currency the shopper sees', async () => {
  const list = await t.app.services.catalog.listProducts(t.demo.id, { priceRange: true, pageSize: 50 }, { locale: 'en', currency: 'KWD' });
  assert.equal(list.priceRange.max.currency, 'KWD');
  assert.deepEqual(amounts(list.priceRange), bounds(list));
});
