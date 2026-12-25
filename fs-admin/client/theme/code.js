// The store's own CSS and JavaScript, folded at the bottom of the design screens. The server checks both before anything reaches a shopper.
import { h, replace, uid } from '../core/dom.js';
import { t, tOr, fmtDate, fmtNumber } from '../core/i18n.js';
import { app, sp, seg } from '../core/app.js';
import { icon } from '../core/icons.js';
import { asyncView, button, alertBox, errorText, setBusy } from '../core/ui.js';
import { confirmDialog, confirmLeave, toast, toastError } from '../core/overlay.js';
import { can } from '../core/permissions.js';

const KINDS = ['css', 'js'];
/** "CODE:line: message" per row, as the server sends it. */
export const parseProblems = (text) => String(text).split('\n').map((s) => { const m = /^([A-Z_]+):(\d+): ([\s\S]*)$/.exec(s); return m ? { code: m[1], line: Number(m[2]), message: m[3] } : { code: '', line: 0, message: s }; });

/** One line that opens on a press. */
const fold = (ic, title, text, body, attrs) => h('details', { class: 'fs-admin-theme-customizer__fold', ...attrs }, h('summary', { class: 'fs-admin-theme-customizer__fold-line' }, h('span', { class: 'fs-admin-theme-customizer__code-mark' }, icon(ic)),
  h('span', { class: 'fs-admin-theme-customizer__code-words' }, h('strong', null, title), h('span', { class: 'fs-admin-main__muted' }, text)), h('span', { class: 'fs-admin-theme-customizer__fold-arrow' }, icon('fold'))), h('div', { class: 'fs-admin-theme-customizer__fold-body' }, body));

/** Text area with line numbers. Tab indents; after Escape the next Tab leaves the field, so the keyboard is never caught. */
function codeField({ kind, value, on, onInput }) {
  const id = uid('code'); const hint = uid('hint');
  const lines = h('pre', { class: 'fs-admin-theme-customizer__code-lines', 'aria-hidden': 'true' });
  const problems = h('div', { class: 'fs-admin-theme-customizer__code-problems', role: 'status' });
  let release = false; let shown = 0;
  const area = h('textarea', { id, class: 'fs-admin-theme-customizer__code-area', 'aria-label': t(`code.${kind}`), dir: 'ltr', lang: 'en', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', wrap: 'off', rows: 22, 'aria-describedby': hint, on: {
    input: () => { count(); area.removeAttribute('aria-invalid'); replace(problems); onInput(); }, scroll: () => { lines.scrollTop = area.scrollTop; }, focus: () => { release = false; },
    keydown: (e) => {
      if (e.key === 'Escape') { release = true; return; }
      if (e.key !== 'Tab' || e.shiftKey || release) return;
      e.preventDefault(); area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input'));
    } } });
  function count() { const n = area.value.split('\n').length; if (n !== shown) { shown = n; lines.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); } }
  area.value = value; count();
  const toggle = h('input', { type: 'checkbox', role: 'switch', class: 'fs-admin-field__switch', checked: on, on: { change: () => { onInput(); } } });
  function goTo(line) {
    const at = area.value.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0); const end = area.value.indexOf('\n', at);
    area.focus(); area.setSelectionRange(at, end < 0 ? area.value.length : end); area.scrollTop = Math.max(0, (line - 4) * parseFloat(getComputedStyle(area).lineHeight));
  }
  const el = fold(kind === 'css' ? 'themes' : 'automation', t(`code.${kind}`), t(`code.${kind}Text`), [
    h('div', { class: 'fs-admin-theme-customizer__code-head' }, h('p', { class: 'fs-admin-main__muted', id: hint }, t(`code.${kind}Hint`)), h('label', { class: 'fs-admin-theme-customizer__code-on' }, toggle, h('span', null, t('code.on')))),
    h('div', { class: 'fs-admin-theme-customizer__code-box' }, lines, area), problems], { 'data-code': kind });
  return { el, get: () => area.value, set: (x) => { area.value = x; count(); area.removeAttribute('aria-invalid'); replace(problems); }, on: () => toggle.checked, focus: () => { el.open = true; area.focus(); },
    fail(text) {
      area.setAttribute('aria-invalid', 'true');
      replace(problems, alertBox('danger', h('p', null, t('code.fix')), h('ul', { class: 'fs-admin-theme-customizer__code-list' }, parseProblems(text).map((p) => h('li', null,
        p.line > 0 && button(t('code.line', { n: fmtNumber(p.line) }), { kind: 'quiet', onClick: () => { goTo(p.line); } }), h('span', null, tOr(`code.problem.${p.code}`, p.message)))))));
    } };
}

