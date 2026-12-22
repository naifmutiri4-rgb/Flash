import test from 'node:test';
import assert from 'node:assert/strict';
import { checkContrast, normalizeHex, ratio, readableOn, suggestColor } from '../schema/contrast.js';
import { defaults, mergeSchema } from '../schema/engine.js';
import { base, json, THEMES } from './helpers.js';

test('WCAG ratios', () => {
  assert.equal(ratio('#000', '#fff'), 21);
  assert.equal(ratio('#fff', '#ffffff'), 1);
  assert.ok(Math.abs(ratio('#777777', '#ffffff') - 4.48) < 0.01);
  assert.equal(ratio('#123456', '#fedcba'), ratio('#fedcba', '#123456'));
});
test('normalizeHex accepts only 3 and 6 digit hex', () => {
  assert.equal(normalizeHex('#AbC'), '#aabbcc');
  for (const v of ['abc', '#abcd', '#12345g', 'red', '#fff;', null, 5]) assert.equal(normalizeHex(v), null);
});
test('suggestColor and readableOn give passing colours', () => {
  for (const bg of ['#ffffff', '#000000', '#ff8a65', '#777777', '#1f5a46']) {
    assert.ok(ratio(readableOn(bg), bg) >= 4.5, bg);
    const s = suggestColor('#888888', bg, 4.5);
    assert.ok(ratio(s, bg) >= 4.5, `${s} on ${bg}`);
  }
});
test('checkContrast reports a failing pair with its numbers', () => {
  const values = defaults(base);
  const pair = base.contrastPairs[0];
  const [bad] = checkContrast(base, { ...values, [pair.fg]: values[pair.bg] }).filter((r) => r.fg === pair.fg && r.bg === pair.bg);
  assert.equal(bad.ok, false);
  assert.equal(bad.ratio, 1);
});
for (const id of ['base', ...THEMES]) {
  test(`${id}: every default colour pair passes WCAG 4.5`, () => {
    const schema = id === 'base' ? base : mergeSchema(base, json(`fs-themes/${id}/theme.schema.json`));
    const values = defaults(schema);
    assert.ok(schema.contrastPairs.length >= 10);
    for (const { fg, bg } of schema.contrastPairs) assert.ok(ratio(values[fg], values[bg]) >= 4.5, `${fg} on ${bg}: ${ratio(values[fg], values[bg])}`);
    assert.ok(checkContrast(schema, values).every((r) => r.ok));
  });
}
