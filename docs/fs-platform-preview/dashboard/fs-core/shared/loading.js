import { html } from './html.js';

/** Skeleton lines, skeleton cards or a spinner. Announced once through a visually hidden label. */
export function loading(props = {}, ctx) {
  const { variant = 'spinner', count = variant === 'cards' ? 4 : 3, label, state = 'loading' } = props;
  const text = label ?? ctx.t('core.loading.label');
  if (state === 'empty' || state === 'error') return html`<div class="fs-loading" data-fs-state="${state}" hidden></div>`;
  return html`<div class="fs-loading fs-loading--${variant}" data-fs-state="${state}" role="status">
  <span class="fs-app__sr">${text}</span>${skeleton(variant, count)}
</div>`;
}

export function skeleton(variant = 'lines', count = 3) {
  if (variant === 'spinner') return html`<span class="fs-loading__spinner" aria-hidden="true"></span>`;
  const piece = variant === 'cards'
    ? html`<span class="fs-loading__card" aria-hidden="true"><span class="fs-loading__bar"></span><span class="fs-loading__bar"></span><span class="fs-loading__bar"></span></span>`
    : html`<span class="fs-loading__line" aria-hidden="true"></span>`;
  return Array.from({ length: Math.min(Number(count) || 1, 24) }, () => piece);
}
