/** Small shared parts of the marketing pieces: big quote, newsletter, contact, links, moving names, cookie note. */
import { cx, heading, html } from '../shared/kit.js';
import { buttonStyle } from '../components/button-style.js';

const draw = (paths, size, width = 2, extra = '') => html`<svg class="${cx('fs-section__glyph', extra)}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">${paths}</svg>`;
export const arrow = (size = 18) => draw(html`<path d="M5 12h14M13 6l6 6-6 6"/>`, size, 2, 'fs-section__glyph--forward');
export const mail = (size = 18) => draw(html`<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>`, size, 1.9);
export const bubble = (size = 24) => draw(html`<path d="M20 11.5a7.5 7.5 0 0 1-11 6.600L4 19.500l1.400-4.400A7.500 7.500 0 1 1 20 11.500z"/>`, size);
export const cross = (size = 22) => draw(html`<path d="M6 6l12 12M18 6 6 18"/>`, size, 2.2);
export const cookie = (size = 18) => draw(html`<path d="M21 12.600A9 9 0 1 1 11.400 3a3.400 3.400 0 0 0 4.200 4.200 3.400 3.400 0 0 0 5.400 5.400z"/><path d="M8.500 10.500v.01M14.500 15v.01M9.500 15.500v.01"/>`, size, 1.9);

/** One pass of light over the words of a title; it stops by itself. */
export const shine = (title) => (title ? html`<span class="fs-section-title__shine">${title}</span>` : title);

/** Small label, title and text, in the same classes as every section title. */
export const words = ({ eyebrow, title, text, level = 2 }) => html`${eyebrow ? html`<p class="fs-section-title__eyebrow">${eyebrow}</p>` : ''}${title ? heading(level, 'fs-section-title__heading', title) : ''}${text ? html`<p class="fs-section-title__text">${text}</p>` : ''}`;

/** Shown only in the theme editor, where a section still has nothing to show. */
export const hint = (key, ctx) => html`<p class="fs-section__hint">${ctx.t(key)}</p>`;

export const initial = (name) => [...String(name).trim().replace(/^ال(?=\p{L}{2})/u, '')].find((c) => /[\p{L}\p{N}]/u.test(c)) ?? '';
export const digits = (phone) => String(phone ?? '').replace(/[^0-9]/g, '');
/** The ways to reach this store that its owner saved in the store settings. */
export function ways(ctx) {
  const { email, phone, whatsapp } = ctx.store?.contact ?? {};
  return [
    email && { kind: 'email', value: email, url: `mailto:${email}` },
    digits(phone) && { kind: 'phone', value: phone, url: `tel:${String(phone).replace(/[^+0-9]/g, '')}` },
    digits(whatsapp) && { kind: 'whatsapp', value: whatsapp, url: `https://wa.me/${digits(whatsapp).replace(/^00/, '')}`, external: true },
  ].filter(Boolean);
}

/** The contact card beside the questions; shown once the merchant gives it a title. */
export const ask = ({ title, text, action }, ctx) => (title ? html`<div class="fs-section__ask fs-section__panel"><span class="fs-section__ask-icon" aria-hidden="true">${bubble(20)}</span><p><b>${title}</b>${text ? html` ${text}` : ''}</p>${action ? buttonStyle({ label: action.label, href: action.url }, ctx) : ''}</div>` : '');
