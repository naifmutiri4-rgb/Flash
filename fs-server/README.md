# fs-server

HTTP API, tenant data and jobs. Node 22 and PostgreSQL 16; the HTTP contract is `fs-docs/CONTRACT.md`.

## Run

```sh
node fs-server/scripts/migrate.js        # creates roles and database if missing, applies SQL, imports fs-themes/*
node fs-server/scripts/seed.js           # stores demo and atlas; add --reset to empty the database first
node fs-server/index.js                  # in development also applies new migrations; http://demo.localhost:4100  http://atlas.localhost:4100  http://admin.localhost:4100
npm run test:server                      # real PostgreSQL and HTTP; recreates FS_TEST_DB (default fs_server_test); parallel runs wait for each other
```

To run beside another developer, give each their own names:

```sh
export FS_DB_NAME=fs_me FS_PORT=4123 FS_DATA_DIR=/tmp/fs-me
```

Dashboard users (development only, password `fs-dev-password`): `owner@fs.test`, `merchant@demo.test`, `designer@demo.test`, `support@demo.test`, `merchant@atlas.test`. Customers sign in by phone; outside production the response of `auth/otp/request` carries `devCode`. Coupon: `WELCOME10`.

`*.localhost` resolves to loopback in browsers. For curl: `curl --noproxy '*' http://demo.localhost:4100/api/v1/products`. Mutations need the session cookie, `X-FS-CSRF` and a matching `Origin`. Every setting is in `.env.example`.

## Layout

| Path | Role |
|---|---|
| `db/migrations/` | Schema, row level security, triggers. Applied files never change; add a new one |
| `services/` | Business rules. All SQL runs through `db.withStore(storeId, fn)` |
| `api/` | Route tables. An admin route without a known permission stops the boot |
| `http/` | Hosts, sessions, CSRF, CSP, body limits |
| `providers/` | Payment and SMS interfaces |
| `jobs/` | Expiry, scheduled themes, refund retries, events and deliveries. Safe with several instances |

## Isolation

The server connects as `fs_app`, which owns nothing and cannot bypass row level security. `withStore` sets `fs.store_id` for one transaction; without it every tenant table looks empty. Foreign keys include `store_id`. The few lookups that must cross stores (host to store, invoice reference to store, due jobs) are `SECURITY DEFINER` functions owned by `fs_definer`.

## Platform mode

`FS_PLATFORM_MODE` is `private` by default: the platform belongs to one owner, who may run several stores. `migrate.js` writes the mode to the database, and the server refuses to start when the two differ.

| | private | open |
|---|---|---|
| Who creates stores | the platform owner | the platform owner |
| Merchant of a new store | the owner, unless `merchantEmail` names someone | only the person named |
| Owner approves a theme they uploaded | with `confirmSelfApproval: true` and a note; audited as `theme.transition.self_approved` | refused |
| Second platform owner from `create-owner.js` | needs `--force` | allowed |

In both modes staff join by invitation, the dashboard and theme market need a login, stores stay isolated, and a theme passes every guard and lifecycle step.

## Invitations

There is no email provider, so an invitation is a one-time link that the inviter hands over. It lasts 7 days and is bound to one store, one role and its issuer. The membership starts when it is accepted, never before.

- **New person** (no password yet): the link sets the first password. That is refused when the account has a platform role, or belongs to or is invited by another store. The rule is checked when the link is issued and again, with the account locked, when it is used.
- **Existing account:** the link adds the store only while that same account is signed in. It never changes a password.
- Inviting an address again replaces its link. A link stops working when it is cancelled, or when its issuer is no longer a merchant of the store.
- A store whose merchant has not accepted yet has no merchant. Until it does, the platform owner can renew or cancel its invitations, or invite their own email to become its merchant.
- Only `scripts/create-owner.js` makes links for platform accounts. Promoting an existing account removes its password, sessions and open links.
- The server's database role cannot insert members for other people. `db/migrations/007_bound_invites.sql` holds all of these rules.

