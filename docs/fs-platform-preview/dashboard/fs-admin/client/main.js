import { h, replace } from './core/dom.js';
import { app, leave, storeUrl } from './core/app.js';
import { createApi } from './core/api.js';
import { createRouter } from './core/router.js';
import { t, tOr, loadLang, rememberLang, getLang } from './core/i18n.js';
import { icon } from './core/icons.js';
import { button, errorState, linkButton, page } from './core/ui.js';
import { can, homeFor, isPlatform, mayOpen } from './core/permissions.js';
import { schemeSwitch } from './components/scheme-switch.js';
import { closeAllModals, confirmLeave } from './core/overlay.js';
import { hints } from './core/hint.js';
import { askPassword, changePassword } from './components/password.js';
import { routes } from './routes.js';

const NAV = [
  ['', ['dashboard', 'orders', 'products', 'categories', 'customers', 'messages']], ['marketing', ['coupons', 'subscribers', 'reviews', 'automation']],
  ['design', ['themes', 'pages', 'blog']], ['setup', ['payments', 'shipping', 'domains', 'members', 'settings', 'audit']]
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
  main.inert = open; // the menu covers the page
  if (open) sidebar.querySelector('a')?.focus();
}
// On a wide window the menu is part of the page, so nothing may stay covered.
window.matchMedia('(min-width: 1100px)').addEventListener('change', () => { if (sidebar?.dataset.open === 'true') menu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sidebar?.dataset.open === 'true') { menu(false); menuBtn.focus(); } });
document.addEventListener('click', (e) => { if (sidebar?.dataset.open === 'true' && !sidebar.contains(e.target) && !menuBtn.contains(e.target)) menu(false); });

function drawNav(area, path) {
  const link = (href, label, ic, on) => h('a', { class: 'fs-admin-sidebar__link', href, 'aria-current': on ? 'page' : null }, icon(ic), h('span', null, label));
  const inStore = Boolean(app.store) && path.startsWith('/s/');
  const who = app.session.user.name || app.session.user.email || ''; const initial = who.trim().slice(0, 1).toUpperCase(); const role = tOr(`role.${inStore ? app.store.role : app.session.user.platformRole}`, '');
  const scrolled = sidebar.querySelector('.fs-admin-sidebar__links')?.scrollTop ?? 0;
  const links = h('div', { class: 'fs-admin-sidebar__links' },
    inStore && NAV.map(([group, areas]) => {
      const show = areas.filter((a) => can(app.store, a));
      return show.length > 0 && h('div', { class: 'fs-admin-sidebar__group' }, group && h('p', { class: 'fs-admin-sidebar__title' }, t(`nav.${group}`)), show.map((a) => link(storeUrl(a === 'dashboard' ? '' : a), t(`nav.${a}`), a, a === area)));
    }),
    isPlatform(app.session) && h('div', { class: 'fs-admin-sidebar__group' }, h('p', { class: 'fs-admin-sidebar__title' }, t('nav.platform')),
      link('/stores', t('nav.stores'), 'store', path === '/stores'), link('/performance', t('nav.performance'), 'trend', path === '/performance'), link('/platform/payments', t('nav.platformPayments'), 'payments', path === '/platform/payments'), link('/platform/reviews', t('nav.themeReviews'), 'review', path === '/platform/reviews'), link('/platform/guard-log', t('nav.guardLog'), 'guard', path === '/platform/guard-log')));
  replace(sidebar,
    h('a', { class: 'fs-admin-sidebar__store', href: '/stores', title: t('stores.switch') }, h('span', { class: 'fs-admin-sidebar__mark', 'aria-hidden': 'true' }, (inStore ? app.store.name : 'FS').slice(0, 1).toUpperCase()),
      h('span', { class: 'fs-admin-sidebar__store-text' }, h('strong', null, inStore ? app.store.name : t('app.name')), h('span', null, t('stores.switch'))), icon('swap')),
    links,
    document.documentElement.dataset.fsFont === 'licensed' && h('p', { class: 'fs-admin-sidebar__credit' }, t('app.fontCredit')),
    // The top bar has no room for the name on a phone, so the menu carries it there.
    h('p', { class: 'fs-admin-sidebar__me' }, h('span', { class: 'fs-admin-topbar__face', 'aria-hidden': 'true' }, initial), h('span', { class: 'fs-admin-sidebar__store-text' }, h('strong', null, who), h('span', null, role)),
      button(t('password.change'), { icon: 'key', iconOnly: true, kind: 'quiet', onClick: () => { changePassword(); } })));
  const other = getLang() === 'ar' ? 'en' : 'ar';
  const shop = inStore && app.store.slug && h('a', { class: 'fs-admin-app__button fs-admin-app__button--quiet fs-admin-topbar__shop', href: storefrontUrl(), target: '_blank', rel: 'noopener' }, icon('external'), h('span', null, t('nav.viewStore')));
  replace(topbar, menuBtn, h('span', { class: 'fs-admin-topbar__where' }, inStore ? app.store.name : t('app.name')), h('div', { class: 'fs-admin-topbar__actions' }, shop,
    button(other === 'ar' ? 'العربية' : 'English', { kind: 'quiet', lang: other, onClick: () => switchLang(other) }), schemeSwitch(),
    h('span', { class: 'fs-admin-topbar__user' }, h('span', { class: 'fs-admin-topbar__face', 'aria-hidden': 'true' }, initial), h('span', { class: 'fs-admin-topbar__name' }, who), h('span', { class: 'fs-admin-topbar__role' }, role)),
    button(t('auth.logout'), { icon: 'logout', iconOnly: true, kind: 'quiet', onClick: () => logout() })));
  // The links scroll on their own between the store and the name; the open screen's link starts in view.
  links.scrollTop = scrolled;
  requestAnimationFrame(() => { const on = links.querySelector('[aria-current]'); if (on) links.scrollTop = Math.max(links.scrollTop, on.offsetTop + on.offsetHeight + 8 - links.clientHeight); });
}
/** admin.<root>:port -> <slug>.<root>:port, keeping scheme and port. */
export function storefrontUrl(path = '/') { return `${FSB}store.html`; return `${demoLocation.protocol}//${app.store.slug}.${demoLocation.host.replace(/^admin\./, '')}${path}`; }

