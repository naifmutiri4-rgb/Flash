import { html, attrs, cx } from './html.js';
import { error } from './error.js';
import { loading } from './loading.js';
import { empty } from './ui.js';

export const STATES = ['loading', 'empty', 'error', 'ready'];

/** Explicit state wins; otherwise empty data means `empty`. */
export function resolveState(props = {}, isEmpty = false) {
  if (STATES.includes(props.state)) return props.state;
  return isEmpty ? 'empty' : 'ready';
}

/**
 * Shared shell of a component in any of the four states.
 * view({ block, tag, mods, state, props, ctx, attributes, skeleton: {variant,count}, empty: {...}, ready: () => SafeHtml })
 */
export function view({ block, tag = 'section', mods = [], state, props = {}, ctx, attributes = {}, skeleton, empty: emptyProps, ready }) {
  let body;
  if (state === 'loading') body = loading({ variant: 'lines', count: 4, ...skeleton }, ctx);
  else if (state === 'error') body = error({ compact: true, message: props.errorMessage, retryAction: props.retryAction }, ctx);
  else if (state === 'empty') body = empty(emptyProps ?? {}, ctx);
  else body = ready();
  const all = attrs({
    ...attributes,
    class: cx(block, ...mods.filter(Boolean).map((m) => `${block}--${m}`)),
    'data-fs-state': state,
    'aria-busy': state === 'loading' ? 'true' : null,
  });
  return html([`<${tag}`, `>`, `</${tag}>`], all, body);
}
