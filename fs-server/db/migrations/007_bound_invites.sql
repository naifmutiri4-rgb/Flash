-- Invitations are bound to a store, a role and the person who issued them; a membership exists only after its invitation is accepted.
-- Also: truthful refund states on orders.

-- Older links were not bound to anything. All of them stop working; issue new ones from the members page (or scripts/create-owner.js for an owner).
DELETE FROM user_invites;
ALTER TABLE user_invites
  ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  ADD COLUMN store_id uuid REFERENCES stores(id) ON DELETE CASCADE,          -- NULL = platform owner link, written by scripts/create-owner.js only
  ADD COLUMN role text CHECK (role IN ('merchant','designer','support')),
  ADD COLUMN name text NOT NULL DEFAULT '',
  ADD COLUMN issued_by uuid REFERENCES users(id) ON DELETE CASCADE,
  ADD COLUMN created_at timestamptz NOT NULL DEFAULT now(),
  ADD CONSTRAINT user_invites_bound CHECK ((store_id IS NULL AND role IS NULL AND issued_by IS NULL) OR (store_id IS NOT NULL AND role IS NOT NULL AND issued_by IS NOT NULL));
CREATE UNIQUE INDEX user_invites_one_open ON user_invites (user_id, store_id) NULLS NOT DISTINCT WHERE used_at IS NULL;

DROP FUNCTION fs_ensure_user(text, text);
DROP FUNCTION fs_invite_create(uuid, bytea);
DROP FUNCTION fs_invite_accept(bytea, text);

GRANT SELECT, INSERT ON store_members TO fs_definer;
GRANT UPDATE (name) ON users TO fs_definer;

