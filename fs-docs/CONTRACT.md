# FS Platform — Shared Engineering Contract v1.3.0

Binding for every agent. Owner: Agent-01. If something here is wrong or missing, tell Agent-01 in your
report; do not silently diverge. Existing files (`index.html`, `category.html`, `product.html`, `style.css`,
`flash-store/`, `red-sound-6a26/`) are the owner's live landing pages: **never touch them**.

## 1. Stack lock
Node >= 22, ESM, `node:http`, `node:test`, PostgreSQL 16. No framework, no bundler, no TypeScript.
Runtime deps: `pg`, `postcss`, `postcss-selector-parser`, `postcss-value-parser`, `yauzl`, `saxes`, `sanitize-html`.
Dev deps: `@playwright/test@1.63.0` (pinned to the installed browser), `@axe-core/playwright`.
Nothing else without Agent-01. Browser code = native ES modules, no third-party code, no external hosts.

## 2. Ownership
02 `fs-core/** fs-tokens/core.css fs-assets/core/**` · 03 `fs-custom/** fs-tokens/custom.css fs-assets/custom/** fs-themes/**`
04 `fs-admin/**` · 05 `fs-server/**` · 06 `fs-guards/** .github/**` · 07 `fs-tests/e2e/** fs-tests/visual/**`
08 `fs-tests/quality/**` · 11 `fs-storefront/**` · 01 everything else. Unit tests live beside the owner's code in
`<dir>/tests/*.test.js`. **Agents never run git commit/push/stash/checkout.** Agent-01 commits.

## 3. Class tiers (source of truth: `fs-guards/class-registry.json`)
- `core` (37, LOCKED), `core-extension` (LOCKED, transactional): `.fs-shipping .fs-address .fs-wallet .fs-loyalty`
- `custom` (36, EDITABLE), `custom-extension` (EDITABLE): `.fs-search .fs-filters .fs-wishlist .fs-reviews .fs-rating`
- `admin` (30, isolated). Unknown `fs-*` class => treated as CORE, theme rejected. BEM children/modifiers inherit the block's tier.
- Files: `fs-core/{layout,navigation,auth,account,cart,checkout,payment,orders,subscriptions,shared,extensions}/`,
  `fs-custom/{home,products,categories,plans,marketing,components,extensions}/`.
- Helper classes must be BEM children of a registered block. No new blocks.

## 4. Rendering
Isomorphic string templates: used for SSR (first paint, SEO, no flash) and for client re-render.
`fs-core/shared/html.js` exports `html` (tagged template; auto-escapes; arrays joined; null/false/undefined => ''),
`raw(trustedString)`, `escapeHtml`, `SafeHtml` (has `.toString()`), `safeUrl(u)` (http/https/relative/mailto/tel only, else '#').
Component: named camelCase export, `(props, ctx) => SafeHtml`, one per class: `.fs-cart-item` => `cartItem` in
`fs-core/cart/cart-item.js`. `fs-core/index.js` and `fs-custom/index.js` re-export all.
Every display component takes `props.state: 'loading'|'empty'|'error'|'ready'` (default ready) and renders all four,
reflecting `data-fs-state`. `loading` = skeleton, with reserved dimensions.
`ctx = { t(key, vars), locale, dir, currency, formatMoney(money), formatDate(iso), url(path), store, theme:{id,version,settings}, slots, customer|null, csrf, preview:boolean, components }`
(`ctx.components` = custom components, so core can host them in slots without importing fs-custom).
Core contains no literal UI text: `t('core.cart.title')`; dictionaries `fs-core/shared/i18n/{ar,en}.json` and
`fs-custom/i18n/{ar,en}.json` (keys `custom.*`), `fs-storefront/i18n` (`page.*`). `createI18n` in `fs-core/shared/i18n.js`.
`formatMoney` in `fs-core/shared/money.js` uses Intl; Latin digits.
CSP forbids inline `<script>`, `<style>`, `style=""` and `on*=`; never emit them. (CSSOM from JS is ok.)
Interactions: `data-fs-action="cart.add"` etc. handled by delegation. Page data: `<script type="application/json" id="fs-data">`
(escape `<` as `\u003c`).

