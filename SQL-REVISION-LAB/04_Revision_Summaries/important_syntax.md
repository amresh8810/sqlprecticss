# Important SQL Syntax Reference

## Module 01: SQL Foundations & Query Anatomy
```sql
SELECT DISTINCT col1, (col2 * 1.0 / col3) AS ratio
FROM tbl
WHERE col2 > 0
ORDER BY ratio DESC
LIMIT 10 OFFSET 0;
```

## Module 02: Filtering, Sorting & Pattern Matching
```sql
WHERE col1 IN ('A', 'B')
  AND (col2 LIKE 'PRO%' OR col3 BETWEEN 10 AND 50)
ORDER BY col4 DESC NULLS LAST;
```

## Module 03: NULL Handling & Conditional Logic
```sql
COALESCE(col, 0)
a * 1.0 / NULLIF(b, 0)
SUM(CASE WHEN cond THEN 1 ELSE 0 END)
```

## Module 04: Aggregate Functions & Grouping
```sql
SELECT col, COUNT(*) AS cnt, ROUND(AVG(val), 2) AS avg_val
FROM tbl
WHERE row_filter = 1
GROUP BY col
HAVING COUNT(*) >= 2;
```

## Module 05: Relational Joins & Multi-Table Analysis
```sql
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id AND o.status = 'completed'
```

## Module 06: Subqueries & Set Operations
```sql
WHERE NOT EXISTS (
  SELECT 1 FROM child c WHERE c.parent_id = p.id
)
```

## Module 07: Common Table Expressions (CTEs) & Views
```sql
WITH cte1 AS (...),
cte2 AS (SELECT ... FROM cte1)
SELECT * FROM cte2;
```

## Module 08: Window Functions for Analytics
```sql
WITH ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY grp ORDER BY val DESC) AS dr
  FROM tbl
)
SELECT * FROM ranked WHERE dr <= 2;
```

## Module 09: String, Date/Time & Data Cleaning Functions
```sql
STRFTIME('%Y-%m', order_date)
CAST(JULIANDAY(d2) - JULIANDAY(d1) AS INTEGER)
SUBSTR(col, 1, INSTR(col, '-') - 1)
```

## Module 10: DDL, DML, Constraints & Query Optimization
```sql
CREATE INDEX idx_name ON tbl(col1, col2);
EXPLAIN QUERY PLAN SELECT ...;
WHERE date_col >= '2024-01-01' AND date_col < '2024-02-01'
```