function editor(data, reload) {
  const write = can(app.store, 'code.write');
  const note = h('span', { class: 'fs-admin-form__note', role: 'status' });
  const fields = {};
  const raw = () => JSON.stringify(KINDS.map((k) => [fields[k].get(), fields[k].on()]));
  let saved; let revision = data.revision;
  const dirty = () => raw() !== saved;
  const changed = () => { note.textContent = dirty() ? t('unsaved.badge') : ''; };
  for (const k of KINDS) fields[k] = codeField({ kind: k, value: data[k], on: data[`${k}On`], onInput: changed });
  saved = raw();
  const save = button(t('code.save'), { kind: 'primary', disabled: !write, onClick: async () => {
    if (save.disabled) return;
    const sent = raw(); setBusy(save, true);
    try {
      const r = await app.api.put(sp('code'), { css: fields.css.get(), js: fields.js.get(), cssOn: fields.css.on(), jsOn: fields.js.on(), revision });
      revision = r.revision; saved = sent; changed(); toast(t('code.saved')); drawVersions(r.versions);
    } catch (e) {
      const bad = KINDS.filter((k) => e.fields?.[k]);
      for (const k of bad) fields[k].fail(e.fields[k]);
      if (bad.length) fields[bad[0]].focus();
      else if (e.code === 'STALE_REVISION') { if (await confirmDialog({ title: t('code.staleTitle'), text: t('code.staleText'), confirm: t('code.staleReload') })) reload(); } else toast(errorText(e), 'danger');
    } finally { setBusy(save, false); }
  } });
  const versions = h('div');
  const load = async (v) => {
    if (dirty() && !(await confirmLeave())) return;
    try { const old = await app.api.get(sp(`code/versions/${seg(v.revision)}`)); for (const k of KINDS) fields[k].set(old[k]); changed(); toast(t('code.loaded')); fields.css.focus(); } catch (e) { toastError(e); }
  };
  function drawVersions(list) {
    replace(versions, list.length > 1 && h('details', { class: 'fs-admin-theme-customizer__code-old' }, h('summary', null, t('code.versions')), h('ul', { class: 'fs-admin-theme-customizer__code-list' }, list.map((v) => h('li', null,
      h('span', null, `${fmtDate(v.savedAt, true)}${v.savedBy ? ` · ${v.savedBy}` : ''}`), v.revision === revision ? h('span', { class: 'fs-admin-main__muted' }, t('code.current')) : button(t('code.load'), { kind: 'quiet', onClick: () => load(v) }))))));
  }
  drawVersions(data.versions);
  const why = write ? alertBox('warning', h('p', null, t('code.risk'))) : alertBox('info', h('p', null, t('code.readOnly')));
  const el = h('div', { on: { keydown: (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); e.stopPropagation(); save.click(); } } } },
    h('div', { class: 'fs-admin-theme-customizer__codes' }, KINDS.map((k) => fields[k].el), why), h('div', { class: 'fs-admin-form__foot' }, save, note), versions);
  el.dirty = dirty;
  return el;
}

/** Loaded when it is first opened. `dirty()` tells the screen around it whether leaving would lose something. */
export function codePanel() {
  if (!can(app.store, 'code')) return null;
  let form; const body = h('div');
  const open = () => { form = null; const view = asyncView({ kind: 'form', load: (signal) => app.api.get(sp('code'), null, { signal }), render: (d) => { form = editor(d, open); return form; } }); replace(body, view); };
  const el = fold('code', t('code.title'), t('code.linkText'), [h('p', { class: 'fs-admin-main__muted' }, t('code.lead')), body], { 'data-codes': '', on: { toggle: () => { if (el.open && !body.firstChild) open(); } } });
  el.classList.add('fs-admin-theme-customizer__fold--main');
  el.dirty = () => Boolean(form?.dirty());
  return el;
}
