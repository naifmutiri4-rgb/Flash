# FS Core (LOCKED)

37 core + 4 core-extension components. `import { cart } from 'fs-core/index.js'`; every component is `(props, ctx) => SafeHtml`.
Common props on **all** components: `state: 'loading'|'empty'|'error'|'ready'` (default `ready`, or `empty` when the data is empty),
`errorMessage?` (text shown in the error state). Anything called `children` / `main` / `aside` / `body` / `search` must be `SafeHtml` (plain strings are escaped).

## Composing a page (Agent-11)

```js
app({
  page: 'cart',
  header: header({ links, cartCount, locales, currencies }, ctx),
  mobileNav: html`${mobileNav({ links, locales, currencies }, ctx)}${mobileNav({ variant: 'tabbar', current: 'cart', cartCount }, ctx)}`,
  main: container({ children: cart({ cart: data }, ctx) }, ctx),
  footer: footer({ columns, social }, ctx),
}, ctx)
```
`mobileNav` must be passed to `app`, not nested in `header` (the drawer is a full-screen overlay).

## Props

| Component | Props |
|---|---|
| **layout** | |
| `app` | `page` (string, reflected as `data-fs-page`), `header`, `mobileNav`, `main`/`children`, `footer`, `after`. Renders `.fs-app#fs-app`, skip link, `<main id="fs-main">`, preview banner when `ctx.preview`, and the toast region |
| `container` | `children`, `size: 'narrow'\|'default'\|'wide'`, `tag` |
| `layout` | `title` (h1), `subtitle`, `breadcrumbs:[{label,url}]`, `actions`, `main`/`children`, `aside`, `asidePosition: 'start'\|'end'`, `sticky` |
| `grid` | `items:[SafeHtml]` or `children`, `size: 'sm'\|'md'\|'lg'` (min column), `emptyTitle`, `label` (makes it a list) |
| `responsive` | `children`, `from: 'tablet'\|'desktop'`, `until: 'tablet'\|'desktop'`, `scroll: true` + `label` (keyboard-scrollable wide table) |
| **navigation** | |
| `header` | `links:[{label,url,active,external,children?}]`, `cartCount`, `search` (SafeHtml; default = link to `/search`), `locales:[{code,label,url,active?}]`, `currencies:['SAR']`, `announcement`, `sticky` (default true). Logo/name from `ctx.store`; account from `ctx.customer`; slots `header.start`, `header.end` |
| `footer` | `columns:[{title,links}]`, `social:[{type,url}]`, `payments:['mada','visa']`, `description`, `taxNumber`, `contact:{phone,email,whatsapp}`; slot `footer.before` |
| `navbar` | `links`, `label` |
| `mobileNav` | drawer: `links`, `locales`, `currencies`; bottom bar: `variant:'tabbar'`, `current:'home\|products\|search\|cart\|account'`, `cartCount` |
| `sidebar` | `title`, `links:[{label,url,active,icon?}]` or `groups:[{title,links}]`, `children` |
| **auth / account** | |
| `auth` | `step:'login'\|'otp'\|'register'`, `title`, `subtitle`, `redirect` (local path), `children`; other props are passed to the step |
| `login` | `phone`, `country` (ISO), `countries:[ISO]`, `redirect` |
| `otp` | `challengeId`, `phone`, `expiresIn`, `resendIn` (60), `length` (6), `devCode`, `redirect` |
| `register` | `name`, `email`, `redirect` (profile completion after OTP) |
| `account` | `customer` (default `ctx.customer`), `section`, `links` (default account navigation), `children` (default profile form); slot `account.after` |
| **cart** | |
| `cart` | `cart` (contract Cart); slots `cart.before-items`, `cart.after-summary` |
| `cartItem` | `item`, `readonly`, `compact` |
| `cartSummary` | `cart`, `cta` (default true), `coupon` (default true) |
| `cartQuantity` | `itemId`, `value`, `min` (1), `max`, `label`; without `itemId` it is a plain form control (`name`, default `quantity`) for product pages |
| **checkout** | |
| `checkout` | `cart`, `customer`, `addresses`, `shippingMethods`, `paymentMethods`, `wallet`, `country`. Guest → shows `auth` step first; slot `checkout.before` |
| `checkoutForm` | same data as `checkout` |
| `checkoutSummary` | `cart`, `submit` (bool; the button that submits `#fs-checkout-form`) |
| `coupon` | `coupon:{code,label}\|null`, `issue:{code,reason}?` (a kept code that no longer applies) |
| `priceCalculator` | `cart` (or `totals, taxIncluded, coupon, requiresShipping, shippingMethod, walletApplied?, amountDue?`) — display only |
| **payment** | |
| `payment` | `order`, `payment:{id,status}?`, `methods` — pay / retry an unpaid order |
| `paymentMethods` | `methods:[{id,label?,description?,kind?,available?,reason?,fee?,total?}]` or `['card']`; `reason:'physical_only'` is left out, `'not_in_area'` is disabled with its reason; `selected` (`null` = none), `name` (`paymentMethod`) |
| `paymentStatus` | `status:'pending'\|'paid'\|'failed'\|'refunded'`, `paymentId?`, `orderNumber`, `amount?`, `poll` (default: true while pending), `title?`, `text?` |
| **orders** | |
| `orderConfirmation` | `order`, `payment?`; includes payment status, transfer or cash instructions (`order.payment.instructions`), deliverables, items, totals; slot `order-confirmation.after` |
| `orderHistory` | `orders` (array or `{items,page,pageSize,total}`), `pageUrl(n)?` |
| `orderTracking` | `order` |
| **subscriptions** | |
| `subscription` | `subscriptions:[]` or `subscription` |
| `subscriptionStatus` | `subscription`, `now?` (ISO, for deterministic rendering) |
| `subscriptionRenewal` | `subscription` |
| **shared** | |
| `modal` | `id`, `title`, `body`/`children`, `footer`, `size:'sm'\|'md'\|'lg'`, `open`, `alert` |
| `notification` | none = live region (already in `app`); `message`+`type:'success'\|'error'\|'info'\|'warning'` = one inline notice |
| `error` | `title`, `message`, `code`, `retry` (bool), `action:{label,url}` |
| `loading` | `variant:'spinner'\|'lines'\|'cards'`, `count`, `label` |
| **extensions** | |
| `shipping` | `methods:[{id,name,description?,price:Money,estimate?}]`, `selected`, `name` (`shippingMethodId`), `place?` (destination named in the empty state), `retryAction?`. At checkout the client reloads it for every new destination |
| `address` | `mode:'manage'\|'select'\|'form'`, `addresses`, `address`, `selected`, `country` |
| `wallet` | `balance:Money`, `transactions:[{id,amount:Money,note,createdAt}]`, `variant:'panel'\|'toggle'` |
| `loyalty` | `points`, `value:Money?`, `transactions:[{id,points,note,createdAt}]`, `nextReward:{points,label}?` |

