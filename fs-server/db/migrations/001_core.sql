-- FS platform schema. Run by the migration owner (never by fs_app).
-- Every tenant table: store_id NOT NULL, PRIMARY KEY (store_id, ...), composite FKs, RLS ENABLE + FORCE (applied in 002).

CREATE FUNCTION fs_ctx_store() RETURNS uuid LANGUAGE sql STABLE
  AS $$ SELECT nullif(current_setting('fs.store_id', true), '')::uuid $$;
CREATE FUNCTION fs_ctx_user() RETURNS uuid LANGUAGE sql STABLE
  AS $$ SELECT nullif(current_setting('fs.user_id', true), '')::uuid $$;

-- ---------------------------------------------------------------- platform
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  name text NOT NULL DEFAULT '',
  password_hash text,
  platform_role text CHECK (platform_role IN ('platform_owner')),
  disabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE admin_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash bytea NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE TABLE user_invites (
  token_hash bytea PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz
);
CREATE TABLE rate_limits (
  bucket text NOT NULL,
  window_start timestamptz NOT NULL,
  hits int NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (bucket, window_start)
);
CREATE TABLE stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$'),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- tenant: settings
CREATE TABLE store_settings (
  store_id uuid PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE,
  logo text, favicon text,
  description jsonb NOT NULL DEFAULT '{}',
  locales text[] NOT NULL DEFAULT '{ar}',
  default_locale text NOT NULL DEFAULT 'ar',
  country text NOT NULL DEFAULT 'SA' CHECK (country ~ '^[A-Z]{2}$'),
  base_currency text NOT NULL DEFAULT 'SAR' CHECK (base_currency ~ '^[A-Z]{3}$'),
  tax_rate_bps int NOT NULL DEFAULT 0 CHECK (tax_rate_bps BETWEEN 0 AND 10000),
  tax_included boolean NOT NULL DEFAULT true,
  tax_number text NOT NULL DEFAULT '',
  policies jsonb NOT NULL DEFAULT '{}',
  contact jsonb NOT NULL DEFAULT '{}',
  social jsonb NOT NULL DEFAULT '{}',
  seo jsonb NOT NULL DEFAULT '{}',
  loyalty jsonb NOT NULL DEFAULT '{"enabled":false,"pointsPerUnit":1}',
  sandbox boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (default_locale = ANY (locales))
);
CREATE TABLE store_currencies (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  code text NOT NULL CHECK (code ~ '^[A-Z]{3}$'),
  rate numeric(20,8) NOT NULL CHECK (rate > 0),
  PRIMARY KEY (store_id, code)
);
CREATE TABLE store_counters (
  store_id uuid PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE,
  order_seq bigint NOT NULL DEFAULT 1000
);
CREATE TABLE store_members (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('merchant','designer','support')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, user_id)
);
CREATE TABLE store_domains (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  domain text NOT NULL CHECK (domain = lower(domain)),
  token text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified')),
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, domain)
);
-- Any store may claim a domain; only one can ever hold it verified.
CREATE UNIQUE INDEX store_domains_verified ON store_domains (domain) WHERE status = 'verified';

-- ---------------------------------------------------------------- tenant: customers
CREATE TABLE customers (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  phone text NOT NULL CHECK (phone ~ '^\+[1-9][0-9]{7,14}$'),
  name text NOT NULL DEFAULT '', email text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz,
  PRIMARY KEY (store_id, id), UNIQUE (store_id, phone)
);
CREATE TABLE sessions (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  token_hash bytea NOT NULL UNIQUE,
  customer_id uuid,
  currency text, locale text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (store_id, id),
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id) ON DELETE CASCADE
);
CREATE TABLE otp_challenges (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL,
  phone text NOT NULL,
  code_hash bytea NOT NULL,
  attempts int NOT NULL DEFAULT 0,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (store_id, id)
);
CREATE TABLE addresses (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL,
  label text NOT NULL DEFAULT '', name text NOT NULL, phone text NOT NULL DEFAULT '',
  country text NOT NULL, city text NOT NULL, district text NOT NULL DEFAULT '',
  street text NOT NULL DEFAULT '', building text NOT NULL DEFAULT '', postal_code text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '', is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id),
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX addresses_default ON addresses (store_id, customer_id) WHERE is_default;

