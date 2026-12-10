# Module 02: Filtering, Sorting & Pattern Matching
> WHERE predicates, operator precedence, IN, BETWEEN, LIKE, and multi-column sorting
- **Track**: Core Foundation
- **Estimated Study Time**: 40 minutes
- **Prerequisites**: mod-01-foundations

## Subtopics Covered
- Comparison operators (=, !=, <>, <, <=, >, >=)
- Boolean precedence (NOT > AND > OR)
- IN, NOT IN, and range filtering with BETWEEN
- Pattern matching with LIKE (%, _) and GLOB
- Multi-column ORDER BY and NULLS FIRST/LAST

## A. Concept Explanation
### Overview
Filtering narrows millions of rows down to the exact cohort required for analysis, while sorting imposes deterministic business ordering. Mastering boolean precedence and pattern matching prevents silent data bugs where wrong rows slip into KPI reports.

### Why It Exists
Real databases hold cancelled orders, test accounts, and mixed geographies. Analysts must isolate specific customer segments, date windows, and SKU families reliably before aggregating.

### Real-World Data Analytics Use
Segmenting Q3 completed orders in India, matching SKU prefixes like ELEC-%, or flagging orders above a revenue threshold with specific status exclusions.

### Interview Importance
A classic interview trap is combining AND and OR without parentheses, or using BETWEEN on timestamps without realizing upper bounds can drop end-of-day records.

## B. Syntax
```sql
SELECT columns
FROM table_name
WHERE condition1 AND (condition2 OR condition3)
  AND col_name IN ('val1', 'val2')
  AND date_col BETWEEN '2024-01-01' AND '2024-06-30'
  AND text_col LIKE 'prefix%'
ORDER BY col1 DESC, col2 ASC NULLS LAST;
```

### Syntax Components
- **AND / OR / NOT**: Combines predicates; NOT binds tightest, then AND, then OR.
- **IN (list)**: Matches any value in a discrete set cleanly instead of chained ORs.
- **BETWEEN a AND b**: Inclusive range check equivalent to col >= a AND col <= b.
- **LIKE pattern**: Case-insensitive (in SQLite ASCII) wildcard match: % (0+ chars), _ (exactly 1 char).
- **NULLS FIRST / LAST**: Explicitly controls where NULL values appear when sorting.

### Rules & Restrictions
- Always wrap mixed AND / OR conditions in parentheses to make intent unambiguous.
- BETWEEN is inclusive on both endpoints; for DATETIME strings with timestamps, prefer >= start AND < next_day.
- In SQLite, LIKE is case-insensitive for ASCII characters by default, whereas GLOB is case-sensitive and uses * and ?.
- NOT IN fails silently (returns 0 rows) if the list contains a NULL value—prefer NOT EXISTS for subqueries.

## C. Practical Examples
### Beginner: Filter Enterprise & SMB Customers in India
**Business Question:** Find all customers in India who belong to either the Enterprise or SMB segment.

```sql
SELECT customer_id, full_name, city, segment
FROM customers
WHERE country = 'India'
  AND segment IN ('Enterprise', 'SMB')
ORDER BY segment ASC, full_name ASC;
```

**Line-by-Line Breakdown:**
- `WHERE country = 'India'` — Restricts rows to India.
- `AND segment IN ('Enterprise', 'SMB')` — Matches either B2B segment cleanly.
- `ORDER BY segment ASC, full_name ASC;` — Sorts alphabetically by segment, then name.

**Expected Output:** 5 Indian B2B customers across Bengaluru, Mumbai, Pune, and Kolkata.
**Why It Works:** IN avoids repeating segment = ... OR segment = ..., which also eliminates operator precedence mistakes.

### Intermediate: Pattern Matching on SKUs and Product Names
**Business Question:** Locate all active products whose SKU starts with ELEC- or ACC- and cost between $50 and $300.

```sql
SELECT sku, product_name, unit_price
FROM products
WHERE is_active = 1
  AND (sku LIKE 'ELEC-%' OR sku LIKE 'ACC-%')
  AND unit_price BETWEEN 50 AND 300
ORDER BY unit_price DESC;
```

