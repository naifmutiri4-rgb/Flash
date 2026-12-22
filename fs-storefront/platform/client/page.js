// Small enough for every visitor. It keeps the hero picture in step with the colour scheme, and asks for the
// motion layer only where it is worth its weight: a wide screen with a mouse, no reduced motion, no data saving.
const root = document.documentElement;
const street = document.querySelector('[data-part="street"]');

/** Same rule as street() in ../index.js. */
function light() {
  const own = root.dataset.fsScheme;
  for (const s of street.querySelectorAll('source')) {
    const { scheme, wide } = s.dataset;
    s.media = own && own !== scheme ? 'not all' : [!own && `(prefers-color-scheme: ${scheme})`, wide !== undefined && '(min-width: 48rem)'].filter(Boolean).join(' and ') || 'all';
  }
}

if (street) {
  new MutationObserver(light).observe(root, { attributeFilter: ['data-fs-scheme'] });
  const roomy = matchMedia('(min-width: 64rem) and (min-height: 38rem) and (hover: hover) and (prefers-reduced-motion: no-preference)');
  const net = navigator.connection;
  const spare = !net?.saveData && !/2g|3g/.test(net?.effectiveType ?? '') && (navigator.hardwareConcurrency ?? 4) > 2 && (navigator.deviceMemory ?? 4) > 2;
  let asked = false;
  const start = () => {
    if (asked || !spare || !roomy.matches) return;
    asked = true;
    const go = () => import('./live.js').then((m) => m.start(roomy.media)).catch(() => { /* the page is complete without it */ });
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 300);
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  roomy.addEventListener('change', start);
}
