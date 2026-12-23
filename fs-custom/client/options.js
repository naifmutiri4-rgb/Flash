import { confirmChange } from '../../fs-core/client/motion.js';
import { moneyParts } from './money-parts.js';

/** Pure matching logic, tested in Node. A variant matches when it holds every chosen value. */
export function matchVariant(variants, chosen) {
  return variants.find((v) => chosen.length === v.values.length && chosen.every((id) => v.values.includes(id))) ?? null;
}
/** Can `valueId` still lead to an in-stock variant, given the choices in the other options? */
export function isValueAvailable(variants, valueId, others) {
  return variants.some((v) => v.inStock && v.values.includes(valueId) && others.every((id) => v.values.includes(id)));
}

/** Writes a formatted price, keeping the small currency apart from the number as the server drew it. */
function writePrice(target, text) {
  const parts = moneyParts(text);
  const small = target.querySelector('span');
  if (!parts || !small) { target.textContent = text; return; }
  const currency = (part) => { if (!part) return ''; const el = small.cloneNode(false); el.textContent = part; return el; };
  target.replaceChildren(currency(parts.before), parts.number, currency(parts.after));
}

export function initOptions(root, { ctx }) {
  let variants;
  try { variants = JSON.parse(root.dataset.fsVariants ?? '[]'); } catch { variants = []; }
  const hidden = root.querySelector('input[name="variantId"]');
  const inputs = [...root.querySelectorAll('input[type="radio"][name^="option."]')];
  if (!variants.length || !hidden || !inputs.length) return undefined;
  const productId = root.dataset.fsOptions;
  const page = root.closest('[data-fs-product-page]') ?? root.closest('form') ?? root;
  const status = root.querySelector('[data-fs-options-status]');
  const submit = root.closest('form')?.querySelector('[data-fs-submit]');
  const original = hidden.value;
  const originalPrice = variants.find((v) => v.id === original)?.price;
  const serverDisabled = submit?.disabled && variants.find((v) => v.id === original)?.inStock;
  const abort = new AbortController();

  const update = (event) => {
    const checked = inputs.filter((i) => i.checked);
    const variant = matchVariant(variants, checked.map((i) => i.value));
    for (const input of inputs) {
      const others = checked.filter((c) => c.name !== input.name).map((c) => c.value);
      input.closest('label').toggleAttribute('data-fs-unavailable', !isValueAvailable(variants, input.value, others));
    }
    hidden.value = variant?.id ?? '';
    if (variant) {
      // Text prepared by the server; the browser never computes a price.
      page.querySelectorAll('[data-fs-price-now]').forEach((el) => {
        const target = el.querySelector('bdi') ?? el;
        const changed = target.textContent.trim() !== variant.price.trim();
        if (changed) writePrice(target, variant.price);
        if (event && changed) confirmChange(el);
      });
      page.querySelectorAll('[data-fs-delivery]').forEach((el) => { if (variant.delivery && el.textContent !== variant.delivery) el.textContent = variant.delivery; });
      page.querySelectorAll('[data-fs-price-was],[data-fs-price-saving]').forEach((el) => { el.hidden = variant.price !== originalPrice; });
    }
    if (submit && !serverDisabled) submit.disabled = !variant?.inStock;
    if (event && status) status.textContent = !variant ? ctx.t('custom.options.no_match') : variant.inStock ? '' : ctx.t('custom.options.unavailable');
    if (event) root.dispatchEvent(new CustomEvent('fs:variant:changed', { bubbles: true, detail: { productId, variantId: variant?.id ?? null, inStock: Boolean(variant?.inStock) } }));
  };
  root.addEventListener('change', (event) => { if (inputs.includes(event.target)) update(event); }, { signal: abort.signal });
  update();
  return () => abort.abort();
}