## 5. CSS
Layer order, declared first in the bundle: `@layer fs-reset, fs-tokens, fs-custom, fs-theme, fs-store, fs-core;`
fs-core is LAST so a theme can never beat it. The server/bundler does the wrapping: **source files contain no `@layer`** and
no `@import`. Themes may not contain `@layer`. Admin has its own bundle and page; it never loads storefront CSS or vice versa.
Root: `<div class="fs-app" id="fs-app" data-fs-theme="<id>" lang dir>` holds everything, modals and toasts included.
`fs-tokens/core.css`: `--fs-core-*` on `.fs-app`; `fs-tokens/custom.css`: `--fs-custom-*` defaults on `.fs-app`.
Core reads brand values only as e.g. `--fs-core-color-accent: var(--fs-custom-color-primary, <neutral>)`.
Customisable tokens (exact names): `--fs-custom-color-{primary,on-primary,secondary,on-secondary,background,surface,text,muted,border,success,danger,warning}`,
`--fs-custom-font-{body,heading}`, `--fs-custom-radius-{sm,md,lg}`, `--fs-custom-shadow-{sm,md}`, `--fs-custom-space-section`, `--fs-custom-container-width`, `--fs-custom-font-scale`. Optional: `--fs-custom-radius-button` (defaults to `--fs-custom-radius-sm`; `999px` is a pill) and `--fs-custom-color-light` (decorative glow; defaults to `--fs-custom-color-secondary`), `--fs-custom-backdrop` (the coloured light behind a page).
Structural/protected: `--fs-core-{space-1..8,z-header,z-overlay,z-modal,z-toast,touch-target(44px),focus-ring,...}`.
`!important` forbidden everywhere except the reduced-motion block in core. Logical properties only. `:focus-visible` always visible.
Targets >= 44x44px. Mobile-first; breakpoints 768px and 1280px. Keyframes: `fs-core-*`, `fs-custom-*`, `<theme-id>-*`, `fs-admin-*`.
Reset for bare elements lives in `fs-core/shared/reset.css`, scoped under `.fs-app`, in layer fs-reset.

## 6. Bundles and static URLs (Agent-11 `fs-storefront/assets.js`)
`/assets/bundle/storefront.<hash>.css` (layers above, except theme/store) · `/assets/theme/<themeId>/<version>/<sha12>.css`
(manifest-listed theme tokens.css+styles.css wrapped in `@layer fs-theme{}`) · `/assets/store/<publicationId>.css`
(merchant tokens in `@layer fs-store{}`) · `/assets/theme/<themeId>/<version>/files/<path>` · `/assets/fs-core/**.js`,
`/assets/fs-custom/**.js`, `/assets/fs-storefront/client/**.js`, `/assets/fs-assets/**`, `/uploads/<storeId>/<file>`.
Allowlist by prefix + extension + realpath. i18n json is served. fs-server, fs-guards, fs-tests, tests/ are never served.
On admin host: `/assets/fs-admin/**`, plus `/assets/fs-core/shared/**` and `/assets/fs-custom/schema/**` (pure JS helpers).

`fs-storefront/index.js` exports:
`handleStorefront(req, {services, store, session, previewToken}) => Promise<{status, headers, body}>` (pages) and
`serveAsset(pathname, {services, store, host:'store'|'admin'}) => Promise<{status, headers, body}|null>`.
Agent-05's HTTP server calls these; `fs-admin/index.js` exports `handleAdminPage(req,{services,session}) => same shape`.

