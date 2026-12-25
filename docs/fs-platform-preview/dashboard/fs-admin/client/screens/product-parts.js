// The parts of the product editor that are richer than a single field: images, options with variants, slots, codes.
import { h, replace, uid } from '../core/dom.js';
import { joined, t, loc, ltr, fmtDate, fmtNumber } from '../core/i18n.js';
import { app, sp, seg } from '../core/app.js';
import { button, asyncView, emptyState, alertBox, errorText, facts } from '../core/ui.js';
import { toast } from '../core/overlay.js';
import { latin, parseMajor, toMajor } from '../core/money.js';
import { createFieldset, moveItem } from '../components/fields.js';
import { fieldEnv } from '../components/env.js';
import { dropZone, sendImage, checkImage, IMAGE_TYPES } from '../components/uploader.js';
import { formModal } from '../components/form.js';
import { deleteRow } from './catalog.js';
import { asList } from '../components/table.js';
import { MAX_VARIANTS, newValueId, syncVariants, countVariants, generateSlots, parseCodes } from './product-model.js';

const input = (label, value, onInput, extra = {}) => h('input', { type: 'text', class: 'fs-admin-field__input', 'aria-label': label, value: value ?? '', autocomplete: 'off', ...extra, on: { input: (e) => onInput(e.target.value, e.target) } });
const mark = (el, bad) => { if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); };
const tool = (label, icon, onClick, disabled = false) => button(label, { icon, iconOnly: true, kind: 'quiet', disabled, onClick: () => { onClick(); } });

/** Ordered gallery. The first image is the card image. `title()` gives the product name for a new card. */
export function imageList(value, emit, title = () => '') {
  let list = [...value];
  const grid = h('ul', { class: 'fs-admin-products__images' });
  const drop = dropZone({ id: uid('img'), accept: IMAGE_TYPES, label: t('product.addImage'), hint: t('upload.imageHint'),
    check: checkImage,
    send: async (f) => { const r = await sendImage(f, (x) => app.api.upload(sp('uploads'), x)); list.push({ url: r.url, alt: {}, width: r.width ?? null, height: r.height ?? null }); draw(); emit(); return r.note; } });
  function move(i, to) { list = moveItem(list, i, to); draw(); emit(); const b = grid.children[to]?.querySelectorAll('button'); (to < i ? b[0] : b[1])?.disabled ? b[2].focus() : (to < i ? b[0] : b[1])?.focus(); }
  function draw() {
    replace(grid, list.map((img, i) => {
      const n = `${t('field.image')} ${fmtNumber(i + 1)}`;
      return h('li', { class: 'fs-admin-products__image' }, h('img', { src: img.url, alt: loc(img.alt) || n, width: 160, height: 160, loading: i < 3 ? null : 'lazy' }),
        h('div', { class: 'fs-admin-products__image-tools' }, tool(`${t('product.moveEarlier')} — ${n}`, 'up', () => move(i, i - 1), i === 0), tool(`${t('product.moveLater')} — ${n}`, 'down', () => move(i, i + 1), i === list.length - 1),
          tool(`${t('action.remove')} — ${n}`, 'trash', () => { list.splice(i, 1); draw(); emit(); drop.input.focus(); })),
        app.locales.map((l) => input(`${t('product.imageAlt')} (${l}) — ${n}`, img.alt?.[l], (v) => { img.alt = { ...img.alt, [l]: v }; emit(); }, { lang: l, dir: l === 'ar' ? 'rtl' : 'ltr', maxlength: 300, placeholder: `${t('product.imageAlt')} (${l})` })));
    }));
    grid.hidden = !list.length;
  }
  draw();
  const design = button(t('card.make'), { icon: 'edit', onClick: async () => {
    // Fetched on first use: most visits to a product never open it.
    const { openCardDesigner } = await import('../components/card-designer.js').catch(() => ({}));
    if (!openCardDesigner) { toast(t('error.load'), 'danger'); return; }
    openCardDesigner({ title: title(), use: async (file, words) => {
      const r = await app.api.upload(sp('uploads'), file);
      // Made to be the product's face, so it goes first; the other pictures stay after it.
      list.unshift({ url: r.url, alt: { [app.defaultLocale || app.locales[0]]: words }, width: r.width ?? null, height: r.height ?? null }); draw(); emit(); toast(t('card.added'));
    } });
  } });
  return { el: h('div', null, grid, drop.el, h('div', { class: 'fs-admin-products__card-open' }, design, h('p', { class: 'fs-admin-field__hint' }, t('card.makeHint')))), get: () => list };
}

