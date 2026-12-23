import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FONTS } from '../../fs-custom/schema/fonts.js';
import { fontFiles } from '../lib/fonts.js';

test('the fonts of a page are asked for with its styles', () => {
  const same = fontFiles({ font_heading: 'cairo', font_body: 'cairo' }, 'ar');
  assert.deepEqual(same.map((f) => f.split('/').pop()), ['cairo-arabic-400.woff2', 'cairo-latin-400.woff2', 'cairo-arabic-700.woff2', 'cairo-latin-700.woff2']);
  assert.ok(fontFiles({ font_heading: 'cairo', font_body: 'cairo' }, 'en').every((f) => f.includes('-latin-')));
  assert.equal(fontFiles({ font_heading: 'readex-pro', font_body: 'tajawal' }, 'en').length, 3);
});
test('an unknown or missing font asks for nothing', () => {
  assert.deepEqual(fontFiles({ font_body: '../../etc/passwd', font_heading: 'constructor' }, 'ar'), []);
  assert.deepEqual(fontFiles(null, 'ar'), []);
});
test('every font a store can choose has the files', () => {
  for (const id of Object.keys(FONTS)) for (const url of fontFiles({ font_heading: id, font_body: id }, 'ar')) {
    assert.ok(existsSync(new URL(`../..${url.replace('/assets', '')}`, import.meta.url)), url);
  }
});
