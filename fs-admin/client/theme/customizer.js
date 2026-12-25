// Theme customiser. The whole form comes from the merged schema: no field is named in this file.
import { h, uid, replace, setVar, clone } from '../core/dom.js';
import { t, loc, getLang } from '../core/i18n.js';
import { app, sp, seg, storeUrl, onLeave } from '../core/app.js';
import { icon } from '../core/icons.js';
import { places, settle } from '../core/motion.js';
import { button, asyncView, badge, tabs, alertBox, emptyState } from '../core/ui.js';
import { openModal, confirmLeave, toast, toastError, announce } from '../core/overlay.js';
import { can } from '../core/permissions.js';
import { createFieldset, schemaField } from '../components/fields.js';
import { fieldEnv } from '../components/env.js';
import { codePanel } from './code.js';
import { createHistory } from './history.js';
import { createAutosave } from './autosave.js';
import * as ops from './sections.js';
import { createPreview } from './preview.js';
import { publishCopy, scheduleCopy } from './publish.js';
import { defaults, validateSettings, validateSections, describeError } from '../../../fs-custom/schema/engine.js';
import { PALETTES, applyPalette, activePalette } from '../../../fs-custom/schema/palettes.js';
import { checkContrast, suggestColor } from '../../../fs-custom/schema/contrast.js';

export function customizerScreen({ cid }) {
  const base = sp(`themes/copies/${seg(cid)}`);
  return asyncView({ kind: 'form', load: async (signal) => {
    const [copy, schema] = await Promise.all([app.api.get(base, null, { signal }), app.api.get(`${base}/schema`, null, { signal })]);
    return { copy, schema: schema.schema || schema };
  }, render: ({ copy, schema }) => build({ base, cid, copy, schema }) });
}

const prepare = (copy, schema) => ({ settings: { ...defaults(schema), ...(copy.settings || {}) }, sections: clone(copy.sections || []) });

