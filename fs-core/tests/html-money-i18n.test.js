import test from 'node:test';
import assert from 'node:assert/strict';
import { attrs, html, jsonScript, localPath, raw, safeUrl } from '../shared/html.js';
import { CURRENCY_EXPONENTS, exponentOf, formatMoney, parseMajor, toDecimalString } from '../shared/money.js';
import { createI18n } from '../shared/i18n.js';
import { slot } from '../shared/slot.js';
import { splitPhone, toE164 } from '../shared/countries.js';

test('html escapes values, joins arrays, drops empty values and keeps zero', () => {
  assert.equal(html`<b title="${'"><img onerror=1>'}">${['<i>', raw('<u></u>')]}${null}${false}${undefined}${0}</b>`.toString(),
    '<b title="&quot;&gt;&lt;img onerror=1&gt;">&lt;i&gt;<u></u>0</b>');
  assert.equal(html`${{ toString: () => '<x>' }}`.toString(), '&lt;x&gt;');
});
test('safeUrl blocks script schemes in every disguise', () => {
  for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:x', 'java\nscript:x', '\u0001javascript:x', 'data:text/html,x', 'vbscript:x', '//evil.test', '/\\evil.test', '\\\\evil', '', null]) assert.equal(safeUrl(bad), '#', String(bad));
  for (const ok of ['/a?b=c:d', 'https://a.b/c', 'mailto:a@b.co', 'tel:+966', '#x', 'a/b']) assert.equal(safeUrl(ok), ok);
  assert.equal(localPath('https://evil.test', '/x'), '/x');
  assert.equal(localPath('/ok'), '/ok');
});
test('attrs rejects event handlers and inline style', () => {
  assert.throws(() => attrs({ onclick: 'x' }));
  assert.throws(() => attrs({ style: 'x' }));
  assert.throws(() => attrs({ 'a"b': 'x' }));
  assert.equal(attrs({ a: null, b: false, c: true, d: 0 }).toString(), ' c d="0"');
});
test('jsonScript cannot be closed from inside', () => {
  const out = jsonScript('fs-data', { a: '</script><!--' }).toString();
  assert.equal(out.match(/<\/script>/g).length, 1);
  assert.deepEqual(JSON.parse(out.replace(/^<[^>]+>|<\/script>$/g, '')), { a: '</script><!--' });
});
test('money uses ISO exponents, exact decimals and Latin digits', () => {
  assert.deepEqual(['SAR', 'KWD', 'BHD', 'OMR', 'JPY'].map(exponentOf), [2, 3, 3, 3, 0]);
  assert.equal(toDecimalString({ amount: 5, currency: 'KWD' }), '0.005');
  assert.equal(toDecimalString({ amount: -12900, currency: 'SAR' }), '-129.00');
  assert.equal(toDecimalString({ amount: 9007199254740991, currency: 'SAR' }), '90071992547409.91');
  assert.match(formatMoney({ amount: 12900, currency: 'SAR' }, 'ar'), /129\.00/);
  assert.match(formatMoney({ amount: 1500, currency: 'JPY' }, 'en'), /1,500$/);
  assert.match(formatMoney({ amount: 1500, currency: 'KWD' }, 'en'), /1\.500/);
  assert.equal(formatMoney({ amount: 1.5, currency: 'SAR' }), '');
  assert.equal(parseMajor('١٢٫٥', 'SAR'), 1250);
  assert.equal(parseMajor('1.234', 'SAR'), null);
  assert.equal(parseMajor('1.234', 'KWD'), 1234);
});
test('parseMajor never guesses what a separator means', () => {
  const cases = {
    SAR: { '1,234': 123400, '1,234,567.89': 123456789, '1234.5': 123450, '1٬234٫50': 123450, '١٬٢٣٤٫٥': 123450, '12٫5': 1250, ' 7 ': 700, '-1,234.5': -123450, '0.05': 5 },
    KWD: { '1,234': 1234000, '1,234.567': 1234567, '1٫234': 1234, '0.005': 5 },
    JPY: { '1,234': 1234, '1500': 1500, '1٬234٬567': 1234567 },
  };
  for (const [currency, values] of Object.entries(cases)) for (const [text, amount] of Object.entries(values)) assert.equal(parseMajor(text, currency), amount, `${text} ${currency}`);
  const malformed = ['1,2', '1,23', '12,34,5', '1234,567', '1,2345', '0,123', ',123', '1,', '1,,234', '1,234٬567', '1٬2', '1.2.3', '1٫2.3', '1.2٫3', '1.234,5', '1.', '.', '', ' ', '1 234', '1،234', '1e3', 'abc', '99999999999999999999', null];
  for (const currency of ['SAR', 'KWD', 'JPY']) for (const text of malformed) assert.equal(parseMajor(text, currency), null, `${text} ${currency}`);
  for (const [text, currency] of [['1.234', 'SAR'], ['1.500', 'SAR'], ['1.2345', 'KWD'], ['1.5', 'JPY'], ['1٫0', 'JPY']]) assert.equal(parseMajor(text, currency), null, `${text} ${currency}`);
});
test('the currency table is frozen and matches the formatter', () => {
  assert.ok(Object.isFrozen(CURRENCY_EXPONENTS));
  for (const [code, exponent] of Object.entries(CURRENCY_EXPONENTS)) {
    assert.equal(exponentOf(code.toLowerCase()), exponent);
    assert.match(toDecimalString({ amount: 1234, currency: code }), exponent ? /^1\.234$/ : /^1234$/);
  }
  assert.equal(exponentOf('constructor'), 2);
});
test('i18n: flat, nested, fallback, variables and Arabic plurals', () => {
  const i = createI18n({ locale: 'ar', dictionaries: [{ a: { b: 'س {x}' }, n: { zero: '0', one: '1', two: '2', few: 'f{count}', many: 'm{count}', other: 'o{count}' } }], fallback: [{ 'c.d': 'fb' }] });
  assert.equal(i.dir, 'rtl');
  assert.equal(i.t('a.b', { x: 5 }), 'س 5');
  assert.equal(i.t('c.d'), 'fb');
  assert.equal(i.t('missing.key'), 'missing.key');
  assert.deepEqual([0, 1, 2, 3, 11, 100].map((count) => i.t('n', { count })), ['0', '1', '2', 'f3', 'm11', 'o100']);
});
test('slot isolates errors, ignores plain strings and leaves a client placeholder', () => {
  const errors = [];
  const ctx = { slots: { 'home.main': [raw('<p>1</p>'), () => { throw new Error('x'); }, '<b>no</b>', raw('<p>2</p>')] }, onError: (e) => errors.push(e) };
  assert.equal(slot('home.main', ctx).toString(), '<div class="fs-layout__slot" data-fs-slot="home.main"><p>1</p><p>2</p></div>');
  assert.equal(errors.length, 1);
  assert.equal(slot('other', ctx).toString(), '');
  assert.match(slot('other', { client: true }).toString(), /data-fs-slot="other"/);
});
test('phone numbers normalise to E.164', () => {
  for (const input of ['0501234567', '501234567', '966501234567', '+966 50 123 4567', '00966501234567', '٠٥٠١٢٣٤٥٦٧']) assert.equal(toE164(input, 'SA'), '+966501234567', input);
  assert.equal(toE164('12', 'SA'), null);
  assert.deepEqual(splitPhone('+96590001234'), { country: 'KW', national: '90001234' });
});