## 7. Theme package
`fs-themes/<id>/{manifest.json,tokens.css,styles.css,theme.schema.json,components/*.json,assets/*}`. **No JS, no HTML.**
manifest: `{ "id":"^[a-z][a-z0-9-]{2,31}$","version":"semver","name":{"ar","en"},"description":{...},"author","license",
"contract":"^1.0.0","pages":["home","product","category","landing"],"css":["tokens.css","styles.css"],"schema":"theme.schema.json",
"assets":[...paths],"preview":"assets/preview.webp|svg","supports":{"rtl":true,"ltr":true} }`
`components/*.json`: `{id,label,slot,section,settings}` = presets of registered sections, declarative only.
Selectors must start with `[data-fs-theme="<id>"]` and target only custom/custom-extension classes.
`fs-themes/theme.schema.json` = shared base field set; a theme's own file is merged over it:
```
{ "$version":"1.0.0",
  "groups":[{ "id":"colors","label":{"ar","en"},"fields":[
     {"id":"color_primary","type":"color","label":{},"default":"#1f4bd8","cssVar":"--fs-custom-color-primary"} ]}],
  "contrastPairs":[{"fg":"color_on_primary","bg":"color_primary","min":4.5}],
  "sections":{"allowed":["hero",...],"default":[{"type":"hero","settings":{}}]} }
```
Field types: `text textarea richtext number range switch select color font image url product products category categories items(list of sub-fields)`.
Localised text values: `{ar,en}` objects. Fonts are a select over fonts shipped in `fs-assets/custom/fonts`.
`fs-custom/schema/engine.js` (pure, isomorphic): `mergeSchema(base,theme)`, `defaults(schema)`, `validateSettings(schema,values)=>{ok,values,errors}`,
`validateSections(schema,sections)`, `settingsToCss(schema,values,themeId)` (strictly validated, injection-safe). `contrast.js`: `ratio(a,b)`, `checkContrast(schema,values)=>[{fg,bg,ratio,min,ok}]`.
`fs-custom/sections.js` exports `sections = { hero: {label, component, schema:{fields}, data?: 'products'|'categories'|'reviews'|'plans', render(settings, data, ctx)} , ...}` importable by Node; section list also as `fs-custom/sections.schema.js` (no render, for admin).

Section types also include `big-quote newsletter-band contact-form contact-bubble logo-marquee link-page cookie-note`. `contact-bubble` is limited to `home.main` and `category.before-grid`, `cookie-note` to `home.main`. `promo-banner.more` (optional): up to 3 extra messages shown in turn, with a pause control.
Optional fields: `stats.items[].{before,now,points}`, `stats.more_{label,url}`, `steps.{label,url}`, `faq.{text,ask_title,ask_text,ask_label,ask_url}`, `shimmer` (light over the title), `trace` (light around the card).
`fs-custom/schema/sections.js` exports `pageTemplates = [{ id, label, description, slot, sections:[{type,settings}] }]`: ready pages without sample content.


Section instance: `{ id, type, slot:"home.main", hidden:false, settings:{} }`. Slots: `header.start header.end footer.before home.main
product.after-details category.before-grid cart.before-items cart.after-summary checkout.before order-confirmation.after account.after`.
`fs-core/shared/slot.js`: `slot(name, ctx)` — renders `ctx.slots[name]` (array of SafeHtml pre-rendered by Agent-11), error-isolated.

## 8. Guards API (`fs-guards/`)
`check-theme.js`: `checkTheme(files: Map<string,Buffer>, {expectedId?}) => {ok, errors:[{code,file,line?,message}], warnings, hash, manifest}`; CLI `node fs-guards/check-theme.js <dir>` exit 0/1.
`theme-package.js`: `readThemeZip(buffer) => Promise<Map>` throws `GuardError(code)`; `readThemeDir(dir)`; `hashFiles(map)` = sha256 over sorted `path\0length\0bytes`.
`sanitize-svg.js`: `checkSvg(buf)=>{ok,errors}`. `sniff.js`: `sniffMime(buf)`. `check-images.js`: `checkUpload(buf,declaredName)=>{ok,mime,ext,width,height,errors}` for merchant image uploads.
`check-core.js`: CI: protected-path diffs, registry vs source, dependency allowlist. Budgets in `budgets.json`: theme CSS 60KB raw, theme assets 2MB, package 5MB, 200 files.

## 9. Money
Integer minor units: `{ "amount": 12900, "currency": "SAR" }`; exponent by ISO currency (KWD/BHD/OMR=3, JPY=0).
Client-sent price/total/discount/tax/currency-amount fields are rejected with 400 `CLIENT_AMOUNT_REJECTED`.

## 10. Hosts and roles
`<slug>.localhost:4100` or verified custom domain => storefront. `admin.localhost:4100` => admin UI + admin API. Env: `FS_ROOT_DOMAIN=localhost`, `PORT=4100`,
`FS_DB_NAME`, `DATABASE_ADMIN_URL`, `DATABASE_APP_URL` (role `fs_app`, NOBYPASSRLS), `FS_SECRET`, `FS_ENV=development|test|production`.
Roles: `platform_owner`, `merchant`, `designer`, `support`. merchant=all in own store; designer=themes/content only; support=read orders/customers + update order status; platform_owner=stores, theme review/approval.

