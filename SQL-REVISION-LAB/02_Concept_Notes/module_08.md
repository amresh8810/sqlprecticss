# Module 08: Window Functions for Analytics
> OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, running totals & moving averages
- **Track**: Core Foundation
- **Estimated Study Time**: 60 minutes
- **Prerequisites**: mod-07-ctes-views

## Subtopics Covered
- Window anatomy: OVER (PARTITION BY ... ORDER BY ...)
- Ranking functions: ROW_NUMBER vs RANK vs DENSE_RANK
- Value navigation: LAG, LEAD, FIRST_VALUE, LAST_VALUE
- Running totals & rolling moving averages (ROWS BETWEEN)
- NTILE(n) quartiles & top-N per group pattern

## A. Concept Explanation
### Overview
Window functions perform calculations across a set of table rows related to the current row—WITHOUT collapsing rows into a single summary row like GROUP BY does. You keep full row detail while adding rank, previous-order comparison, or cumulative revenue alongside it.

### Why It Exists
Before window functions, tasks like "Top 2 earners per department", "Month-over-month revenue growth", and "7-day moving average" required clumsy self-joins or correlated subqueries. Window functions solve them cleanly in one readable pass.

### Real-World Data Analytics Use
Top-N per category, MoM / YoY growth via LAG, customer order sequence numbering, retention/time-between-orders calculation, and cumulative revenue pacing.

### Interview Importance
Window functions are the #1 differentiator between junior and senior Data Analyst / Data Scientist SQL interviews. Expect ROW_NUMBER vs RANK vs DENSE_RANK, LAG/LEAD, running totals, and top-N-per-group using a CTE + QUALIFY/WHERE.

## B. Syntax
```sql
SELECT
  col1,
  metric,
  ROW_NUMBER() OVER (PARTITION BY group_col ORDER BY metric DESC) AS rn,
  RANK()       OVER (PARTITION BY group_col ORDER BY metric DESC) AS rnk,
  DENSE_RANK() OVER (PARTITION BY group_col ORDER BY metric DESC) AS drnk,
  LAG(metric, 1) OVER (PARTITION BY group_col ORDER BY date_col) AS prev_metric,
  SUM(metric)  OVER (
    PARTITION BY group_col
    ORDER BY date_col
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM table_name;
```

### Syntax Components
- **PARTITION BY**: Resets the window calculation independently for each group (optional).
- **ORDER BY (inside OVER)**: Defines row sequence for ranking, LAG/LEAD, and running frames.
- **ROW_NUMBER / RANK / DENSE_RANK**: 1,2,3,4 vs 1,2,2,4 (skips) vs 1,2,2,3 (no gaps).
- **LAG / LEAD**: Reads values from prior or subsequent rows in the partition.
- **ROWS BETWEEN ...**: Defines exact sliding frame (e.g., 2 PRECEDING AND CURRENT ROW for 3-period moving avg).

### Rules & Restrictions
- Window functions execute AFTER WHERE, GROUP BY, and HAVING—you cannot put ROW_NUMBER() directly inside WHERE; wrap it in a CTE first!
- Watch out for SQL's default frame when ORDER BY is used in SUM() OVER: it defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which groups tied ORDER BY values together. Use ROWS BETWEEN for exact row-by-row running totals.
- LAST_VALUE() defaults to CURRENT ROW as the frame end—always add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING if you want the true partition last value!

## C. Practical Examples
### Beginner: Ranking Employees Within Each Department
**Business Question:** Rank employees by salary within each department using ROW_NUMBER, RANK, and DENSE_RANK.

```sql
SELECT
  d.dept_name,
  e.full_name,
  e.salary,
  ROW_NUMBER() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC, e.emp_id ASC) AS dept_row_num,
  DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_dense_rank
FROM employees AS e
INNER JOIN departments AS d ON e.dept_id = d.dept_id
ORDER BY d.dept_name ASC, dept_row_num ASC;
```

**Line-by-Line Breakdown:**
- `PARTITION BY e.dept_id` — Restarts numbering at 1 for each department.
- `ORDER BY e.salary DESC, e.emp_id ASC` — Breaks ties deterministically for ROW_NUMBER.

**Expected Output:** All 10 employees with per-department rankings side by side.
**Why It Works:** Unlike GROUP BY, every individual employee remains visible while gaining their department rank.

### Intermediate: Days Between Customer Orders with LAG
**Business Question:** For each completed order, show the previous completed order date for that same customer and days elapsed since that prior order.

```sql
SELECT
  customer_id,
  order_id,
  order_date,
  LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS prev_order_date,
  CAST(
    JULIANDAY(order_date) - JULIANDAY(
      LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)
    ) AS INTEGER
  ) AS days_since_prev_order
FROM orders
WHERE status = 'completed'
ORDER BY customer_id ASC, order_date ASC;
```

