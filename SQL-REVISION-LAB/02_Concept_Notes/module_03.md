# Module 03: NULL Handling & Conditional Logic
> Three-valued logic, COALESCE, NULLIF, CASE WHEN branching, and conditional aggregation
- **Track**: Core Foundation
- **Estimated Study Time**: 45 minutes
- **Prerequisites**: mod-02-filtering-sorting

## Subtopics Covered
- SQL Three-Valued Logic (TRUE, FALSE, UNKNOWN)
- IS NULL / IS NOT NULL
- COALESCE and IFNULL
- NULLIF for safe division (preventing divide-by-zero)
- Searched & Simple CASE WHEN expressions
- Conditional aggregation (SUM(CASE WHEN ...))

## A. Concept Explanation
### Overview
In SQL, NULL does not mean zero or an empty string—it represents an unknown or missing value. Standard comparison operators fail on NULL because comparing two unknowns is itself UNKNOWN. Conditional logic (COALESCE, NULLIF, CASE) lets analysts handle missingness safely and classify rows into business tiers.

### Why It Exists
Real-world transactional data always has missing discounts, unassigned reps, or zero denominators. Without explicit NULL handling and CASE branching, averages skew, divisions crash, and segments disappear.

### Real-World Data Analytics Use
Replacing missing discount_pct with 0 via COALESCE, guarding conversion-rate ratios with NULLIF(denom, 0), bucketing customers into spending tiers, and pivoting status counts into columns using CASE inside SUM.

### Interview Importance
Conditional aggregation (SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)) and NULL traps in COUNT/NOT IN are among the top 5 most-tested Data Analyst interview concepts.

## B. Syntax
```sql
-- NULL fallbacks and safe division
SELECT
  COALESCE(discount_pct, 0) AS effective_discount,
  amount / NULLIF(quantity, 0) AS avg_unit_amount,
  CASE
    WHEN salary >= 150000 THEN 'Executive'
    WHEN salary >= 100000 THEN 'Senior'
    ELSE 'Core'
  END AS compensation_band
FROM table_name;
```

### Syntax Components
- **COALESCE(a, b, ...)**: ANSI standard function returning the first non-NULL argument.
- **NULLIF(a, b)**: Returns NULL if a = b, otherwise returns a—ideal for preventing division by zero.
- **CASE WHEN ... THEN ... ELSE ... END**: Evaluates conditions top-to-bottom and returns the first match (or ELSE / NULL).
- **IS NULL / IS NOT NULL**: The only reliable operators to test for missing values.

### Rules & Restrictions
- COALESCE is portable across SQLite, PostgreSQL, BigQuery, Snowflake, and SQL Server; IFNULL is dialect-specific.
- Any arithmetic with NULL (e.g., 100 + NULL) produces NULL unless wrapped in COALESCE.
- CASE stops at the first TRUE branch—always order overlapping thresholds from strictest/highest to lowest.
- Without an ELSE clause, unmatched rows in CASE return NULL.

## C. Practical Examples
### Beginner: Safe Default Discounts with COALESCE
**Business Question:** Display every order with its effective discount percentage (treating NULL as 0%).

```sql
SELECT
  order_id,
  status,
  discount_pct AS raw_discount,
  COALESCE(discount_pct, 0.0) AS effective_discount
FROM orders
ORDER BY order_id ASC
LIMIT 8;
```

**Line-by-Line Breakdown:**
- `discount_pct AS raw_discount` — Preserves the raw column showing NULLs where no discount existed.
- `COALESCE(discount_pct, 0.0) AS effective_discount` — Substitutes 0.0 whenever discount_pct is NULL.

**Expected Output:** First 8 orders with orders 1002 and 1005 showing NULL raw_discount and 0.0 effective_discount.
**Why It Works:** COALESCE evaluates left-to-right and stops at the first non-NULL value, preventing downstream math from turning into NULL.

### Intermediate: Employee Salary Band Classification
**Business Question:** Categorize employees into Executive (>=150k), Senior (100k–149k), and Core (<100k) compensation tiers.

