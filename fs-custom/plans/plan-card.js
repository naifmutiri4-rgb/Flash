import { html, heading, money, resolveState, savingPercent, sr, view } from '../shared/kit.js';
import { badge } from '../components/badge.js';
import { icon } from '../components/icon.js';
import { buyButton, interval } from '../products/product-card.js';

/** The other lengths a plan is sold for, each at the price the server gave it. */
const termsOf = (product) => {
  const seen = new Map();
  for (const v of product.variants ?? []) {
    const key = v.plan?.interval && v.price && v.inStock !== false ? `${v.plan.interval}:${v.plan.intervalCount ?? 1}` : null;
    if (key && !seen.has(key)) seen.set(key, v);
  }
  return seen.size > 1 ? [...seen.values()] : [];
};

/** planCard({ plan: Product (type subscription), highlighted?, highlightLabel?, level? }) */
export function planCard(props = {}, ctx) {
  const { plan: product, highlighted = false, highlightLabel, level = 3 } = props;
  return view({
    block: 'fs-plan-card', tag: 'article', mods: [highlighted && 'highlighted'], state: resolveState(props, !product), props, ctx, skeleton: { count: 5 },
    attributes: { 'data-fs-product-id': product?.id },
    ready: () => {
      const saving = savingPercent(product.price, product.compareAt);
      const terms = termsOf(product);
      return html`<header class="fs-plan-card__head">
  ${heading(level, 'fs-plan-card__title', product.title)}
  ${highlighted && highlightLabel ? badge({ label: highlightLabel }, ctx) : product.badge ? badge({ label: product.badge }, ctx) : ''}
</header>
<p class="fs-plan-card__price"><span class="fs-plan-card__amount">${money(product.price, ctx)}</span>${product.plan ? html` <span class="fs-plan-card__interval">${interval(product.plan, ctx)}</span>` : ''}</p>
${saving ? html`<p class="fs-plan-card__was">${sr(ctx.t('custom.price.was'))}<del>${money(product.compareAt, ctx)}</del> <span class="fs-plan-card__saving">${ctx.t('custom.price.save', { percent: saving })}</span></p>` : ''}
${terms.length ? html`<ul class="fs-plan-card__terms">${terms.map((v) => html`<li class="fs-plan-card__term"><span>${interval(v.plan, ctx)}</span><span>${money(v.price, ctx)}</span></li>`)}</ul>` : ''}
<div class="fs-plan-card__action">${buyButton(product, ctx, { variant: highlighted ? 'primary' : 'outline' })}</div>
${product.plan?.features?.length ? html`<ul class="fs-plan-card__features">${product.plan.features.map((f) => html`<li class="fs-plan-card__feature">${icon({ name: 'check', size: 'sm' }, ctx)}<span>${f}</span></li>`)}</ul>` : ''}`;
    },
  });
}