**Line-by-Line Breakdown:**
- `(sku LIKE 'ELEC-%' OR sku LIKE 'ACC-%')` — Parentheses bind the OR condition tightly before combining with AND.
- `AND unit_price BETWEEN 50 AND 300` — Inclusive price window [$50, $300].

**Expected Output:** 3 products: Headphones ($249), Keyboard ($139), Wireless Mouse ($79).
**Why It Works:** Without parentheses around the OR clause, is_active = 1 AND sku LIKE ELEC-% would bind together, letting inactive ACC-% rows leak into the output.

### Advanced: Explicit NULL Ordering in Sales Rep Audit
**Business Question:** List 2024 H1 orders showing unassisted (NULL sales_rep_id) orders first, then sorted by order_date.

```sql
SELECT order_id, customer_id, order_date, status, sales_rep_id
FROM orders
WHERE order_date BETWEEN '2024-01-01' AND '2024-06-30'
ORDER BY sales_rep_id ASC NULLS FIRST, order_date ASC;
```

**Line-by-Line Breakdown:**
- `WHERE order_date BETWEEN '2024-01-01' AND '2024-06-30'` — Filters ISO-8601 date strings for H1 2024.
- `ORDER BY sales_rep_id ASC NULLS FIRST` — Forces self-serve orders (NULL sales_rep_id) to the top for audit.

**Expected Output:** 10 orders from H1 2024 with order 1005 (sales_rep_id = NULL) appearing at the very top.
**Why It Works:** ISO-8601 dates (YYYY-MM-DD) sort lexicographically in chronological order, and NULLS FIRST guarantees consistent placement across SQL dialects.

## D. Common Mistakes
### Missing parentheses around OR with AND (Logical)
**Incorrect SQL:**
```sql
SELECT * FROM orders
WHERE status = 'cancelled' OR status = 'returned' AND shipping_fee > 10;
```
**Why It Fails:** AND has higher precedence than OR, so this reads as status = cancelled OR (status = returned AND shipping_fee > 10), returning cancelled orders even when shipping_fee <= 10.

**Corrected SQL:**
```sql
SELECT * FROM orders
WHERE (status = 'cancelled' OR status = 'returned') AND shipping_fee > 10;
```
**How to Spot It:** Inspect any WHERE clause mixing AND and OR without parentheses.

### Using = NULL instead of IS NULL (Logical)
**Incorrect SQL:**
```sql
SELECT * FROM customers WHERE email = NULL;
```
**Why It Fails:** In SQL three-valued logic, comparing anything to NULL with = evaluates to UNKNOWN, returning zero rows.

**Corrected SQL:**
```sql
SELECT * FROM customers WHERE email IS NULL;
```
**How to Spot It:** Never use = NULL or != NULL; always use IS NULL or IS NOT NULL.

## E. Quick Revision
### Key Points
- Precedence order: parentheses -> NOT -> AND -> OR.
- BETWEEN a AND b is inclusive of both a and b.
- LIKE uses % (zero or more chars) and _ (single character).
- Use NULLS FIRST / NULLS LAST to control NULL sort placement explicitly.

### Syntax to Remember
```sql
WHERE col1 IN ('A', 'B')
  AND (col2 LIKE 'PRO%' OR col3 BETWEEN 10 AND 50)
ORDER BY col4 DESC NULLS LAST;
```

### Common Interview Questions
- **Q:** What is the difference between % and _ in a LIKE pattern?
  **A:** % matches zero or more characters of any length; _ matches exactly one single character.
- **Q:** Why is >= start AND < end_plus_one safer than BETWEEN for timestamp columns?
  **A:** BETWEEN 2024-01-01 AND 2024-01-31 treats the upper bound as 2024-01-31 00:00:00, dropping all events later that day.

**Memory Trick:** NAO precedence: NOT before AND before OR — just like multiplication before addition in math.
