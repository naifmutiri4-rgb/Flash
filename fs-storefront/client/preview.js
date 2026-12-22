// Preview sandbox: navigation keeps the signed token, and nothing leaves the sandbox by accident.
export function initPreview(root, { token }) {
  if (!token) return;
  const carry = (url) => {
    if (url.origin !== location.origin || /^\/(assets|uploads|api)\//.test(url.pathname)) return false;
    if (!url.searchParams.has('fs_preview')) url.searchParams.set('fs_preview', token);
    return true;
  };
  root.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || link.getAttribute('href').startsWith('#')) return;
    const url = new URL(link.href, location.href);
    if (carry(url)) link.href = url.href;
  }, { capture: true });
  root.addEventListener('submit', (event) => {
    const form = event.target;
    if ((form.getAttribute('method') ?? 'get').toLowerCase() !== 'get' || form.elements.fs_preview) return;
    const field = document.createElement('input');
    Object.assign(field, { type: 'hidden', name: 'fs_preview', value: token });
    form.append(field);
  }, { capture: true });
  // The API is off in a preview, so the currency travels in the address instead of the session.
  root.addEventListener('change', (event) => {
    const control = event.target.closest?.('[data-fs-action="currency.set"]');
    if (!control) return;
    event.stopPropagation();
    const url = new URL(location.href);
    url.searchParams.set('currency', control.value);
    carry(url);
    location.assign(url.href);
  }, { capture: true });
}
