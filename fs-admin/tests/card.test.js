// Card designer: the pure parts. The drawing itself is checked in the browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SIDE, halves, mix, readable } from '../client/components/card-art.js';
import { CARD_ART_SIDE } from '../../fs-custom/products/product-image.js';
import { ratio } from '../../fs-custom/schema/contrast.js';

const kit = JSON.parse(readFileSync(new URL('../data/card-templates.json', import.meta.url), 'utf8'));
const source = readFileSync(new URL('../client/components/card-art.js', import.meta.url), 'utf8');

test('the store recognises a designed card by its size', () => { assert.equal(SIDE, CARD_ART_SIDE); });

test('every design is drawn, named in both languages, and its picture files exist', () => {
  for (const l of ['ar', 'en']) { const d = JSON.parse(readFileSync(new URL(`../i18n/${l}.json`, import.meta.url), 'utf8')); for (const x of kit.templates) { assert.ok(d[`card.design.${x.id}`]); assert.ok(x.line1[l]); } }
  for (const x of kit.templates) assert.match(source, new RegExp(`^    ${x.id}\\(\\) \\{`, 'm'));
  for (const n of /PICTURES = \[(.*?)\]/.exec(source)[1].replaceAll("'", '').split(', ')) assert.ok(existsSync(new URL(`../../fs-assets/custom/cards/${n}.webp`, import.meta.url)), n);
});

test('words stay readable on any colour the merchant picks', () => {
  for (const back of ['#ffffff', '#000000', '#777777', '#d9b24c', '#ffff00', '#2560d0', '#808000', '#ff0000']) for (const want of ['#ffffff', '#141416', back]) assert.ok(ratio(readable(want, back, kit), back) >= 4.5, `${want} on ${back}`);
});

test('long names split near the middle and nothing is lost', () => {
  assert.deepEqual(halves('زيت'), ['زيت']);
  assert.deepEqual(halves('اشتراك سنوي للأفلام والمسلسلات'), ['اشتراك سنوي', 'للأفلام والمسلسلات']);
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
});