-- ---------------------------------------------------------------- tenant: catalog
CREATE TABLE categories (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  slug text NOT NULL, title jsonb NOT NULL, description jsonb NOT NULL DEFAULT '{}',
  image text, parent_id uuid, sort int NOT NULL DEFAULT 0, hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, slug),
  FOREIGN KEY (store_id, parent_id) REFERENCES categories(store_id, id) ON DELETE SET NULL (parent_id),
  CHECK (parent_id IS NULL OR parent_id <> id)
);
CREATE TABLE products (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  type text NOT NULL CHECK (type IN ('physical','digital','service','booking','subscription')),
  title jsonb NOT NULL, description jsonb NOT NULL DEFAULT '{}',
  price bigint NOT NULL CHECK (price >= 0),
  compare_at bigint CHECK (compare_at >= 0),
  options jsonb NOT NULL DEFAULT '[]',
  plan jsonb, digital jsonb, fields jsonb NOT NULL DEFAULT '[]',
  featured boolean NOT NULL DEFAULT false, badge jsonb,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','draft','archived')),
  seo jsonb NOT NULL DEFAULT '{}',
  search_text text NOT NULL DEFAULT '',
  rating_average numeric(3,2) NOT NULL DEFAULT 0, rating_count int NOT NULL DEFAULT 0,
  sales_count int NOT NULL DEFAULT 0, sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(), updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  PRIMARY KEY (store_id, id), UNIQUE (store_id, slug),
  CHECK (type <> 'subscription' OR plan IS NOT NULL)
);
CREATE INDEX products_list ON products (store_id, status, sort, created_at DESC);
CREATE TABLE product_categories (
  store_id uuid NOT NULL, product_id uuid NOT NULL, category_id uuid NOT NULL,
  PRIMARY KEY (store_id, product_id, category_id),
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, category_id) REFERENCES categories(store_id, id) ON DELETE CASCADE
);
CREATE TABLE product_images (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), product_id uuid NOT NULL,
  url text NOT NULL, alt jsonb NOT NULL DEFAULT '{}', width int, height int, sort int NOT NULL DEFAULT 0,
  PRIMARY KEY (store_id, id),
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE CASCADE
);
CREATE INDEX product_images_product ON product_images (store_id, product_id, sort);
-- Every product owns at least its default variant; stock and purchasable price live here only.
CREATE TABLE product_variants (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), product_id uuid NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  option_value_ids text[] NOT NULL DEFAULT '{}',
  sku text NOT NULL DEFAULT '',
  price bigint CHECK (price >= 0),            -- NULL = product price
  stock int CHECK (stock >= 0),               -- NULL = not tracked
  plan_interval text CHECK (plan_interval IN ('week','month','year')),
  plan_interval_count int CHECK (plan_interval_count > 0),
  active boolean NOT NULL DEFAULT true, sort int NOT NULL DEFAULT 0,
  PRIMARY KEY (store_id, id), UNIQUE (store_id, product_id, id),
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX product_variants_default ON product_variants (store_id, product_id) WHERE is_default;
CREATE INDEX product_variants_product ON product_variants (store_id, product_id, sort);
CREATE TABLE booking_slots (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), product_id uuid NOT NULL,
  starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
  capacity int NOT NULL DEFAULT 1 CHECK (capacity >= 0), booked int NOT NULL DEFAULT 0,
  PRIMARY KEY (store_id, id), UNIQUE (store_id, product_id, id), UNIQUE (store_id, product_id, starts_at),
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE CASCADE,
  CHECK (ends_at > starts_at), CHECK (booked >= 0 AND booked <= capacity)
);
CREATE TABLE pages (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  slug text NOT NULL, title jsonb NOT NULL, body jsonb NOT NULL DEFAULT '{}', published boolean NOT NULL DEFAULT true,
  seo jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, slug)
);
CREATE TABLE uploads (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  file text NOT NULL, original_name text NOT NULL, mime text NOT NULL, bytes int NOT NULL,
  width int, height int, sha256 text NOT NULL, uploaded_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, file)
);
CREATE TABLE shipping_methods (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  name jsonb NOT NULL, description jsonb NOT NULL DEFAULT '{}',
  price bigint NOT NULL CHECK (price >= 0), free_over bigint CHECK (free_over >= 0),
  countries text[] NOT NULL DEFAULT '{}', cities text[] NOT NULL DEFAULT '{}',
  min_days int, max_days int, active boolean NOT NULL DEFAULT true, sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id)
);
CREATE TABLE coupons (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  code text NOT NULL CHECK (code = upper(code)),
  type text NOT NULL CHECK (type IN ('percent','fixed','free_shipping')),
  value bigint NOT NULL DEFAULT 0 CHECK (value >= 0),  -- percent: basis points; fixed: base-currency minor units
  max_discount bigint CHECK (max_discount >= 0),
  min_subtotal bigint NOT NULL DEFAULT 0 CHECK (min_subtotal >= 0),
  usage_limit int CHECK (usage_limit >= 0), per_customer_limit int CHECK (per_customer_limit >= 0),
  used_count int NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  starts_at timestamptz, ends_at timestamptz, active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, code),
  CHECK (type <> 'percent' OR value BETWEEN 1 AND 10000)
);

