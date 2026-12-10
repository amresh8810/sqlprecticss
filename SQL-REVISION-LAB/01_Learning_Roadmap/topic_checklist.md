# SQL Topic Checklist

- [ ] Module 01: SQL Foundations & Query Anatomy (Core Foundation)
  - SELECT & column projection
  - DISTINCT deduplication
  - Column & table aliases (AS)
  - Calculated expressions & arithmetic
  - LIMIT & OFFSET pagination
  - SQL logical query execution order

- [ ] Module 02: Filtering, Sorting & Pattern Matching (Core Foundation)
  - Comparison operators (=, !=, <>, <, <=, >, >=)
  - Boolean precedence (NOT > AND > OR)
  - IN, NOT IN, and range filtering with BETWEEN
  - Pattern matching with LIKE (%, _) and GLOB
  - Multi-column ORDER BY and NULLS FIRST/LAST

- [ ] Module 03: NULL Handling & Conditional Logic (Core Foundation)
  - SQL Three-Valued Logic (TRUE, FALSE, UNKNOWN)
  - IS NULL / IS NOT NULL
  - COALESCE and IFNULL
  - NULLIF for safe division (preventing divide-by-zero)
  - Searched & Simple CASE WHEN expressions
  - Conditional aggregation (SUM(CASE WHEN ...))

- [ ] Module 04: Aggregate Functions & Grouping (Core Foundation)
  - COUNT(*) vs COUNT(column) vs COUNT(DISTINCT column)
  - SUM, AVG, MIN, MAX and NULL exclusion behavior
  - Single and multi-column GROUP BY
  - HAVING vs WHERE filtering stages
  - GROUP_CONCAT for string aggregation

- [ ] Module 05: Relational Joins & Multi-Table Analysis (Core Foundation)
  - INNER JOIN (matching intersections)
  - LEFT JOIN (preserving left table + NULL matching)
  - Anti-Joins (LEFT JOIN ... WHERE right.id IS NULL)
  - SELF JOIN (employee-manager & customer referral hierarchies)
  - CROSS JOIN (Cartesian products & calendar/grid generation)
  - RIGHT & FULL OUTER JOIN (SQLite 3.39+ & UNION ALL pattern)
  - Join cardinality & many-to-many fan-out double-counting trap

- [ ] Module 06: Subqueries & Set Operations (Core Foundation)
  - Scalar subqueries in SELECT and WHERE
  - Derived tables (subqueries in FROM)
  - Correlated subqueries vs non-correlated subqueries
  - EXISTS / NOT EXISTS vs IN / NOT IN (NULL safety)
  - UNION vs UNION ALL, INTERSECT, and EXCEPT

- [ ] Module 07: Common Table Expressions (CTEs) & Views (Core Foundation)
  - Single WITH CTE syntax and readability
  - Chained CTEs (building step-by-step analytics pipelines)
  - Recursive CTEs (WITH RECURSIVE) for org charts & date series
  - CREATE VIEW / DROP VIEW for virtual reusable tables
  - CTEs vs Subqueries vs Views

- [ ] Module 08: Window Functions for Analytics (Core Foundation)
  - Window anatomy: OVER (PARTITION BY ... ORDER BY ...)
  - Ranking functions: ROW_NUMBER vs RANK vs DENSE_RANK
  - Value navigation: LAG, LEAD, FIRST_VALUE, LAST_VALUE
  - Running totals & rolling moving averages (ROWS BETWEEN)
  - NTILE(n) quartiles & top-N per group pattern

- [ ] Module 09: String, Date/Time & Data Cleaning Functions (Recommended Addition)
  - String cleanup: TRIM, LOWER, UPPER, LENGTH, REPLACE
  - String slicing & parsing: SUBSTR, INSTR, concatenation (||)
  - Date/Time extraction & math: STRFTIME, DATE, JULIANDAY
  - Explicit type conversion with CAST
  - Deduplicating dirty records with ROW_NUMBER() OVER (PARTITION BY ...)

- [ ] Module 10: DDL, DML, Constraints & Query Optimization (Recommended Addition)
  - DDL: CREATE TABLE, ALTER TABLE, DROP TABLE
  - Integrity constraints: PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK, DEFAULT
  - DML: INSERT, UPDATE, DELETE (always preview with SELECT first!)
  - Indexes (CREATE INDEX) & Composite Index column order
  - EXPLAIN QUERY PLAN & avoiding full table scans
  - SARGable predicates (never wrap indexed columns in functions!)