Headings: `cart`, `checkout`, `payment`, `orderConfirmation` and `auth` render their own `<h1>`; do not also pass `layout({ title })`.
`orderHistory`, `account`, `subscription`, `wallet`, `loyalty`, `address` do not: use `layout({ title, main })`.

## Actions (delegated; usable from any markup, including fs-custom)

`data-fs-action="cart.add"` + `data-fs-product-id`, `data-fs-variant-id?`, `data-fs-quantity?` on a button, or
`<form data-fs-form="cart.add">` with `productId`, `variantId`, `quantity`, `bookingSlotId`, `fields.<id>` controls. Others:
`cart.remove|increment|decrement` (`data-fs-id`), `coupon.remove`, `currency.set` (`data-fs-value` or select), `nav.open`, `nav.toggle`,
`modal.open` (`data-fs-target="<modal id>"`), `modal.close`, `auth.logout`, `auth.resend`, `auth.change-phone`, `payment.pay` (`data-fs-order`),
`subscription.renew|cancel` (`data-fs-id`), `address.edit|remove|new`, `copy` (`data-fs-value`), `ui.retry`, `toast.close`,
`wishlist.toggle` (`data-fs-product-id`, `aria-pressed`).
After a 401 the client goes to `/login?redirect=<path>`: pass that query value to `auth({ redirect })` (it is reduced to a local path).
Forms: `cart.add coupon.apply auth.request auth.verify account.update address.save checkout.submit`.
Live bindings: `data-fs-bind="cart.count"`, `data-fs-bind="cart.total"`.

## Shared helpers

- `shared/html.js`: `html`, `raw`, `escapeHtml`, `SafeHtml`, `safeUrl`, `attrs(obj)`, `cx(...)`, `jsonScript(id, data)`.
- `shared/i18n.js`: `createI18n({ locale, dictionaries: [json, ...], fallback?: [json, ...] }) => { t, has, locale, dir }`.
  Dictionaries are flat (`"core.cart.title": "…"`) or nested. Plural values are objects by CLDR category, chosen by `vars.count`.
- `shared/money.js`: `formatMoney(money, locale)`, `CURRENCY_EXPONENTS` (the only list of zero- and three-decimal currencies), `exponentOf(code)`, `toDecimalString(money)`, `parseMajor(text, code)` (`null` for malformed groups such as `1,2` or excess decimals), `isZero(money)`.
- `shared/slot.js`: `slot(name, ctx)`. `shared/icons.js`: `icon(name, {size})`. `shared/state.js`: `resolveState`, `view`.
- `css.js`: `cssFiles:[{layer,file}]`, `layerOrder`.

## Client

```js
import { createFs } from '/assets/fs-core/fs-sdk.js';
import { loadTheme, readPageData } from '/assets/fs-core/fs-theme-loader.js';
import { initCore } from '/assets/fs-core/client/index.js';
const data = readPageData();                       // <script type="application/json" id="fs-data">
const fs = createFs(data.config);                  // { apiBase, csrf, locale, currency, preview, storeId }
loadTheme({ fs, data });                           // data.theme = { id, version, contract, settings }
initCore({ fs, root: document.getElementById('fs-app'), components, ctx, cart: data.cart });   // emits fs:app:initiated
```
`components` = fs-core index merged with fs-custom index. `ctx` on the client has the same shape as on the server (`slots` may be `{}`:
slot DOM rendered by the server is kept on re-render). `cart` is optional; without it the cart and checkout pages fetch it once. `initCore` returns `{ toast, confirm, dialog, openModal, closeModal, action(name, fn), form(name, fn), destroy }`. The client never computes money; every amount comes from a server response.
