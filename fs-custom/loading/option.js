/** Lazy loading with its outlines is the merchant's choice in the theme settings, and off until they turn it on. */
export const lazyOn = (ctx) => ctx?.theme?.settings?.lazy_loading === true;
