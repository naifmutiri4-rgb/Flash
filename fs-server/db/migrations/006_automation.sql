-- Events (transactional outbox), their deliveries, merchant webhooks, and a retry delay for jobs that keep failing.

-- ---------------------------------------------------------------- outbox: written in the same transaction as the change it describes
CREATE TABLE events (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type ~ '^[a-z]+\.[a-z_]+$'), dedupe text NOT NULL, data jsonb NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  routed_at timestamptz,                      -- NULL = not yet turned into deliveries
  PRIMARY KEY (store_id, id), UNIQUE (store_id, dedupe)
);
CREATE INDEX events_unrouted ON events (occurred_at) WHERE routed_at IS NULL;
CREATE INDEX events_age ON events (occurred_at);

CREATE TABLE webhook_endpoints (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  url text NOT NULL CHECK (length(url) <= 500), description text NOT NULL DEFAULT '',
  events text[] NOT NULL CHECK (cardinality(events) > 0),
  -- paused = by the server after repeated failures, deliveries wait; disabled = by the merchant, nothing is sent
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','disabled')),
  secret_enc text, previous_secret_enc text, previous_until timestamptz,
  consecutive_failures int NOT NULL DEFAULT 0, failing_since timestamptz, paused_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz,
  PRIMARY KEY (store_id, id), CHECK (deleted_at IS NOT NULL OR secret_enc IS NOT NULL)
);

-- pending -> running -> succeeded | retrying -> running ... | dead; a dead one goes back to pending only by hand
CREATE TABLE deliveries (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL, channel text NOT NULL CHECK (channel IN ('webhook','customer_sms','merchant_sms')), endpoint_id uuid,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','succeeded','retrying','dead')),
  attempts int NOT NULL DEFAULT 0, redrives int NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL, lease_token uuid, lease_until timestamptz,
  last_error text CHECK (last_error ~ '^[a-z0-9_]{1,40}$'),   -- a reason of ours, never text from outside
  last_status int, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE NULLS NOT DISTINCT (store_id, event_id, channel, endpoint_id),
  FOREIGN KEY (store_id, event_id) REFERENCES events(store_id, id) ON DELETE CASCADE,
  FOREIGN KEY (store_id, endpoint_id) REFERENCES webhook_endpoints(store_id, id) ON DELETE CASCADE,
  CHECK ((channel = 'webhook') = (endpoint_id IS NOT NULL)),
  CHECK ((status = 'running') = (lease_token IS NOT NULL AND lease_until IS NOT NULL))
);
CREATE INDEX deliveries_due ON deliveries (next_attempt_at) WHERE status IN ('pending','retrying');
CREATE INDEX deliveries_leased ON deliveries (lease_until) WHERE status = 'running';
CREATE INDEX deliveries_list ON deliveries (store_id, created_at DESC);
CREATE INDEX deliveries_endpoint ON deliveries (store_id, endpoint_id) WHERE status IN ('pending','running','retrying','dead');