```sql
SELECT
  full_name,
  role,
  salary,
  CASE
    WHEN salary >= 150000 THEN 'Executive'
    WHEN salary >= 100000 THEN 'Senior'
    ELSE 'Core'
  END AS salary_tier
FROM employees
ORDER BY salary DESC;
```

**Line-by-Line Breakdown:**
- `WHEN salary >= 150000 THEN 'Executive'` — Evaluated first for highest earners.
- `WHEN salary >= 100000 THEN 'Senior'` — Only reached if salary < 150000.
- `ELSE 'Core' END AS salary_tier` — Captures remaining employees cleanly.

**Expected Output:** 10 employees tagged with Executive (3), Senior (3), and Core (4).
**Why It Works:** Short-circuit evaluation guarantees an employee earning 165,000 hits Executive and does not fall through to Senior.

### Advanced: Pivot Order Statuses with Conditional Aggregation
**Business Question:** Produce a single-row executive summary counting completed, cancelled/returned, and in-flight orders plus completion rate.

```sql
SELECT
  COUNT(*) AS total_orders,
  SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders,
  SUM(CASE WHEN status IN ('cancelled', 'returned') THEN 1 ELSE 0 END) AS lost_orders,
  SUM(CASE WHEN status IN ('shipped', 'processing') THEN 1 ELSE 0 END) AS in_flight_orders,
  ROUND(
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*), 0),
    1
  ) AS completion_rate_pct
FROM orders;
```

**Line-by-Line Breakdown:**
- `SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)` — Counts rows matching the condition without needing separate queries.
- `NULLIF(COUNT(*), 0)` — Guards against division-by-zero if the table were empty.

**Expected Output:** 1 summary row: 20 total, 16 completed, 2 lost, 2 in-flight, 80.0% completion rate.
**Why It Works:** Conditional aggregation pivots row categories into side-by-side KPI columns in one table scan.

## D. Common Mistakes
### Using != NULL to find non-missing rows (Logical)
**Incorrect SQL:**
```sql
SELECT full_name FROM customers WHERE email != NULL;
```
**Why It Fails:** email != NULL always evaluates to UNKNOWN, returning zero rows.

**Corrected SQL:**
```sql
SELECT full_name FROM customers WHERE email IS NOT NULL;
```
**How to Spot It:** Verify all NULL checks use IS NULL or IS NOT NULL.

### Misordered CASE thresholds (Logical)
**Incorrect SQL:**
```sql
SELECT full_name,
  CASE
    WHEN salary >= 80000 THEN 'Mid'
    WHEN salary >= 150000 THEN 'High'
    ELSE 'Entry'
  END AS band
FROM employees;
```
**Why It Fails:** Someone earning 240,000 matches salary >= 80000 first and is mislabeled Mid.

**Corrected SQL:**
```sql
SELECT full_name,
  CASE
    WHEN salary >= 150000 THEN 'High'
    WHEN salary >= 80000 THEN 'Mid'
    ELSE 'Entry'
  END AS band
FROM employees;
```
**How to Spot It:** Always check whether CASE WHEN thresholds descend from narrowest/highest to broadest/lowest.

## E. Quick Revision
### Key Points
- NULL is unknown, never equal to 0, empty string, or even another NULL in = comparisons.
- COALESCE(col, fallback) is the ANSI standard way to supply defaults.
- NULLIF(num, 0) prevents division-by-zero crashes.
- SUM(CASE WHEN condition THEN 1 ELSE 0 END) pivots metrics into columns.

### Syntax to Remember
```sql
COALESCE(col, 0)
a * 1.0 / NULLIF(b, 0)
SUM(CASE WHEN cond THEN 1 ELSE 0 END)
```

### Common Interview Questions
- **Q:** What is the difference between COALESCE and NULLIF?
  **A:** COALESCE returns the first non-NULL value in a list; NULLIF(a, b) returns NULL when a equals b (otherwise a).
- **Q:** How does COUNT(col) behave when col contains NULLs compared to COUNT(*)?
  **A:** COUNT(*) counts every row including NULLs; COUNT(col) counts only rows where col IS NOT NULL.

**Memory Trick:** COALESCE = "coalesce to a backup"; NULLIF = "make it NULL IF equal (great for zero denominators)".
