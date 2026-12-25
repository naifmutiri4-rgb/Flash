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
test('a variable font is one file per alphabet, and a Latin pair shares its Arabic file', () => {
  const names = (locale) => fontFiles({ font_heading: 'instrument-sans', font_body: 'geist' }, locale).map((f) => f.split('/').pop());
  assert.deepEqual(names('ar'), ['alyamama-arabic-wght-normal.woff2', 'geist-latin-wght-normal.woff2', 'instrument-sans-latin-wght-normal.woff2']);
  assert.deepEqual(names('en'), ['geist-latin-wght-normal.woff2', 'instrument-sans-latin-wght-normal.woff2']);
});
test('a device font is never asked for: only its Arabic companion is', () => {
  assert.deepEqual(fontFiles({ font_heading: 'serif' }, 'ar').map((f) => f.split('/').pop()), ['alyamama-arabic-wght-normal.woff2']);
  assert.deepEqual(fontFiles({ font_heading: 'serif' }, 'en'), []);
});
test('a licensed font has no file here, so nothing is asked for', () => {
  for (const id of ['thmanyahsans', 'thmanyahseriftext', 'thmanyahserifdisplay']) assert.deepEqual(fontFiles({ font_heading: id, font_body: id }, 'ar'), []);
  assert.deepEqual(fontFiles({ font_heading: 'thmanyahserifdisplay', font_body: 'tajawal' }, 'en').map((f) => f.split('/').pop()), ['tajawal-latin-400.woff2', 'tajawal-latin-700.woff2']);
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
