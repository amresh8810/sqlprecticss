-- ============================================================================
-- Module 03 Hands-On Practice: NULL Handling & Conditional Logic
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] Identify Customers Missing Email or Referral
-- Tables: customers
-- Problem: Return customer_id, full_name, and COALESCE(email, 'MISSING_EMAIL') AS contact_email for all customers where email IS NULL OR referred_by IS NULL, ordered by customer_id ASC.
-- Context: CRM hygiene check to see unreferred leads and customers missing email contacts.
-- Expected Output: Rows where email is NULL or referred_by is NULL, with missing emails replaced by MISSING_EMAIL.

-- Reference Solution:
SELECT
  customer_id,
  full_name,
  COALESCE(email, 'MISSING_EMAIL') AS contact_email
FROM customers
WHERE email IS NULL OR referred_by IS NULL
ORDER BY customer_id ASC;
-- Explanation: Combines IS NULL filtering with COALESCE display formatting.

-- [INTERMEDIATE] Product Margin Tier Classification
-- Tables: products
-- Problem: For active products (is_active = 1), calculate margin_pct = ROUND(((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0, 1) and classify each product as margin_tier: "High Margin" (>= 55), "Standard Margin" (45 to <55), or "Low Margin" (<45). Sort by margin_pct DESC.
-- Context: Pricing strategy wants to flag high-margin hero SKUs vs tighter-margin hardware.
-- Expected Output: Columns: product_name, margin_pct, margin_tier sorted by margin_pct DESC.

-- Reference Solution:
SELECT
  product_name,
  ROUND(((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0, 1) AS margin_pct,
  CASE
    WHEN ((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0 >= 55 THEN 'High Margin'
    WHEN ((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0 >= 45 THEN 'Standard Margin'
    ELSE 'Low Margin'
  END AS margin_tier
FROM products
WHERE is_active = 1
ORDER BY margin_pct DESC;
-- Explanation: Computes safe margin % with NULLIF and evaluates descending CASE thresholds.

-- [ADVANCED] Payment Method Success Breakdown
-- Tables: payments
-- Problem: Using the payments table, write a single query returning one row per payment_method with columns: payment_method, paid_count, failed_count, refunded_count, and paid_rate_pct (rounded to 1 decimal place, using NULLIF to guard division). Order by payment_method ASC.
-- Context: Payments reliability review comparing card, UPI, bank transfer, and wallet success rates.
-- Expected Output: 4 rows (bank_transfer, card, upi, wallet) with counts and paid_rate_pct.

-- Reference Solution:
SELECT
  payment_method,
  SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) AS paid_count,
  SUM(CASE WHEN payment_status = 'failed' THEN 1 ELSE 0 END) AS failed_count,
  SUM(CASE WHEN payment_status = 'refunded' THEN 1 ELSE 0 END) AS refunded_count,
  ROUND(
    SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*), 0),
    1
  ) AS paid_rate_pct
FROM payments
GROUP BY payment_method
ORDER BY payment_method ASC;
-- Explanation: Conditional aggregation pivots payment_status values per payment_method in a single pass.
