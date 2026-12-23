/** The small pure parts behind the listing's fields: price slider, search highlight, split price. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { handlesFor } from '../client/price-slider.js';
import { splitMatch } from '../client/search.js';
import { moneyParts } from '../client/money-parts.js';
import { filters, sliderBounds } from '../extensions/filters.js';
import { rating } from '../extensions/rating.js';
import { context } from './helpers.js';

const range = (min, max, currency = 'SAR') => ({ min: { amount: min, currency }, max: { amount: max, currency } });

test('price slider: ends are whole units that hold every price, in any currency, and a flat price list has no slider', () => {
  assert.deepEqual(sliderBounds(range(6950, 21910)), { min: 65, max: 220, step: 5 });
  assert.deepEqual(sliderBounds(range(6950, 9910)), { min: 69, max: 100, step: 1 });
  assert.deepEqual(sliderBounds(range(5700, 17900, 'KWD')), { min: 5, max: 18, step: 1 });
  assert.equal(sliderBounds(range(5000, 5000)), null);
  assert.equal(sliderBounds(null), null);
});

test('price slider: the handles have no name, so only the two fields are sent, and it stays hidden without a script', () => {
  const out = String(filters({ priceRange: range(6900, 21900) }, context()));
  const slider = out.match(/<div class="fs-filters__slider"[\s\S]*?<\/p><\/div>/)[0];
  assert.match(slider, /data-fs-price-slider[^>]* hidden/);
  assert.equal(slider.match(/type="range"/g).length, 2);
  assert.doesNotMatch(slider, / name=/);
  assert.match(out, /name="minPrice"[\s\S]*name="maxPrice"/);
  assert.doesNotMatch(String(filters({}, context())), /type="range"/);
});

test('price slider: typed values place the handles, odd ones fall back to the ends', () => {
  const at = { min: 10, max: 100 };
  assert.deepEqual(handlesFor('', '', at), { low: 10, high: 100 });
  assert.deepEqual(handlesFor('20', '50.5', at), { low: 20, high: 50.5 });
  assert.deepEqual(handlesFor('5', '900', at), { low: 10, high: 100 });
  assert.deepEqual(handlesFor('80', '40', at), { low: 80, high: 80 });
  assert.deepEqual(handlesFor('x', undefined, at), { low: 10, high: 100 });
});

test('search: the typed words are marked whatever their case or Arabic spelling, and the text itself never changes', () => {
  assert.deepEqual(splitMatch('Sada speaker', 'sada'), [{ text: 'Sada', hit: true }, { text: ' speaker', hit: false }]);
  assert.deepEqual(splitMatch('حقيبة أنيقة', 'حقيبه انيق').filter((p) => p.hit).map((p) => p.text), ['حقيبة', 'أنيق']);
  for (const [text, q] of [['<b>x</b>', 'b'], ['Café', 'cafe'], ['A', ''], ['ab', 'abcdef']]) assert.equal(splitMatch(text, q).map((p) => p.text).join(''), text);
});

test('price: number and currency part without losing a letter', () => {
  for (const text of ['SAR\u00a0449.00', '\u200f449.00\u00a0ر.س.\u200f', '1,234.5 KWD', '٤٤٩ ر.س']) {
    const { before, number, after } = moneyParts(text);
    assert.equal(before + number + after, text);
    assert.match(number, /^[\d٠-٩].*[\d٠-٩]$/);
  }
  assert.equal(moneyParts('free'), null);
});

test('rating: every score has its word, for the eye and for screen readers', () => {
  const out = String(rating({ mode: 'input' }, context()));
  assert.equal(out.match(/fs-rating__word"/g).length, 5);
  assert.doesNotMatch(out, /custom\.reviews/);
});
