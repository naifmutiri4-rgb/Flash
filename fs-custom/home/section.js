import { html, resolveState, view } from '../shared/kit.js';
import { sectionTitle } from './section-title.js';

/**
 * section({ id?, title?, text?, action?, tone:'plain'|'surface'|'brand', contained?, bleed?, children, level?, name? })
 * `contained` drops the page gutter when the section already sits inside a container.
 */
export function section(props = {}, ctx) {
  const { id, title, eyebrow, text, action, tone = 'plain', contained = false, bleed = false, children, level = 2, name, label } = props;
  const titleId = id && title ? `${id}-title` : null;
  return view({
    block: 'fs-section', mods: [tone, contained && 'contained', bleed && 'bleed', name], state: resolveState(props, !children && !title), props, ctx, skeleton: { variant: 'cards', count: 4 },
    attributes: { id, 'aria-labelledby': titleId, 'aria-label': titleId ? null : label },
    ready: () => (bleed ? children : html`<div class="fs-section__inner">${title ? sectionTitle({ title, eyebrow, text, action, id: titleId, level }, ctx) : ''}<div class="fs-section__body">${children}</div></div>`),
  });
}
