import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { field, button, formAlert } from '../shared/ui.js';
import { DIAL, COUNTRIES, countryName, splitPhone } from '../shared/countries.js';

export function dialSelect({ country, countries = COUNTRIES, id = 'fs-login-country', name = 'country' }, ctx) {
  return html`<select class="fs-app__input fs-app__input--select fs-login__country" id="${id}" name="${name}" aria-label="${ctx.t('core.auth.country')}" autocomplete="tel-country-code">${countries.filter((c) => DIAL[c]).map((code) => html`<option value="${code}"${code === country ? html` selected` : ''}>+${DIAL[code]} ${countryName(code, ctx.locale)}</option>`)}</select>`;
}

/** Phone step: requests a one-time code. */
export function login(props = {}, ctx) {
  const { phone = '', country: preferred = ctx.store?.country ?? 'SA', countries, redirect } = props;
  const { t } = ctx;
  const { country, national } = splitPhone(phone, preferred);
  return view({
    block: 'fs-login', tag: 'form', state: resolveState(props), props, ctx,
    attributes: { 'data-fs-form': 'auth.request', method: 'post', novalidate: true, 'data-fs-redirect': redirect },
    ready: () => html`${formAlert()}
    ${field({
    name: 'phone', prefix: 'fs-login', label: t('core.auth.phone'), type: 'tel', value: national, required: true, hint: t('core.auth.phone_hint'),
    attributes: { inputmode: 'tel', autocomplete: 'tel-national', dir: 'ltr', maxlength: 20 },
    before: dialSelect({ country, countries }, ctx), className: 'fs-login__phone',
  })}
    ${button({ label: t('core.auth.send_code'), type: 'submit', block: true })}`,
  });
}
