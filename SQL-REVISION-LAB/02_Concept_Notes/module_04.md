# Module 04: Aggregate Functions & Grouping
> COUNT(*)/COUNT(col)/DISTINCT, SUM, AVG, MIN, MAX, GROUP BY, and HAVING vs WHERE
- **Track**: Core Foundation
- **Estimated Study Time**: 45 minutes
- **Prerequisites**: mod-03-null-case

## Subtopics Covered
- COUNT(*) vs COUNT(column) vs COUNT(DISTINCT column)
- SUM, AVG, MIN, MAX and NULL exclusion behavior
- Single and multi-column GROUP BY
- HAVING vs WHERE filtering stages
- GROUP_CONCAT for string aggregation

## A. Concept Explanation
### Overview
Aggregations collapse multiple detail rows into summary metrics per entity—such as revenue per month, headcount per department, or orders per customer. GROUP BY defines the granularity of the output table, while HAVING filters those aggregated groups.

### Why It Exists
Stakeholders rarely want raw transactional rows; they ask "What is our monthly revenue?", "Which customers placed 3+ orders?", and "What is the average salary per department?".

### Real-World Data Analytics Use
Computing KPI scorecards, cohort order frequency, identifying repeat buyers (HAVING COUNT(*) >= 2), and auditing missing emails via COUNT(*) - COUNT(email).

### Interview Importance
Almost every SQL coding screen asks a GROUP BY + HAVING question, and interviewers love probing the difference between WHERE (pre-aggregation row filter) and HAVING (post-aggregation group filter).

## B. Syntax
```sql
SELECT
  group_col1,
  COUNT(*) AS total_rows,
  COUNT(nullable_col) AS non_null_rows,
  COUNT(DISTINCT entity_id) AS unique_entities,
  ROUND(AVG(metric), 2) AS avg_metric
FROM table_name
WHERE row_level_condition
GROUP BY group_col1
HAVING COUNT(*) >= 2
ORDER BY total_rows DESC;
```

### Syntax Components
- **COUNT(*) vs COUNT(col)**: COUNT(*) counts all rows; COUNT(col) skips NULL values in col.
- **COUNT(DISTINCT col)**: Counts unique non-NULL values within each group.
- **GROUP BY**: Buckets rows sharing identical grouping keys into one summary row.
- **HAVING**: Filters groups after aggregation (can reference aggregate functions).

### Rules & Restrictions
- Every non-aggregated column in SELECT should appear in GROUP BY (ANSI SQL rule; SQLite allows non-grouped columns with arbitrary values—avoid relying on that!).
- AVG(col) divides by COUNT(col), NOT COUNT(*)—NULL rows do NOT count as 0 in AVG.
- Put row-level filters (e.g., status = 'completed') in WHERE rather than HAVING so fewer rows are grouped.

## C. Practical Examples
### Beginner: Employee Headcount and Salary Stats by Department
**Business Question:** For each department ID, calculate headcount, total payroll, and average salary.

```sql
SELECT
  dept_id,
  COUNT(*) AS headcount,
  COUNT(email) AS employees_with_email,
  SUM(salary) AS total_payroll,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
GROUP BY dept_id
ORDER BY total_payroll DESC;
```

**Line-by-Line Breakdown:**
- `COUNT(*) AS headcount` — Counts every employee in the department.
- `COUNT(email) AS employees_with_email` — Skips Devansh Patel whose email is NULL in dept 3.
- `GROUP BY dept_id` — Produces one output row per department.

**Expected Output:** 5 department rows; dept 2 has 4 employees ($453k total), dept 3 has 3 employees with only 2 emails.
**Why It Works:** Demonstrates COUNT(*) vs COUNT(nullable_col) side by side within the same GROUP BY.

### Intermediate: Identify Repeat Completed Buyers with HAVING
**Business Question:** Which customers have placed at least 2 completed orders, and how many distinct order dates did they have?

```sql
SELECT
  customer_id,
  COUNT(*) AS completed_order_count,
  MIN(order_date) AS first_order_date,
  MAX(order_date) AS latest_order_date
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY completed_order_count DESC, customer_id ASC;
```