| Route under `/api/admin/v1` | |
|---|---|
| `POST stores/:id/members` | `{ email, name?, role }` → 201 `{ id, status: 'pending', email, name, role, createdAt, expiresAt, invite: { token, expiresIn } }`, the token shown this once. `ALREADY_MEMBER`, `INVITE_UNAVAILABLE` (no reason given on purpose) |
| `GET stores/:id/invites` · `DELETE stores/:id/invites/:id` | Open ones · 204. Both need `members:invite` |
| `POST auth/invite` | `{ token }` → `{ email, role, storeName, action: 'set_password'\|'accept'\|'sign_in'\|'switch_account' }` |
| `POST auth/accept-invite` | `{ token, password? }` → `{ ok, storeId }`. `INVITE_INVALID`, `INVITE_PASSWORD_REQUIRED`, `INVITE_SIGN_IN`, `INVITE_WRONG_ACCOUNT` |
| `POST auth/confirm` | `{ password }` → `{ ok, minutes }`. Needed before inviting, changing a role, payment settings and store code; otherwise 403 `PASSWORD_REQUIRED` |
| `POST auth/password` | `{ current, password }` → `{ ok }`. Ends every other session of that person. `WRONG_PASSWORD` |

## Limits

- **Sign-in:** counted per account and network (an IPv6 /64 counts as one address), with a lower-rate total per account. A browser that signed in before has a signed cookie (`fs_admin_dev`, `fs_dev`) with its own allowance, so strangers cannot lock its owner out. The cookie does not replace the password or the code. A new browser can still be made to wait while an account is under attack from many networks.
- **Password checks while signed in:** 10 per account in 15 minutes, whichever network they come from.
- **Sign-in codes:** at most 20 a day to one number from unknown browsers. Past 500 an hour in one store, each network gets 3 an hour, and the log warns.
- **Orders:** 60 an hour per network, 20 per customer, and at most `FS_MAX_OPEN_ORDERS` (5) unpaid orders open per customer.

## Money

Integers in minor units (KWD has 3 decimals, JPY 0). Prices come from the database; a request that carries an amount is refused. Rounding is half up, once per step:

1. Currency conversion, per unit price, then multiplied by quantity
2. Percentage discount, on the subtotal
3. Tax, on subtotal minus discount plus shipping

An order stores its currency, rate, tax and totals, so later changes never alter it.

## Digital delivery

Digital and subscription products can deliver encrypted codes. `digital.fields` turns one code into several labelled values, for example a user name, a password and a server. A renewal keeps the same credentials unless `digital.renewal` is `new`.

`stockPolicy` decides what happens without codes. `deny` (the default) shows the product as sold out. `manual` accepts the order: once it is paid it is `fulfilment: 'awaiting_stock'`, and new codes go to the oldest paid order first. A first subscription period starts when its credentials arrive. Nothing digital is delivered before payment.

## Payments

**An order becomes paid in only two ways: through a verified webhook, or through an audited merchant confirmation.** (An order with nothing left to pay, because of the wallet or a full discount, is settled by the server.)

A webhook counts only when its signature, time, amount, currency and order number all match. Events are deduplicated. Money that arrives for a cancelled or already paid order is refunded automatically. Refunds are written first and sent afterwards, with retries.

A fully refunded order becomes `refunded` only when the money has gone back. Until then its status stays, its content is withdrawn, and `payment.status` is `refund_pending`, or `refund_failed` after 8 attempts. `POST orders/:number/refunds/:id/retry` (`orders:refund`, audited) sends the same refund again under the same id.

Bank transfer and cash on delivery have no gateway. The merchant confirms them with `POST orders/:number/confirm-payment`, which needs the `orders:payment` permission, an `Idempotency-Key` and the exact amount due. The entry is audited, and the database refuses such a payment without a named person.

- Bank details appear only on the unpaid order, to its owner. A customer's transfer reference is a note; it never changes the payment.
- Cash on delivery is for carts with physical products only. The server prices its fee and checks its countries and cities. The order may ship before it is paid, but it cannot be completed.
- Unconfirmed orders expire after `expiryHours` (48 hours for transfers and 14 days for cash by default), except cash orders already being processed.
- A refund of either to the original method is only recorded: the merchant returns the money themselves.

