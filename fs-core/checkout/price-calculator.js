import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { money } from '../shared/ui.js';
import { amount, minus } from '../cart/amount.js';
import { isZero } from '../shared/money.js';

/** Totals as sent by the server. This component formats amounts and never calculates them. */
export function priceCalculator(props = {}, ctx) {
  const source = props.cart ?? props;
  const { method } = props; // chosen payment method, with the fee and total the server quoted
  const fee = method?.fee ?? source.totals?.paymentFee;
  // A cart's tax does not cover the method's fee: then the total row says that tax is in it.
  const taxInTotal = !isZero(method?.fee) && !isZero(source.totals?.tax);
  const { totals, taxIncluded, coupon, requiresShipping, shippingMethod } = source;
  const { t } = ctx;
  const row = (label, value, mod) => html`<div class="fs-price-calculator__row${mod ? ` fs-price-calculator__row--${mod}` : ''}"><dt>${label}</dt><dd>${value}</dd></div>`;
  const state = resolveState(props, !totals);
  return view({
    block: 'fs-price-calculator', tag: state === 'ready' ? 'dl' : 'div', state, props, ctx, empty: {},
    ready: () => html`${row(t('core.price.subtotal'), money(totals.subtotal, ctx))}
    ${!isZero(totals.discount) && row(coupon?.code ? html`${t('core.price.discount')} <bdi class="fs-price-calculator__code">${coupon.code}</bdi>` : t('core.price.discount'), minus({ ...totals.discount, amount: Math.abs(totals.discount.amount) }, ctx), 'discount')}
    ${requiresShipping && row(t('core.price.shipping'), shippingMethod ? (isZero(totals.shipping) ? t('core.price.free') : money(totals.shipping, ctx)) : t(props.checkout ? 'core.price.shipping_choose' : 'core.price.shipping_later'), shippingMethod && isZero(totals.shipping) && 'free')}
    ${!requiresShipping && !isZero(totals.shipping) && row(t('core.price.shipping'), money(totals.shipping, ctx))}
    ${!isZero(fee) && row(t('core.price.payment_fee'), money(fee, ctx))}
    ${!isZero(totals.tax) && !taxInTotal && row(taxIncluded ? t('core.price.tax_included') : t('core.price.tax'), money(totals.tax, ctx), 'tax')}
    ${row(t(taxInTotal ? 'core.price.total_with_tax' : 'core.price.total'), amount(method?.total ?? totals.total, ctx, 'fs-price-calculator'), 'total')}
    ${!isZero(source.walletApplied) && row(t('core.price.wallet'), minus(source.walletApplied, ctx))}
    ${!isZero(source.walletApplied) && !isZero(source.amountDue) && row(t('core.price.due'), money(source.amountDue, ctx), 'due')}`,
  });
}
