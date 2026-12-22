// Lets the merchant make a product picture without leaving the product: pick a design, two colours, words and a logo. The result is an ordinary product image.
import { h, uid } from '../core/dom.js';
import { t, loc, getLang, joined } from '../core/i18n.js';
import { button, alertBox, skeleton } from '../core/ui.js';
import { openModal, toastError } from '../core/overlay.js';
import { app } from '../core/app.js';
import { createField } from './fields.js';
import { cardFile, drawCard, loadImage, loadKit } from './card-art.js';

const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
const LOGO_MAX = 5 * 1024 * 1024;
// The look of the last card, kept in this browser, so the next product starts with the same one.
const key = () => `fs-admin.card.${app.store.id}`;
const recall = () => { try { return JSON.parse(localStorage.getItem(key())) || {}; } catch { return {}; } };
const keep = (look) => { try { localStorage.setItem(key(), JSON.stringify(look)); } catch { /* private window: the next card starts from the samples */ } };

async function readLogo(file) {
  if (!LOGO_TYPES.includes(file.type)) throw new Error(t('card.logoType'));
  if (file.size > LOGO_MAX) throw new Error(t('upload.tooBig'));
  const url = URL.createObjectURL(file);
  // A drawing without its own size cannot be placed.
  try { const img = await loadImage(url); if (!img.naturalWidth) throw new Error('size'); return img; } catch { throw new Error(t('card.logoBroken')); } finally { URL.revokeObjectURL(url); }
}

