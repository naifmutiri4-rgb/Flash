import { html, attrs, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { resolveState } from '../shared/state.js';
import { loading } from '../shared/loading.js';

export function navLink(item, className) {
  const href = safeUrl(item.url);
  return html`<a${attrs({ class: className, href, 'aria-current': item.active ? 'page' : null, target: item.external ? '_blank' : null, rel: item.external ? 'noopener noreferrer' : null })}>${item.icon && icon(item.icon, { size: 22 })}<span>${item.label}</span>${item.chevron && icon('chevron', { size: 16 })}</a>`;
}

/** Horizontal store navigation; items with children become disclosure menus. */
export function navbar(props = {}, ctx) {
  const { links = [], label } = props;
  const state = resolveState(props, links.length === 0);
  // An empty or failed menu must not put an error panel inside the header.
  if (state === 'empty' || state === 'error') return html`<nav class="fs-navbar" data-fs-state="${state}" aria-label="${label ?? ctx.t('core.nav.main')}" hidden></nav>`;
  if (state === 'loading') return html`<div class="fs-navbar" data-fs-state="loading" aria-busy="true">${loading({ variant: 'lines', count: 3 }, ctx)}</div>`;
  return html`<nav class="fs-navbar" data-fs-state="ready" aria-label="${label ?? ctx.t('core.nav.main')}">
  <ul class="fs-navbar__list" role="list">${links.map((item, i) => {
    if (!item.children?.length) return html`<li class="fs-navbar__item">${navLink(item, 'fs-navbar__link')}</li>`;
    return html`<li class="fs-navbar__item" data-fs-disclosure>
      <button type="button" class="fs-navbar__link" data-fs-action="nav.toggle" aria-expanded="false" aria-controls="fs-navbar-menu-${i}"><span>${item.label}</span>${icon('down', { size: 18 })}</button>
      <ul class="fs-navbar__menu" id="fs-navbar-menu-${i}" role="list" hidden>${item.children.map((child) => html`<li>${navLink(child, 'fs-navbar__menu-link')}</li>`)}</ul>
    </li>`;
  })}</ul>
</nav>`;
}
