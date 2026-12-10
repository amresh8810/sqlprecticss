-- ============================================================================
-- Module 09 Hands-On Practice: String, Date/Time & Data Cleaning Functions
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] Extract SKU Category Prefix
-- Tables: products
-- Problem: From products, extract the prefix before the hyphen (-) in sku (e.g., ELEC from ELEC-101) as sku_prefix, and count how many products share each sku_prefix. Order by product_count DESC, sku_prefix ASC.
-- Context: Catalog taxonomy audit grouping SKUs by prefix.
-- Expected Output: Columns: sku_prefix, product_count ordered by product_count DESC, sku_prefix ASC.

-- Reference Solution:
SELECT
  SUBSTR(sku, 1, INSTR(sku, '-') - 1) AS sku_prefix,
  COUNT(*) AS product_count
FROM products
GROUP BY SUBSTR(sku, 1, INSTR(sku, '-') - 1)
ORDER BY product_count DESC, sku_prefix ASC;
-- Explanation: Uses INSTR to locate the hyphen dynamically regardless of prefix length (3 or 4 chars).

-- [INTERMEDIATE] Quarterly Revenue Summary Using STRFTIME
-- Tables: payments
-- Problem: Using payments (payment_status = 'paid'), group revenue by 2024 quarter ('Q1', 'Q2', 'Q3', 'Q4') using STRFTIME('%m', payment_date) and a CASE expression, returning quarter_label, payment_count, and ROUND(SUM(amount), 2) AS total_revenue. Order by quarter_label ASC.
-- Context: Quarterly board reporting from raw daily payment dates.
-- Expected Output: 4 rows (Q1..Q4) with payment_count and total_revenue.

-- Reference Solution:
SELECT
  CASE
    WHEN STRFTIME('%m', payment_date) IN ('01', '02', '03') THEN 'Q1'
    WHEN STRFTIME('%m', payment_date) IN ('04', '05', '06') THEN 'Q2'
    WHEN STRFTIME('%m', payment_date) IN ('07', '08', '09') THEN 'Q3'
    ELSE 'Q4'
  END AS quarter_label,
  COUNT(*) AS payment_count,
  ROUND(SUM(amount), 2) AS total_revenue
FROM payments
WHERE payment_status = 'paid'
GROUP BY quarter_label
ORDER BY quarter_label ASC;
-- Explanation: Maps zero-padded month strings from STRFTIME into clean fiscal quarters.

-- [ADVANCED] Latest Successful Payment per Order (Deduplicating Retry Attempts)
-- Tables: payments
-- Problem: Remember that order 1013 has a failed retry and a paid attempt, while some orders were refunded or failed. Using ROW_NUMBER() partitioned by order_id ordered by payment_date DESC, payment_id DESC, return the single latest payment row (order_id, payment_id, payment_method, amount, payment_status) for each order_id. Sort by order_id ASC.
-- Context: Finance needs exactly one canonical latest payment status per order without duplicating order 1013.
-- Expected Output: 19 distinct order_id rows with their latest payment attempt.

-- Reference Solution:
WITH latest_payment AS (
  SELECT
    order_id,
    payment_id,
    payment_method,
    amount,
    payment_status,
    ROW_NUMBER() OVER (
      PARTITION BY order_id
      ORDER BY payment_date DESC, payment_id DESC
    ) AS rn
  FROM payments
)
SELECT order_id, payment_id, payment_method, amount, payment_status
FROM latest_payment
WHERE rn = 1
ORDER BY order_id ASC;
-- Explanation: Deduplicates multi-attempt payment logs cleanly down to one latest row per order.
