// Small building blocks. Every class is a BEM child of the registered `.fs-app` block.
import { html, attrs, cx, safeUrl, SafeHtml } from './html.js';
import { icon } from './icons.js';

const EXTERNAL = /^https?:/i;

export function link({ url, label, className, external, attributes = {}, before }) {
  const href = safeUrl(url);
  const out = external ?? false;
  return html`<a${attrs({ class: className, ...attributes, href, target: out && EXTERNAL.test(href) ? '_blank' : null, rel: out ? 'noopener noreferrer' : null })}>${before}${label instanceof SafeHtml ? label : html`<span>${label}</span>`}</a>`;
}

/**
 * variant: 'primary' filled, 'metal' the turning chrome ring (at most one on a page, for its main action), 'glass' over pictures and colour,
 * 'secondary' outline, 'ghost' text only, 'danger'. `iconEnd: 'arrow'` steps forward on hover.
 */
export function button({ label, variant = 'primary', type = 'button', action, attributes = {}, block, iconName, iconEnd, small }) {
  return html`<button${attrs({
    type,
    class: cx('fs-app__btn', `fs-app__btn--${variant}`, block && 'fs-app__btn--block', small && 'fs-app__btn--small'),
    'data-fs-action': action,
    ...attributes,
  })}>${iconName && icon(iconName, { size: 20 })}<span class="fs-app__btn-label">${label}</span>${iconEnd && icon(iconEnd, { size: 17 })}</button>`;
}

export function empty({ iconName = 'box', title, text, action, heading }, ctx) {
  const label = title ?? ctx.t('core.empty.title');
  return html`<div class="fs-app__empty">
  <span class="fs-app__empty-icon" aria-hidden="true"><svg class="fs-app__empty-art" viewBox="0 0 160 124" width="160" height="124" focusable="false">
    <g class="fs-app__empty-back"><rect class="fs-app__empty-sheet" x="30" y="16" width="78" height="96" rx="10"/><path d="M44 38h40M44 50h50M44 62h30"/></g>
    <g class="fs-app__empty-front"><rect class="fs-app__empty-sheet" x="50" y="10" width="80" height="100" rx="10"/><path class="fs-app__empty-head" d="M63 28h32"/><path d="M63 46h54M63 58h46M63 70h50M63 90h24M101 90h16"/><circle class="fs-app__empty-badge" cx="128" cy="96" r="16"/><g transform="translate(119 87)">${icon(iconName, { size: 18 })}</g></g>
  </svg></span>
  ${heading === 1 ? html`<h1 class="fs-app__empty-title">${label}</h1>` : html`<p class="fs-app__empty-title">${label}</p>`}
  ${text && html`<p class="fs-app__empty-text">${text}</p>`}
  ${action && link({ url: action.url, label: action.label, className: 'fs-app__btn fs-app__btn--primary' })}
</div>`;
}

const idOf = (prefix, name) => `${prefix}-${String(name).replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;

/**
 * Labelled control with a permanent error node, wired by aria-describedby.
 * `floating` puts the label inside the box: it moves up when the field is used. Not for selects or controls with `before`.
 * type: any input type, 'textarea' or 'select' (options: [{ value, label }]).
 */
export function field({ name, label, type = 'text', value = '', hint, error: message, required, prefix = 'fs-f', options, attributes = {}, className, before, optionalLabel, floating = false }) {
  const id = idOf(prefix, name);
  const float = floating && !before && type !== 'select';
  const describedBy = cx(hint && `${id}-hint`, `${id}-error`);
  const common = {
    id, name, class: 'fs-app__input', required: Boolean(required),
    'aria-describedby': describedBy, 'aria-invalid': message ? 'true' : null, ...(float ? { placeholder: ' ' } : {}), ...attributes,
  };
  let control;
  if (type === 'select') {
    control = html`<select${attrs({ ...common, class: 'fs-app__input fs-app__input--select' })}>${(options ?? []).map((o) => html`<option value="${o.value}"${String(o.value) === String(value) ? html` selected` : ''}>${o.label}</option>`)}</select>`;
  } else if (type === 'textarea') {
    control = html`<textarea${attrs({ rows: 3, ...common })}>${value}</textarea>`;
  } else {
    control = html`<input${attrs({ type, value: value ?? '', ...common })}>`;
  }
  return html`<div class="${cx('fs-app__field', float && 'fs-app__field--float', className)}" data-fs-field="${name}">
  <label class="fs-app__label" for="${id}">${label}${!required && optionalLabel ? html` <span class="fs-app__optional">${optionalLabel}</span>` : ''}</label>
  ${before ? html`<div class="fs-app__control">${before}${control}</div>` : control}${float && html`<svg class="fs-app__field-ok" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`}
  ${hint && html`<p class="fs-app__hint" id="${id}-hint">${hint}</p>`}
  <p class="fs-app__field-error" id="${id}-error"${message ? '' : html` hidden`}>${message}</p>
