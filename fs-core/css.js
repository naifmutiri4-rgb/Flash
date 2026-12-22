// Ordered CSS sources for the bundler (paths relative to the repository root).
// The bundler wraps each list in the named cascade layer; sources never contain @layer.
export const layerOrder = ['fs-reset', 'fs-tokens', 'fs-custom', 'fs-theme', 'fs-store', 'fs-core'];

export const coreCss = {
  'fs-reset': ['fs-core/shared/reset.css'],
  'fs-tokens': ['fs-tokens/core.css'],
  'fs-core': [
    'fs-core/shared/shared.css',
    'fs-core/layout/layout.css',
    'fs-core/navigation/navigation.css',
    'fs-core/auth/auth.css',
    'fs-core/account/account.css',
    'fs-core/cart/cart.css',
    'fs-core/checkout/checkout.css',
    'fs-core/payment/payment.css',
    'fs-core/orders/orders.css',
    'fs-core/subscriptions/subscriptions.css',
    'fs-core/extensions/extensions.css',
  ],
};

/** Flat ordered list: [{ layer, file }]. */
export const cssFiles = Object.entries(coreCss).flatMap(([layer, files]) => files.map((file) => ({ layer, file })));
export default cssFiles;
