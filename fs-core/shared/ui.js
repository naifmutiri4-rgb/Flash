// Small building blocks. Every class is a BEM child of the registered `.fs-app` block.
import { html, attrs, cx, safeUrl, SafeHtml } from './html.js';
import { icon } from './icons.js';

const EXTERNAL = /^https?:/i;

export function link({ url, label, className, external, attributes = {}, before }) {
  const href = safeUrl(url);
  const out = external ?? false;
  return html`<a${attrs({ class: className, ...attributes, href, target: out && EXTERNAL.test(href) ? '_blank' : null, rel: out ? 'noopener noreferrer' : null })}>${before}${label instanceof SafeHtml ? label : html`<span>${label}</span>`}</a>`;
}

export function button({ label, variant = 'primary', type = 'button', action, attributes = {}, block, iconName, small }) {
  return html`<button${attrs({
    type,
    class: cx('fs-app__btn', `fs-app__btn--${variant}`, block && 'fs-app__btn--block', small && 'fs-app__btn--small'),
    'data-fs-action': action,
    ...attributes,
  })}>${iconName && icon(iconName, { size: 20 })}<span class="fs-app__btn-label">${label}</span></button>`;
}

export function empty({ iconName = 'box', title, text, action, heading }, ctx) {
  const label = title ?? ctx.t('core.empty.title');
  return html`<div class="fs-app__empty">
  <span class="fs-app__empty-icon">${icon(iconName, { size: 32 })}</span>
  ${heading === 1 ? html`<h1 class="fs-app__empty-title">${label}</h1>` : html`<p class="fs-app__empty-title">${label}</p>`}
  ${text && html`<p class="fs-app__empty-text">${text}</p>`}
  ${action && link({ url: action.url, label: action.label, className: 'fs-app__btn fs-app__btn--primary' })}
</div>`;
}

const idOf = (prefix, name) => `${prefix}-${String(name).replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;

/**
 * Labelled control with a permanent error node, wired by aria-describedby.
 * type: any input type, 'textarea' or 'select' (options: [{ value, label }]).
 */
export function field({ name, label, type = 'text', value = '', hint, error: message, required, prefix = 'fs-f', options, attributes = {}, className, before, optionalLabel }) {
  const id = idOf(prefix, name);
  const describedBy = cx(hint && `${id}-hint`, `${id}-error`);
  const common = {
    id, name, class: 'fs-app__input', required: Boolean(required),
    'aria-describedby': describedBy, 'aria-invalid': message ? 'true' : null, ...attributes,
  };
  let control;
  if (type === 'select') {
    control = html`<select${attrs({ ...common, class: 'fs-app__input fs-app__input--select' })}>${(options ?? []).map((o) => html`<option value="${o.value}"${String(o.value) === String(value) ? html` selected` : ''}>${o.label}</option>`)}</select>`;
  } else if (type === 'textarea') {
    control = html`<textarea${attrs({ rows: 3, ...common })}>${value}</textarea>`;
  } else {
    control = html`<input${attrs({ type, value: value ?? '', ...common })}>`;
  }
  return html`<div class="${cx('fs-app__field', className)}" data-fs-field="${name}">
  <label class="fs-app__label" for="${id}">${label}${!required && optionalLabel ? html` <span class="fs-app__optional">${optionalLabel}</span>` : ''}</label>
  ${before ? html`<div class="fs-app__control">${before}${control}</div>` : control}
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
