import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { navLink } from './navbar.js';

/** Secondary navigation (account area, policies) or a plain side panel through `children`. */
export function sidebar(props = {}, ctx) {
  const { title, links, groups = links ? [{ links }] : [], children } = props;
  return view({
    block: 'fs-sidebar', tag: 'aside', state: resolveState(props, !groups.length && !children), props, ctx,
    attributes: { 'aria-label': title ?? ctx.t('core.nav.secondary') },
    ready: () => html`${title && html`<h2 class="fs-sidebar__title">${title}</h2>`}
    ${groups.length > 0 && html`<nav class="fs-sidebar__nav" aria-label="${title ?? ctx.t('core.nav.secondary')}">${groups.map((group) => html`${group.title && html`<h3 class="fs-sidebar__group">${group.title}</h3>`}<ul class="fs-sidebar__list" role="list">${group.links.map((item) => html`<li>${navLink(item, 'fs-sidebar__link')}</li>`)}</ul>`)}</nav>`}
    ${children}`,
  });
}
