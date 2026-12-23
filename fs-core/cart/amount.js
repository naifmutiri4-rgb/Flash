import { html } from '../shared/html.js';

const NUMBER = /[\d٠-٩][\d٠-٩.,٬٫]*/;

/** The same amount as a deduction. The sign stays on the left of its digits, also in a right-to-left line. */
export function minus(value, ctx) {
  const text = String(ctx.formatMoney(value));
  const number = NUMBER.exec(text);
  if (!number || ctx.dir !== 'rtl') return html`<bdi class="fs-app__money">−${text}</bdi>`;
  return html`<bdi class="fs-app__money">${text.slice(0, number.index)}<bdi dir="ltr">−${number[0]}</bdi>${text.slice(number.index + number[0].length)}</bdi>`;
}

/** A formatted amount with its number and its currency marked apart, so that the number can stand out. The text is ctx.formatMoney's, unchanged. */
export function amount(value, ctx, block) {
  const text = String(ctx.formatMoney(value));
  const [number] = NUMBER.exec(text) ?? [];
  if (!number) return html`<bdi class="fs-app__money">${text}</bdi>`;
  const at = text.indexOf(number);
  const mark = (part) => part && html`<span class="${block}__currency">${part}</span>`;
  return html`<bdi class="fs-app__money">${mark(text.slice(0, at))}${number}${mark(text.slice(at + number.length))}</bdi>`;
}
