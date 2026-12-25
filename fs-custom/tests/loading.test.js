import test from 'node:test';
import assert from 'node:assert/strict';
import { pageSkeleton, shapeOf } from '../loading/skeletons.js';
import { initPicture } from '../client/pictures.js';
import { defaults, mergeSchema } from '../schema/engine.js';
import { productCard } from '../index.js';
import { THEMES as themes, base, context, json, product } from './helpers.js';

const settingsOf = (id) => defaults(mergeSchema(base, json(`fs-themes/${id}/theme.schema.json`)));
const ctxOf = (id, more = {}) => context('ar', { theme: { id, settings: settingsOf(id) }, ...more });
const draw = (path, ctx) => String(pageSkeleton(path, ctx) ?? '');

test('every page has its own shape; forms and unknown addresses keep the spinner', () => {
  const expected = { '/': 'home', '/products': 'list', '/products/': 'list', '/c/عطور': 'list', '/search': 'list', '/p/x': 'product', '/blog': 'posts', '/blog/a': 'article', '/pages/about': 'article', '/cart': 'rows', '/order/7': 'rows', '/account/addresses': 'rows', '/login': null, '/register': null, '/checkout': null, '/nowhere/else': null };
  for (const [path, shape] of Object.entries(expected)) assert.equal(shapeOf(path), shape, path);
  assert.equal(pageSkeleton('/checkout', ctxOf('lapis')), null);
});

test('in every theme the waiting card has the edges and template of the real card', () => {
  const look = (markup) => /class="(fs-product-card(?: [^"]*)?)"/.exec(markup)[1].split(' ').filter((c) => !/--(physical|sale)$/.test(c)).sort();
  for (const id of themes) {
    const ctx = ctxOf(id);
    assert.deepEqual(look(draw('/products', ctx)), look(String(productCard({ product: product(), open: true }, ctx))), id);
  }
});

test('a skeleton holds no words, links, pictures or controls, and no two themes with different looks share one', () => {
  for (const id of themes) for (const path of ['/', '/products', '/p/x', '/blog', '/pages/a', '/cart']) {
    const markup = draw(path, ctxOf(id));
    assert.doesNotMatch(markup, /<(a|button|img|input|h\d|ul|li)\b|\sid=|undefined|\[object/, `${id} ${path}`);
    assert.equal(markup.replace(/<[^>]*>/g, '').trim(), '', `${id} ${path}`);
  }
  assert.ok(new Set(themes.map((id) => draw('/', ctxOf(id)))).size >= 8);
});

test('the home page follows the sections the merchant put first, and stops at three', () => {
  const at = (outline, theme) => draw('/', { ...ctxOf('aurora', { outline }), ...theme });
  const tiles = at([{ type: 'category-grid', columns: 5 }, { type: 'product-grid', columns: 3 }, { type: 'faq' }, { type: 'hero' }]);
  assert.match(tiles, /fs-category-grid--cols-5[\s\S]*fs-section__grid--cols-3/);
  assert.doesNotMatch(tiles, /fs-hero/);
  assert.match(at([]), /fs-hero[\s\S]*fs-product-card/);
  assert.doesNotMatch(at([{ type: 'hero', layout: 'center', image: false }], { theme: { id: 'aurora', settings: {} } }), /fs-hero__media/);
});

test('a picture is marked only while it is on its way, and a failed one is let go too', () => {
  const box = new Map(); const on = new Map();
  const img = (complete) => ({
    complete, parentElement: { setAttribute: (k, v) => box.set(k, v), removeAttribute: (k) => box.delete(k) },
    addEventListener: (k, f) => on.set(k, f), removeEventListener: (k) => on.delete(k),
  });
  assert.equal(initPicture(img(true)), undefined); assert.equal(box.size, 0);
  for (const end of ['load', 'error']) {
    initPicture(img(false)); assert.ok(box.has('data-fs-loading'));
    on.get(end)(); assert.equal(box.size, 0); assert.equal(on.size, 0);
  }
  initPicture(img(false))(); assert.equal(box.size + on.size, 0);
});
