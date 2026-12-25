// Field engine shared by every admin form and by the schema-driven theme customiser.
import { h, uid, replace, setVar, clone, getPath, setPath } from '../core/dom.js';
import { t, tOr, loc, fmtNumber, ltr } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { badge, button } from '../core/ui.js';
import { latin, parseMajor, toMajor, parsePercent, toPercent, exponent } from '../core/money.js';
import { richEditor, markdownEditor } from './editor.js';
import { colorPicker } from './color-picker.js';
import { imageUploader } from './uploader.js';
import { referencePicker } from './picker.js';
import { isVisible, defaults } from '../../../fs-custom/schema/engine.js';
import { FONTS } from '../../../fs-custom/schema/fonts.js';

const INPUT = 'fs-admin-field__input';
const LOCALISED = new Set(['text', 'textarea', 'richtext']);
const LANG_NAMES = { ar: 'العربية', en: 'English' };

/* Each control: (spec, value, emit, a11y, env) => { el, get, set, focus, invalid?, setError?, group? } */
const textLike = (type, extra = {}) => (spec, value, emit, a11y) => {
  const el = h('input', { type: spec.nativeType || type, class: INPUT, value: value ?? '', maxlength: spec.maxLength, placeholder: spec.placeholder, autocomplete: spec.autocomplete || 'off', required: spec.required, readOnly: spec.readOnly || false, ...extra, ...a11y, on: { input: () => emit(true) } });
  return { el, get: () => el.value, set: (v) => { el.value = v ?? ''; }, focus: () => el.focus() };
};

/** Keeps the raw text visible when it cannot be parsed, and reports it instead of guessing. */
const parsed = (parse, format, message, suffix) => (spec, value, emit, a11y) => {
  const el = h('input', { type: 'text', inputmode: 'decimal', dir: 'ltr', class: `${INPUT} fs-admin-field__input--num`, value: format(value, spec), autocomplete: 'off', required: spec.required, readOnly: spec.readOnly || false, ...a11y,
    on: { input: () => emit(true), blur: () => { const v = parse(el.value, spec); if (v !== null) el.value = format(v, spec); } } });
  const unit = suffix(spec);
  return {
    el: h('div', { class: 'fs-admin-field__affix' }, el, unit && h('span', { class: 'fs-admin-field__unit' }, unit)),
    get: () => (el.value.trim() === '' ? null : parse(el.value, spec)), set: (v) => { el.value = format(v, spec); }, focus: () => el.focus(),
    invalid: () => (el.value.trim() !== '' && parse(el.value, spec) === null ? t(message, { digits: spec.currency ? exponent(spec.currency) : 2 }) : null)
  };
};

/** Range values can be fractional (font scale 1.05), so this parser accepts a sign and decimals. */
function parseNumber(text, spec) {
  const s = latin(String(text)).trim();
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return spec.integer && !Number.isInteger(n) ? null : n;
}

