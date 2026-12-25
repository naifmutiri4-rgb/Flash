-- A signed-in session is not enough for the few actions that hand over a store: the person types their password again first.
ALTER TABLE admin_sessions ADD COLUMN confirmed_at timestamptz;
GRANT UPDATE (confirmed_at) ON admin_sessions TO fs_app;   -- the policy of 002 limits this to the user's own sessions

/** Sets the password of the user in the current context and ends every other session of theirs. The server has checked the old password. */
CREATE FUNCTION fs_change_password(p_session uuid, p_hash text) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM admin_sessions WHERE id = p_session AND user_id = fs_ctx_user() AND expires_at > now()) THEN RETURN false; END IF;
    UPDATE users SET password_hash = p_hash WHERE id = fs_ctx_user() AND NOT disabled;
    IF NOT FOUND THEN RETURN false; END IF;
    DELETE FROM admin_sessions WHERE user_id = fs_ctx_user() AND id <> p_session;
    RETURN true;
  END $$;
ALTER FUNCTION fs_change_password(uuid, text) OWNER TO fs_definer;
REVOKE ALL ON FUNCTION fs_change_password(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fs_change_password(uuid, text) TO fs_app;
