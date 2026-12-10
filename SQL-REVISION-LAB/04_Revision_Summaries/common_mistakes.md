# Common SQL Mistakes & How to Avoid Them

## Module 01: SQL Foundations & Query Anatomy
### Referencing a SELECT alias inside WHERE [Logical]
- **Why Wrong:** WHERE runs before SELECT in logical execution order, so the alias profit does not exist yet during WHERE filtering.
- **Fix:** Look for errors like "no such column: profit" when filtering on a calculated column.
```sql
SELECT product_name, (unit_price - cost_price) AS profit
FROM products
WHERE (unit_price - cost_price) > 100;
```

### Using LIMIT without ORDER BY [Logical]
- **Why Wrong:** Without ORDER BY, SQL engines return an arbitrary physical storage order, making "first 5" non-deterministic.
- **Fix:** Whenever a business prompt asks for "top", "latest", or "first N", verify an ORDER BY clause is present.
```sql
SELECT order_id, order_date FROM orders ORDER BY order_date DESC, order_id DESC LIMIT 5;
```

## Module 02: Filtering, Sorting & Pattern Matching
### Missing parentheses around OR with AND [Logical]
- **Why Wrong:** AND has higher precedence than OR, so this reads as status = cancelled OR (status = returned AND shipping_fee > 10), returning cancelled orders even when shipping_fee <= 10.
- **Fix:** Inspect any WHERE clause mixing AND and OR without parentheses.
```sql
SELECT * FROM orders
WHERE (status = 'cancelled' OR status = 'returned') AND shipping_fee > 10;
```

### Using = NULL instead of IS NULL [Logical]
- **Why Wrong:** In SQL three-valued logic, comparing anything to NULL with = evaluates to UNKNOWN, returning zero rows.
- **Fix:** Never use = NULL or != NULL; always use IS NULL or IS NOT NULL.
```sql
SELECT * FROM customers WHERE email IS NULL;
```

## Module 03: NULL Handling & Conditional Logic
### Using != NULL to find non-missing rows [Logical]
- **Why Wrong:** email != NULL always evaluates to UNKNOWN, returning zero rows.
- **Fix:** Verify all NULL checks use IS NULL or IS NOT NULL.
```sql
SELECT full_name FROM customers WHERE email IS NOT NULL;
```

### Misordered CASE thresholds [Logical]
- **Why Wrong:** Someone earning 240,000 matches salary >= 80000 first and is mislabeled Mid.
- **Fix:** Always check whether CASE WHEN thresholds descend from narrowest/highest to broadest/lowest.
```sql
SELECT full_name,
  CASE
    WHEN salary >= 150000 THEN 'High'
    WHEN salary >= 80000 THEN 'Mid'
    ELSE 'Entry'
  END AS band
FROM employees;
```

## Module 04: Aggregate Functions & Grouping
### Putting an aggregate function inside WHERE [Syntax]
- **Why Wrong:** WHERE runs before GROUP BY, so group counts do not exist yet. SQL throws "misuse of aggregate: COUNT()".
- **Fix:** Any filter referencing COUNT, SUM, AVG, MIN, or MAX belongs in HAVING (or an outer query/CTE).
```sql
SELECT customer_id, COUNT(*) AS order_count
FROM orders
GROUP BY customer_id
HAVING COUNT(*) > 2;
```

### Filtering row-level criteria in HAVING unnecessarily [Performance]
- **Why Wrong:** Groups all statuses first only to discard 4 out of 5 groups afterwards, wasting memory and CPU (and blocks index usage).
- **Fix:** If a condition does not contain an aggregate function, move it into WHERE.
```sql
SELECT status, COUNT(*) FROM orders WHERE status = 'completed' GROUP BY status;
```

## Module 05: Relational Joins & Multi-Table Analysis
### Turning a LEFT JOIN into an INNER JOIN via WHERE [Logical]
- **Why Wrong:** Customers with 0 orders have o.status = NULL, which fails WHERE o.status = 'completed', dropping them completely!
- **Fix:** Whenever you LEFT JOIN table B and also filter on B, put B's filter in the ON clause (not WHERE) unless checking IS NULL.
```sql
SELECT c.full_name, COUNT(o.order_id) AS completed_orders
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
  AND o.status = 'completed'
GROUP BY c.customer_id, c.full_name;
```

### Fan-out double-counting when joining orders to payments/order_items [Logical]
- **Why Wrong:** Order 1001 has 2 line items, so SUM(o.shipping_fee) counts the shipping fee twice!
- **Fix:** Check table grain (1:N). Never SUM a parent-level column after joining a 1:N child table.
```sql
SELECT o.order_id, MAX(o.shipping_fee) AS shipping_fee, SUM(oi.quantity * oi.unit_price) AS items_total
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY o.order_id;
```

