/** Run inside the page. Each returns plain data. */

/** Words over words, cut words, cut pictures and sideways scroll in `within`. */
export function faults(within = 'body') {
  const root = document.querySelector(within); const name = (n) => `${(typeof n.className === 'string' && n.className.split(' ')[0]) || n.tagName}`;
  const meet = (a, b) => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });
  const chain = (n) => { const out = []; for (let p = n.parentElement; p; p = p.parentElement) out.push(p); return out; };
  const floats = (n) => [n, ...chain(n)].some((p) => ['fixed', 'sticky'].includes(getComputedStyle(p).position));
  const lone = new Set(['auto', 'scroll']);
  const seen = (n, rect) => {
    let r = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom }; let scrolls = false; let clip = null;
    for (const p of [n, ...chain(n)]) {
      const s = getComputedStyle(p); if (p === document.documentElement || p === document.body) break;
      if (lone.has(s.overflowX) || lone.has(s.overflowY)) scrolls = true;
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible' || s.clipPath !== 'none') { const b = p.getBoundingClientRect(); const t = meet(r, b); if (!clip && (t.right - t.left < rect.width - 3 || t.bottom - t.top < rect.height - 3)) clip = p; r = t; }
    }
    return { r, scrolls, clip };
  };
  const words = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode; const el = node.parentElement; const said = node.textContent.trim();
    if (!said || !el || el.closest('script,style,noscript,template,.fs-app__sr,[aria-hidden="true"],option') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange(); range.selectNodeContents(node); const box = range.getBoundingClientRect();
    if (box.width < 3 || box.height < 3) continue;
    // Words kept for screen readers only: a dot-sized box that hides what does not fit.
    if ([el, ...chain(el).slice(0, 2)].some((p) => { const q = getComputedStyle(p); return q.overflowX !== 'visible' && Math.min(p.clientWidth, p.clientHeight) <= 2; }) || el.closest('.fs-app__skip')) continue;
    const s = getComputedStyle(el); const size = parseFloat(s.fontSize);
    // The ink of a line, not the tall box a font asks for around it.
    const lines = [...range.getClientRects()].map((r) => { const mid = (r.top + r.bottom) / 2; return { left: r.left, right: r.right, top: mid - size * 0.42, bottom: mid + size * 0.42 }; });
    words.push({ el, said: said.slice(0, 28), lines, box, s });
  }
  const cutWords = []; const shown = [];
  for (const w of words) {
    const ink = { left: Math.min(...w.lines.map((l) => l.left)), right: Math.max(...w.lines.map((l) => l.right)), top: Math.min(...w.lines.map((l) => l.top)), bottom: Math.max(...w.lines.map((l) => l.bottom)) };
    ink.width = ink.right - ink.left; ink.height = ink.bottom - ink.top;
    const v = seen(w.el, ink); const vw = v.r.right - v.r.left; const vh = v.r.bottom - v.r.top;
    if (vw < 2 || vh < 2) { if (!v.scrolls && v.clip) cutWords.push(`${name(w.el)} "${w.said}" hidden by ${name(v.clip)}`); continue; }
    const clamped = [w.el, ...chain(w.el).slice(0, 2)].some((p) => { const s = getComputedStyle(p); return s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none'; });
    if (v.clip && !v.scrolls && !clamped && !w.el.closest('.fs-promo-banner, [class*="marquee"]')) cutWords.push(`${name(w.el)} "${w.said}" ${Math.round(ink.width - vw)}x${Math.round(ink.height - vh)} cut by ${name(v.clip)}`);
    if (!floats(w.el)) shown.push({ ...w, lines: w.lines.map((l) => meet(l, v.r)).filter((l) => l.right - l.left > 1 && l.bottom - l.top > 1) });
  }
  const overlaps = [];
  for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
    const a = shown[i]; const b = shown[j];
    if (a.lines.some((p) => b.lines.some((q) => { const m = meet(p, q); return m.right - m.left > 2 && m.bottom - m.top > 3; }))) overlaps.push(`${name(a.el)} "${a.said}" x ${name(b.el)} "${b.said}"`);
  }
  const cutPictures = []; const pictures = [...root.querySelectorAll('img')].filter((i) => i.naturalWidth && i.getBoundingClientRect().width > 30);
  for (const i of pictures) {
    const r = i.getBoundingClientRect(); const s = getComputedStyle(i); const v = seen(i.parentElement, r); if (v.scrolls && (v.r.right - v.r.left < 2)) continue;
    const kind = r.width / r.height; const own = i.naturalWidth / i.naturalHeight;
    const lost = s.objectFit === 'cover' ? 1 - Math.min(kind / own, own / kind) : 0;
    if (lost > 0.02) cutPictures.push(`${name(i.closest('[class*="fs-"]:not(img)') ?? i)} in ${name(i.closest('.fs-section, .fs-hero, .fs-banner, .fs-product-card, .fs-product-layout, article, section') ?? i)}: ${Math.round(lost * 100)}% cropped`);
    if (v.clip && !v.scrolls) cutPictures.push(`${name(i.parentElement)} clipped by ${name(v.clip)}`);
    // The corners a little inside the picture (further in on a small one, whose corners are rounder) must still show it: an arch or a leaf may not eat into it.
    const e = r.width < 120 ? 0.12 : 0.05; const corners = [[e, e], [1 - e, e], [e, 1 - e], [1 - e, 1 - e]].filter(([x, y]) => { const px = r.left + r.width * x; const py = r.top + r.height * y; return px > 0 && px < innerWidth && py > 0 && py < innerHeight && !document.elementsFromPoint(px, py).includes(i); }).length;
    if (corners && !v.scrolls && s.pointerEvents !== 'none') cutPictures.push(`${name(i.parentElement)} in ${name(i.closest('.fs-hero, .fs-banner, .fs-product-card, .fs-category-card, .fs-section') ?? i)}: ${corners} corners gone`);
  }
  const prices = [...root.querySelectorAll('.fs-product-card__price-now, .fs-product-layout__price')].map((n) => parseFloat(getComputedStyle(n).fontSize));
  const cards = [...root.querySelectorAll('.fs-product-card')].slice(0, 1).map((n) => { const s = getComputedStyle(n); return [s.borderRadius, s.clipPath.slice(0, 40), n.className.replace(/fs-product-card/g, '')]; });
  return {
    wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
    overlaps: [...new Set(overlaps)].slice(0, 25), cutWords: [...new Set(cutWords)].slice(0, 25), cutPictures: [...new Set(cutPictures)].slice(0, 25), pictures: pictures.length, words: words.length, price: prices.length ? Math.min(...prices) : null, cards,
  };
}

