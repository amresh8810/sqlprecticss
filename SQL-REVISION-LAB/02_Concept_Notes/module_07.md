# Module 07: Common Table Expressions (CTEs) & Views
> WITH clauses, chained multi-step pipelines, WITH RECURSIVE hierarchies, and reusable Views
- **Track**: Core Foundation
- **Estimated Study Time**: 50 minutes
- **Prerequisites**: mod-06-subqueries-sets

## Subtopics Covered
- Single WITH CTE syntax and readability
- Chained CTEs (building step-by-step analytics pipelines)
- Recursive CTEs (WITH RECURSIVE) for org charts & date series
- CREATE VIEW / DROP VIEW for virtual reusable tables
- CTEs vs Subqueries vs Views

## A. Concept Explanation
### Overview
A Common Table Expression (CTE) defines a temporary named result set scoped to a single query using the WITH keyword. Instead of nesting three layers of unreadable subqueries inside FROM, CTEs read top-to-bottom like clean data pipeline steps. Views persist a named SELECT definition in the database schema for reuse.

### Why It Exists
Analytical SQL often requires multi-grain transformations: first compute order totals, then aggregate by customer, then compare against segment benchmarks. CTEs make each grain explicit, testable, and self-documenting.

### Real-World Data Analytics Use
Building multi-stage funnel reports, generating contiguous monthly date spines with WITH RECURSIVE so zero-sale months do not vanish from charts, and exposing clean reporting layers via Views.

### Interview Importance
Senior analytics interviews expect CTEs as the default way to structure complex queries—and recursive CTEs appear frequently for org-chart depth or filling missing calendar dates.

## B. Syntax
```sql
WITH step_one AS (
  SELECT ...
  FROM ...
),
step_two AS (
  SELECT ...
  FROM step_one
)
SELECT * FROM step_two;

-- Recursive CTE structure
WITH RECURSIVE series(n) AS (
  SELECT 1                -- Anchor member
  UNION ALL
  SELECT n + 1 FROM series WHERE n < 12 -- Recursive member + termination!
)
SELECT * FROM series;
```

### Syntax Components
- **WITH cte_name AS (...)**: Defines a temporary named query block available to subsequent CTEs and the main SELECT.
- **Chained CTEs**: Comma-separated CTEs where later CTEs query earlier ones.
- **WITH RECURSIVE**: Combines an anchor query with a self-referencing recursive step bounded by a WHERE stop condition.
- **CREATE VIEW name AS**: Saves a virtual table definition in the database metadata.

### Rules & Restrictions
- Never repeat the WITH keyword when chaining multiple CTEs—separate them with commas.
- Always include a termination condition (e.g., WHERE n < 12) in recursive CTEs to avoid infinite loops.
- Views store query logic, not physical data (unlike materialized views in Postgres/Snowflake).

## C. Practical Examples
### Beginner: Clean Order Totals with a Single CTE
**Business Question:** Compute net order revenue (after discount_pct, excluding cancelled/returned) and return top 5 orders.

```sql
WITH order_net AS (
  SELECT
    o.order_id,
    o.customer_id,
    o.order_date,
    ROUND(
      SUM(oi.quantity * oi.unit_price) * (1.0 - COALESCE(o.discount_pct, 0) / 100.0),
      2
    ) AS net_items_total
  FROM orders AS o
  INNER JOIN order_items AS oi ON o.order_id = oi.order_id
  WHERE o.status IN ('completed', 'shipped')
  GROUP BY o.order_id, o.customer_id, o.order_date, o.discount_pct
)
SELECT *
FROM order_net
ORDER BY net_items_total DESC
LIMIT 5;
```

**Line-by-Line Breakdown:**
- `WITH order_net AS (...)` — Encapsulates the line-item aggregation and discount math at the order grain.
- `SELECT * FROM order_net ORDER BY net_items_total DESC LIMIT 5;` — Queries the clean intermediate result.

**Expected Output:** Top 5 orders led by order 1014 (~$1,505.12) and order 1008 (~$1,467.75).
**Why It Works:** Separating grain computation into a CTE prevents repeating the SUM/discount formula in outer clauses.

### Intermediate: Chained CTEs: Segment Average vs Customer Spend
**Business Question:** Compare each customer's completed spend against their segment's average customer spend.

