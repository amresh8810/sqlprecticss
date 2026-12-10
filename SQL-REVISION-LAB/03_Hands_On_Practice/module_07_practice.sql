-- ============================================================================
-- Module 07 Hands-On Practice: Common Table Expressions (CTEs) & Views
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] Department Payroll Benchmark via CTE
-- Tables: employees, departments
-- Problem: Using a CTE named dept_payroll that computes dept_id and total_payroll from employees, join it with departments to return dept_name, annual_budget, total_payroll, and budget_remaining (annual_budget - total_payroll), sorted by budget_remaining DESC.
-- Context: Finance wants to see how much departmental budget remains after annual salaries.
-- Expected Output: 5 departments with dept_name, annual_budget, total_payroll, budget_remaining.

-- Reference Solution:
WITH dept_payroll AS (
  SELECT dept_id, SUM(salary) AS total_payroll
  FROM employees
  GROUP BY dept_id
)
SELECT
  d.dept_name,
  d.annual_budget,
  dp.total_payroll,
  d.annual_budget - dp.total_payroll AS budget_remaining
FROM departments AS d
INNER JOIN dept_payroll AS dp
  ON d.dept_id = dp.dept_id
ORDER BY budget_remaining DESC;
-- Explanation: Isolates payroll aggregation in a CTE before joining to department budgets.

-- [INTERMEDIATE] Chained CTEs: High-Value Customers Above Overall Average LTV
-- Tables: customers, orders, payments
-- Problem: Using chained CTEs: (1) compute total_paid per customer across paid payments on completed orders (including 0 for customers with none), then (2) return customer_id, full_name, and total_paid for customers whose total_paid exceeds the average customer total_paid. Order by total_paid DESC.
-- Context: CRM targeting for VIP loyalty tier invitations.
-- Expected Output: Customers spending above the 12-customer mean LTV, sorted by total_paid DESC.

-- Reference Solution:
WITH customer_ltv AS (
  SELECT
    c.customer_id,
    c.full_name,
    ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_paid
  FROM customers AS c
  LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'completed'
  LEFT JOIN payments AS p ON o.order_id = p.order_id AND p.payment_status = 'paid'
  GROUP BY c.customer_id, c.full_name
)
SELECT customer_id, full_name, total_paid
FROM customer_ltv
WHERE total_paid > (SELECT AVG(total_paid) FROM customer_ltv)
ORDER BY total_paid DESC;
-- Explanation: Uses the customer_ltv CTE both as the source table and to compute the mean LTV benchmark.

-- [ADVANCED] Recursive Calendar Spine for All 12 Months of 2024
-- Tables: orders
-- Problem: Use WITH RECURSIVE to generate all 12 months of 2024 ('2024-01' through '2024-12'), then LEFT JOIN completed orders by SUBSTR(order_date, 1, 7) to return order_month and completed_order_count (0 if none), ordered chronologically.
-- Context: Executive dashboards must show zero-activity months instead of skipping gaps on time-series charts.
-- Expected Output: 12 rows from 2024-01 to 2024-12 with exact completed order counts.

-- Reference Solution:
WITH RECURSIVE months(m) AS (
  SELECT 1
  UNION ALL
  SELECT m + 1 FROM months WHERE m < 12
),
month_spine AS (
  SELECT '2024-' || PRINTF('%02d', m) AS order_month
  FROM months
)
SELECT
  ms.order_month,
  COUNT(o.order_id) AS completed_order_count
FROM month_spine AS ms
LEFT JOIN orders AS o
  ON SUBSTR(o.order_date, 1, 7) = ms.order_month
  AND o.status = 'completed'
GROUP BY ms.order_month
ORDER BY ms.order_month ASC;
-- Explanation: Generates a guaranteed 12-month spine with WITH RECURSIVE and preserves empty months via LEFT JOIN.
