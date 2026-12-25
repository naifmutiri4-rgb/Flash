// Walks a page with the real Tab key and compares pixels around every stop with and without focus.
import { decode, difference, ratio } from './png.js';

/** Marks what a keyboard must reach. Radios of one group are one stop; a closed <details> hides its content. */
const mark = (page) => page.evaluate(() => {
  const groups = new Set(); let n = 0;
  for (const el of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,iframe,[contenteditable="true"],[tabindex]')) {
    if (el.tabIndex < 0 || el.disabled || el.closest('[inert]') || !el.getClientRects().length || !el.checkVisibility({ visibilityProperty: true })) continue; // also false inside a closed <details>
    if (el.type === 'radio') {
      const key = `${el.form?.id}|${el.name}`; if (groups.has(key)) continue; groups.add(key);
      const set = [...document.querySelectorAll(`input[type=radio][name="${CSS.escape(el.name)}"]`)].filter((r) => r.form === el.form);
      (set.find((r) => r.checked && !r.disabled) ?? el).dataset.qaStop = String(n);
    } else el.dataset.qaStop = String(n);
    n += 1;
  }
  return { total: n, positive: [...document.querySelectorAll('[tabindex]')].filter((e) => e.tabIndex > 0).map((e) => e.className) };
});

const current = (page) => page.evaluate(async () => {
  const el = document.activeElement;
  // Scrolling to the focused control may take a few frames: wait until it has stood still for three of them (at most 40).
  for (let still = 0, last = '', i = 0; el && still < 3 && i < 40; i += 1) { await new Promise((ok) => { requestAnimationFrame(ok); }); const b = el.getBoundingClientRect(); const now = `${b.x},${b.y}`; still = now === last ? still + 1 : 0; last = now; }
  if (!el || el === document.body || el === document.documentElement) return null;
  const label = (e) => `${e.localName}${e.id && `#${e.id}`}.${[...e.classList].slice(0, 2).join('.')} "${(e.getAttribute('aria-label') || e.innerText || e.name || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`;
  // A radio, a checkbox or a visually hidden control may show its focus on its label.
  const own = el.getBoundingClientRect(); const small = own.width < 6 || own.height < 6 || Number(getComputedStyle(el).opacity) === 0; const onLabel = small || ['radio', 'checkbox'].includes(el.type);
  const box = (onLabel ? el.closest('label') ?? el.labels?.[0] ?? el : el).getBoundingClientRect();
  // WCAG 2.4.11: not entirely covered by a sticky bar. Nine points of the visible part are tried.
  const target = onLabel ? el.closest('label') ?? el.labels?.[0] ?? el : el;
  // A link laid over its card with ::after shows its ring around the card.
  const over = getComputedStyle(el, '::after'); const card = !onLabel && over.content !== 'none' && over.position === 'absolute' && getComputedStyle(el).position === 'static' ? el.offsetParent?.getBoundingClientRect() : null;
  const ring = card ?? box;
  let seen = 0; let tried = 0; const cover = new Set();
  for (const fx of [0.1, 0.5, 0.9]) for (const fy of [0.1, 0.5, 0.9]) {
    const x = box.left + box.width * fx; const y = box.top + box.height * fy; tried += 1;
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
    const top = document.elementFromPoint(x, y);
    if (top && (target.contains(top) || top.contains(target) && !['HTML', 'BODY'].includes(top.tagName) || el.closest('label')?.contains(top))) seen += 1; else if (top) cover.add(label(top));
  }
  return { stop: el.dataset.qaStop ?? null, label: label(el), look: [el.localName, el.type, el.className, el.parentElement?.className, el.closest('[class*="--brand"],[class*="--contrast"],header,footer,[class*="hero"],[class*="slider"],[class*="banner"]')?.className].join('|'), box: { x: ring.left, y: ring.top, width: ring.width, height: ring.height }, need: small ? box.width + box.height : own.width + own.height, seen, cover: [...cover].slice(0, 2).join(', '), tried, tag: el.localName };
});

/** Is there a colour with 3:1 against this pixel at most 4px away, the width of the widest ring and one more? */
const beside = (shot, x, y) => [[-4, 0], [4, 0], [0, -4], [0, 4]].some(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < shot.width && y + dy < shot.height && ratio(shot.at(x, y), shot.at(x + dx, y + dy)) >= 3);

