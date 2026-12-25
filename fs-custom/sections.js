/** Section registry: schema (pure data) + component + render(settings, data, ctx) => SafeHtml. */
import { html, loc } from './shared/kit.js';
import { sectionSchemas } from './schema/sections.js';
import { defaults } from './schema/engine.js';
import { section } from './home/section.js';
import { hero } from './home/hero.js';
import { slider } from './home/slider.js';
import { carousel } from './home/carousel.js';
import { customSection } from './home/custom-section.js';
import { banner } from './marketing/banner.js';
import { promoBanner } from './marketing/promo-banner.js';
import { features } from './marketing/features.js';
import { testimonials } from './marketing/testimonials.js';
import { faq } from './marketing/faq.js';
import { landing } from './marketing/landing.js';
import { ask, hint, shine } from './marketing/parts.js';
import { stats } from './marketing/stats.js';
import { bigQuote } from './marketing/big-quote.js';
import { newsletter } from './marketing/newsletter.js';
import { contact } from './marketing/contact.js';
import { contactBubble } from './marketing/contact-bubble.js';
import { logoMarquee } from './marketing/logo-marquee.js';
import { links } from './marketing/links.js';
import { cookieNote } from './marketing/cookie-note.js';
import { categoryGrid } from './categories/category-grid.js';
import { planCard } from './plans/plan-card.js';
import { planComparison } from './plans/plan-comparison.js';
import { platformCard } from './plans/platform-card.js';
import { productCard } from './products/product-card.js';
import { buttonStyle } from './components/button-style.js';
import { typography } from './components/typography.js';
import { icon } from './components/icon.js';

/** Data may arrive as an array, `{items}` or `{<kind>: []}`; null/undefined means the fetch failed. */
function rows(data, kind) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return Array.isArray(data?.[kind]) ? data[kind] : null;
}
const picture = (image, ctx) => (image?.url ? { ...image, alt: loc(image.alt, ctx) } : null);
const action = (s, ctx, prefix = '') => {
  const label = loc(s[`${prefix}label`], ctx);
  return label && s[`${prefix}url`] ? { label, url: s[`${prefix}url`] } : null;
};
const here = (ctx) => ctx.section ?? {};
/** The first section of the home page carries the page's h1 and its LCP image. */
const isLead = (ctx) => here(ctx).index === 0 && here(ctx).slot === 'home.main';
const isSecond = (ctx) => here(ctx).index === 1 && here(ctx).slot === 'home.main';
/** A row that opens the page: two pictures come first, the rest of a wide screen's row right behind them. */
const firstRow = (i) => i < 2 || (i < 4 && 'soon');
/** The section after the opening one often starts on the first screen: load its first pictures now, without outranking the opening picture. */
const eagerAt = (ctx, i) => (isLead(ctx) ? firstRow(i) : isSecond(ctx) && i < 2 && 'soon');
const CONTAINED = new Set(['product.after-details', 'cart.before-items', 'cart.after-summary', 'checkout.before', 'order-confirmation.after', 'account.after', 'category.before-grid']);

const titleOf = (s, ctx) => (s.shimmer ? shine(loc(s.title, ctx)) : loc(s.title, ctx));
/** The second name is the light that runs around the card. */
const named = (name, s) => [name, s.trace && 'trace'].filter(Boolean).join(' fs-section--') || undefined;

