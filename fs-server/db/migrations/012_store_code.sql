-- The owner's own CSS and JavaScript for one store. Every save is a row, the newest row is live, so nothing is ever overwritten.
CREATE TABLE store_code_versions (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, revision integer NOT NULL CHECK (revision > 0),
  css text NOT NULL DEFAULT '' CHECK (octet_length(css) <= 131072), js text NOT NULL DEFAULT '' CHECK (octet_length(js) <= 131072),
  css_on boolean NOT NULL DEFAULT true, js_on boolean NOT NULL DEFAULT true,
  css_hash text NOT NULL, js_hash text NOT NULL,
  saved_by uuid REFERENCES users(id) ON DELETE SET NULL, saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, revision)
);
ALTER TABLE store_code_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_code_versions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant ON store_code_versions USING (store_id = fs_ctx_store()) WITH CHECK (store_id = fs_ctx_store());
GRANT SELECT, INSERT, DELETE ON store_code_versions TO fs_app;
