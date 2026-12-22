/** Server error code => text key. API messages are for developers and always English, so they are never shown. */
const ERRORS = new Map([
  ['NOT_A_BUYER', 'custom.reviews.error_not_buyer'], ['ALREADY_REVIEWED', 'custom.reviews.error_already'], ['UNAUTHENTICATED', 'custom.reviews.error_login'],
  ['NOT_FOUND', 'custom.reviews.error_unavailable'], ['VALIDATION', 'custom.reviews.error_invalid'], ['RATE_LIMITED', 'custom.reviews.error_limited'], ['NETWORK', 'custom.reviews.error_offline'],
]);
export const reviewErrorKey = (error) => ERRORS.get(error?.code) ?? 'custom.reviews.failed';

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
      say(reviewErrorKey(error), 'error');
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  }, { signal: abort.signal });
  return () => abort.abort();
}
