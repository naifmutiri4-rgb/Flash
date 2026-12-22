/** Sorting applies at once; the other filters wait for the button. Empty fields stay out of the URL. */
export function initFilters(root) {
  const form = root.querySelector('form');
  if (!form) return undefined;
  const abort = new AbortController();
  const { signal } = abort;
  form.addEventListener('submit', () => {
    const empty = [...form.elements].filter((el) => el.name && el.value === '');
    empty.forEach((el) => { el.disabled = true; });
    // Re-enable for the back/forward cache.
    setTimeout(() => empty.forEach((el) => { el.disabled = false; }), 0);
  }, { signal });
  form.elements.sort?.addEventListener('change', () => form.requestSubmit(), { signal });
  return () => abort.abort();
}
