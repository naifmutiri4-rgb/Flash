import { dragToClose } from '../../fs-core/client/motion.js';

/** On phones the filter fields open in a sheet: a native dialog, so focus, Escape and the background are handled by the browser. */
function initSheet(form, ctx, signal) {
  const panel = form.querySelector('[data-fs-filter-panel]');
  const fields = form.querySelector('[data-fs-filter-fields]');
  const toggle = panel?.querySelector('summary');
  if (!fields || !toggle || typeof HTMLDialogElement === 'undefined') return undefined;
  const phone = matchMedia('(max-width: 767.98px)');
  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  let sheet;
  let stopDrag;
  function build() {
    sheet = make('dialog', 'fs-filters__sheet');
    const head = make('div', 'fs-filters__sheet-head');
    const title = Object.assign(make('h2', 'fs-filters__sheet-title', ctx.t('custom.filters.label')), { id: 'fs-filters-title' });
    const close = make('button', 'fs-filters__close');
    close.type = 'button';
    close.setAttribute('aria-label', ctx.t('core.action.close'));
    close.append(cross());
    sheet.setAttribute('aria-labelledby', title.id);
    head.append(title, close);
    sheet.append(head);
    form.append(sheet);
    close.addEventListener('click', () => sheet.close(), { signal });
    sheet.addEventListener('click', (event) => { if (event.target === sheet) sheet.close(); }, { signal });
    // The fields go home once the sheet has left, so it does not empty while it is moving.
    sheet.addEventListener('close', () => { toggle.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!sheet.open) panel.append(fields); }, 180); }, { signal });
    stopDrag = dragToClose(sheet, { handle: head, axis: 'y', onClose: () => sheet.close() });
  }
  toggle.addEventListener('click', (event) => {
    if (!phone.matches || panel.open) return;
    event.preventDefault();
    if (!sheet) build();
    sheet.append(fields);
    toggle.setAttribute('aria-expanded', 'true');
    sheet.showModal();
  }, { signal });
  // Wide screens: the panel floats over the page, so it closes like any other menu.
  const leave = () => { if (!phone.matches) panel.open = false; };
  document.addEventListener('pointerdown', (event) => { if (panel.open && !panel.contains(event.target)) leave(); }, { signal });
  panel.addEventListener('keydown', (event) => { if (event.key === 'Escape' && panel.open && !phone.matches) { leave(); toggle.focus(); } }, { signal });
  panel.addEventListener('focusout', (event) => { if (event.relatedTarget && !panel.contains(event.relatedTarget)) leave(); }, { signal });
  phone.addEventListener('change', () => { if (sheet?.open) sheet.close(); }, { signal });
  return () => { stopDrag?.(); };
}

function cross() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'aria-hidden': 'true' })) svg.setAttribute(k, v);
  path.setAttribute('d', 'M6 6l12 12M18 6L6 18');
  svg.append(path);
  return svg;
}

/** Sorting applies at once; the other filters wait for the button. Empty fields stay out of the URL. */
export function initFilters(root, { ctx } = {}) {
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
  const stopSheet = ctx ? initSheet(form, ctx, signal) : undefined;
  root.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'instant' });
  return () => { abort.abort(); stopSheet?.(); };
}