function frame(s, ctx, children, extra = {}) {
  return section({
    id: here(ctx).id ? `s-${here(ctx).id}` : undefined, title: titleOf(s, ctx), eyebrow: loc(s.eyebrow, ctx), text: loc(s.text, ctx), tone: s.tone,
    contained: CONTAINED.has(here(ctx).slot), level: isLead(ctx) ? 1 : 2, children, ...extra,
  }, ctx);
}
/** Pieces that place their own title inside the design; the section is named for screen readers. */
function piece(name, s, ctx, children, extra = {}) {
  return section({ id: here(ctx).id ? `s-${here(ctx).id}` : undefined, tone: s.tone, contained: CONTAINED.has(here(ctx).slot), name: named(name, s), label: loc(s.title, ctx) || undefined, children, ...extra }, ctx);
}
const pieceId = (ctx) => `p-${here(ctx).id ?? 'x'}`;
const level = (ctx) => (isLead(ctx) ? 1 : 2);
/** Data-driven sections: failed fetch => error state, nothing to show => hidden on the live store, visible in preview. */
function withRows(list, ctx, s, draw, empty) {
  if (list === null) return frame(s, ctx, null, { state: 'error' });
  if (list.length === 0) return ctx.preview ? frame(s, ctx, empty()) : html``;
  return frame(s, ctx, draw(list), { action: action(s, ctx, 'more_') });
}
// Cards sit one level under the title above them; a lead section holds the page h1.
const cardLevel = (s, ctx) => (loc(s.title, ctx) && !isLead(ctx) ? 3 : 2);
const productGrid = (items, s, ctx) => html`<ul class="fs-section__grid fs-section__grid--cols-${s.columns ?? 4}">${items.map((product, i) => html`<li class="fs-section__item">${productCard({ product, open: true, level: cardLevel(s, ctx), eager: eagerAt(ctx, i) }, ctx)}</li>`)}</ul>`;
const emptyProducts = (ctx) => () => productCard({ state: 'empty' }, ctx);
const itemsOf = (s, ctx, map) => (s.items ?? []).map((item) => map(item, ctx));
const listSection = (component, variant, map) => (s, _data, ctx) => {
  const items = itemsOf(s, ctx, map);
  if (!items.length && !ctx.preview) return html``;
  const button = variant === 'steps' && action(s, ctx);
  return frame(s, ctx, html`${component({ items, variant, columns: s.columns, level: cardLevel(s, ctx) }, ctx)}${button ? html`<div class="fs-section__after">${buttonStyle({ label: button.label, href: button.url }, ctx)}</div>` : ''}`, { name: named(variant === 'bar' && 'compact', s) });
};

