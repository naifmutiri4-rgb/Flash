import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../index.js';
import { html, SafeHtml } from '../../fs-core/shared/html.js';
import { classesOf } from '../../fs-guards/registry.js';
import { richText } from '../shared/rich-text.js';
import { category, context, image, plan, product, read, withVariants } from './helpers.js';
import { cssFiles } from '../css.js';

const kids = { children: html`<p>x</p>` };
const go = { label: 'Go', url: '/x' };
/** Ready props of every registered component. */
const samples = {
  hero: { title: 'T', text: 'x', image, primary: go, secondary: go, points: ['a'] }, section: { title: 'T', action: go, ...kids }, sectionTitle: { title: 'T', action: go },
  slider: { label: 'S', slides: [{ image, title: 'A', ...go }, { image, title: 'B' }], autoplay: true, interval: 6 }, carousel: { label: 'C', items: [html`<p>1</p>`, html`<p>2</p>`] }, customSection: { title: 'T', body: '**b**', image, action: go },
  card: { title: 'T', text: 'x', href: '/x', image }, productCard: { product: product() }, productImage: { image }, productGallery: { images: [image, image], title: 'T' }, productLayout: { product: withVariants() },
  productDescription: { html: '<p>x</p>' }, productOptions: { product: withVariants() }, categoryCard: { category }, categoryGrid: { categories: [category] },
  planCard: { plan: plan('a') }, planComparison: { plans: [plan('a'), plan('b', ['One', 'Two'])] }, platformCard: { name: 'N', url: '/x' }, platformLogo: { name: 'N', logo: image },
  banner: { title: 'T', image, action: go }, promoBanner: { text: 'T', code: 'SAVE', action: go }, testimonials: { items: [{ name: 'N', quote: 'Q', rating: 4 }] }, faq: { items: [{ question: 'Q', answer: 'A' }] },
  features: { items: [{ icon: 'truck', title: 'T', text: 'x' }] }, landing: { title: 'T', points: ['a'], action: go, image, products: [product()] },
  buttonStyle: { label: 'B' }, badge: { label: 'B' }, icon: { name: 'check' }, typography: { text: 'T' }, background: kids, gradient: kids, animation: kids, transition: kids, hover: kids, shadow: kids, border: kids,
  search: { value: 'x' }, filters: { values: {}, categories: [category], action: '/search', total: 2 }, wishlist: { mode: 'toggle', productId: 'p1', title: 'T', active: true }, reviews: { items: [{ id: 'r', name: 'N', rating: 5, body: 'B', createdAt: '2026-01-01T00:00:00Z' }], productSlug: 'lamp', canReview: true }, rating: { average: 4.5, count: 2 },
};
const nameOf = (cls) => cls.slice(3).replace(/-(\w)/g, (_, c) => c.toUpperCase());
const registered = [...classesOf('custom'), ...classesOf('custom-extension')];

