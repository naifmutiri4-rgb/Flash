-- Articles of a store's blog. Additive: a store without a published article shows no blog.
CREATE TABLE articles (
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  slug text NOT NULL CHECK (length(slug) BETWEEN 1 AND 100),
  title jsonb NOT NULL, summary jsonb NOT NULL DEFAULT '{}', body jsonb NOT NULL DEFAULT '{}',   -- {"ar": "..", "en": ".."}; the body is cleaned HTML
  cover text, author text NOT NULL DEFAULT '' CHECK (length(author) <= 120),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at timestamptz,                   -- the first time it was published; hiding and publishing again keeps it
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, id), UNIQUE (store_id, slug), CHECK (status = 'draft' OR published_at IS NOT NULL)
);
CREATE INDEX articles_public ON articles (store_id, published_at DESC, id) WHERE status = 'published';
CREATE INDEX articles_list ON articles (store_id, updated_at DESC, id);
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant ON articles USING (store_id = fs_ctx_store()) WITH CHECK (store_id = fs_ctx_store());
GRANT SELECT, INSERT, DELETE, UPDATE (slug, title, summary, body, cover, author, status, published_at, updated_at) ON articles TO fs_app;
