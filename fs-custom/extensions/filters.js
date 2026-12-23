import { html, attrs, safeUrl, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';
import { buttonStyle } from '../components/button-style.js';
import { toDecimalString } from '../../fs-core/shared/money.js';

export const TYPES = ['physical', 'digital', 'service', 'booking', 'subscription'];
export const SORTS = ['latest', 'price_asc', 'price_desc', 'rating'];

const nameOf = (c) => c.title ?? c.name;

/** One tap to any section: categoryPills({ categories, current?: url of the page being shown }) */
export function categoryPills({ categories, current }, ctx) {
  const place = (url, label, count) => html`<li><a class="fs-filters__place" href="${safeUrl(url)}"${url === current ? html` aria-current="page"` : ''}>${label}${Number.isInteger(count) ? html` <bdi class="fs-filters__place-count">${count}</bdi>` : ''}</a></li>`;
  return html`<nav class="fs-filters__places" aria-label="${ctx.t('custom.filters.category')}"><ul class="fs-filters__place-list">${place(ctx.url('/products'), ctx.t('custom.filters.all'))}${categories.map((c) => place(ctx.url(`/c/${encodeURIComponent(c.slug)}`), nameOf(c), c.productCount))}</ul></nav>`;
}

/** Whole units around the cheapest and the dearest product, in steps that keep the slider to about a hundred stops. */
export function sliderBounds(range) {
  if (!range?.min || !range?.max) return null;
  const [low, high] = [Number(toDecimalString(range.min)), Number(toDecimalString(range.max))];
  const step = [1, 5, 10, 50, 100, 500, 1000, 5000, 10000].find((s) => (high - low) / s <= 120) ?? 50000;
  const min = Math.floor(low / step) * step;
  const max = Math.ceil(high / step) * step;
  return (max - min) / step >= 2 ? { min, max, step } : null;
}

/** Two handles over the two price fields. They carry no name, so only the fields are ever sent; the script shows them, and without it the fields stand alone. */
function priceSlider(range, ctx) {
  const at = sliderBounds(range);
  if (!at) return '';
  const handle = (end, label, value) => html`<input${attrs({ class: `fs-filters__handle fs-filters__handle--${end}`, type: 'range', min: at.min, max: at.max, step: at.step, value, 'aria-label': `${label} (${ctx.currency})`, 'data-fs-price-end': end, autocomplete: 'off' })}><output class="fs-filters__bubble fs-filters__bubble--${end}" aria-hidden="true"></output>`;
  return html`<div class="fs-filters__slider" data-fs-price-slider hidden><div class="fs-filters__rail">${handle('min', ctx.t('custom.filters.price_low'), at.min)}${handle('max', ctx.t('custom.filters.price_high'), at.max)}</div><p class="fs-filters__scale" aria-hidden="true"><bdi>${at.min}</bdi><bdi>${at.max}</bdi></p></div>`;
}

/**
 * filters({ values:{q,category,type,minPrice,maxPrice,sort}, categories?, types?, sorts?, action, total?, priceRange?: {min,max: Money}, lockCategory? })
 * A plain GET form (works without JS); the client submits a new sort at once and shows the filters as a sheet on phones. Prices are typed in major units of ctx.currency.
 */
export function filters(props = {}, ctx) {
  const { values = {}, categories = [], types = TYPES, sorts = SORTS, action = ctx.url('/products'), total, priceRange, lockCategory = false } = props;
  const option = (value, label, current) => html`<option value="${value}"${String(current ?? '') === String(value) ? html` selected` : ''}>${label}</option>`;
  const pick = (name, label, options) => html`<div class="fs-filters__field"><label class="fs-filters__label" for="fs-filter-${name}">${label}</label><select class="fs-filters__control" id="fs-filter-${name}" name="${name}">${options}</select></div>`;
  // One of a few (`segments`) or one of many (`list`). Radios with the name of the old field, so the address and the server see no difference.
  const choose = (name, label, look, options) => html`<fieldset class="fs-filters__group" id="fs-filter-${name}"><legend class="fs-filters__legend">${label}</legend><div class="fs-filters__${look}">${options.map(([value, text, count]) => html`<label class="fs-filters__choice"><input${attrs({ class: 'fs-filters__pick', type: 'radio', name, value, checked: String(values[name] ?? '') === String(value) })}><span class="fs-filters__face">${look === 'list' ? html`<span class="fs-filters__tick">${icon({ name: 'check', size: 'sm' }, ctx)}</span>` : ''}<span class="fs-filters__name">${text}</span>${Number.isInteger(count) ? html`<bdi class="fs-filters__place-count">${count}</bdi>` : ''}</span></label>`)}</div></fieldset>`;
  const price = (name, label) => html`<div class="fs-filters__field"><label class="fs-filters__label" for="fs-filter-${name}">${label}</label><input${attrs({ class: 'fs-filters__control', id: `fs-filter-${name}`, name, type: 'number', inputmode: 'decimal', min: 0, step: 'any', value: values[name] ?? '', dir: 'ltr', autocomplete: 'off' })}></div>`;
  const on = ['category', 'type', 'minPrice', 'maxPrice'].filter((k) => values[k] !== undefined && values[k] !== '' && !(lockCategory && k === 'category'));
  const active = on.length;
  const named = {
    category: () => nameOf(categories.find((c) => String(c.slug) === String(values.category)) ?? { name: values.category }), type: () => ctx.t(`custom.type.${values.type}`),
    minPrice: () => `${ctx.t('custom.filters.min', { currency: ctx.currency })}: ${values.minPrice}`, maxPrice: () => `${ctx.t('custom.filters.max', { currency: ctx.currency })}: ${values.maxPrice}`,
  };
  const without = (key) => {
    const rest = new URLSearchParams(Object.entries(values).filter(([k, v]) => k !== key && k !== 'page' && v !== undefined && v !== ''));
    return safeUrl(rest.size ? `${action}?${rest}` : action);
  };
  return view({
    block: 'fs-filters', tag: 'div', state: resolveState(props), props, ctx, skeleton: { count: 2 }, attributes: { 'data-fs-filters': true },
    empty: { title: ctx.t('custom.filters.none') },
    ready: () => html`${categories.length > 1 && !values.q ? categoryPills({ categories, current: values.category ? null : action }, ctx) : ''}
<form class="fs-filters__form" action="${safeUrl(action)}" method="get" aria-label="${ctx.t('custom.filters.label')}">
  ${values.q ? html`<input type="hidden" name="q" value="${values.q}">` : ''}
  <div class="fs-filters__bar">${Number.isInteger(total) ? html`<p class="fs-filters__total" role="status">${ctx.t('custom.filters.total', { count: total })}</p>` : ''}
  ${pick('sort', ctx.t('custom.filters.sort'), sorts.map((s) => option(s, ctx.t(`custom.sort.${s}`), values.sort ?? sorts[0])))}</div>
  <details class="fs-filters__panel" data-fs-filter-panel><summary class="fs-filters__toggle">${icon({ name: 'sliders' }, ctx)}<span>${ctx.t('custom.filters.label')}${active ? html` <bdi class="fs-filters__number">${active}</bdi>` : ''}</span></summary>
  <div class="fs-filters__fields" data-fs-filter-fields>
    ${types.length > 1 ? choose('type', ctx.t('custom.filters.type'), 'segments', [['', ctx.t('custom.filters.all')], ...types.map((v) => [v, ctx.t(`custom.type.${v}`)])]) : ''}
    <div class="fs-filters__range">${price('minPrice', ctx.t('custom.filters.min', { currency: ctx.currency }))}${price('maxPrice', ctx.t('custom.filters.max', { currency: ctx.currency }))}${priceSlider(priceRange, ctx)}</div>
    ${!lockCategory && categories.length ? choose('category', ctx.t('custom.filters.category'), 'list', [['', ctx.t('custom.filters.all')], ...categories.map((c) => [c.slug, nameOf(c), c.productCount])]) : ''}
    <div class="fs-filters__actions">${buttonStyle({ label: ctx.t('custom.filters.apply'), type: 'submit' }, ctx)}${active ? buttonStyle({ label: ctx.t('custom.filters.clear'), href: values.q ? `${action}?q=${encodeURIComponent(values.q)}` : action, variant: 'ghost' }, { ...ctx, url: (p) => p }) : ''}</div>
  </div></details>
</form>
${active ? html`<ul class="fs-filters__active">${on.map((key) => html`<li><a class="fs-filters__chip" href="${without(key)}" aria-label="${ctx.t('custom.filters.remove', { label: named[key]() })}"><span>${named[key]()}</span>${icon({ name: 'close', size: 'sm' }, ctx)}</a></li>`)}</ul>` : ''}`,
  });
}
