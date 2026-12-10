# Quick Revision Master Sheet

## Module 01: SQL Foundations & Query Anatomy
- SQL logical order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.
- Aliases defined in SELECT work in ORDER BY, not in WHERE or GROUP BY (in standard SQL).
- Multiply integers by 1.0 when computing percentages to avoid integer division truncation.
- **Memory Trick**: Execution order mnemonic: "Fast Wizards Grow Healthy Salad Dressing On Lettuce" = FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.

## Module 02: Filtering, Sorting & Pattern Matching
- Precedence order: parentheses -> NOT -> AND -> OR.
- BETWEEN a AND b is inclusive of both a and b.
- LIKE uses % (zero or more chars) and _ (single character).
- Use NULLS FIRST / NULLS LAST to control NULL sort placement explicitly.
- **Memory Trick**: NAO precedence: NOT before AND before OR — just like multiplication before addition in math.

## Module 03: NULL Handling & Conditional Logic
- NULL is unknown, never equal to 0, empty string, or even another NULL in = comparisons.
- COALESCE(col, fallback) is the ANSI standard way to supply defaults.
- NULLIF(num, 0) prevents division-by-zero crashes.
- SUM(CASE WHEN condition THEN 1 ELSE 0 END) pivots metrics into columns.
- **Memory Trick**: COALESCE = "coalesce to a backup"; NULLIF = "make it NULL IF equal (great for zero denominators)".

## Module 04: Aggregate Functions & Grouping
- WHERE filters rows BEFORE grouping; HAVING filters groups AFTER grouping.
- COUNT(*) counts NULLs; COUNT(col), SUM(col), AVG(col) ignore NULLs.
- Every non-aggregated column in SELECT should be listed in GROUP BY.
- **Memory Trick**: WHERE = Row filter (R before G); HAVING = Group filter (comes after GROUP BY).

## Module 05: Relational Joins & Multi-Table Analysis
- INNER JOIN = intersection; LEFT JOIN = all left rows + matching right rows.
- Anti-join: LEFT JOIN B ON ... WHERE B.pk IS NULL.
- Right-table filters in LEFT JOIN belong in ON, not WHERE.
- SELF JOIN requires two distinct aliases on the same table.
- **Memory Trick**: ON = "how to match while keeping the left side"; WHERE = "drop the final row if false".

## Module 06: Subqueries & Set Operations
- Use EXISTS / NOT EXISTS instead of IN / NOT IN when NULLs may appear.
- UNION removes duplicates (slower); UNION ALL keeps all rows (faster).
- Correlated subqueries reference an alias from the outer query.
- **Memory Trick**: EXISTS = boolean existence check (never breaks on NULLs); UNION ALL = "All rows, fast".

## Module 07: Common Table Expressions (CTEs) & Views
- CTEs improve modularity, readability, and multi-grain analytics.
- Chain multiple CTEs with commas, never repeat WITH.
- WITH RECURSIVE requires Anchor + UNION ALL + Recursive Step + Stop Condition.
- **Memory Trick**: CTE = "Clean Temporary Expression" scoped to one query; View = saved virtual table.

## Module 08: Window Functions for Analytics
- Window functions keep all rows intact while adding group/ordered metrics.
- ROW_NUMBER (1,2,3,4), RANK (1,2,2,4), DENSE_RANK (1,2,2,3).
- Wrap window results in a CTE before filtering with WHERE.
- Use ROWS BETWEEN for exact running totals and moving averages.
- **Memory Trick**: DENSE_RANK is "dense" = no gaps in ranks; ROWS BETWEEN avoids default RANGE tie surprises.

## Module 09: String, Date/Time & Data Cleaning Functions
- SQL string indexing is 1-based (SUBSTR, INSTR).
- Use STRFTIME('%Y-%m', dt) for monthly cohorts in SQLite.
- Use JULIANDAY(d2) - JULIANDAY(d1) for exact day differences.
- Deduplicate with ROW_NUMBER() OVER (PARTITION BY dedup_key ORDER BY tie_breaker) WHERE rn = 1.
- **Memory Trick**: SQL strings start at 1; always use JULIANDAY before subtracting dates.

## Module 10: DDL, DML, Constraints & Query Optimization
- Constraints: PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK, DEFAULT.
- SARGable rule: never wrap filtered columns in functions like LOWER(col) or STRFTIME(..., col).
- Composite index (a, b) speeds up queries on (a) and (a, b), not standalone (b).
- DELETE removes rows (WHERE supported); DROP deletes the entire table.
- **Memory Trick**: SARGable = "Keep the column naked on the left side of WHERE so indexes can see it!"
