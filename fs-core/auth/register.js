import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { field, button, formAlert } from '../shared/ui.js';

export function profileFields({ name = '', email = '', prefix }, ctx) {
  const { t } = ctx;
  return html`${field({ name: 'name', prefix, label: t('core.account.name'), value: name, required: true, floating: true, attributes: { autocomplete: 'name', maxlength: 120 } })}
  ${field({ name: 'email', prefix, label: t('core.account.email'), type: 'email', value: email, required: false, optionalLabel: t('core.form.optional'), floating: true, hint: t('core.account.email_hint'), attributes: { autocomplete: 'email', dir: 'ltr', maxlength: 200, inputmode: 'email' } })}`;
}

/** Profile completion after the phone is verified. */
export function register(props = {}, ctx) {
  return view({
    block: 'fs-register', tag: 'form', state: resolveState(props), props, ctx,
    attributes: { 'data-fs-form': 'account.update', method: 'post', novalidate: true, 'data-fs-redirect': props.redirect },
    ready: () => html`${formAlert()}${profileFields({ name: props.name, email: props.email, prefix: 'fs-register' }, ctx)}
    ${button({ label: ctx.t('core.auth.finish'), type: 'submit', variant: 'metal', block: true })}`,
  });
}
