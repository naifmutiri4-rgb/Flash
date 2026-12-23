import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { field, button, formAlert } from '../shared/ui.js';

/** One drawn box per digit, behind the field. `data-fs-next` marks where the next digit goes (client/auth.js moves it). */
const boxes = (length) => html`<span class="fs-otp__boxes" aria-hidden="true">${Array.from({ length }, (_, i) => html`<span class="fs-otp__box"${i === 0 ? html` data-fs-next` : ''}></span>`)}</span>`;

/** Code step. One field (not one per digit), so autofill, paste and screen readers work. */
export function otp(props = {}, ctx) {
  const { challengeId = '', phone = '', expiresIn = 300, resendIn = 60, length = 6, devCode, redirect } = props;
  const { t } = ctx;
  return view({
    block: 'fs-otp', tag: 'form', state: resolveState(props), props, ctx,
    attributes: {
      'data-fs-form': 'auth.verify', method: 'post', novalidate: true, 'data-fs-redirect': redirect, 'data-fs-phone': phone,
      'data-fs-resend-in': resendIn, 'data-fs-expires-in': expiresIn, 'data-fs-length': length,
    },
    ready: () => html`<p class="fs-otp__sent">${t('core.auth.code_sent')} <bdi dir="ltr" class="fs-otp__phone">${phone}</bdi></p>
    ${devCode && html`<p class="fs-otp__dev">${t('core.auth.dev_code')} <bdi dir="ltr">${devCode}</bdi></p>`}
    ${formAlert()}
    <input type="hidden" name="challengeId" value="${challengeId}">
    ${field({
    name: 'code', prefix: 'fs-otp', label: t('core.auth.code'), required: true, hint: t('core.auth.code_hint', { count: length }), className: 'fs-otp__code', before: boxes(Math.min(Math.max(Number(length) || 6, 4), 8)),
    attributes: { inputmode: 'numeric', autocomplete: 'one-time-code', dir: 'ltr', maxlength: length + 4, pattern: '[0-9]*', spellcheck: 'false' },
  })}
    <p class="fs-otp__resend"><span data-fs-countdown>${t('core.auth.resend_in', { seconds: resendIn })}</span>
      <button type="button" class="fs-app__link-btn" data-fs-action="auth.resend" hidden>${t('core.auth.resend')}</button></p>
    ${button({ label: t('core.auth.verify'), type: 'submit', block: true })}
    <button type="button" class="fs-app__link-btn fs-otp__change" data-fs-action="auth.change-phone">${t('core.auth.change_phone')}</button>`,
  });
}
