-- ============================================================================
-- Module 08 Hands-On Practice: Window Functions for Analytics
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] Top 2 Highest-Paid Employees per Department
-- Tables: employees
-- Problem: Using a CTE and ROW_NUMBER() partitioned by dept_id ordered by salary DESC, emp_id ASC, return dept_id, full_name, salary, and dept_rank for the top 2 earners in every department. Order final output by dept_id ASC, dept_rank ASC.
-- Context: Department leadership spotlight for top 2 compensated staff per unit.
-- Expected Output: Rows with dept_rank <= 2 ordered by dept_id ASC, dept_rank ASC.

-- Reference Solution:
WITH ranked_emp AS (
  SELECT
    dept_id,
    full_name,
    salary,
    ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC, emp_id ASC) AS dept_rank
  FROM employees
)
SELECT dept_id, full_name, salary, dept_rank
FROM ranked_emp
WHERE dept_rank <= 2
ORDER BY dept_id ASC, dept_rank ASC;
-- Explanation: Computes deterministic per-department ranks inside a CTE before filtering to top 2.

-- [INTERMEDIATE] Running Cumulative Paid Revenue Across Payments
-- Tables: payments
-- Problem: For all payments with payment_status = 'paid', return payment_id, payment_date, amount, and running_total (rounded to 2 decimals) ordered chronologically by payment_date ASC, payment_id ASC.
-- Context: Cash-flow curve tracking cumulative settled revenue over time.
-- Expected Output: 17 paid payments with exact row-by-row running_total.

-- Reference Solution:
SELECT
  payment_id,
  payment_date,
  amount,
  ROUND(
    SUM(amount) OVER (
      ORDER BY payment_date ASC, payment_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ),
    2
  ) AS running_total
FROM payments
WHERE payment_status = 'paid'
ORDER BY payment_date ASC, payment_id ASC;
-- Explanation: Computes an exact row-wise running sum of settled payments.

-- [ADVANCED] First vs Latest Order Amount per Repeat Customer
-- Tables: orders, payments
-- Problem: For customers who have at least 2 paid payments (joined via orders), compute each paid payment's previous payment amount using LAG(), and return customer_id, order_id, payment_date, amount, prev_amount, and ROUND(amount - prev_amount, 2) AS amount_delta (only for rows where prev_amount IS NOT NULL). Sort by customer_id ASC, payment_date ASC.
-- Context: Customer expansion analysis measuring whether repeat purchases grow or shrink in basket size.
-- Expected Output: Sequential repeat payment rows showing previous payment and delta.

-- Reference Solution:
WITH customer_pay_seq AS (
  SELECT
    o.customer_id,
    o.order_id,
    p.payment_date,
    p.amount,
    LAG(p.amount) OVER (
      PARTITION BY o.customer_id
      ORDER BY p.payment_date ASC, p.payment_id ASC
    ) AS prev_amount
  FROM orders AS o
  INNER JOIN payments AS p
    ON o.order_id = p.order_id
  WHERE p.payment_status = 'paid'
)
SELECT
  customer_id,
  order_id,
  payment_date,
  amount,
  prev_amount,
  ROUND(amount - prev_amount, 2) AS amount_delta
FROM customer_pay_seq
WHERE prev_amount IS NOT NULL
ORDER BY customer_id ASC, payment_date ASC;
-- Explanation: Tracks consecutive paid orders per customer and isolates repeat transactions with exact dollar change.
