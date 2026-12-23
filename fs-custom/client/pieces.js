/** Newsletter and contact forms answer in place, and a closed cookie note stays closed. Without this file the forms still post to their own pages. */
const NOTE = 'fs-cookie-note';
const FIELDS = { newsletter: ['email'], contact: ['name', 'email', 'phone', 'topic', 'message', 'subject_ref'] };
const DONE = { newsletter: 'custom.news.done', contact: 'custom.contact.done' };

/** Server texts are English and for developers, so the visitor sees our own words. */
export function pieceErrorKey(error) {
  if (error?.code === 'VALIDATION') return ['name', 'email', 'phone', 'message'].map((f) => Object.hasOwn(error.fields ?? {}, f) && `custom.form.error_${f}`).find(Boolean) ?? 'custom.form.error_check';
  return { RATE_LIMITED: 'custom.form.error_limited', NETWORK: 'custom.form.error_offline', PREVIEW_DISABLED: 'custom.form.error_preview' }[error?.code] ?? 'custom.form.error_failed';
}

export function initPieceForm(form, { fs, ctx }) {
  const kind = form.dataset.fsPiece;
  const status = form.querySelector('[data-fs-piece-status]');
  const button = form.querySelector('[type="submit"]');
  if (!FIELDS[kind] || !status || !button) return undefined;
  const say = (key, tone) => { status.textContent = ctx.t(key); status.dataset.fsTone = tone; };
  const wrong = (name) => { const el = name && form.querySelector(`[name="${name}"]`); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } };
  const abort = new AbortController();
  form.addEventListener('input', (event) => event.target.removeAttribute?.('aria-invalid'), { signal: abort.signal });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const data = new FormData(form);
    const values = Object.fromEntries(FIELDS[kind].map((k) => [k, String(data.get(k) ?? '').trim()]).filter(([, v]) => v));
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
      await (kind === 'newsletter' ? fs.newsletter.subscribe(values) : fs.messages.send(values));
      form.reset();
      say(DONE[kind], 'success');
      status.focus();
    } catch (error) {
      say(pieceErrorKey(error), 'error');
      wrong(['name', 'email', 'phone', 'message'].find((f) => Object.hasOwn(error?.fields ?? {}, f)));
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  }, { signal: abort.signal });
  return () => abort.abort();
}

export function initCookieNote(note, { ctx }) {
  if (ctx?.preview) return undefined;
  let closed = false;
  try { closed = localStorage.getItem(NOTE) === '1'; } catch { /* storage is blocked: show the note */ }
  if (closed) return undefined;
  // The page keeps as much free room at its end as the note really takes, so a focused control never ends up behind it.
  const root = globalThis.document?.documentElement;
  const size = root && globalThis.ResizeObserver ? new ResizeObserver(() => { if (note.offsetHeight) root.style.setProperty('--fs-custom-note', `${note.offsetHeight}px`); }) : null;
  const close = () => { note.hidden = true; size?.disconnect(); try { localStorage.setItem(NOTE, '1'); } catch { /* closed for this page only */ } };
  const button = note.querySelector('[data-fs-cookie-close]');
  button?.addEventListener('click', close);
  // Browsers bring a multi-line field into view by its caret and leave the field itself behind the note: lift it clear.
  const lift = (event) => requestAnimationFrame(() => {
    const field = event.target;
    if (note.hidden || note.contains(field) || !field.matches?.('textarea:focus-visible')) return;
    const box = field.getBoundingClientRect(); const top = note.getBoundingClientRect();
    if (box.bottom > top.top && box.right > top.left && box.left < top.right) scrollBy(0, Math.min(box.bottom - top.top + 12, Math.max(0, box.top - 96)));
  });
  root?.addEventListener('focusin', lift);
  note.hidden = false;
  size?.observe(note);
  return () => { size?.disconnect(); root?.removeEventListener('focusin', lift); button?.removeEventListener('click', close); };
}
