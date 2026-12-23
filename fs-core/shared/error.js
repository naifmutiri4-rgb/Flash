import { html, cx } from './html.js';
import { icon } from './icons.js';
import { link } from './ui.js';

/** Error panel. `retry` shows a button handled by `retryAction` (default "ui.retry": reload). */
export function error(props = {}, ctx) {
  const { t } = ctx;
  const { title, message, code, retry = true, action, compact, state, retryAction = 'ui.retry' } = props;
  if (state === 'loading' || state === 'empty') {
    return html`<div class="fs-error" data-fs-state="${state}"${state === 'loading' ? html` aria-busy="true"` : ''} hidden></div>`;
  }
  return html`<div class="${cx('fs-error', compact && 'fs-error--compact')}" data-fs-state="${state ?? 'error'}" role="alert">
  <span class="fs-error__icon">${icon('alert', { size: 20 })}</span>
  <div class="fs-error__body">
    <p class="fs-error__title">${title ?? t('core.error.title')}</p>
    <p class="fs-error__text">${message ?? t('core.error.message')}</p>
    ${code && html`<p class="fs-error__code">${t('core.error.code')} <bdi dir="ltr">${code}</bdi></p>`}
  </div>
  ${(retry || action) && html`<div class="fs-error__actions">
    ${retry && html`<button type="button" class="fs-error__act" data-fs-action="${retryAction}"><span>${t('core.action.retry')}</span>${icon('arrow', { size: 15 })}</button>`}
    ${action && link({ url: action.url, label: html`<span>${action.label}</span>${icon('arrow', { size: 15 })}`, className: 'fs-error__act' })}
  </div>`}
</div>`;
}