-- ---------------------------------------------------------------- tenant: cart
CREATE TABLE carts (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  session_id uuid, customer_id uuid,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','ordered','merged')),
  coupon_id uuid, shipping_method_id uuid, country text, city text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id),
  FOREIGN KEY (store_id, session_id) REFERENCES sessions(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, coupon_id) REFERENCES coupons(store_id, id) ON DELETE SET NULL (coupon_id),
  FOREIGN KEY (store_id, shipping_method_id) REFERENCES shipping_methods(store_id, id) ON DELETE SET NULL (shipping_method_id),
  CHECK ((session_id IS NULL) <> (customer_id IS NULL))
);
CREATE UNIQUE INDEX carts_guest ON carts (store_id, session_id) WHERE status = 'active' AND customer_id IS NULL;
CREATE UNIQUE INDEX carts_customer ON carts (store_id, customer_id) WHERE status = 'active' AND customer_id IS NOT NULL;
CREATE TABLE cart_items (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), cart_id uuid NOT NULL,
  product_id uuid NOT NULL, variant_id uuid NOT NULL, booking_slot_id uuid,
  quantity int NOT NULL CHECK (quantity BETWEEN 1 AND 999), fields jsonb NOT NULL DEFAULT '{}',
  line_key text NOT NULL, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, cart_id, line_key),
  FOREIGN KEY (store_id, cart_id) REFERENCES carts(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, product_id, variant_id) REFERENCES product_variants(store_id, product_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, product_id, booking_slot_id) REFERENCES booking_slots(store_id, product_id, id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------- tenant: orders
CREATE TABLE subscriptions (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL, product_id uuid, variant_id uuid,
  product_title jsonb NOT NULL, status text NOT NULL CHECK (status IN ('active','expiring','expired','cancelled')),
  interval text NOT NULL CHECK (interval IN ('week','month','year')), interval_count int NOT NULL CHECK (interval_count > 0),
  price bigint NOT NULL CHECK (price >= 0), currency text NOT NULL,
  starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL, auto_renew boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), cancelled_at timestamptz,
  PRIMARY KEY (store_id, id),
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id),
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE SET NULL (product_id)
);
CREATE INDEX subscriptions_due ON subscriptions (ends_at) WHERE status IN ('active','expiring');
CREATE TABLE orders (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  number text NOT NULL, customer_id uuid NOT NULL,
  kind text NOT NULL DEFAULT 'order' CHECK (kind IN ('order','renewal')), subscription_id uuid,
  status text NOT NULL DEFAULT 'pending_payment'
    CHECK (status IN ('pending_payment','paid','processing','shipped','delivered','completed','cancelled','refunded')),
  currency text NOT NULL, fx_rate numeric(20,8) NOT NULL, tax_rate_bps int NOT NULL, tax_included boolean NOT NULL,
  subtotal bigint NOT NULL CHECK (subtotal >= 0), discount bigint NOT NULL DEFAULT 0 CHECK (discount >= 0),
  shipping bigint NOT NULL DEFAULT 0 CHECK (shipping >= 0), tax bigint NOT NULL DEFAULT 0 CHECK (tax >= 0),
  total bigint NOT NULL CHECK (total >= 0), base_total bigint NOT NULL CHECK (base_total >= 0),
  wallet_applied bigint NOT NULL DEFAULT 0 CHECK (wallet_applied >= 0 AND wallet_applied <= total),
  coupon jsonb, contact jsonb NOT NULL, address jsonb, shipping_method jsonb,
  payment_method text NOT NULL,
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed','refunded')),
  tracking_number text, tracking_url text,
  created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz, paid_at timestamptz,
  PRIMARY KEY (store_id, id), UNIQUE (store_id, number),
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id),
  FOREIGN KEY (store_id, subscription_id) REFERENCES subscriptions(store_id, id),
  CHECK (total = subtotal - discount + shipping + CASE WHEN tax_included THEN 0 ELSE tax END),
  CHECK (kind = 'order' OR subscription_id IS NOT NULL)
);
CREATE INDEX orders_customer ON orders (store_id, customer_id, created_at DESC);
CREATE INDEX orders_created ON orders (store_id, created_at DESC);
CREATE INDEX orders_expiry ON orders (expires_at) WHERE status = 'pending_payment';
CREATE UNIQUE INDEX orders_one_open_renewal ON orders (store_id, subscription_id) WHERE kind = 'renewal' AND status = 'pending_payment';
CREATE TABLE order_items (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), order_id uuid NOT NULL,
  product_id uuid, variant_id uuid, booking_slot_id uuid,
  slug text NOT NULL, title jsonb NOT NULL, type text NOT NULL, image jsonb, options_label jsonb NOT NULL DEFAULT '{}',
  sku text NOT NULL DEFAULT '', unit_price bigint NOT NULL CHECK (unit_price >= 0),
  quantity int NOT NULL CHECK (quantity > 0), line_total bigint NOT NULL,
  fields jsonb NOT NULL DEFAULT '{}', plan jsonb, digital jsonb, slot jsonb,
  stock_held int NOT NULL DEFAULT 0, sort int NOT NULL DEFAULT 0,
  PRIMARY KEY (store_id, id), CHECK (line_total = unit_price * quantity),
  FOREIGN KEY (store_id, order_id) REFERENCES orders(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE SET NULL (product_id),
  FOREIGN KEY (store_id, variant_id) REFERENCES product_variants(store_id, id) ON DELETE SET NULL (variant_id),
  FOREIGN KEY (store_id, booking_slot_id) REFERENCES booking_slots(store_id, id) ON DELETE SET NULL (booking_slot_id)
);
CREATE INDEX order_items_order ON order_items (store_id, order_id);
CREATE TABLE order_events (
  store_id uuid NOT NULL, id bigint GENERATED ALWAYS AS IDENTITY, order_id uuid NOT NULL,
  status text NOT NULL, note text NOT NULL DEFAULT '', at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (store_id, id),
  FOREIGN KEY (store_id, order_id) REFERENCES orders(store_id, id) ON DELETE CASCADE
);
CREATE INDEX order_events_order ON order_events (store_id, order_id, id);
CREATE TABLE booking_holds (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), slot_id uuid NOT NULL, order_item_id uuid NOT NULL,
  quantity int NOT NULL CHECK (quantity > 0), status text NOT NULL DEFAULT 'held' CHECK (status IN ('held','confirmed','released')),
  expires_at timestamptz,
  PRIMARY KEY (store_id, id), UNIQUE (store_id, order_item_id),
  FOREIGN KEY (store_id, slot_id) REFERENCES booking_slots(store_id, id),
  FOREIGN KEY (store_id, order_item_id) REFERENCES order_items(store_id, id) ON DELETE CASCADE
);
CREATE TABLE coupon_redemptions (
  store_id uuid NOT NULL, coupon_id uuid NOT NULL, order_id uuid NOT NULL, customer_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'used' CHECK (status IN ('used','released')),
  PRIMARY KEY (store_id, order_id),
  FOREIGN KEY (store_id, coupon_id) REFERENCES coupons(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, order_id) REFERENCES orders(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id)
);
CREATE TABLE digital_codes (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), product_id uuid NOT NULL, variant_id uuid,
  code_enc text NOT NULL, fingerprint text NOT NULL,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','reserved','delivered','revoked')),
  order_item_id uuid, created_at timestamptz NOT NULL DEFAULT now(), delivered_at timestamptz,
  PRIMARY KEY (store_id, id), UNIQUE (store_id, product_id, fingerprint),
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, variant_id) REFERENCES product_variants(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, order_item_id) REFERENCES order_items(store_id, id),
  CHECK ((status = 'available') = (order_item_id IS NULL))
);
CREATE INDEX digital_codes_free ON digital_codes (store_id, product_id) WHERE status = 'available';
CREATE INDEX digital_codes_item ON digital_codes (store_id, order_item_id) WHERE order_item_id IS NOT NULL;
CREATE TABLE subscription_periods (  -- one row per paid order item: activation/renewal exactly once
  store_id uuid NOT NULL, order_item_id uuid NOT NULL, subscription_id uuid NOT NULL,
  starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
  PRIMARY KEY (store_id, order_item_id),
  FOREIGN KEY (store_id, order_item_id) REFERENCES order_items(store_id, id),
  FOREIGN KEY (store_id, subscription_id) REFERENCES subscriptions(store_id, id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------- tenant: payments
CREATE TABLE payment_settings (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, provider text NOT NULL,
  enabled boolean NOT NULL DEFAULT false, public_config jsonb NOT NULL DEFAULT '{}', secrets_enc text,
  updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (store_id, provider)
);
CREATE TABLE payments (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), order_id uuid NOT NULL,
  provider text NOT NULL, provider_ref text NOT NULL, amount bigint NOT NULL CHECK (amount > 0), currency text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','refunded')),
  refunded_amount bigint NOT NULL DEFAULT 0 CHECK (refunded_amount >= 0 AND refunded_amount <= amount),
  redirect_url text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (provider, provider_ref),
  FOREIGN KEY (store_id, order_id) REFERENCES orders(store_id, id)
);
CREATE UNIQUE INDEX payments_one_pending ON payments (store_id, order_id) WHERE status = 'pending';
CREATE TABLE payment_events (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, provider text NOT NULL, event_id text NOT NULL,
  payment_id uuid, type text NOT NULL, body_hash text NOT NULL, outcome text NOT NULL DEFAULT 'received',
  received_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (store_id, provider, event_id),
  FOREIGN KEY (store_id, payment_id) REFERENCES payments(store_id, id)
);
CREATE TABLE refunds (  -- also an outbox: rows stay 'pending' until the provider confirms
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), order_id uuid NOT NULL, payment_id uuid,
  amount bigint NOT NULL CHECK (amount > 0), currency text NOT NULL,
  destination text NOT NULL CHECK (destination IN ('original','wallet')),
  reason text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','succeeded','failed')),
  attempts int NOT NULL DEFAULT 0, next_attempt_at timestamptz NOT NULL DEFAULT now(), last_error text,
  provider_ref text, created_by uuid REFERENCES users(id) ON DELETE SET NULL, created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id),
  FOREIGN KEY (store_id, order_id) REFERENCES orders(store_id, id),
  FOREIGN KEY (store_id, payment_id) REFERENCES payments(store_id, id)
);
CREATE TABLE idempotency_keys (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, scope text NOT NULL, key text NOT NULL,
  request_hash text NOT NULL, status int, response jsonb, created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, scope, key)
);

