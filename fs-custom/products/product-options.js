import { icon } from '../components/icon.js';
import { html, attrs, dateTime, resolveState, view } from '../shared/kit.js';

const HEX = /^#[0-9a-f]{3,6}$/i;
/** An option of colours only: round swatches, with the chosen name in the heading. More than eight keep their names in sight. */
export const isColours = (option) => option.values.length > 0 && option.values.length <= 8 && option.values.every((v) => HEX.test(v.swatch ?? ''));

const swatch = (color) => (HEX.test(color ?? '')
  ? html`<svg class="fs-product-options__swatch" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="${color}" stroke="currentColor" stroke-opacity=".35"/></svg>` : '');

const INPUT = { email: 'email', phone: 'tel', tel: 'tel', number: 'number', date: 'date', url: 'url' };

/** Slots under one heading per day, in the order given. The day stays in every choice for screen readers. */
const byDay = (slots, ctx) => [...slots.reduce((days, slot) => {
  const day = String(dateTime(slot.startsAt, ctx, { weekday: 'long', day: 'numeric', month: 'long' }));
  return days.set(day, [...(days.get(day) ?? []), slot]);
}, new Map())];

/** The nearest four days are open; the rest wait behind one switch, so the button stays within reach. */
const withMore = (days, ctx) => (days.length < 6 ? days : html`${days.slice(0, 4)}<details class="fs-product-options__more"><summary class="fs-product-options__toggle">${icon({ name: 'down' }, ctx)}<span>${ctx.t('custom.options.more_days')}</span></summary>${days.slice(4)}</details>`);

/** The variant shown first: the requested one, else the first in stock. */
export const initialVariant = (product, variantId) => (product.variants ?? []).find((v) => v.id === variantId)
  ?? product.variants?.find((v) => v.inStock) ?? product.variants?.[0] ?? null;

/**
 * What the shopper is told about delivery: the server's text for the chosen variant, or for the product when it has none
 * to choose. `delivery: null` (nothing digital, or that variant is sold out) means the general text of the product type.
 */
export const deliveryText = (product, variant, ctx) => (variant?.delivery === undefined ? product.delivery : variant.delivery)?.text || ctx.t(`custom.delivery.${product.type}`);

/**
 * productOptions({ product, variantId? }) — option radios, booking times and custom fields, for use inside
 * `<form data-fs-form="cart.add">`. Emits controls named `variantId`, `bookingSlotId` and `fields.<id>`.
 * Prices and delivery texts in `data-fs-variants` come formatted from the server; the client only swaps text.
 */
export function productOptions(props = {}, ctx) {
  const { product } = props;
  const slots = product?.bookingSlots ?? [];
  const booking = product?.type === 'booking';
  const nothing = !product || !(product.options?.length || slots.length || booking || product.fields?.length || product.variants?.length);
  const picked = product && initialVariant(product, props.variantId);
  const variants = (product?.variants ?? []).map((v) => ({ id: v.id, values: v.optionValueIds, price: ctx.formatMoney(v.price), inStock: v.inStock, delivery: deliveryText(product, v, ctx) }));
  return view({
    block: 'fs-product-options', tag: 'div', state: resolveState(props, nothing), props, ctx, empty: { title: ctx.t('custom.options.none') },
    attributes: { 'data-fs-options': product?.id, 'data-fs-variants': variants.length ? JSON.stringify(variants) : null },
    ready: () => html`${picked ? html`<input type="hidden" name="variantId" value="${picked.id}">` : ''}
${(product.options ?? []).map((option) => html`<fieldset class="fs-product-options__group">
  <legend class="fs-product-options__legend">${option.name}${isColours(option) ? html`<span aria-hidden="true">: ${option.values.map((value) => html`<b class="fs-product-options__chosen">${value.label}</b>`)}</span>` : ''}</legend>
  <div class="fs-product-options__values${isColours(option) ? ' fs-product-options__values--colours' : ''}">${option.values.map((value) => html`<label class="fs-product-options__value">
    <input${attrs({ class: 'fs-product-options__input', type: 'radio', name: `option.${option.id}`, value: value.id, checked: Boolean(picked?.optionValueIds?.includes(value.id)), required: true })}>
    <span class="fs-product-options__face">${swatch(value.swatch)}<span${isColours(option) ? html` class="fs-app__sr"` : ''}>${value.label}</span></span></label>`)}</div>
</fieldset>`)}
${booking || slots.length ? html`<fieldset class="fs-product-options__group">
  <legend class="fs-product-options__legend">${ctx.t('custom.options.time')}</legend>
  ${slots.length === 0 ? html`<p class="fs-product-options__note">${ctx.t('custom.options.no_times')}</p>` : withMore(byDay(slots, ctx).map(([day, times]) => html`<div class="fs-product-options__date"><p class="fs-product-options__day" aria-hidden="true">${day}</p><div class="fs-product-options__values fs-product-options__values--slots">${times.map((s) => html`<label class="fs-product-options__value">
    <input${attrs({ class: 'fs-product-options__input', type: 'radio', name: 'bookingSlotId', value: s.id, required: true, disabled: s.remaining <= 0 })}>
    <span class="fs-product-options__face fs-product-options__face--slot"><span class="fs-app__sr">${day} </span><span class="fs-product-options__time"><bdi>${dateTime(s.startsAt, ctx, { hour: 'numeric', minute: '2-digit' })}</bdi></span>
    <span class="fs-product-options__note">${s.remaining <= 0 ? ctx.t('custom.options.full') : ctx.t('custom.options.remaining', { count: s.remaining })}</span></span></label>`)}</div></div>`), ctx)}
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
