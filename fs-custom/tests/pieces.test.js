import test from 'node:test';
import assert from 'node:assert/strict';
import { initCookieNote, initPieceForm, pieceErrorKey } from '../client/pieces.js';
import { numberIn } from '../marketing/stats.js';
import { validateSections } from '../schema/engine.js';
import { pageTemplates, sectionSchemas } from '../schema/sections.js';
import { renderSection } from '../sections.js';
import { NEWSLETTER_CONSENT_VERSION } from '../../fs-core/fs-sdk.js';
import { context, json, read } from './helpers.js';

const L = (en, ar = en) => ({ ar, en });
const draw = (type, settings = {}, extra = {}, at = { index: 1 }) => {
  const r = validateSections(null, [{ id: 'x', type, settings }]);
  assert.deepEqual(r.errors, []);
  return String(renderSection(r.sections[0], null, context('en', { csrf: 'tok', ...extra }), at));
};
const store = { name: 'Demo', logo: null, contact: { email: 'a@b.co', phone: '+966 50 000', whatsapp: '00966500000' }, social: [{ type: 'tiktok', url: 'https://tiktok.com/@x' }] };

test('a section without the merchant\'s own content is hidden in the shop and explains itself in the editor', () => {
  for (const type of ['stats', 'big-quote', 'logo-marquee', 'link-page']) {
    assert.equal(draw(type), '', type);
    assert.match(draw(type, {}, { preview: true }), /fs-section__hint/, type);
  }
  assert.equal(draw('big-quote', { quote: L('Good') }), '', 'a quote without a name is not shown');
});

test('newsletter: posts without JavaScript, with the consent version and its fixed sentence', () => {
  const s = draw('newsletter-band');
  for (const part of ['method="post"', 'action="/en/newsletter"', 'name="csrf" value="tok"', `name="consentVersion" value="${NEWSLETTER_CONSENT_VERSION}"`, 'You can unsubscribe at any time']) assert.ok(s.includes(part), part);
  assert.match(s, /<input[^>]*name="email"[^>]*required/);
});

test('contact: the fields the server reads, the hidden trap, and only the ways the store saved', () => {
  const s = draw('contact-form', { topics: [{ text: L('Order') }], ask_phone: true }, { store });
  for (const n of ['name', 'email', 'phone', 'topic', 'message', 'subject_ref', 'csrf']) assert.ok(s.includes(`name="${n}"`), n);
  assert.doesNotMatch(s.match(/<input[^>]*name="email"[^>]*>/)[0], /required/, 'one of email and phone is enough');
  assert.ok(s.includes('mailto:a@b.co') && s.includes('tel:+96650000') && s.includes('https://wa.me/966500000'));
  const bare = draw('contact-form');
  assert.doesNotMatch(bare, /fs-section__ways|fs-section__reply|name="phone"/);
  assert.match(bare.match(/<input[^>]*name="email"[^>]*>/)[0], /required/);
});

test('floating pieces: no invented presence, and the cookie note waits for the client', () => {
  const chat = draw('contact-bubble', {}, { store });
  assert.match(chat, /<details/);
  assert.doesNotMatch(chat, /online|badge/i);
  assert.match(draw('cookie-note'), /<aside[^>]* hidden/);
  assert.doesNotMatch(draw('cookie-note', {}, { preview: true }), /<aside[^>]* hidden/);
});