CREATE FUNCTION fs_has_merchant(p_store uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT EXISTS (SELECT 1 FROM store_members WHERE store_id = p_store AND role = 'merchant') $$;
-- A store's merchant invites its people. The platform owner does it only while the store has no merchant.
CREATE FUNCTION fs_can_invite(p_user uuid, p_store uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT EXISTS (SELECT 1 FROM store_members m JOIN users u ON u.id = m.user_id WHERE m.store_id = p_store AND m.user_id = p_user AND m.role = 'merchant' AND NOT u.disabled)
            OR (fs_is_platform_owner(p_user) AND NOT fs_has_merchant(p_store)) $$;

-- What an open invitation can do right now. No row = it cannot be used. The caller locks the user row first when it is going to act on the answer.
CREATE FUNCTION fs_invite_state(p_hash bytea) RETURNS TABLE (user_id uuid, email text, store_id uuid, store_name text, role text, has_password boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT u.id, u.email, i.store_id, s.name, coalesce(i.role, u.platform_role), u.password_hash IS NOT NULL
        FROM user_invites i JOIN users u ON u.id = i.user_id LEFT JOIN stores s ON s.id = i.store_id
        WHERE i.token_hash = p_hash AND i.used_at IS NULL AND i.expires_at > now() AND NOT u.disabled
          AND CASE WHEN i.store_id IS NULL THEN u.platform_role IS NOT NULL AND u.password_hash IS NULL
              ELSE u.platform_role IS NULL
                -- the issuer may have left since
                AND (fs_is_platform_owner(i.issued_by) OR fs_can_invite(i.issued_by, i.store_id))
                -- a store may set the first password only for a person nobody else is counting on
                AND (u.password_hash IS NOT NULL OR (
                  NOT EXISTS (SELECT 1 FROM store_members m WHERE m.user_id = u.id AND m.store_id <> i.store_id)
                  AND NOT EXISTS (SELECT 1 FROM user_invites x WHERE x.user_id = u.id AND x.store_id IS DISTINCT FROM i.store_id AND x.used_at IS NULL AND x.expires_at > now()))) END $$;

-- outcome: ok | member | unavailable | forbidden
CREATE FUNCTION fs_invite_issue(p_email text, p_name text, p_role text, p_hash bytea, OUT outcome text, OUT invite_id uuid, OUT issued_at timestamptz, OUT valid_until timestamptz)
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE s uuid := fs_ctx_store(); me uuid := fs_ctx_user(); u users; member boolean;
BEGIN
  IF s IS NULL OR me IS NULL OR NOT fs_can_invite(me, s) THEN outcome := 'forbidden'; RETURN; END IF;
  INSERT INTO users (email) VALUES (lower(p_email)) ON CONFLICT (email) DO NOTHING;
  SELECT * INTO u FROM users WHERE users.email = lower(p_email) FOR UPDATE;   -- serialises every issue and accept for this person
  member := EXISTS (SELECT 1 FROM store_members m WHERE m.store_id = s AND m.user_id = u.id);
  IF member AND u.password_hash IS NOT NULL THEN outcome := 'member'; RETURN; END IF;
  IF u.disabled OR u.platform_role IS NOT NULL OR (u.password_hash IS NULL AND (
       EXISTS (SELECT 1 FROM store_members m WHERE m.user_id = u.id AND m.store_id <> s)
       OR EXISTS (SELECT 1 FROM user_invites i WHERE i.user_id = u.id AND i.store_id IS DISTINCT FROM s AND i.used_at IS NULL AND i.expires_at > now())))
  THEN outcome := 'unavailable'; RETURN; END IF;
  DELETE FROM user_invites i WHERE i.user_id = u.id AND i.used_at IS NULL AND (i.store_id = s OR i.expires_at <= now());
  INSERT INTO user_invites (token_hash, user_id, store_id, role, name, issued_by, expires_at) VALUES (p_hash, u.id, s, p_role, p_name, me, now() + interval '7 days')
    RETURNING id, created_at, expires_at INTO invite_id, issued_at, valid_until;
  outcome := 'ok';
END $$;

-- outcome: ok | invalid | password_required | sign_in | wrong_account
CREATE FUNCTION fs_invite_accept(p_hash bytea, p_password_hash text, OUT outcome text, OUT account uuid, OUT account_email text, OUT store uuid, OUT granted text)
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE st record; inv user_invites;
BEGIN
  outcome := 'invalid';
  PERFORM 1 FROM users u WHERE u.id = (SELECT i.user_id FROM user_invites i WHERE i.token_hash = p_hash) FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  SELECT * INTO st FROM fs_invite_state(p_hash);   -- a new statement, so it sees whatever the previous holder of the lock did
  IF NOT FOUND THEN RETURN; END IF;
  IF NOT st.has_password AND p_password_hash IS NULL THEN outcome := 'password_required'; RETURN; END IF;
  -- An account that exists already is joined only by the person who can sign in to it.
  IF st.has_password AND fs_ctx_user() IS NULL THEN outcome := 'sign_in'; RETURN; END IF;
  IF st.has_password AND fs_ctx_user() <> st.user_id THEN outcome := 'wrong_account'; RETURN; END IF;
  UPDATE user_invites i SET used_at = now() WHERE i.token_hash = p_hash AND i.used_at IS NULL RETURNING * INTO inv;
  IF NOT FOUND THEN RETURN; END IF;   -- cancelled a moment ago
  IF NOT st.has_password THEN
    UPDATE users u SET password_hash = p_password_hash, name = CASE WHEN u.name = '' THEN inv.name ELSE u.name END WHERE u.id = st.user_id AND u.password_hash IS NULL;
  END IF;
  IF inv.store_id IS NOT NULL THEN
    INSERT INTO store_members (store_id, user_id, role) VALUES (inv.store_id, inv.user_id, inv.role) ON CONFLICT DO NOTHING;
  END IF;
  outcome := 'ok'; account := st.user_id; account_email := st.email; store := inv.store_id; granted := st.role;
END $$;

CREATE FUNCTION fs_invites() RETURNS TABLE (id uuid, email text, name text, role text, created_at timestamptz, expires_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ SELECT i.id, u.email, i.name, i.role, i.created_at, i.expires_at FROM user_invites i JOIN users u ON u.id = i.user_id
        WHERE i.store_id = fs_ctx_store() AND i.used_at IS NULL AND i.expires_at > now() AND fs_can_invite(fs_ctx_user(), i.store_id) ORDER BY i.created_at $$;
-- By invitation, or everything open for a person who has just been removed from the store.
CREATE FUNCTION fs_invite_cancel(p_id uuid, p_user uuid) RETURNS TABLE (id uuid, email text, role text) LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ DELETE FROM user_invites i USING users u WHERE u.id = i.user_id AND i.store_id = fs_ctx_store() AND i.used_at IS NULL AND (i.id = p_id OR i.user_id = p_user)
          AND fs_can_invite(fs_ctx_user(), i.store_id) RETURNING i.id, u.email, i.role $$;

DO $$
DECLARE f regprocedure;
BEGIN
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.prosecdef
      AND p.proname IN ('fs_has_merchant','fs_can_invite','fs_invite_state','fs_invite_issue','fs_invite_accept','fs_invites','fs_invite_cancel') LOOP
    EXECUTE format('ALTER FUNCTION %s OWNER TO fs_definer', f);
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO fs_app', f);
  END LOOP;
END $$;

-- The server cannot add members itself. One exception: a platform owner becomes the merchant of a store that has none.
CREATE POLICY only_owner_for_self ON store_members AS RESTRICTIVE FOR INSERT TO fs_app
  WITH CHECK (user_id = fs_ctx_user() AND role = 'merchant' AND fs_is_platform_owner(fs_ctx_user()) AND NOT fs_has_merchant(store_id));
REVOKE UPDATE ON store_members FROM fs_app;
GRANT UPDATE (role) ON store_members TO fs_app;

-- ---------------------------------------------------------------- refunds
-- An order is 'refunded' only once the money has gone back. Until then its payment says where the refund stands.
ALTER TABLE orders DROP CONSTRAINT orders_payment_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_status_check CHECK (payment_status IN ('pending','paid','failed','refund_pending','refund_failed','refunded'));
ALTER TABLE refunds ADD COLUMN retries int NOT NULL DEFAULT 0;   -- how often the merchant asked again; `attempts` restarts each time
UPDATE orders o SET payment_status = CASE WHEN EXISTS (SELECT 1 FROM refunds r WHERE r.store_id = o.store_id AND r.order_id = o.id AND r.status = 'failed') THEN 'refund_failed' ELSE 'refund_pending' END
  WHERE o.payment_status = 'refunded' AND EXISTS (SELECT 1 FROM refunds r WHERE r.store_id = o.store_id AND r.order_id = o.id AND r.status <> 'succeeded');
-- One customer's open unpaid orders are counted before each new one.
CREATE INDEX orders_open_by_customer ON orders (store_id, customer_id) WHERE status = 'pending_payment';