Only `sandbox` is included. **It never works in production**, whatever the store's `sandbox` setting says, because anyone could "pay" with it and receive real codes. Until a real gateway is added, a production store takes bank transfers and cash on delivery.

To add Moyasar, Tap, Stripe or another gateway:

1. Create `providers/payments/<id>.js` with the interface documented in `providers/payments/index.js`.
2. `verifyWebhook` must check the gateway's signature over the raw body with `crypto.timingSafeEqual`, and throw otherwise. Return the amount in minor units.
3. `createPayment` passes `paymentId`, and `refund` passes `refundId`, as the gateway's idempotency key.
4. Register it in the `providers` map. List keys in `secretFields`: they are encrypted, and never returned.
5. Point the gateway at `https://<store host>/webhooks/payments/<id>` and add tests based on `tests/payments.test.js`.

## Events, webhooks and notifications

A change and its event are written in one transaction (`services/events.js`, table `events`), so neither exists without the other. The jobs turn each event into one row in `deliveries` per receiver, and send them in a lane of their own: a slow receiver does not hold up refunds or expiry.

Events: `order.created` `order.paid` `order.shipped` `order.fulfilled` `order.cancelled` `refund.succeeded` `refund.failed` `subscription.activated` `subscription.renewed` `subscription.expiring` `subscription.expired` `subscription.cancelled` `stock.low` `theme.published` `theme.rolled_back`. Their data is ids, numbers, statuses and amounts, never names, phones, addresses or codes. `order.fulfilled` comes once: when the last code or link of an order without shipping is out, or when the merchant marks the order delivered or completed.

```
pending -> running -> succeeded
              |-----> retrying -> running ...
              '-----> dead        (sent again only by hand)
```

- **At least once, in any order.** A worker may stop between sending and noting it, so exactly once is impossible. Every attempt of one event has the same `Idempotency-Key`: receivers must ignore an id they have seen. Order by `createdAt`, not by arrival.
- **Retries:** at most 12 attempts. The wait is random between 0 and 30 s, 1 min, 2 min ... 6 h (at least 1 s). `Retry-After` is honoured up to 1 h. Timeouts, connection and certificate errors, 408, 425, 429 and 5xx are tried again. Other 4xx, redirects and refused addresses go straight to `dead`.
- **Crash:** a worker holds a delivery for 60 s. After that another takes over, and the first can no longer write its result. The clocks of several instances must agree to within a few seconds.
- **Pause:** after 10 failures in a row over at least an hour, an endpoint is `paused`: its deliveries wait until someone sets it to `active`. `disabled` is the merchant's own switch: open deliveries go to `dead`, and new events create none for it.
- **History:** succeeded deliveries are kept for 30 days; events, with everything still attached to them, for 90.
- **Other jobs** that fail on a row wait up to 15 s, 30 s ... 1 h before that row's next try, and never give up. Refunds keep their own schedule.

### Receiving a webhook

`POST` with JSON `{ id, type, createdAt, storeId, data }`. Answer 2xx within 10 seconds; the body of the answer is ignored. Headers: `Idempotency-Key` (= `id`), `X-FS-Event`, `X-FS-Delivery`, and `X-FS-Signature: t=<unix>,v1=<hex>`, with two `v1` values for 24 hours after a rotation.

```js
const [t, ...v1] = header.split(',').map((x) => x.split('=')[1]);
const mine = crypto.createHmac('sha256', secret).update(`${t}.${rawBody}`).digest();   // secret: the whole whsec_... text
const ok = Math.abs(Date.now() / 1000 - t) < 300 && v1.some((x) => { const b = Buffer.from(x, 'hex'); return b.length === mine.length && crypto.timingSafeEqual(b, mine); });
```

