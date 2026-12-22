import { h, replace } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { button, errorText } from '../core/ui.js';

const MAX = 5 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml'];

/** Drop zone + file button. `accept(file)` returns an error message or null; `send(file)` uploads. */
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
    try { await send(file); status.textContent = ''; } catch (e) { status.classList.add('fs-admin-uploader__status--error'); status.textContent = errorText(e); } finally { busy = false; zone.removeAttribute('aria-busy'); input.value = ''; }
  }
  const zone = h('div', { class: 'fs-admin-uploader__zone', on: {
    dragover: (e) => { e.preventDefault(); zone.classList.add('fs-admin-uploader__zone--over'); }, dragleave: () => zone.classList.remove('fs-admin-uploader__zone--over'),
    drop: (e) => { e.preventDefault(); zone.classList.remove('fs-admin-uploader__zone--over'); if (e.dataTransfer.files[0]) take(e.dataTransfer.files[0]); }
  } }, h('label', { class: 'fs-admin-uploader__label' }, input, h('span', { class: 'fs-admin-uploader__cta' }, label), hint && h('span', { class: 'fs-admin-uploader__hint' }, hint)));
  return { el: h('div', { class: 'fs-admin-uploader__drop' }, zone, status), input };
}

/** Value: {url, alt:{ar,en}, width, height} | null. Always uploaded; never a free URL. */
export function imageUploader({ value, emit, a11y = {}, upload, locales = ['ar', 'en'], withAlt = true }) {
  const { id, ...aria } = a11y;
  const el = h('div', { class: 'fs-admin-uploader' });
  let current = value || null;
  const drop = dropZone({ id, aria, accept: TYPES.join(','), label: t('upload.choose'), hint: t('upload.imageHint'),
    check: (f) => (f.type && !TYPES.includes(f.type) ? t('upload.badType') : f.size > MAX ? t('upload.tooBig') : null),
    send: async (f) => { const r = await upload(f); current = { url: r.url, alt: current?.alt || {}, width: r.width ?? null, height: r.height ?? null }; draw(); emit(); el.querySelector('button')?.focus(); } });
  function draw() {
    if (!current?.url) return replace(el, drop.el);
    const alt = typeof current.alt === 'object' && current.alt ? current.alt : { ar: current.alt || '', en: current.alt || '' };
    replace(el, h('div', { class: 'fs-admin-uploader__current' }, h('img', { class: 'fs-admin-uploader__thumb', src: current.url, alt: '' }),
      h('div', { class: 'fs-admin-uploader__meta' }, current.width && h('span', { class: 'fs-admin-uploader__hint', dir: 'ltr' }, `${current.width} × ${current.height}`),
        button(t('action.remove'), { icon: 'trash', onClick: () => { current = null; draw(); emit(); drop.input.focus(); } }))),
    withAlt && locales.map((l) => h('label', { class: 'fs-admin-uploader__alt' }, h('span', null, `${t('upload.alt')} (${l})`), h('input', { type: 'text', class: 'fs-admin-field__input', lang: l, dir: l === 'ar' ? 'rtl' : 'ltr', value: alt[l] || '', maxlength: 300, on: { input: (e) => { current = { ...current, alt: { ...alt, ...current.alt, [l]: e.target.value } }; emit(true); } } }))));
  }
  draw();
  return { el, group: true, get: () => current, set: (v) => { current = v || null; draw(); }, focus: () => (current ? el.querySelector('button') : drop.input)?.focus() };
}
