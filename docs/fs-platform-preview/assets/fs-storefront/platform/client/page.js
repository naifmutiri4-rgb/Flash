// Small enough for every visitor: it keeps the dashboard pictures in step with the colour scheme, and closes the phone menu. The page is complete without it.
const root = document.documentElement;

/** Same rule as screen() in ../index.js. */
function repaint() {
  const own = root.dataset.fsScheme;
  for (const s of document.querySelectorAll('source[data-dark]')) s.media = own ? (own === 'dark' ? 'all' : 'not all') : '(prefers-color-scheme: dark)';
}
new MutationObserver(repaint).observe(root, { attributeFilter: ['data-fs-scheme'] });

// The phone menu is a plain <details>. With a script it also closes after a choice, on Escape and on a tap elsewhere.
const menu = document.querySelector('[data-part="top-menu"]');
if (menu) {
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  addEventListener('pointerdown', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
}
