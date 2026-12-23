import { html, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { view, resolveState } from '../shared/state.js';
import { picture } from '../shared/ui.js';
import { amount } from '../cart/amount.js';
import { orderState } from './order-parts.js';

/** One piece is named; more are counted. */
function contents(items, ctx) {
  const count = items.reduce((n, i) => n + (Number(i.quantity) || 0), 0);
  return count === 1 && items[0].title ? items[0].title : ctx.t('core.cart.items', { count });
}

function status(order, ctx) {
  const { tone, iconName, text } = orderState(order, ctx);
  return html`<p class="fs-order-history__state fs-order-history__state--${tone}">${iconName ? icon(iconName, { size: 18 }) : html`<span class="fs-order-history__dot" aria-hidden="true"></span>`}<span>${text}</span></p>`;
}

export function orderHistory(props = {}, ctx) {
  const { orders = [], pageUrl = (n) => ctx.url(`/orders?page=${n}`) } = props;
  const { t } = ctx;
  const list = Array.isArray(orders) ? orders : orders.items ?? [];
  const page = props.page ?? orders.page ?? 1;
  const pageSize = props.pageSize ?? orders.pageSize ?? list.length;
  const pages = pageSize ? Math.ceil((props.total ?? orders.total ?? list.length) / pageSize) : 1;
  return view({
    block: 'fs-order-history', state: resolveState(props, !list.length), props, ctx, skeleton: { variant: 'lines', count: 5 },
    attributes: { 'aria-label': t('core.order.all') },
    empty: { iconName: 'box', title: t('core.order.none'), text: t('core.order.none_text'), action: { url: ctx.url('/products'), label: t('core.cart.browse') } },
    ready: () => html`<ul class="fs-order-history__list" role="list">${list.map((order, i) => html`<li class="fs-order-history__item">
      <div class="fs-order-history__media" aria-hidden="true">${(order.items ?? []).slice(0, 3).map((item) => picture(typeof item.image === 'object' ? { ...item.image, alt: '' } : item.image, { className: 'fs-order-history__image', width: 56, height: 56, eager: i < 5 }))}</div>
      <div class="fs-order-history__info">
        <h2 class="fs-order-history__number"><a class="fs-order-history__link" href="${safeUrl(ctx.url(`/order/${encodeURIComponent(order.number)}`))}">${t('core.order.number')} <bdi dir="ltr">#${order.number}</bdi></a></h2>
        <p class="fs-order-history__meta">${ctx.formatDate(order.createdAt)}${order.items?.length > 0 && html` · ${contents(order.items, ctx)}`}</p>
      </div>
      ${status(order, ctx)}
      <p class="fs-order-history__total">${order.status === 'refunded' ? html`<del>${amount(order.totals?.total, ctx, 'fs-order-history')}</del>` : amount(order.totals?.total, ctx, 'fs-order-history')}</p>
      <a class="fs-order-history__go${order.status === 'shipped' ? ' fs-order-history__go--main' : ''}" href="${safeUrl(ctx.url(`/order/${encodeURIComponent(order.number)}`))}" aria-label="${t(order.status === 'shipped' ? 'core.order.track' : 'core.order.view')} #${order.number}">${t(order.status === 'shipped' ? 'core.order.track' : 'core.order.view')}</a>
    </li>`)}</ul>
    ${pages > 1 && html`<nav class="fs-order-history__pages" aria-label="${t('core.pagination.label')}">
      ${page > 1 && html`<a class="fs-app__btn fs-app__btn--secondary" rel="prev" href="${safeUrl(pageUrl(page - 1))}">${t('core.pagination.previous')}</a>`}
      <span>${t('core.pagination.page', { page, pages })}</span>
      ${page < pages && html`<a class="fs-app__btn fs-app__btn--secondary" rel="next" href="${safeUrl(pageUrl(page + 1))}">${t('core.pagination.next')}</a>`}
    </nav>`}`,
  });
}