```sql
WITH customer_spend AS (
  SELECT
    c.customer_id,
    c.full_name,
    c.segment,
    ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_spent
  FROM customers AS c
  LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'completed'
  LEFT JOIN payments AS p ON o.order_id = p.order_id AND p.payment_status = 'paid'
  GROUP BY c.customer_id, c.full_name, c.segment
),
segment_avg AS (
  SELECT
    segment,
    ROUND(AVG(total_spent), 2) AS avg_segment_spend
  FROM customer_spend
  GROUP BY segment
)
SELECT
  cs.full_name,
  cs.segment,
  cs.total_spent,
  sa.avg_segment_spend,
  ROUND(cs.total_spent - sa.avg_segment_spend, 2) AS diff_from_segment_avg
FROM customer_spend AS cs
INNER JOIN segment_avg AS sa ON cs.segment = sa.segment
ORDER BY cs.segment ASC, cs.total_spent DESC;
```

**Line-by-Line Breakdown:**
- `customer_spend AS (...)` — Stage 1 establishes one row per customer.
- `segment_avg AS (...)` — Stage 2 aggregates Stage 1 by segment.
- `Final SELECT joining cs and sa` — Compares individual customers cleanly against their peer benchmark.

**Expected Output:** All 12 customers with exact positive/negative variance from their segment mean.
**Why It Works:** Chaining two CTEs guarantees that zero-spend customers are included in the segment denominator.

### Advanced: Recursive CTE: Org Chart Hierarchy & Reporting Depth
**Business Question:** Build the full company reporting tree starting from the CEO, showing each employee's reporting depth (level 0 = CEO) and reporting path.

```sql
WITH RECURSIVE org_tree AS (
  SELECT
    emp_id,
    full_name,
    role,
    manager_id,
    0 AS depth,
    full_name AS chain
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT
    e.emp_id,
    e.full_name,
    e.role,
    e.manager_id,
    ot.depth + 1,
    ot.chain || ' -> ' || e.full_name
  FROM employees AS e
  INNER JOIN org_tree AS ot ON e.manager_id = ot.emp_id
)
SELECT emp_id, full_name, role, depth, chain
FROM org_tree
ORDER BY depth ASC, emp_id ASC;
```

**Line-by-Line Breakdown:**
- `WHERE manager_id IS NULL` — Anchor query selects the CEO at depth 0.
- `INNER JOIN org_tree AS ot ON e.manager_id = ot.emp_id` — Recursive step walks down one management level per iteration.
- `ot.chain || ' -> ' || e.full_name` — Concatenates the full leadership path.

**Expected Output:** All 10 employees across depths 0, 1, and 2 with readable paths like "Aarav Mehta -> Priya Nair -> Sneha Iyer".
**Why It Works:** Each iteration finds direct reports of the prior level until no more children match the join.

## D. Common Mistakes
### Writing WITH twice when chaining CTEs (Syntax)
**Incorrect SQL:**
```sql
WITH a AS (SELECT * FROM orders)
WITH b AS (SELECT * FROM a)
SELECT * FROM b;
```
**Why It Fails:** SQL only allows one WITH keyword per query block; subsequent CTEs must be separated by commas.

**Corrected SQL:**
```sql
WITH a AS (SELECT * FROM orders),
b AS (SELECT * FROM a)
SELECT * FROM b;
```
**How to Spot It:** Check for syntax errors near the second WITH keyword.

### Omitting a stop condition in WITH RECURSIVE (Logical)
**Incorrect SQL:**
```sql
WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums
)
SELECT * FROM nums;
```
**Why It Fails:** Creates an infinite recursive loop that hangs or hits the recursion limit.

**Corrected SQL:**
```sql
WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 10
)
SELECT * FROM nums;
```
**How to Spot It:** Always verify the recursive branch has a WHERE termination predicate or finite graph traversal.

## E. Quick Revision
### Key Points
- CTEs improve modularity, readability, and multi-grain analytics.
- Chain multiple CTEs with commas, never repeat WITH.
- WITH RECURSIVE requires Anchor + UNION ALL + Recursive Step + Stop Condition.

### Syntax to Remember
```sql
WITH cte1 AS (...),
cte2 AS (SELECT ... FROM cte1)
SELECT * FROM cte2;
```

### Common Interview Questions
- **Q:** What is the difference between a CTE and a View?
  **A:** A CTE exists only for the execution of a single query, whereas a View is stored persistently in the database catalog for reuse across queries.
- **Q:** Name two classic Data Analyst use cases for WITH RECURSIVE.
  **A:** 1) Traversing hierarchical trees (org charts, nested categories), and 2) Generating a continuous calendar/date spine to fill gaps in sparse time-series data.

**Memory Trick:** CTE = "Clean Temporary Expression" scoped to one query; View = saved virtual table.