const controls = {
  text: textLike('text'), email: textLike('email', { dir: 'ltr', spellcheck: 'false' }), tel: textLike('tel', { dir: 'ltr' }), url: textLike('text', { dir: 'ltr', inputmode: 'url', spellcheck: 'false' }),
  code: textLike('text', { dir: 'ltr', spellcheck: 'false', autocapitalize: 'none' }), password: (spec, value, emit, a11y) => {
    const c = textLike('password', { dir: 'ltr' })(spec, value, emit, a11y);
    // A pressed state, not a new name, says whether the letters show. The name leaves out the word of the field's own label.
    const eye = button(t('field.reveal'), { icon: 'eye', iconOnly: true, kind: 'quiet', 'aria-pressed': 'false', onClick: () => { const on = c.el.type === 'password'; c.el.type = on ? 'text' : 'password'; eye.setAttribute('aria-pressed', String(on)); replace(eye, icon(on ? 'eyeoff' : 'eye')); } });
    return { ...c, el: h('div', { class: 'fs-admin-field__secret' }, c.el, eye) };
  },
  textarea: (spec, value, emit, a11y) => {
    const el = h('textarea', { class: `${INPUT} fs-admin-field__input--area`, rows: spec.rows || 3, maxlength: spec.maxLength, value: value ?? '', ...a11y, on: { input: () => emit(true) } });
    return { el, get: () => el.value, set: (v) => { el.value = v ?? ''; }, focus: () => el.focus() };
  },
  richtext: (spec, value, emit, a11y) => richEditor({ value, emit, a11y }),
  markdown: (spec, value, emit, a11y) => markdownEditor({ value, emit, a11y, maxLength: spec.maxLength ?? 10000 }),
  number: (spec, value, emit, a11y) => {
    const el = h('input', { type: 'text', inputmode: spec.integer ? 'numeric' : 'decimal', dir: 'ltr', class: `${INPUT} fs-admin-field__input--num`, value: value ?? '', ...a11y, on: { input: () => emit(true) } });
    const val = () => (el.value.trim() === '' ? null : parseNumber(el.value, spec));
    return {
      el: h('div', { class: 'fs-admin-field__affix' }, el, spec.unit && h('span', { class: 'fs-admin-field__unit' }, spec.unit)), get: val, set: (v) => { el.value = v ?? ''; }, focus: () => el.focus(),
      invalid: () => {
        if (el.value.trim() === '') return null;
        const v = val();
        if (v === null) return t('field.numberInvalid');
        return (spec.min != null && v < spec.min) || (spec.max != null && v > spec.max) ? t('field.range', { min: spec.min ?? '−∞', max: spec.max ?? '∞' }) : null;
      }
    };
  },
  range: (spec, value, emit, a11y) => {
    const out = h('output', { class: 'fs-admin-field__output', dir: 'ltr' });
    const el = h('input', { type: 'range', class: 'fs-admin-field__range', min: spec.min, max: spec.max, step: spec.step ?? 1, ...a11y, on: { input: () => { show(); emit(true); } } });
    const show = () => { out.textContent = `${fmtNumber(Number(el.value))}${spec.unit || ''}`; el.setAttribute('aria-valuetext', out.textContent); setVar(box, '--fs-admin-fill', String((Number(el.value) - el.min) / (el.max - el.min || 1))); };
    const box = h('div', { class: 'fs-admin-field__slider' }, el, out, h('div', { class: 'fs-admin-field__scale', 'aria-hidden': 'true' }, [spec.min, spec.max].map((n) => ltr(`${fmtNumber(n)}${spec.unit || ''}`))));
    el.value = value ?? spec.min; show();
    return { el: box, get: () => Number(el.value), set: (v) => { el.value = v; show(); }, focus: () => el.focus() };
  },
  switch: (spec, value, emit, a11y) => {
    const el = h('input', { type: 'checkbox', role: 'switch', class: 'fs-admin-field__switch', checked: value === true, ...a11y, on: { change: () => emit() } });
    return { el, get: () => el.checked, set: (v) => { el.checked = v === true; }, focus: () => el.focus(), inline: true };
  },
  select: (spec, value, emit, a11y) => {
    const opts = (typeof spec.options === 'function' ? spec.options() : spec.options) || [];
    // A stored value that is no longer offered stays visible rather than silently becoming the first option.
    const extra = value != null && value !== '' && !opts.some((o) => o.value === value) ? [{ value, label: String(value) }] : [];
    const el = h('select', { class: INPUT, required: spec.required, value: value ?? opts[0]?.value ?? '', ...a11y, on: { change: () => emit() } }, [...extra, ...opts].map((o) => h('option', { value: o.value }, loc(o.label))));
    return { el, get: () => el.value, set: (v) => { el.value = v ?? ''; }, focus: () => el.focus() };
  },
  /** A few choices that are easier to compare side by side than inside a closed list. options: [{value,label,icon?}] */
  cards: (spec, value, emit) => {
    const name = uid('cards'); const radios = spec.options.map((o) => h('input', { type: 'radio', class: 'fs-admin-field__check', name, value: o.value, checked: o.value === value, on: { change: () => emit() } }));
    const on = () => radios.find((r) => r.checked);
    return { group: true, el: h('div', { class: 'fs-admin-field__cards' }, spec.options.map((o, i) => h('label', { class: 'fs-admin-field__card' }, o.icon && h('span', { class: 'fs-admin-field__card-icon', 'aria-hidden': 'true' }, icon(o.icon)), h('span', { class: 'fs-admin-field__card-text' }, loc(o.label)), radios[i]))),
      get: () => on()?.value ?? null, set: (v) => { for (const r of radios) r.checked = r.value === v; }, focus: () => (on() || radios[0])?.focus() };
  },
  font: (spec, value, emit, a11y) => {
    const inner = controls.select({ ...spec, options: Object.entries(FONTS).filter(([id, f]) => !f.licensed || spec.reservedFonts || id === value).map(([id, f]) => ({ value: id, label: f.label })) }, value, () => { show(); emit(); }, a11y);
    const sample = h('p', { class: 'fs-admin-field__font-sample', 'aria-hidden': 'true' }, t('field.fontSample'));
    const show = () => { setVar(sample, 'font-family', FONTS[inner.get()]?.stack || 'inherit'); };
    show();
    return { ...inner, el: h('div', { class: 'fs-admin-field__font' }, inner.el, sample), set: (v) => { inner.set(v); show(); } };
  },
  color: (spec, value, emit, a11y, env) => colorPicker({ value, emit, a11y, swatches: env.swatches }),
  image: (spec, value, emit, a11y, env) => imageUploader({ value, emit, a11y, upload: env.upload, locales: env.locales, withAlt: spec.withAlt !== false }),
  /** Logo and similar single files stored as a plain address. */
  imageUrl: (spec, value, emit, a11y, env) => {
    const c = imageUploader({ value: value ? { url: value } : null, emit, a11y, upload: env.upload, withAlt: false });
    return { ...c, get: () => c.get()?.url || null, set: (v) => c.set(v ? { url: v } : null) };
  },
  product: (spec, value, emit, a11y, env) => referencePicker({ kind: 'products', multiple: false, value, emit, a11y, source: env.references }),
  products: (spec, value, emit, a11y, env) => referencePicker({ kind: 'products', multiple: true, max: spec.max ?? 50, value, emit, a11y, source: env.references }),
  category: (spec, value, emit, a11y, env) => referencePicker({ kind: 'categories', multiple: false, value, emit, a11y, source: env.references }),
  categories: (spec, value, emit, a11y, env) => referencePicker({ kind: 'categories', multiple: true, max: spec.max ?? 50, value, emit, a11y, source: env.references }),
  money: parsed((s, spec) => parseMajor(s, spec.currency), (v, spec) => toMajor(v, spec.currency), 'field.moneyInvalid', (spec) => spec.currency),
  percent: parsed((s) => parsePercent(s), (v) => toPercent(v), 'field.percentInvalid', () => '%'),
  datetime: (spec, value, emit, a11y) => {
    const el = h('input', { type: 'datetime-local', class: INPUT, value: toLocalInput(value), min: spec.minNow ? toLocalInput(new Date()) : null, required: spec.required, ...a11y, on: { change: () => emit(), input: () => emit(true) } });
    return { el, get: () => (el.value ? new Date(el.value).toISOString() : null), set: (v) => { el.value = toLocalInput(v); }, focus: () => el.focus() };
  },
  checks: (spec, value, emit) => {
    const opts = typeof spec.options === 'function' ? spec.options() : spec.options;
    const boxes = opts.map((o) => h('input', { type: 'checkbox', class: 'fs-admin-field__check', value: o.value, checked: (value || []).includes(o.value), disabled: o.disabled || false, on: { change: () => emit() } }));
    return { group: true, el: h('div', { class: 'fs-admin-field__checks' }, opts.length ? opts.map((o, i) => h('label', { class: 'fs-admin-field__choice' }, boxes[i], h('span', null, loc(o.label)))) : h('p', { class: 'fs-admin-field__hint' }, t('field.noOptions'))),
      get: () => boxes.filter((b) => b.checked).map((b) => b.value), set: (v) => boxes.forEach((b) => { b.checked = (v || []).includes(b.value); }), focus: () => boxes[0]?.focus() };
  },
  /** One entry per line: plan features, coupon notes. */
  lines: (spec, value, emit, a11y) => {
    const c = controls.textarea({ rows: 4, ...spec }, (value || []).join('\n'), emit, a11y);
    return { ...c, get: () => c.get().split('\n').map((s) => s.trim()).filter(Boolean), set: (v) => c.set((v || []).join('\n')) };
  },
  items: itemsControl
};
export const CONTROL_TYPES = Object.keys(controls);

