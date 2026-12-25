/** Shared helpers for custom components. No DOM access. */
import { html, attrs, cx, safeUrl, SafeHtml } from '../../fs-core/shared/html.js';
import { resolveState, view } from '../../fs-core/shared/state.js';
import { formatDate } from '../../fs-core/shared/money.js';

export { html, attrs, cx, safeUrl, SafeHtml, resolveState, view };

/** Localised setting ({ar,en} or string) => string, falling back to the other language. */
export function loc(value, ctx) {
  if (value == null) return '';
  if (typeof value !== 'object') return String(value);
  const locale = String(ctx?.locale ?? 'ar').split('-')[0];
  return value[locale] || value[ctx?.store?.defaultLocale] || value.en || value.ar || '';
}

/** Merchant links are stored without a locale prefix; ctx.url() adds it to same-site paths. */
export function href(url, ctx) {
  const safe = safeUrl(url);
  return safe.startsWith('/') && !/^\/(assets|uploads)\//.test(safe) ? safeUrl(ctx.url(safe)) : safe;
}
export const productUrl = (product, ctx) => href(`/p/${encodeURIComponent(product.slug)}`, ctx);

export const clampLevel = (level, fallback = 2) => (Number.isInteger(level) && level >= 1 && level <= 6 ? level : fallback);
export function heading(level, className, content, extra = {}) {
  const tag = `h${clampLevel(level)}`;
  return html([`<${tag}`, '>', `</${tag}>`], attrs({ class: className, ...extra }), content);
}

export const money = (value, ctx) => html`<bdi>${ctx.formatMoney(value)}</bdi>`;
export const sr = (text) => html`<span class="fs-app__sr">${text}</span>`;
export const dateTime = (iso, ctx, options) => formatDate(iso, ctx.locale, { timeZone: ctx.store?.timezone ?? 'UTC', ...options });

/** Small decorative pieces (icon, badge, button…): quiet in every non-ready state. */
export function inline({ block, tag = 'span', mods = [], state, attributes = {}, ready }) {
  const open = attrs({
    ...attributes,
    class: cx(block, mods.filter(Boolean).map((m) => `${block}--${m}`)),
    'data-fs-state': state,
    'aria-hidden': state === 'loading' ? 'true' : attributes['aria-hidden'],
    hidden: state === 'empty' || state === 'error',
  });
  return html([`<${tag}`, '>', `</${tag}>`], open, state === 'ready' ? ready() : '');
}

/** Container utilities (shadow, border, hover…): one block class around trusted children. */
export function wrapper(block, defaults = {}) {
  return (props = {}, ctx) => {
    const { children, variant = defaults.variant, tag = 'div' } = props;
    return view({
      block, tag: /^(div|section|article|p|span|li|figure|aside)$/.test(tag) ? tag : 'div', mods: [variant && String(variant).replace(/[^a-z0-9-]/g, '')],
      state: resolveState(props, children == null || children === ''), props, ctx, skeleton: { count: 2 },
      attributes: defaults.attributes?.(props) ?? {}, ready: () => children,
    });
  };
}

/** Needs a choice before it can go in the cart. */
export const needsChoice = (p) => (p.variants?.length ?? 0) > 1 || (p.options?.length ?? 0) > 0
  || p.type === 'booking' || (p.bookingSlots?.length ?? 0) > 0 || (p.fields ?? []).some((f) => f.required);

/** Whole-number saving, display only (both amounts come from the server). */
export function savingPercent(price, compareAt) {
  if (!price || !compareAt || price.currency !== compareAt.currency || compareAt.amount <= price.amount) return 0;
  return Math.floor(((compareAt.amount - price.amount) * 100) / compareAt.amount);
}
export const hasPriceRange = (p) => new Set((p.variants ?? []).map((v) => v.price?.amount)).size > 1;
export const lowestPrice = (p) => (p.variants ?? []).reduce((low, v) => (v.price && v.price.amount < low.amount ? v.price : low), p.price);
