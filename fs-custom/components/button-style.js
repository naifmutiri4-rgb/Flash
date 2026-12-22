import { html, attrs, cx, href as resolveHref, resolveState } from '../shared/kit.js';
import { icon } from './icon.js';

/**
 * buttonStyle({ label, href?, type?, variant: 'primary'|'secondary'|'outline'|'ghost'|'link', size: 'md'|'sm'|'lg',
 *   action?, iconName?, iconEnd?, block?, disabled?, hiddenLabel?, attributes? })
 * With `href` it is a link, otherwise a button.
 */
export function buttonStyle(props = {}, ctx) {
  const { label, href, type = 'button', variant = 'primary', size = 'md', action, iconName, iconEnd, block, disabled, hiddenLabel, attributes = {} } = props;
  const state = resolveState(props, !label);
  const off = disabled || state !== 'ready';
  const shared = {
    ...attributes,
    class: cx('fs-button-style', `fs-button-style--${variant}`, size !== 'md' && `fs-button-style--${size}`, block && 'fs-button-style--block'),
    'data-fs-state': state, 'data-fs-action': action, 'aria-busy': state === 'loading' ? 'true' : null, hidden: state === 'empty',
  };
  const body = html`${iconName ? icon({ name: iconName, size: 'sm' }, ctx) : ''}<span class="fs-button-style__label">${label}${hiddenLabel ? html`<span class="fs-app__sr"> ${hiddenLabel}</span>` : ''}</span>${iconEnd ? icon({ name: iconEnd, size: 'sm' }, ctx) : ''}`;
  if (href && !off) return html`<a${attrs({ ...shared, href: resolveHref(href, ctx) })}>${body}</a>`;
  return html`<button${attrs({ ...shared, type, disabled: Boolean(off) })}>${body}</button>`;
}
