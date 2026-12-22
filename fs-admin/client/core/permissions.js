// Navigation hints only. The server enforces every one of these again.
const AREAS = {
  merchant: ['dashboard', 'products', 'categories', 'orders', 'orders.write', 'orders.refund', 'customers', 'coupons', 'shipping', 'payments', 'reviews', 'pages', 'domains', 'members', 'settings', 'audit', 'settings.write', 'customers.credit', 'themes', 'themes.write', 'themes.publish'],
  designer: ['themes', 'themes.write', 'themes.publish', 'pages'],
  support: ['orders', 'orders.write', 'customers'],
  // The platform team looks after stores and themes; it reads a store but never changes its catalogue, orders or money.
  platform_owner: ['settings', 'audit', 'themes']
};
export function can(role, area) { return (AREAS[role] || []).includes(area); }
export const homeFor = (role) => (can(role, 'dashboard') ? '' : can(role, 'orders') ? 'orders' : can(role, 'settings') ? 'settings' : 'themes');
export const isPlatform = (session) => session?.user?.platformRole === 'platform_owner';
