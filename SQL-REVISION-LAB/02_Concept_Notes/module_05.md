# Module 05: Relational Joins & Multi-Table Analysis
> INNER, LEFT, FULL/RIGHT patterns, CROSS JOIN, SELF JOIN, anti-joins, and fan-out traps
- **Track**: Core Foundation
- **Estimated Study Time**: 55 minutes
- **Prerequisites**: mod-04-aggregations

## Subtopics Covered
- INNER JOIN (matching intersections)
- LEFT JOIN (preserving left table + NULL matching)
- Anti-Joins (LEFT JOIN ... WHERE right.id IS NULL)
- SELF JOIN (employee-manager & customer referral hierarchies)
- CROSS JOIN (Cartesian products & calendar/grid generation)
- RIGHT & FULL OUTER JOIN (SQLite 3.39+ & UNION ALL pattern)
- Join cardinality & many-to-many fan-out double-counting trap

## A. Concept Explanation
### Overview
Normalized relational databases split entities across separate tables (customers, orders, order_items, products) to prevent redundancy. JOINs reconnect these tables along primary/foreign keys so analysts can slice revenue by customer segment, product category, or sales representative.

### Why It Exists
Without joins, order_items has only product_id and order_id—no product names, no customer names, and no categories. Mastering join types ensures you neither silently drop zero-activity entities nor accidentally multiply sums via fan-out.

### Real-World Data Analytics Use
Calculating revenue per customer (keeping 0-order customers via LEFT JOIN), finding inactive SKUs never ordered (anti-join), mapping employees to their managers (SELF JOIN), and joining orders to order_items without duplicating shipping_fee.

### Interview Importance
Joins are the single highest-frequency SQL interview topic: expect questions on LEFT JOIN + WHERE trap (turning a LEFT JOIN into an INNER JOIN), anti-joins, self-joins, and preventing join fan-out before aggregation.

## B. Syntax
```sql
SELECT a.col1, b.col2
FROM left_table AS a
INNER JOIN right_table AS b
  ON a.key_id = b.key_id;

-- Anti-join pattern (rows in a with NO match in b)
SELECT a.*
FROM left_table AS a
LEFT JOIN right_table AS b
  ON a.key_id = b.key_id
WHERE b.key_id IS NULL;
```

### Syntax Components
- **INNER JOIN**: Returns only rows where the join key matches in both tables.
- **LEFT JOIN**: Returns all rows from the left table, with NULLs on the right when no match exists.
- **ON condition**: Defines how rows relate; filters on the right table placed in ON preserve unmatched left rows.
- **SELF JOIN**: Joins a table to itself using distinct aliases (e.g., emp e LEFT JOIN emp m).

### Rules & Restrictions
- Always qualify columns with table aliases (e.g., o.order_id) in multi-table queries to avoid ambiguous column errors.
- Putting a right-table filter like WHERE o.status = 'completed' after a LEFT JOIN discards unmatched NULL rows and silently turns it into an INNER JOIN!
- Joining a 1:N child table (orders -> payments or order_items) duplicates parent columns (like shipping_fee)—aggregate before joining or sum at the right grain.

## C. Practical Examples
### Beginner: Anti-Join: Customers Who Never Ordered
**Business Question:** Which registered customers have placed zero orders so far?

```sql
SELECT
  c.customer_id,
  c.full_name,
  c.city,
  c.signup_date
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id ASC;
```

**Line-by-Line Breakdown:**
- `LEFT JOIN orders AS o ON c.customer_id = o.customer_id` — Keeps every customer even if they have no orders.
- `WHERE o.order_id IS NULL` — Retains only customers whose right-side join produced NULL.

**Expected Output:** 2 customers: Daniel Kim (id 10) and Elena Rostova (id 12).
**Why It Works:** Because order_id is the primary key of orders (never NULL on real orders), o.order_id IS NULL guarantees zero matching orders.

### Intermediate: SELF JOIN: Employee & Manager Directory
**Business Question:** List every employee alongside their manager's name and role.

```sql
SELECT
  e.emp_id,
  e.full_name AS employee_name,
  e.role AS employee_role,
  COALESCE(m.full_name, 'Top Executive (No Manager)') AS manager_name
FROM employees AS e
LEFT JOIN employees AS m
  ON e.manager_id = m.emp_id
ORDER BY e.emp_id ASC;
```