function audit(out, label) {
  assert.ok(out instanceof SafeHtml, label);
  const s = String(out);
  for (const [tag] of s.matchAll(/<[a-z][^>]*>/gi)) {
    const names = tag.replace(/"[^"]*"/g, '""');
    assert.doesNotMatch(names, /\s(?:style|on[a-z]+)\s*=/i, `${label}: ${tag}`);
    if (/^<img\b/.test(tag)) { assert.match(tag, /\swidth="\d+"/, label); assert.match(tag, /\sheight="\d+"/, label); assert.match(tag, /\salt="/, label); }
  }
  assert.doesNotMatch(s, /<script|undefined|\[object|NaN|custom\.[a-z]+\.[a-z]/, label);
  const ids = [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${label}: duplicate ids ${ids}`);
  return s;
}

test('index.js covers exactly the 41 registered classes', () => {
  assert.equal(registered.length, 41);
  assert.deepEqual(registered.map(nameOf).sort(), Object.keys(samples).sort());
  for (const cls of registered) assert.equal(typeof C[nameOf(cls)], 'function', cls);
});

for (const cls of registered) {
  test(`${cls}: four states, ar and en, no inline style or handlers`, () => {
    const name = nameOf(cls);
    for (const locale of ['ar', 'en']) {
      const ctx = context(locale);
      const root = (s) => s.match(/^\s*<[a-z0-9]+[^>]*>/)?.[0] ?? '';
      const states = { ready: samples[name], loading: { ...samples[name], state: 'loading' }, error: { ...samples[name], state: 'error' }, empty: { ...samples[name], state: 'empty' } };
      for (const [state, props] of Object.entries(states)) {
        const s = audit(C[name](props, ctx), `${name}/${state}/${locale}`);
        assert.match(root(s), new RegExp(`class="${cls}[ "]`), `${name}/${state}: root class`);
        assert.match(root(s), new RegExp(`data-fs-state="${state}"`), `${name}/${state}: root state`);
      }
      // States other than ready must not need data.
      for (const state of ['loading', 'error', 'empty']) audit(C[name]({ state }, ctx), `${name}/${state} without data`);
    }
  });
}

test('every registered class is styled', () => {
  const css = cssFiles.map((f) => read(f.file)).join('\n');
  for (const cls of registered) assert.match(css, new RegExp(`\\.${cls}(?![a-z0-9])`), cls);
});

test('untrusted text is escaped and unsafe links are neutralised', () => {
  const evil = '"><img src=x onerror=alert(1)>';
  const ctx = context('en');
  const p = { ...withVariants(), title: evil, badge: evil, plan: { interval: 'month', intervalCount: 1, features: [evil] } };
  const outputs = [
    C.productCard({ product: p }, ctx), C.planCard({ plan: { ...p, type: 'subscription' } }, ctx), C.productLayout({ product: { ...p, description: '' } }, ctx), C.hero({ title: evil, text: evil, primary: { label: evil, url: 'javascript:alert(1)' } }, ctx),
    C.promoBanner({ text: evil, code: evil, action: { label: evil, url: 'data:text/html,x' } }, ctx), C.reviews({ items: [{ id: 'r', name: evil, body: evil, rating: 5 }] }, ctx), C.search({ value: evil }, ctx),
    C.filters({ values: { q: evil, minPrice: evil }, action: 'javascript:x' }, ctx), C.faq({ items: [{ question: evil, answer: evil }] }, ctx), C.categoryCard({ category: { ...category, title: evil, slug: evil } }, ctx),
    C.badge({ label: evil, tone: evil }, ctx), C.shadow({ children: 'x', variant: evil, tag: 'script' }, ctx),
  ];
  for (const out of outputs) { const s = String(out); assert.doesNotMatch(s, /<img src=x|<script|(?:href|action)="(?:javascript|data):/i, s.slice(0, 200)); }
});

test('rich text supports the Markdown subset and never emits raw HTML', () => {
  const s = String(richText('## H\n\n**b** and *i* [l](/x) [bad](javascript:alert)\n\n- a\n- b\n\n1. x\n\n> q\n\n<script>alert(1)</script>', context('en')));
  for (const part of ['<strong>b</strong>', '<em>i</em>', 'href="/en/x"', '<ul', '<ol', '<blockquote', '&lt;script&gt;']) assert.ok(s.includes(part), `${part} in ${s}`);
  assert.doesNotMatch(s, /<script|href="javascript/);
});

test('product card: direct add to cart only when nothing has to be chosen', () => {
  const ctx = context('en');
  assert.match(String(C.productCard({ product: product() }, ctx)), /data-fs-action="cart\.add"/);
  for (const p of [withVariants(), product({ type: 'booking' }), product({ inStock: false }), product({ fields: [{ id: 'n', label: 'N', type: 'text', required: true }] })]) {
    assert.doesNotMatch(String(C.productCard({ product: p }, ctx)), /data-fs-action="cart\.add"/);
  }
});

test('product options emit the controls the core cart form reads', () => {
  const s = String(C.productOptions({ product: { ...withVariants(), bookingSlots: [{ id: 'b1', startsAt: '2027-01-01T10:00:00Z', endsAt: '2027-01-01T11:00:00Z', remaining: 2, available: true }], fields: [{ id: 'size', label: 'Branch', type: 'select', required: true, options: [{ value: 'a', label: 'Alpha' }] }] } }, context('en')));
  for (const n of ['name="variantId"', 'value="rm"', 'name="bookingSlotId"', 'name="fields.size"', '>Alpha<']) assert.ok(s.includes(n), n);
});

test('i18n: ar and en have the same keys, and every key used in code exists', async () => {
  const [ar, en] = ['ar', 'en'].map((l) => JSON.parse(read(`fs-custom/i18n/${l}.json`)));
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  for (const [k, v] of Object.entries(ar)) assert.equal(typeof v, typeof en[k], k);
  for (const d of [ar, en]) for (const [k, v] of Object.entries(d)) assert.ok(v && k.startsWith('custom.'), k);
  const { readdirSync } = await import('node:fs');
  const dir = new URL('../', import.meta.url);
  for (const f of readdirSync(dir, { recursive: true }).filter((x) => x.endsWith('.js') && !x.startsWith('tests'))) {
    for (const [, key] of read(`fs-custom/${f}`).matchAll(/\bt\(\s*'(custom\.[a-z0-9_.]*[a-z0-9])'/g)) assert.ok(key in en, `${f}: ${key}`);
  }
});

test('delivery line: the server text of the chosen variant, then of the product, then the general one', () => {
  const instant = { mode: 'instant', text: 'Right after payment' };
  const manual = { mode: 'manual', text: 'Within <b>one</b> day' };
  for (const locale of ['ar', 'en']) {
    const ctx = context(locale);
    const general = ctx.t('custom.delivery.digital');
    const line = (p, variantId) => String(C.productLayout({ product: { ...p, type: 'digital' }, variantId }, ctx)).match(/data-fs-delivery[^>]*>([^<]*)</)[1];
    const p = withVariants();
    p.delivery = manual;
    p.variants = [{ ...p.variants[0], delivery: instant }, { ...p.variants[1], delivery: manual }, { ...p.variants[2], delivery: null }];
    assert.equal(line(p, 'rm'), instant.text);
    assert.equal(line(p, 'rl'), 'Within &lt;b&gt;one&lt;/b&gt; day');
    assert.equal(line(p, 'gm'), general, 'a sold-out variant never borrows a promise from another one');
    assert.equal(line(product({ delivery: instant })), instant.text);
    assert.equal(line(product({ delivery: null })), general);
    assert.equal(line(product()), general);
    const sent = JSON.parse(String(C.productOptions({ product: { ...p, type: 'digital' } }, ctx)).match(/data-fs-variants="([^"]*)"/)[1].replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'));
    assert.deepEqual(sent.map((v) => v.delivery), [instant.text, manual.text, general]);
  }
});
