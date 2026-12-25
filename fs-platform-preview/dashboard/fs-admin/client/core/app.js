/** Shared runtime context, filled in by main.js: session, store, api, router. */
export const app = { session: null, store: null, api: null, router: null, currency: 'SAR', locales: ['ar', 'en'], cleanup: [] };
/** Path inside the current store, in the UI and in the API. */
export const storeUrl = (path = '') => `/s/${encodeURIComponent(app.store.id)}${path ? `/${path}` : ''}`;
export const sp = (path) => `stores/${encodeURIComponent(app.store.id)}/${path}`;
export const seg = encodeURIComponent;
/** Runs when the current screen is left. */
export const onLeave = (fn) => app.cleanup.push(fn);
export function leave() { for (const fn of app.cleanup.splice(0)) { try { fn(); } catch (e) { console.error(e); } } }
