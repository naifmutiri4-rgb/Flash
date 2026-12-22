import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { choice, money } from '../shared/ui.js';

export function wallet(props = {}, ctx) {
  const { balance, transactions = [], variant = 'panel' } = props;
  const { t } = ctx;
  return view({
    block: 'fs-wallet', tag: 'div', mods: [variant === 'toggle' && 'toggle'], state: resolveState(props, !balance), props, ctx, empty: { iconName: 'wallet', title: t('core.wallet.none') },
    ready: () => (variant === 'toggle'
      ? choice({ type: 'checkbox', name: 'useWallet', value: '1', iconName: 'wallet', title: t('core.wallet.use'), text: t('core.wallet.use_text'), end: money(balance, ctx) })
      : html`<div class="fs-wallet__balance fs-app__card"><p class="fs-wallet__label">${t('core.wallet.balance')}</p><p class="fs-wallet__amount">${money(balance, ctx)}</p></div>
      <h2 class="fs-app__card-title">${t('core.wallet.history')}</h2>
      ${transactions.length === 0 ? html`<p class="fs-wallet__none">${t('core.wallet.no_transactions')}</p>` : html`<ul class="fs-wallet__list" role="list">${transactions.map((x) => html`<li class="fs-wallet__row">
        <div><p>${x.note || x.reason || t('core.wallet.transaction')}</p><p class="fs-wallet__date">${ctx.formatDate(x.createdAt)}</p></div>
        <p class="fs-wallet__change" data-sign="${x.amount?.amount < 0 ? 'minus' : 'plus'}">${money(x.amount, ctx)}</p></li>`)}</ul>`}`),
  });
}
