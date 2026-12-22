import { html, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { view, resolveState } from '../shared/state.js';
import { navLink } from './navbar.js';
import { brand, countBadge, currencySelect, localeLinks } from './header.js';

function tabbar(props, ctx) {
  const { current, cartCount = 0 } = props;
  const state = resolveState(props);
  const tabs = [
    ['home', 'home', '/'], ['products', 'grid', '/products'], ['search', 'search', '/search'], ['cart', 'cart', '/cart'],
    ['account', 'user', ctx.customer ? '/account' : '/login'],
  ];
  return html`<nav class="fs-mobile-nav fs-mobile-nav--tabbar" data-fs-state="${state}" aria-label="${ctx.t('core.nav.quick')}">
  <ul class="fs-mobile-nav__tabs" role="list">${tabs.map(([id, iconName, path]) => html`<li><a class="fs-mobile-nav__tab" href="${safeUrl(ctx.url(path))}"${current === id ? html` aria-current="page"` : ''}>
    <span class="fs-mobile-nav__tab-icon">${icon(iconName)}${id === 'cart' && countBadge(cartCount)}</span><span>${ctx.t(`core.nav.${id}`)}</span></a></li>`)}</ul>
</nav>`;
}

/** Off-canvas menu (default) or bottom tab bar (`variant: 'tabbar'`). Pass it to app({ mobileNav }). */
export function mobileNav(props = {}, ctx) {
  if (props.variant === 'tabbar') return tabbar(props, ctx);
  const { links = [], locales, currencies } = props;
  const { t } = ctx;
  const state = resolveState(props);
  return html`<div class="fs-mobile-nav" id="fs-mobile-nav" role="dialog" aria-modal="true" aria-label="${t('core.header.menu')}" data-fs-overlay data-fs-state="${state}" hidden>
  <div class="fs-mobile-nav__backdrop" data-fs-action="modal.close"></div>
  <div class="fs-mobile-nav__panel" data-fs-panel tabindex="-1">
    <div class="fs-mobile-nav__head">${brand(ctx, 'fs-mobile-nav__brand')}<button type="button" class="fs-app__icon-btn" data-fs-action="modal.close" aria-label="${t('core.action.close')}">${icon('close')}</button></div>
    ${view({
    block: 'fs-mobile-nav__body', tag: 'nav', state, props, ctx, attributes: { 'aria-label': t('core.nav.main') },
    ready: () => html`<ul class="fs-mobile-nav__list" role="list">${links.map((item) => html`<li>${
      item.children?.length
        ? html`<p class="fs-mobile-nav__group">${item.label}</p><ul class="fs-mobile-nav__sub" role="list">${item.children.map((c) => html`<li>${navLink(c, 'fs-mobile-nav__link')}</li>`)}</ul>`
        : navLink(item, 'fs-mobile-nav__link')
    }</li>`)}</ul>`,
  })}
    <div class="fs-mobile-nav__foot">
      ${navLink({ url: ctx.url(ctx.customer ? '/account' : '/login'), label: ctx.customer ? t('core.header.account') : t('core.header.login'), icon: 'user' }, 'fs-mobile-nav__link')}
      <div class="fs-mobile-nav__prefs">${currencySelect(currencies, ctx, 'fs-drawer-currency')}${localeLinks(locales, ctx, 'fs-mobile-nav__link')}</div>
    </div>
  </div>
</div>`;
}
