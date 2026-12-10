-- ============================================================================
-- Module 01 Hands-On Practice: SQL Foundations & Query Anatomy
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] Unique Customer Cities and Countries
-- Tables: customers
-- Problem: List every unique combination of city and country from the customers table, ordered alphabetically by country and then city.
-- Context: Marketing wants an exact geographic directory of cities where NovaCommerce has acquired customers.
-- Expected Output: Two columns (city, country) with duplicate city/country pairs removed, sorted by country ASC, city ASC.

-- Reference Solution:
SELECT DISTINCT city, country
FROM customers
ORDER BY country ASC, city ASC;
-- Explanation: DISTINCT eliminates duplicate (city, country) pairs such as the two customers in Singapore and two in Mumbai, then sorts cleanly.

-- [INTERMEDIATE] Product Inventory Valuation
-- Tables: products
-- Problem: For all products with stock_qty > 0, return product_name, stock_qty, unit_price, and a computed column inventory_retail_value (stock_qty * unit_price), sorted from highest inventory value to lowest.
-- Context: Finance needs to audit the retail value of current warehouse stock across active SKUs.
-- Expected Output: 4 columns: product_name, stock_qty, unit_price, inventory_retail_value sorted descending by inventory_retail_value.

-- Reference Solution:
SELECT
  product_name,
  stock_qty,
  unit_price,
  ROUND(stock_qty * unit_price, 2) AS inventory_retail_value
FROM products
WHERE stock_qty > 0
ORDER BY inventory_retail_value DESC;
-- Explanation: Filters out the legacy out-of-stock item, computes stock valuation per SKU, and orders descending.

-- [ADVANCED] Second & Third Highest Paid Employees
-- Tables: employees
-- Problem: Retrieve the full_name, role, and salary of the employees ranking 2nd and 3rd in salary across the company.
-- Context: HR benchmarking requires identifying compensation immediately below the CEO tier.
-- Expected Output: 2 rows with full_name, role, salary ordered by salary DESC (Priya Nair and Rohan Kulkarni).

-- Reference Solution:
SELECT full_name, role, salary
FROM employees
ORDER BY salary DESC, emp_id ASC
LIMIT 2 OFFSET 1;
-- Explanation: Sorting descending puts the CEO ($240,000) first; OFFSET 1 skips row 1 and LIMIT 2 returns rows 2 and 3.
