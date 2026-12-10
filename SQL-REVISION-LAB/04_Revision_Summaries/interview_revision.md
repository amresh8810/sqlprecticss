# Interview Quick Revision Q&A

## Module 01: SQL Foundations & Query Anatomy
- **Why cannot a column alias defined in SELECT be used in the WHERE clause?**
  Because WHERE is evaluated before SELECT in SQL logical query execution order.
- **What is the difference between SELECT DISTINCT col1, col2 and SELECT DISTINCT col1?**
  DISTINCT applies to the full combination of all selected columns, returning unique pairs rather than unique single values.

## Module 02: Filtering, Sorting & Pattern Matching
- **What is the difference between % and _ in a LIKE pattern?**
  % matches zero or more characters of any length; _ matches exactly one single character.
- **Why is >= start AND < end_plus_one safer than BETWEEN for timestamp columns?**
  BETWEEN 2024-01-01 AND 2024-01-31 treats the upper bound as 2024-01-31 00:00:00, dropping all events later that day.

## Module 03: NULL Handling & Conditional Logic
- **What is the difference between COALESCE and NULLIF?**
  COALESCE returns the first non-NULL value in a list; NULLIF(a, b) returns NULL when a equals b (otherwise a).
- **How does COUNT(col) behave when col contains NULLs compared to COUNT(*)?**
  COUNT(*) counts every row including NULLs; COUNT(col) counts only rows where col IS NOT NULL.

## Module 04: Aggregate Functions & Grouping
- **What is the difference between WHERE and HAVING?**
  WHERE filters individual rows before GROUP BY executes; HAVING filters aggregated groups after GROUP BY.
- **If a column has values [10, 20, NULL], what does AVG(col) return?**
  15 (30 / 2), because AVG ignores NULL values completely.

## Module 05: Relational Joins & Multi-Table Analysis
- **Why does placing a filter on the right table inside WHERE break a LEFT JOIN?**
  Unmatched left rows have NULL for all right-table columns; filtering on a right-table value in WHERE rejects those NULLs and converts the query into an INNER JOIN.
- **What is a join fan-out and how do you avoid it?**
  Joining a 1-to-many child table duplicates parent rows, inflating SUM/COUNT on parent columns. Pre-aggregate the child table in a CTE/subquery first or aggregate at the parent grain.

## Module 06: Subqueries & Set Operations
- **Why does NOT IN fail when the subquery contains NULL, while NOT EXISTS succeeds?**
  NOT IN translates to x != a AND x != NULL, which is always UNKNOWN; NOT EXISTS checks row existence (TRUE/FALSE) regardless of NULL values.
- **When should you use UNION ALL instead of UNION?**
  Whenever duplicates are impossible or should be preserved, because UNION ALL avoids the overhead of sorting/hashing to deduplicate.

## Module 07: Common Table Expressions (CTEs) & Views
- **What is the difference between a CTE and a View?**
  A CTE exists only for the execution of a single query, whereas a View is stored persistently in the database catalog for reuse across queries.
- **Name two classic Data Analyst use cases for WITH RECURSIVE.**
  1) Traversing hierarchical trees (org charts, nested categories), and 2) Generating a continuous calendar/date spine to fill gaps in sparse time-series data.

## Module 08: Window Functions for Analytics
- **Compare ROW_NUMBER(), RANK(), and DENSE_RANK() on scores [100, 90, 90, 80].**
  ROW_NUMBER -> 1, 2, 3, 4; RANK -> 1, 2, 2, 4; DENSE_RANK -> 1, 2, 2, 3.
- **How do you write a 3-row moving average in SQL?**
  AVG(metric) OVER (ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW).

## Module 09: String, Date/Time & Data Cleaning Functions
- **How do you deduplicate a table keeping only the most recent row per email?**
  Use a CTE with ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY updated_at DESC) AS rn and select WHERE rn = 1.
- **Why does '2024-05-10' - '2024-04-10' return 0 in SQLite?**
  Because SQLite converts text strings starting with digits to the leading integer (2024 - 2024 = 0) instead of performing date arithmetic.

## Module 10: DDL, DML, Constraints & Query Optimization
- **What does SARGable mean and give one example of fixing a non-SARGable query?**
  Search ARGument-able: predicates that can use an index. Replace WHERE YEAR(order_date) = 2024 with WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'.
- **What is the difference between DELETE, TRUNCATE, and DROP?**
  DELETE removes selected rows with WHERE and can be rolled back; TRUNCATE quickly clears all rows (in Postgres/MySQL); DROP removes both data and table definition.