/** Options and the variant table built from them. Raw text is kept until it parses, so nothing typed is lost. */
export function optionEditor({ options, variants, subscription }, emit, onHasOptions) {
  const opts = structuredClone(options);
  let rows = syncVariants(opts, structuredClone(variants));
  const used = new Set(opts.flatMap((o) => [o.id, ...o.values.map((v) => v.id)]));
  const optEl = h('div', { class: 'fs-admin-products__options' });
  const varEl = h('div', { class: 'fs-admin-products__variants' });
  const errEl = h('div');
  const addOption = button(t('product.optionAdd'), { icon: 'plus', onClick: () => { opts.push({ id: newValueId(used, 'o'), name: {}, values: [{ id: newValueId(used, 'v'), label: {} }] }); changed(); optEl.lastElementChild.querySelector('input')?.focus(); } });
  const pair = (label, obj, key, removeLabel, onRemove, disabled) => h('div', { class: ['fs-admin-products__pair', app.locales.length < 2 && 'fs-admin-products__pair--one'] },
    app.locales.map((l) => input(`${label} (${l})`, obj[key]?.[l], (v, el) => { obj[key] = { ...obj[key], [l]: v }; mark(el, false); names(); emit(); }, { lang: l, dir: l === 'ar' ? 'rtl' : 'ltr', maxlength: 60, placeholder: `${label} (${l})` })), tool(removeLabel, 'trash', onRemove, disabled));
  function drawOptions() {
    replace(optEl, opts.map((o, i) => h('fieldset', { class: 'fs-admin-products__option' }, h('legend', { class: 'fs-admin-app__sr' }, `${t('product.option')} ${i + 1}`),
      pair(t('product.option'), o, 'name', `${t('product.optionRemove')} ${i + 1}`, () => { opts.splice(i, 1); changed(); addOption.focus(); }),
      o.values.map((v, j) => pair(`${t('product.value')} ${j + 1}`, v, 'label', `${t('product.valueRemove')} ${j + 1}`, () => { o.values.splice(j, 1); changed(); optEl.children[i]?.querySelector('input')?.focus(); }, o.values.length < 2)),
      button(t('product.valueAdd'), { icon: 'plus', kind: 'quiet', onClick: () => { o.values.push({ id: newValueId(used, 'v'), label: {} }); changed(); const p = optEl.children[i].querySelectorAll('.fs-admin-products__pair'); p[p.length - 1].querySelector('input').focus(); } }))));
    addOption.disabled = opts.length >= 3;
  }
  const nameOf = (r) => r.optionValueIds.map((id) => { const v = opts.flatMap((o) => o.values).find((x) => x.id === id); return loc(v?.label) || '…'; }).join(' / ');
  const names = () => varEl.querySelectorAll('[data-variant]').forEach((el, i) => { el.textContent = nameOf(rows[i]); });
  const priceText = (r) => (r.priceText ?? toMajor(r.price, app.currency));
  function parseRow(r) {
    const p = priceText(r).trim(); const s = latin(r.stockText ?? (r.stock == null ? '' : String(r.stock))).trim();
    const price = p === '' ? null : parseMajor(p, app.currency);
    const c = latin(r.countText ?? (r.intervalCount ? String(r.intervalCount) : '')).trim();
    return { price, badPrice: p !== '' && price === null, stock: s === '' ? null : Number(s), badStock: s !== '' && !/^\d{1,9}$/.test(s), count: c === '' ? null : Number(c), badCount: c !== '' && !/^([1-9]|[1-5]\d|60)$/.test(c) };
  }
  function drawVariants() {
    const n = countVariants(opts);
    replace(errEl);
    if (n > MAX_VARIANTS) { replace(varEl); replace(errEl, alertBox('danger', t('product.tooManyVariants', { n: fmtNumber(n), max: MAX_VARIANTS }))); return; }
    if (!rows.length) { replace(varEl); return; }
    const heads = [t('product.variant'), `${t('product.price')} (${app.currency})`, t('product.stock'), t('product.sku'), ...(subscription ? [t('product.planCount'), t('product.planInterval')] : []), t('product.variantActive')];
    replace(varEl, h('div', { class: 'fs-admin-table' }, h('table', { class: 'fs-admin-table__table' }, h('caption', { class: 'fs-admin-app__sr' }, t('product.options')), h('thead', null, h('tr', null, heads.map((x) => h('th', { scope: 'col', class: 'fs-admin-table__head' }, x)))),
      h('tbody', null, rows.map((r) => {
        const cell = (label, node) => h('td', { class: 'fs-admin-table__cell', 'data-label': label }, node);
        const a = (label) => `${label} — ${nameOf(r)}`;
        const num = { dir: 'ltr', inputmode: 'decimal' };
        return h('tr', { class: 'fs-admin-table__row' }, h('th', { scope: 'row', class: 'fs-admin-table__cell fs-admin-table__cell--primary', 'data-variant': '' }, nameOf(r)),
          cell(heads[1], input(a(t('product.price')), priceText(r), (v, el) => { r.priceText = v; mark(el, parseRow(r).badPrice); emit(); }, { ...num, placeholder: t('product.priceSame') })),
          cell(heads[2], input(a(t('product.stock')), r.stockText ?? r.stock ?? '', (v, el) => { r.stockText = v; mark(el, parseRow(r).badStock); emit(); }, { ...num, inputmode: 'numeric', placeholder: t('product.stockUntracked') })),
          cell(heads[3], input(a(t('product.sku')), r.sku, (v) => { r.sku = v; emit(); }, { dir: 'ltr', maxlength: 64 })),
          subscription && [cell(t('product.planCount'), input(a(t('product.planCount')), r.countText ?? r.intervalCount ?? '', (v, el) => { r.countText = v; mark(el, parseRow(r).badCount); emit(); }, { ...num, inputmode: 'numeric' })),
            cell(t('product.planInterval'), h('select', { class: 'fs-admin-field__input', 'aria-label': a(t('product.planInterval')), value: r.interval ?? 'month', on: { change: (e) => { r.interval = e.target.value; emit(); } } }, ['week', 'month', 'year'].map((x) => h('option', { value: x }, t(`product.planInterval.${x}`)))))],
          cell(t('product.variantActive'), h('label', { class: 'fs-admin-field__tap' }, h('input', { type: 'checkbox', role: 'switch', class: 'fs-admin-field__switch', 'aria-label': a(t('product.variantActive')), checked: r.active !== false, on: { change: (e) => { r.active = e.target.checked; emit(); } } }))));
      })))));
  }
  function changed() { rows = countVariants(opts) > MAX_VARIANTS ? rows : syncVariants(opts, rows); drawOptions(); drawVariants(); onHasOptions(opts.length > 0); emit(); }
  drawOptions(); drawVariants();
  return {
    el: h('div', null, optEl, addOption, errEl, varEl), hasOptions: () => opts.length > 0,
    get: () => ({ options: opts, variants: rows.map((r) => { const p = parseRow(r); return { ...(r.id ? { id: r.id } : {}), optionValueIds: r.optionValueIds, sku: r.sku || '', price: p.price, stock: p.stock, active: r.active !== false, ...(subscription && p.count ? { interval: r.interval ?? 'month', intervalCount: p.count } : { interval: null, intervalCount: null }) }; }) }),
    raw: () => JSON.stringify([opts, rows]),
    check() {
      if (countVariants(opts) > MAX_VARIANTS) { drawVariants(); return false; }
      const main = app.defaultLocale;
      const missing = opts.some((o) => !o.name?.[main]?.trim() || o.values.some((v) => !v.label?.[main]?.trim()));
      const bad = rows.some((r) => { const p = parseRow(r); return p.badPrice || p.badStock || p.badCount; });
      replace(errEl, missing ? alertBox('danger', t('product.optionInvalid')) : bad ? alertBox('danger', t('form.fix')) : null);
      if (missing || bad) errEl.scrollIntoView({ block: 'center' });
      return !missing && !bad;
    }
  };
}

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Bookable times of a saved product, with a weekly generator. */
export function slotEditor(productId) {
  const one = () => formModal({ title: t('product.slotAdd'), submitLabel: t('product.slotAdd'), values: { startsAt: null, endsAt: null, capacity: 1 }, onDone: () => view.reload(),
    fields: [{ id: 'startsAt', type: 'datetime', label: t('product.slotStarts'), required: true, minNow: true }, { id: 'endsAt', type: 'datetime', label: t('product.slotEnds'), required: true, minNow: true }, { id: 'capacity', type: 'number', integer: true, min: 1, max: 10000, label: t('product.capacity'), required: true }],
    onSubmit: (v, f) => { if (v.endsAt <= v.startsAt) { f.field('endsAt').setError(t('coupons.order')); return false; } return app.api.post(sp('booking-slots'), { productId, ...v }); } });
  const many = () => {
    const now = new Date();
    const names = Array.from({ length: 7 }, (_, i) => ({ value: String(i), label: { ar: new Intl.DateTimeFormat('ar', { weekday: 'long' }).format(new Date(2023, 0, 1 + i)), en: new Intl.DateTimeFormat('en', { weekday: 'long' }).format(new Date(2023, 0, 1 + i)) } }));
    const info = h('p', { class: 'fs-admin-main__muted', role: 'status' });
    const plan = (v) => (v.from && v.to && v.start && v.end && v.minutes ? generateSlots(v).filter((s) => new Date(s.startsAt) > new Date()) : []);
    const date = (id, label) => ({ id, type: 'text', nativeType: 'date', label, required: true, width: 'half' });
    formModal({ title: t('product.slotsGenerate'), size: 'lg', submitLabel: t('product.slotsGenerate'), extra: info, savedText: t('state.saved'),
      values: { from: ymd(now), to: ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 13)), days: ['0', '1', '2', '3', '4'], start: '09:00', end: '17:00', minutes: 60, capacity: 1 },
      env: { onChange: (id, v, o, f) => { info.textContent = t('product.slotsPreview', { n: fmtNumber(plan(f.get()).length) }); } },
      fields: [date('from', t('product.slotsFrom')), date('to', t('product.slotsTo')), { id: 'days', type: 'checks', label: t('product.slotsDays'), options: names }, { ...date('start', t('product.startTime')), nativeType: 'time' }, { ...date('end', t('product.endTime')), nativeType: 'time' },
        { id: 'minutes', type: 'number', integer: true, min: 5, max: 1440, label: t('product.slotsLength'), required: true, width: 'half' }, { id: 'capacity', type: 'number', integer: true, min: 1, max: 10000, label: t('product.capacity'), required: true, width: 'half' }],
      onSubmit: async (v, f) => {
        const slots = plan(v);
        if (!slots.length) { f.field('days').setError(t('product.slotsNone')); f.field('days').focus(); return false; }
        let failed = 0; let last = null;
        for (const s of slots) { try { await app.api.post(sp('booking-slots'), { productId, ...s }); } catch (e) { if (![400, 409].includes(e.status)) throw e; failed += 1; last = e; } }
        if (failed === slots.length) throw last;
        toast(t('product.slotsAdded', { n: fmtNumber(slots.length - failed) }));
        if (failed) toast(t('product.slotsClash', { n: fmtNumber(failed) }), 'danger');
        return true;
      }, onDone: () => view.reload() });
  };
  const view = asyncView({ label: t('product.booking'), load: async (signal) => {
    // Oldest first and no date filter in the API, so every page is read before past times are dropped.
    const all = [];
    const now = new Date().toISOString(); // slots that have ended are history, not something to manage
    for (let page = 1; page <= 20; page += 1) { const r = asList(await app.api.get(sp('booking-slots'), { productId, from: now, page, pageSize: 200 }, { signal })); all.push(...r.items); if (all.length >= r.total || !r.items.length) break; }
    return all.filter((s) => new Date(s.endsAt) > new Date());
  },
    empty: (d) => (d.length ? null : emptyState(t('product.slotsEmpty'), t('product.slotsEmptyText'), null, 'calendar')),
    render: (d) => h('ul', { class: 'fs-admin-products__slots' }, d.map((s) => { const when = `${fmtDate(s.startsAt)} – ${new Date(s.endsAt).toTimeString().slice(0, 5)}`; return h('li', { class: 'fs-admin-products__slot' }, h('span', null, when), h('span', { class: 'fs-admin-main__muted' }, t('product.slotBooked', { n: fmtNumber(s.booked ?? 0), max: fmtNumber(s.capacity) })), !(s.booked > 0) && tool(`${t('action.delete')} — ${when}`, 'trash', () => deleteRow({ path: sp(`booking-slots/${seg(s.id)}`), name: when, reload: view.reload }))); })) });
  return h('div', null, h('div', { class: 'fs-admin-products__bar' }, button(t('product.slotAdd'), { icon: 'plus', onClick: () => { one(); } }), button(t('product.slotsGenerate'), { icon: 'plus', onClick: () => { many(); } })), view);
}

