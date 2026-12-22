import { view, resolveState } from '../shared/state.js';

const TAGS = new Set(['div', 'section', 'article', 'aside']);

/** Centred, padded width limiter. */
export function container(props = {}, ctx) {
  const { children, size = 'default', tag = 'div' } = props;
  return view({ block: 'fs-container', tag: TAGS.has(tag) ? tag : 'div', mods: [size !== 'default' && size], state: resolveState(props), props, ctx, ready: () => children });
}