## Module 06: Subqueries & Set Operations
### Using NOT IN on a nullable column subquery [Logical]
- **Why Wrong:** Aarav Mehta has manager_id = NULL, so the subquery returns a NULL; emp_id NOT IN (..., NULL) evaluates to UNKNOWN for every row, returning 0 employees!
- **Fix:** Never use NOT IN (SELECT nullable_col ...). Always use NOT EXISTS or filter WHERE nullable_col IS NOT NULL inside the subquery.
```sql
SELECT e.full_name FROM employees e
WHERE NOT EXISTS (
  SELECT 1 FROM employees sub WHERE sub.manager_id = e.emp_id
);
```

### Using UNION when UNION ALL is intended [Performance]
- **Why Wrong:** The buckets are already disjoint, yet UNION forces an expensive sort/distinct pass across all rows.
- **Fix:** Default to UNION ALL unless duplicate removal across combined result sets is explicitly required.
```sql
SELECT order_id, 'completed' AS bucket FROM orders WHERE status = 'completed'
UNION ALL
SELECT order_id, 'shipped' AS bucket FROM orders WHERE status = 'shipped';
```

## Module 07: Common Table Expressions (CTEs) & Views
### Writing WITH twice when chaining CTEs [Syntax]
- **Why Wrong:** SQL only allows one WITH keyword per query block; subsequent CTEs must be separated by commas.
- **Fix:** Check for syntax errors near the second WITH keyword.
```sql
WITH a AS (SELECT * FROM orders),
b AS (SELECT * FROM a)
SELECT * FROM b;
```

### Omitting a stop condition in WITH RECURSIVE [Logical]
- **Why Wrong:** Creates an infinite recursive loop that hangs or hits the recursion limit.
- **Fix:** Always verify the recursive branch has a WHERE termination predicate or finite graph traversal.
```sql
WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 10
)
SELECT * FROM nums;
```

## Module 08: Window Functions for Analytics
### Filtering a window function directly inside WHERE [Syntax]
- **Why Wrong:** WHERE executes before window functions. SQLite throws "misuse of window function ROW_NUMBER()".
- **Fix:** Always wrap window ranking queries inside a CTE before filtering on rn = 1 or rn <= 3.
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

### Using LAST_VALUE without specifying the full frame [Logical]
- **Why Wrong:** Default window frame stops at CURRENT ROW, so LAST_VALUE simply returns the current row's salary!
- **Fix:** Prefer MAX(...) OVER (PARTITION BY ...) or specify UNBOUNDED FOLLOWING with LAST_VALUE.
```sql
SELECT full_name, salary,
  LAST_VALUE(salary) OVER (
    PARTITION BY dept_id ORDER BY salary ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS max_sal
FROM employees;
```

## Module 09: String, Date/Time & Data Cleaning Functions
### Forgetting 1-based indexing in SUBSTR [Logical]
- **Why Wrong:** In SQL, index 0 is one position BEFORE the first character, so SUBSTR(sku, 0, 4) only returns 3 characters!
- **Fix:** Always start SUBSTR indices at 1.
```sql
SELECT SUBSTR(sku, 1, 4) FROM products;
```

### Subtracting ISO date strings directly with - [Logical]
- **Why Wrong:** SQLite implicitly casts the leading digits '2024' to integer 2024, returning 0 instead of 55 days!
- **Fix:** Never use - directly on date strings; use JULIANDAY (SQLite) or DATEDIFF (Postgres/Snowflake).
```sql
SELECT CAST(JULIANDAY('2024-03-10') - JULIANDAY('2024-01-15') AS INTEGER) AS days_diff;
```

## Module 10: DDL, DML, Constraints & Query Optimization
### Wrapping an indexed column in a function inside WHERE [Performance]
- **Why Wrong:** Wrapping order_date in SUBSTR forces the engine to scan and evaluate every single row, bypassing any B-Tree index on order_date.
- **Fix:** Keep indexed columns bare on the left side of comparisons (=, >=, <, BETWEEN).
```sql
SELECT * FROM orders WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';
```

### Running UPDATE or DELETE without a WHERE clause [Logical]
- **Why Wrong:** Deactivates EVERY product in the catalog instead of a target SKU!
- **Fix:** Always write and run the SELECT version first, verify row count, then swap SELECT * for DELETE or UPDATE.
```sql
UPDATE products SET is_active = 0 WHERE product_id = 210;
```