</div>`;
}

/** Form-level error region: focusable, announced when filled. */
export const formAlert = (message) => html`<div class="fs-app__alert" data-fs-form-error role="alert" tabindex="-1"${message ? '' : html` hidden`}>${message}</div>`;

/** Radio rendered as a full-width card. */
export function choice({ name, value, checked, disabled, title, text, end, iconName, attributes = {}, className, type = 'radio', describedBy }) {
  return html`<label class="${cx('fs-app__choice', className)}">
  <input${attrs({ type, name, value, checked: Boolean(checked), disabled: Boolean(disabled), class: 'fs-app__choice-input', 'aria-describedby': describedBy, ...attributes })}>
  ${iconName && html`<span class="fs-app__choice-icon">${icon(iconName, { size: 22 })}</span>`}
  <span class="fs-app__choice-body"><span class="fs-app__choice-title">${title}</span>${text && html`<span class="fs-app__choice-text">${text}</span>`}</span>
  ${end && html`<span class="fs-app__choice-end">${end}</span>`}
</label>`;
}

export const badge = (label, tone = 'neutral') => html`<span class="fs-app__badge fs-app__badge--${tone}">${label}</span>`;

export const money = (value, ctx) => html`<bdi class="fs-app__money">${ctx.formatMoney(value)}</bdi>`;

export function picture(image, { width = 80, height = 80, className, eager } = {}) {
  const src = typeof image === 'string' ? image : image?.url;
  if (!src) return html`<span class="${cx(className, 'fs-app__image-fallback')}" aria-hidden="true">${icon('box', { size: 28 })}</span>`;
  return html`<img${attrs({
    class: className, src: safeUrl(src), alt: image?.alt ?? '', width: image?.width ?? width, height: image?.height ?? height,
    loading: eager ? null : 'lazy', decoding: 'async',
  })}>`;
}

/** Localised value: a string, or { ar, en } picked by ctx.locale. */
export function localised(value, ctx) {
  if (!value || typeof value !== 'object' || value instanceof SafeHtml) return value ?? '';
  return value[ctx.locale] ?? value[String(ctx.locale).split('-')[0]] ?? Object.values(value).find(Boolean) ?? '';
}

export { idOf };

/**
 * Numbered pages: pagination({ page, pages, href: (n) => url }, ctx). First, last and the neighbours of the open page; phones fold the neighbours into the dots.
 */
export function pagination({ page, pages, href, label }, ctx) {
  if (!(pages > 1)) return '';
  const { t } = ctx;
  const at = Math.min(Math.max(Math.trunc(page) || 1, 1), pages);
  const shown = [...new Set([1, at - 1, at, at + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const folds = (n) => pages > 4 && Math.abs(n - at) === 1 && n !== 1 && n !== pages;
  const step = (n, rel, text) => (n < 1 || n > pages
    ? html`<span class="fs-app__page fs-app__page--off" aria-hidden="true">${icon(rel === 'prev' ? 'back' : 'chevron', { size: 18 })}</span>`
    : html`<a class="fs-app__page" rel="${rel}" href="${safeUrl(href(n))}" aria-label="${text}">${icon(rel === 'prev' ? 'back' : 'chevron', { size: 18 })}</a>`);
  return html`<nav class="fs-app__pages" aria-label="${label ?? t('core.pagination.label')}">
  ${step(at - 1, 'prev', t('core.pagination.previous'))}${shown.map((n, i) => html`${n - (shown[i - 1] ?? n - 1) > 1 && html`<span class="fs-app__page-gap" aria-hidden="true">…</span>`}${n === at
    ? html`<span class="fs-app__page" aria-current="page" aria-label="${t('core.pagination.page', { page: n, pages })}">${n}</span>`
    : html`<a class="${cx('fs-app__page', folds(n) && 'fs-app__page--near')}" href="${safeUrl(href(n))}" aria-label="${t('core.pagination.page', { page: n, pages })}">${n}</a>${folds(n) && ((n === 2 && at === 3) || (n === pages - 1 && at === pages - 2)) && html`<span class="fs-app__page-gap fs-app__page-gap--phone" aria-hidden="true">…</span>`}`}`)}${step(at + 1, 'next', t('core.pagination.next'))}
</nav>`;
}
