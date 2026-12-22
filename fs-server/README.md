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
| `jobs/` | Expiry, scheduled themes, refund retries. Safe with several instances |

## Isolation

The server connects as `fs_app`, which owns nothing and cannot bypass row level security. `withStore` sets `fs.store_id` for one transaction; without it every tenant table looks empty. Foreign keys include `store_id`. The few lookups that must cross stores (host to store, invoice reference to store, due jobs) are `SECURITY DEFINER` functions owned by `fs_definer`.

## Money

Integers in minor units (KWD has 3 decimals, JPY 0). Prices come from the database; a request that carries an amount is refused. Rounding is half up, once per step:

1. Currency conversion, per unit price, then multiplied by quantity
2. Percentage discount, on the subtotal
3. Tax, on subtotal minus discount plus shipping

An order stores its currency, rate, tax and totals, so later changes never alter it.

## Payments

An order becomes paid only through a webhook whose signature, time, amount, currency and order number all match. Events are deduplicated. Money that arrives for a cancelled or already paid order is refunded automatically. Refunds are written first and sent afterwards, with retries.

Only `sandbox` is included. In production it works only for a store whose `sandbox` setting is on.

To add Moyasar, Tap, Stripe or another gateway:

1. Create `providers/payments/<id>.js` with the interface documented in `providers/payments/index.js`.
2. `verifyWebhook` must check the gateway's signature over the raw body with `crypto.timingSafeEqual`, and throw otherwise. Return the amount in minor units.
3. `createPayment` passes `paymentId`, and `refund` passes `refundId`, as the gateway's idempotency key.
4. Register it in the `providers` map. List keys in `secretFields`: they are encrypted, and never returned.
5. Point the gateway at `https://<store host>/webhooks/payments/<id>` and add tests based on `tests/payments.test.js`.

## Production

- Set `FS_ENV=production`, `FS_SECRET`, `DATABASE_APP_URL`, `FS_ROOT_DOMAIN` and an SMS provider. Run migrations with `DATABASE_ADMIN_URL`, then start the server without it.
- `deploy/Caddyfile` provides TLS, including certificates on demand for verified custom domains. Set `FS_TRUST_PROXY=1` behind it.
- Create the first platform owner in SQL: insert into `users` with `platform_role = 'platform_owner'` and a hash from `hashPassword` in `lib/crypto.js`.
- Back up PostgreSQL, the uploads directory and `FS_SECRET` together.
