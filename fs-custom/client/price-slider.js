/** Where the two handles stand for the typed values: an empty or odd field means the end of the rail. */
export function handlesFor(low, high, { min, max }) {
  const within = (text, fallback) => { const n = Number(text); return String(text ?? '').trim() === '' || !Number.isFinite(n) ? fallback : Math.min(max, Math.max(min, n)); };
  const from = within(low, min);
  return { low: from, high: Math.max(from, within(high, max)) };
}

/**
 * Two handles over the two price fields. The fields stay the only thing that is sent: a handle writes into its field when the shopper moves it,
 * and empties it again at the end of the rail, so an untouched slider never filters anything.
 */
export function initPriceSlider(root) {
  const box = root.closest('.fs-filters__range');
  const [low, high] = ['min', 'max'].map((end) => root.querySelector(`[data-fs-price-end="${end}"]`));
  const [from, to] = ['minPrice', 'maxPrice'].map((name) => box?.querySelector(`[name="${name}"]`));
  if (!low || !high || !from || !to) return undefined;
  const min = Number(low.min);
  const max = Number(low.max);
  const abort = new AbortController();
  const { signal } = abort;

  const draw = () => {
    const [a, b] = [Number(low.value), Number(high.value)];
    const share = (n) => (n - min) / (max - min);
    root.style.setProperty('--fs-filters-low', share(a));
    root.style.setProperty('--fs-filters-high', share(b));
    low.nextElementSibling.textContent = low.value;
    high.nextElementSibling.textContent = high.value;
    root.toggleAttribute('data-fs-close', share(b) - share(a) < 0.22);
    // Both at the far end: the lower one must be on top, or neither could move back.
    root.toggleAttribute('data-fs-far', share(a) > 0.5);
  };
  const follow = () => {
    const at = handlesFor(from.value, to.value, { min, max });
    low.value = at.low;
    high.value = at.high;
    draw();
  };
  low.addEventListener('input', () => { if (Number(low.value) > Number(high.value)) low.value = high.value; from.value = Number(low.value) === min ? '' : low.value; draw(); }, { signal });
  high.addEventListener('input', () => { if (Number(high.value) < Number(low.value)) high.value = low.value; to.value = Number(high.value) === max ? '' : high.value; draw(); }, { signal });
  for (const field of [from, to]) field.addEventListener('input', follow, { signal });
  follow();
  root.hidden = false;
  return () => abort.abort();
}
