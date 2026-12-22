import { html, attrs } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { choice, field, button, empty, formAlert } from '../shared/ui.js';
import { COUNTRIES, countryName } from '../shared/countries.js';

export function addressLine(a, ctx) {
  return [a.building, a.street, a.district, a.city, a.postalCode].filter(Boolean).join(ctx.dir === 'rtl' ? '، ' : ', ');
}

export function addressFields({ address = {}, country = 'SA', prefix, group = '' }, ctx) {
  const { t } = ctx;
  const f = (name, options = {}) => field({
    name: `${group}${name}`, prefix, label: t(`core.address.${name}`), value: address[name] ?? '',
    optionalLabel: t('core.form.optional'), ...options,
  });
  return html`<div class="fs-address__fields">
    ${f('country', { type: 'select', value: address.country ?? country, required: true, options: COUNTRIES.map((c) => ({ value: c, label: countryName(c, ctx.locale) })), attributes: { autocomplete: 'country' } })}
    ${f('city', { required: true, attributes: { autocomplete: 'address-level2', maxlength: 80 } })}
    ${f('district', { attributes: { autocomplete: 'address-level3', maxlength: 80 } })}
    ${f('street', { required: true, attributes: { autocomplete: 'address-line1', maxlength: 160 } })}
    ${f('building', { attributes: { autocomplete: 'address-line2', maxlength: 40 } })}
    ${f('postalCode', { attributes: { autocomplete: 'postal-code', inputmode: 'numeric', dir: 'ltr', maxlength: 12 } })}
  </div>`;
}

const details = (a, ctx) => `${addressLine(a, ctx)}${a.country ? ` · ${countryName(a.country, ctx.locale)}` : ''}`;

function select({ addresses, selected, country }, ctx) {
  const { t } = ctx;
  const none = addresses.length === 0;
  const fresh = none || selected === 'new';
  return html`${!none && html`<div class="fs-address__list" role="radiogroup" aria-label="${t('core.checkout.address')}">
    ${addresses.map((a) => choice({
    name: 'addressId', value: a.id, checked: a.id === selected, iconName: 'pin', title: a.label || a.name || a.city, text: details(a, ctx),
    attributes: { 'data-fs-action': 'address.select', 'data-fs-country': a.country, 'data-fs-city': a.city },
  }))}
    ${choice({ name: 'addressId', value: 'new', checked: selected === 'new', iconName: 'plus', title: t('core.address.new'), attributes: { 'data-fs-action': 'address.select' } })}
  </div>`}
  <fieldset${attrs({ class: 'fs-address__new', 'data-fs-new-address': true, hidden: !fresh, disabled: !fresh })}><legend class="fs-app__sr">${t('core.address.new')}</legend>
    ${addressFields({ country, prefix: 'fs-co-address', group: 'address.' }, ctx)}
  </fieldset>`;
}

export function addressForm({ address, country }, ctx) {
  const { t } = ctx;
  return html`<form${attrs({ class: 'fs-address__form', 'data-fs-form': 'address.save', 'data-fs-id': address?.id, method: 'post', novalidate: true })}>
    ${formAlert()}
    ${field({ name: 'label', prefix: 'fs-address', label: t('core.address.label'), value: address?.label ?? '', optionalLabel: t('core.form.optional'), attributes: { maxlength: 40 } })}
    ${field({ name: 'name', prefix: 'fs-address', label: t('core.address.name'), value: address?.name ?? ctx.customer?.name ?? '', required: true, attributes: { autocomplete: 'name', maxlength: 120 } })}
    ${field({ name: 'phone', prefix: 'fs-address', label: t('core.auth.phone'), type: 'tel', value: address?.phone ?? ctx.customer?.phone ?? '', optionalLabel: t('core.form.optional'), attributes: { autocomplete: 'tel', dir: 'ltr', inputmode: 'tel', maxlength: 20 } })}
    ${addressFields({ address, country, prefix: 'fs-address' }, ctx)}
    <label class="fs-address__default"><input type="checkbox" name="isDefault" class="fs-app__choice-input"${address?.isDefault ? html` checked` : ''}><span>${t('core.address.make_default')}</span></label>
    ${button({ label: t('core.action.save'), type: 'submit' })}
  </form>`;
}

/** Address book (`manage`), checkout picker (`select`) or a single form (`form`). */
export function address(props = {}, ctx) {
  const { mode = 'manage', addresses = [], address: one, selected, country = ctx.store?.country ?? 'SA' } = props;
  const { t } = ctx;
  return view({
    block: 'fs-address', tag: 'div', mods: [mode], state: resolveState(props), props, ctx, empty: { iconName: 'pin', title: t('core.address.none') },
    attributes: { 'data-fs-country': country, 'data-fs-view': mode === 'manage' ? 'addresses' : null },
    ready: () => {
      if (mode === 'select') return select({ addresses, selected: selected ?? addresses[0]?.id, country }, ctx);
      if (mode === 'form') return addressForm({ address: one, country }, ctx);
      return html`${addresses.length === 0 ? empty({ iconName: 'pin', title: t('core.address.none') }, ctx) : html`<ul class="fs-address__book" role="list">${addresses.map((a) => html`<li class="fs-address__card fs-app__card" data-fs-address="${JSON.stringify(a)}">
        <p class="fs-address__name">${a.label || a.name || a.city}${a.isDefault && html` <span class="fs-app__badge fs-app__badge--neutral">${t('core.address.default')}</span>`}</p>
        <p class="fs-address__line">${details(a, ctx)}</p>
        <div class="fs-address__actions">
          ${button({ label: t('core.action.edit'), variant: 'ghost', small: true, action: 'address.edit', iconName: 'edit', attributes: { 'data-fs-id': a.id, 'aria-label': `${t('core.action.edit')}: ${a.label || a.city}` } })}
          ${button({ label: t('core.action.remove'), variant: 'ghost', small: true, action: 'address.remove', iconName: 'trash', attributes: { 'data-fs-id': a.id, 'aria-label': `${t('core.action.remove')}: ${a.label || a.city}` } })}
        </div></li>`)}</ul>`}
      ${button({ label: t('core.address.new'), variant: addresses.length ? 'secondary' : 'primary', action: 'address.new', iconName: 'plus' })}`;
    },
  });
}
