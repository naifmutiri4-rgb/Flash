import test from 'node:test';
import assert from 'node:assert/strict';
import { isValueAvailable, matchVariant } from '../client/options.js';

const variants = [{ id: 'rm', values: ['r', 'm'], inStock: true }, { id: 'rl', values: ['r', 'l'], inStock: true }, { id: 'gm', values: ['g', 'm'], inStock: false }];
test('matchVariant needs the full combination', () => {
  assert.equal(matchVariant(variants, ['m', 'r']).id, 'rm');
  assert.equal(matchVariant(variants, ['r']), null);
  assert.equal(matchVariant(variants, ['g', 'l']), null);
});
test('isValueAvailable follows stock and the other choices', () => {
  assert.equal(isValueAvailable(variants, 'l', ['r']), true);
  assert.equal(isValueAvailable(variants, 'l', ['g']), false);
  assert.equal(isValueAvailable(variants, 'g', ['m']), false);
});
test('the client entry imports without a DOM', async () => {
  assert.equal(typeof (await import('../client/index.js')).initCustom, 'function');
});
