# Module 10: DDL, DML, Constraints & Query Optimization
> CREATE TABLE, constraints, INSERT/UPDATE/DELETE, Indexes, EXPLAIN QUERY PLAN, and SARGable queries
- **Track**: Recommended Addition
- **Estimated Study Time**: 55 minutes
- **Prerequisites**: mod-09-strings-dates-cleaning

## Subtopics Covered
- DDL: CREATE TABLE, ALTER TABLE, DROP TABLE
- Integrity constraints: PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK, DEFAULT
- DML: INSERT, UPDATE, DELETE (always preview with SELECT first!)
- Indexes (CREATE INDEX) & Composite Index column order
- EXPLAIN QUERY PLAN & avoiding full table scans
- SARGable predicates (never wrap indexed columns in functions!)

## A. Concept Explanation
### Overview
Writing correct SQL is half the job; writing fast, maintainable SQL over million-row analytics warehouses and understanding table constraints is what separates strong engineers. Indexes speed up lookups from O(N) scans to O(log N) B-Tree seeks—unless a non-SARGable expression disables them.

### Why It Exists
Constraints enforce data integrity at write time so garbage data never enters analytics tables. Query optimization ensures dashboards load in milliseconds instead of timing out.

### Real-World Data Analytics Use
Creating staging tables, safely updating records inside transactions, diagnosing slow queries with EXPLAIN QUERY PLAN, and rewriting WHERE STRFTIME('%Y', order_date) = '2024' into indexed range predicates.

### Interview Importance
System design and senior Data Analyst/Engineer interviews test B-Tree index usage, SARGable predicates, DELETE vs TRUNCATE vs DROP, and reading execution plans.

## B. Syntax
```sql
-- DDL with Integrity Constraints
CREATE TABLE IF NOT EXISTS campaign_leads (
  lead_id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  budget REAL NOT NULL CHECK (budget >= 0),
  created_at TEXT NOT NULL DEFAULT (DATE('now'))
);

-- Index & Execution Plan Inspection
CREATE INDEX idx_orders_cust_date ON orders(customer_id, order_date);
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 1 AND order_date >= '2024-06-01';
```

### Syntax Components
- **PRIMARY KEY / FOREIGN KEY**: Uniquely identifies rows and enforces referential integrity across tables.
- **CHECK / UNIQUE / NOT NULL**: Prevents invalid domain values, duplicates, or missing mandatory fields.
- **CREATE INDEX**: Builds a sorted B-Tree lookup structure on target columns.
- **EXPLAIN QUERY PLAN**: Shows whether SQLite performs SCAN (full table) or SEARCH USING INDEX.

### Rules & Restrictions
- Always run a SELECT with the exact WHERE clause BEFORE executing UPDATE or DELETE.
- Non-SARGable predicates like WHERE LOWER(email) = ... or WHERE STRFTIME('%Y', dt) = '2024' prevent standard B-Tree indexes from being used.
- DELETE removes specific rows (logged, filterable with WHERE); DROP deletes the entire table structure and data.

## C. Practical Examples
### Beginner: Inspecting Query Execution Plan (SCAN vs SEARCH)
**Business Question:** Check how SQLite plans a lookup on orders by customer_id vs primary key order_id.

```sql
EXPLAIN QUERY PLAN
SELECT order_id, order_date, status
FROM orders
WHERE order_id = 1008;
```

**Line-by-Line Breakdown:**
- `EXPLAIN QUERY PLAN` — Asks SQLite to output its execution strategy instead of table rows.
- `WHERE order_id = 1008` — Uses the PRIMARY KEY B-Tree directly (SEARCH orders USING INTEGER PRIMARY KEY).

**Expected Output:** Shows "SEARCH orders USING INTEGER PRIMARY KEY (rowid=?)"—O(log N) instant lookup.
**Why It Works:** Primary keys are automatically indexed, avoiding a full table scan.

### Intermediate: Rewriting Non-SARGable Date Filters
**Business Question:** Compare non-SARGable function filtering vs SARGable range filtering for 2024 Q4 orders.

