import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defaults, FONTS, mergeSchema, settingsToCss, validateSections, validateSettings } from '../schema/engine.js';
import { checkTheme } from '../../fs-guards/check-theme.js';
import { readThemeDir } from '../../fs-guards/theme-package.js';
import { base, json, read, ROOT, THEMES } from './helpers.js';

const vars = (css) => Object.fromEntries([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--fs-custom-[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim().replace(/\s+/g, ' ')]));

test('fs-tokens/custom.css equals the base schema defaults', () => {
  const css = vars(read('fs-tokens/custom.css'));
  for (const [k, v] of Object.entries(vars(settingsToCss(base, defaults(base), 'base')))) assert.equal(css[k], v, k);
});
test('every font family in the registry has self-hosted files and a licence', () => {
  const css = read('fs-assets/custom/fonts/fonts.css');
  assert.doesNotMatch(css, /https?:/);
  for (const [, file] of css.matchAll(/url\(["']?\/assets\/([^"')]+)/g)) assert.ok(existsSync(new URL(file, ROOT)), file);
  const hosted = new Set([...css.matchAll(/font-family:\s*"([^"]+)"/g)].map((m) => m[1]));
  const names = (f) => f.stack.split(',').map((x) => x.trim().replace(/["']/g, ''));
  // `serif` is the reader's own device serif; its Arabic still comes from here.
  for (const [id, f] of Object.entries(FONTS)) assert.ok(id === 'serif' ? names(f).some((n) => hosted.has(n)) : hosted.has(names(f)[0]), f.stack);
  assert.equal(readdirSync(new URL('fs-assets/custom/fonts/licenses/', ROOT)).length, hosted.size);
  assert.equal(hosted.size, Object.keys(FONTS).length - 1);
});
for (const id of THEMES) {
  test(`${id}: passes the guard and ships consistent tokens, settings and presets`, () => {
    const report = checkTheme(readThemeDir(fileURLToPath(new URL(`fs-themes/${id}`, ROOT))), { expectedId: id });
    assert.deepEqual(report.errors, []);
    const schema = mergeSchema(base, json(`fs-themes/${id}/theme.schema.json`));
    const values = defaults(schema);
    assert.deepEqual(validateSettings(schema, values).errors, []);
    const tokens = vars(read(`fs-themes/${id}/tokens.css`));
    for (const [k, v] of Object.entries(vars(settingsToCss(schema, values, id)))) if (k in tokens) assert.equal(tokens[k], v, k);
    assert.ok(Object.keys(tokens).length > 10);
    const files = readdirSync(new URL(`fs-themes/${id}/components/`, ROOT));
    assert.ok(files.length >= 3);
    for (const f of files) {
      const preset = json(`fs-themes/${id}/components/${f}`);
      const list = [{ type: preset.section, slot: preset.slot, settings: preset.settings }];
      assert.deepEqual(validateSections(schema, list).errors, [], f);
    }
  });
}
