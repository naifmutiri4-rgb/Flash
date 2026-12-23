// Checks that run inside a loaded page and return a list of problems.
//
// Touch targets at 390px. The rule (project rule, stricter than WCAG 2.5.8):
//  - every visible button, link that looks like a control, field, select, summary and tab answers a tap in an area of at least 44 x 44 CSS px.
//    The area is the box of the element; when that is smaller, taps at 21px from its centre are tried, so an enlarged ::before counts.
//  - a card link whose ::before or ::after is laid over the card answers wherever that layer is on top. It passes only when a real 44 x 44
//    square of the card gives taps to this link; the square is searched by hit testing, so buttons above the layer do not count.
//  - a native radio, checkbox or file input is measured together with its <label>, because a tap on the label works too.
//  - links inside a sentence are exempt (WCAG 2.5.8 "inline"): display inline and other text beside them in the same block.
//    Everything else that is a link is measured.
//  - visually hidden elements (the skip link before it has focus, the trap field for robots inside a hidden 1px box) and disabled controls are not touch targets.
export const stretched = (el, size) => {
  if (getComputedStyle(el).position !== 'static' || !['::before', '::after'].some((p) => { const s = getComputedStyle(el, p); return s.content !== 'none' && s.position === 'absolute' && s.pointerEvents !== 'none'; })) return false;
  const box = el.offsetParent?.getBoundingClientRect(); if (!box) return false;
  const half = size / 2 - 0.5; const steps = [-half, -half / 2, 0, half / 2, half];
  for (let y = box.top + half + 1; y + half < box.bottom; y += 8) for (let x = box.left + half + 1; x + half < box.right; x += 8) {
    if (steps.every((dx) => steps.every((dy) => { const t = document.elementFromPoint(x + dx, y + dy); return t && el.contains(t); }))) return true;
  }
  return false;
};
export const targets = (page) => page.evaluate(async (source) => {
  const stretched = (0, eval)(`(${source})`);
  const out = new Map(); let checked = 0; let inline = 0;
  const scope = document.querySelector('.fs-modal:not([hidden]), .fs-mobile-nav[role=dialog]:not([hidden]), .fs-admin-modal') ?? document;
  /** Cut down to a dot by a box around it: nobody sees it and no tap reaches it. */
  const cutAway = (el) => { for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) { const r = box.getBoundingClientRect(); if (r.width <= 2 && r.height <= 2 && getComputedStyle(box).overflow !== 'visible') return true; } return false; };
  for (const el of scope.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=tab],[role=button],[role=switch]')) {
    if (el.disabled || el.closest('[inert]') || !el.getClientRects().length) continue;
    const s = getComputedStyle(el); if (s.visibility !== 'visible') continue;
    const label = el.closest('label') ?? el.labels?.[0];
    const native = ['radio', 'checkbox', 'file', 'color'].includes(el.type);
    let r = el.getBoundingClientRect();
    if (!native && (r.width <= 2 || r.height <= 2 || r.right < 0 || r.left > innerWidth || r.bottom + scrollY <= 0 || s.clipPath !== 'none' || cutAway(el))) continue;
    if (el.localName === 'a' && s.display === 'inline') {
      let block = el.parentElement; while (getComputedStyle(block).display === 'inline') block = block.parentElement;
      if (block && block.innerText.trim().length > el.innerText.trim().length + 2) { inline += 1; continue; }
    }
    if (native && label) { const l = label.getBoundingClientRect(); const left = Math.min(r.left, l.left); const top = Math.min(r.top, l.top); r = new DOMRect(left, top, Math.max(r.right, l.right) - left, Math.max(r.bottom, l.bottom) - top); }
    checked += 1;
    if (r.width >= 43.5 && r.height >= 43.5) continue;
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    r = (native && label ? label : el).getBoundingClientRect();
    const cx = r.left + r.width / 2; const cy = r.top + r.height / 2;
    const hits = [[-21.5, 0], [21.5, 0], [0, -21.5], [0, 21.5]].every(([dx, dy]) => { const t = document.elementFromPoint(cx + dx, cy + dy); return t && (el.contains(t) || label?.contains(t)); });
    if (hits || stretched(el, 44)) continue;
    const key = `${el.localName}${el.type && el.localName === 'input' ? `[${el.type}]` : ''}.${[...el.classList].slice(0, 2).join('.')} in .${[...el.parentElement.classList].slice(0, 1)}`;
    const size = `${r.width.toFixed(0)}x${r.height.toFixed(0)}`;
    if (!out.has(key)) out.set(key, `${size} ${key} "${(el.getAttribute('aria-label') || el.innerText || el.name || '').trim().slice(0, 24)}"`);
  }
  return { small: [...out.values()], checked, inline };
}, String(stretched));

/** Content that sticks out and is not inside a container that scrolls on purpose, and text cut off without a sign. */
export const overflow = (page) => page.evaluate((wide) => {
  const out = new Set(); const doc = document.documentElement; const name = (e) => `${e.localName}.${[...e.classList].slice(0, 2).join('.')}`;
  if (doc.scrollWidth > wide + 1) out.add(`page scrolls sideways: ${doc.scrollWidth}px in ${wide}px`);
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    if (!r.width || !r.height || s.visibility !== 'visible' || el.closest('[hidden],[inert],svg')) continue;
    if ((r.right > wide + 1 || r.left < -1) && s.position !== 'fixed') {
      let inside = false; let away = r.width <= 2;
      for (let n = el; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (n !== el && c.overflowX !== 'visible') inside = true; if (c.clipPath !== 'none' || c.position === 'fixed' || (n.getBoundingClientRect().width <= 2)) away = true; }
      if (!inside && !away) out.add(`sticks out (${Math.round(r.left)}..${Math.round(r.right)}): ${name(el)}`);
    }
    if (el.childElementCount === 0 && el.textContent.trim() && r.width > 2 && s.overflowX === 'hidden' && s.textOverflow !== 'ellipsis' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) && s.webkitLineClamp === 'none' && s.clipPath === 'none' && s.clip === 'auto' && el.scrollWidth > el.clientWidth + 1) out.add(`text cut off: ${name(el)}`);
  }
  return [...out].slice(0, 12);
}, page.viewportSize().width);

