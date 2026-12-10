# Module 01: SQL Foundations & Query Anatomy
> SELECT, DISTINCT, aliases, expressions, LIMIT, and logical execution order
- **Track**: Core Foundation
- **Estimated Study Time**: 35 minutes
- **Prerequisites**: None (Starting Module)

## Subtopics Covered
- SELECT & column projection
- DISTINCT deduplication
- Column & table aliases (AS)
- Calculated expressions & arithmetic
- LIMIT & OFFSET pagination
- SQL logical query execution order

## A. Concept Explanation
### Overview
SQL (Structured Query Language) is a declarative language: you describe what result set you want, and the database query optimizer decides how to fetch it. Every analytical query begins with projecting columns from a table, deriving computed metrics, and shaping the returned rows cleanly.

### Why It Exists
Relational tables store raw normalized facts across dozens of columns. Analysts rarely need every column or duplicate values; projection (SELECT), deduplication (DISTINCT), and computed expressions let you transform raw records into readable business KPIs without altering underlying tables.

### Real-World Data Analytics Use
Used daily when inspecting new tables, computing unit margins (unit_price - cost_price), generating distinct lists of active customer countries, or previewing top N records during exploratory data analysis (EDA).

### Interview Importance
Interviewers frequently test whether you understand SQL logical execution order (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT), because it explains why a column alias created in SELECT cannot be referenced inside WHERE.

## B. Syntax
```sql
SELECT [DISTINCT] column_or_expression AS alias_name
FROM table_name
[ORDER BY sort_expression ASC | DESC]
[LIMIT row_count OFFSET skip_count];
```

### Syntax Components
- **SELECT**: Specifies the columns, literals, or expressions to include in the output.
- **DISTINCT**: Eliminates duplicate rows across all selected columns combined.
- **AS alias_name**: Renames an output column or derived metric for readability.
- **FROM table_name**: Identifies the source table or view evaluated first in logical execution.
- **LIMIT / OFFSET**: Caps the number of returned rows and optionally skips leading rows.

### Rules & Restrictions
- Use single quotes for string literals ('India'), and double quotes only for identifiers with spaces.
- Avoid SELECT * in production analytics queries—explicitly name needed columns for clarity and I/O efficiency.
- Integer division in SQLite truncates decimals (e.g., 5 / 2 = 2); multiply by 1.0 or cast to REAL for decimal math.
- DISTINCT applies to the entire tuple of selected columns, not just the first column.

## C. Practical Examples
### Beginner: Inspect Distinct Customer Countries
**Business Question:** Which countries do our registered customers come from?

```sql
SELECT DISTINCT country
FROM customers
ORDER BY country ASC;
```

**Line-by-Line Breakdown:**
- `SELECT DISTINCT country` — Selects unique values from the country column.
- `FROM customers` — Reads records from the customers table.
- `ORDER BY country ASC;` — Sorts the deduplicated countries alphabetically.

**Expected Output:** 6 unique countries: Germany, India, Ireland, Poland, Singapore, South Korea.
**Why It Works:** Although 12 customers exist with multiple buyers in India and Singapore, DISTINCT collapses identical country values into one row per country.

### Intermediate: Derived Profit Margin per Product
**Business Question:** Calculate dollar profit and gross margin percentage for every active product.

```sql
SELECT
  sku,
  product_name,
  unit_price,
  cost_price,
  ROUND(unit_price - cost_price, 2) AS unit_profit,
  ROUND(((unit_price - cost_price) / unit_price) * 100.0, 1) AS margin_pct
FROM products
WHERE is_active = 1
ORDER BY margin_pct DESC;
```

**Line-by-Line Breakdown:**
- `ROUND(unit_price - cost_price, 2) AS unit_profit` — Subtracts cost from price and assigns a clear alias.
- `ROUND(((unit_price - cost_price) / unit_price) * 100.0, 1)` — Computes percentage margin rounded to 1 decimal place.
- `WHERE is_active = 1` — Filters out discontinued products before computing SELECT.
- `ORDER BY margin_pct DESC;` — Orders by the SELECT alias (allowed because ORDER BY runs after SELECT).

**Expected Output:** 9 active products ranked from highest gross margin (~73.5% for Braided Thunderbolt 4 Cable) down to ~39.4%.
**Why It Works:** Because ORDER BY executes after SELECT in SQL logical order, referencing the margin_pct alias in ORDER BY is valid.

### Advanced: Paginated High-Value Line Items
**Business Question:** Find the 2nd and 3rd highest-revenue order line items using pagination.

```sql
SELECT
  order_item_id,
  order_id,
  product_id,
  quantity,
  unit_price,
  ROUND(quantity * unit_price, 2) AS line_revenue
FROM order_items
ORDER BY line_revenue DESC, order_item_id ASC
LIMIT 2 OFFSET 1;
```

**Line-by-Line Breakdown:**
- `ROUND(quantity * unit_price, 2) AS line_revenue` — Computes gross line-item revenue.
- `ORDER BY line_revenue DESC, order_item_id ASC` — Applies deterministic tie-breaking with order_item_id.
- `LIMIT 2 OFFSET 1;` — Skips the #1 highest row and returns rows #2 and #3.

**Expected Output:** Returns 2 rows (order_item_id 1 and 21, both with line_revenue = 858.00) right after the top item (1287.00).
**Why It Works:** Adding a unique secondary sort key (order_item_id) guarantees consistent pagination across repeated executions.

## D. Common Mistakes
### Referencing a SELECT alias inside WHERE (Logical)
**Incorrect SQL:**
```sql
SELECT product_name, (unit_price - cost_price) AS profit
FROM products
WHERE profit > 100;
```
**Why It Fails:** WHERE runs before SELECT in logical execution order, so the alias profit does not exist yet during WHERE filtering.

**Corrected SQL:**
```sql
SELECT product_name, (unit_price - cost_price) AS profit
FROM products
WHERE (unit_price - cost_price) > 100;
```
**How to Spot It:** Look for errors like "no such column: profit" when filtering on a calculated column.

### Using LIMIT without ORDER BY (Logical)
**Incorrect SQL:**
```sql
SELECT order_id, order_date FROM orders LIMIT 5;
```
**Why It Fails:** Without ORDER BY, SQL engines return an arbitrary physical storage order, making "first 5" non-deterministic.

**Corrected SQL:**
```sql
SELECT order_id, order_date FROM orders ORDER BY order_date DESC, order_id DESC LIMIT 5;
```
**How to Spot It:** Whenever a business prompt asks for "top", "latest", or "first N", verify an ORDER BY clause is present.

## E. Quick Revision
### Key Points
- SQL logical order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.
- Aliases defined in SELECT work in ORDER BY, not in WHERE or GROUP BY (in standard SQL).
- Multiply integers by 1.0 when computing percentages to avoid integer division truncation.

### Syntax to Remember
```sql
SELECT DISTINCT col1, (col2 * 1.0 / col3) AS ratio
FROM tbl
WHERE col2 > 0
ORDER BY ratio DESC
LIMIT 10 OFFSET 0;
```

### Common Interview Questions
- **Q:** Why cannot a column alias defined in SELECT be used in the WHERE clause?
  **A:** Because WHERE is evaluated before SELECT in SQL logical query execution order.
- **Q:** What is the difference between SELECT DISTINCT col1, col2 and SELECT DISTINCT col1?
  **A:** DISTINCT applies to the full combination of all selected columns, returning unique pairs rather than unique single values.

**Memory Trick:** Execution order mnemonic: "Fast Wizards Grow Healthy Salad Dressing On Lettuce" = FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.
