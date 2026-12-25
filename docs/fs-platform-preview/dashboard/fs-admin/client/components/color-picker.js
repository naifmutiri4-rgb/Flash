import { h, setVar, replace } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { normalizeHex } from '../../../fs-custom/schema/contrast.js';

/** Native picker + hex text + the palette already used in this copy. */
export function colorPicker({ value, emit, a11y = {}, swatches }) {
  const { id, ...aria } = a11y;
  let current = normalizeHex(value) || '#000000';
  const native = h('input', { type: 'color', class: 'fs-admin-color-picker__native', value: current, 'aria-label': t('color.pick'), on: { input: () => apply(native.value, true) } });
  const hex = h('input', { id, type: 'text', dir: 'ltr', class: 'fs-admin-field__input fs-admin-color-picker__hex', value: current, maxlength: 7, spellcheck: 'false', autocomplete: 'off', ...aria, on: {
    input: () => { const v = normalizeHex(hex.value.trim().replace(/^(?!#)/, '#')); if (v) apply(v, true, false); }, blur: () => { hex.value = current; }
  } });
  const list = h('div', { class: 'fs-admin-color-picker__swatches', hidden: true });
  const more = swatches && h('button', { type: 'button', class: 'fs-admin-color-picker__more', 'aria-expanded': 'false', 'aria-label': t('color.palette'), title: t('color.palette'), on: { click: () => {
    list.hidden = !list.hidden; more.setAttribute('aria-expanded', String(!list.hidden));
    if (!list.hidden) replace(list, [...new Set(swatches())].map((c) => setVar(h('button', { type: 'button', class: 'fs-admin-color-picker__swatch', 'aria-label': c, title: c, on: { click: () => apply(c) } }), '--fs-admin-swatch', c)));
  } } }, h('span', { 'aria-hidden': 'true' }, '⋯'));
  function apply(v, typing = false, text = true) { current = v; native.value = v; if (text) hex.value = v; emit(typing); }
  return { el: h('div', { class: 'fs-admin-color-picker' }, native, hex, more, list), get: () => current, set: (v) => { current = normalizeHex(v) || current; native.value = current; hex.value = current; }, focus: () => hex.focus() };
}
