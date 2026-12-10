-- ============================================================================
-- Module 05 Hands-On Practice: Relational Joins & Multi-Table Analysis
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] Employee Department Lookup
-- Tables: employees, departments
-- Problem: Join employees and departments to return full_name, role, dept_name, and location for all employees earning > 100,000, sorted by salary DESC.
-- Context: Leadership wants to see where senior staff are geographically located.
-- Expected Output: Columns: full_name, role, dept_name, location ordered by salary DESC.

-- Reference Solution:
SELECT
  e.full_name,
  e.role,
  d.dept_name,
  d.location
FROM employees AS e
INNER JOIN departments AS d
  ON e.dept_id = d.dept_id
WHERE e.salary > 100000
ORDER BY e.salary DESC;
-- Explanation: Uses INNER JOIN on dept_id to enrich employee records with department metadata.

-- [INTERMEDIATE] Products Never Ordered (Anti-Join)
-- Tables: products, order_items
-- Problem: Find every product (product_id, sku, product_name, is_active) that has NEVER appeared in order_items. Sort by product_id ASC.
-- Context: Catalog cleanup to identify SKUs with zero historical demand.
-- Expected Output: 1 row: product_id 210 (Legacy Smart Plug v1).

-- Reference Solution:
SELECT
  p.product_id,
  p.sku,
  p.product_name,
  p.is_active
FROM products AS p
LEFT JOIN order_items AS oi
  ON p.product_id = oi.product_id
WHERE oi.order_item_id IS NULL
ORDER BY p.product_id ASC;
-- Explanation: Preserves all products and isolates the single SKU whose order_item_id is NULL.

-- [ADVANCED] Customer Completed Order Count & Paid Spend (All Customers)
-- Tables: customers, orders, payments
-- Problem: For ALL 12 customers (including those with 0 orders), return customer_id, full_name, completed_orders (COUNT of completed orders), and total_paid (ROUND(COALESCE(SUM of paid payments on completed orders), 0), 2). Order by total_paid DESC, customer_id ASC.
-- Context: Customer LTV leaderboard that must preserve zero-spend signups without double-counting retry payments.
-- Expected Output: 12 rows with customer_id, full_name, completed_orders, total_paid.

-- Reference Solution:
SELECT
  c.customer_id,
  c.full_name,
  COUNT(DISTINCT o.order_id) AS completed_orders,
  ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_paid
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id
  AND o.status = 'completed'
LEFT JOIN payments AS p
  ON o.order_id = p.order_id
  AND p.payment_status = 'paid'
GROUP BY c.customer_id, c.full_name
ORDER BY total_paid DESC, c.customer_id ASC;
-- Explanation: Keeping both status predicates in their ON clauses preserves all 12 customers, while COUNT(DISTINCT o.order_id) guards order counts if multiple payments existed.
