import { html, cx } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { link } from '../shared/ui.js';
import { icon } from '../shared/icons.js';

/** Page scaffold: breadcrumbs, title, main column and an optional aside. */
export function layout(props = {}, ctx) {
  const { title, subtitle, breadcrumbs = [], actions, main, children, aside, asidePosition = 'end', sticky } = props;
  return html`<div class="fs-layout${aside ? ` fs-layout--aside-${asidePosition === 'start' ? 'start' : 'end'}` : ''}">
  ${breadcrumbs.length > 0 && html`<nav class="fs-layout__crumbs" aria-label="${ctx.t('core.layout.breadcrumbs')}"><ol class="fs-layout__crumb-list">${breadcrumbs.map((crumb, i) => {
    const last = i === breadcrumbs.length - 1;
    // Phones: with two or more steps in between, they fold into one that leads to the nearest of them.
    const folds = breadcrumbs.length > 3 && i > 0 && !last;
    const more = folds && i === breadcrumbs.length - 2 && crumb.url;
    const home = i === 0 && !last && crumb.url;
    return html`${more && html`<li class="fs-layout__crumb fs-layout__crumb--more">${link({ url: crumb.url, label: html`<span aria-hidden="true">…</span>`, className: 'fs-layout__crumb-link', attributes: { 'aria-label': crumb.label } })}${icon('chevron', { size: 14 })}</li>`}<li class="${cx('fs-layout__crumb', folds && 'fs-layout__crumb--mid')}">${
      last || !crumb.url
        ? html`<span${last ? html` aria-current="page"` : ''}>${crumb.label}</span>`
        : link({ url: crumb.url, label: home ? html`${icon('home', { size: 17 })}<span class="fs-app__sr">${crumb.label}</span>` : crumb.label, className: cx('fs-layout__crumb-link', home && 'fs-layout__crumb-link--home') })
    }${!last && icon('chevron', { size: 14 })}</li>`;
  })}</ol></nav>`}
  ${(title || actions) && html`<header class="fs-layout__head"><div>${title && html`<h1 class="fs-layout__title">${title}</h1>`}${subtitle && html`<p class="fs-layout__subtitle">${subtitle}</p>`}</div>${actions && html`<div class="fs-layout__actions">${actions}</div>`}</header>`}
  <div class="fs-layout__columns">
    ${view({ block: 'fs-layout__main', tag: 'div', state: resolveState(props), props, ctx, ready: () => main ?? children })}
    ${aside && html`<div class="fs-layout__aside${sticky ? ' fs-layout__aside--sticky' : ''}">${aside}</div>`}
  </div>
</div>`;
}