## 11. HTTP API
JSON. Success: resource directly. Error: `{ "error": { "code","message","fields?" } }`. Lists: `{items, page, pageSize, total}`.
Mutations need `X-FS-CSRF` (from `GET session`) and same-origin `Origin`. Sensitive creates need `Idempotency-Key`.
### Storefront `/api/v1`
`GET store` · `GET session` `{csrf, customer|null, locale, currency}` · `POST auth/otp/request {phone}` → `{challengeId, expiresIn, devCode? (non-production only)}` · `POST auth/otp/verify {challengeId, code}` · `POST auth/logout` · `PATCH account {name,email}`
`GET products?q&category&type&minPrice&maxPrice&sort&page` · `GET products/:slug` · `GET categories`
`GET cart` · `POST cart/items {productId, variantId?, quantity, bookingSlotId?, fields?}` · `PATCH cart/items/:id {quantity}` · `DELETE cart/items/:id` · `POST cart/coupon {code}` · `DELETE cart/coupon` · `POST cart/currency {currency}` · `POST cart/shipping {methodId, country, city}`
`GET shipping/methods?country&city` → `{items}` (filtered by destination; default: cart destination, default address, store country) · `GET|POST addresses`, `PATCH|DELETE addresses/:id`
`POST orders {contact, addressId|address, shippingMethodId?, paymentMethod, useWallet?}` (login required, Idempotency-Key) → Order · `GET orders` · `GET orders/:number` (own only)
`POST payments {orderNumber}` (Idempotency-Key) → `{id,status,redirectUrl}` · `GET payments/:id`
`GET subscriptions` · `POST subscriptions/:id/renew` (Idempotency-Key) · `POST subscriptions/:id/cancel`
`GET|POST wishlist {productId}`, `DELETE wishlist/:productId` · `GET|POST products/:slug/reviews {rating,body}` (verified buyers, moderated) · `GET wallet` · `GET loyalty`
Webhook: `POST /webhooks/payments/:provider` header `X-FS-Signature: t=<unix>,v1=<hmac-sha256 of "t.rawBody">`, 5 min tolerance, event id dedupe; checks amount, currency, order.
Sandbox gateway: page `/sandbox-pay/:paymentId` (development, test and preview only; never in production), whose server side sends itself a really signed webhook.
### Shapes
Product: `{id,slug,type:'physical|digital|service|booking|subscription',title,description(html, sanitised),price:Money,compareAt:Money|null,images:[{url,alt,width,height}],categoryIds,rating:{average,count},inStock,options:[{id,name,values:[{id,label,swatch?}]}],variants:[{id,optionValueIds,price,inStock}],plan:{interval:'month|year|week',intervalCount,features:[..],platform?}|null,bookingSlots?:[{id,startsAt,endsAt,remaining}],fields?:[{id,label,type,required}],featured,badge}` (title etc. already localised)
Cart: `{id,currency,items:[{id,productId,slug,title,type,image,optionsLabel,unitPrice,quantity,maxQuantity,lineTotal}],coupon:{code,label}|null,requiresShipping,shippingMethod|null,totals:{subtotal,discount,shipping,tax,total},taxIncluded,itemCount}`
Order: `{number,status:'pending_payment|paid|processing|shipped|delivered|completed|cancelled|refunded',createdAt,items,totals,contact,address,shipping,payment:{status:'pending|paid|failed|refund_pending|refund_failed|refunded',method},timeline:[{status,at,note}],deliverables:[{productTitle,kind:'code|link|booking',value}],trackingNumber,trackingUrl}`
Subscription: `{id,productTitle,status:'active|expiring|expired|cancelled',startsAt,endsAt,price,autoRenew}`
### Admin `/api/admin/v1` (admin host only; every store route is `/stores/:storeId/...` with membership check)
`POST auth/login {email,password}` · `POST auth/logout` · `POST auth/confirm {password}` (covers the next 10 minutes of this session) · `POST auth/password {current,password}` (at least 10 characters; ends every other session) · `GET session {csrf,user:{id,email,name,platformRole},stores:[{id,slug,name,role}]}`
`GET|POST stores` · `GET|PATCH stores/:id/settings` `{name,slug,logo,favicon,description,locales,defaultLocale,currencies:[{code,rate}],baseCurrency,tax:{rateBps,included,number},policies,contact,social,seo,sandbox}`
CRUD under `stores/:id/`: `products categories coupons shipping-methods members domains customers(read) pages booking-slots` · `products/:id/inventory` · `reviews` + `PATCH reviews/:id {status}`
`orders`, `orders/:number`, `PATCH orders/:number {status,trackingNumber,trackingUrl,note}`, `POST orders/:number/refund` · `payments-settings` (secrets write-only; masked on read) · `stats?range=7|30|90` `{sales,orders,customers,averageOrder,series:[{date,sales,orders}],topProducts}` · `uploads` (raw body image, `X-File-Name`) · `audit-log`
Admin product body localised: `title:{ar,en}`, `price` integer minor units in base currency.
Themes: `GET stores/:id/themes/market` (published theme versions) · `GET|POST stores/:id/themes/copies {name,themeId,version,fromCopyId?}` · `GET|PUT|DELETE themes/copies/:cid` `{name,settings,sections,revision}` (optimistic: stale revision → 409) · `GET themes/copies/:cid/schema` (merged) · `POST themes/copies/:cid/preview` → `{url,expiresAt}` · `POST .../publish` · `POST .../schedule {at}` / `DELETE .../schedule` · `GET themes/publications` · `POST themes/publications/:pid/rollback`
Uploaded packages: `POST stores/:id/themes/packages` (raw zip) · `GET stores/:id/themes/packages` · `POST theme-reviews/:versionId/transition {to,note}` · `GET theme-reviews` · `GET guard-log`
Lifecycle: draft→validated→preview→approved→published; any pre-published→rejected; published→rolled-back. No skipping. `approved`/`published`/`rolled-back` need platform_owner, and the approver must not be the uploader (exception: private mode, section 17). Hash re-verified on every transition and on serve.
Preview: `?fs_preview=<signed token>` → renders the copy with fixture data, `noindex`, all mutating APIs disabled.

