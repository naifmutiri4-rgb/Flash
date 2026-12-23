import { html, attrs, cx } from './html.js';
import { icon } from './icons.js';
import { loading } from './loading.js';
import { error } from './error.js';
import { empty } from './ui.js';

/** Dialog. Hidden until opened by data-fs-action="modal.open" data-fs-target="<id>"; focus is managed by client/overlay.js. */
export function modal(props = {}, ctx) {
  const { id = 'fs-dialog', title, body, children, footer, size = 'md', open = false, alert = false, iconName = 'alert', state = 'ready' } = props;
  let content = body ?? children;
  if (state === 'loading') content = loading({ variant: 'lines' }, ctx);
  else if (state === 'error') content = error({ compact: true, message: props.errorMessage }, ctx);
  else if (state === 'empty') content = empty({}, ctx);
  return html`<div${attrs({
    class: cx('fs-modal', `fs-modal--${size}`), id, role: alert ? 'alertdialog' : 'dialog', 'aria-modal': 'true',
    'aria-labelledby': `${id}-title`, 'aria-describedby': alert ? `${id}-body` : null,
    'data-fs-overlay': true, 'data-fs-state': state, hidden: !open,
  })}>
  <div class="fs-modal__backdrop" data-fs-action="modal.close"></div>
  <div class="fs-modal__panel" data-fs-panel tabindex="-1">
    <div class="fs-modal__head">
      ${alert && html`<span class="fs-modal__icon">${icon(iconName, { size: 20 })}</span>`}
      <h2 class="fs-modal__title" id="${id}-title">${title ?? ctx.t('core.modal.title')}</h2>
      <button type="button" class="fs-app__icon-btn" data-fs-action="modal.close" aria-label="${ctx.t('core.action.close')}">${icon('close')}</button>
    </div>
    <div class="fs-modal__body" id="${id}-body">${content}</div>
    ${footer && html`<div class="fs-modal__foot">${footer}</div>`}
  </div>
</div>`;
}
