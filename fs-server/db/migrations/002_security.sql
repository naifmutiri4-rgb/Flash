-- Row level security, grants, definer functions, integrity triggers.
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO fs_app, fs_definer;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['store_settings','store_currencies','store_counters','store_members','store_domains','customers','sessions',
    'otp_challenges','addresses','categories','products','product_categories','product_images','product_variants','booking_slots','pages',
    'uploads','shipping_methods','coupons','carts','cart_items','subscriptions','orders','order_items','order_events','booking_holds',
    'coupon_redemptions','digital_codes','subscription_periods','payment_settings','payments','payment_events','refunds','idempotency_keys',
    'reviews','wishlist_items','wallets','wallet_entries','audit_log','theme_copies','theme_publications','theme_active','theme_schedules']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY tenant ON %I USING (store_id = fs_ctx_store()) WITH CHECK (store_id = fs_ctx_store())', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON %I TO fs_app', t);
  END LOOP;
  -- append-only / no-delete tables
  FOREACH t IN ARRAY ARRAY['audit_log','order_events','wallet_entries','theme_publications','subscription_periods'] LOOP
    EXECUTE format('REVOKE UPDATE, DELETE ON %I FROM fs_app', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['orders','order_items','payments','payment_events','refunds','coupon_redemptions','subscriptions','wallets','customers'] LOOP
    EXECUTE format('REVOKE DELETE ON %I FROM fs_app', t);
  END LOOP;
END $$;
REVOKE UPDATE ON payment_events, orders, order_items, payments FROM fs_app;
GRANT UPDATE (outcome) ON payment_events TO fs_app;
-- Order financials are snapshots: only lifecycle columns can change.
GRANT UPDATE (number, status, payment_status, tracking_number, tracking_url, expires_at, paid_at) ON orders TO fs_app;
GRANT UPDATE (stock_held) ON order_items TO fs_app;
GRANT UPDATE (status, refunded_amount, redirect_url, updated_at) ON payments TO fs_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO fs_app;

-- ---------------------------------------------------------------- definer role: only the grants the functions below need
GRANT SELECT ON users, stores, store_domains, store_members, admin_sessions, payments, orders, booking_holds, theme_schedules,
  subscriptions, refunds, sessions, otp_challenges, idempotency_keys, rate_limits, user_invites, theme_namespaces TO fs_definer;
GRANT INSERT, UPDATE, DELETE ON rate_limits TO fs_definer;
GRANT DELETE ON sessions, otp_challenges, idempotency_keys, admin_sessions, user_invites TO fs_definer;
GRANT INSERT ON users, user_invites, theme_namespaces TO fs_definer;
GRANT UPDATE (password_hash) ON users TO fs_definer;
GRANT UPDATE (used_at) ON user_invites TO fs_definer;
GRANT UPDATE (status) ON stores TO fs_definer;

CREATE FUNCTION fs_is_platform_owner(p_user uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT EXISTS (SELECT 1 FROM users WHERE id = p_user AND platform_role = 'platform_owner' AND NOT disabled) $$;
CREATE FUNCTION fs_store_by_slug(p_slug text) RETURNS TABLE (id uuid, slug text, status text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT s.id, s.slug, s.status FROM stores s WHERE s.slug = p_slug $$;
CREATE FUNCTION fs_store_by_domain(p_domain text) RETURNS TABLE (id uuid, slug text, status text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT s.id, s.slug, s.status FROM store_domains d JOIN stores s ON s.id = d.store_id WHERE d.domain = p_domain AND d.status = 'verified' $$;
CREATE FUNCTION fs_login_lookup(p_email text) RETURNS TABLE (id uuid, password_hash text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT u.id, u.password_hash FROM users u WHERE u.email = p_email AND NOT u.disabled $$;
CREATE FUNCTION fs_admin_session(p_hash bytea) RETURNS TABLE (session_id uuid, id uuid, email text, name text, platform_role text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT s.id, u.id, u.email, u.name, u.platform_role FROM admin_sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = p_hash AND s.expires_at > now() AND NOT u.disabled $$;
CREATE FUNCTION fs_user_stores(p_user uuid) RETURNS TABLE (id uuid, slug text, name text, status text, role text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT s.id, s.slug, s.name, s.status, m.role FROM store_members m JOIN stores s ON s.id = m.store_id WHERE m.user_id = p_user ORDER BY s.name $$;
CREATE FUNCTION fs_platform_stores(p_user uuid) RETURNS TABLE (id uuid, slug text, name text, status text, created_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT s.id, s.slug, s.name, s.status, s.created_at FROM stores s WHERE fs_is_platform_owner(p_user) ORDER BY s.created_at $$;
CREATE FUNCTION fs_platform_set_store_status(p_user uuid, p_store uuid, p_status text) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ BEGIN UPDATE stores SET status = p_status WHERE id = p_store AND fs_is_platform_owner(p_user); RETURN FOUND; END $$;
CREATE FUNCTION fs_payment_store(p_provider text, p_ref text) RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT store_id FROM payments WHERE provider = p_provider AND provider_ref = p_ref $$;
CREATE FUNCTION fs_ensure_user(p_email text, p_name text) RETURNS TABLE (user_id uuid, has_password boolean) LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ BEGIN
    INSERT INTO users (email, name) VALUES (lower(p_email), p_name) ON CONFLICT (email) DO NOTHING;
    RETURN QUERY SELECT u.id, u.password_hash IS NOT NULL FROM users u WHERE u.email = lower(p_email);
  END $$;
CREATE FUNCTION fs_invite_create(p_user uuid, p_hash bytea) RETURNS void LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ INSERT INTO user_invites (token_hash, user_id, expires_at) SELECT p_hash, id, now() + interval '7 days' FROM users WHERE id = p_user AND password_hash IS NULL $$;
CREATE FUNCTION fs_invite_accept(p_hash bytea, p_password_hash text) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ DECLARE u uuid; BEGIN
    UPDATE user_invites SET used_at = now() WHERE token_hash = p_hash AND used_at IS NULL AND expires_at > now() RETURNING user_id INTO u;
    IF u IS NULL THEN RETURN false; END IF;
    UPDATE users SET password_hash = p_password_hash WHERE id = u AND password_hash IS NULL;  -- can never reset an existing password
    RETURN FOUND;
  END $$;
CREATE FUNCTION fs_rate_hit(p_bucket text, p_window_s int) RETURNS int LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ INSERT INTO rate_limits AS r (bucket, window_start, hits, expires_at)
        VALUES (p_bucket, to_timestamp(floor(extract(epoch FROM now()) / p_window_s) * p_window_s), 1, now() + make_interval(secs => p_window_s))
        ON CONFLICT (bucket, window_start) DO UPDATE SET hits = r.hits + 1 RETURNING r.hits $$;
CREATE FUNCTION fs_theme_claim(p_theme text) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ BEGIN  -- first store to upload a theme id owns it; builtin ids are owned by the platform (NULL)
    INSERT INTO theme_namespaces VALUES (p_theme, fs_ctx_store()) ON CONFLICT DO NOTHING;
    RETURN EXISTS (SELECT 1 FROM theme_namespaces WHERE theme_id = p_theme AND owner_store_id = fs_ctx_store());
  END $$;
-- Work queues for jobs: ids only, no tenant data. The job then re-reads each row under withStore() + FOR UPDATE SKIP LOCKED.
CREATE FUNCTION fs_due_work(p_kind text, p_limit int) RETURNS TABLE (store_id uuid, id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$
    (SELECT w.store_id, w.id FROM theme_schedules w WHERE p_kind = 'theme_schedule' AND w.status = 'pending' AND w.at <= now() ORDER BY w.at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM theme_schedules w WHERE p_kind = 'theme_revert' AND w.status = 'live' AND w.revert_at <= now() ORDER BY w.revert_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM orders w WHERE p_kind = 'order_expiry' AND w.status = 'pending_payment' AND w.expires_at <= now() ORDER BY w.expires_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM booking_holds w WHERE p_kind = 'booking_hold' AND w.status = 'held' AND w.expires_at <= now() ORDER BY w.expires_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM subscriptions w WHERE p_kind = 'subscription' AND ((w.status IN ('active','expiring') AND w.ends_at <= now())
               OR (w.status = 'active' AND w.ends_at <= now() + interval '7 days')) ORDER BY w.ends_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM refunds w WHERE p_kind = 'refund' AND w.status = 'pending' AND w.next_attempt_at <= now() ORDER BY w.next_attempt_at LIMIT p_limit)
  $$;
CREATE FUNCTION fs_cleanup() RETURNS void LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ DELETE FROM sessions WHERE expires_at < now(); DELETE FROM otp_challenges WHERE expires_at < now() - interval '1 day';
        DELETE FROM idempotency_keys WHERE created_at < now() - interval '7 days'; DELETE FROM admin_sessions WHERE expires_at < now();
        DELETE FROM rate_limits WHERE expires_at < now(); DELETE FROM user_invites WHERE expires_at < now(); $$;

DO $$
DECLARE f regprocedure;
BEGIN
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.prosecdef LOOP
    EXECUTE format('ALTER FUNCTION %s OWNER TO fs_definer', f);
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO fs_app', f);
  END LOOP;
END $$;

-- ---------------------------------------------------------------- platform tables
ALTER TABLE stores ENABLE ROW LEVEL SECURITY; ALTER TABLE stores FORCE ROW LEVEL SECURITY;
CREATE POLICY self ON stores USING (id = fs_ctx_store()) WITH CHECK (id = fs_ctx_store());
GRANT SELECT, INSERT, UPDATE (slug, name) ON stores TO fs_app;

ALTER TABLE users ENABLE ROW LEVEL SECURITY; ALTER TABLE users FORCE ROW LEVEL SECURITY;
CREATE POLICY visible ON users FOR SELECT USING (id = fs_ctx_user() OR EXISTS (SELECT 1 FROM store_members m WHERE m.user_id = users.id));
GRANT SELECT (id, email, name, disabled, platform_role) ON users TO fs_app;

ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY; ALTER TABLE admin_sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY own ON admin_sessions USING (user_id = fs_ctx_user()) WITH CHECK (user_id = fs_ctx_user());
GRANT SELECT, INSERT, DELETE ON admin_sessions TO fs_app;

-- no direct access for fs_app at all
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY; ALTER TABLE rate_limits FORCE ROW LEVEL SECURITY;
ALTER TABLE user_invites ENABLE ROW LEVEL SECURITY; ALTER TABLE user_invites FORCE ROW LEVEL SECURITY;
ALTER TABLE theme_namespaces ENABLE ROW LEVEL SECURITY; ALTER TABLE theme_namespaces FORCE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------- themes
ALTER TABLE theme_versions ENABLE ROW LEVEL SECURITY; ALTER TABLE theme_versions FORCE ROW LEVEL SECURITY;
CREATE POLICY read ON theme_versions FOR SELECT USING (
  (is_global AND status IN ('published','rolled-back')) OR owner_store_id = fs_ctx_store() OR fs_is_platform_owner(fs_ctx_user()));
CREATE POLICY upload ON theme_versions FOR INSERT WITH CHECK (
  source = 'upload' AND owner_store_id = fs_ctx_store() AND status = 'draft' AND NOT is_global AND approved_by IS NULL AND uploaded_by = fs_ctx_user());
CREATE POLICY change ON theme_versions FOR UPDATE USING (owner_store_id = fs_ctx_store() OR fs_is_platform_owner(fs_ctx_user()));
GRANT SELECT, INSERT, UPDATE (status, approved_by, is_global, updated_at) ON theme_versions TO fs_app;

ALTER TABLE theme_version_files ENABLE ROW LEVEL SECURITY; ALTER TABLE theme_version_files FORCE ROW LEVEL SECURITY;
CREATE POLICY read ON theme_version_files FOR SELECT USING (EXISTS (SELECT 1 FROM theme_versions v WHERE v.id = version_id));
CREATE POLICY upload ON theme_version_files FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM theme_versions v WHERE v.id = version_id AND v.status = 'draft' AND v.owner_store_id = fs_ctx_store()));
GRANT SELECT, INSERT ON theme_version_files TO fs_app;

ALTER TABLE theme_transitions ENABLE ROW LEVEL SECURITY; ALTER TABLE theme_transitions FORCE ROW LEVEL SECURITY;
CREATE POLICY read ON theme_transitions FOR SELECT USING (EXISTS (SELECT 1 FROM theme_versions v WHERE v.id = version_id));
CREATE POLICY add ON theme_transitions FOR INSERT WITH CHECK (actor_id = fs_ctx_user() AND EXISTS (SELECT 1 FROM theme_versions v WHERE v.id = version_id));
GRANT SELECT, INSERT ON theme_transitions TO fs_app;
GRANT SELECT ON theme_transition_rules TO fs_app;

ALTER TABLE guard_log ENABLE ROW LEVEL SECURITY; ALTER TABLE guard_log FORCE ROW LEVEL SECURITY;
CREATE POLICY read ON guard_log FOR SELECT USING (store_id = fs_ctx_store() OR fs_is_platform_owner(fs_ctx_user()));
CREATE POLICY add ON guard_log FOR INSERT WITH CHECK (store_id = fs_ctx_store());
GRANT SELECT, INSERT ON guard_log TO fs_app;

CREATE FUNCTION fs_theme_version_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE r theme_transition_rules; operator boolean := current_user <> 'fs_app';
BEGIN
  IF (NEW.theme_id, NEW.version, NEW.hash, NEW.manifest, NEW.schema, NEW.source, NEW.owner_store_id, NEW.uploaded_by)
     IS DISTINCT FROM (OLD.theme_id, OLD.version, OLD.hash, OLD.manifest, OLD.schema, OLD.source, OLD.owner_store_id, OLD.uploaded_by) THEN
    RAISE EXCEPTION 'theme version content is immutable' USING ERRCODE = 'FS001';
  END IF;
  IF NEW.is_global <> OLD.is_global AND NOT (operator OR fs_is_platform_owner(fs_ctx_user())) THEN
    RAISE EXCEPTION 'only platform_owner may change visibility' USING ERRCODE = 'FS002';
  END IF;
  IF NEW.status <> OLD.status THEN
    SELECT * INTO r FROM theme_transition_rules WHERE from_status = OLD.status AND to_status = NEW.status;
    IF NOT FOUND THEN RAISE EXCEPTION 'illegal theme transition % -> %', OLD.status, NEW.status USING ERRCODE = 'FS001'; END IF;
    IF r.platform_only AND NOT (operator AND NEW.source = 'builtin') THEN
      IF NOT fs_is_platform_owner(fs_ctx_user()) THEN RAISE EXCEPTION 'platform_owner required' USING ERRCODE = 'FS002'; END IF;
      IF NEW.status IN ('approved','published') AND fs_ctx_user() = NEW.uploaded_by THEN
        RAISE EXCEPTION 'uploader cannot approve or publish own theme' USING ERRCODE = 'FS003'; END IF;
      IF NEW.status = 'approved' AND NEW.approved_by IS DISTINCT FROM fs_ctx_user() THEN
        RAISE EXCEPTION 'approved_by must be the acting user' USING ERRCODE = 'FS002'; END IF;
    END IF;
  END IF;
  IF NEW.approved_by IS DISTINCT FROM OLD.approved_by AND NOT (OLD.status = 'preview' AND NEW.status = 'approved') THEN
    RAISE EXCEPTION 'approved_by is immutable' USING ERRCODE = 'FS001'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER theme_version_guard BEFORE UPDATE ON theme_versions FOR EACH ROW EXECUTE FUNCTION fs_theme_version_guard();

CREATE FUNCTION fs_publication_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM theme_versions v WHERE v.id = NEW.theme_version_id AND v.status = 'published' AND v.hash = NEW.hash
                 AND v.theme_id = NEW.theme_id AND v.version = NEW.version AND (v.is_global OR v.owner_store_id = NEW.store_id)) THEN
    RAISE EXCEPTION 'theme version is not published for this store' USING ERRCODE = 'FS001';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER publication_guard BEFORE INSERT ON theme_publications FOR EACH ROW EXECUTE FUNCTION fs_publication_guard();

-- Append-only even for the table owner.
CREATE FUNCTION fs_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION '% is append-only', TG_TABLE_NAME USING ERRCODE = 'FS004'; END $$;
CREATE TRIGGER append_only BEFORE UPDATE OR DELETE ON audit_log FOR EACH ROW EXECUTE FUNCTION fs_append_only();
CREATE TRIGGER append_only_truncate BEFORE TRUNCATE ON audit_log FOR EACH STATEMENT EXECUTE FUNCTION fs_append_only();
CREATE TRIGGER append_only BEFORE UPDATE ON theme_transitions FOR EACH ROW EXECUTE FUNCTION fs_append_only();
CREATE TRIGGER append_only BEFORE UPDATE ON theme_publications FOR EACH ROW EXECUTE FUNCTION fs_append_only();

-- An order number is assigned once, at the end of the creating transaction.
CREATE FUNCTION fs_order_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.number <> OLD.number AND OLD.number NOT LIKE 'T%-%' THEN RAISE EXCEPTION 'order number is immutable' USING ERRCODE = 'FS001'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER order_guard BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION fs_order_guard();
