/** One letter as the search sees it: case and the Arabic letters people swap do not matter. Always one letter out, so positions still fit the text. */
const fold = (letter) => { const plain = letter.normalize('NFD').charAt(0).toLowerCase(); return { ى: 'ي', ة: 'ه' }[plain] ?? (plain || letter); };

/** splitMatch('Sada speaker', 'sada') -> [{ text: 'Sada', hit: true }, { text: ' speaker', hit: false }] */
export function splitMatch(text, query) {
  const letters = [...String(text)];
  const plain = letters.map(fold);
  const hit = letters.map(() => false);
  for (const word of String(query).trim().split(/\s+/).filter(Boolean)) {
    const wanted = [...word.normalize('NFC')].map(fold);
    for (let at = 0; at + wanted.length <= plain.length; at += 1) if (wanted.every((letter, i) => plain[at + i] === letter)) hit.fill(true, at, at + wanted.length);
  }
  const out = [];
  letters.forEach((letter, i) => { if (out.at(-1)?.hit === hit[i]) out.at(-1).text += letter; else out.push({ text: letter, hit: hit[i] }); });
  return out;
}

/** Suggestions under the search box. Built with textContent only; the form keeps working without them. */
export function initSearch(root, { fs, ctx }) {
  const input = root.querySelector('input[type="search"]');
  const box = root.querySelector('[data-fs-search-results]');
  const status = root.querySelector('[data-fs-search-status]');
  const row = root.querySelector('[data-fs-search-row]');
  const keys = root.querySelector('[data-fs-search-keys]');
  if (!input || !box || !row) return undefined;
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
        const li = row.content.firstElementChild.cloneNode(true);
        const link = li.querySelector('a');
        link.href = ctx.url(`/p/${encodeURIComponent(product.slug)}`);
        link.querySelectorAll('[data-fs-kind]').forEach((el) => { if (el.dataset.fsKind !== (product.type ?? 'physical')) el.remove(); });
        li.querySelector('.fs-search__result-title').append(...splitMatch(product.title, q).map(({ text, hit }) => (hit ? add('mark', 'fs-search__hit', text) : text)));
        li.querySelector('.fs-search__result-price').textContent = ctx.formatMoney(product.price);
        list.append(li);
      }
      const all = add('a', 'fs-search__all', ctx.t('custom.search.all'));
      all.href = ctx.url(`/search?q=${encodeURIComponent(q)}`);
      box.replaceChildren(list, all, ...(keys ? [keys.content.cloneNode(true)] : []));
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