-- SMS cost money, so every notification is off until the merchant chooses it.
CREATE TABLE automation_settings (
  store_id uuid PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE,
  customer_events text[] NOT NULL DEFAULT '{}', merchant_events text[] NOT NULL DEFAULT '{}', merchant_phone text NOT NULL DEFAULT '',
  low_stock_threshold int NOT NULL DEFAULT 5 CHECK (low_stock_threshold BETWEEN 0 AND 100000),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- One row per job that failed last time; it disappears with the next success. Refunds keep their own counter and are not in here.
CREATE TABLE job_failures (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, kind text NOT NULL, id uuid NOT NULL,
  attempts int NOT NULL DEFAULT 1, next_attempt_at timestamptz NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, kind, id)
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['events','webhook_endpoints','deliveries','automation_settings','job_failures'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY tenant ON %I USING (store_id = fs_ctx_store()) WITH CHECK (store_id = fs_ctx_store())', t);
  END LOOP;
END $$;
GRANT SELECT, INSERT, UPDATE ON webhook_endpoints, deliveries, automation_settings TO fs_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON job_failures TO fs_app;
GRANT SELECT, INSERT, UPDATE (routed_at) ON events TO fs_app;   -- what happened never changes

-- ---------------------------------------------------------------- queues: ids only
GRANT SELECT ON events, deliveries, webhook_endpoints, job_failures TO fs_definer;
GRANT DELETE ON events, deliveries, job_failures TO fs_definer;

-- As in 005, plus event_route, and without rows whose last failure asks for a pause. The exclusion comes before LIMIT, so failing rows cannot starve the others.
CREATE OR REPLACE FUNCTION fs_due_work(p_kind text, p_limit int) RETURNS TABLE (store_id uuid, id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$
    WITH waiting AS (SELECT f.store_id, f.id FROM job_failures f WHERE f.kind = p_kind AND f.next_attempt_at > now())
    (SELECT w.store_id, w.id FROM theme_schedules w WHERE p_kind = 'theme_schedule' AND w.status = 'pending' AND w.at <= now()
       AND NOT EXISTS (SELECT 1 FROM waiting f WHERE f.store_id = w.store_id AND f.id = w.id) ORDER BY w.at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM theme_schedules w WHERE p_kind = 'theme_revert' AND w.status = 'live' AND w.revert_at <= now()
       AND NOT EXISTS (SELECT 1 FROM waiting f WHERE f.store_id = w.store_id AND f.id = w.id) ORDER BY w.revert_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM orders w WHERE p_kind = 'order_expiry' AND w.status = 'pending_payment' AND w.expires_at <= now()
       AND NOT EXISTS (SELECT 1 FROM waiting f WHERE f.store_id = w.store_id AND f.id = w.id) ORDER BY w.expires_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM booking_holds w WHERE p_kind = 'booking_hold' AND w.status = 'held' AND w.expires_at <= now()
       AND NOT EXISTS (SELECT 1 FROM waiting f WHERE f.store_id = w.store_id AND f.id = w.id) ORDER BY w.expires_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM subscriptions w WHERE p_kind = 'subscription' AND ((w.status IN ('active','expiring') AND w.ends_at <= now())
               OR (w.status = 'active' AND w.ends_at <= now() + interval '7 days'))
       AND NOT EXISTS (SELECT 1 FROM waiting f WHERE f.store_id = w.store_id AND f.id = w.id) ORDER BY w.ends_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM refunds w WHERE p_kind = 'refund' AND w.status = 'pending' AND w.next_attempt_at <= now() ORDER BY w.next_attempt_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM orders w WHERE p_kind = 'awaiting_stock' AND w.payment_status = 'paid' AND EXISTS (
        SELECT 1 FROM order_items i JOIN digital_codes d ON d.store_id = i.store_id AND d.product_id = i.product_id AND d.status = 'available' AND (d.variant_id IS NULL OR d.variant_id = i.variant_id)
        WHERE i.store_id = w.store_id AND i.order_id = w.id AND i.codes_awaiting > 0)
       AND NOT EXISTS (SELECT 1 FROM waiting f WHERE f.store_id = w.store_id AND f.id = w.id) ORDER BY w.paid_at, w.id LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM events w WHERE p_kind = 'event_route' AND w.routed_at IS NULL
       AND NOT EXISTS (SELECT 1 FROM waiting f WHERE f.store_id = w.store_id AND f.id = w.id) ORDER BY w.occurred_at LIMIT p_limit)
  $$;

-- Deliveries that are due, and those whose worker stopped answering. Endpoints take turns, so a busy or slow one cannot hold up the rest.
CREATE FUNCTION fs_due_deliveries(p_now timestamptz, p_limit int) RETURNS TABLE (store_id uuid, id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$
    SELECT q.store_id, q.id FROM (
      SELECT d.store_id, d.id, d.next_attempt_at, row_number() OVER (PARTITION BY d.store_id, d.endpoint_id ORDER BY d.next_attempt_at) AS turn
      FROM deliveries d LEFT JOIN webhook_endpoints e ON e.store_id = d.store_id AND e.id = d.endpoint_id
      WHERE ((d.status IN ('pending','retrying') AND d.next_attempt_at <= p_now) OR (d.status = 'running' AND d.lease_until <= p_now))
        AND (d.endpoint_id IS NULL OR e.status = 'active')) q
    ORDER BY q.turn, q.next_attempt_at LIMIT p_limit
  $$;
ALTER FUNCTION fs_due_deliveries(timestamptz, int) OWNER TO fs_definer;
REVOKE ALL ON FUNCTION fs_due_deliveries(timestamptz, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fs_due_deliveries(timestamptz, int) TO fs_app;

-- As in 002, plus history: succeeded deliveries for 30 days, everything else for 90.
CREATE OR REPLACE FUNCTION fs_cleanup() RETURNS void LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ DELETE FROM sessions WHERE expires_at < now(); DELETE FROM otp_challenges WHERE expires_at < now() - interval '1 day';
        DELETE FROM idempotency_keys WHERE created_at < now() - interval '7 days'; DELETE FROM admin_sessions WHERE expires_at < now();
        DELETE FROM rate_limits WHERE expires_at < now(); DELETE FROM user_invites WHERE expires_at < now();
        DELETE FROM deliveries WHERE status = 'succeeded' AND updated_at < now() - interval '30 days';
        DELETE FROM events WHERE occurred_at < now() - interval '90 days';
        DELETE FROM job_failures WHERE updated_at < now() - interval '30 days'; $$;
