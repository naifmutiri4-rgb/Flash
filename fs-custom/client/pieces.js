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
  const close = () => { note.hidden = true; try { localStorage.setItem(NOTE, '1'); } catch { /* closed for this page only */ } };
  const button = note.querySelector('[data-fs-cookie-close]');
  button?.addEventListener('click', close);
  note.hidden = false;
  return () => button?.removeEventListener('click', close);
}
