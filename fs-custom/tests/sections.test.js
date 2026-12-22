import test from 'node:test';
import assert from 'node:assert/strict';
import { sections, renderSection } from '../sections.js';
import * as schema from '../schema/sections.js';
import { validateSchema, validateSections } from '../schema/engine.js';
import { base, category, context, json, plan, product } from './helpers.js';

const types = Object.keys(sections);
const data = { products: [product()], plans: [plan('a'), plan('b')], categories: [category], reviews: [{ id: 'r', name: 'N', rating: 5, body: 'Good', createdAt: '2026-01-01T00:00:00Z' }] };
const one = (type, extra = {}) => validateSections(base, [{ type, ...extra }]).sections[0];

test('registry matches the guard list, has no newsletter, and every schema is valid', () => {
  const guard = json('fs-guards/section-types.json');
  assert.deepEqual([...types].sort(), [...guard.types].sort());
  assert.deepEqual([...schema.SLOTS].sort(), [...guard.slots].sort());
  assert.equal(types.includes('newsletter'), false);
  for (const [type, s] of Object.entries(sections)) {
    assert.deepEqual(validateSchema({ groups: [{ id: 'g', label: s.label, fields: s.schema.fields }] }).errors, [], type);
    assert.ok(s.slots.every((x) => guard.slots.includes(x)), type);
    assert.equal(typeof s.component, 'function');
  }
});

for (const type of types) {
  test(`${type}: default settings validate and render in both locales, with data, without, and after a failed fetch`, () => {
    const r = validateSections(base, [{ type }]);
    assert.deepEqual(r.errors, []);
    for (const locale of ['ar', 'en']) for (const preview of [false, true]) for (const d of [data[sections[type].data] ?? data, [], null]) {
      const s = String(renderSection(r.sections[0], d, context(locale, { preview }), { index: 1 }));
      assert.doesNotMatch(s, /undefined|\[object|\sstyle="|<h1/, `${type}/${locale}`);
      if (preview) assert.notEqual(s, '', `${type} must be visible in preview`);
    }
  });
}

test('data sections: error state on failure, hidden on the live store when empty', () => {
  const s = one('product-grid');
  const ctx = context('en');
  assert.match(String(renderSection(s, null, ctx)), /data-fs-state="error"/);
  assert.equal(String(renderSection(s, [], ctx)), '');
  assert.notEqual(String(renderSection(s, [], { ...ctx, preview: true })), '');
});

test('only the first home section carries the h1', () => {
  const s = one('hero');
  assert.match(String(renderSection(s, null, context(), { index: 0 })), /<h1/);
  assert.doesNotMatch(String(renderSection(s, null, context(), { index: 1 })), /<h1/);
});

test('sections: unknown types and bad slots are errors, disallowed ones are kept but disabled', () => {
  const r = validateSections({ sections: { allowed: ['hero'] } }, [{ type: 'hero' }, { type: 'faq', settings: { title: { ar: 'س', en: 'Q' } } }, { type: 'nope' }, { type: 'constructor' }, { type: 'hero', slot: 'payment' }]);
  assert.deepEqual(r.errors.map((e) => e.code), ['SECTION_TYPE', 'SECTION_TYPE', 'SECTION_SLOT']);
  assert.equal(r.sections.length, 2);
  assert.equal(r.sections[1].disabled, true);
  assert.equal(r.sections[1].settings.title.en, 'Q');
  assert.deepEqual(r.warnings.map((w) => w.code), ['SECTION_DISABLED']);
  assert.equal(String(renderSection(r.sections[1], null, context())), '');
  assert.equal(String(renderSection({ ...r.sections[0], hidden: true }, null, context())), '');
  assert.equal(String(renderSection({ type: 'constructor' }, null, context())), '');
});

test('duplicate or hostile section ids are rejected; too many sections is an error', () => {
  assert.deepEqual(validateSections(base, [{ id: 'a', type: 'hero' }, { id: 'a', type: 'hero' }, { id: '"><x', type: 'hero' }]).errors.map((e) => e.code), ['SECTION_ID', 'SECTION_ID']);
  assert.ok(validateSections(base, Array.from({ length: 61 }, () => ({ type: 'hero' }))).errors.some((e) => e.code === 'TOO_MANY'));
});

test('sectionQuery describes data for data-driven sections and nothing for the rest', () => {
  for (const type of types) {
    const q = schema.sectionQuery(type, one(type).settings);
    assert.equal(Boolean(q), Boolean(sections[type].data) && type !== 'landing', type);
  }
  assert.equal(schema.sectionQuery('landing', { products: ['p1'] }).ids[0], 'p1');
  assert.equal(schema.sectionQuery('testimonials', { source: 'manual' }), null);
});
