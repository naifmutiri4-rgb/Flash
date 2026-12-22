import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../schema/engine.js';
import { base } from './helpers.js';

const L = { ar: 'أ', en: 'A' };
const schemaOf = (...fields) => ({ $version: '1.0.0', groups: [{ id: 'g', label: L, fields }], contrastPairs: [], sections: { allowed: ['hero'] } });
const field = (id, type, extra = {}) => ({ id, type, label: L, ...extra });
const codes = (r) => r.errors.map((e) => `${e.field}:${e.code}`);

test('the base schema is valid and its defaults validate', () => {
  assert.deepEqual(E.validateSchema(base).errors, []);
  const r = E.validateSettings(base, E.defaults(base));
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.values, E.defaults(base));
});

test('schemas with unknown types, bad CSS variables or unsafe option CSS are rejected', () => {
  const bad = (f, code) => assert.ok(E.validateSchema(schemaOf(f)).errors.some((e) => e.code === code), `${JSON.stringify(f)} => ${code}`);
  bad(field('a', 'html'), 'FIELD_TYPE');
  bad(field('__proto__', 'text'), 'FIELD_ID');
  bad(field('a', 'color', { cssVar: '--fs-core-color-text' }), 'CSS_VAR');
  bad(field('a', 'color', { cssVar: '--fs-custom-x;}body{' }), 'CSS_VAR');
  bad(field('a', 'text', { cssVar: '--fs-custom-x' }), 'CSS_VAR');
  bad(field('a', 'range'), 'RANGE');
  bad(field('a', 'select', { options: [] }), 'OPTIONS');
  bad(field('a', 'number', { unit: 'px;' }), 'UNIT');
  for (const css of ['red;} body{', 'url(//evil)', 'URL (x)', 'expression(1)', '\\75rl(x)', 'a/*b', 'image-set("x")', '"x"', 'red\n}']) {
    bad(field('a', 'select', { cssVar: '--fs-custom-x', options: [{ value: 'v', label: L, css }] }), 'OPTION_CSS');
  }
  bad(field('a', 'items', { fields: [field('b', 'items', { fields: [] })] }), 'ITEMS_NESTED');
  bad(field('a', 'text', { conditions: [{ field: 'missing', op: '=', value: 1 }] }), 'CONDITION_FIELD');
  bad(field('a', 'text', { conditions: [{ field: 'a', op: '>', value: 1 }] }), 'CONDITION');
  assert.ok(E.validateSchema({ ...schemaOf(), sections: { allowed: ['newsletter'] } }).errors.some((e) => e.code === 'SECTION_TYPE'));
});

test('mergeSchema overlays by id, keeps the base untouched and never weakens it', () => {
  const b = { ...schemaOf(field('c', 'color', { default: '#000000', cssVar: '--fs-custom-c' }), field('d', 'color', { default: '#ffffff' })), contrastPairs: [{ fg: 'c', bg: 'd', min: 4.5 }] };
  const before = structuredClone(b);
  const m = E.mergeSchema(b, {
    $version: '2.0.0', groups: [{ id: 'g', fields: [{ id: 'c', default: '#111111', cssVar: '--fs-custom-other' }] }, { id: 'mine', label: L, fields: [field('x', 'switch', { default: true })] }],
    contrastPairs: [{ fg: 'c', bg: 'd', min: 1 }],
  });
  assert.deepEqual(b, before);
  assert.equal(m.groups[0].fields[0].default, '#111111');
  assert.equal(m.groups[0].fields[0].cssVar, '--fs-custom-c');
  assert.equal(m.groups[1].fields[0].id, 'x');
  assert.equal(m.contrastPairs[0].min, 4.5);
  assert.throws(() => E.mergeSchema(b, { groups: [{ id: 'g', fields: [{ id: 'c', type: 'text' }] }] }), E.SchemaError);
  assert.throws(() => E.mergeSchema(b, { groups: [{ id: 'z', label: L, fields: [field('q', 'nope')] }] }), E.SchemaError);
});

test('validateSettings returns safe values and reports each problem', () => {
  const s = schemaOf(
    field('c', 'color', { default: '#123456' }), field('f', 'font'), field('r', 'range', { min: 0, max: 10, default: 5 }), field('sw', 'switch'),
    field('o', 'select', { options: [{ value: 'a', label: L }], default: 'a' }), field('u', 'url'), field('i', 'image'), field('t', 'text', { maxLength: 5 }), field('p', 'product'), field('ps', 'products', { max: 2 }),
  );
  const r = E.validateSettings(s, { c: 'red;} body{', f: 'constructor', r: 11, sw: 'yes', o: 'b', u: 'javascript:alert(1)', i: { url: '//evil/x.png' }, t: 'too long', p: '../x', ps: ['a', 'b', 'c'], extra: 1 });
  assert.deepEqual(codes(r), ['c:COLOR', 'f:FONT', 'r:OUT_OF_RANGE', 'sw:TYPE', 'o:OPTION', 'u:URL', 'i:IMAGE', 't:TOO_LONG', 'p:REF', 'ps:TOO_MANY']);
  assert.deepEqual(r.values, E.defaults(s));
  assert.deepEqual(r.warnings.map((w) => w.code), ['UNKNOWN']);
  assert.equal('extra' in r.values, false);
  const ok = E.validateSettings(s, { c: '#ABC', t: 'hey', ps: ['a', 'a'], i: 'https://cdn.example.com/a.png' });
  assert.equal(ok.ok, true);
  assert.equal(ok.values.c, '#aabbcc');
  assert.deepEqual(ok.values.t, { ar: 'hey', en: 'hey' });
  assert.deepEqual(ok.values.ps, ['a']);
  for (const input of [null, undefined]) assert.equal(E.validateSettings(s, input).ok, true);
  for (const input of ['x', []]) assert.equal(E.validateSettings(s, input).ok, false);
  assert.equal(E.validateSettings(s, JSON.parse('{"__proto__":{"c":"x"}}')).values.c, '#123456');
  assert.equal({}.c, undefined);
});

