-- ============================================================================
-- Module 02 Hands-On Practice: Filtering, Sorting & Pattern Matching
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] High-Salary Analytics & Sales Staff
-- Tables: employees
-- Problem: Return full_name, role, and salary for employees earning at least 110,000, sorted from highest salary to lowest.
-- Context: Compensation review for senior individual contributors and leadership.
-- Expected Output: Rows with salary >= 110000 ordered by salary DESC.

-- Reference Solution:
SELECT full_name, role, salary
FROM employees
WHERE salary >= 110000
ORDER BY salary DESC;
-- Explanation: Returns the 5 employees earning $110,000 or more sorted descending.

-- [INTERMEDIATE] Q3 2024 Completed or Shipped Orders
-- Tables: orders
-- Problem: List order_id, customer_id, order_date, and status for orders placed in Q3 2024 (2024-07-01 through 2024-09-30) whose status is either completed or shipped, sorted chronologically by order_date ASC.
-- Context: Operations needs a list of fulfilled Q3 orders for quarterly shipping reconciliation.
-- Expected Output: 5 orders in Q3 2024 that are completed or shipped, ordered by order_date ASC.

-- Reference Solution:
SELECT order_id, customer_id, order_date, status
FROM orders
WHERE order_date BETWEEN '2024-07-01' AND '2024-09-30'
  AND status IN ('completed', 'shipped')
ORDER BY order_date ASC;
-- Explanation: Uses inclusive Q3 date bounds and IN filtering to pull orders 1011 through 1015.

-- [ADVANCED] Pattern-Matched Ergonomic & Audio SKUs
-- Tables: products
-- Problem: Find sku, product_name, unit_price, and stock_qty for active products whose SKU starts with AUD- or FURN-, OR whose product_name contains "Wireless" (regardless of SKU), provided unit_price is under 350. Sort by unit_price DESC.
-- Context: Merchandising is building a promotional catalog bundle under a $350 price ceiling.
-- Expected Output: Matching active products under $350 sorted by unit_price DESC.

-- Reference Solution:
SELECT sku, product_name, unit_price, stock_qty
FROM products
WHERE is_active = 1
  AND unit_price < 350
  AND (sku LIKE 'AUD-%' OR sku LIKE 'FURN-%' OR product_name LIKE '%Wireless%')
ORDER BY unit_price DESC;
-- Explanation: Wrapping the three OR conditions inside parentheses prevents higher-priced or inactive items from bypassing unit_price < 350.
