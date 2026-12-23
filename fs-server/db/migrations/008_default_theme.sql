-- The theme a store shows until it publishes one. Every store that exists now keeps 'aurora', the look it already has; stores created from here on start with 'lapis'.
-- A publication always wins over this column.
ALTER TABLE store_settings ADD COLUMN default_theme text NOT NULL DEFAULT 'aurora';
ALTER TABLE store_settings ALTER COLUMN default_theme SET DEFAULT 'lapis';
