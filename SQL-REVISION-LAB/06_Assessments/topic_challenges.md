# Progressive Topic Challenges

## Module 01: SQL Foundations & Query Anatomy
### [Beginner] Unique Customer Cities and Countries
- **Problem:** List every unique combination of city and country from the customers table, ordered alphabetically by country and then city.
- **Context:** Marketing wants an exact geographic directory of cities where NovaCommerce has acquired customers.
- **Expected Output:** Two columns (city, country) with duplicate city/country pairs removed, sorted by country ASC, city ASC.

### [Intermediate] Product Inventory Valuation
- **Problem:** For all products with stock_qty > 0, return product_name, stock_qty, unit_price, and a computed column inventory_retail_value (stock_qty * unit_price), sorted from highest inventory value to lowest.
- **Context:** Finance needs to audit the retail value of current warehouse stock across active SKUs.
- **Expected Output:** 4 columns: product_name, stock_qty, unit_price, inventory_retail_value sorted descending by inventory_retail_value.

### [Advanced] Second & Third Highest Paid Employees
- **Problem:** Retrieve the full_name, role, and salary of the employees ranking 2nd and 3rd in salary across the company.
- **Context:** HR benchmarking requires identifying compensation immediately below the CEO tier.
- **Expected Output:** 2 rows with full_name, role, salary ordered by salary DESC (Priya Nair and Rohan Kulkarni).

## Module 02: Filtering, Sorting & Pattern Matching
### [Beginner] High-Salary Analytics & Sales Staff
- **Problem:** Return full_name, role, and salary for employees earning at least 110,000, sorted from highest salary to lowest.
- **Context:** Compensation review for senior individual contributors and leadership.
- **Expected Output:** Rows with salary >= 110000 ordered by salary DESC.

### [Intermediate] Q3 2024 Completed or Shipped Orders
- **Problem:** List order_id, customer_id, order_date, and status for orders placed in Q3 2024 (2024-07-01 through 2024-09-30) whose status is either completed or shipped, sorted chronologically by order_date ASC.
- **Context:** Operations needs a list of fulfilled Q3 orders for quarterly shipping reconciliation.
- **Expected Output:** 5 orders in Q3 2024 that are completed or shipped, ordered by order_date ASC.

### [Advanced] Pattern-Matched Ergonomic & Audio SKUs
- **Problem:** Find sku, product_name, unit_price, and stock_qty for active products whose SKU starts with AUD- or FURN-, OR whose product_name contains "Wireless" (regardless of SKU), provided unit_price is under 350. Sort by unit_price DESC.
- **Context:** Merchandising is building a promotional catalog bundle under a $350 price ceiling.
- **Expected Output:** Matching active products under $350 sorted by unit_price DESC.

## Module 03: NULL Handling & Conditional Logic
### [Beginner] Identify Customers Missing Email or Referral
- **Problem:** Return customer_id, full_name, and COALESCE(email, 'MISSING_EMAIL') AS contact_email for all customers where email IS NULL OR referred_by IS NULL, ordered by customer_id ASC.
- **Context:** CRM hygiene check to see unreferred leads and customers missing email contacts.
- **Expected Output:** Rows where email is NULL or referred_by is NULL, with missing emails replaced by MISSING_EMAIL.

