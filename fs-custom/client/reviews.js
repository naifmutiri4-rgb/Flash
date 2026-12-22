export function initReviewForm(form, { fs, ctx }) {
  const status = form.querySelector('[data-fs-review-status]');
  const button = form.querySelector('[type="submit"]');
  const say = (key, tone) => { status.textContent = ctx.t(key); status.dataset.fsTone = tone; };
  const abort = new AbortController();
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const data = new FormData(form);
    const rating = Number(data.get('rating'));
    const body = String(data.get('body') ?? '').trim();
    if (!(rating >= 1 && rating <= 5) || !body) {
      say('custom.reviews.missing', 'error');
      (rating ? form.querySelector('[name="body"]') : form.querySelector('[name="rating"]')).focus();
      return;
    }
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
      await fs.api.post(`/products/${encodeURIComponent(form.dataset.fsReviewForm)}/reviews`, { rating, body });
      form.reset();
      say('custom.reviews.sent', 'success');
      status.focus();
    } catch (error) {
      // The API message is already localised for the shopper (for example: not a verified buyer).
      if (error?.message && error?.status >= 400 && error.status < 500) { status.textContent = error.message; status.dataset.fsTone = 'error'; } else say('custom.reviews.failed', 'error');
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  }, { signal: abort.signal });
  return () => abort.abort();
}
