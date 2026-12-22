/** Suggestions under the search box. Built with textContent only; the form keeps working without them. */
export function initSearch(root, { fs, ctx }) {
  const input = root.querySelector('input[type="search"]');
  const box = root.querySelector('[data-fs-search-results]');
  const status = root.querySelector('[data-fs-search-status]');
  if (!input || !box) return undefined;
  const abort = new AbortController();
  const { signal } = abort;
  let timer;
  let ticket = 0;
  const close = () => { box.hidden = true; box.replaceChildren(); };
  const add = (tag, className, text) => { const el = document.createElement(tag); el.className = className; if (text !== undefined) el.textContent = text; return el; };

  const run = async () => {
    const q = input.value.trim();
    const mine = ++ticket;
    if (q.length < 2) { close(); status.textContent = ''; return; }
    try {
      const { items = [], total = items.length } = await fs.api.get('/products', { query: { q, pageSize: 5 } });
      if (mine !== ticket) return; // a newer query is already running
      if (!items.length) { close(); status.textContent = ctx.t('custom.search.empty', { q }); return; }
      const list = add('ul', 'fs-search__list');
      for (const product of items.slice(0, 5)) {
        const link = add('a', 'fs-search__result');
        link.href = ctx.url(`/p/${encodeURIComponent(product.slug)}`);
        link.append(add('span', 'fs-search__result-title', product.title), add('bdi', 'fs-search__result-price', ctx.formatMoney(product.price)));
        const li = add('li', 'fs-search__row');
        li.append(link);
        list.append(li);
      }
      const all = add('a', 'fs-search__all', ctx.t('custom.search.all'));
      all.href = ctx.url(`/search?q=${encodeURIComponent(q)}`);
      box.replaceChildren(list, all);
      box.hidden = false;
      status.textContent = ctx.t('custom.filters.total', { count: total });
    } catch { if (mine === ticket) close(); } // suggestions are optional: the form still submits
  };
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 250); }, { signal });
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !box.hidden) { event.preventDefault(); ticket += 1; close(); input.focus(); return; }
    if (box.hidden || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const stops = [input, ...box.querySelectorAll('a')];
    const at = stops.indexOf(document.activeElement);
    if (at < 0) return;
    event.preventDefault();
    stops[(at + (event.key === 'ArrowDown' ? 1 : -1) + stops.length) % stops.length].focus();
  }, { signal });
  root.addEventListener('focusout', (event) => { if (!root.contains(event.relatedTarget)) { ticket += 1; close(); } }, { signal });
  return () => { clearTimeout(timer); abort.abort(); };
}
