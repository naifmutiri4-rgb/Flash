# fs-custom

Everything a merchant or theme designer may change. Pure `(props, ctx) => SafeHtml` functions, no framework, no build step.
Rules: `fs-docs/CONTRACT.md`. Nothing here may handle prices, cart totals, payment or sessions; those stay in `fs-core`.

```js
import { productCard, renderSection, sections, sectionQuery } from './index.js';
import { validateSettings, settingsToCss } from './schema/engine.js'; // browser-safe
import { initCustom } from './client/index.js';                       // browser only
import { cssFiles } from './css.js';                                  // [{ layer, file }]
```

## Common props

Every component accepts `state: 'loading' | 'empty' | 'error' | 'ready'` and puts it on its root as `data-fs-state`.
Without `state`, missing data gives `empty`. `errorMessage` replaces the default error text.
Plain strings are escaped; `children` and parts marked *SafeHtml* must come from `html`. Components with a heading accept `level` (1 to 6).
Links are same-site paths without a locale prefix (`ctx.url` adds it); unsafe schemes become `#`.
`image` is `{ url, alt, width, height }`.

## Components

| Function | Class | Props |
|---|---|---|
| `hero` | `fs-hero` | `title, text?, image?, layout: split\|full\|center, primary?: {label,url}, secondary?, points?: string[], eager?` |
| `section` | `fs-section` | `children, title?, text?, action?, tone: plain\|surface\|brand, id?, contained?, bleed?, name?` |
| `sectionTitle` | `fs-section-title` | `title, text?, action?, id?, align?` |
| `slider` | `fs-slider` | `slides: [{image,title,text,label,url}], label, autoplay?, interval? (seconds), eager?` |
| `carousel` | `fs-carousel` | `items: SafeHtml[], label` |
| `customSection` | `fs-custom-section` | `title?, body? (rich text), image?, mediaSide: start\|end, action?, id?` |
| `card` | `fs-card` | `title, text?, href?, image?, iconName?, footer? (SafeHtml), children?` |
| `productCard` | `fs-product-card` | `product, eager?, wished?, showWishlist?, compact?` |
| `productImage` | `fs-product-image` | `image, type?, ratio: card\|square\|wide\|natural, eager?, sizes?, alt?` (no image: placeholder with the type icon) |
| `productGallery` | `fs-product-gallery` | `images, type?, title` |
| `productLayout` | `fs-product-layout` | `product, variantId?, wished?, breadcrumbs?, afterDetails?`; SafeHtml overrides `gallery, options, purchase, description, reviews` |
| `productDescription` | `fs-product-description` | `html` (**already sanitised by the server**), `title?` |
| `productOptions` | `fs-product-options` | `product, variantId?` |
| `categoryCard` | `fs-category-card` | `category: {id,slug,title,image?,productCount?}` |
| `categoryGrid` | `fs-category-grid` | `categories, columns: 2-5` |
| `planCard` | `fs-plan-card` | `plan` (subscription product), `highlighted?, highlightLabel?` |
| `planComparison` | `fs-plan-comparison` | `plans, caption?` |
| `platformCard` | `fs-platform-card` | `name, logo?, iconName?, note?, url?` |
| `platformLogo` | `fs-platform-logo` | `name, logo?, iconName?` |
| `banner` | `fs-banner` | `title?, text?, image?, action?, size: sm\|md\|lg, id?` |
| `promoBanner` | `fs-promo-banner` | `text, code?, action?, tone: primary\|secondary\|surface` |
| `testimonials` | `fs-testimonials` | `items: [{quote or body,name,role?,rating?,productTitle?}]` |
| `faq` | `fs-faq` | `items: [{question, answer (rich text)}]` |
| `features` | `fs-features` | `items: [{icon?,title,text?,value?}], variant: grid\|bar\|stats\|steps, columns: 2-4, label?` |
| `landing` | `fs-landing` | `title, text?, points?, image?, action?, products?, note?, eager?` |
| `buttonStyle` | `fs-button-style` | `label, href?, type?, variant: primary\|secondary\|outline\|ghost\|link, size: sm\|md\|lg, action?, iconName?, iconEnd?, block?, disabled?, hiddenLabel?, attributes?` |
| `badge` | `fs-badge` | `label, tone: secondary\|primary\|neutral\|success\|danger` |
| `icon` | `fs-icon` | `name, size: sm\|md\|lg, label?` (decorative without `label`) |
| `typography` | `fs-typography` | `text? (rich text) or children, align: start\|center` |
| `background` | `fs-background` | `children, variant: surface\|brand\|contrast\|plain, tag?` |
| `gradient` | `fs-gradient` | `children, variant: brand\|fade, tag?` |
| `animation` | `fs-animation` | `children, variant: rise\|fade, tag?` |
| `transition` | `fs-transition` | `children, variant: colors\|lift, tag?` |
| `hover` | `fs-hover` | `children, variant: lift\|outline\|dim, tag?` |
| `shadow` | `fs-shadow` | `children, variant: sm\|md\|none, tag?` |
| `border` | `fs-border` | `children, variant: all\|top\|strong, tag?` |
| `search` | `fs-search` | `value?, id?, compact?, suggest?` |
| `filters` | `fs-filters` | `values: {q,category,type,minPrice,maxPrice,sort}, categories?, types?, sorts?, action, total?, lockCategory?` (prices in major units) |
| `wishlist` | `fs-wishlist` | `mode: 'toggle', productId, title, active` or `items: Product[]` |
| `reviews` | `fs-reviews` | `items: [{id,name,rating,body,createdAt}], summary?: {average,count}, productSlug?, canReview?, title?` |
| `rating` | `fs-rating` | `average, count?` or `mode: 'input', name, value?, legend` |