## 12. SDK (`fs-core/fs-sdk.js`)
`fs.event.on/off/once/onlyWhen(name, predicate?, cb)/emit`; listeners isolated by try/catch → `fs:error`. Names must start `fs:`.
`onlyWhen(name)` with no cb returns a Promise, also resolved if the event already fired.
Events: `fs:app:initiated fs:theme:applied fs:cart:updated fs:cart:item-added fs:cart:failed fs:auth:logged-in fs:auth:logged-out fs:order:created fs:payment:status fs:wishlist:updated fs:error`.
`fs.api.get/post/patch/delete` (adds CSRF, Idempotency-Key when asked), `fs.cart.*` with a per-item serial queue that coalesces rapid quantity edits, `fs.config`.
`fs-core/fs-theme-loader.js`: `loadTheme`, reads theme/store config from `#fs-data`, verifies contract range, emits `fs:theme:applied`.

## 13. Routes (Agent-11)
`/` `/products` `/c/:slug` `/p/:slug` `/plans` `/search` `/cart` `/checkout` `/order/:number` `/orders` `/account` `/subscriptions` `/wishlist` `/wallet` `/login` `/register` `/pages/:slug` `/sitemap.xml` `/robots.txt`; non-default locale prefixed `/en/...`.

## 14. Data access
Agent-05 `fs-server/services/index.js` `createServices(pool)` → `{store, catalog, cart, orders, payments, subscriptions, auth, engagement, themes, preview}`; the storefront consumes only:
`store.get(storeId)`, `catalog.listProducts(storeId, query, {locale,currency})`, `catalog.getProduct(storeId, slug, opts)`, `catalog.listCategories(storeId, opts)`, `catalog.getPage(storeId, slug, opts)`, `catalog.listReviews(storeId, {productSlug?,limit}, opts)`,
`cart.get(storeId, session, opts)`, `orders.list/get(storeId, customerId, ...)`, `subscriptions.list(storeId, customerId, opts)`, `engagement.wishlist/wallet/loyalty/addresses(storeId, customerId, opts)`, `cart.shippingMethods(storeId, session, opts)`,
`themes.getActive(storeId)` → `{publicationId, themeId, version, hash, settings, sections}`, `themes.getPreview(token)` (same shape, `publicationId:"preview-<cid>-<rev>"`), `themes.getFiles(themeId, version)` → `{hash, files:Map}` (hash-verified), `themes.getSettingsFor(publicationId)`.
New stores start with the theme `pulse` through `store_settings.default_theme`; stores created before migration 008 keep `aurora`. A published theme always wins.