/** Opens the designer. `use(file, words)` uploads the picture; the window closes when it succeeds. */
export function openCardDesigner({ title = '', use }) {
  const holder = h('div', { class: 'fs-admin-products__card' }, skeleton('form'));
  const save = button(t('card.use'), { kind: 'primary', disabled: true, onClick: () => finish() });
  const modal = openModal({ title: t('card.title'), size: 'lg', body: holder, footer: [button(t('action.cancel'), { onClick: () => { modal.close(); } }), save] });
  let finish = async () => {};
  start();

  async function start() {
    try { build(await loadKit()); } catch { holder.replaceChildren(alertBox('danger', h('p', null, t('error.load'))), button(t('action.retry'), { icon: 'refresh', onClick: () => { holder.replaceChildren(skeleton('form')); start(); } })); }
  }

  function build(kit) {
    const lang = getLang(); const last = recall();
    const sample = (id) => kit.templates.find((x) => x.id === id) || kit.templates[0];
    const words = (v) => (v ? v[lang] ?? v.ar : '');
    const first = sample(last.id);
    const state = { id: first.id, main: last.main || first.main, deep: last.deep || first.deep, line1: title || words(first.line1), line2: '', badge: '', brand: last.brand ?? loc(app.store.name) ?? '', logo: null };
    const touched = { colour: Boolean(last.main), line1: Boolean(title) };

    const canvas = h('canvas', { class: 'fs-admin-products__card-art', role: 'img' });
    const thumbs = new Map();
    const name = uid('card');
    let frame = 0;
    const paint = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { drawCard(canvas, state, kit); canvas.setAttribute('aria-label', t('card.preview', { name: t(`card.design.${state.id}`), text: joined([state.line1, state.line2].filter(Boolean)) })); }); };
    const field = (id, label, spec = {}) => createField({ id, type: 'text', label, maxLength: 40, ...spec }, state[id], { onChange: (k, v) => { if (k === 'line1') touched.line1 = true; if (spec.type === 'color') touched.colour = true; state[id] = typeof v === 'string' ? (spec.type === 'color' ? v : v.trim()) : ''; paint(); } });
    const f = {
      line1: field('line1', t('card.line1'), { maxLength: 60 }), line2: field('line2', t('card.line2'), { hint: t('card.line2Hint') }), badge: field('badge', t('card.badge'), { hint: t('card.badgeHint'), maxLength: 14, width: 'half' }),
      brand: field('brand', t('card.brand'), { hint: t('card.brandHint'), maxLength: 24, width: 'half' }), main: field('main', t('card.main'), { type: 'color', width: 'half' }), deep: field('deep', t('card.deep'), { type: 'color', width: 'half' })
    };

    const designs = h('div', { class: 'fs-admin-products__card-designs' }, kit.templates.map((x) => {
      const small = h('canvas', { class: 'fs-admin-products__card-art', 'aria-hidden': 'true' }); thumbs.set(x.id, small);
      const pick = h('input', { type: 'radio', name, value: x.id, checked: x.id === state.id, class: 'fs-admin-products__card-radio', on: { change: () => choose(x.id) } });
      return h('label', { class: 'fs-admin-products__card-design' }, pick, small, h('span', null, t(`card.design.${x.id}`)));
    }));
    const drawThumb = (x) => drawCard(thumbs.get(x.id), { ...state, id: x.id, main: x.main, deep: x.deep, line1: words(x.line1), line2: words(x.line2), badge: '', brand: state.brand }, kit);
    function choose(id) {
      const x = sample(id); state.id = id;
      if (!touched.colour) { state.main = x.main; state.deep = x.deep; f.main.set(x.main); f.deep.set(x.deep); }
      if (!touched.line1) { state.line1 = words(x.line1); f.line1.set(state.line1); }
      fieldsInUse(); paint();
    }
    // Shows only the fields this card uses: some designs have room for one line, and the store name stands in for a missing logo.
    const fieldsInUse = () => { const has = Boolean(sample(state.id).line2); f.line2.visible(has); state.line2 = has ? f.line2.get().trim() : ''; f.brand.visible(!state.logo && state.id !== 'stage'); };

    const pairs = h('div', { class: 'fs-admin-products__card-pairs', role: 'group', 'aria-label': t('card.palettes') }, kit.palettes.map(([main, deep], i) => {
      const b = h('button', { type: 'button', class: 'fs-admin-products__card-pair', 'aria-label': `${t('card.palettes')} ${i + 1}`, on: { click: () => { touched.colour = true; Object.assign(state, { main, deep }); f.main.set(main); f.deep.set(deep); paint(); } } });
      const dot = h('canvas', { width: 24, height: 24, 'aria-hidden': 'true' }); const g = dot.getContext('2d'); g.fillStyle = main; g.fillRect(0, 0, 24, 24); g.fillStyle = deep; g.beginPath(); g.moveTo(24, 0); g.lineTo(24, 24); g.lineTo(0, 24); g.fill(); b.append(dot); return b;
    }));

    const logoNote = h('p', { class: 'fs-admin-field__hint', role: 'status' }, t('card.logoHint'));
    const logoInput = h('input', { type: 'file', class: 'fs-admin-app__sr', accept: LOGO_TYPES.join(','), tabindex: '-1', 'aria-hidden': 'true', on: { change: async () => {
      const file = logoInput.files[0]; logoInput.value = ''; if (!file) return;
      try { state.logo = await readLogo(file); logoNote.textContent = file.name; noLogo.hidden = false; fieldsInUse(); paint(); } catch (e) { logoNote.textContent = e.message; }
    } } });
    const noLogo = button(t('card.logoRemove'), { kind: 'quiet', onClick: () => { state.logo = null; logoNote.textContent = t('card.logoHint'); noLogo.hidden = true; fieldsInUse(); paint(); addLogo.focus(); } }); noLogo.hidden = true;
    const addLogo = button(t('card.logo'), { onClick: () => { logoInput.click(); } });

    holder.replaceChildren(
      h('div', { class: 'fs-admin-products__card-view' }, canvas),
      h('div', { class: 'fs-admin-products__card-form' },
        h('fieldset', { class: 'fs-admin-field__set' }, h('legend', { class: 'fs-admin-field__label' }, t('card.designs')), designs),
        f.line1.el, f.line2.el, h('div', { class: 'fs-admin-products__card-two' }, f.badge.el, f.brand.el),
        h('div', null, h('p', { class: 'fs-admin-field__label', 'aria-hidden': 'true' }, t('card.palettes')), pairs), h('div', { class: 'fs-admin-products__card-two' }, f.main.el, f.deep.el),
        h('div', null, h('div', { class: 'fs-admin-products__card-logo' }, addLogo, noLogo, logoInput), logoNote)));
    fieldsInUse(); paint(); kit.templates.forEach(drawThumb); save.disabled = false;
    designs.querySelector('input:checked')?.focus();

    finish = async () => {
      try {
        cancelAnimationFrame(frame); drawCard(canvas, state, kit);
        await use(await cardFile(canvas, `card-${state.id}`), [state.line1, state.line2].filter(Boolean).join(' '));
        keep({ id: state.id, brand: state.brand, ...(touched.colour && { main: state.main, deep: state.deep }) });
        modal.close(true, true);
      } catch (e) { toastError(e); }
    };
  }
}
