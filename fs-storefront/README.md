# fs-storefront

Server-rendered storefront: routes, pages, SEO, static assets, theme preview sandbox and the browser entry point.

```js
import { handleStorefront, serveAsset, renderSandboxPay } from 'fs-storefront/index.js';
await handleStorefront(req, { services, store, session, previewToken });          // pages, /sitemap.xml, /robots.txt
await serveAsset(rawPathname, { services, store, host: 'store' | 'admin', headers: req.headers }); // null => 404
await renderSandboxPay({ id, orderNumber, amount, status }, { store, locale, csrf });
```
All three resolve to `{ status, headers, body }`. The HTTP server adds the CSP.

| File | Purpose |
|---|---|
| `index.js` | Request flow: canonical address, locale, preview, theme, shared data, sections, page, document |
| `lib/pages.js` | Route table and one loader per route |
| `lib/slots.js` | Loads data for merchant sections and renders them; each one is isolated |
| `lib/seo.js`, `lib/document.js` | JSON-LD, sitemap, robots, `<head>` |
| `lib/store-view.js` | The only store fields that may reach the browser |
| `assets.js`, `lib/css.js`, `lib/files.js` | Bundle, theme and store CSS, versioned modules, uploads |
| `client/` | Browser entry; `context.js` and `urls.js` are shared with the server |
| `platform/` | The platform's own page at the root domain: `handlePlatform(req, { origin, adminUrl })`. Texts in `platform/i18n/`; the gallery lists every `fs-themes/*` that has a preview |
| `platform/client/` | `page.js` (everyone, under 1 KB gzipped) and `live.js` (motion: wide screen with a mouse, no reduced motion, no Save-Data) |
| `platform/vendor/gsap/` | Pinned GSAP with licence and checksums. This page only |
| `platform/media/` | `screens/`: the real dashboard, made by `tools/make-screens.mjs`; run it again after a visible change to the dashboard. `photos/`: our own Blender still lifes, scenes in `tools/photos/` |
| `preview/fixtures.js` | Sample data and `createPreviewServices()`; also used by the tests |

**Caching.** Bundle, theme CSS, store CSS and `/assets/v-<hash>/…` modules are content-addressed and immutable. Unversioned
`/assets/fs-core/…` URLs revalidate by ETag. In development a source change is picked up within a second.

**Theme CSS.** Parsed with postcss, at-rules allow-listed, `url()` limited to the package's own files, wrapped in
`@layer fs-theme{}`, then checked by an independent bracket/string scan (`assertBalanced`) so it cannot close its wrapper.

**One address per store.** With `store.primaryDomain` set, canonical, `og:url`, hreflang, JSON-LD, sitemap and robots use it on every host.

**Preview.** With `?fs_preview=` the live services are replaced by fixtures before any page code runs. The token is kept on links,
GET forms and locale links; the response is `noindex` and `no-store`, and carries no session or CSRF token.

**No JavaScript.** Browsing, search, filters and pagination work. Cart, sign-in and payment show a `<noscript>` message.

Tests: `node --test "fs-storefront/tests/**/*.test.js"`
