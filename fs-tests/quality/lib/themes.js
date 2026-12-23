// Every installed theme. global-setup.js stops when fs-themes/ holds another one, so a new theme cannot go untested.
/** Checked on every page and state, in both languages at both widths. pulse is what a new store starts with. */
export const FULL = ['aurora', 'mono', 'oasis', 'dukhoon', 'ramz', 'tayya', 'fihris', 'sofra', 'pulse'];
/** Colours, fonts and corners over the same markup as pulse: checked on the pages where a theme can go wrong (KEY_PAGES), Arabic at 390 and English at 1280. */
export const COMPACT = ['lapis', 'metal', 'ink', 'souq', 'cloud'];
export const THEMES = [...FULL, ...COMPACT];
export const KEY_PAGES = ['home', 'home-every-section', 'products', 'product-options', 'cart-customer', 'checkout-customer', 'order-paid', 'account', 'login', 'article'];
/** Whether a check of this page runs for this theme. Budgets, text spacing and the skip link run for every theme and do not ask. */
export const covers = (theme, id, pages = KEY_PAGES) => FULL.includes(theme) || pages.includes(id);