export async function walk(page, { limit = 160, pixels = true } = {}) {
  const { total, positive } = await mark(page);
  const view = page.viewportSize(); const problems = positive.map((p) => `positive tabindex on .${p}`);
  const order = []; const looks = new Map(); let ended = false;
  await page.evaluate(() => { document.activeElement?.blur?.(); getSelection()?.removeAllRanges();
    // blur() leaves the starting point of Tab at a field that had autofocus; an element that had focus at the top and is gone puts it there.
    const start = document.createElement('span'); start.tabIndex = -1; document.body.prepend(start); start.focus({ preventScroll: true }); start.remove(); scrollTo(0, 0); });
  for (let i = 0; i < Math.min(limit, total + 12); i += 1) {
    await page.keyboard.press('Tab');
    const at = await current(page);
    if (!at) { ended = true; break; }
    if (order.length > 1 && at.stop !== null && order[0].stop === at.stop) { ended = true; break; }
    order.push(at);
    if (at.tag === 'iframe') { problems.push(`iframe in the way: ${at.label}`); break; }
    if (!at.seen) problems.push(`focus hidden (behind a bar or off screen): ${at.label} at ${Math.round(at.box.x)},${Math.round(at.box.y)}${at.cover && `, under ${at.cover}`}`);
    if (!pixels || looks.has(at.look) || !at.seen) continue;
    const pad = 8; const x = Math.max(0, Math.floor(at.box.x) - pad); const y = Math.max(0, Math.floor(at.box.y) - pad);
    const clip = { x, y, width: Math.min(view.width - x, Math.ceil(at.box.width) + pad * 2), height: Math.min(view.height - y, Math.ceil(at.box.height) + pad * 2) };
    if (clip.width < 2 || clip.height < 2) continue;
    const shot = async () => decode(await page.screenshot({ clip, animations: 'disabled', caret: 'hide', scale: 'css' }));
    const on = await shot();
    await page.evaluate(() => { window.qaFocus = document.activeElement; const s = [scrollX, scrollY]; document.activeElement.blur(); scrollTo(...s); });
    const off = await shot();
    await page.evaluate(() => window.qaFocus.isConnected && window.qaFocus.focus({ preventScroll: true, focusVisible: true }));
    let changed = 0; let strong = 0;
    for (let py = 0; py < on.height; py += 1) for (let px = 0; px < on.width; px += 1) {
      const a = on.at(px, py); const b = off.at(px, py);
      if (difference(a, b) > 12) { changed += 1; if (ratio(a, b) >= 3 || beside(on, px, py)) strong += 1; }
    }
    looks.set(at.look, { label: at.label, changed, strong });
    // An indicator as large as half of a 1px line around the control, each pixel with 3:1 against what was there before or against
    // a colour that touches the indicator (WCAG 1.4.11, AA; a white ring around a dark button on a pale photo is visible).
    const need = Math.min(at.need, view.width + view.height);
    if (!changed) problems.push(`no visible focus: ${at.label}`);
    else if (strong < need * 0.75) problems.push(`weak focus (${strong} strong of ${changed} changed pixels, needs about ${Math.round(need)}): ${at.label}`);
  }
  const reached = new Set(order.map((o) => o.stop));
  if (!ended && order.length < limit && order.at(-1)?.tag !== 'iframe') problems.push(`focus never left the page after ${order.length} stops: ${order.slice(-3).map((o) => o.label).join(' -> ')}`);
  const missed = await page.evaluate((done) => [...document.querySelectorAll('[data-qa-stop]')].filter((e) => !e.disabled && !done.includes(e.dataset.qaStop) && e.checkVisibility({ visibilityProperty: true })).map((e) => `${e.localName}.${[...e.classList].slice(0, 2).join('.')} "${(e.getAttribute('aria-label') || e.innerText || '').trim().slice(0, 30)}"`), [...reached]);
  if (ended) problems.push(...missed.map((m) => `not reached with Tab: ${m}`));
  const numbers = order.map((o) => o.stop).filter((s) => s !== null).map(Number);
  numbers.forEach((n, i) => { if (i && n < numbers[i - 1]) problems.push(`order jumps back at ${order.find((o) => Number(o.stop) === n)?.label}`); });
  return { problems, stops: order.length, looks: looks.size, order };
}
