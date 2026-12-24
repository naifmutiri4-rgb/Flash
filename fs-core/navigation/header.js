import { html, attrs, cx, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { slot } from '../shared/slot.js';
import { resolveState } from '../shared/state.js';
import { localised } from '../shared/ui.js';
import { navbar } from './navbar.js';
import { templateClass } from './templates.js';

export function brand(ctx, className = 'fs-header__brand') {
  const { store = {} } = ctx;
  const name = localised(store.name, ctx);
  const logo = typeof store.logo === 'string' ? { url: store.logo } : store.logo;
  const size = logo?.width ? logo : store.logoSize ?? {};
  return html`<a class="${className}" href="${safeUrl(ctx.url('/'))}"${logo?.url ? html` aria-label="${name}"` : ''}>${
    logo?.url
      ? html`<img${attrs({ class: 'fs-header__logo', src: safeUrl(logo.url), alt: '', width: size.width, height: size.height ?? 40 })}>`
      : html`<span class="fs-header__name">${name}</span>`
  }</a>`;
}

export const countBadge = (count) => html`<span class="fs-header__count" data-fs-bind="cart.count"${Number(count) > 0 ? '' : html` hidden`}><bdi>${Number(count) || 0}</bdi></span>`;

export function currencySelect(currencies, ctx, id) {
  if (!currencies || currencies.length < 2) return html``;
  return html`<label class="fs-header__pick" for="${id}"><span class="fs-app__sr">${ctx.t('core.header.currency')}</span>
<select class="fs-header__select" id="${id}" name="currency" data-fs-action="currency.set">${currencies.map((entry) => {
    const code = entry.code ?? entry;
    return html`<option value="${code}"${code === ctx.currency ? html` selected` : ''}>${code}</option>`;
  })}</select></label>`;
}

export function localeLinks(locales, ctx, className = 'fs-header__tool') {
  return (locales ?? []).filter((l) => l.code !== ctx.locale).map((l) => html`<a class="${className}" href="${safeUrl(l.url)}" lang="${l.code}" hreflang="${l.code}">${icon('globe', { size: 22 })}<span>${l.label ?? l.code}</span></a>`);
}

/** The links share half of the bar with the name in the middle: about 450px, at 24px of padding and 6.5px a letter. */
const isLong = (links) => links.reduce((sum, item) => sum + 24 + 6.5 * String(item.label ?? '').length, 0) > 450;

export function header(props = {}, ctx) {
  const { links = [], cartCount = 0, search, locales, currencies, announcement, sticky = true } = props;
  const state = resolveState(props);
  const { t } = ctx;
  const accountUrl = ctx.customer ? '/account' : '/login';
  const cartLabel = t('core.header.cart');
  return html`<header${attrs({ class: cx('fs-header', sticky && 'fs-header--sticky', isLong(links) && 'fs-header--wide', templateClass(ctx, 'header_template', 'fs-header')), 'data-fs-state': state, 'aria-busy': state === 'loading' ? 'true' : null })}>
  ${announcement && html`<p class="fs-header__announcement">${announcement}</p>`}
  ${slot('header.start', ctx)}
  <div class="fs-header__bar">
    <div class="fs-header__start"><button type="button" class="fs-app__icon-btn fs-header__menu" data-fs-action="nav.open" aria-haspopup="dialog" aria-controls="fs-mobile-nav" aria-expanded="false" aria-label="${t('core.header.menu')}">${icon('menu')}</button>
    ${navbar({ links, state: state === 'ready' ? undefined : state }, ctx)}</div>
    ${brand(ctx)}
    ${search && html`<div class="fs-header__search">${search}</div>`}
    <div class="fs-header__tools">
      ${!search && html`<a class="fs-app__icon-btn" href="${safeUrl(ctx.url('/search'))}" aria-label="${t('core.header.search')}">${icon('search')}</a>`}
      <div class="fs-header__prefs">${currencySelect(currencies, ctx, 'fs-header-currency')}${localeLinks(locales, ctx)}</div>
      <a class="fs-app__icon-btn fs-header__account" href="${safeUrl(ctx.url(accountUrl))}" aria-label="${ctx.customer ? t('core.header.account') : t('core.header.login')}">${icon('user')}</a>
      <a class="fs-app__icon-btn fs-header__cart" href="${safeUrl(ctx.url('/cart'))}"><span class="fs-app__sr">${cartLabel}</span>${icon('cart')} ${countBadge(cartCount)}</a>
    </div>
  </div>
  ${slot('header.end', ctx)}
</header>`;
}
