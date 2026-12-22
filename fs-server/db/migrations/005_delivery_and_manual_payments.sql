-- Contract 1.1.0: credentials for subscriptions, accepting orders without stock, bank transfer and cash on delivery.

-- ---------------------------------------------------------------- products
ALTER TABLE products ADD COLUMN stock_policy text NOT NULL DEFAULT 'deny' CHECK (stock_policy IN ('deny','manual'));
ALTER TABLE products ADD COLUMN delivery_estimate jsonb NOT NULL DEFAULT '{}';
-- 'fields': the encrypted value is a JSON object {fieldId: value}, one row per deliverable.
ALTER TABLE digital_codes ADD COLUMN format text NOT NULL DEFAULT 'text' CHECK (format IN ('text','fields'));

-- ---------------------------------------------------------------- orders
-- Codes this line still owes the customer. It counts as waiting only while the order is paid.
ALTER TABLE order_items ADD COLUMN codes_awaiting int NOT NULL DEFAULT 0 CHECK (codes_awaiting >= 0 AND codes_awaiting <= quantity);
CREATE INDEX order_items_awaiting ON order_items (store_id, product_id) WHERE codes_awaiting > 0;
GRANT UPDATE (codes_awaiting) ON order_items TO fs_app;

ALTER TABLE orders ADD COLUMN payment_fee bigint NOT NULL DEFAULT 0 CHECK (payment_fee >= 0);
ALTER TABLE orders ADD COLUMN transfer jsonb;
DO $$
DECLARE k text;
BEGIN
  SELECT conname INTO STRICT k FROM pg_constraint WHERE conrelid = 'orders'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%subtotal - discount%';
  EXECUTE format('ALTER TABLE orders DROP CONSTRAINT %I', k);
END $$;
ALTER TABLE orders ADD CONSTRAINT orders_total CHECK (total = subtotal - discount + shipping + payment_fee + CASE WHEN tax_included THEN 0 ELSE tax END);
GRANT UPDATE (transfer) ON orders TO fs_app;

-- ---------------------------------------------------------------- payments
-- A payment without a gateway exists only because a named person confirmed it.
ALTER TABLE payments ADD COLUMN confirmed_by uuid REFERENCES users(id);
ALTER TABLE payments ADD COLUMN reference text NOT NULL DEFAULT '';
ALTER TABLE payments ADD CONSTRAINT payments_manual CHECK ((provider IN ('bank_transfer','cod')) = (confirmed_by IS NOT NULL));

-- ---------------------------------------------------------------- job queue: paid orders waiting for codes that have arrived
GRANT SELECT ON order_items, digital_codes TO fs_definer;
CREATE OR REPLACE FUNCTION fs_due_work(p_kind text, p_limit int) RETURNS TABLE (store_id uuid, id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp
  AS $$
    (SELECT w.store_id, w.id FROM theme_schedules w WHERE p_kind = 'theme_schedule' AND w.status = 'pending' AND w.at <= now() ORDER BY w.at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM theme_schedules w WHERE p_kind = 'theme_revert' AND w.status = 'live' AND w.revert_at <= now() ORDER BY w.revert_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM orders w WHERE p_kind = 'order_expiry' AND w.status = 'pending_payment' AND w.expires_at <= now() ORDER BY w.expires_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM booking_holds w WHERE p_kind = 'booking_hold' AND w.status = 'held' AND w.expires_at <= now() ORDER BY w.expires_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM subscriptions w WHERE p_kind = 'subscription' AND ((w.status IN ('active','expiring') AND w.ends_at <= now())
               OR (w.status = 'active' AND w.ends_at <= now() + interval '7 days')) ORDER BY w.ends_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM refunds w WHERE p_kind = 'refund' AND w.status = 'pending' AND w.next_attempt_at <= now() ORDER BY w.next_attempt_at LIMIT p_limit)
    UNION ALL (SELECT w.store_id, w.id FROM orders w WHERE p_kind = 'awaiting_stock' AND w.payment_status = 'paid' AND EXISTS (
        SELECT 1 FROM order_items i JOIN digital_codes d ON d.store_id = i.store_id AND d.product_id = i.product_id AND d.status = 'available' AND (d.variant_id IS NULL OR d.variant_id = i.variant_id)
        WHERE i.store_id = w.store_id AND i.order_id = w.id AND i.codes_awaiting > 0) ORDER BY w.paid_at, w.id LIMIT p_limit)
  $$;
