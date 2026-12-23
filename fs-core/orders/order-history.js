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

const LIVE = ['pending_payment', 'paid', 'processing', 'shipped'];
const DONE = ['delivered', 'completed'];
const LABELS = { all: 'core.order.filter_all', live: 'core.order.filter_live', done: 'core.order.filter_done' };
const group = ({ status: s }) => (LIVE.includes(s) ? 'live' : DONE.includes(s) ? 'done' : 'other');

/** Hides rows with CSS alone, so it is shown only when every order is on this page and there is something to tell apart. */
function filter(list, ctx) {
  const counts = { all: list.length, live: list.filter((o) => group(o) === 'live').length, done: list.filter((o) => group(o) === 'done').length };
  if (!counts.live || !counts.done) return '';
  return html`<fieldset class="fs-order-history__filter"><legend class="fs-app__sr">${ctx.t('core.order.filter')}</legend>${Object.entries(counts).map(([id, count]) => html`<label class="fs-order-history__pick"><input class="fs-order-history__radio" type="radio" name="fs-order-filter" value="${id}"${id === 'all' ? html` checked` : ''}>${ctx.t(LABELS[id])} <bdi>${count}</bdi></label>`)}</fieldset>`;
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
    ready: () => html`${pages <= 1 && filter(list, ctx)}<ul class="fs-order-history__list" role="list">${list.map((order, i) => html`<li class="fs-order-history__item" data-group="${group(order)}">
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