**Line-by-Line Breakdown:**
- `WHERE status = 'completed'` — Filters out cancelled/returned orders BEFORE grouping.
- `GROUP BY customer_id` — Aggregates orders per customer.
- `HAVING COUNT(*) >= 2` — Keeps only repeat customers.

**Expected Output:** 5 repeat buyers: customer 1 (3 orders), customer 3 (3 orders), customer 2 (2), customer 7 (2), customer 11 (2).
**Why It Works:** Putting status = 'completed' in WHERE ensures cancelled orders do not inflate repeat counts.

### Advanced: Revenue & Discount Impact Audit with AVG Trap Awareness
**Business Question:** Summarize paid payments by month (YYYY-MM), showing payment count, gross paid, and average discount across orders.

```sql
SELECT
  SUBSTR(order_date, 1, 7) AS order_month,
  COUNT(*) AS total_orders,
  COUNT(discount_pct) AS discounted_orders_logged,
  ROUND(AVG(discount_pct), 2) AS avg_when_logged,
  ROUND(AVG(COALESCE(discount_pct, 0)), 2) AS avg_across_all_orders
FROM orders
WHERE status != 'cancelled'
GROUP BY SUBSTR(order_date, 1, 7)
HAVING COUNT(*) >= 2
ORDER BY order_month ASC;
```

**Line-by-Line Breakdown:**
- `SUBSTR(order_date, 1, 7) AS order_month` — Extracts YYYY-MM month key.
- `AVG(discount_pct)` — Ignores NULL discounts (denominator = non-NULL count).
- `AVG(COALESCE(discount_pct, 0))` — Treats missing discounts as 0% across all orders.

**Expected Output:** Months with 2+ non-cancelled orders showing why AVG(col) differs from AVG(COALESCE(col, 0)).
**Why It Works:** Highlights one of the subtlest analytical bugs: whether NULL means "0%" or "not applicable" changes AVG dramatically.

## D. Common Mistakes
### Putting an aggregate function inside WHERE (Syntax)
**Incorrect SQL:**
```sql
SELECT customer_id, COUNT(*)
FROM orders
WHERE COUNT(*) > 2
GROUP BY customer_id;
```
**Why It Fails:** WHERE runs before GROUP BY, so group counts do not exist yet. SQL throws "misuse of aggregate: COUNT()".

**Corrected SQL:**
```sql
SELECT customer_id, COUNT(*) AS order_count
FROM orders
GROUP BY customer_id
HAVING COUNT(*) > 2;
```
**How to Spot It:** Any filter referencing COUNT, SUM, AVG, MIN, or MAX belongs in HAVING (or an outer query/CTE).

### Filtering row-level criteria in HAVING unnecessarily (Performance)
**Incorrect SQL:**
```sql
SELECT status, COUNT(*) FROM orders GROUP BY status HAVING status = 'completed';
```
**Why It Fails:** Groups all statuses first only to discard 4 out of 5 groups afterwards, wasting memory and CPU (and blocks index usage).

**Corrected SQL:**
```sql
SELECT status, COUNT(*) FROM orders WHERE status = 'completed' GROUP BY status;
```
**How to Spot It:** If a condition does not contain an aggregate function, move it into WHERE.

## E. Quick Revision
### Key Points
- WHERE filters rows BEFORE grouping; HAVING filters groups AFTER grouping.
- COUNT(*) counts NULLs; COUNT(col), SUM(col), AVG(col) ignore NULLs.
- Every non-aggregated column in SELECT should be listed in GROUP BY.

### Syntax to Remember
```sql
SELECT col, COUNT(*) AS cnt, ROUND(AVG(val), 2) AS avg_val
FROM tbl
WHERE row_filter = 1
GROUP BY col
HAVING COUNT(*) >= 2;
```

### Common Interview Questions
- **Q:** What is the difference between WHERE and HAVING?
  **A:** WHERE filters individual rows before GROUP BY executes; HAVING filters aggregated groups after GROUP BY.
- **Q:** If a column has values [10, 20, NULL], what does AVG(col) return?
  **A:** 15 (30 / 2), because AVG ignores NULL values completely.

**Memory Trick:** WHERE = Row filter (R before G); HAVING = Group filter (comes after GROUP BY).