```sql
-- SARGable range filter (index-friendly!)
SELECT order_id, customer_id, order_date, status
FROM orders
WHERE order_date >= '2024-10-01'
  AND order_date < '2025-01-01'
ORDER BY order_date ASC;
```

**Line-by-Line Breakdown:**
- `order_date >= '2024-10-01' AND order_date < '2025-01-01'` — Leaves the column order_date bare (unwrapped by functions) so an index on order_date can seek directly to 2024-10-01.

**Expected Output:** 5 Q4 2024 orders (1016 through 1020).
**Why It Works:** SARGable ("Search ARGument-able") predicates allow range seeks on B-Tree indexes instead of running STRFTIME() on every row.

### Advanced: Composite Index & Safe Analytics Sandbox DML
**Business Question:** Create a temporary analytics summary table, populate high-value customers, and inspect the query plan.

```sql
CREATE TEMP TABLE vip_summary AS
SELECT
  c.customer_id,
  c.full_name,
  ROUND(SUM(p.amount), 2) AS total_paid
FROM customers AS c
INNER JOIN orders AS o ON c.customer_id = o.customer_id
INNER JOIN payments AS p ON o.order_id = p.order_id
WHERE p.payment_status = 'paid'
GROUP BY c.customer_id, c.full_name
HAVING SUM(p.amount) >= 1000;

SELECT * FROM vip_summary ORDER BY total_paid DESC;
```

**Line-by-Line Breakdown:**
- `CREATE TEMP TABLE vip_summary AS ...` — Materializes an intermediate cohort for fast repeated session queries without altering permanent schema.
- `SELECT * FROM vip_summary ORDER BY total_paid DESC;` — Reads the materialized summary.

**Expected Output:** 4 VIP customers with >= $1,000 paid spend (Sophia Chen, Ananya Sharma, Zoya Merchant, Maya Lin).
**Why It Works:** CTAS (Create Table As Select) is widely used in analytics engineering for staging intermediate datasets.

## D. Common Mistakes
### Wrapping an indexed column in a function inside WHERE (Performance)
**Incorrect SQL:**
```sql
SELECT * FROM orders WHERE SUBSTR(order_date, 1, 4) = '2024';
```
**Why It Fails:** Wrapping order_date in SUBSTR forces the engine to scan and evaluate every single row, bypassing any B-Tree index on order_date.

**Corrected SQL:**
```sql
SELECT * FROM orders WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';
```
**How to Spot It:** Keep indexed columns bare on the left side of comparisons (=, >=, <, BETWEEN).

### Running UPDATE or DELETE without a WHERE clause (Logical)
**Incorrect SQL:**
```sql
UPDATE products SET is_active = 0;
```
**Why It Fails:** Deactivates EVERY product in the catalog instead of a target SKU!

**Corrected SQL:**
```sql
UPDATE products SET is_active = 0 WHERE product_id = 210;
```
**How to Spot It:** Always write and run the SELECT version first, verify row count, then swap SELECT * for DELETE or UPDATE.

## E. Quick Revision
### Key Points
- Constraints: PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK, DEFAULT.
- SARGable rule: never wrap filtered columns in functions like LOWER(col) or STRFTIME(..., col).
- Composite index (a, b) speeds up queries on (a) and (a, b), not standalone (b).
- DELETE removes rows (WHERE supported); DROP deletes the entire table.

### Syntax to Remember
```sql
CREATE INDEX idx_name ON tbl(col1, col2);
EXPLAIN QUERY PLAN SELECT ...;
WHERE date_col >= '2024-01-01' AND date_col < '2024-02-01'
```

### Common Interview Questions
- **Q:** What does SARGable mean and give one example of fixing a non-SARGable query?
  **A:** Search ARGument-able: predicates that can use an index. Replace WHERE YEAR(order_date) = 2024 with WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'.
- **Q:** What is the difference between DELETE, TRUNCATE, and DROP?
  **A:** DELETE removes selected rows with WHERE and can be rolled back; TRUNCATE quickly clears all rows (in Postgres/MySQL); DROP removes both data and table definition.

**Memory Trick:** SARGable = "Keep the column naked on the left side of WHERE so indexes can see it!"