-- ---------------------------------------------------------------- tenant: engagement
CREATE TABLE reviews (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), product_id uuid NOT NULL, customer_id uuid,
  author text NOT NULL DEFAULT '', rating int NOT NULL CHECK (rating BETWEEN 1 AND 5), body text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  verified boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, product_id, customer_id),
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id) ON DELETE SET NULL (customer_id)
);
CREATE TABLE wishlist_items (
  store_id uuid NOT NULL, customer_id uuid NOT NULL, product_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, customer_id, product_id),
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, product_id) REFERENCES products(store_id, id) ON DELETE CASCADE
);
CREATE TABLE wallets (
  store_id uuid NOT NULL, customer_id uuid NOT NULL, balance bigint NOT NULL DEFAULT 0 CHECK (balance >= 0),
  points bigint NOT NULL DEFAULT 0, PRIMARY KEY (store_id, customer_id),
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id) ON DELETE CASCADE
);
CREATE TABLE wallet_entries (
  store_id uuid NOT NULL, id bigint GENERATED ALWAYS AS IDENTITY, customer_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('wallet','loyalty')), amount bigint NOT NULL, reason text NOT NULL,
  order_id uuid, dedupe text, at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, dedupe),
  FOREIGN KEY (store_id, customer_id) REFERENCES customers(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, order_id) REFERENCES orders(store_id, id)
);
CREATE TABLE audit_log (
  store_id uuid NOT NULL REFERENCES stores(id), id bigint GENERATED ALWAYS AS IDENTITY,
  actor_id uuid, actor_name text NOT NULL DEFAULT '', action text NOT NULL, entity text NOT NULL, entity_id text NOT NULL DEFAULT '',
  before jsonb, after jsonb, ip text NOT NULL DEFAULT '', at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id)
);

