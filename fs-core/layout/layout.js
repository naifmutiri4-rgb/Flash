import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { link } from '../shared/ui.js';
import { icon } from '../shared/icons.js';

/** Page scaffold: breadcrumbs, title, main column and an optional aside. */
export function layout(props = {}, ctx) {
  const { title, subtitle, breadcrumbs = [], actions, main, children, aside, asidePosition = 'end', sticky } = props;
  return html`<div class="fs-layout${aside ? ` fs-layout--aside-${asidePosition === 'start' ? 'start' : 'end'}` : ''}">
  ${breadcrumbs.length > 0 && html`<nav class="fs-layout__crumbs" aria-label="${ctx.t('core.layout.breadcrumbs')}"><ol class="fs-layout__crumb-list">${breadcrumbs.map((crumb, i) => html`<li class="fs-layout__crumb">${
    i === breadcrumbs.length - 1 || !crumb.url
      ? html`<span${i === breadcrumbs.length - 1 ? html` aria-current="page"` : ''}>${crumb.label}</span>`
      : html`${link({ url: crumb.url, label: crumb.label, className: 'fs-layout__crumb-link' })}${icon('chevron', { size: 16 })}`
  }</li>`)}</ol></nav>`}
  ${(title || actions) && html`<header class="fs-layout__head"><div>${title && html`<h1 class="fs-layout__title">${title}</h1>`}${subtitle && html`<p class="fs-layout__subtitle">${subtitle}</p>`}</div>${actions && html`<div class="fs-layout__actions">${actions}</div>`}</header>`}
  <div class="fs-layout__columns">
    ${view({ block: 'fs-layout__main', tag: 'div', state: resolveState(props), props, ctx, ready: () => main ?? children })}
    ${aside && html`<div class="fs-layout__aside${sticky ? ' fs-layout__aside--sticky' : ''}">${aside}</div>`}
  </div>
</div>`;
}
