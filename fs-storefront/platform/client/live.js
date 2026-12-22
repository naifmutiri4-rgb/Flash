// Motion for wide screens. Two things only: the street answers the pointer, and scrolling walks one dashboard through every theme.
// Everything here is undone by gsap.matchMedia() when the window stops being wide or the visitor asks for less motion.
import { SHOPS } from '../media/shops.js';

const BASE = '/assets/fs-storefront/platform';
const root = document.documentElement;
const dark = matchMedia('(prefers-color-scheme: dark)');
const tone = () => root.dataset.fsScheme ?? (dark.matches ? 'dark' : 'light');
const rtl = root.dir === 'rtl';

const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); Object.assign(s, { src, onload: ok, onerror: no }); document.head.append(s); });
const make = (tag, part, props = {}) => { const el = Object.assign(document.createElement(tag), props); if (part) el.dataset.part = part; return el; };

export async function start(query) {
  await script(`${BASE}/vendor/gsap/gsap.min.js`);
  await script(`${BASE}/vendor/gsap/ScrollTrigger.min.js`);
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add(query, () => {
    const off = new AbortController();
    const themes = showcase(gsap, off.signal);
    streetLayers(gsap, off.signal, themes.open);
    return () => { off.abort(); themes.undo(); };
  });
}

/** Swap the still for a slab and eight cut-outs that repeat it exactly, then let each shop move on its own. */
async function streetLayers(gsap, signal, open) {
  const street = document.querySelector('[data-part="street"]');
  const picture = street.querySelector('picture');
  const links = new Map([...street.querySelectorAll('nav a')].map((a) => [a.hash.slice(7), a]));
  const layers = make('div', 'layers', { ariaHidden: 'true' });
  const slab = make('img', '', { alt: '' });
  const shops = SHOPS.map(({ id, box: [x, y, w], size: [width, height] }) => {
    const img = make('img', '', { alt: '', width, height, draggable: false });
    Object.assign(img.style, { left: `${x}%`, top: `${y}%`, width: `${w}%` });
    return { id, img, link: links.get(id), centre: (x + w / 2) / 100, lift: 0 };
  });
  layers.append(slab, ...shops.map((s) => s.img));
  const paint = async () => {
    const t = tone();
    slab.src = `${BASE}/media/shops/slab-${t}.webp`;
    for (const s of shops) s.img.src = `${BASE}/media/shops/${s.id}-${t}.webp`;
    await Promise.all([slab, ...shops.map((s) => s.img)].map((i) => i.decode()));
  };
  try { await paint(); } catch { return; }
  if (signal.aborted) return;
  picture.after(layers);
  picture.dataset.covered = '';
  signal.addEventListener('abort', () => { layers.remove(); delete picture.dataset.covered; });
  const repaint = () => paint().catch(() => {});
  const seen = new MutationObserver(repaint);
  seen.observe(root, { attributeFilter: ['data-fs-scheme'] });
  signal.addEventListener('abort', () => seen.disconnect());
  dark.addEventListener('change', repaint, { signal });

  // The one authored moment: a single wave down the street, in reading order. Nothing waits for it and nothing is hidden before it.
  const images = shops.map((s) => s.img);
  const wave = gsap.timeline({ defaults: { duration: 0.28 } })
    .to(images, { y: -14, ease: 'power2.out', stagger: { each: 0.06, from: rtl ? 'end' : 'start' } }, 0)
    .to(images, { y: 0, ease: 'power2.in', stagger: { each: 0.06, from: rtl ? 'end' : 'start' } }, 0.28);
  if (street.getBoundingClientRect().bottom < 0) wave.progress(1);

  // Afterwards the shops near the pointer rise a little and the nearest one shows which theme it is.
  for (const s of shops) s.to = gsap.quickTo(s.img, 'y', { duration: 0.3, ease: 'power2.out' });
  let nearest = null;
  const raise = (at, width) => {
    let best = null;
    for (const s of shops) {
      const d = at === null ? 1e4 : Math.abs(at - s.centre * width);
      const lift = Math.round(-14 * Math.max(0, 1 - d / 150));
      if (lift !== s.lift) { s.lift = lift; s.to(lift); }
      if (d < 75) best = s;
    }
    if (best === nearest) return;
    if (nearest?.link) delete nearest.link.dataset.near;
    if (best?.link) best.link.dataset.near = '';
    nearest = best;
    layers.dataset.over = best ? 'shop' : '';
  };
  let box = null;
  layers.addEventListener('pointerenter', () => { box = layers.getBoundingClientRect(); }, { signal });
  layers.addEventListener('pointermove', (e) => { box ??= layers.getBoundingClientRect(); if (!wave.isActive()) raise(e.clientX - box.left, box.width); }, { signal, passive: true });
  layers.addEventListener('pointerleave', () => { box = null; raise(null, 1); }, { signal });
  layers.addEventListener('click', () => nearest && open(nearest.id), { signal });
  signal.addEventListener('abort', () => raise(null, 1));
}