Only `https` on port 443 or 8443 to public addresses. The name is resolved once per delivery, one private address refuses it, and the connection goes to the address that was checked. Redirects are not followed. `FS_WEBHOOK_ALLOW_LOOPBACK=1` allows this machine (also over `http`) for development; production refuses to start with it.

### Admin routes

Under `/api/admin/v1/stores/:id`. Reading needs `automation:read` and changes need `automation:write`; the merchant role has both. Every change is audited, without secrets and with only the host of a URL.

| Route | |
|---|---|
| `GET webhooks` | `{ items, eventTypes, ... }`. Item: `{ id, url, description, events, status: 'active'\|'paused'\|'disabled', consecutiveFailures, failingSince, pausedAt, previousSecretUntil, waiting, dead, createdAt, updatedAt }` |
| `POST webhooks` | `{ url, events: ['order.paid'] or ['*'], description? }` → 201, the item and `secret`, **shown this once**. At most 10 per store (`TOO_MANY_WEBHOOKS`) |
| `GET webhooks/:id` · `DELETE webhooks/:id` | One item, without the counts · 204 |
| `PATCH webhooks/:id` | `{ url?, events?, description?, status?: 'active'\|'disabled' }`. `active` also resumes a paused one |
| `POST webhooks/:id/rotate-secret` | `{ expireOldNow?: false }` → the item and the new `secret`, shown this once |
| `GET deliveries` | `?status=dead,retrying&type&channel&endpointId&eventId&page&pageSize`. Item: `{ id, event: { id, type, createdAt }, channel: 'webhook'\|'customer_sms'\|'merchant_sms', endpoint: { id, url, status }\|null, status, attempts, maxAttempts, redrives, nextAttemptAt, lastError, lastStatus, canRedrive, createdAt, updatedAt }` |
| `GET deliveries/:id` | The same, with `data` |
| `POST deliveries/:id/redrive` | Dead ones only (`NOT_DEAD`), to an active endpoint (`ENDPOINT_NOT_ACTIVE`) |
| `POST deliveries/redrive` | `{ endpointId?, type?, channel?: 'webhook' }` → `{ redriven }`, up to 1000 at a time |
| `GET notifications` · `PATCH notifications` | `{ customerEvents, merchantEvents, merchantPhone, lowStockThreshold }`; reading adds `smsAvailable` and `available: { customer, merchant }` |

`lastError` is one of: `http_<status>`, `timeout`, `connection_failed`, `tls_error`, `dns_failed`, `blocked_address`, `https_required`, `port_not_allowed`, `invalid_url`, `redirect_refused`, `endpoint_disabled`, `endpoint_deleted`, `recipient_missing`, `sms_failed`, `sms_not_configured`, `worker_lost`, `internal_error`. What the receiver answered is not stored.

SMS notifications use the SMS provider and are off until the merchant chooses events, because messages cost money. A gateway without idempotency support may send a message twice after a timeout.

To add an event, add it to `EVENTS` and call `emit` inside the transaction of the change. To add a channel, add a handler and its route in `services/automation.js`, and its name to the `channel` check in a new migration.

## Production

- Outside production the server refuses to start with a public `FS_ROOT_DOMAIN` or `FS_BIND`, or with `FS_TRUST_PROXY`.
- Set `FS_ENV=production`, `FS_SECRET`, `DATABASE_APP_URL`, `FS_ROOT_DOMAIN` and an SMS provider. The sample database passwords of `.env.example` are refused. Run migrations with `DATABASE_ADMIN_URL`, then start the server without it.
- `deploy/Caddyfile` provides TLS, including certificates on demand for verified custom domains. Set `FS_TRUST_PROXY=1` behind it.
- Create the platform owner after migrating: `node fs-server/scripts/create-owner.js --email you@example.com --name "Your name"`. It prints a link that works once, for 7 days; you choose the password in the browser. Running it again before that gives a new link. Links from before migration 007 no longer work; run it again. `--reset` replaces a forgotten password and ends that owner's sessions.
- `scripts/seed.js` is demo data and refuses to run in production.
- Back up PostgreSQL, the uploads directory and `FS_SECRET` together.
