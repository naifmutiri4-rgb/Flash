import { h, replace } from './core/dom.js';
import { app, leave, storeUrl } from './core/app.js';
import { createApi } from './core/api.js';
import { createRouter } from './core/router.js';
import { t, tOr, loadLang, rememberLang, getLang } from './core/i18n.js';
import { icon } from './core/icons.js';
import { button, emptyState, errorState, linkButton, page } from './core/ui.js';
import { can, homeFor, isPlatform } from './core/permissions.js';
import { closeAllModals, confirmLeave } from './core/overlay.js';
import { loginScreen, inviteScreen } from './screens/login.js';
import { storesScreen, createStoreScreen } from './screens/stores.js';

/** `load` keeps the first download small: each area is fetched when it is first opened. */
const S = (path, area, load, extra = {}) => ({ path: `/s/:sid${path}`, area, load, ...extra });
const routes = [
  { path: '/login', screen: loginScreen, public: true }, { path: '/invite', screen: inviteScreen, public: true, any: true }, { path: '/', screen: null }, { path: '/stores', screen: storesScreen }, { path: '/stores/new', screen: createStoreScreen },
  { path: '/platform/reviews', platform: true, load: () => import('./screens/platform.js').then((m) => m.themeReviewScreen) },
  { path: '/platform/guard-log', platform: true, load: () => import('./screens/platform.js').then((m) => m.guardLogScreen) },
  S('', 'dashboard', () => import('./screens/dashboard.js').then((m) => m.dashboardScreen)),
  S('/products', 'products', () => import('./screens/products.js').then((m) => m.productsScreen)),
  S('/products/new', 'products', () => import('./screens/product-edit.js').then((m) => m.productCreateScreen)),
  S('/products/:pid', 'products', () => import('./screens/product-edit.js').then((m) => m.productEditScreen)),
  S('/categories', 'categories', () => import('./screens/catalog.js').then((m) => m.categoriesScreen)),
  S('/orders', 'orders', () => import('./screens/orders.js').then((m) => m.ordersScreen)),
  S('/orders/:number', 'orders', () => import('./screens/orders.js').then((m) => m.orderScreen)),
  S('/customers', 'customers', () => import('./screens/customers.js').then((m) => m.customersScreen)),
  S('/coupons', 'coupons', () => import('./screens/coupons.js').then((m) => m.couponsScreen)),
  S('/shipping', 'shipping', () => import('./screens/shipping.js').then((m) => m.shippingScreen)),
  S('/payments', 'payments', () => import('./screens/payments.js').then((m) => m.paymentsScreen)),
  S('/reviews', 'reviews', () => import('./screens/catalog.js').then((m) => m.reviewsScreen)),
  S('/pages', 'pages', () => import('./screens/pages.js').then((m) => m.pagesScreen)),
  S('/pages/:pid', 'pages', () => import('./screens/pages.js').then((m) => m.pageEditScreen)),
  S('/domains', 'domains', () => import('./screens/store-admin.js').then((m) => m.domainsScreen)),
  S('/members', 'members', () => import('./screens/store-admin.js').then((m) => m.membersScreen)),
  S('/audit', 'audit', () => import('./screens/store-admin.js').then((m) => m.auditScreen)),
  S('/settings', 'settings', () => import('./screens/settings.js').then((m) => m.settingsScreen)),
  S('/themes', 'themes', () => import('./theme/studio.js').then((m) => m.studioScreen)),
  S('/themes/:cid', 'themes.write', () => import('./theme/customizer.js').then((m) => m.customizerScreen), { wide: true })
];
const NAV = [
  ['', ['dashboard']], ['sell', ['orders', 'products', 'categories', 'customers', 'reviews', 'coupons']],
  ['design', ['themes', 'pages']], ['setup', ['shipping', 'payments', 'domains', 'members', 'settings', 'audit']]
];
const root = document.getElementById('fs-admin-app');
let sidebar; let topbar; let main; let menuBtn;

async function loadSession() {
  try {
    const s = await app.api.get('session');
    app.session = s?.user ? s : null;
    app.api.setCsrf(s?.csrf);
  } catch (e) { if (e.status !== 401) throw e; app.session = null; }
}
app.reloadSession = loadSession;

