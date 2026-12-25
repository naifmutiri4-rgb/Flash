import { h, replace } from '../core/dom.js';
import { t, fmtSize } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { button, errorText } from '../core/ui.js';
import { canShrink, shrinkImage } from './shrink.js';

const MAX = 5 * 1024 * 1024; // what the server accepts
const MAX_PHOTO = 40 * 1024 * 1024; // what the browser is asked to reduce first
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml'];
export const IMAGE_TYPES = TYPES.join(',');
export const checkImage = (f) => (f.type && !TYPES.includes(f.type) ? t('upload.badType') : f.size > (canShrink(f) ? MAX_PHOTO : MAX) ? t('upload.tooBig') : null);
/** Reduces a photo, uploads it and returns the server's answer with a short note about the size, if it changed. */
export async function sendImage(file, upload) {
  const small = await shrinkImage(file);
  if (small.size > MAX) throw Object.assign(new Error('image too big'), { code: 'IMAGE_TOO_BIG' });
  return { ...(await upload(small)), note: small === file ? '' : t('upload.shrunk', { from: fmtSize(file.size), to: fmtSize(small.size) }) };
}

/** Drop zone + file button. `accept(file)` returns an error message or null; `send(file)` uploads and may return a note to show. */
export function dropZone({ accept, check, send, label, hint, id, aria = {} }) {
  const status = h('p', { class: 'fs-admin-uploader__status', role: 'status' });
  const input = h('input', { type: 'file', id, class: 'fs-admin-uploader__input', accept, 'aria-label': label, ...aria, on: { change: () => { if (input.files[0]) take(input.files[0]); } } });
  let busy = false;
  async function take(file) {
    if (busy) return;
    const bad = check?.(file);
    status.classList.toggle('fs-admin-uploader__status--error', Boolean(bad));
    if (bad) { status.textContent = bad; input.value = ''; return; }
    busy = true; zone.setAttribute('aria-busy', 'true'); status.textContent = t('upload.uploading', { name: file.name });
    try { status.textContent = (await send(file)) || ''; } catch (e) { status.classList.add('fs-admin-uploader__status--error'); status.textContent = errorText(e); } finally { busy = false; zone.removeAttribute('aria-busy'); input.value = ''; }
  }
  const zone = h('div', { class: 'fs-admin-uploader__zone', on: {
    dragover: (e) => { e.preventDefault(); zone.classList.add('fs-admin-uploader__zone--over'); }, dragleave: () => zone.classList.remove('fs-admin-uploader__zone--over'),
    drop: (e) => { e.preventDefault(); zone.classList.remove('fs-admin-uploader__zone--over'); if (e.dataTransfer.files[0]) take(e.dataTransfer.files[0]); }
  } }, h('svg', { class: 'fs-admin-uploader__ants', 'aria-hidden': 'true' }, h('rect', { x: 1, y: 1, rx: 17, ry: 17 })), h('label', { class: 'fs-admin-uploader__label' }, input, h('span', { class: 'fs-admin-uploader__icon', 'aria-hidden': 'true' }, icon('upload')), h('span', { class: 'fs-admin-uploader__cta' }, label), hint && h('span', { class: 'fs-admin-uploader__hint' }, hint)));
  return { el: h('div', { class: 'fs-admin-uploader__drop' }, zone, status), input };
}

/** Value: {url, alt:{ar,en}, width, height} | null. Always uploaded; never a free URL. */
export function imageUploader({ value, emit, a11y = {}, upload, locales = ['ar', 'en'], withAlt = true }) {
  const { id, ...aria } = a11y;
  const el = h('div', { class: 'fs-admin-uploader' });
  let current = value || null; let note = '';
  const drop = dropZone({ id, aria, accept: IMAGE_TYPES, label: t('upload.choose'), hint: t('upload.imageHint'),
    check: checkImage,
    send: async (f) => { const r = await sendImage(f, upload); note = r.note; current = { url: r.url, alt: current?.alt || {}, width: r.width ?? null, height: r.height ?? null }; draw(); emit(); el.querySelector('button')?.focus(); } });
  function draw() {
    if (!current?.url) return replace(el, drop.el);
    const alt = typeof current.alt === 'object' && current.alt ? current.alt : { ar: current.alt || '', en: current.alt || '' };
    replace(el, h('div', { class: 'fs-admin-uploader__current' }, h('img', { class: 'fs-admin-uploader__thumb', src: current.url, alt: '', width: 88, height: 88 }),
      h('div', { class: 'fs-admin-uploader__meta' }, current.width && h('span', { class: 'fs-admin-uploader__hint', dir: 'ltr' }, `${current.width} × ${current.height}`), note && h('span', { class: 'fs-admin-uploader__hint', role: 'status' }, note),
        button(t('action.remove'), { icon: 'trash', onClick: () => { current = null; note = ''; draw(); emit(); drop.input.focus(); } }))),
    withAlt && locales.map((l) => h('label', { class: 'fs-admin-uploader__alt' }, h('span', null, `${t('upload.alt')} (${l})`), h('input', { type: 'text', class: 'fs-admin-field__input', lang: l, dir: l === 'ar' ? 'rtl' : 'ltr', value: alt[l] || '', maxlength: 300, on: { input: (e) => { current = { ...current, alt: { ...alt, ...current.alt, [l]: e.target.value } }; emit(true); } } }))));
  }
  draw();
  return { el, group: true, get: () => current, set: (v) => { current = v || null; note = ''; draw(); }, focus: () => (current ? el.querySelector('button') : drop.input)?.focus() };
}
