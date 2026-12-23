-- Messages from the public contact form. Kept until the store deletes them.
CREATE TABLE store_messages (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120), email text CHECK (length(email) <= 254), phone text CHECK (length(phone) <= 32),
  topic text NOT NULL DEFAULT '' CHECK (length(topic) <= 120), body text NOT NULL CHECK (length(body) BETWEEN 1 AND 4000),
  locale text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), read_at timestamptz,
  PRIMARY KEY (store_id, id), CHECK (email IS NOT NULL OR phone IS NOT NULL)
);
CREATE INDEX store_messages_list ON store_messages (store_id, created_at DESC, id);
CREATE INDEX store_messages_unread ON store_messages (store_id) WHERE read_at IS NULL;
ALTER TABLE store_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_messages FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant ON store_messages USING (store_id = fs_ctx_store()) WITH CHECK (store_id = fs_ctx_store());
GRANT SELECT, INSERT, DELETE, UPDATE (read_at) ON store_messages TO fs_app;   -- what a person wrote never changes