const namesOf = (defs) => defs.map((f) => loc(f.label) || f.id);
export const badLines = (bad, defs) => t('product.codesBadLines', { lines: joined(bad.slice(0, 10)), n: defs.length });
/** How the first line was read, so a column in the wrong place is seen before it reaches a customer. */
export function codeSample(text, defs) {
  const first = defs.length > 1 && parseCodes(text || '', defs).codes[0];
  return first && [h('p', { class: 'fs-admin-main__muted' }, t('product.codesFirst')), facts(defs.map((f, i) => [namesOf(defs)[i], ltr(Object.values(first)[i])]))];
}
/** Stock of digital codes. Codes go one way: they are never read back. */
export function codeEditor(product) {
  const defs = product.digital?.fields || [];
  const names = namesOf(defs);
  const path = sp(`products/${seg(product.id)}/inventory`);
  const values = product.options.flatMap((o) => o.values);
  const variants = (product.variants || []).map((v) => ({ value: v.id, label: v.optionValueIds.map((id) => loc(values.find((x) => x.id === id)?.label)).join(' / ') }));
  const count = h('p', { class: 'fs-admin-main__muted', role: 'status' });
  const show = (r) => { count.textContent = t('product.codesLeft', { n: fmtNumber(r?.codes?.available ?? 0) }); };
  app.api.get(path).then(show).catch(() => {});
  const set = createFieldset([...(variants.length ? [{ id: 'variantId', type: 'select', label: t('product.codesFor'), options: [{ value: '', label: t('product.codesAny') }, ...variants] }] : []),
    { id: 'codes', type: 'textarea', rows: 5, label: t('product.codes'), hint: defs.length > 1 ? t('product.codesFieldsHint', { fields: names.join(' | ') }) : t('product.codesHint') }], { variantId: '', codes: '' }, fieldEnv({ onChange: () => { check(); } }));
  const sample = h('div', { role: 'status' });
  const check = () => { replace(sample, codeSample(set.get().codes, defs)); };
  const add = button(t('product.codesAdd'), { icon: 'plus', onClick: async () => {
    const { codes: text, variantId } = set.get();
    const { codes, lines, bad } = parseCodes(text, defs);
    const fail = (message) => { set.setErrors({ codes: message }); set.field('codes').focus(); };
    if (bad.length) { fail(badLines(bad, defs)); return; }
    if (!codes.length) { fail(t('field.required')); return; }
    try {
      const r = await app.api.patch(path, { codes, ...(variantId ? { variantId } : {}) });
      set.field('codes').set(''); check(); show(r);
      toast([t('product.codesAdded', { n: fmtNumber(r.addedCodes) }), r.fulfilledOrders > 0 && t('product.codesFulfilled', { n: fmtNumber(r.fulfilledOrders) })].filter(Boolean).join('. '));
      if (r.skippedCodes) toast(t('product.codesSkipped', { n: fmtNumber(r.skippedCodes) }), 'danger');
    } catch (e) {
      // The server names the entry, never its value; the merchant sees the line number of the box.
      const at = /entry (\d+)/.exec(e.fields?.codes || '')?.[1];
      fail(at ? t('product.codesBadLine', { n: lines[at - 1] ?? at }) : errorText(e));
    }
  } });
  return { el: h('div', null, count, set.el, sample, add), dirty: () => set.get().codes.trim() !== '' };
}
