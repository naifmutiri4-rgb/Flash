-- "active = false" is a merchant's choice and stays visible in the dashboard; a removed variant is kept only for past orders.
ALTER TABLE product_variants ADD COLUMN removed_at timestamptz;
UPDATE product_variants SET removed_at = now() WHERE NOT active AND NOT is_default;