/** Turns the list of themes into a rail beside one screen; the scroll position decides which theme is on it. */
function showcase(gsap, signal) {
  const section = document.querySelector('[data-part="themes"]');
  const none = { undo() {}, open: (id) => document.getElementById(`theme-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) };
  const items = [...section?.querySelectorAll('li') ?? []];
  // Rebuilding a section someone is looking at would move it under their eyes.
  const reel = section?.querySelector('[data-part="reel"]');
  if (items.length < 2 || reel.getBoundingClientRect().top < innerHeight) return none;
  const view = section.querySelector('[data-part="view"]');
  const list = view.querySelector('ul');
  const stage = make('div', 'stage');
  const marker = make('span', 'marker');
  const frames = items.map((li) => make('img', '', { width: 1440, height: 900, alt: li.dataset.alt ?? li.querySelector('img').alt, decoding: 'async' }));
  const names = items.map((li, i) => {
    const b = li.querySelector('b');
    const button = make('button', '', { type: 'button', textContent: b.textContent });
    button.addEventListener('click', () => go(i), { signal });
    b.replaceChildren(button);
    return button;
  });
  const fill = () => frames.forEach((f, i) => { const s = items[i].dataset.studio; const src = s ? `${s}${tone()}.webp` : items[i].querySelector('img').src; if (f.getAttribute('src') !== src) f.src = src; });
  // A window that slides up over a picture that slides down by the same amount: a wipe made of transforms only.
  const windows = frames.map((f) => { const w = make('div'); w.append(f); return w; });
  stage.append(...windows);
  list.prepend(marker);
  list.removeAttribute('tabindex');
  view.append(stage);
  section.dataset.live = '';
  reel.style.setProperty('--platform-steps', String(items.length - 1));

  let now = -1;
  const show = (i) => {
    if (i === now) return;
    now = i;
    items.forEach((li, k) => { li.toggleAttribute('data-now', k === i); if (k === i) names[k].setAttribute('aria-current', 'true'); else names[k].removeAttribute('aria-current'); frames[k].ariaHidden = String(k !== i); });
  };
  show(0);

  // Each step holds half its length, then the next theme rises over the last. Scrubbed, never pinned by script: the view is position: sticky.
  const steps = items.length - 1;
  const film = gsap.timeline({ defaults: { duration: 0.5, ease: 'none' },
    scrollTrigger: { trigger: reel, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
    onUpdate: () => show(Math.min(steps, Math.floor(film.time() + 0.25))) });
  for (let i = 1; i <= steps; i += 1) {
    film.fromTo(windows[i], { yPercent: 100 }, { yPercent: 0, immediateRender: true }, i - 0.5);
    film.fromTo(frames[i], { yPercent: -100 }, { yPercent: 0, immediateRender: true }, i - 0.5);
    film.fromTo(marker, { yPercent: (i - 1) * 100 }, { yPercent: i * 100, immediateRender: false }, i - 0.5);
  }
  film.to({}, { duration: 0.5 });
  function go(i) {
    const { start, end } = film.scrollTrigger;
    scrollTo({ top: start + ((end - start) * (i ? i + 0.1 : 0)) / film.duration(), behavior: 'smooth' });
  }

  // The screens are only fetched when the section is near.
  const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { near.disconnect(); fill(); loaded = true; } }, { rootMargin: '100% 0px' });
  let loaded = false;
  near.observe(section);
  const again = () => loaded && fill();
  const seen = new MutationObserver(again);
  seen.observe(root, { attributeFilter: ['data-fs-scheme'] });
  dark.addEventListener('change', again, { signal });
  document.querySelector('[data-part="street"] nav')?.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // opening in a new tab stays the browser's
    const i = items.findIndex((li) => `#${li.id}` === e.target.closest('a')?.hash);
    if (i >= 0) { e.preventDefault(); go(i); names[i].focus({ preventScroll: true }); }
  }, { signal });

  return {
    open: (id) => go(items.findIndex((li) => li.id === `theme-${id}`)),
    undo() {
      near.disconnect(); seen.disconnect(); stage.remove(); marker.remove(); list.tabIndex = 0; delete section.dataset.live;
      items.forEach((li, i) => { li.removeAttribute('data-now'); names[i].replaceWith(names[i].textContent); });
    },
  };
}
