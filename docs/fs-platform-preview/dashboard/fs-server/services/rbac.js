// Table-driven, deny by default. A route without a permission does not start; a permission missing here is granted to nobody.
export const PERMISSIONS = {
  // tenant permissions -> store roles
  'settings:read': ['merchant', 'designer', 'support', 'platform_owner'], 'settings:write': ['merchant'],
  'products:read': ['merchant', 'designer'], 'products:write': ['merchant'],
  'categories:read': ['merchant', 'designer'], 'categories:write': ['merchant'],
  'coupons:read': ['merchant'], 'coupons:write': ['merchant'],
  'shipping:read': ['merchant'], 'shipping:write': ['merchant'],
  'members:read': ['merchant'], 'members:write': ['merchant'],
  'members:invite': ['merchant', 'platform_owner'],   // the owner only while a store has no merchant; the database checks that
  'domains:read': ['merchant'], 'domains:write': ['merchant'],
  'customers:read': ['merchant', 'support'], 'customers:credit': ['merchant'],
  'pages:read': ['merchant', 'designer'], 'pages:write': ['merchant', 'designer'],
  'blog:read': ['merchant', 'designer'], 'blog:write': ['merchant', 'designer'],
  'booking:read': ['merchant'], 'booking:write': ['merchant'],
  'reviews:read': ['merchant'], 'reviews:write': ['merchant'],
  'orders:read': ['merchant', 'support'], 'orders:write': ['merchant', 'support'], 'orders:refund': ['merchant'], 'orders:payment': ['merchant'],
  'payments:read': ['merchant'], 'payments:write': ['merchant'],
  'stats:read': ['merchant'], 'audit:read': ['merchant', 'platform_owner'],
  'automation:read': ['merchant'], 'automation:write': ['merchant'],
  'newsletter:read': ['merchant'], 'newsletter:write': ['merchant'],
  'messages:read': ['merchant', 'support'], 'messages:write': ['merchant', 'support'],
  'uploads:write': ['merchant', 'designer'], 'uploads:read': ['merchant', 'designer'],
  'themes:read': ['merchant', 'designer', 'platform_owner'], 'themes:write': ['merchant', 'designer'], 'themes:publish': ['merchant', 'designer'], 'themes:upload': ['merchant', 'designer'],
  // The store's own script runs in every shopper's browser, next to their account. Merchants may read it; only the platform owner,
  // and only in a store they are the merchant of (`member` on the route), may change it.
  'code:read': ['merchant'], 'code:write': ['platform_owner'],
  // platform permissions
  'platform:stores': ['platform_owner'], 'platform:reviews': ['platform_owner'], 'platform:payments': ['platform_owner'],
  // any signed-in user; the service narrows further (own stores, own packages)
  'any': ['merchant', 'designer', 'support', 'platform_owner', 'user'],
};
/** Everything a person may do in one store: their membership plus their platform role. For the dashboard; each route still checks for itself. */
export const permissionsOf = (...roles) => Object.keys(PERMISSIONS).filter((p) => p !== 'any' && roles.some((r) => allowed(p, r)));
export const allowed = (permission, role) => Boolean(role && Object.hasOwn(PERMISSIONS, permission) && PERMISSIONS[permission].includes(role));