export function toLocalInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(+d)) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Array move used by every reorder control. Returns the same reference when nothing moves. */
export function moveItem(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Browsers fill in, restore and report fields by `name`. */
function named(control, id, name) {
  const el = control.el.id === id ? control.el : control.el.querySelector(`#${CSS.escape(id)}`);
  if (el && 'value' in el && name) el.name = name;
  return control;
}
function itemsControl(spec, value, emit, a11y, env) {
  const min = spec.min ?? 0;
  const max = spec.max ?? 24;
  let rows = [];
  const listEl = h('ol', { class: 'fs-admin-field__items' });
  const addBtn = button(spec.addLabel ? loc(spec.addLabel) : t('field.addItem'), { icon: 'plus', onClick: () => {
    rows.push(makeRow(defaults(spec.fields), true)); draw(); emit(); rows.at(-1).set.focusFirst();
  } });
  const count = h('span', { class: 'fs-admin-field__count' });
  function makeRow(values, open = false) {
    const row = { open };
    row.set = createFieldset(spec.fields.map(schemaField), values, { ...env, onChange: (id, v, o) => { title(row); emit(o?.typing); } });
    row.body = h('div', { class: 'fs-admin-field__item-body', id: uid('item'), hidden: !open }, row.set.el);
    row.head = h('button', { type: 'button', class: 'fs-admin-field__item-title', 'aria-expanded': String(open), 'aria-controls': row.body.id, on: { click: () => toggle(row, row.body.hidden) } });
    return row;
  }
  const toggle = (row, open) => { row.body.hidden = !open; row.head.setAttribute('aria-expanded', String(open)); };
  function title(row) {
    const v = row.set.get();
    const text = spec.fields.filter((f) => LOCALISED.has(f.type)).map((f) => loc(v[f.id])).find((s) => s && s.trim());
    row.head.textContent = text ? text.replace(/<[^>]*>/g, ' ').slice(0, 60) : t('field.itemN', { n: rows.indexOf(row) + 1 });
  }
  function draw() {
    replace(listEl, rows.map((row, i) => {
      const name = t('field.itemN', { n: i + 1 });
      const act = (label, ic, fn, disabled) => button(`${label} — ${name}`, { icon: ic, iconOnly: true, kind: 'quiet', onClick: fn, disabled: disabled || false });
      const go = (to, ic) => () => { rows = moveItem(rows, i, to); draw(); emit(); listEl.children[to].querySelector(`[data-move="${ic}"]:not(:disabled), .fs-admin-field__item-title`)?.focus(); };
      const up = act(t('action.moveUp'), 'up', go(i - 1, 'up'), i === 0);
      const down = act(t('action.moveDown'), 'down', go(i + 1, 'down'), i === rows.length - 1);
      up.dataset.move = 'up'; down.dataset.move = 'down';
      const el = h('li', { class: 'fs-admin-field__item' }, h('div', { class: 'fs-admin-field__item-head' }, row.head, up, down,
        act(t('action.remove'), 'trash', () => { rows.splice(i, 1); draw(); emit(); addBtn.focus(); }, rows.length <= min)), row.body);
      return el;
    }));
    rows.forEach(title);
    addBtn.disabled = rows.length >= max;
    count.textContent = t('field.itemCount', { n: rows.length, max });
  }
  const fill = (v) => { rows = (Array.isArray(v) ? v : []).map((x) => makeRow({ ...defaults(spec.fields), ...x })); draw(); };
  fill(value);
  return {
    group: true, el: h('div', null, listEl, h('div', { class: 'fs-admin-field__items-foot' }, addBtn, count)), get: () => rows.map((r) => r.set.get()), set: fill, focus: () => addBtn.focus(),
    invalid: () => rows.map((r) => r.set.firstInvalid()).find(Boolean) || null,
    routeError: (rest, msg) => {
      const m = /^\[(\d+)\]\.?(.*)$/.exec(rest) || /^\.(\d+)\.?(.*)$/.exec(rest);
      const row = m && rows[Number(m[1])];
      if (!row) return false;
      toggle(row, true);
      return Object.keys(row.set.setErrors({ [m[2]]: msg })).length === 0;
    },
    clearErrors: () => rows.forEach((r) => r.set.setErrors({}))
  };
}

/** Theme/section schema field -> admin field spec. The only place that knows schema conventions. */
export const schemaField = (f) => ({ ...f, type: f.type === 'richtext' ? 'markdown' : f.type, maxLength: f.maxLength ?? { text: 200, textarea: 1000 }[f.type], localized: LOCALISED.has(f.type) && f.localized !== false, hint: f.hint ?? f.help ?? f.description });

/** Labelled field with an optional badge above it, a hint, inline error and optional per-language inputs. */
export function createField(spec, value, env = {}) {
  const build = controls[spec.type];
  if (!build) throw new Error(`Unknown field type: ${spec.type}`);
  const id = uid();
  const hintId = `${id}-hint`;
  const badgeId = `${id}-badge`;
  const errId = `${id}-err`;
  const label = loc(spec.label);
  const hint = loc(spec.hint);
  const mention = loc(spec.badge); // a word above the field, such as "Recommended"
  const locales = env.locales || ['ar', 'en'];
  const emit = (typing = false) => { clear(); env.onChange?.(spec.id, get(), { typing: typing === true }); };
  const a11y = (extra = {}) => ({ 'aria-describedby': [mention && badgeId, hint && hintId, errId].filter(Boolean).join(' '), ...extra });

  let parts; // [{locale|null, control}]
  let get;
  let set;
  let labelled;
  let current = clone(value);
  let bad = null; // the language with the problem
  if (spec.localized) {
    current = typeof current === 'string' ? Object.fromEntries(locales.map((l) => [l, current])) : { ...(current || {}) };
    parts = locales.map((l) => ({ locale: l, control: named(build(spec, current[l] ?? '', emit, a11y({ id: `${id}-${l}`, lang: l, dir: l === 'ar' ? 'rtl' : 'ltr', 'aria-label': `${label} — ${LANG_NAMES[l] || l}`, required: spec.required && l === (env.defaultLocale || locales[0]) }), env), `${id}-${l}`, `${spec.id}.${l}`) }));
    // Languages the store has turned off keep their stored text.
    get = () => ({ ...current, ...Object.fromEntries(parts.map((p) => [p.locale, p.control.get()])) });
    set = (v) => { current = { ...(v || {}) }; parts.forEach((p) => p.control.set(current[p.locale] ?? '')); };
    const star = spec.required && mark();
    for (const p of parts) p.box = h('div', { class: 'fs-admin-field__locale' }, parts.length > 1 && h('span', { class: 'fs-admin-field__lang', 'aria-hidden': 'true' }, tOr(`lang.${p.locale}`, p.locale)), p.control.el);
    labelled = h('fieldset', { class: 'fs-admin-field__set' }, h('legend', { class: 'fs-admin-field__label' }, label, star), parts.map((p) => p.box));
    env.languages?.follow((l) => { for (const p of parts) p.box.hidden = p.locale !== l; if (star) star.hidden = l !== (env.defaultLocale || locales[0]); });
  } else {
    const control = named(build(spec, value, emit, a11y({ id }), env), id, spec.id);
    parts = [{ locale: null, control }];
    get = control.get;
    set = control.set;
    if (control.group) labelled = h('fieldset', { class: 'fs-admin-field__set', 'aria-describedby': errId }, h('legend', { class: 'fs-admin-field__label' }, label, spec.required && mark()), control.el);
    else if (control.inline) labelled = h('label', { class: 'fs-admin-field__inline', for: id }, control.el, h('span', { class: 'fs-admin-field__label' }, label));
    else labelled = [h('label', { class: 'fs-admin-field__label', for: id }, label, spec.required && mark()), control.el];
  }
  const errText = h('span'); const errEl = h('p', { class: 'fs-admin-field__error', id: errId, hidden: true }, icon('alert'), errText);
  const el = h('div', { class: ['fs-admin-field', `fs-admin-field--${spec.type}`, spec.width && `fs-admin-field--${spec.width}`], 'data-field': spec.id }, mention && h('p', { class: 'fs-admin-field__badge', id: badgeId }, badge('running', mention)), labelled, hint && h('p', { class: 'fs-admin-field__hint', id: hintId }, hint), errEl);

  const inputs = (locale) => parts.filter((p) => !locale || !p.locale || p.locale === locale).flatMap((p) => (p.control.el.matches?.('input,select,textarea') ? [p.control.el] : [...(p.control.el.querySelectorAll?.('input,select,textarea,[contenteditable]') || [])]));
  function clear() {
    if (errEl.hidden) return;
    errEl.hidden = true; errText.textContent = ''; el.classList.remove('fs-admin-field--invalid');
    for (const i of inputs()) i.removeAttribute('aria-invalid');
  }
  function setError(msg, rest = '') {
    const c = parts[0].control;
    if (!msg && !rest) { c.clearErrors?.(); clear(); return true; }
    if (rest && c.routeError?.(rest, msg)) return true;
    const locale = spec.localized ? rest.replace(/^\./, '') || bad : null;
    bad = parts.find((p) => p.locale && p.locale === locale)?.locale || null;
    // With one language on screen the message has to say which one it is about.
    errText.textContent = env.languages && bad ? t('languages.problem', { lang: tOr(`lang.${bad}`, bad), message: msg || t('field.invalid') }) : msg || t('field.invalid'); errEl.hidden = false;
    el.classList.add('fs-admin-field--invalid');
    if (!c.group || !rest) for (const i of inputs(locale)) i.setAttribute('aria-invalid', 'true');
    return true;
  }
  const isBlank = () => { const v = get(); const x = spec.localized ? v[env.defaultLocale || locales[0]] : v; return x == null || x === '' || (Array.isArray(x) && !x.length) || (spec.type === 'richtext' && !String(x).replace(/<[^>]*>/g, '').trim()); };
  return {
    id: spec.id, spec, el, get, set: (v) => { clear(); set(v); }, setError,
    focus: () => { if (bad) env.languages?.open(bad, { tell: true }); (parts.find((p) => p.locale === (bad || env.languages?.current)) || parts[0]).control.focus(); }, visible: (on) => { el.hidden = !on; },
    /** Client-side check; the server repeats it. */
    check: () => {
      const wrong = parts.find((p) => p.control.invalid?.());
      const blank = !wrong && spec.required && isBlank();
      bad = wrong ? wrong.locale : blank && spec.localized ? env.defaultLocale || locales[0] : null;
      return wrong ? wrong.control.invalid() : blank ? t('field.required') : null;
    }
  };
}
const mark = () => h('span', { class: 'fs-admin-field__required', 'aria-hidden': 'true' }, ' *');

/**
 * A set of fields over one values object. Ids may be paths ("tax.rateBps").
 * Visibility: schema `conditions`, or `when(values)` in admin specs.
 */
export function createFieldset(specs, values, env = {}) {
  const base = clone(values) || {};
  const fields = specs.map((s) => createField(s, getPath(base, s.id), { ...env, onChange: (id, v, o) => { sync(); env.onChange?.(id, v, o); } }));
  const get = () => { const out = clone(base); for (const f of fields) setPath(out, f.id, f.get()); return out; };
  const shown = (f, v) => (f.spec.conditions ? isVisible(f.spec, v) : true) && (f.spec.when ? f.spec.when(v) : true);
  const conditional = specs.some((s) => s.conditions || s.when);
  function sync(v = conditional ? get() : null) { if (conditional) { for (const f of fields) f.visible(shown(f, v)); } }
  sync();
  return {
    fields, get, sync, el: h('div', { class: 'fs-admin-form__grid' }, fields.map((f) => f.el)),
    field: (id) => fields.find((f) => f.id === id),
    set(v) { for (const f of fields) f.set(getPath(v, f.id)); sync(); },
    /** Shows {path: message}. Returns the entries that match no field, so nothing is swallowed. */
    setErrors(errors) {
      const rest = {};
      for (const f of fields) f.setError(null);
      for (const [path, msg] of Object.entries(errors)) {
        const f = fields.find((x) => path === x.id || (path.startsWith(x.id) && /[.[]/.test(path[x.id.length])));
        if (!f || f.el.hidden || !f.setError(msg || t('field.invalid'), path.slice(f.id.length))) rest[path] = msg;
      }
      return rest;
    },
    firstInvalid() { const v = get(); for (const f of fields) if (shown(f, v)) { const m = f.check(); if (m) return m; } return null; },
    /** Marks every client-side problem; true when clean. */
    validate() {
      const v = get(); let ok = true;
      for (const f of fields) { f.setError(null); const m = shown(f, v) ? f.check() : null; if (m) { f.setError(m); ok = false; } }
      return ok;
    },
    focusFirst: () => fields.find((f) => !f.el.hidden)?.focus(),
    focusError() { const f = fields.find((x) => x.el.classList.contains('fs-admin-field--invalid')); f?.el.scrollIntoView({ block: 'center' }); f?.focus(); return Boolean(f); }
  };
}