/** Paints every picture in one key colour and takes the letters away, so that only the theme's own surfaces are left. Returns the theme's colours. */
export function palette() {
  for (const i of document.images) { i.style.objectPosition = '-99999px 0'; i.style.background = '#ff00ff'; i.style.filter = 'none'; i.style.mixBlendMode = 'normal'; }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) if (walker.currentNode.textContent.trim()) walker.currentNode.parentElement.style.setProperty('-webkit-text-fill-color', 'transparent');
  const s = getComputedStyle(document.querySelector('#fs-app'));
  return Object.fromEntries(['primary', 'secondary', 'background', 'surface', 'text', 'border'].map((k) => [k, s.getPropertyValue(`--fs-custom-color-${k}`).trim()]));
}

/** The blocks of a page from top to bottom, with what each one holds. */
export function blocks() {
  const main = document.querySelector('#fs-main'); let kids = [...main.children]; if (kids.length === 1 && kids[0].children.length) kids = [...kids[0].children];
  return [document.querySelector('.fs-header'), ...kids, document.querySelector('.fs-footer')].filter(Boolean).map((n) => { const r = n.getBoundingClientRect(); const name = (x) => String(x?.className ?? '').split(' ')[0].replace('fs-', ''); return [n.id.replace(/^s-/, '') || name(n), Math.round(r.top + scrollY), Math.round(r.height)]; }).filter((b) => b[2] > 8);
}

/** Shares of the colours in a picture, near ones together, the key colour left out. */
export async function shareOf([base64, from = 0, tall = 0]) {
  const i = new Image(); i.src = `data:image/png;base64,${base64}`; await i.decode(); const height = Math.min(tall || i.height, i.height - from); if (height < 1) return [];
  const c = document.createElement('canvas'); c.width = i.width; c.height = height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, -from);
  const d = g.getImageData(0, 0, c.width, c.height).data; const bins = new Map(); let total = 0;
  for (let k = 0; k < d.length; k += 4) {
    const [r, gr, b] = [d[k], d[k + 1], d[k + 2]]; if (r > 240 && gr < 16 && b > 240) continue;
    total += 1; const key = ((r >> 3) << 10) | ((gr >> 3) << 5) | (b >> 3); const v = bins.get(key); if (v) { v[0] += 1; v[1] += r; v[2] += gr; v[3] += b; } else bins.set(key, [1, r, gr, b]);
  }
  const hex = (n) => Math.round(n).toString(16).padStart(2, '0');
  return [...bins.values()].sort((a, b) => b[0] - a[0]).slice(0, 60).map(([n, r, gr, b]) => [`${hex(r / n)}${hex(gr / n)}${hex(b / n)}`, Math.round((n / total) * 10000) / 100]).filter((x) => x[1] >= (tall ? 1 : 0.05));
}