async function openStore(id) {
  const known = app.session.stores?.find((s) => s.id === id);
  if (!known && !isPlatform(app.session)) return false;
  if (app.store?.id !== id) {
    app.store = { id, slug: known?.slug, name: known?.name || '', role: known?.role || 'platform_owner', permissions: known?.permissions || app.session.platformPermissions || [] };
    app.locales = ['ar', 'en']; app.defaultLocale = 'ar'; app.currency = 'SAR'; app.settings = null;
    // Currency and languages drive every money and text field, so they load before the first screen.
    await app.refreshStore();
  }
  return true;
}
app.refreshStore = async () => {
  try {
    const s = await app.api.get(`stores/${encodeURIComponent(app.store.id)}/settings`);
    app.settings = s;
    app.locales = s.locales?.length ? s.locales : ['ar', 'en'];
    app.defaultLocale = s.defaultLocale || app.locales[0];
    app.currency = s.baseCurrency || 'SAR';
    app.store.name = s.name || app.store.name; app.store.slug = s.slug || app.store.slug;
  } catch (e) {
    // Designers and support may not be allowed to read settings; the list entry can still carry the basics.
    const known = app.session.stores?.find((x) => x.id === app.store.id);
    if (known?.baseCurrency) app.currency = known.baseCurrency;
    if (known?.locales?.length) { app.locales = known.locales; app.defaultLocale = known.defaultLocale || known.locales[0]; }
    if (e.status !== 403) throw e;
  }
};

function shell() {
  sidebar = h('nav', { class: 'fs-admin-sidebar', id: 'fs-admin-sidebar', 'aria-label': t('nav.label') });
  menuBtn = button(t('nav.menu'), { icon: 'menu', iconOnly: true, kind: 'quiet', 'aria-expanded': 'false', 'aria-controls': 'fs-admin-sidebar', onClick: () => { menu(sidebar.dataset.open !== 'true'); } });
  menuBtn.classList.add('fs-admin-topbar__menu');
  topbar = h('header', { class: 'fs-admin-topbar' });
  main = h('main', { class: 'fs-admin-main', id: 'fs-admin-main', tabindex: '-1' });
  root.dataset.fsState = 'ready';
  replace(root, sidebar, h('div', { class: 'fs-admin-app__column' }, topbar, main), h('div', { class: 'fs-admin-app__toasts', role: 'status', 'aria-live': 'polite' }));
}
function menu(open) {
  sidebar.dataset.open = String(open); menuBtn.setAttribute('aria-expanded', String(open));
  if (open) sidebar.querySelector('a')?.focus();
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sidebar?.dataset.open === 'true') { menu(false); menuBtn.focus(); } });
document.addEventListener('click', (e) => { if (sidebar?.dataset.open === 'true' && !sidebar.contains(e.target) && !menuBtn.contains(e.target)) menu(false); });

function drawNav(area, path) {
  const link = (href, label, ic, on) => h('a', { class: 'fs-admin-sidebar__link', href, 'aria-current': on ? 'page' : null }, icon(ic), h('span', null, label));
  const inStore = Boolean(app.store) && path.startsWith('/s/');
  replace(sidebar,
    h('a', { class: 'fs-admin-sidebar__store', href: '/stores', title: t('stores.switch') }, h('span', { class: 'fs-admin-sidebar__mark', 'aria-hidden': 'true' }, (inStore ? app.store.name : 'FS').slice(0, 1).toUpperCase()),
      h('span', { class: 'fs-admin-sidebar__store-text' }, h('strong', null, inStore ? app.store.name : t('app.name')), h('span', null, t('stores.switch')))),
    inStore && NAV.map(([group, areas]) => {
      const show = areas.filter((a) => can(app.store, a));
      return show.length > 0 && h('div', { class: 'fs-admin-sidebar__group' }, group && h('p', { class: 'fs-admin-sidebar__title' }, t(`nav.${group}`)), show.map((a) => link(storeUrl(a === 'dashboard' ? '' : a), t(`nav.${a}`), a, a === area)));
    }),
    isPlatform(app.session) && h('div', { class: 'fs-admin-sidebar__group' }, h('p', { class: 'fs-admin-sidebar__title' }, t('nav.platform')),
      link('/stores', t('nav.stores'), 'store', path === '/stores'), link('/platform/reviews', t('nav.themeReviews'), 'review', path === '/platform/reviews'), link('/platform/guard-log', t('nav.guardLog'), 'guard', path === '/platform/guard-log')));
  const other = getLang() === 'ar' ? 'en' : 'ar';
  const shop = inStore && app.store.slug && h('a', { class: 'fs-admin-app__button fs-admin-app__button--quiet fs-admin-topbar__shop', href: storefrontUrl(), target: '_blank', rel: 'noopener' }, icon('external'), h('span', null, t('nav.viewStore')));
  replace(topbar, menuBtn, h('span', { class: 'fs-admin-topbar__where' }, inStore ? app.store.name : t('app.name')), h('div', { class: 'fs-admin-topbar__actions' }, shop,
    button(other === 'ar' ? 'العربية' : 'English', { kind: 'quiet', lang: other, onClick: () => switchLang(other) }),
    h('span', { class: 'fs-admin-topbar__user' }, h('span', null, app.session.user.name || app.session.user.email), h('span', { class: 'fs-admin-topbar__role' }, tOr(`role.${inStore ? app.store.role : app.session.user.platformRole}`, ''))),
    button(t('auth.logout'), { icon: 'logout', iconOnly: true, kind: 'quiet', onClick: () => logout() })));
}
/** admin.<root>:port -> <slug>.<root>:port, keeping scheme and port. */
export function storefrontUrl(path = '/') { return `${location.protocol}//${app.store.slug}.${location.host.replace(/^admin\./, '')}${path}`; }

