import { html, heading, resolveState, view } from '../shared/kit.js';
import { buttonStyle } from '../components/button-style.js';

/** sectionTitle({ title, eyebrow?, text?, action?:{label,url}, id?, level?, align? }) */
export function sectionTitle(props = {}, ctx) {
  const { title, eyebrow, text, action, id, level = 2, align = 'start' } = props;
  return view({
    block: 'fs-section-title', tag: 'div', mods: [align === 'center' && 'center'], state: resolveState(props, !title), props, ctx, skeleton: { count: 1 },
    ready: () => html`<div class="fs-section-title__copy">${eyebrow ? html`<p class="fs-section-title__eyebrow">${eyebrow}</p>` : ''}${heading(level, 'fs-section-title__heading', title, { id })}${text ? html`<p class="fs-section-title__text">${text}</p>` : ''}</div>${action?.label && action?.url ? buttonStyle({ label: action.label, href: action.url, variant: 'link', iconEnd: 'next' }, ctx) : ''}`,
  });
}
