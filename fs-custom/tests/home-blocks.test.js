import test from 'node:test';
import assert from 'node:assert/strict';
import { context, plan, product, sar } from './helpers.js';
import { hero } from '../home/hero.js';
import { sectionTitle } from '../home/section-title.js';
import { banner } from '../marketing/banner.js';
import { faq } from '../marketing/faq.js';
import { features } from '../marketing/features.js';
import { testimonials } from '../marketing/testimonials.js';
import { categoryGrid } from '../categories/category-grid.js';
import { planCard } from '../plans/plan-card.js';
import { planComparison } from '../plans/plan-comparison.js';
import { badge } from '../components/badge.js';

const ar = context('ar'), en = context('en');
const count = (s, re) => (String(s).match(re) ?? []).length;

test('the small label over a title is drawn only when the merchant wrote one', () => {
  assert.match(String(hero({ title: 'T', eyebrow: 'New' }, en)), /fs-hero__eyebrow">New</);
  assert.doesNotMatch(String(hero({ title: 'T' }, en)), /eyebrow/);
  assert.match(String(sectionTitle({ title: 'T', eyebrow: 'New' }, en)), /fs-section-title__eyebrow">New</);
  assert.doesNotMatch(String(sectionTitle({ title: 'T' }, en)), /eyebrow/);
});

test('banner: the coupon is a copy button, and the title keeps its words', () => {
  const out = String(banner({ title: '15% off all', code: 'TEN', action: { label: 'Shop', url: '/x' } }, en));
  assert.match(out, /data-fs-action="copy" data-fs-value="TEN"/);
  assert.match(out, /fs-banner__shine"><bdi>15%<\/bdi><\/span> off all/);
  const plain = String(banner({ title: 'Off all' }, en));
  assert.doesNotMatch(plain, /fs-banner__(shine|code|eyebrow)/);
});

test('steps are numbered and never marked as done', () => {
  const out = String(features({ variant: 'steps', columns: 3, items: [{ title: 'A' }, { title: 'B' }] }, en));
  assert.equal(count(out, /fs-features__number/g), 2);
  assert.doesNotMatch(out, /<svg/);
});

test('stats: the ring shows the share written by the merchant, and only a share', () => {
  const draw = (value) => String(features({ variant: 'stats', items: [{ value, title: 'x' }] }, ar));
  assert.match(draw('38%'), /stroke-dasharray="38 100"/);
  assert.match(draw('٪٣٨'), /stroke-dasharray="38 100"/);
  for (const v of ['38', '250%', '4 days']) assert.doesNotMatch(draw(v), /fs-features__ring/);
});

test('testimonials: initials, product and role come from the review; one short review is a quote', () => {
  const three = String(testimonials({ items: [{ name: 'Sara Ali', body: 'Good', productTitle: 'Lamp' }, { name: 'سارة الحربي', body: 'ممتاز' }, { body: 'Fine' }] }, en));
  assert.match(three, />S A</);
  assert.match(three, />س ح</);
  assert.equal(count(three, /fs-testimonials__product/g), 1);
  assert.doesNotMatch(three, /fs-testimonials__role|fs-testimonials__mark/);
  assert.match(String(testimonials({ items: [{ name: 'Sara', body: 'Good' }] }, en)), /fs-testimonials--quote/);
  assert.doesNotMatch(String(testimonials({ items: [{ name: 'Sara', body: 'Good '.repeat(60) }] }, en)), /fs-testimonials--quote/);
});

test('faq: more than six questions become cards', () => {
  const items = (n) => Array.from({ length: n }, (_, i) => ({ question: `Q${i}`, answer: 'A' }));
  assert.doesNotMatch(String(faq({ items: items(6) }, en)), /fs-faq--cards/);
  assert.match(String(faq({ items: items(7) }, en)), /fs-faq--cards/);
});

test('category chips are links; the count appears only when it is known', () => {
  const out = String(categoryGrid({ layout: 'chips', categories: [{ slug: 'home', title: 'Home', productCount: 4 }, { slug: 'a b', title: 'New' }] }, en));
  assert.match(out, /href="\/en\/c\/home"/);
  assert.match(out, /href="\/en\/c\/a%20b"/);
  assert.equal(count(out, /fs-category-grid__count/g), 1);
});

test('plans: only lengths really on sale are listed, and every plan keeps price and button', () => {
  const variants = [['month', 1, 4900, true], ['year', 1, 39900, true], ['month', 3, 12900, false]].map(([interval, intervalCount, amount, inStock], i) => ({ id: `v${i}`, optionValueIds: [], price: sar(amount), inStock, plan: { interval, intervalCount } }));
  assert.equal(count(planCard({ plan: { ...plan('a'), variants } }, en), /<li class="fs-plan-card__term"/g), 2);
  assert.doesNotMatch(String(planCard({ plan: plan('a') }, en)), /fs-plan-card__terms/);
  const table = String(planComparison({ plans: [plan('a'), plan('b')], highlight: 'b', highlightLabel: 'Most picked' }, en));
  assert.equal(count(table, /class="fs-plan-comparison__price"/g), 2);
  assert.equal(count(table, /Most picked/g), 1);
  assert.equal(count(table, /fs-button-style--primary/g), 1);
  assert.equal(count(table, /fs-button-style--outline/g), 1);
  assert.doesNotMatch(String(planComparison({ plans: [plan('a'), product()] }, en)), /fs-plan-comparison__lit/);
});

test('badge: a state may be marked as still waiting', () => {
  assert.match(String(badge({ label: 'Late', tone: 'danger', live: true })), /fs-badge--danger fs-badge--live/);
  assert.doesNotMatch(String(badge({ label: 'Paid', tone: 'success' })), /live/);
});