function build({ base, cid, copy, schema }) {
  const fieldsById = new Map(schema.groups.flatMap((g) => g.fields).map((f) => [f.id, f]));
  const name = copy.name;
  const history = createHistory(prepare(copy, schema));
  let slot = 'home.main';
  let openSection = null;
  let settingsSets = [];
  let sectionSet = null;
  let problems = [];

  /* ---- saving ---- */
  const status = h('span', { class: 'fs-admin-theme-customizer__status', role: 'status' });
  const saver = createAutosave({
    value: history.value, revision: copy.revision,
    validate: (v) => {
      problems = [...validateSettings(schema, v.settings).errors, ...validateSections(schema, v.sections).errors];
      showProblems();
      return problems.length === 0;
    },
    save: async (v, revision) => (await app.api.put(base, { name, settings: v.settings, sections: v.sections, revision }))?.revision ?? revision + 1,
    onState: (s, info) => {
      status.dataset.state = s;
      const text = s === 'invalid' ? t('save.invalid', { n: problems.length }) : t(`save.${s}`);
      if (status.textContent !== text) status.textContent = text;
      if (info?.fresh) preview.refresh();
      if (s === 'conflict') conflict();
      if (s === 'error' && info?.fields && Object.keys(info.fields).length) serverProblems(info.fields);
    }
  });
  const code = codePanel();
  app.router.setGuard({ dirty: () => saver.pending || code?.dirty(), confirm: async () => ((!saver.pending || (await saver.flush())) && !code?.dirty()) || confirmLeave() });
  onLeave(() => saver.stop());

  function commit(change, key) {
    history.push({ ...history.value, ...change }, key);
    saver.change(history.value);
    chrome();
  }
  function serverProblems(fields) {
    problems = Object.entries(fields).map(([field, message]) => ({ field: field.replace(/^settings\./, ''), message, server: true }));
    showProblems();
  }
  function showProblems() {
    const text = (p) => (p.server ? p.message : describeError(p, getLang()));
    const top = Object.fromEntries(problems.filter((p) => !p.field.startsWith('sections[')).map((p) => [p.field, text(p)]));
    for (const s of settingsSets) s.setErrors(Object.fromEntries(Object.entries(top).filter(([k]) => s.fields.some((f) => k === f.id || k.startsWith(`${f.id}.`) || k.startsWith(`${f.id}[`)))));
    if (sectionSet) {
      const at = `sections[${history.value.sections.findIndex((s) => s.id === openSection)}].settings.`;
      sectionSet.setErrors(Object.fromEntries(problems.filter((p) => p.field.startsWith(at)).map((p) => [p.field.slice(at.length), text(p)])));
    }
    for (const row of builder.querySelectorAll('[data-section]')) {
      const i = history.value.sections.findIndex((s) => s.id === row.dataset.section);
      row.classList.toggle('fs-admin-section-builder__row--invalid', problems.some((p) => p.field.startsWith(`sections[${i}]`)));
    }
  }
  function conflict() {
    openModal({ title: t('conflict.title'), role: 'alertdialog', body: h('p', { class: 'fs-admin-modal__text' }, t('conflict.text')), footer: [
      button(t('conflict.theirs'), { onClick: async (e) => { const fresh = await reread(); if (!fresh) return; const v = prepare(fresh, schema); history.reset(v); saver.adopt(v, fresh.revision); redraw(); close(e); } }),
      button(t('conflict.mine'), { kind: 'primary', onClick: async (e) => { const fresh = await reread(); if (!fresh) return; await saver.overwrite(fresh.revision); close(e); } })
    ] });
    const close = (e) => e.target.closest('.fs-admin-modal').querySelector('.fs-admin-modal__head button').click();
    const reread = () => app.api.get(base).catch((e) => { toastError(e); return null; });
  }

  /* ---- design tab ---- */
  const env = (onChange) => fieldEnv({ onChange, swatches: () => [...fieldsById.values()].filter((f) => f.type === 'color').map((f) => history.value.settings[f.id]).filter(Boolean) });
  const design = h('div', { class: 'fs-admin-theme-customizer__groups' });
  const contrast = h('div', { class: 'fs-admin-theme-customizer__contrast', role: 'status' });
  let openGroups = new Set([schema.groups[0]?.id]);
  /* Ready colour sets, above the single colours. A click fills the theme's own colour settings, so undo, checks and saving work as for one colour. */
  const colours = schema.groups.find((g) => g.fields.some((f) => f.type === 'color'));
  const chips = new Map(colours ? Object.entries(PALETTES).map(([id, p]) => [id, h('button', { type: 'button', class: 'fs-admin-theme-customizer__preset', 'data-palette': id, on: { click: () => {
    commit({ settings: applyPalette(schema, history.value.settings, id) }); redraw(); chips.get(id).focus(); announce(t('palettes.applied', { name: loc(p.label) }));
  } } },
  h('span', { class: 'fs-admin-theme-customizer__preset-colours', 'aria-hidden': 'true' }, ['color_background', 'color_primary', 'color_light', 'color_text'].map((k) => setVar(h('span'), 'background-color', p.settings[k]))),
  h('span', { class: 'fs-admin-theme-customizer__preset-name' }, loc(p.label)))]) : []);
  const presetsId = uid('presets');
  const ownColours = h('p', { class: 'fs-admin-field__hint' }, t('palettes.own'));
  const palettes = h('div', { class: 'fs-admin-theme-customizer__presets', role: 'group', 'aria-labelledby': presetsId }, h('h2', { class: 'fs-admin-field__label', id: presetsId }, t('palettes.title')), h('div', { class: 'fs-admin-theme-customizer__preset-list' }, [...chips.values()]), ownColours);
  function markPalette() {
    const now = colours && activePalette(schema, history.value.settings);
    for (const [id, el] of chips) el.setAttribute('aria-pressed', String(id === now));
    ownColours.hidden = Boolean(now);
  }
  function drawDesign() {
    settingsSets = [];
    replace(design, contrast, schema.groups.filter((g) => g.fields.length).map((g) => {
      const set = createFieldset(g.fields.map(schemaField), history.value.settings, env((id, v, o) => {
        commit({ settings: { ...history.value.settings, [id]: v } }, o?.typing ? `s:${id}` : null);
        syncAcross(); drawContrast();
      }));
      settingsSets.push(set);
      const d = h('details', { class: 'fs-admin-theme-customizer__group' }, h('summary', { class: 'fs-admin-theme-customizer__group-title' }, loc(g.label)), g === colours && palettes, set.el);
      d.open = openGroups.has(g.id);
      d.addEventListener('toggle', () => { if (d.open) openGroups.add(g.id); else openGroups.delete(g.id); });
      return d;
    }));
    syncAcross();
    drawContrast();
  }
  // Conditions may point at a field in another group.
  const syncAcross = () => { for (const s of settingsSets) s.sync(history.value.settings); markPalette(); };
  function drawContrast() {
    const bad = checkContrast(schema, history.value.settings).filter((c) => !c.ok);
    replace(contrast, bad.length > 0 && alertBox('warning', h('strong', null, t('contrast.title', { n: bad.length })), h('ul', { class: 'fs-admin-theme-customizer__contrast-list' }, bad.map((c) => {
      const v = history.value.settings;
      const fix = suggestColor(v[c.fg], v[c.bg], c.min);
      return h('li', null,
        setVar(setVar(h('span', { class: 'fs-admin-theme-customizer__sample', 'aria-hidden': 'true' }, t('contrast.sample')), 'color', v[c.fg]), 'background-color', v[c.bg]),
        h('span', null, t('contrast.pair', { fg: loc(fieldsById.get(c.fg)?.label), bg: loc(fieldsById.get(c.bg)?.label), ratio: c.ratio, min: c.min })),
        fix && button(t('contrast.fix'), { onClick: () => { commit({ settings: { ...history.value.settings, [c.fg]: fix } }); settingsSets.map((s) => s.field(c.fg)).find(Boolean)?.set(fix); markPalette(); drawContrast(); } }));
    }))));
  }

  /* ---- section builder ---- */
  const builder = h('div', { class: 'fs-admin-section-builder' });
  const nameOf = (s) => s.name || loc(ops.definition(s.type)?.label) || s.type;
  function drawBuilder() {
    sectionSet = null;
    const s = openSection && history.value.sections.find((x) => x.id === openSection);
    if (s) return drawSection(s);
    openSection = null;
    const all = history.value.sections;
    const rows = ops.inSlot(all, slot);
    const pick = h('select', { class: 'fs-admin-field__input', id: 'fs-admin-slot', value: slot, on: { change: () => { slot = pick.value; preview.show(slot); drawBuilder(); } } },
      ops.SLOTS.map((x) => h('option', { value: x }, `${t(`slot.${x}`)} (${ops.inSlot(all, x).length})`)));
    const listEl = h('ol', { class: 'fs-admin-section-builder__list', 'aria-label': t('sections.list') }, rows.map((x, i) => rowEl(x, i, rows)));
    replace(builder, h('label', { class: 'fs-admin-field__label', for: 'fs-admin-slot' }, t('sections.area')), pick,
      rows.length ? listEl : emptyState(t('sections.empty'), t('sections.emptyText'), null, 'plus'),
      button(t('sections.add'), { icon: 'plus', onClick: () => { addDialog(); } }), pages.length > 0 && button(t('sections.pages'), { kind: 'quiet', icon: 'pages', onClick: () => { pagesDialog(); } }));
    showProblems();
    return undefined;
  }
  const update = (sections, key) => { commit({ sections }, key); };
  const order = () => builder.querySelector('.fs-admin-section-builder__list');
  /** `before`: where the rows were seen last, so each one travels from there. */
  function reorder(id, sections, focus, before = places(order(), 'section')) {
    if (sections === history.value.sections) { settle(order(), 'section', before); return; }
    update(sections); drawBuilder();
    const mates = ops.inSlot(sections, slot);
    const at = mates.findIndex((s) => s.id === id);
    announce(t('sections.moved', { name: nameOf(mates[at]), n: at + 1, total: mates.length }));
    const row = builder.querySelector(`[data-section="${CSS.escape(id)}"]`);
    (row?.querySelector(`[data-act="${focus}"]:not(:disabled)`) || row?.querySelector('.fs-admin-section-builder__open'))?.focus();
    settle(order(), 'section', before);
  }
  function rowEl(s, i, rows) {
    const label = nameOf(s);
    const act = (key, ic, fn, extra = {}) => { const b = button(`${t(`sections.${key}`)} — ${label}`, { icon: ic, iconOnly: true, kind: 'quiet', onClick: fn, ...extra }); b.dataset.act = key; return b; };
    const handle = h('span', { class: 'fs-admin-section-builder__handle', 'aria-hidden': 'true' }, icon('drag'));
    const el = h('li', { class: ['fs-admin-section-builder__row', s.hidden && 'fs-admin-section-builder__row--hidden', s.disabled && 'fs-admin-section-builder__row--disabled'], 'data-section': s.id },
      handle,
      h('button', { type: 'button', class: 'fs-admin-section-builder__open', on: { click: () => { openSection = s.id; drawBuilder(); builder.querySelector('.fs-admin-section-builder__back')?.focus(); } } },
        h('span', { class: 'fs-admin-section-builder__name' }, label),
        (s.disabled || s.hidden) && h('span', { class: 'fs-admin-section-builder__flag' }, t(s.disabled ? 'sections.disabled' : 'sections.hidden'))),
      h('span', { class: 'fs-admin-section-builder__tools' },
        act('up', 'up', () => { reorder(s.id, ops.moveBy(history.value.sections, s.id, -1), 'up'); }, { disabled: i === 0 }),
        act('down', 'down', () => { reorder(s.id, ops.moveBy(history.value.sections, s.id, 1), 'down'); }, { disabled: i === rows.length - 1 }),
        act(s.hidden ? 'show' : 'hide', s.hidden ? 'eyeoff' : 'eye', () => { update(ops.toggleHidden(history.value.sections, s.id)); drawBuilder(); builder.querySelector(`[data-section="${CSS.escape(s.id)}"] [data-act="${s.hidden ? 'hide' : 'show'}"]`)?.focus(); }),
        act('duplicate', 'copy', () => { const r = ops.duplicate(history.value.sections, s.id); if (r.id) { update(r.sections); drawBuilder(); announce(t('sections.duplicated', { name: label })); } }),
        act('delete', 'trash', () => { update(ops.remove(history.value.sections, s.id)); drawBuilder(); toast(t('sections.deleted', { name: label })); builder.querySelector('select')?.focus(); })));
    drag(handle, el, s.id);
    return el;
  }
  /** Pointer drag (mouse, pen and touch). The up/down buttons do the same for keyboards. */
  function drag(handle, el, id) {
    handle.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      const list = el.parentElement;
      const others = [...list.children].filter((x) => x !== el);
      const rects = others.map((x) => x.getBoundingClientRect());
      const mids = rects.map((r) => r.top + r.height / 2);
      const start = e.clientY;
      const from = [...list.children].indexOf(el);
      const box = el.getBoundingClientRect();
      const height = box.height + (parseFloat(getComputedStyle(list).rowGap) || 0);
      const centre = box.top + box.height / 2;
      let to = from;
      handle.setPointerCapture(e.pointerId);
      el.classList.add('fs-admin-section-builder__row--dragging'); list.setAttribute('data-dragging', '');
      const move = (ev) => {
        setVar(el, '--fs-admin-drag', `${ev.clientY - start}px`);
        to = ops.dropIndex(centre + ev.clientY - start, mids); // the row's own centre, so it does not matter where it was grabbed
        others.forEach((x, i) => setVar(x, '--fs-admin-drag', `${i < from && i >= to ? height : i >= from && i < to ? -height : 0}px`));
      };
      const end = (ev) => {
        handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', end); handle.removeEventListener('pointercancel', end);
        const before = places(list, 'section');
        el.classList.remove('fs-admin-section-builder__row--dragging'); list.removeAttribute('data-dragging');
        for (const x of list.children) x.style.removeProperty('--fs-admin-drag');
        if (ev.type === 'pointerup') reorder(id, ops.moveTo(history.value.sections, id, to), 'up', before); else settle(list, 'section', before);
      };
      handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
    });
  }
  function drawSection(s) {
    const def = ops.definition(s.type);
    const edit = (change, key) => update(ops.patch(history.value.sections, s.id, change), key);
    const current = () => history.value.sections.find((x) => x.id === s.id);
    const nameInput = h('input', { type: 'text', class: 'fs-admin-field__input', id: 'fs-admin-section-name', maxlength: 80, value: s.name || '', placeholder: loc(def?.label), on: { input: () => edit({ name: nameInput.value.trim() || undefined }, `n:${s.id}`) } });
    if (def) sectionSet = createFieldset(def.fields.map(schemaField), { ...defaults(def), ...s.settings }, env((id, v, o) => edit({ settings: { ...current().settings, [id]: v } }, o?.typing ? `f:${s.id}:${id}` : null)));
    replace(builder,
      h('button', { type: 'button', class: 'fs-admin-section-builder__back', on: { click: () => { const id = openSection; openSection = null; drawBuilder(); builder.querySelector(`[data-section="${CSS.escape(id)}"] .fs-admin-section-builder__open`)?.focus(); } } }, icon('back'), h('span', null, t('sections.back'))),
      h('h2', { class: 'fs-admin-section-builder__title' }, nameOf(s)), def && h('p', { class: 'fs-admin-field__hint' }, loc(def.description)),
      s.disabled && alertBox('warning', t('sections.disabledText')),
      h('div', { class: 'fs-admin-field' }, h('label', { class: 'fs-admin-field__label', for: 'fs-admin-section-name' }, t('sections.name')), nameInput, h('p', { class: 'fs-admin-field__hint' }, t('sections.nameHint'))),
      sectionSet?.el);
    showProblems();
  }
  const pages = ops.readyPages(schema);
  function pagesDialog() {
    const m = openModal({ title: t('sections.pages'), size: 'lg', body: h('ul', { class: 'fs-admin-section-builder__catalog' }, pages.map((page) => h('li', null, h('button', { type: 'button', class: 'fs-admin-section-builder__choice', 'data-page': page.id, on: { click: () => { m.close(); if (ops.inSlot(history.value.sections, page.slot).length) askPage(page); else putPage(page); } } }, h('strong', null, loc(page.label)), h('span', null, loc(page.description)))))) });
  }
  /** The page already has sections: the merchant says whether the new ones follow them or take their place. */
  function askPage(page) {
    const go = (replace) => () => { m.close(); putPage(page, replace); };
    const m = openModal({ title: t('sections.pageUse', { name: loc(page.label) }), role: 'alertdialog', body: h('p', { class: 'fs-admin-modal__text' }, t('sections.pageAsk', { area: t(`slot.${page.slot}`), n: ops.inSlot(history.value.sections, page.slot).length })), footer: [button(t('sections.pageReplace'), { onClick: go(true) }), button(t('sections.pageAppend'), { kind: 'primary', onClick: go(false) })] });
  }
  function putPage(page, replace) {
    const next = ops.usePage(history.value.sections, page, replace);
    if (next === history.value.sections) { toast(t('sections.limit', { n: ops.MAX_SECTIONS }), 'danger'); return; }
    openSection = null; slot = page.slot; update(next); preview.show(slot); drawBuilder(); toast(t('sections.pageDone', { name: loc(page.label) })); builder.querySelector('select')?.focus();
  }
  function addDialog() {
    const list = ops.available(schema, slot);
    const m = openModal({ title: t('sections.addTo', { area: t(`slot.${slot}`) }), size: 'lg', body: list.length ? h('ul', { class: 'fs-admin-section-builder__catalog' }, list.map((d) => h('li', null, h('button', { type: 'button', class: 'fs-admin-section-builder__choice', on: { click: () => {
      const r = ops.add(history.value.sections, d.type, slot);
      if (!r.id) { toast(t('sections.limit', { n: ops.MAX_SECTIONS }), 'danger'); return; }
      openSection = r.id; update(r.sections); drawBuilder(); m.close();
      builder.querySelector('.fs-admin-section-builder__back')?.focus();
    } } }, h('strong', null, loc(d.label)), h('span', null, loc(d.description)))))) : emptyState(t('sections.noneHere')) });
  }

  /* ---- frame ---- */
  const preview = createPreview({ base, onLeave });
  const undo = button(t('action.undo'), { icon: 'undo', iconOnly: true, kind: 'quiet', onClick: () => { step('undo'); } });
  const redo = button(t('action.redo'), { icon: 'redo', iconOnly: true, kind: 'quiet', onClick: () => { step('redo'); } });
  function step(way) { const before = history.value; history[way](); if (history.value === before) return; saver.change(history.value); redraw(); announce(t(`save.${way}`)); }
  function chrome() { undo.disabled = !history.canUndo; redo.disabled = !history.canRedo; }
  function redraw() { drawDesign(); drawBuilder(); chrome(); }
  const keys = (e) => {
    if (!(e.ctrlKey || e.metaKey) || document.querySelector('.fs-admin-modal')) return;
    const k = e.key.toLowerCase();
    if (k === 's') { e.preventDefault(); saver.flush(); return; }
    // Text fields keep their own native undo while typing.
    if (e.target.closest?.('input:not([type=checkbox]):not([type=range]):not([type=color]),textarea,[contenteditable]')) return;
    if (k === 'z' || k === 'y') { e.preventDefault(); step(k === 'y' || e.shiftKey ? 'redo' : 'undo'); }
  };
  document.addEventListener('keydown', keys);
  onLeave(() => document.removeEventListener('keydown', keys));

  const canPublish = can(app.store, 'themes.publish');
  const ready = async () => { if (await saver.flush()) return true; toast(t('publish.saveFirst'), 'danger'); return false; };
  const failing = () => checkContrast(schema, history.value.settings).filter((c) => !c.ok).length;
  const root = h('div', { class: 'fs-admin-theme-customizer', 'data-view': 'edit' });
  const viewBtn = button(t('studio.showPreview'), { icon: 'eye', onClick: () => {
    const next = root.dataset.view === 'edit' ? 'preview' : 'edit';
    root.dataset.view = next; replace(viewBtn, icon(next === 'edit' ? 'eye' : 'edit'), h('span', null, t(next === 'edit' ? 'studio.showPreview' : 'studio.showEditor'))); preview.fit();
  } });
  viewBtn.classList.add('fs-admin-theme-customizer__switch');
  replace(root,
    h('header', { class: 'fs-admin-theme-customizer__bar' },
      h('a', { class: 'fs-admin-main__back', href: storeUrl('themes') }, icon('back'), h('span', null, t('nav.themes'))),
      h('div', { class: 'fs-admin-theme-customizer__name' }, h('h1', { class: 'fs-admin-main__title', tabindex: '-1' }, name), copy.published && badge('published', t('studio.live')), status),
      h('div', { class: 'fs-admin-theme-customizer__actions' }, undo, redo, viewBtn,
        canPublish && button(t('publish.schedule'), { icon: 'clock', onClick: async () => { if (await ready()) scheduleCopy({ base, copy: { ...copy, id: cid }, failing: failing() }); } }),
        canPublish && button(t('publish.now'), { kind: 'primary', onClick: async () => { if (await ready()) publishCopy({ base, name, failing: failing(), onDone: () => app.router.go(storeUrl('themes?tab=history')) }); } }))),
    h('div', { class: 'fs-admin-theme-customizer__panel' }, tabs({ label: t('studio.tabs'), items: [{ id: 'sections', label: t('studio.sections'), render: () => builder }, { id: 'design', label: t('studio.design'), render: () => design }] }), code),
    preview.el);
  redraw();
  document.title = `${name} — ${app.store.name}`;
  status.textContent = t('save.saved'); status.dataset.state = 'saved';
  return root;
}
