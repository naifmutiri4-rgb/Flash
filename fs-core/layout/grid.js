import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';

/** Auto-filling grid. With `label` it is exposed as a list. */
export function grid(props = {}, ctx) {
  const { items, children, size = 'md', label, emptyTitle } = props;
  const state = resolveState(props, Array.isArray(items) && items.length === 0);
  const isList = Boolean(label && items && state === 'ready');
  return view({
    block: 'fs-grid', tag: isList ? 'ul' : 'div', mods: [size], state, props, ctx,
    attributes: { 'aria-label': isList ? label : null, role: isList ? 'list' : null },
    skeleton: { variant: 'cards', count: 8 }, empty: { title: emptyTitle },
    ready: () => (items ? items.map((item) => (isList ? html`<li class="fs-grid__item">${item}</li>` : html`<div class="fs-grid__item">${item}</div>`)) : children),
  });
}
