import { html, safeUrl } from './html.js';
import { icon } from './icons.js';

const ICONS = { success: 'check', error: 'alert', warning: 'alert', info: 'info' };

/** Without `message`: the page's live region. With `message`: one inline notice. */
export function notification(props = {}, ctx) {
  const { message, type = 'info', state = 'ready' } = props;
  if (message === undefined) {
    return html`<div class="fs-notification" data-fs-state="${state}"${state === 'loading' ? html` aria-busy="true"` : ''} data-fs-notifications role="region" aria-label="${ctx.t('core.notification.region')}">
  <div class="fs-notification__list" data-fs-live="polite" aria-live="polite" aria-relevant="additions"></div>
  <div class="fs-notification__list" data-fs-live="assertive" aria-live="assertive" aria-relevant="additions"></div>
</div>`;
  }
  return html`<div class="fs-notification fs-notification--inline" data-fs-state="${state}"${state === 'loading' ? html` aria-busy="true"` : ''}>${notificationItem({ message, type }, ctx)}</div>`;
}

/** `action`: { url, label } is a link; { label, run } is a button for something that can be undone (see client/toast.js). */
export function notificationItem({ message, type = 'info', dismissible = false, action }, ctx) {
  const tone = ICONS[type] ? type : 'info';
  return html`<div class="fs-notification__item fs-notification__item--${tone}" data-fs-toast>
  <span class="fs-notification__icon">${icon(ICONS[tone], { size: 17 })}</span>
  <p class="fs-notification__text">${message}</p>
  ${action && (action.url ? html`<a class="fs-notification__action" href="${safeUrl(action.url)}">${action.label}</a>` : html`<button type="button" class="fs-notification__action" data-fs-toast-action>${action.label}</button>`)}
  ${dismissible && html`<button type="button" class="fs-app__icon-btn fs-notification__close" data-fs-action="toast.close" aria-label="${ctx.t('core.action.close')}">${icon('close', { size: 16 })}</button>`}
</div>`;
}
