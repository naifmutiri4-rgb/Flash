import { html, resolveState, view } from '../shared/kit.js';
import { typography } from '../components/typography.js';
import { icon } from '../components/icon.js';

/** faq({ items:[{question, answer (Markdown subset)}] }) — native <details>, no JS needed. */
export function faq(props = {}, ctx) {
  const { items = [] } = props;
  return view({
    block: 'fs-faq', tag: 'div', state: resolveState(props, items.length === 0), props, ctx, skeleton: { count: 5 },
    ready: () => html`${items.map((f) => html`<details class="fs-faq__item"><summary class="fs-faq__question"><span>${f.question}</span>${icon({ name: 'down' }, ctx)}</summary><div class="fs-faq__answer">${typography({ text: f.answer, level: 4 }, ctx)}</div></details>`)}`,
  });
}
