// Browser entry. Core and custom own their behaviours; this file wires them and adds page-level enhancements.
import * as core from '../../fs-core/index.js';
import { initCore } from '../../fs-core/client/index.js';
import { createFs } from '../../fs-core/fs-sdk.js';
import { loadTheme, readPageData } from '../../fs-core/fs-theme-loader.js';
import { initCustom } from '../../fs-custom/client/index.js';
import { pageSkeleton } from '../../fs-custom/loading/skeletons.js';
import { DICTIONARIES, createContext } from './context.js';
import { initPreview } from './preview.js';
import { initWishlistState } from './wishlist-state.js';

async function dictionariesFor(data) {
  const load = (locale) => Promise.all(DICTIONARIES(locale).map(async (file) => {
    const res = await fetch(`${data.config.assetBase}/${file}`);
    if (!res.ok) throw new Error(`Dictionary ${file}: ${res.status}`);
    return res.json();
  }));
  return load(data.uiLocale);
}

async function start() {
  const data = readPageData();
  const root = document.getElementById('fs-app');
  if (!data || !root) return;
  const fs = createFs(data.config);
  // Custom sections are drawn by the server and only wired here, so of fs-custom's components the browser gets the one it draws itself.
  const components = { ...core, pageSkeleton };
  const { locale, currency, csrf, preview } = data.config;
  const ctx = createContext({
    locale, currency, csrf, preview, previewToken: data.previewToken, store: data.store, theme: data.theme, customer: data.customer, components,
    dictionaries: await dictionariesFor(data),
    onError: (error, info) => fs.event.emit('fs:error', { source: 'storefront', error, ...info }),
  });
  ctx.client = true;
  ctx.outline = data.outline;
  if (data.theme) loadTheme({ fs, data });
  if (preview) initPreview(root, { token: data.previewToken });
  initWishlistState(root, { fs, ids: data.wishlistIds });
  initCustom({ fs, root, ctx });
  initCore({ fs, root, components, ctx, cart: data.cart });
  // Dynamic state for tests and merchant-side debugging; carries no secrets beyond what #fs-data already holds.
  document.documentElement.dataset.fsReady = 'true';
}

start().catch((error) => {
  // The page is fully server-rendered, so it stays readable; interactions are what is lost.
  console.error('[fs] storefront failed to start', error);
});
