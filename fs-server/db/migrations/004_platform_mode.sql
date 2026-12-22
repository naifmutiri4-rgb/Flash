-- Private platform: one owner runs every store. The mode is written by the migration role only; the server compares it with FS_PLATFORM_MODE at start.
CREATE TABLE platform_settings (
  only_row boolean PRIMARY KEY DEFAULT true CHECK (only_row),
  mode text NOT NULL DEFAULT 'private' CHECK (mode IN ('private','open'))
);
INSERT INTO platform_settings DEFAULT VALUES;
GRANT SELECT ON platform_settings TO fs_app;

-- Creating a store needs a platform owner in the database too, in both modes.
CREATE POLICY owner_creates ON stores AS RESTRICTIVE FOR INSERT WITH CHECK (fs_is_platform_owner(fs_ctx_user()));

ALTER TABLE theme_transitions ADD COLUMN self_approved boolean NOT NULL DEFAULT false;

-- Same guard as 002, plus one exception: in private mode a platform owner may approve or publish their own upload
-- after naming that exact version in fs.confirm_self_approval for the current transaction. Nothing else is relaxed.
CREATE OR REPLACE FUNCTION fs_theme_version_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public, pg_temp AS $$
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
      IF NEW.status IN ('approved','published') AND fs_ctx_user() = NEW.uploaded_by
         AND NOT (EXISTS (SELECT 1 FROM platform_settings WHERE mode = 'private')
                  AND coalesce(current_setting('fs.confirm_self_approval', true), '') = NEW.id::text) THEN
        RAISE EXCEPTION 'uploader cannot approve or publish own theme' USING ERRCODE = 'FS003'; END IF;
      IF NEW.status = 'approved' AND NEW.approved_by IS DISTINCT FROM fs_ctx_user() THEN
        RAISE EXCEPTION 'approved_by must be the acting user' USING ERRCODE = 'FS002'; END IF;
    END IF;
  END IF;
  IF NEW.approved_by IS DISTINCT FROM OLD.approved_by AND NOT (OLD.status = 'preview' AND NEW.status = 'approved') THEN
    RAISE EXCEPTION 'approved_by is immutable' USING ERRCODE = 'FS001'; END IF;
  RETURN NEW;
END $$;
