import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { ratio } from '../../fs-custom/schema/contrast.js';
import { defaults, mergeSchema } from '../../fs-custom/schema/engine.js';
import { safeCoreColors, safeCoreCss } from '../lib/safe-colors.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8'));
const base = read('fs-themes/theme.schema.json');
const at = (settings) => ({ ...defaults(base), ...settings });
const check = (settings) => {
  const v = at(settings); const out = safeCoreColors(v, base);
  const surface = out.surface ?? v.color_surface;
  for (const bg of [v.color_background, surface]) {
    assert.ok(ratio(out.text ?? v.color_text, bg) >= 4.5, `text on ${bg}`);
    assert.ok(ratio(out.muted ?? v.color_muted, bg) >= 4.5, `muted on ${bg}`);
  }
  assert.ok(ratio(out['on-accent'] ?? v.color_on_primary, v.color_primary) >= 4.5, 'button');
  return out;
};

test('a readable palette is left exactly as the merchant chose it', () => {
  assert.deepEqual(safeCoreColors({}, base), {});
  for (const d of readdirSync(new URL('../../fs-themes/', import.meta.url), { withFileTypes: true }).filter((e) => e.isDirectory())) {
    const schema = mergeSchema(base, read(`fs-themes/${d.name}/theme.schema.json`));
    assert.deepEqual(safeCoreColors(defaults(schema), schema), {}, d.name);
  }
});
test('unreadable palettes get readable text on login, cart, checkout and orders', () => {
  check({ color_text: '#eeeeee', color_muted: '#dddddd' });
  check({ color_background: '#111111', color_surface: '#1a1a1a' });
  check({ color_background: '#777777', color_surface: '#808080', color_text: '#888888', color_muted: '#7f7f7f' });
  check({ color_primary: '#ffe600', color_on_primary: '#ffffff' });
});
test('panels take the page colour when no single text colour suits both', () => {
  assert.equal(check({ color_background: '#000000', color_surface: '#ffffff', color_text: '#777777' }).surface, '#000000');
});
test('the rule is empty for a good palette; a bad one is replaced in core and, on purchase pages only, in the cards', () => {
  assert.equal(safeCoreCss({}, base, 'aurora'), '');
  const [core, cards, ...rest] = safeCoreCss(at({ color_text: '#ffffff' }), base, 'aurora').split('}').filter(Boolean);
  assert.match(core, /^\[data-fs-theme="aurora"\]\{(?:--fs-core-color-[a-z-]+:#[0-9a-f]{6};?)+$/);
  assert.match(cards, /^\[data-fs-theme="aurora"\]:is\([^)]*\[data-fs-page="cart"\][^)]*\)\{(?:--fs-custom-color-[a-z-]+:#[0-9a-f]{6};?)+$/);
  assert.doesNotMatch(cards, /"home"|"products"|"product"/);
  assert.deepEqual(rest, []);
});