test('stats: bars and trend come only from given figures', () => {
  assert.deepEqual(['11 days', '٣٫٥', '1,200', 'x', '٪٣٨'].map(numberIn), [11, 3.5, 1200, null, 38]);
  const s = draw('stats', { items: [{ value: '4', label: L('a'), before: L('11 days'), now: L('7 days') }, { value: '38%', label: L('b'), points: '1, 2, 5' }, { value: '9', label: L('c'), before: L('11'), points: '1,2' }] });
  assert.equal(s.match(/<progress/g).length, 2);
  assert.match(s, /max="11" value="7"/);
  assert.equal(s.match(/fs-features__trend"/g).length, 1);
  assert.equal(s.match(/fs-features__ring/g).length, 1);
});

test('lights are off until chosen, and moving names can be stopped', () => {
  assert.doesNotMatch(draw('newsletter-band') + draw('hero'), /__shine|--trace/);
  assert.match(draw('hero', { shimmer: true }), /fs-section-title__shine/);
  assert.match(draw('custom-section', { trace: true }), /fs-section--trace/);
  assert.match(draw('logo-marquee', { items: [{ name: L('N') }] }), /fs-section__pause"><input type="checkbox"/);
  const reduced = read('fs-custom/marketing/pieces.css').split('@media (prefers-reduced-motion: reduce)')[1];
  for (const c of ['fs-section__track', 'fs-section-title__shine', 'fs-section--trace']) assert.ok(reduced.includes(c), c);
});

test('hostile text stays text', () => {
  const evil = '"><img src=x onerror=alert(1)>';
  const s = [draw('big-quote', { quote: L(`a ${evil}`), phrase: L(evil), name: L(evil) }), draw('logo-marquee', { items: [{ name: L(evil) }] }), draw('link-page', { title: L(evil), items: [{ label: L(evil), url: '/x' }] }, { store: { ...store, contact: { email: evil } } }), draw('contact-form', { topics: [{ text: L(evil.slice(0, 40)) }] })].join('');
  assert.doesNotMatch(s, /<img src=x/);
});

test('ready pages validate, use home sections, and show no sample content before the merchant fills them', () => {
  const allowed = json('fs-guards/section-types.json').types;
  assert.deepEqual(pageTemplates.map((t) => t.id), ['saas-landing', 'links']);
  for (const t of pageTemplates) {
    const r = validateSections(null, t.sections);
    assert.deepEqual([r.errors, r.warnings], [[], []], t.id);
    for (const s of t.sections) assert.ok(allowed.includes(s.type) && sectionSchemas[s.type].slots.includes(t.slot), s.type);
    for (const [i, s] of r.sections.entries()) assert.doesNotMatch(String(renderSection(s, [], context('en'), { index: i })), /undefined|fs-testimonials|fs-section__name/, s.type);
  }
});

test('client: errors are said in the visitor\'s language, and every key exists', () => {
  const en = json('fs-custom/i18n/en.json');
  const errors = [{ code: 'VALIDATION', fields: { email: 'x' } }, { code: 'VALIDATION', fields: { topic: 'x' } }, { code: 'RATE_LIMITED' }, { code: 'NETWORK' }, { code: 'PREVIEW_DISABLED' }, new Error('x'), undefined, ...['name', 'phone', 'message'].map((f) => ({ code: 'VALIDATION', fields: { [f]: 'x' } }))];
  assert.equal(pieceErrorKey(errors[0]), 'custom.form.error_email');
  for (const e of errors) assert.ok(pieceErrorKey(e) in en, pieceErrorKey(e));
  assert.equal(initPieceForm({ dataset: { fsPiece: 'other' }, querySelector: () => ({}) }, {}), undefined);
});

test('client: a closed cookie note stays closed, and blocked storage does not break it', () => {
  const button = { on: null, addEventListener(_t, fn) { this.on = fn; }, removeEventListener() {} };
  const note = () => ({ hidden: true, querySelector: () => button });
  const saved = new Map();
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const put = (value) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value });
  try {
    put({ getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) });
    const first = note();
    initCookieNote(first, { ctx: {} });
    assert.equal(first.hidden, false);
    button.on();
    assert.equal(first.hidden, true);
    const second = note();
    initCookieNote(second, { ctx: {} });
    assert.equal(second.hidden, true);
    put(null);
    const third = note();
    initCookieNote(third, { ctx: {} });
    assert.equal(third.hidden, false);
  } finally { if (before) Object.defineProperty(globalThis, 'localStorage', before); else delete globalThis.localStorage; }
});

test('additions keep saved content as it was: promo tone, steps button, questions card, verified buyers', () => {
  assert.match(draw('promo-banner'), /fs-promo-banner--ink/);
  assert.match(draw('promo-banner', { tone: 'primary' }), /fs-promo-banner--primary/);
  assert.doesNotMatch(draw('steps'), /fs-section__after/);
  assert.match(draw('steps', { label: L('Start'), url: '/products' }), /fs-section__after.*Start/s);
  const items = [{ question: L('Q'), answer: L('A') }];
  assert.doesNotMatch(draw('faq', { items }), /fs-section__ask/);
  assert.match(draw('faq', { items, ask_title: L('More?'), ask_label: L('Write') }), /fs-section__ask.*href="\/en\/contact"/s);
  const say = (verified) => String(renderSection(validateSections(null, [{ id: 't', type: 'testimonials' }]).sections[0], [{ body: 'Good', name: 'Sara', rating: 5, verified }], context('en'), { index: 1 }));
  assert.match(say(true), /Verified buyer/);
  for (const v of [false, undefined, 'yes']) assert.doesNotMatch(say(v), /Verified buyer/);
});

test('promo strip: one message stays a plain line; more take turns, can be stopped and stand still with reduced motion', () => {
  const one = draw('promo-banner');
  assert.doesNotMatch(one, /--turns|__pause|__list/);
  const s = draw('promo-banner', { text: L('A'), more: [{ text: L('B') }, { text: L('<b>C</b>') }] });
  assert.match(s, /--turns-3/);
  assert.equal(s.match(/<li class="fs-promo-banner__text">/g).length, 3);
  assert.match(s, /<input type="checkbox" aria-label="Pause movement">/);
  assert.doesNotMatch(s, /<b>C/);
  assert.ok(validateSections(null, [{ type: 'promo-banner', settings: { more: Array(4).fill({ text: L('x') }) } }]).errors.length, 'at most three more');
  const reduced = read('fs-custom/marketing/pieces.css').split('@media (prefers-reduced-motion: reduce)')[1];
  assert.match(reduced, /promo-banner__list > \.fs-promo-banner__text \{[^}]*animation: none/);
});

test('the cookie note steps aside only while the focused control is behind it, in the editor too', () => {
  const root = { style: { setProperty() {} }, addEventListener(_t, fn) { this.on = fn; }, removeEventListener() { this.on = null; } };
  const saved = ['document', 'requestAnimationFrame'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  const put = (k, value) => Object.defineProperty(globalThis, k, { configurable: true, writable: true, value });
  const box = (top, bottom) => ({ getBoundingClientRect: () => ({ top, bottom, left: 0, right: 300 }) });
  let aside = null;
  const note = { hidden: false, ...box(500, 700), querySelector: () => null, contains: () => false, toggleAttribute(name, on) { assert.equal(name, 'data-fs-aside'); aside = on; } };
  try {
    put('document', { documentElement: root }); put('requestAnimationFrame', (fn) => fn());
    const stop = initCookieNote(note, { ctx: { preview: true } });
    root.on({ target: box(600, 644) }); assert.equal(aside, true);
    root.on({ target: box(200, 244) }); assert.equal(aside, false);
    stop(); assert.equal(root.on, null);
  } finally { for (const [k, d] of saved) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
});