### [Intermediate] Product Margin Tier Classification
- **Problem:** For active products (is_active = 1), calculate margin_pct = ROUND(((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0, 1) and classify each product as margin_tier: "High Margin" (>= 55), "Standard Margin" (45 to <55), or "Low Margin" (<45). Sort by margin_pct DESC.
- **Context:** Pricing strategy wants to flag high-margin hero SKUs vs tighter-margin hardware.
- **Expected Output:** Columns: product_name, margin_pct, margin_tier sorted by margin_pct DESC.

### [Advanced] Payment Method Success Breakdown
- **Problem:** Using the payments table, write a single query returning one row per payment_method with columns: payment_method, paid_count, failed_count, refunded_count, and paid_rate_pct (rounded to 1 decimal place, using NULLIF to guard division). Order by payment_method ASC.
- **Context:** Payments reliability review comparing card, UPI, bank transfer, and wallet success rates.
- **Expected Output:** 4 rows (bank_transfer, card, upi, wallet) with counts and paid_rate_pct.

## Module 04: Aggregate Functions & Grouping
### [Beginner] Customer Count per Country
- **Problem:** Count how many customers are in each country and show the earliest signup_date per country. Order by customer_count DESC, country ASC.
- **Context:** Growth team wants a country distribution summary.
- **Expected Output:** Columns: country, customer_count, earliest_signup sorted by customer_count DESC, country ASC.

### [Intermediate] High-Volume Products in Order Items
- **Problem:** From order_items, find product_id, total_units_sold (SUM of quantity), and gross_revenue (ROUND(SUM(quantity * unit_price), 2)) for products that have sold at least 5 total units. Sort by gross_revenue DESC.
- **Context:** Inventory planning needs to identify top-moving SKUs with >= 5 units sold.
- **Expected Output:** Columns: product_id, total_units_sold, gross_revenue for products with SUM(quantity) >= 5.

### [Advanced] Sales Reps with Broad Customer Reach
- **Problem:** For non-cancelled orders that have an assigned sales_rep_id (IS NOT NULL), compute total_orders and unique_customers (COUNT(DISTINCT customer_id)) per sales_rep_id. Return only reps who served at least 3 distinct customers. Sort by unique_customers DESC, sales_rep_id ASC.
- **Context:** Sales leadership wants to reward account reps managing broad portfolios rather than single-account concentration.
- **Expected Output:** Columns: sales_rep_id, total_orders, unique_customers for reps with >= 3 distinct customers.

## Module 05: Relational Joins & Multi-Table Analysis
### [Beginner] Employee Department Lookup
- **Problem:** Join employees and departments to return full_name, role, dept_name, and location for all employees earning > 100,000, sorted by salary DESC.
- **Context:** Leadership wants to see where senior staff are geographically located.
- **Expected Output:** Columns: full_name, role, dept_name, location ordered by salary DESC.

### [Intermediate] Products Never Ordered (Anti-Join)
- **Problem:** Find every product (product_id, sku, product_name, is_active) that has NEVER appeared in order_items. Sort by product_id ASC.
- **Context:** Catalog cleanup to identify SKUs with zero historical demand.
- **Expected Output:** 1 row: product_id 210 (Legacy Smart Plug v1).

### [Advanced] Customer Completed Order Count & Paid Spend (All Customers)
- **Problem:** For ALL 12 customers (including those with 0 orders), return customer_id, full_name, completed_orders (COUNT of completed orders), and total_paid (ROUND(COALESCE(SUM of paid payments on completed orders), 0), 2). Order by total_paid DESC, customer_id ASC.
- **Context:** Customer LTV leaderboard that must preserve zero-spend signups without double-counting retry payments.
- **Expected Output:** 12 rows with customer_id, full_name, completed_orders, total_paid.

## Module 06: Subqueries & Set Operations
### [Beginner] Employees Earning Above Company Average
- **Problem:** Return full_name, role, and salary of all employees whose salary is strictly greater than the overall company average salary, sorted by salary DESC.
- **Context:** Compensation distribution check against company mean.
- **Expected Output:** Employees with salary > AVG(salary) ordered by salary DESC.

### [Intermediate] Individual Contributors (Non-Managers via NOT EXISTS)
- **Problem:** Find emp_id, full_name, and role of every employee who does NOT manage anyone else, using NOT EXISTS. Sort by emp_id ASC.
- **Context:** HR wants a list of individual contributors with zero direct reports (without falling into the manager_id NULL trap!).
- **Expected Output:** 6 employees who are not listed as manager_id for any employee.

### [Advanced] Products Priced Above Their Category Average
- **Problem:** Find product_id, product_name, category_id, and unit_price for products whose unit_price is strictly higher than the average unit_price of products in their same category_id. Order by category_id ASC, unit_price DESC.
- **Context:** Category managers want to flag premium-priced SKUs within each category.
- **Expected Output:** Products exceeding their own category's average unit_price.

## Module 07: Common Table Expressions (CTEs) & Views
### [Beginner] Department Payroll Benchmark via CTE
- **Problem:** Using a CTE named dept_payroll that computes dept_id and total_payroll from employees, join it with departments to return dept_name, annual_budget, total_payroll, and budget_remaining (annual_budget - total_payroll), sorted by budget_remaining DESC.
- **Context:** Finance wants to see how much departmental budget remains after annual salaries.
- **Expected Output:** 5 departments with dept_name, annual_budget, total_payroll, budget_remaining.

### [Intermediate] Chained CTEs: High-Value Customers Above Overall Average LTV
- **Problem:** Using chained CTEs: (1) compute total_paid per customer across paid payments on completed orders (including 0 for customers with none), then (2) return customer_id, full_name, and total_paid for customers whose total_paid exceeds the average customer total_paid. Order by total_paid DESC.
- **Context:** CRM targeting for VIP loyalty tier invitations.
- **Expected Output:** Customers spending above the 12-customer mean LTV, sorted by total_paid DESC.

### [Advanced] Recursive Calendar Spine for All 12 Months of 2024
- **Problem:** Use WITH RECURSIVE to generate all 12 months of 2024 ('2024-01' through '2024-12'), then LEFT JOIN completed orders by SUBSTR(order_date, 1, 7) to return order_month and completed_order_count (0 if none), ordered chronologically.
- **Context:** Executive dashboards must show zero-activity months instead of skipping gaps on time-series charts.
- **Expected Output:** 12 rows from 2024-01 to 2024-12 with exact completed order counts.

## Module 08: Window Functions for Analytics
### [Beginner] Top 2 Highest-Paid Employees per Department
- **Problem:** Using a CTE and ROW_NUMBER() partitioned by dept_id ordered by salary DESC, emp_id ASC, return dept_id, full_name, salary, and dept_rank for the top 2 earners in every department. Order final output by dept_id ASC, dept_rank ASC.
- **Context:** Department leadership spotlight for top 2 compensated staff per unit.
- **Expected Output:** Rows with dept_rank <= 2 ordered by dept_id ASC, dept_rank ASC.

### [Intermediate] Running Cumulative Paid Revenue Across Payments
- **Problem:** For all payments with payment_status = 'paid', return payment_id, payment_date, amount, and running_total (rounded to 2 decimals) ordered chronologically by payment_date ASC, payment_id ASC.
- **Context:** Cash-flow curve tracking cumulative settled revenue over time.
- **Expected Output:** 17 paid payments with exact row-by-row running_total.

### [Advanced] First vs Latest Order Amount per Repeat Customer
- **Problem:** For customers who have at least 2 paid payments (joined via orders), compute each paid payment's previous payment amount using LAG(), and return customer_id, order_id, payment_date, amount, prev_amount, and ROUND(amount - prev_amount, 2) AS amount_delta (only for rows where prev_amount IS NOT NULL). Sort by customer_id ASC, payment_date ASC.
- **Context:** Customer expansion analysis measuring whether repeat purchases grow or shrink in basket size.
- **Expected Output:** Sequential repeat payment rows showing previous payment and delta.

## Module 09: String, Date/Time & Data Cleaning Functions
### [Beginner] Extract SKU Category Prefix
- **Problem:** From products, extract the prefix before the hyphen (-) in sku (e.g., ELEC from ELEC-101) as sku_prefix, and count how many products share each sku_prefix. Order by product_count DESC, sku_prefix ASC.
- **Context:** Catalog taxonomy audit grouping SKUs by prefix.
- **Expected Output:** Columns: sku_prefix, product_count ordered by product_count DESC, sku_prefix ASC.

### [Intermediate] Quarterly Revenue Summary Using STRFTIME
- **Problem:** Using payments (payment_status = 'paid'), group revenue by 2024 quarter ('Q1', 'Q2', 'Q3', 'Q4') using STRFTIME('%m', payment_date) and a CASE expression, returning quarter_label, payment_count, and ROUND(SUM(amount), 2) AS total_revenue. Order by quarter_label ASC.
- **Context:** Quarterly board reporting from raw daily payment dates.
- **Expected Output:** 4 rows (Q1..Q4) with payment_count and total_revenue.

### [Advanced] Latest Successful Payment per Order (Deduplicating Retry Attempts)
- **Problem:** Remember that order 1013 has a failed retry and a paid attempt, while some orders were refunded or failed. Using ROW_NUMBER() partitioned by order_id ordered by payment_date DESC, payment_id DESC, return the single latest payment row (order_id, payment_id, payment_method, amount, payment_status) for each order_id. Sort by order_id ASC.
- **Context:** Finance needs exactly one canonical latest payment status per order without duplicating order 1013.
- **Expected Output:** 19 distinct order_id rows with their latest payment attempt.

## Module 10: DDL, DML, Constraints & Query Optimization
### [Beginner] SARGable Q4 2024 Order Lookup
- **Problem:** Write a SARGable query (without calling STRFTIME or SUBSTR on order_date in WHERE) to return order_id, customer_id, order_date, and status for all orders placed in November 2024, ordered by order_date ASC.
- **Context:** Optimization review replacing slow function-wrapped date filters with index-friendly range bounds.
- **Expected Output:** 2 orders in November 2024 (1018 and 1019) sorted by order_date ASC.

### [Intermediate] Verify Index Usage with EXPLAIN QUERY PLAN
- **Problem:** Create an index named idx_orders_status_date on orders(status, order_date), then run EXPLAIN QUERY PLAN for SELECT order_id, order_date FROM orders WHERE status = 'completed' AND order_date >= '2024-09-01'.
- **Context:** Verify that adding a composite index changes SQLite from SCAN orders to SEARCH orders USING COVERING INDEX / INDEX.
- **Expected Output:** EXPLAIN QUERY PLAN output row showing SEARCH orders USING INDEX idx_orders_status_date.

### [Advanced] Safe Staging Table & Constrained Analytical Export
- **Problem:** Create a TEMP TABLE named category_perf (category_name TEXT PRIMARY KEY, units_sold INTEGER NOT NULL CHECK (units_sold >= 0), revenue REAL NOT NULL), insert completed-order totals per category, and select all rows ordered by revenue DESC.
- **Context:** Analytics engineering staging pattern enforcing schema constraints before dashboard consumption.
- **Expected Output:** Category performance rows ordered by revenue DESC.
