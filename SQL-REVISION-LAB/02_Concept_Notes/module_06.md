# Module 06: Subqueries & Set Operations
> Scalar, derived & correlated subqueries, EXISTS vs IN, UNION/UNION ALL, INTERSECT, EXCEPT
- **Track**: Core Foundation
- **Estimated Study Time**: 50 minutes
- **Prerequisites**: mod-05-joins

## Subtopics Covered
- Scalar subqueries in SELECT and WHERE
- Derived tables (subqueries in FROM)
- Correlated subqueries vs non-correlated subqueries
- EXISTS / NOT EXISTS vs IN / NOT IN (NULL safety)
- UNION vs UNION ALL, INTERSECT, and EXCEPT

## A. Concept Explanation
### Overview
Subqueries nest one query inside another to compute dynamic thresholds (like company average salary) or row-wise checks, while Set Operations stack query results vertically to combine, intersect, or subtract cohorts.

### Why It Exists
You cannot write WHERE salary > AVG(salary) directly because WHERE runs before aggregates. Subqueries let SQL compute AVG(salary) first and feed that threshold into the outer query.

### Real-World Data Analytics Use
Finding products priced above their category average (correlated subquery), safely checking customers without orders using NOT EXISTS, or combining web/mobile event tables with UNION ALL.

### Interview Importance
Interviewers routinely ask: "Why is NOT EXISTS safer than NOT IN?", "When do you prefer UNION ALL over UNION?", and "Find employees earning more than their department average."

## B. Syntax
```sql
-- Scalar & Correlated Subquery
SELECT full_name, salary
FROM employees e
WHERE salary > (
  SELECT AVG(salary)
  FROM employees e2
  WHERE e2.dept_id = e.dept_id
);

-- Set Operations
SELECT customer_id FROM customers WHERE country = 'India'
EXCEPT
SELECT customer_id FROM orders WHERE status = 'completed';
```

### Syntax Components
- **Scalar Subquery**: Returns a single value (1 row, 1 column) usable inside WHERE or SELECT.
- **Correlated Subquery**: References a column from the outer query and evaluates per outer row.
- **EXISTS (subquery)**: Short-circuits to TRUE as soon as the inner query finds 1 matching row.
- **UNION ALL vs UNION**: UNION ALL stacks rows fast without deduplicating; UNION removes duplicates via a sort/hash.
- **INTERSECT / EXCEPT**: Returns rows common to both queries (INTERSECT) or in the first query only (EXCEPT).

### Rules & Restrictions
- All branches of UNION / INTERSECT / EXCEPT must return the exact same number of columns with compatible types.
- ORDER BY and LIMIT apply only at the very end of a set operation.
- NOT IN returns 0 rows if the subquery ever produces a single NULL; NOT EXISTS handles NULLs safely.

## C. Practical Examples
### Beginner: Products Priced Above Overall Catalog Average
**Business Question:** Which active products cost more than the average unit price of all active products?

```sql
SELECT
  product_name,
  unit_price,
  ROUND((SELECT AVG(unit_price) FROM products WHERE is_active = 1), 2) AS catalog_avg
FROM products
WHERE is_active = 1
  AND unit_price > (SELECT AVG(unit_price) FROM products WHERE is_active = 1)
ORDER BY unit_price DESC;
```

**Line-by-Line Breakdown:**
- `(SELECT AVG(unit_price) FROM products WHERE is_active = 1)` — Scalar subquery computing the benchmark average once.
- `WHERE is_active = 1 AND unit_price > (...)` — Compares each active SKU against the dynamic average.

**Expected Output:** 4 premium SKUs above the ~$200.11 active catalog average (Monitor, Chair, Standing Desk, Headphones).
**Why It Works:** Scalar subqueries turn dynamic aggregates into reusable thresholds inside WHERE.

### Intermediate: Correlated Subquery: Above Department Average Earners
**Business Question:** Find employees who earn strictly more than the average salary of their own department.

```sql
SELECT
  e.emp_id,
  e.full_name,
  e.dept_id,
  e.salary
FROM employees AS e
WHERE e.salary > (
  SELECT AVG(e2.salary)
  FROM employees AS e2
  WHERE e2.dept_id = e.dept_id
)
ORDER BY e.dept_id ASC, e.salary DESC;
```