const renderers = {
  hero: [hero, (s, _d, ctx) => hero({
    eyebrow: loc(s.eyebrow, ctx), title: titleOf(s, ctx), text: loc(s.text, ctx), image: picture(s.image, ctx), layout: s.layout, primary: action(s, ctx, 'primary_'), secondary: action(s, ctx, 'secondary_'),
    points: (s.points ?? []).map((p) => loc(p.text, ctx)).filter(Boolean), level: isLead(ctx) ? 1 : 2, eager: isLead(ctx),
  }, ctx)],
  slider: [slider, (s, _d, ctx) => slider({
    label: loc(s.title, ctx), autoplay: s.autoplay, interval: s.interval, level: isLead(ctx) ? 1 : 2, eager: isLead(ctx) || (isSecond(ctx) && 'soon'),
    slides: (s.slides ?? []).map((x) => ({ image: picture(x.image, ctx), title: loc(x.title, ctx), text: loc(x.text, ctx), ...(action(x, ctx) ?? {}) })),
  }, ctx)],
  banner: [banner, (s, _d, ctx) => (loc(s.title, ctx) || s.image?.url || ctx.preview
    ? frame({ tone: 'plain' }, ctx, banner({ eyebrow: loc(s.eyebrow, ctx), title: loc(s.title, ctx), text: loc(s.text, ctx), code: s.code, image: picture(s.image, ctx), action: action(s, ctx), size: s.size, note: here(ctx).slot === 'product.after-details', level: isLead(ctx) ? 1 : 2, eager: isLead(ctx) }, ctx)) : html``)],
  'promo-banner': [promoBanner, (s, _d, ctx) => promoBanner({ text: loc(s.text, ctx), more: (s.more ?? []).map((m) => loc(m.text, ctx)), code: s.code, action: action(s, ctx), tone: s.tone }, ctx)],
  'category-grid': [categoryGrid, (s, data, ctx) => withRows(rows(data, 'categories'), ctx, s,
    (list) => categoryGrid({ categories: list.slice(0, s.limit), columns: s.columns, layout: s.layout, level: cardLevel(s, ctx), eagerAt: (i) => isLead(ctx) && firstRow(i) }, ctx), () => categoryGrid({ categories: [] }, ctx))],
  'product-grid': [productCard, (s, data, ctx) => withRows(rows(data, 'products'), ctx, s, (list) => productGrid(list, s, ctx), emptyProducts(ctx))],
  'product-carousel': [carousel, (s, data, ctx) => withRows(rows(data, 'products'), ctx, s,
    (list) => carousel({ label: loc(s.title, ctx), items: list.map((product, i) => productCard({ product, level: cardLevel(s, ctx), eager: eagerAt(ctx, i) }, ctx)) }, ctx), emptyProducts(ctx))],
  plans: [planCard, (s, data, ctx) => withRows(rows(data, 'plans') ?? rows(data, 'products'), ctx, s,
    (list) => html`<ul class="fs-section__grid fs-section__grid--plans fs-section__grid--cols-${Math.min(4, Math.max(2, list.length))}">${list.map((plan) => html`<li class="fs-section__item">${planCard({ plan, highlighted: Boolean(s.highlight) && plan.id === s.highlight, highlightLabel: loc(s.highlight_label, ctx), level: cardLevel(s, ctx) }, ctx)}</li>`)}</ul>`,
    () => planCard({ state: 'empty' }, ctx))],
  'plan-comparison': [planComparison, (s, data, ctx) => withRows(rows(data, 'plans') ?? rows(data, 'products'), ctx, s,
    (list) => planComparison({ plans: list.slice(0, 4), caption: loc(s.title, ctx) || undefined, highlight: s.highlight, highlightLabel: loc(s.highlight_label, ctx) }, ctx), () => planComparison({ plans: [] }, ctx))],
  platforms: [platformCard, (s, _d, ctx) => ((s.items ?? []).length || ctx.preview ? frame(s, ctx, s.items?.length
    ? html`<ul class="fs-section__grid fs-section__grid--tiles">${s.items.map((p) => html`<li class="fs-section__item">${platformCard({ name: loc(p.name, ctx), logo: picture(p.logo, ctx), iconName: p.icon, note: loc(p.note, ctx), url: p.url, level: cardLevel(s, ctx) }, ctx)}</li>`)}</ul>`
    : platformCard({ state: 'empty' }, ctx)) : html``)],
  features: [features, listSection(features, 'grid', (f, ctx) => ({ icon: f.icon, title: loc(f.title, ctx), text: loc(f.text, ctx) }))],
  'trust-bar': [features, listSection(features, 'bar', (f, ctx) => ({ icon: f.icon, title: loc(f.title, ctx), text: loc(f.text, ctx) }))],
  stats: [stats, (s, _d, ctx) => {
    const items = itemsOf(s, ctx, (f) => ({ value: f.value, title: loc(f.label, ctx), before: loc(f.before, ctx), now: loc(f.now, ctx), points: f.points, beforeLabel: ctx.t('custom.stats.before'), nowLabel: ctx.t('custom.stats.now') }));
    if (!items.length) return ctx.preview ? frame(s, ctx, hint('custom.hint.stats', ctx)) : html``;
    return frame(s, ctx, stats({ items }, ctx), { action: action(s, ctx, 'more_') });
  }],
  steps: [features, listSection(features, 'steps', (f, ctx) => ({ title: loc(f.title, ctx), text: loc(f.text, ctx) }))],
  testimonials: [testimonials, (s, data, ctx) => {
    const manual = s.source === 'manual';
    const list = manual ? itemsOf(s, ctx, (t) => ({ quote: loc(t.quote, ctx), name: loc(t.name, ctx), role: loc(t.role, ctx) || null })) : rows(data, 'reviews');
    return withRows(list, ctx, s, (all) => testimonials({ label: loc(s.title, ctx), items: manual ? all : all.slice(0, s.limit).map((t) => (t.verified === true ? { ...t, role: ctx.t('custom.reviews.verified') } : t)) }, ctx), () => testimonials({ items: [] }, ctx));
  }],
  faq: [faq, (s, _d, ctx) => {
    const items = itemsOf(s, ctx, (f) => ({ question: loc(f.question, ctx), answer: loc(f.answer, ctx) }));
    return items.length || ctx.preview ? frame(s, ctx, html`${faq({ items }, ctx)}${ask({ title: loc(s.ask_title, ctx), text: loc(s.ask_text, ctx), action: action(s, ctx, 'ask_') }, ctx)}`, { name: 'narrow' }) : html``;
  }],
  'rich-text': [typography, (s, _d, ctx) => {
    const text = loc(s.body, ctx);
    return text || ctx.preview ? frame(s, ctx, typography({ text, align: s.align }, ctx), { name: s.align === 'center' ? 'centered' : 'narrow' }) : html``;
  }],
  'custom-section': [customSection, (s, _d, ctx) => frame({ tone: s.tone }, ctx, customSection({
    title: loc(s.title, ctx), body: loc(s.body, ctx), image: picture(s.image, ctx), mediaSide: s.media_side, action: action(s, ctx), level: isLead(ctx) ? 1 : 2, eager: isLead(ctx),
  }, ctx), { name: named('', s) })],
  landing: [landing, (s, data, ctx) => frame({ tone: 'plain' }, ctx, landing({
    title: loc(s.title, ctx), text: loc(s.text, ctx), image: picture(s.image, ctx), points: (s.points ?? []).map((p) => loc(p.text, ctx)).filter(Boolean), action: action(s, ctx),
    products: rows(data, 'products') ?? [], note: loc(s.note, ctx), level: isLead(ctx) ? 1 : 2, eager: isLead(ctx),
  }, ctx))],
  services: [productCard, (s, data, ctx) => withRows(rows(data, 'products'), ctx, s, (list) => productGrid(list, s, ctx), emptyProducts(ctx))],
  'booking-cta': [banner, (s, _d, ctx) => {
    const phone = /^\+?[0-9 ()-]{5,24}$/.test(s.phone ?? '') ? s.phone : '';
    const hours = loc(s.hours, ctx);
    return frame({ tone: 'brand' }, ctx, html`${customSection({
      title: loc(s.title, ctx), body: loc(s.text, ctx), image: picture(s.image, ctx), level: isLead(ctx) ? 1 : 2, eager: isLead(ctx), action: action(s, ctx),
    }, ctx)}${hours || phone ? html`<ul class="fs-section__facts">${hours ? html`<li>${icon({ name: 'clock' }, ctx)}<span>${hours}</span></li>` : ''}${phone ? html`<li>${icon({ name: 'phone' }, ctx)}<a class="fs-section__fact-link" href="tel:${phone.replace(/[^+0-9]/g, '')}"><bdi dir="ltr">${phone}</bdi></a></li>` : ''}</ul>` : ''}`, { name: 'booking' });
  }],
  'big-quote': [bigQuote, (s, _d, ctx) => {
    const quote = loc(s.quote, ctx), name = loc(s.name, ctx);
    if (!quote || !name) return ctx.preview ? piece('piece', s, ctx, hint('custom.hint.quote', ctx)) : html``;
    return piece('piece', s, ctx, bigQuote({ quote, name, phrase: loc(s.phrase, ctx), role: loc(s.role, ctx), photo: picture(s.photo, ctx), facts: (s.facts ?? []).map((f) => ({ value: loc(f.value, ctx), label: loc(f.label, ctx) })) }, ctx));
  }],
  'newsletter-band': [newsletter, (s, _d, ctx) => piece('piece', s, ctx, newsletter({ id: pieceId(ctx), title: titleOf(s, ctx), text: loc(s.text, ctx), code: s.code, button: loc(s.label, ctx), level: level(ctx) }, ctx))],
  'contact-form': [contact, (s, _d, ctx) => piece('piece', s, ctx, contact({
    id: pieceId(ctx), eyebrow: loc(s.eyebrow, ctx), title: titleOf(s, ctx), text: loc(s.text, ctx), reply: loc(s.reply, ctx), address: loc(s.address, ctx), hours: loc(s.hours, ctx), askPhone: s.ask_phone,
    topicLabel: loc(s.topic_label, ctx), topics: (s.topics ?? []).map((t) => loc(t.text, ctx)).filter(Boolean), button: loc(s.label, ctx), level: level(ctx),
  }, ctx))],
  'contact-bubble': [contactBubble, (s, _d, ctx) => piece('floating', s, ctx, contactBubble({
    name: loc(s.name, ctx) || ctx.store?.name, reply: loc(s.reply, ctx), message: loc(s.text, ctx), links: (s.links ?? []).map((l) => action(l, ctx)).filter(Boolean),
  }, ctx), { bleed: true, tone: 'floating', label: ctx.t('custom.chat.open') })],
  'logo-marquee': [logoMarquee, (s, _d, ctx) => {
    const items = itemsOf(s, ctx, (x) => ({ name: loc(x.name, ctx), note: loc(x.note, ctx), logo: picture(x.logo, ctx) })).filter((x) => x.name);
    if (!items.length) return ctx.preview ? piece('piece', s, ctx, hint('custom.hint.names', ctx)) : html``;
    return piece('moving', s, ctx, logoMarquee({ eyebrow: loc(s.eyebrow, ctx), title: titleOf(s, ctx), items, level: level(ctx) }, ctx), { bleed: true });
  }],
  'link-page': [links, (s, _d, ctx) => {
    const items = itemsOf(s, ctx, (l) => ({ ...action(l, ctx), icon: l.icon })).filter((l) => l.url);
    if (!items.length && !ctx.preview) return html``;
    const logo = ctx.store?.logo?.url ?? ctx.store?.logo;
    const card = links({ picture: picture(s.image, ctx) ?? (logo ? { url: logo, width: 144, height: 144 } : null), title: loc(s.title, ctx) || ctx.store?.name, handle: s.handle, text: loc(s.text, ctx), items, contacts: s.contacts, level: level(ctx) }, ctx);
    return piece('piece', s, ctx, items.length ? card : html`${card}${hint('custom.hint.links', ctx)}`);
  }],
  'cookie-note': [cookieNote, (s, _d, ctx) => piece('floating', { ...s, tone: 'floating' }, ctx, cookieNote({ id: pieceId(ctx), title: loc(s.title, ctx), text: loc(s.text, ctx), action: action(s, ctx) }, ctx), { bleed: true })],
};

export const sections = Object.freeze(Object.fromEntries(Object.entries(sectionSchemas).map(([type, schema]) => {
  const [component, render] = renderers[type];
  return [type, Object.freeze({ type, label: schema.label, description: schema.description, component, schema, slots: schema.slots, data: schema.data, render })];
})));

/**
 * Renders one validated section instance. Hidden, disabled and unknown sections give ''.
 * `position` = { index } within its slot. Errors propagate to the caller's slot isolation.
 */
export function renderSection(instance, data, ctx, position = {}) {
  const def = Object.hasOwn(sections, instance?.type ?? '') ? sections[instance.type] : null;
  if (!def || instance.hidden || instance.disabled) return html``;
  const settings = { ...defaults(def.schema), ...instance.settings };
  return def.render(settings, data, { ...ctx, section: { id: instance.id, slot: instance.slot, index: position.index } });
}
