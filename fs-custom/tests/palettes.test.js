import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, mergeSchema, validateSettings } from '../schema/engine.js';
import { checkContrast } from '../schema/contrast.js';
import { PALETTES, activePalette, applyPalette } from '../schema/palettes.js';
import { safeCoreColors } from '../../fs-storefront/lib/safe-colors.js';
import { base, json, THEMES } from './helpers.js';

const schemaOf = (id) => mergeSchema(base, json(`fs-themes/${id}/theme.schema.json`));

test('Pulse and the twelve library palettes, named in both languages', () => {
  assert.equal(Object.keys(PALETTES).length, 13);
  for (const p of Object.values(PALETTES)) assert.ok(p.label.ar && p.label.en);
});
for (const id of THEMES) {
  test(`${id}: every palette is valid, readable and needs no rescue on the purchase pages`, () => {
    const schema = schemaOf(id);
    for (const p of Object.keys(PALETTES)) {
      const settings = applyPalette(schema, defaults(schema), p);
      assert.deepEqual(validateSettings(schema, settings).errors, [], p);
      assert.deepEqual(checkContrast(schema, settings).filter((c) => !c.ok), [], p);
      assert.deepEqual(safeCoreColors(settings, schema), {}, p);
      assert.equal(activePalette(schema, settings), p);
    }
  });
}
test('the default theme opens on Pulse; a palette keeps the other settings; a changed colour is no palette', () => {
  const schema = schemaOf('pulse');
  const start = { ...defaults(schema), radius_sm: 3 };
  assert.equal(activePalette(schema, start), 'pulse');
  const next = applyPalette(schema, start, 'dusk');
  assert.equal(next.radius_sm, 3);
  assert.equal(next.color_primary, PALETTES.dusk.settings.color_primary);
  assert.equal(activePalette(schema, { ...next, color_text: '#000000' }), null);
  assert.equal(applyPalette(schema, start, 'toString'), start);
});
