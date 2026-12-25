// Navigation hints only. The server enforces every one of these again.
// Areas of this dashboard -> server permissions (fs-server/services/rbac.js). One of the listed names is enough.
// `store.permissions` is already the union of the membership and the platform role, so one account can hold both.
const AREAS = {
  dashboard: ['stats:read'], orders: ['orders:read'], customers: ['customers:read'], subscribers: ['newsletter:read'], messages: ['messages:read'], coupons: ['coupons:read'], shipping: ['shipping:read'], payments: ['payments:read'],
  reviews: ['reviews:read'], domains: ['domains:read'], members: ['members:read', 'members:invite'], audit: ['audit:read'], automation: ['automation:read'], 'automation.write': ['automation:write'], themes: ['themes:read'],
  // These screens are editors: people who may only read the data (designers choosing products for a section) do not get them.
  products: ['products:write'], categories: ['categories:write'], pages: ['pages:write'], blog: ['blog:write'],
  // Every role may read settings, but only those who run the store or the platform have a use for the screen.
  settings: ['settings:write', 'audit:read'],
  'members.read': ['members:read'], 'members.invite': ['members:invite'], 'members.write': ['members:write'],
  'subscribers.write': ['newsletter:write'], 'messages.write': ['messages:write'],
  'settings.write': ['settings:write'], 'orders.write': ['orders:write'], 'orders.refund': ['orders:refund'], 'orders.payment': ['orders:payment'], 'customers.credit': ['customers:credit'],
  code: ['code:read'], 'code.write': ['code:write'],
  'themes.write': ['themes:write'], 'themes.publish': ['themes:publish']
};
export function can(store, area) { return (AREAS[area] || []).some((p) => store?.permissions?.includes(p)); }
export const homeFor = (store) => ['dashboard', 'orders', 'settings', 'themes'].find((a) => can(store, a))?.replace('dashboard', '') ?? 'themes';
export const isPlatform = (session) => session?.user?.platformRole === 'platform_owner';
/** One owner runs the whole platform (server setting FS_PLATFORM_MODE). Anything unknown counts as the stricter open mode. */
export const isPrivate = (session) => session?.platformMode === 'private';
/** The one gate in front of every screen. A route without a rule is refused, never opened. */
export function mayOpen(route, session, store) {
  if (route.public) return true;
  if (!session?.user) return false;
  if (route.platform) return isPlatform(session);
  if (route.area) return can(store, route.area);
  return route.signedIn === true;
}
