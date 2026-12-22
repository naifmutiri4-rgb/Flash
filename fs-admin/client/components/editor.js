// Small rich-text editor. Input and output go through the same allowlist; the server sanitises again.
import { h } from '../core/dom.js';
import { t } from '../core/i18n.js';

const TAGS = { P: 'p', DIV: 'p', BR: 'br', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', U: 'u', H2: 'h2', H3: 'h3', UL: 'ul', OL: 'ol', LI: 'li', A: 'a', BLOCKQUOTE: 'blockquote' };
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'TEMPLATE', 'SVG', 'MATH', 'NOSCRIPT']);
/** The name says what the button shows as well (H2, 1.), so that someone who speaks to the page can use either. */
const named = (name, text) => (/\d/.test(text) ? `${name} ${text}` : name);
export const okHref = (u) => /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(u) && !/[\u0000-\u0020"'<>`\\]/.test(u);

/** Copies `from` into `to`, keeping only known tags and safe links. */
function copyClean(from, to) {
  for (const n of from.childNodes) {
    if (n.nodeType === 3) { to.append(document.createTextNode(n.data)); continue; }
    if (n.nodeType !== 1 || DROP.has(n.nodeName.toUpperCase())) continue;
    const tag = TAGS[n.nodeName];
    if (!tag) { copyClean(n, to); continue; }
    const el = document.createElement(tag);
    if (tag === 'a') { const href = (n.getAttribute('href') || '').trim(); if (okHref(href)) el.setAttribute('href', href); }
    copyClean(n, el);
    to.append(el);
  }
}
function parse(html) { const box = h('div'); copyClean(new DOMParser().parseFromString(String(html || ''), 'text/html').body, box); return box; }

export function richEditor({ value, emit, a11y = {} }) {
  const { required, ...aria } = a11y;
  const area = h('div', { class: 'fs-admin-editor__area', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true', ...aria, on: {
    input: () => emit(true),
    paste: (e) => { e.preventDefault(); const html = e.clipboardData.getData('text/html'); const clean = html ? parse(html).innerHTML : null; document.execCommand(clean ? 'insertHTML' : 'insertText', false, clean || e.clipboardData.getData('text/plain')); }
  } });
  const run = (cmd, arg) => { area.focus(); document.execCommand('styleWithCSS', false, false); document.execCommand(cmd, false, arg); emit(); marks(); };
  const block = (tag) => run('formatBlock', document.queryCommandValue('formatBlock').toLowerCase() === tag ? 'p' : tag);
  const tool = (label, text, fn, cmd) => h('button', { type: 'button', class: 'fs-admin-editor__tool', 'aria-label': named(t(`editor.${label}`), text), title: t(`editor.${label}`), 'aria-pressed': cmd ? 'false' : null, 'data-cmd': cmd, on: { mousedown: (e) => e.preventDefault(), click: fn } }, text);
  let range = null;
  const linkInput = h('input', { type: 'text', dir: 'ltr', class: 'fs-admin-field__input', 'aria-label': t('editor.linkUrl'), placeholder: 'https://', on: { keydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } } } });
  const linkRow = h('div', { class: 'fs-admin-editor__link', hidden: true }, linkInput, h('button', { type: 'button', class: 'fs-admin-app__button', on: { click: () => applyLink() } }, t('editor.applyLink')));
  function applyLink() {
    const href = linkInput.value.trim();
    if (href && !okHref(href)) { linkInput.setAttribute('aria-invalid', 'true'); return; }
    linkInput.removeAttribute('aria-invalid'); linkRow.hidden = true;
    const sel = getSelection(); sel.removeAllRanges(); if (range) sel.addRange(range);
    run(href ? 'createLink' : 'unlink', href || undefined);
  }
  const bar = h('div', { class: 'fs-admin-editor__bar', role: 'group', 'aria-label': t('editor.tools') },
    tool('bold', 'B', () => run('bold'), 'bold'), tool('italic', 'I', () => run('italic'), 'italic'), tool('heading', 'H2', () => block('h2')), tool('subheading', 'H3', () => block('h3')),
    tool('list', '•', () => run('insertUnorderedList'), 'insertUnorderedList'), tool('numbered', '1.', () => run('insertOrderedList'), 'insertOrderedList'),
    tool('link', t('editor.linkShort'), () => { const s = getSelection(); range = s.rangeCount && area.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null; linkRow.hidden = !linkRow.hidden; if (!linkRow.hidden) linkInput.focus(); }), tool('clear', t('editor.clearShort'), () => { run('removeFormat'); run('formatBlock', 'p'); }));
  function marks() { for (const b of bar.querySelectorAll('[data-cmd]')) b.setAttribute('aria-pressed', String(document.queryCommandState(b.dataset.cmd))); }
  area.addEventListener('keyup', marks); area.addEventListener('mouseup', marks);
  const set = (v) => area.replaceChildren(...parse(v).childNodes);
  set(value);
  const get = () => { const html = parse(area.innerHTML).innerHTML; return /^(<p>(<br>)?<\/p>|<br>|\s)*$/.test(html) ? '' : html; };
  return { el: h('div', { class: 'fs-admin-editor' }, bar, linkRow, area), get, set, focus: () => area.focus() };
}

/** Theme rich text is a Markdown subset (fs-custom/shared/rich-text.js), so this edits text, not HTML. */
export function wrapSelection(text, start, end, kind, url = 'https://') {
  const picked = text.slice(start, end);
  const inline = { bold: ['**', '**'], italic: ['*', '*'], link: ['[', `](${url})`] }[kind];
  if (inline) {
    const out = inline[0] + picked + inline[1];
    return { text: text.slice(0, start) + out + text.slice(end), start: start + inline[0].length, end: start + inline[0].length + picked.length };
  }
  const from = text.lastIndexOf('\n', start - 1) + 1;
  const lines = text.slice(from, end).split('\n');
  const mark = (i) => ({ heading: '## ', list: '- ', numbered: `${i + 1}. `, quote: '> ' })[kind];
  const strip = /^(#{2,3} |- |\d+\. |> )/;
  const on = lines.every((l, i) => l.startsWith(mark(i)));
  const out = lines.map((l, i) => (on ? l.replace(strip, '') : mark(i) + l.replace(strip, ''))).join('\n');
  return { text: text.slice(0, from) + out + text.slice(end), start: from, end: from + out.length };
}
export function markdownEditor({ value, emit, a11y = {}, maxLength }) {
  const area = h('textarea', { class: 'fs-admin-editor__area fs-admin-editor__area--text', rows: 6, maxlength: maxLength, value: value ?? '', ...a11y, on: { input: () => emit(true) } });
  const tool = (kind, text) => h('button', { type: 'button', class: 'fs-admin-editor__tool', 'aria-label': named(t(`editor.${kind}`), text), title: t(`editor.${kind}`), on: { click: () => {
    const r = wrapSelection(area.value, area.selectionStart, area.selectionEnd, kind);
    if (maxLength && r.text.length > maxLength) return;
    area.value = r.text; area.focus(); area.setSelectionRange(r.start, r.end); emit();
  } } }, text);
  return { el: h('div', { class: 'fs-admin-editor' }, h('div', { class: 'fs-admin-editor__bar', role: 'group', 'aria-label': t('editor.tools') }, tool('bold', 'B'), tool('italic', 'I'), tool('heading', 'H2'), tool('list', '•'), tool('numbered', '1.'), tool('quote', '”'), tool('link', t('editor.linkShort'))), area),
    get: () => area.value, set: (v) => { area.value = v ?? ''; }, focus: () => area.focus() };
}
