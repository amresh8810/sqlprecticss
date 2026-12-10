-- ============================================================================
-- Module 10 Hands-On Practice: DDL, DML, Constraints & Query Optimization
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] SARGable Q4 2024 Order Lookup
-- Tables: orders
-- Problem: Write a SARGable query (without calling STRFTIME or SUBSTR on order_date in WHERE) to return order_id, customer_id, order_date, and status for all orders placed in November 2024, ordered by order_date ASC.
-- Context: Optimization review replacing slow function-wrapped date filters with index-friendly range bounds.
-- Expected Output: 2 orders in November 2024 (1018 and 1019) sorted by order_date ASC.

-- Reference Solution:
SELECT order_id, customer_id, order_date, status
FROM orders
WHERE order_date >= '2024-11-01'
  AND order_date < '2024-12-01'
ORDER BY order_date ASC;
-- Explanation: Uses clean half-open range predicates that allow B-Tree index range scans.

-- [INTERMEDIATE] Verify Index Usage with EXPLAIN QUERY PLAN
-- Tables: orders
-- Problem: Create an index named idx_orders_status_date on orders(status, order_date), then run EXPLAIN QUERY PLAN for SELECT order_id, order_date FROM orders WHERE status = 'completed' AND order_date >= '2024-09-01'.
-- Context: Verify that adding a composite index changes SQLite from SCAN orders to SEARCH orders USING COVERING INDEX / INDEX.
-- Expected Output: EXPLAIN QUERY PLAN output row showing SEARCH orders USING INDEX idx_orders_status_date.

-- Reference Solution:
CREATE INDEX idx_orders_status_date ON orders(status, order_date);
EXPLAIN QUERY PLAN
SELECT order_id, order_date
FROM orders
WHERE status = 'completed'
  AND order_date >= '2024-09-01';
-- Explanation: Because status is the equality prefix and order_date is the range suffix, the composite index (status, order_date) is optimal.

-- [ADVANCED] Safe Staging Table & Constrained Analytical Export
-- Tables: categories, products, order_items, orders
-- Problem: Create a TEMP TABLE named category_perf (category_name TEXT PRIMARY KEY, units_sold INTEGER NOT NULL CHECK (units_sold >= 0), revenue REAL NOT NULL), insert completed-order totals per category, and select all rows ordered by revenue DESC.
-- Context: Analytics engineering staging pattern enforcing schema constraints before dashboard consumption.
-- Expected Output: Category performance rows ordered by revenue DESC.

-- Reference Solution:
CREATE TEMP TABLE category_perf (
  category_name TEXT PRIMARY KEY,
  units_sold INTEGER NOT NULL CHECK (units_sold >= 0),
  revenue REAL NOT NULL
);

INSERT INTO category_perf (category_name, units_sold, revenue)
SELECT
  cat.category_name,
  SUM(oi.quantity) AS units_sold,
  ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
FROM categories AS cat
INNER JOIN products AS p ON cat.category_id = p.category_id
INNER JOIN order_items AS oi ON p.product_id = oi.product_id
INNER JOIN orders AS o ON oi.order_id = o.order_id
WHERE o.status = 'completed'
GROUP BY cat.category_name;

SELECT category_name, units_sold, revenue
FROM category_perf
ORDER BY revenue DESC;
-- Explanation: Demonstrates constrained DDL + INSERT-SELECT + final ordered readout.