Seed (`fs-server/scripts/seed.js`): stores `demo` (ar/SAR, every product type, theme `aurora`) and `atlas` (en/USD ltr, theme `mono`). Users (dev only): `owner@fs.test`, `merchant@demo.test`, `designer@demo.test`, `support@demo.test`, `merchant@atlas.test`; password `fs-dev-password`. Customers log in by OTP.

## 15. Additions adopted from research (binding)
- Fields and section fields may carry `conditions:[{field,op:'='|'!=',value}]`; engine exports `isVisible(field, values)`. `items` have `min`/`max`. Unknown field type = error.
- Sections unsupported by the current theme are kept with `disabled:true` and not rendered; never dropped.
- `schedule {at, revertAt?}`: revertAt restores the previous publication only if the scheduled one is still active.

## 16. Server ↔ storefront interface (binding)
- `serveAsset(pathname, {services, store, host, headers})`: raw undecoded path, no query. All `/assets/*` and `/uploads/*` go to it; null => 404. JS is also served under `/assets/v-<hash>/`.
- `FS_UPLOAD_DIR` (default `.fs-data/uploads`). On a store host, uploads and store CSS of another store are 404.
- `themes.getSettingsFor(publicationId, storeId)` → `{storeId, themeId, version, settings}` or null; handles `preview-<cid>-<rev>`.
- `renderSandboxPay(payment, ctx)` → `{status, headers, body}`; form POSTs `/sandbox-pay/:id` (`result`, `csrf`); only this route takes CSRF from the body.
- `Product.fields[].type` may be `select` with `options:[{value,label}]`. `fs:wishlist:updated` payload: `{productId, saved}`. `fs.api` paths start with `/` and are always same-origin.
- Store policies (`terms privacy refund returns shipping warranty`) are served at `/pages/<key>`.

## 17. Platform mode (binding)
- `FS_PLATFORM_MODE=private` (default): the platform serves its owner only. Only `platform_owner` creates stores (route + RLS policy); no public sign-up; staff are invited per store. `open` keeps the multi-merchant rules.
- One account: `platform_owner` + merchant membership = union of permissions. The session returns `platformMode`, `platformPermissions` and per-store `permissions`.
- Private mode only: the owner may approve and publish their own theme upload with `confirmSelfApproval:true` and a note; audited; guard, hash and lifecycle checks are unchanged. The DB trigger enforces the same.
- First owner: `node fs-server/scripts/create-owner.js --email ... --name ...` (one-time link).

## 18. Added in 1.1.0 (exact shapes: `fs-server/README.md`)
- Subscriptions may deliver encrypted multi-field credentials: once per activation, after payment; renewal keeps or replaces them per product setting.
- Out-of-stock policy for code-delivered products: `deny` (default) or `manual` (accepted, `awaiting_stock` once paid, fulfilled oldest first).
- Manual methods `bank_transfer` and `cod`. An order is paid only through a verified webhook or an audited merchant confirmation (`orders:payment`, Idempotency-Key, exact amount). `cod` is for physical carts only; its fee is priced by the server.

## 19. Automation (added in 1.2.0; exact shapes: `fs-server/README.md`)
- Domain events are written to an outbox in the **same transaction** as the change, through `emit` in `fs-server/services/events.js`. Payloads hold ids and safe fields only: never codes, credentials, OTP or tokens.
- Channels: merchant webhooks, customer SMS, merchant SMS. SMS is off until the merchant picks events.
- Delivery is **at least once and unordered**. Every attempt of one event carries the same `Idempotency-Key`; receivers must deduplicate.
- Webhooks: HTTPS on 443/8443, public addresses only, no redirects, HMAC-SHA256 signature with a timestamp, secret shown once.
- States: `pending → running → succeeded | retrying → dead`, with exponential backoff and jitter, lease recovery, dead-letter list and manual redrive. An endpoint that keeps failing is paused.
- Permissions `automation:read` and `automation:write` belong to the merchant role only.

