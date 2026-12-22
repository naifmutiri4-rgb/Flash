import { view, resolveState } from '../shared/state.js';

const POINTS = new Set(['tablet', 'desktop']);

/** Show content from/until a breakpoint, or wrap a wide table in a keyboard-scrollable region. */
export function responsive(props = {}, ctx) {
  const { children, from, until, scroll, label } = props;
  return view({
    block: 'fs-responsive', tag: 'div', state: resolveState(props), props, ctx,
    mods: [POINTS.has(from) && `from-${from}`, POINTS.has(until) && `until-${until}`, scroll && 'scroll'],
    attributes: scroll ? { tabindex: '0', role: 'region', 'aria-label': label ?? ctx.t('core.layout.scroll') } : {},
    ready: () => children,
  });
}
