import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { money } from '../shared/ui.js';
import { isZero } from '../shared/money.js';

/** Totals as sent by the server. This component formats amounts and never calculates them. */
export function priceCalculator(props = {}, ctx) {
  const source = props.cart ?? props;
  const { totals, taxIncluded, coupon, requiresShipping, shippingMethod } = source;
  const { t } = ctx;
  const row = (label, value, mod) => html`<div class="fs-price-calculator__row${mod ? ` fs-price-calculator__row--${mod}` : ''}"><dt>${label}</dt><dd>${value}</dd></div>`;
  const state = resolveState(props, !totals);
  return view({
    block: 'fs-price-calculator', tag: state === 'ready' ? 'dl' : 'div', state, props, ctx, empty: {},
    ready: () => html`${row(t('core.price.subtotal'), money(totals.subtotal, ctx))}
    ${!isZero(totals.discount) && row(coupon?.code ? html`${t('core.price.discount')} <bdi>(${coupon.code})</bdi>` : t('core.price.discount'), html`<bdi>−</bdi>${money({ ...totals.discount, amount: Math.abs(totals.discount.amount) }, ctx)}`, 'discount')}
    ${requiresShipping && row(t('core.price.shipping'), shippingMethod ? (isZero(totals.shipping) ? t('core.price.free') : money(totals.shipping, ctx)) : t(props.checkout ? 'core.price.shipping_choose' : 'core.price.shipping_later'))}
    ${!requiresShipping && !isZero(totals.shipping) && row(t('core.price.shipping'), money(totals.shipping, ctx))}
    ${!isZero(totals.tax) && row(taxIncluded ? t('core.price.tax_included') : t('core.price.tax'), money(totals.tax, ctx))}
    ${row(t('core.price.total'), money(totals.total, ctx), 'total')}
    ${!isZero(source.walletApplied) && row(t('core.price.wallet'), html`<bdi>−</bdi>${money(source.walletApplied, ctx)}`)}
    ${!isZero(source.walletApplied) && !isZero(source.amountDue) && row(t('core.price.due'), money(source.amountDue, ctx), 'due')}`,
  });
}
