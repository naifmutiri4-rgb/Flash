import { html, attrs, dateTime, resolveState, view } from '../shared/kit.js';

const swatch = (color) => (/^#[0-9a-f]{3,6}$/i.test(color ?? '')
  ? html`<svg class="fs-product-options__swatch" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="${color}" stroke="currentColor" stroke-opacity=".35"/></svg>` : '');

const INPUT = { email: 'email', phone: 'tel', tel: 'tel', number: 'number', date: 'date', url: 'url' };

/** The variant shown first: the requested one, else the first in stock. */
export const initialVariant = (product, variantId) => (product.variants ?? []).find((v) => v.id === variantId)
  ?? product.variants?.find((v) => v.inStock) ?? product.variants?.[0] ?? null;

/**
 * productOptions({ product, variantId? }) — option radios, booking times and custom fields, for use inside
 * `<form data-fs-form="cart.add">`. Emits controls named `variantId`, `bookingSlotId` and `fields.<id>`.
 * Prices in `data-fs-variants` come formatted from the server; the client only swaps text.
 */
export function productOptions(props = {}, ctx) {
  const { product } = props;
  const slots = product?.bookingSlots ?? [];
  const booking = product?.type === 'booking';
  const nothing = !product || !(product.options?.length || slots.length || booking || product.fields?.length || product.variants?.length);
  const picked = product && initialVariant(product, props.variantId);
  const variants = (product?.variants ?? []).map((v) => ({ id: v.id, values: v.optionValueIds, price: ctx.formatMoney(v.price), inStock: v.inStock }));
  return view({
    block: 'fs-product-options', tag: 'div', state: resolveState(props, nothing), props, ctx, empty: { title: ctx.t('custom.options.none') },
    attributes: { 'data-fs-options': product?.id, 'data-fs-variants': variants.length ? JSON.stringify(variants) : null },
    ready: () => html`${picked ? html`<input type="hidden" name="variantId" value="${picked.id}">` : ''}
${(product.options ?? []).map((option) => html`<fieldset class="fs-product-options__group">
  <legend class="fs-product-options__legend">${option.name}</legend>
  <div class="fs-product-options__values">${option.values.map((value) => html`<label class="fs-product-options__value">
    <input${attrs({ class: 'fs-product-options__input', type: 'radio', name: `option.${option.id}`, value: value.id, checked: Boolean(picked?.optionValueIds?.includes(value.id)), required: true })}>
    <span class="fs-product-options__face">${swatch(value.swatch)}<span>${value.label}</span></span></label>`)}</div>
</fieldset>`)}
${booking || slots.length ? html`<fieldset class="fs-product-options__group">
  <legend class="fs-product-options__legend">${ctx.t('custom.options.time')}</legend>
  ${slots.length === 0 ? html`<p class="fs-product-options__note">${ctx.t('custom.options.no_times')}</p>` : html`<div class="fs-product-options__values fs-product-options__values--slots">${slots.map((s) => html`<label class="fs-product-options__value">
    <input${attrs({ class: 'fs-product-options__input', type: 'radio', name: 'bookingSlotId', value: s.id, required: true, disabled: s.remaining <= 0 })}>
    <span class="fs-product-options__face fs-product-options__face--slot"><span class="fs-product-options__day">${dateTime(s.startsAt, ctx, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
    <span><bdi>${dateTime(s.startsAt, ctx, { hour: 'numeric', minute: '2-digit' })}</bdi></span>
    <span class="fs-product-options__note">${s.remaining <= 0 ? ctx.t('custom.options.full') : ctx.t('custom.options.remaining', { count: s.remaining })}</span></span></label>`)}</div>`}
</fieldset>` : ''}
${(product.fields ?? []).map((f) => {
    const id = `fs-field-${String(f.id).replace(/[^A-Za-z0-9_-]/g, '')}`;
    const common = { id, name: `fields.${f.id}`, required: Boolean(f.required), class: 'fs-product-options__control' };
    return html`<div class="fs-product-options__field"><label class="fs-product-options__legend" for="${id}">${f.label}${f.required ? '' : html` <span class="fs-product-options__note">${ctx.t('custom.options.optional')}</span>`}</label>${f.type === 'textarea'
      ? html`<textarea${attrs({ ...common, rows: 3, maxlength: 1000 })}></textarea>`
      : f.type === 'select'
        ? html`<select${attrs(common)}><option value="">${ctx.t('custom.options.select')}</option>${(f.options ?? []).map((o) => html`<option value="${o.value}">${o.label ?? o.value}</option>`)}</select>`
        : html`<input${attrs({ ...common, type: INPUT[f.type] ?? 'text', maxlength: 300, dir: ['email', 'tel', 'url'].includes(INPUT[f.type]) ? 'ltr' : null })}>`}</div>`;
  })}
<p class="fs-product-options__status" data-fs-options-status role="status">${picked && !picked.inStock ? ctx.t('custom.options.unavailable') : ''}</p>`,
  });
}
