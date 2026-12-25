// Ordered CSS sources for the bundler (paths relative to the repository root). Sources never contain @layer.
export const customCss = {
  'fs-tokens': ['fs-tokens/custom.css'],
  'fs-custom': [
    'fs-assets/custom/fonts/fonts.css',
    'fs-custom/components/components.css',
    'fs-custom/products/products.css',
    'fs-custom/home/home.css',
    'fs-custom/categories/categories.css',
    'fs-custom/plans/plans.css',
    'fs-custom/marketing/marketing.css',
    'fs-custom/marketing/pieces.css',
    'fs-custom/extensions/extensions.css',
    'fs-custom/looks/looks.css',
    'fs-custom/loading/loading.css',
  ],
};
export const cssFiles = Object.entries(customCss).flatMap(([layer, files]) => files.map((file) => ({ layer, file })));
export default cssFiles;