**Line-by-Line Breakdown:**
- `WHERE e2.dept_id = e.dept_id` — Correlates the inner average to the outer employee's department.
- `e.salary > (...)` — Retains only employees outperforming their department mean.

**Expected Output:** 3 employees: Priya Nair & Sneha Iyer in Sales, Rohan Kulkarni in Analytics.
**Why It Works:** Departments with 1 employee (Executive, Operations, Customer Success) equal their own average, so > excludes them.

### Advanced: Set Difference with EXCEPT: Signups Without Paid Payments
**Business Question:** Identify customer IDs who exist in customers EXCEPT those who have at least one paid payment.

```sql
SELECT customer_id FROM customers
EXCEPT
SELECT DISTINCT o.customer_id
FROM orders AS o
INNER JOIN payments AS p
  ON o.order_id = p.order_id
WHERE p.payment_status = 'paid'
ORDER BY customer_id ASC;
```

**Line-by-Line Breakdown:**
- `SELECT customer_id FROM customers` — Full universe of registered customer IDs (1..12).
- `EXCEPT` — Subtracts all customer IDs returned by the second query.
- `WHERE p.payment_status = 'paid'` — Excludes refunded/failed-only attempts so unpaid accounts remain.

**Expected Output:** 3 customer IDs: 4? Wait—customer 4 paid order 1016! Returns customer 10 (no orders) and customer 12 (no orders).
**Why It Works:** EXCEPT cleanly expresses A minus B without needing outer join NULL filters.

## D. Common Mistakes
### Using NOT IN on a nullable column subquery (Logical)
**Incorrect SQL:**
```sql
SELECT full_name FROM employees
WHERE emp_id NOT IN (SELECT manager_id FROM employees);
```
**Why It Fails:** Aarav Mehta has manager_id = NULL, so the subquery returns a NULL; emp_id NOT IN (..., NULL) evaluates to UNKNOWN for every row, returning 0 employees!

**Corrected SQL:**
```sql
SELECT e.full_name FROM employees e
WHERE NOT EXISTS (
  SELECT 1 FROM employees sub WHERE sub.manager_id = e.emp_id
);
```
**How to Spot It:** Never use NOT IN (SELECT nullable_col ...). Always use NOT EXISTS or filter WHERE nullable_col IS NOT NULL inside the subquery.

### Using UNION when UNION ALL is intended (Performance)
**Incorrect SQL:**
```sql
SELECT order_id, 'completed' AS bucket FROM orders WHERE status = 'completed'
UNION
SELECT order_id, 'shipped' AS bucket FROM orders WHERE status = 'shipped';
```
**Why It Fails:** The buckets are already disjoint, yet UNION forces an expensive sort/distinct pass across all rows.

**Corrected SQL:**
```sql
SELECT order_id, 'completed' AS bucket FROM orders WHERE status = 'completed'
UNION ALL
SELECT order_id, 'shipped' AS bucket FROM orders WHERE status = 'shipped';
```
**How to Spot It:** Default to UNION ALL unless duplicate removal across combined result sets is explicitly required.

## E. Quick Revision
### Key Points
- Use EXISTS / NOT EXISTS instead of IN / NOT IN when NULLs may appear.
- UNION removes duplicates (slower); UNION ALL keeps all rows (faster).
- Correlated subqueries reference an alias from the outer query.

### Syntax to Remember
```sql
WHERE NOT EXISTS (
  SELECT 1 FROM child c WHERE c.parent_id = p.id
)
```

### Common Interview Questions
- **Q:** Why does NOT IN fail when the subquery contains NULL, while NOT EXISTS succeeds?
  **A:** NOT IN translates to x != a AND x != NULL, which is always UNKNOWN; NOT EXISTS checks row existence (TRUE/FALSE) regardless of NULL values.
- **Q:** When should you use UNION ALL instead of UNION?
  **A:** Whenever duplicates are impossible or should be preserved, because UNION ALL avoids the overhead of sorting/hashing to deduplicate.

**Memory Trick:** EXISTS = boolean existence check (never breaks on NULLs); UNION ALL = "All rows, fast".
