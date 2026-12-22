// Text contrast measured on pixels, so it also covers text over photos and gradients.
// Two screenshots: as is, and with every text transparent. Pixels that differ are glyphs; the second picture is what lies behind them.
import { decode, difference, ratio } from './png.js';

/** Only the text under `root` is hidden: restyling a whole long page for one button takes the browser many seconds. */
const setTextHidden = (page, hidden, root) => page.evaluate(([on, selector]) => {
  if (on) {
    window.qaHide = new CSSStyleSheet();
    window.qaHide.replaceSync(`:is(${selector}, ${selector} *),:is(${selector}, ${selector} *)::before,:is(${selector}, ${selector} *)::after,:is(${selector}, ${selector} *)::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important;text-decoration-color:transparent!important}`);
  }
  document.adoptedStyleSheets = on ? [...document.adoptedStyleSheets, window.qaHide] : document.adoptedStyleSheets.filter((s) => s !== window.qaHide);
}, [hidden, root]);

/** Visible texts in document coordinates, cut to what their scroll containers show. */
const collect = (page, rootSelector) => page.evaluate((selector) => {
  const canvas = document.createElement('canvas'); canvas.width = 1; canvas.height = 1;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = (css) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#000'; pen.fillStyle = css; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const name = (el) => { const c = [...el.classList].slice(0, 2).join('.'); const p = el.parentElement; return `${el.localName}${c && `.${c}`}${!c && p ? ` in ${p.localName}.${[...p.classList].slice(0, 2).join('.')}` : ''}`; };
  const out = [];
  const push = (el, rects, text, style = getComputedStyle(el)) => {
    if (el.closest('[inert],[hidden],noscript,script,option')) return;
    if (style.visibility !== 'visible' || el.closest(':disabled,[aria-disabled="true"]')) return;
    let opacity = 1; let box = { left: -1e6, top: -1e6, right: 1e6, bottom: 1e6 };
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n); opacity *= Number(s.opacity);
      if (s.position === 'fixed') break;
      if (n !== document.documentElement && n !== document.body && (s.overflowX !== 'visible' || s.clipPath !== 'none')) { const r = n.getBoundingClientRect(); box = { left: Math.max(box.left, r.left), top: Math.max(box.top, r.top), right: Math.min(box.right, r.right), bottom: Math.min(box.bottom, r.bottom) }; }
    }
    const color = rgba(style.webkitTextFillColor || style.color); color[3] *= opacity;
    if (color[3] < 0.02) return;
    const size = parseFloat(style.fontSize);
    for (const r of rects) {
      const left = Math.max(r.left, box.left); const top = Math.max(r.top, box.top); const right = Math.min(r.right, box.right); const bottom = Math.min(r.bottom, box.bottom);
      if (right - left < 3 || bottom - top < 6) continue;
      out.push({ x: left + scrollX, y: top + scrollY, w: right - left, h: bottom - top, color, size, large: size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700), what: name(el), text: text.trim().slice(0, 40) });
    }
  };
  const root = document.querySelector(selector) ?? document.body;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.data.trim() && n.parentElement) { const range = document.createRange(); range.selectNodeContents(n); push(n.parentElement, [...range.getClientRects()], n.data); }
  for (const el of root.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]):not([type=color]),textarea')) {
    if (!el.getClientRects().length) continue;
    const text = el.value || el.placeholder;
    if (text) push(el, [el.getBoundingClientRect()], text, el.value ? getComputedStyle(el) : getComputedStyle(el, '::placeholder'));
  }
  return out;
}, rootSelector);

/** Bars that float over the page (sticky header, tab bar) are put back into the flow for the picture; text sliding under a translucent bar is not a finding. */
const settleBars = (page, on) => page.evaluate((put) => {
  if (put) for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if (s.position === 'sticky' || (s.position === 'fixed' && el.localName === 'nav' && el.getBoundingClientRect().top > innerHeight / 2 && el.getBoundingClientRect().bottom <= innerHeight + 1)) { el.dataset.qaBar = el.style.position; el.style.position = 'relative'; } } else for (const el of document.querySelectorAll('[data-qa-bar]')) { el.style.position = el.dataset.qaBar; delete el.dataset.qaBar; }
}, on);

/** -> { problems, measured, unmeasured, lowest }. `min` is the project rule: 4.5 for every text, also large text. */
export async function textContrast(page, { root = 'body', min = 4.5, fullPage = true, clip } = {}) {
  if (fullPage && !clip) await settleBars(page, true);
  const texts = await collect(page, root);
  const shot = () => page.screenshot({ fullPage: clip ? false : fullPage, clip, animations: 'disabled', caret: 'hide', scale: 'css' });
  const normal = decode(await shot());
  await setTextHidden(page, true, root);
  const hidden = decode(await shot());
  await setTextHidden(page, false, root);
  if (fullPage && !clip) await settleBars(page, false);
  const offset = clip || !fullPage ? await page.evaluate(() => [scrollX, scrollY]) : [0, 0];
  const problems = new Map(); let measured = 0; const unmeasured = []; let lowest = 99;
  for (const t of texts) {
    const glyphs = []; let strongest = 0;
    const x0 = Math.max(0, Math.floor(t.x - offset[0] - (clip?.x ?? 0))); const y0 = Math.max(0, Math.floor(t.y - offset[1] - (clip?.y ?? 0)));
    const x1 = Math.min(normal.width, hidden.width, x0 + Math.ceil(t.w)); const y1 = Math.min(normal.height, hidden.height, y0 + Math.ceil(t.h));
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
      const back = hidden.at(x, y); const front = normal.at(x, y); const d = difference(front, back);
      if (d > 6) { glyphs.push([d, back, front]); strongest = Math.max(strongest, d); }
    }
    const solid = glyphs.filter((g) => g[0] >= strongest * 0.7);
    const seen = (back) => t.color.slice(0, 3).map((c, i) => Math.round(c * t.color[3] + back[i] * (1 - t.color[3])));
    // The glyphs must have the colour this text claims; otherwise something else covers it here.
    if (solid.length < 4 || !solid.some(([, back, front]) => difference(front, seen(back)) < 60)) { if (clip === undefined) unmeasured.push(`${t.what} "${t.text}"`); continue; }
    measured += 1;
    const ratios = solid.map(([, back]) => ratio(seen(back), back)).sort((a, b) => a - b);
    const worst = ratios[Math.floor(ratios.length * 0.02)];
    lowest = Math.min(lowest, worst);
    if (worst < min) {
      const key = `${t.what}|${t.color}`;
      const found = `${worst.toFixed(2)}:1 ${t.what} "${t.text}" ${t.size}px${t.large ? ' (large text)' : ''} rgba(${t.color.map((c) => +c.toFixed(2))})`;
      if (!problems.has(key) || problems.get(key)[0] > worst) problems.set(key, [worst, found]);
    }
  }
  return { problems: [...problems.values()].map((p) => p[1]), measured, unmeasured, lowest: +lowest.toFixed(2) };
}