**Line-by-Line Breakdown:**
- `FROM employees AS e LEFT JOIN employees AS m` — Aliases the same table twice: e for subordinate, m for manager.
- `ON e.manager_id = m.emp_id` — Links each employee's manager_id to their manager's emp_id.
- `LEFT JOIN instead of INNER JOIN` — Prevents dropping the CEO whose manager_id is NULL.

**Expected Output:** All 10 employees, with Aarav Mehta displaying "Top Executive (No Manager)".
**Why It Works:** Using LEFT JOIN preserves the root of the org tree instead of silently dropping the CEO.

### Advanced: Revenue by Category Across Completed Orders
**Business Question:** Compute total units sold and gross item revenue per product category for completed orders only, preserving all categories.

```sql
WITH completed_lines AS (
  SELECT
    p.category_id,
    oi.quantity,
    oi.quantity * oi.unit_price AS line_rev
  FROM orders AS o
  INNER JOIN order_items AS oi ON o.order_id = oi.order_id
  INNER JOIN products AS p ON oi.product_id = p.product_id
  WHERE o.status = 'completed'
)
SELECT
  cat.category_name,
  COALESCE(SUM(cl.quantity), 0) AS units_sold,
  ROUND(COALESCE(SUM(cl.line_rev), 0), 2) AS gross_revenue
FROM categories AS cat
LEFT JOIN completed_lines AS cl
  ON cat.category_id = cl.category_id
GROUP BY cat.category_id, cat.category_name
ORDER BY gross_revenue DESC;
```

**Line-by-Line Breakdown:**
- `WITH completed_lines AS (...)` — Filters to completed orders first so cancelled/returned lines never leak into category totals.
- `FROM categories AS cat LEFT JOIN completed_lines AS cl` — Preserves parent categories (like Workspace) even when products sit in child categories.

**Expected Output:** 6 categories led by Electronics ($3,003), Ergonomic Furniture ($2,854), and Audio ($1,765).
**Why It Works:** Isolating the INNER JOIN of completed orders before LEFT JOINing to categories avoids subtle filter-order mistakes.

## D. Common Mistakes
### Turning a LEFT JOIN into an INNER JOIN via WHERE (Logical)
**Incorrect SQL:**
```sql
SELECT c.full_name, COUNT(o.order_id) AS completed_orders
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
GROUP BY c.customer_id, c.full_name;
```
**Why It Fails:** Customers with 0 orders have o.status = NULL, which fails WHERE o.status = 'completed', dropping them completely!

**Corrected SQL:**
```sql
SELECT c.full_name, COUNT(o.order_id) AS completed_orders
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
  AND o.status = 'completed'
GROUP BY c.customer_id, c.full_name;
```
**How to Spot It:** Whenever you LEFT JOIN table B and also filter on B, put B's filter in the ON clause (not WHERE) unless checking IS NULL.

### Fan-out double-counting when joining orders to payments/order_items (Logical)
**Incorrect SQL:**
```sql
SELECT o.order_id, SUM(o.shipping_fee) AS shipping_total
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY o.order_id;
```
**Why It Fails:** Order 1001 has 2 line items, so SUM(o.shipping_fee) counts the shipping fee twice!

**Corrected SQL:**
```sql
SELECT o.order_id, MAX(o.shipping_fee) AS shipping_fee, SUM(oi.quantity * oi.unit_price) AS items_total
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY o.order_id;
```
**How to Spot It:** Check table grain (1:N). Never SUM a parent-level column after joining a 1:N child table.

## E. Quick Revision
### Key Points
- INNER JOIN = intersection; LEFT JOIN = all left rows + matching right rows.
- Anti-join: LEFT JOIN B ON ... WHERE B.pk IS NULL.
- Right-table filters in LEFT JOIN belong in ON, not WHERE.
- SELF JOIN requires two distinct aliases on the same table.

### Syntax to Remember
```sql
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id AND o.status = 'completed'
```

### Common Interview Questions
- **Q:** Why does placing a filter on the right table inside WHERE break a LEFT JOIN?
  **A:** Unmatched left rows have NULL for all right-table columns; filtering on a right-table value in WHERE rejects those NULLs and converts the query into an INNER JOIN.
- **Q:** What is a join fan-out and how do you avoid it?
  **A:** Joining a 1-to-many child table duplicates parent rows, inflating SUM/COUNT on parent columns. Pre-aggregate the child table in a CTE/subquery first or aggregate at the parent grain.

**Memory Trick:** ON = "how to match while keeping the left side"; WHERE = "drop the final row if false".