async function switchLang(code) {
  if (app.router.dirty() && !(await confirmLeave())) return;
  rememberLang(code); await loadLang(code);
  document.querySelector('.fs-admin-app__skip').textContent = t('app.skip');
  sidebar = null; app.router.refresh();
}
app.switchLang = switchLang;
async function logout() {
  if (app.router.dirty() && !(await confirmLeave())) return;
  await app.api.post('auth/logout').catch(() => {});
  app.session = null; app.store = null; sidebar = null;
  app.router.setGuard(null); app.router.go('/login');
}

let turn = 0;
async function onRoute(route, params, query) {
  const mine = ++turn;
  leave(); closeAllModals();
  if (!app.session && !route?.public) return app.router.go(`/login?next=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
  if (route?.public) {
    if (app.session && !route.any) return app.router.go('/', { replace: true });
    sidebar = null; root.dataset.fsState = 'ready';
    const el = route.screen(query);
    const toasts = root.querySelector('.fs-admin-app__toasts') || h('div', { class: 'fs-admin-app__toasts', role: 'status', 'aria-live': 'polite' });
    document.title = t(route.any ? 'invite.title' : 'auth.title');
    replace(root, h('main', { class: 'fs-admin-app__login', id: 'fs-admin-main', tabindex: '-1' }, el), toasts);
    return el.querySelector('input')?.focus();
  }
  if (route?.path === '/') {
    const stores = app.session.stores || [];
    // First visit of a new merchant: open the product form of the type chosen when the store was created.
    const own = /^[a-z]+$/.test(query.start || '') && stores.find((x) => x.role === 'merchant');
    if (own) return app.router.go(`/s/${own.id}/products/new?type=${query.start}`, { replace: true });
    return app.router.go(stores.length === 1 ? `/s/${stores[0].id}${homeFor(stores[0]) && `/${homeFor(stores[0])}`}` : '/stores', { replace: true });
  }
  const first = !sidebar;
  if (first) shell();
  menu(false);
  try {
    if (params.sid) {
      if (!(await openStore(params.sid))) return show(message(t('error.FORBIDDEN')), 'none');
      if (mine !== turn) return undefined;
      if (route.area === 'dashboard' && !can(app.store, 'dashboard')) return app.router.go(storeUrl(homeFor(app.store)), { replace: true });
    }
    if (!route) return show(message(t('error.NOT_FOUND')), 'none');
    if ((route.area && !can(app.store, route.area)) || (route.platform && !isPlatform(app.session))) return show(message(t('error.FORBIDDEN')), 'none');
    const screen = route.screen || await route.load();
    if (mine !== turn) return undefined;
    show(screen(params, query), route.area, route.wide);
  } catch (e) {
    if (mine !== turn) return undefined;
    if (e.status === undefined) console.error(e);
    show(page({ title: t('state.errorTitle') }, errorState(e, () => app.router.refresh())), 'none');
  }
  return undefined;
  function show(el, area, wide) {
    drawNav(area?.split('.')[0], location.pathname);
    main.classList.toggle('fs-admin-main--wide', Boolean(wide));
    replace(main, el);
    const title = main.querySelector('.fs-admin-main__title');
    document.title = [title?.textContent, app.store?.name && location.pathname.startsWith('/s/') ? app.store.name : t('app.name')].filter(Boolean).join(' — ');
    scrollTo(0, 0);
    if (!first) (title || main).focus({ preventScroll: true });
  }
}
const message = (text) => page({ title: text }, emptyState(text, t('state.goBack'), linkButton(t('nav.stores'), '/stores')));

async function start() {
  await loadLang(document.documentElement.lang === 'en' ? 'en' : 'ar');
  app.api = createApi({ onUnauthorized: () => { if (!app.session) return; app.session = null; sidebar = null; app.router.setGuard(null); app.router.go(`/login?next=${encodeURIComponent(location.pathname + location.search)}&expired=1`); } });
  app.router = createRouter({ routes, onRoute });
  await loadSession();
  app.router.start();
}
start().catch((e) => {
  console.error(e);
  root.dataset.fsState = 'error';
  const ar = document.documentElement.lang !== 'en';
  replace(root, h('div', { class: 'fs-admin-app__boot', role: 'alert' }, h('p', null, ar ? 'تعذر فتح لوحة الإدارة. تحقق من اتصالك ثم أعد المحاولة.' : 'The admin could not open. Check your connection and try again.'),
    h('button', { type: 'button', class: 'fs-admin-app__button fs-admin-app__button--primary', on: { click: () => location.reload() } }, ar ? 'إعادة المحاولة' : 'Try again')));
});