/** Headings, landmarks, unique ids and references that point at something. */
export const outline = (page) => page.evaluate(() => {
  const out = []; const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((h) => h.getClientRects().length && !h.closest('[hidden]')); // behind an open dialog the page is inert, but it is still the same outline
  const ones = heads.filter((h) => h.localName === 'h1');
  if (ones.length !== 1) out.push(`${ones.length} h1 headings: ${ones.map((h) => h.innerText.trim()).join(' / ')}`);
  let last = 0;
  for (const h of heads) { const n = Number(h.localName[1]); if (n > last + 1) out.push(`h${last || 0} is followed by h${n} "${h.textContent.trim().slice(0, 40)}"`); if (!h.textContent.trim()) out.push(`empty ${h.localName}.${h.className}`); last = n; }
  if (document.querySelectorAll('main').length !== 1) out.push(`${document.querySelectorAll('main').length} main landmarks`);
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) out.push(`id used twice: ${id}`);
  for (const attribute of ['aria-describedby', 'aria-labelledby', 'aria-controls', 'for']) for (const e of document.querySelectorAll(`[${attribute}]`)) for (const id of e.getAttribute(attribute).split(/\s+/)) if (id && !document.getElementById(id)) out.push(`${attribute}="${id}" points at nothing (${e.localName}.${[...e.classList][0]})`);
  return [...new Set(out)];
});

/** prefers-reduced-motion: reduce: nothing animates or transitions for longer than 10ms, and nothing waits hidden for an animation. */
export const moving = (page) => page.evaluate(() => {
  const ms = (v) => Math.max(0, ...v.split(',').map((x) => parseFloat(x) * (x.trim().endsWith('ms') ? 1 : 1000)));
  const out = new Set(); const name = (e, p) => `${e.localName}.${[...e.classList].slice(0, 2).join('.')}${p ?? ''}`;
  for (const el of document.querySelectorAll('body, body *')) for (const pseudo of [null, '::before', '::after']) {
    const s = getComputedStyle(el, pseudo);
    if (pseudo && (s.content === 'none' || s.content === 'normal')) continue;
    if (s.animationName !== 'none' && ms(s.animationDuration) > 10) out.add(`animation ${s.animationName} ${s.animationDuration} on ${name(el, pseudo)}`);
    if (s.transitionProperty !== 'none' && ms(s.transitionDuration) > 10) out.add(`transition ${s.transitionDuration} on ${name(el, pseudo)}`);
    if (!pseudo && s.scrollBehavior === 'smooth') out.add(`smooth scrolling on ${name(el)}`);
  }
  for (const a of document.getAnimations()) { const t = a.effect?.getComputedTiming(); if (a.playState === 'running' && t && (t.duration > 10 || t.iterations === Infinity)) out.add(`running ${a.animationName ?? a.transitionProperty ?? 'script animation'} ${t.duration}ms on ${name(a.effect.target)}`); }
  return [...out];
});

export const CLS_LIMIT = 0.02; // 0.1 is the border of "good"; a server-rendered page should stay at 0, so only rounding is allowed
/** Files of the images, collected from the start of the load: watchImages(page) before goto, images(page, types) after. */
export const watchImages = (page) => { const types = new Map(); page.on('response', (r) => { if (r.request().resourceType() === 'image') types.set(new URL(r.url()).pathname, r.headers()['content-type'] ?? ''); }); return types; };
export async function images(page, types, vitals) {
  const list = await page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length).map((i) => {
    const r = i.getBoundingClientRect();
    return { what: `img.${[...i.classList].join('.')} (${(i.getAttribute('src') ?? '').split('/').pop().slice(0, 14)})`, sized: i.hasAttribute('width') && i.hasAttribute('height') && i.width > 0, alt: i.hasAttribute('alt'), lazy: i.loading === 'lazy', top: Math.round(r.top + scrollY), side: r.right < 0 || r.left > innerWidth, fold: innerHeight };
  }));
  const problems = [];
  for (const i of list) {
    if (!i.sized) problems.push(`no width/height: ${i.what}`);
    if (!i.alt) problems.push(`no alt attribute: ${i.what}`);
    if (!i.lazy && i.top > i.fold * 1.5) problems.push(`not lazy although it starts at ${i.top}px (screen ${i.fold}px): ${i.what}`);
    if (i.lazy && i.top < i.fold * 0.5 && !i.side) problems.push(`lazy although it is on the first screen at ${i.top}px: ${i.what}`);
  }
  if (vitals.lcp?.image && vitals.lcp.loading === 'lazy') problems.push(`the largest paint is a lazy image: ${vitals.lcp.what}`);
  for (const [file, type] of types) if (!file.startsWith('/uploads/') && !/svg|webp|avif/.test(type)) problems.push(`platform image is not svg, webp or avif: ${file} ${type}`);
  if (vitals.cls > CLS_LIMIT) problems.push(`CLS ${vitals.cls.toFixed(4)}: ${vitals.shifts.slice(0, 4).join(' | ')}`);
  return { problems, count: list.length };
}
