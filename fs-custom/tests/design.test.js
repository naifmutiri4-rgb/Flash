/** Layout decisions that hold the design together; each one fixed a visible fault. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { category, context, product } from './helpers.js';
import { productCard } from '../products/product-card.js';
import { productOptions } from '../products/product-options.js';
import { testimonials } from '../marketing/testimonials.js';
import { rating } from '../extensions/rating.js';
import { filters } from '../extensions/filters.js';
import { reviews } from '../extensions/reviews.js';
import { productLayout } from '../products/product-layout.js';

const css = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('product card: the heart is outside the button row and comes after the title link and the button', () => {
  const out = String(productCard({ product: product() }, context()));
  const row = out.match(/<div class="fs-product-card__actions">([\s\S]*?)<\/div>/)[1];
  assert.doesNotMatch(row, /fs-wishlist/);
  assert.ok(out.indexOf('fs-product-card__link') < out.indexOf('fs-product-card__actions'));
  assert.ok(out.indexOf('fs-product-card__actions') < out.indexOf('fs-wishlist--toggle'));
  assert.doesNotMatch(String(productCard({ product: product(), showWishlist: false }, context())), /fs-wishlist/);
});

test('rating: compact draws one star and keeps the full sentence for screen readers', () => {
  const stars = (html) => String(html).match(/<svg/g).length;
  assert.equal(stars(rating({ average: 4.5, count: 3 }, context())), 5);
  const compact = rating({ average: 4.5, count: 3, compact: true }, context());
  assert.equal(stars(compact), 1);
  assert.match(String(compact), /fs-app__sr">[^<]*4\.5/);
});

test('booking: one heading per day, the day in every choice, and later days behind one switch', () => {
  const slots = (days) => Array.from({ length: days * 2 }, (_, i) => ({ id: `s${i}`, startsAt: `2026-03-${String(10 + (i >> 1)).padStart(2, '0')}T${i % 2 ? '12' : '09'}:00:00Z`, remaining: 1 }));
  const render = (days) => String(productOptions({ product: product({ type: 'booking', bookingSlots: slots(days) }) }, context()));
  const few = render(5);
  assert.equal(few.match(/fs-product-options__day"/g).length, 5);
  assert.equal(few.match(/name="bookingSlotId"/g).length, 10);
  assert.equal(few.match(/fs-app__sr">[^<]+<\/span><span class="fs-product-options__time/g).length, 10);
  assert.doesNotMatch(few, /<details/);
  const many = render(9);
  assert.equal(many.split('<details')[0].match(/fs-product-options__day"/g).length, 4);
  assert.equal(many.match(/name="bookingSlotId"/g).length, 18);
});

test('testimonials: three stand in a grid, more become one labelled row that the keyboard can scroll', () => {
  const items = (n) => Array.from({ length: n }, (_, i) => ({ quote: `Q${i}`, name: `N${i}`, rating: 5 }));
  assert.match(String(testimonials({ items: items(3) }, context())), /<ul class="fs-testimonials__list">/);
  const row = String(testimonials({ items: items(5), label: 'Reviews' }, context()));
  assert.match(row, /data-fs-viewport tabindex="0" role="group" aria-label="Reviews"/);
  assert.equal(row.match(/class="fs-testimonials__item"/g).length, 5);
});

test('entrances only move things: nothing readable starts transparent, and reduced motion gets none of it', () => {
  const home = css('home/home.css');
  assert.match(home, /@keyframes fs-custom-settle \{ from \{ transform: [^}]+\} \}/);
  const outside = home.slice(0, home.indexOf('@media (prefers-reduced-motion: no-preference)'));
  assert.doesNotMatch(outside, /animation: fs-custom-settle/);
});

test('filters: type and section are radios under the old field names, and the chosen value is marked', () => {
  const at = (values) => String(filters({ values, categories: [category], action: '/products' }, context()));
  const radios = (out, name) => [...out.matchAll(/<input[^>]*>/g)].map((m) => m[0]).filter((x) => x.includes('type="radio"') && x.includes(`name="${name}"`));
  const plain = at({});
  assert.equal(radios(plain, 'type').length, 6);
  assert.equal(radios(plain, 'category').length, 2);
  for (const name of ['type', 'category']) assert.equal(radios(plain, name).filter((x) => / checked/.test(x)).length, 1);
  const picked = radios(at({ type: 'digital', category: category.slug }), 'type').filter((x) => / checked/.test(x));
  assert.equal(picked.length, 1);
  assert.match(picked[0], /value="digital"/);
  assert.equal(radios(String(filters({ values: {}, categories: [category], lockCategory: true }, context())), 'category').length, 0);
});

test('reviews: the round picture holds the first letter of the name, hidden from screen readers, or an icon without a name', () => {
  const out = (review) => String(reviews({ items: [{ id: 'r', rating: 5, body: 'x', ...review }] }, context()));
  assert.match(out({ name: 'نورة' }), /fs-reviews__avatar" aria-hidden="true">ن</);
  assert.match(out({}), /fs-reviews__avatar" aria-hidden="true"><span [^>]*class="fs-icon/);
});

test('product page: the buy block is pinned inside its own column', () => {
  assert.match(String(productLayout({ product: product() }, context())), /fs-product-layout__side"><div class="fs-product-layout__details">/);
});

test('product page: details and reviews are two tabs made of links, except in the themes with their own page', () => {
  const item = product({ description: '<p>x</p>', rating: { average: 4, count: 7 } });
  const page = (theme) => String(productLayout({ product: item, reviews: reviews({ items: [{ id: 'r', name: 'A', rating: 5, body: 'x' }] }, context()) }, { ...context(), theme: { id: theme } }));
  const tabbed = page('pulse');
  assert.match(tabbed, /<a class="fs-product-layout__tab" href="#fs-details">/);
  assert.match(tabbed, /<a class="fs-product-layout__tab" href="#fs-reviews">[^<]+<bdi class="fs-product-layout__tab-count">7</);
  assert.match(tabbed, /id="fs-details"[\s\S]*id="fs-reviews"/);
  assert.doesNotMatch(page('oasis'), /fs-product-layout__tab/);
});