-- ---------------------------------------------------------------- themes (platform tables with an optional owner store)
CREATE TABLE theme_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  theme_id text NOT NULL CHECK (theme_id ~ '^[a-z][a-z0-9-]{2,31}$'), version text NOT NULL,
  source text NOT NULL CHECK (source IN ('builtin','upload')),
  owner_store_id uuid REFERENCES stores(id) ON DELETE CASCADE,
  is_global boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','validated','preview','approved','published','rejected','rolled-back')),
  hash text NOT NULL CHECK (hash ~ '^[0-9a-f]{64}$'), manifest jsonb NOT NULL, schema jsonb NOT NULL DEFAULT '{}',
  guard_report jsonb NOT NULL DEFAULT '{}',
  uploaded_by uuid REFERENCES users(id), approved_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((source = 'builtin') = (owner_store_id IS NULL))
);
-- A rejected version number may be re-uploaded; any other (theme, version) pair is unique platform-wide because asset URLs are.
CREATE UNIQUE INDEX theme_versions_live ON theme_versions (theme_id, version) WHERE status <> 'rejected';
CREATE TABLE theme_namespaces (theme_id text PRIMARY KEY, owner_store_id uuid REFERENCES stores(id) ON DELETE CASCADE);
CREATE TABLE theme_version_files (
  version_id uuid NOT NULL REFERENCES theme_versions(id) ON DELETE CASCADE, path text NOT NULL, content bytea NOT NULL,
  PRIMARY KEY (version_id, path)
);
CREATE TABLE theme_transition_rules (from_status text, to_status text, platform_only boolean NOT NULL, PRIMARY KEY (from_status, to_status));
INSERT INTO theme_transition_rules VALUES
  ('draft','validated',false), ('validated','preview',false), ('preview','approved',true), ('approved','published',true),
  ('draft','rejected',false), ('validated','rejected',false), ('preview','rejected',false), ('approved','rejected',true),
  ('published','rolled-back',true);
