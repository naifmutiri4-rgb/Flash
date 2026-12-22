import { html, loc, resolveState, view } from '../shared/kit.js';
import { richText } from '../shared/rich-text.js';

/** typography({ text? (Markdown subset or {ar,en}), children? (SafeHtml), align: 'start'|'center', level? }) — long-form text. */
export function typography(props = {}, ctx) {
  const { text, children, align = 'start', level = 3 } = props;
  const source = loc(text, ctx);
  return view({
    block: 'fs-typography', tag: 'div', mods: [align === 'center' && 'center'], state: resolveState(props, !children && !source), props, ctx,
    ready: () => children ?? html`${richText(source, ctx, { level })}`,
  });
}