test('every error code has Arabic and English text', () => {
  const r = E.validateSettings(schemaOf(field('c', 'color')), { c: 'x' });
  assert.match(E.describeError(r.errors[0], 'ar'), /[\u0600-\u06ff]/);
  assert.match(E.describeError(r.errors[0], 'en'), /colour/);
});

test('URL allowlist', () => {
  for (const u of ['/a', '#x', '?q=1', 'https://a.com/x', 'mailto:a@b.co', 'tel:+966500000000', 'about']) assert.equal(E.isSafeUrl(u), true, u);
  for (const u of ['javascript:alert(1)', 'JaVaScRiPt:x', ' javascript:x', 'java\tscript:x', 'data:text/html,x', '//evil.com', '/\\evil.com', '\\\\evil', 'vbscript:x', 'https:', 'a"b', "/a'b", '/a b', null, 5]) assert.equal(E.isSafeUrl(u), false, String(u));
});

test('conditions: hidden fields keep their value and skip required and validation errors', () => {
  const s = schemaOf(field('on', 'switch', { default: false }), field('t', 'text', { required: true, conditions: [{ field: 'on', op: '=', value: true }] }), field('n', 'number', { max: 5, default: 1, conditions: [{ field: 'on', op: '!=', value: false }] }));
  const hidden = E.validateSettings(s, { on: false, t: { ar: '', en: 'kept' }, n: 99 });
  assert.equal(hidden.ok, true);
  assert.equal(hidden.values.t.en, 'kept');
  assert.equal(hidden.values.n, 1);
  assert.deepEqual(codes(E.validateSettings(s, { on: true })), ['t:REQUIRED']);
  assert.equal(E.isVisible({ id: 'x' }, {}), true);
  assert.equal(E.isVisible({ conditions: [{ field: 'on', op: '=', value: true }] }, {}), false);
});

test('items: bounds and nested errors', () => {
  const s = schemaOf(field('list', 'items', { min: 1, max: 2, default: [], fields: [field('t', 'text', { required: true }), field('u', 'url')] }));
  assert.deepEqual(codes(E.validateSettings(s, { list: [] })), ['list:TOO_FEW']);
  assert.deepEqual(codes(E.validateSettings(s, { list: [{}, {}, {}] })), ['list:TOO_MANY']);
  assert.deepEqual(codes(E.validateSettings(s, { list: [{ t: 'a', u: 'javascript:x' }, {}] })), ['list[0].u:URL', 'list[1].t:REQUIRED']);
});

test('settingsToCss cannot be broken out of', () => {
  const schema = schemaOf(
    field('c', 'color', { cssVar: '--fs-custom-c', default: '#123456' }), field('f', 'font', { cssVar: '--fs-custom-f', default: 'cairo' }),
    field('n', 'range', { min: 0, max: 40, unit: 'px', cssVar: '--fs-custom-n', default: 8 }), field('s', 'select', { cssVar: '--fs-custom-s', default: 'a', options: [{ value: 'a', label: L, css: '1rem' }] }),
  );
  const clean = E.settingsToCss(schema, {}, 'aurora');
  assert.match(clean, /^\[data-fs-theme="aurora"\] \{\n(?: {2}--fs-custom-[a-z-]+: [^;{}\\]+;\n)+\}\n$/);
  const attacks = ['red;} body{display:none', 'url(https://evil.test/x)', '\\7d body\\7b', '#fff;}', '#fff\u2028}', '＃ffffff', '#ＦＦＦＦＦＦ', '#ffffff\n', '</style><script>', '/*', '*/', '1px', '\u0000', 'var(--x)',
    NaN, Infinity, -1, 1e9, {}, [], ['#fff'], { toString: () => 'red;}' }, null, true, 'constructor', '__proto__'];
  for (const a of attacks) {
    assert.equal(E.settingsToCss(schema, { c: a, f: a, n: a, s: a }, 'aurora'), clean, String(typeof a === 'object' ? JSON.stringify(a) : a));
  }
  for (const id of ['a"] {} body', 'Aurora', '', 'x', null, 'a'.repeat(40), 'aurora\n']) assert.throws(() => E.settingsToCss(schema, {}, id), TypeError);
  // A hostile schema that skipped validation is still harmless.
  const hostile = schemaOf(field('c', 'color', { cssVar: '--fs-custom-c;}body{', default: '#000000' }), field('s', 'select', { cssVar: '--fs-custom-s', default: 'a', options: [{ value: 'a', label: L, css: '1;}body{', cssVars: { '--x': '1', '--fs-custom-y': 'url(x)' } }] }));
  assert.equal(E.settingsToCss(hostile, {}, 'aurora').includes('--'), false);
});
