-- ============================================================================
-- Module 04 Hands-On Practice: Aggregate Functions & Grouping
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] Customer Count per Country
-- Tables: customers
-- Problem: Count how many customers are in each country and show the earliest signup_date per country. Order by customer_count DESC, country ASC.
-- Context: Growth team wants a country distribution summary.
-- Expected Output: Columns: country, customer_count, earliest_signup sorted by customer_count DESC, country ASC.

-- Reference Solution:
SELECT
  country,
  COUNT(*) AS customer_count,
  MIN(signup_date) AS earliest_signup
FROM customers
GROUP BY country
ORDER BY customer_count DESC, country ASC;
-- Explanation: Aggregates count and minimum signup date per country.

-- [INTERMEDIATE] High-Volume Products in Order Items
-- Tables: order_items
-- Problem: From order_items, find product_id, total_units_sold (SUM of quantity), and gross_revenue (ROUND(SUM(quantity * unit_price), 2)) for products that have sold at least 5 total units. Sort by gross_revenue DESC.
-- Context: Inventory planning needs to identify top-moving SKUs with >= 5 units sold.
-- Expected Output: Columns: product_id, total_units_sold, gross_revenue for products with SUM(quantity) >= 5.

-- Reference Solution:
SELECT
  product_id,
  SUM(quantity) AS total_units_sold,
  ROUND(SUM(quantity * unit_price), 2) AS gross_revenue
FROM order_items
GROUP BY product_id
HAVING SUM(quantity) >= 5
ORDER BY gross_revenue DESC;
-- Explanation: Groups line items by product_id and filters groups using HAVING SUM(quantity) >= 5.

-- [ADVANCED] Sales Reps with Broad Customer Reach
-- Tables: orders
-- Problem: For non-cancelled orders that have an assigned sales_rep_id (IS NOT NULL), compute total_orders and unique_customers (COUNT(DISTINCT customer_id)) per sales_rep_id. Return only reps who served at least 3 distinct customers. Sort by unique_customers DESC, sales_rep_id ASC.
-- Context: Sales leadership wants to reward account reps managing broad portfolios rather than single-account concentration.
-- Expected Output: Columns: sales_rep_id, total_orders, unique_customers for reps with >= 3 distinct customers.

-- Reference Solution:
SELECT
  sales_rep_id,
  COUNT(*) AS total_orders,
  COUNT(DISTINCT customer_id) AS unique_customers
FROM orders
WHERE status != 'cancelled'
  AND sales_rep_id IS NOT NULL
GROUP BY sales_rep_id
HAVING COUNT(DISTINCT customer_id) >= 3
ORDER BY unique_customers DESC, sales_rep_id ASC;
-- Explanation: Combines row-level WHERE exclusions with DISTINCT aggregation inside HAVING.