async function switchLang(code) {
  if (app.router.dirty() && !(await confirmLeave())) return;
  rememberLang(code); await loadLang(code);
  document.querySelector('.fs-admin-app__skip').textContent = t('app.skip');
  sidebar = null; app.router.refresh();
}
app.switchLang = switchLang;
/** `stay` keeps the current page: an invitation opened under another account. */
async function logout({ stay = false } = {}) {
  if (app.router.dirty() && !(await confirmLeave())) return;
  if (stay) { await app.api.post('auth/logout'); await loadSession(); return; }
  await app.api.post('auth/logout').catch(() => {});
  app.session = null; app.store = null; sidebar = null;
  app.router.setGuard(null); app.router.go('/login');
}

app.logout = logout;

let turn = 0;
async function onRoute(route, params, query) {
  const mine = ++turn;
  leave(); closeAllModals();
  if (!app.session && !route?.public) return app.router.go(`/login?next=${encodeURIComponent(demoLocation.pathname + demoLocation.search)}`, { replace: true });
  if (route?.public) {
    if (app.session && !route.any) return app.router.go('/', { replace: true });
    const screen = route.screen || await route.load();
    if (mine !== turn) return undefined;
    sidebar = null; root.dataset.fsState = 'ready';
    const el = screen(query);
    const toasts = root.querySelector('.fs-admin-app__toasts') || h('div', { class: 'fs-admin-app__toasts', role: 'status', 'aria-live': 'polite' });
    document.title = t(route.any ? 'invite.title' : 'auth.title');
    replace(root, h('main', { class: 'fs-admin-app__login', id: 'fs-admin-main', tabindex: '-1' }, el), toasts);
    return matchMedia('(pointer: fine)').matches ? el.querySelector('input')?.focus() : undefined; // on a phone this would open the keyboard over the page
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
      if (!(await openStore(params.sid))) return show(message('noAccess'), 'none');
      if (mine !== turn) return undefined;
      if (route.area === 'dashboard' && !can(app.store, 'dashboard')) return app.router.go(storeUrl(homeFor(app.store)), { replace: true });
    }
    if (!route) return show(message('notFound'), 'none');
    if (!mayOpen(route, app.session, app.store)) return show(message('noAccess'), 'none');
    drawNav(route.area?.split('.')[0], demoLocation.pathname); // the menu follows at once, before the screen's own file arrives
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
    drawNav(area?.split('.')[0], demoLocation.pathname);
    main.classList.toggle('fs-admin-main--wide', Boolean(wide));
    replace(main, el);
    const title = main.querySelector('.fs-admin-main__title');
    document.title = [title?.textContent, app.store?.name && demoLocation.pathname.startsWith('/s/') ? app.store.name : t('app.name')].filter(Boolean).join(' — ');
    scrollTo(0, 0);
    if (!first) (title || main).focus({ preventScroll: true });
  }
}
const message = (kind) => page({ title: t(`state.${kind}Title`) }, h('div', { class: 'fs-admin-main__state' }, h('p', { class: 'fs-admin-main__state-text' }, t(`state.${kind}Text`)), linkButton(t('nav.stores'), '/stores')));

async function start() {
  await loadLang(document.documentElement.lang === 'en' ? 'en' : 'ar');
  app.api = createApi({ fetchImpl: globalThis.demoFetch, onPasswordRequired: askPassword, onUnauthorized: () => { if (!app.session) return; app.session = null; sidebar = null; app.router.setGuard(null); app.router.go(`/login?next=${encodeURIComponent(demoLocation.pathname + demoLocation.search)}&expired=1`); } });
  app.router = createRouter({ routes, onRoute });
  await loadSession();
  hints(root);
  app.router.start();
}
start().catch((e) => {
  console.error(e);
  root.dataset.fsState = 'error';
  const ar = document.documentElement.lang !== 'en';
  replace(root, h('div', { class: 'fs-admin-app__boot', role: 'alert' }, h('p', null, ar ? 'تعذر فتح لوحة الإدارة. تحقق من اتصالك ثم أعد المحاولة.' : 'The admin could not open. Check your connection and try again.'),
    h('button', { type: 'button', class: 'fs-admin-app__button fs-admin-app__button--primary', on: { click: () => demoLocation.reload() } }, ar ? 'إعادة المحاولة' : 'Try again')));
});