**Line-by-Line Breakdown:**
- `LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)` — Looks back 1 row within the same customer's timeline.
- `JULIANDAY(order_date) - JULIANDAY(...)` — Computes exact day difference (NULL for each customer's first order).

**Expected Output:** 16 completed orders; repeat buyers show exact days between orders (e.g., Customer 1: 55 days, then 162 days).
**Why It Works:** LAG eliminates complex self-joins on sequence numbers.

### Advanced: Monthly Paid Revenue, Running Total & MoM Growth
**Business Question:** Calculate monthly paid revenue, cumulative YTD revenue, and month-over-month percentage change.

```sql
WITH monthly_rev AS (
  SELECT
    SUBSTR(payment_date, 1, 7) AS pay_month,
    ROUND(SUM(amount), 2) AS monthly_revenue
  FROM payments
  WHERE payment_status = 'paid'
  GROUP BY SUBSTR(payment_date, 1, 7)
)
SELECT
  pay_month,
  monthly_revenue,
  ROUND(
    SUM(monthly_revenue) OVER (
      ORDER BY pay_month ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ),
    2
  ) AS cumulative_revenue,
  LAG(monthly_revenue) OVER (ORDER BY pay_month ASC) AS prev_month_revenue,
  ROUND(
    (monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY pay_month ASC)) * 100.0
    / NULLIF(LAG(monthly_revenue) OVER (ORDER BY pay_month ASC), 0),
    1
  ) AS mom_growth_pct
FROM monthly_rev
ORDER BY pay_month ASC;
```

**Line-by-Line Breakdown:**
- `WITH monthly_rev AS (...)` — First aggregates payments to monthly grain.
- `SUM(monthly_revenue) OVER (ORDER BY pay_month ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` — Computes running YTD sum.
- `LAG(monthly_revenue) OVER (ORDER BY pay_month ASC)` — Fetches prior month revenue for MoM growth.

**Expected Output:** 12 monthly rows in 2024 with cumulative revenue climbing cleanly to ~$9,873.57.
**Why It Works:** Aggregating to monthly grain inside a CTE first keeps the window frame simple and exact.

## D. Common Mistakes
### Filtering a window function directly inside WHERE (Syntax)
**Incorrect SQL:**
```sql
SELECT emp_id, full_name, salary
FROM employees
WHERE ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) = 1;
```
**Why It Fails:** WHERE executes before window functions. SQLite throws "misuse of window function ROW_NUMBER()".

**Corrected SQL:**
```sql
WITH ranked AS (
  SELECT emp_id, full_name, salary, dept_id,
    ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn
  FROM employees
)
SELECT emp_id, full_name, salary, dept_id
FROM ranked
WHERE rn = 1;
```
**How to Spot It:** Always wrap window ranking queries inside a CTE before filtering on rn = 1 or rn <= 3.

### Using LAST_VALUE without specifying the full frame (Logical)
**Incorrect SQL:**
```sql
SELECT full_name, salary,
  LAST_VALUE(salary) OVER (PARTITION BY dept_id ORDER BY salary ASC) AS max_sal
FROM employees;
```
**Why It Fails:** Default window frame stops at CURRENT ROW, so LAST_VALUE simply returns the current row's salary!

**Corrected SQL:**
```sql
SELECT full_name, salary,
  LAST_VALUE(salary) OVER (
    PARTITION BY dept_id ORDER BY salary ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS max_sal
FROM employees;
```
**How to Spot It:** Prefer MAX(...) OVER (PARTITION BY ...) or specify UNBOUNDED FOLLOWING with LAST_VALUE.

## E. Quick Revision
### Key Points
- Window functions keep all rows intact while adding group/ordered metrics.
- ROW_NUMBER (1,2,3,4), RANK (1,2,2,4), DENSE_RANK (1,2,2,3).
- Wrap window results in a CTE before filtering with WHERE.
- Use ROWS BETWEEN for exact running totals and moving averages.

### Syntax to Remember
```sql
WITH ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY grp ORDER BY val DESC) AS dr
  FROM tbl
)
SELECT * FROM ranked WHERE dr <= 2;
```

### Common Interview Questions
- **Q:** Compare ROW_NUMBER(), RANK(), and DENSE_RANK() on scores [100, 90, 90, 80].
  **A:** ROW_NUMBER -> 1, 2, 3, 4; RANK -> 1, 2, 2, 4; DENSE_RANK -> 1, 2, 2, 3.
- **Q:** How do you write a 3-row moving average in SQL?
  **A:** AVG(metric) OVER (ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW).

**Memory Trick:** DENSE_RANK is "dense" = no gaps in ranks; ROWS BETWEEN avoids default RANGE tie surprises.