## 20. Invitations, refunds and limits (added in 1.2.0; exact shapes: `fs-server/README.md`)
- An invitation is a one-time link bound to one store, role and issuer, valid 7 days. **Membership starts on acceptance, never before.** `GET|DELETE stores/:id/invites` · `POST auth/invite` · `POST auth/accept-invite`.
- A link sets a first password only for an account with no password, no platform role and no tie to another store. An account that has a password accepts while signed in as itself. Platform-owner links come only from `create-owner.js`.
- An order becomes `refunded` only when the gateway succeeds; until then `refund_pending` or `refund_failed`. `POST orders/:number/refunds/:id/retry` is audited and reuses the same refund id.
- A customer has at most 5 open unpaid orders (`FS_MAX_OPEN_ORDERS`), else `TOO_MANY_OPEN_ORDERS`.
- The server refuses to start in development on a public root domain, a public bind address or behind a trusted proxy.
- Platform UI colours live in `fs-admin/styles/tokens.css` (light and dark, `data-fs-scheme`), shared by the dashboard and the public page `fs-storefront/platform/`. Stores never read them.

## 21. Newsletter and store messages (added in 1.3.0)
- Public pages `/newsletter`, `/newsletter/unsubscribe`, `/contact` (and `/en/…`); plain form posts work without JavaScript and answer 303 to `?done=1`. API: `POST /api/v1/newsletter {email, consentVersion?}`, `POST /api/v1/messages {name, email|phone, topic?, message}`; a valid post always gets `{ok:true}`. SDK: `fs.newsletter.subscribe()`, `fs.messages.send()`. Limits per network: 20 and 10 an hour.
- `/newsletter` and `/contact` also take CSRF from the body. Unsubscribe uses the origin check and a signed token; a GET changes nothing.
- Admin, under `/api/admin/v1/stores/:id`: `GET newsletter`, `DELETE newsletter/:id`, `GET messages`, `PATCH messages/:id {read}`, `DELETE messages/:id`. Permissions: `newsletter:read|write` merchant; `messages:read|write` merchant and support.
- Kept until the store deletes them; we suggest deleting messages after 12 months. An unsubscribed address stays marked until deleted. The audit log holds ids only.
- The platform sends no email: there is no confirmation email, so anyone can enter another person's address. New messages raise no notification.

## 22. Blog (added in 1.3.0)
- Table `articles` (migration 011): slug unique per store, title/summary/body `{ar,en}`, cover, author, status `draft|published`, `published_at` set on the first publish and kept. FORCE RLS.
- Pages `/blog?page=` (9 per page; empty is 200 + noindex) and `/blog/:slug` (draft or unknown is 404). Menu, footer and sitemap links appear only once an article is published; theme previews show no blog.
- Public API, published only: `GET /articles`, `GET /articles/:slug`. Admin: `/stores/:storeId/articles[/:id]` GET, POST, PATCH, DELETE; `blog:read|write` = merchant, designer; audited; body limit 1 MB.
- `services.blog` = `{ any, list, get, addresses, admin }`.

## 23. Store code (added in 1.3.0)
- Table `store_code_versions` (migration 012): every save is a row, the newest is live, the last 30 are kept. FORCE RLS. At most 128 KB each for CSS and JavaScript. It belongs to the store, not to a theme copy.
- Admin: `GET|PUT /stores/:id/code {css, js, cssOn, jsOn, revision}` and `GET code/versions/:revision`; `code:read` = merchant; `code:write` = the platform owner, only in a store they are the merchant of; a stale `revision` is 409; audited by hash, not by content.
- CSS is served in layer `fs-store`: after the theme, never above `fs-core`. Refused on save: broken CSS, `!important`, at-rules a theme may not use, escapes, nesting, locked core classes, addresses outside the store, and anything that hides a price, option or purchase control, by name or through a selector whose last part names no class.
- JavaScript is compiled but never run on the server, wrapped in its own strict function, and served as a file (`/assets/store/code-<hash>.js`). It loads on home, products, category, product, plans, offers, search, wishlist, blog, article and information pages only: never on cart, checkout, sign-in, order or account pages. The CSP is unchanged, so inline and third-party scripts stay blocked.
- The script can still change what a browsing page shows, and runs on the store's own address: on those pages it can call the store's API as the signed-in shopper. That is why only the platform owner may save it. Turning it off removes it at once.
- `services.code` = `{ active, file, admin: { get, version, save } }`.

## 24. Password before sensitive actions (added in 1.3.0)
- `POST members`, `PATCH members/:id`, `PATCH|PUT payments-settings` and `PUT code` answer 403 `PASSWORD_REQUIRED` unless this session confirmed its password in the last 10 minutes. Signing in does not count. A wrong password is 400 `WRONG_PASSWORD`; at most 10 tries per account in 15 minutes.
- A new route that hands over a store, its money or its customers sets `confirm: true` (migration 013).
