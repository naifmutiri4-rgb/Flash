import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { initReviewForm, reviewErrorKey } from '../client/reviews.js';
import { context, json, read } from './helpers.js';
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

/** The parts of a <form> that initReviewForm touches. */
function fakeForm() {
  const status = { textContent: '', dataset: {}, focus() {} };
  const button = { disabled: false, setAttribute() {}, removeAttribute() {} };
  let submit;
  class Data { get(name) { return { rating: '5', body: 'x' }[name]; } }
  return { status, Data, submit: () => submit({ preventDefault() {} }), form: { dataset: { fsReviewForm: 'lamp' }, reset() {}, addEventListener: (_type, fn) => { submit = fn; }, querySelector: (q) => (q.includes('status') ? status : button) } };
}
test('review errors are translated by code; the raw API message never reaches the shopper', async (t) => {
  const real = globalThis.FormData;
  t.after(() => { globalThis.FormData = real; });
  const raw = 'Raw English API message.';
  const generic = 'custom.reviews.failed';
  for (const locale of ['ar', 'en']) {
    const dictionary = json(`fs-custom/i18n/${locale}.json`);
    for (const [code, status] of [['NOT_A_BUYER', 403], ['ALREADY_REVIEWED', 409], ['UNAUTHENTICATED', 401], ['NOT_FOUND', 404], ['VALIDATION', 400], ['RATE_LIMITED', 429], ['NETWORK', 0], ['SOMETHING_NEW', 422], ['constructor', 400], [undefined, 500]]) {
      const key = reviewErrorKey({ code });
      assert.equal(key === generic, ['SOMETHING_NEW', 'constructor', undefined].includes(code), String(code));
      const f = fakeForm();
      globalThis.FormData = f.Data;
      initReviewForm(f.form, { ctx: context(locale), fs: { api: { post: async () => { throw Object.assign(new Error(raw), { code, status }); } } } });
      await f.submit();
      assert.equal(f.status.textContent, dictionary[key]);
      assert.equal(f.status.dataset.fsTone, 'error');
      if (locale === 'ar') assert.doesNotMatch(f.status.textContent, /[A-Za-z]/);
    }
  }
});
test('no client file reads an error message', () => {
  for (const file of readdirSync(new URL('../client/', import.meta.url))) assert.doesNotMatch(read(`fs-custom/client/${file}`), /\b(?:e|err|error|problem|reason)\??\.message\b/, file);
});