CREATE TABLE theme_transitions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, version_id uuid NOT NULL REFERENCES theme_versions(id) ON DELETE CASCADE,
  from_status text, to_status text NOT NULL, actor_id uuid, note text NOT NULL DEFAULT '', hash text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE guard_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, store_id uuid REFERENCES stores(id) ON DELETE CASCADE, actor_id uuid,
  subject text NOT NULL, ok boolean NOT NULL, hash text, errors jsonb NOT NULL DEFAULT '[]', warnings jsonb NOT NULL DEFAULT '[]',
  at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE theme_copies (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL, theme_version_id uuid NOT NULL REFERENCES theme_versions(id), theme_id text NOT NULL, version text NOT NULL,
  settings jsonb NOT NULL DEFAULT '{}', sections jsonb NOT NULL DEFAULT '[]', revision int NOT NULL DEFAULT 1,
  preview_until timestamptz, created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id)
);
CREATE TABLE theme_publications (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  copy_id uuid, copy_name text NOT NULL, copy_revision int NOT NULL,
  theme_version_id uuid NOT NULL REFERENCES theme_versions(id), theme_id text NOT NULL, version text NOT NULL, hash text NOT NULL,
  settings jsonb NOT NULL, sections jsonb NOT NULL, published_by uuid REFERENCES users(id) ON DELETE SET NULL,
  scheduled boolean NOT NULL DEFAULT false, published_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (store_id, id)
);
CREATE TABLE theme_active (
  store_id uuid PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE, publication_id uuid NOT NULL,
  activated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (store_id, publication_id) REFERENCES theme_publications(store_id, id)
);
-- pending -> live (activated, waiting for revert_at) -> done | reverted; or pending -> failed | cancelled
CREATE TABLE theme_schedules (
  store_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), copy_id uuid NOT NULL,
  at timestamptz NOT NULL, revert_at timestamptz CHECK (revert_at > at),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','live','done','reverted','cancelled','failed')),
  publication_id uuid, previous_publication_id uuid,
  error text, created_by uuid REFERENCES users(id) ON DELETE SET NULL, created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id),
  FOREIGN KEY (store_id, copy_id) REFERENCES theme_copies(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, publication_id) REFERENCES theme_publications(store_id, id),
  FOREIGN KEY (store_id, previous_publication_id) REFERENCES theme_publications(store_id, id)
);
CREATE UNIQUE INDEX theme_schedules_one ON theme_schedules (store_id, copy_id) WHERE status = 'pending';
CREATE INDEX theme_schedules_due ON theme_schedules (at) WHERE status IN ('pending','live');
