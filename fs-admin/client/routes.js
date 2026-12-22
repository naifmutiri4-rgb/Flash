// Every address of the dashboard and who may open it. Each route names one rule: `public`, `signedIn`, `platform` or a store `area`.
// A route that names none is refused (mayOpen in core/permissions.js), so forgetting the rule never opens a screen.
import { loginScreen } from './screens/login.js';
import { inviteScreen } from './screens/invite.js';
import { storesScreen, createStoreScreen } from './screens/stores.js';

/** `load` keeps the first download small: each area is fetched when it is first opened. */
const S = (path, area, load, extra = {}) => ({ path: `/s/:sid${path}`, area, load, ...extra });
export const routes = [
  { path: '/login', screen: loginScreen, public: true }, { path: '/invite', screen: inviteScreen, public: true, any: true }, { path: '/', signedIn: true, screen: null },
  { path: '/stores', signedIn: true, screen: storesScreen }, { path: '/stores/new', platform: true, screen: createStoreScreen },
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
  S('/automation', 'automation', () => import('./screens/automation.js').then((m) => m.automationScreen)),
  S('/audit', 'audit', () => import('./screens/store-admin.js').then((m) => m.auditScreen)),
  S('/settings', 'settings', () => import('./screens/settings.js').then((m) => m.settingsScreen)),
  S('/themes', 'themes', () => import('./theme/studio.js').then((m) => m.studioScreen)),
  S('/themes/:cid', 'themes.write', () => import('./theme/customizer.js').then((m) => m.customizerScreen), { wide: true })
];