`productOptions` belongs inside `<form data-fs-form="cart.add">` and emits `variantId`, `bookingSlotId` and `fields.<id>`; `productLayout` builds that form.

## Sections

`sections[type]` is `{ type, label, description, component, schema, slots, data, render }`. The data lives in `schema/sections.js`; `sections.schema.js` re-exports it.

```js
const query = sectionQuery(section.type, section.settings);   // null, or { kind, ids, limit, type?, category?, sort?, featured? }
const data = query ? await load(query) : null;                 // an array or { items }; null after a failed fetch
renderSection(section, data, ctx, { index });                  // index within its slot
```

- Index 0 of `home.main` renders the page's `<h1>` and its eager image.
- A failed fetch shows the error state. A data section with nothing to show is hidden on the live store and shown when `ctx.preview` is true.
- `hidden`, `disabled` and unknown sections render nothing.

Adding a type: schema in `schema/sections.js`, renderer in `sections.js`, name in `fs-guards/section-types.json`.

## Rich text

A small Markdown subset instead of HTML: `**bold**`, `*italic*`, `[text](url)`, `## heading`, `### heading`, `- list`, `1. list`, `> quote`.

## Settings engine (`schema/engine.js`, `schema/contrast.js`)

| Function | Result |
|---|---|
| `mergeSchema(base, theme)` | Merged schema. A theme can change defaults and add fields; it cannot change a base field's type or CSS variable, or lower a contrast minimum. Throws `SchemaError`. |
| `validateSchema(schema)` | `{ ok, errors }` |
| `defaults(schema)` | Complete values |
| `validateSettings(schema, input)` | `{ ok, values, errors, warnings }`; `values` is always complete and safe |
| `validateSections(schema, input)` | `{ ok, sections, errors, warnings }`; sections the theme does not support stay, with `disabled: true` |
| `isVisible(field, values)` | Evaluates `conditions: [{ field, op: '=' or '!=', value }]` |
| `describeError(error, locale)` | Localised message |
| `settingsToCss(schema, values, themeId)` | One `[data-fs-theme]` rule made only of parsed colours, bounded numbers and allowlisted options |
| `checkContrast(schema, values)` | `[{ fg, bg, ratio, min, ok }]` |
| `suggestColor(fg, bg, min)`, `readableOn(bg)` | Nearest passing colour; readable text colour |

## Client

`initCustom({ fs, root, ctx })` returns `{ refresh, destroy }` and also starts components added later. Sliders, search, filters and forms work without it.
Events: `fs:variant:changed` (DOM, bubbles) with `{ productId, variantId, inStock }`. It listens to `fs:wishlist:updated` with `{ productId, saved }`; the request itself belongs to the core.
Variant prices and delivery texts are prepared by the server. The browser swaps them and never calculates.

## Tests

`node --test "fs-custom/tests/**/*.test.js"`
