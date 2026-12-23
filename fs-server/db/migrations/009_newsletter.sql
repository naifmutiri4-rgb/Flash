-- People who asked a store to email them. There is no mail provider: this only keeps the address and what was agreed to.
CREATE TABLE newsletter_subscribers (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (email = lower(email) AND length(email) <= 254),
  locale text NOT NULL, consent_version text NOT NULL CHECK (consent_version ~ '^[a-z0-9.-]{1,20}$'),
  subscribed_at timestamptz NOT NULL DEFAULT now(),
  unsubscribed_at timestamptz,                -- kept, so a merchant who copied the address earlier can see that this person left
  PRIMARY KEY (store_id, id), UNIQUE (store_id, email)
);
CREATE INDEX newsletter_subscribers_list ON newsletter_subscribers (store_id, subscribed_at DESC, id);
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant ON newsletter_subscribers USING (store_id = fs_ctx_store()) WITH CHECK (store_id = fs_ctx_store());
GRANT SELECT, INSERT, DELETE, UPDATE (locale, consent_version, subscribed_at, unsubscribed_at) ON newsletter_subscribers TO fs_app;
