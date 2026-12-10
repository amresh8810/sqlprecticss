# Complete SQL Learning Roadmap

## Core Foundation Modules (Modules 01–08)
### 01. SQL Foundations & Query Anatomy (35 min)
- SELECT, DISTINCT, aliases, expressions, LIMIT, and logical execution order
- Prerequisites: None
- Subtopics: SELECT & column projection | DISTINCT deduplication | Column & table aliases (AS) | Calculated expressions & arithmetic | LIMIT & OFFSET pagination | SQL logical query execution order

### 02. Filtering, Sorting & Pattern Matching (40 min)
- WHERE predicates, operator precedence, IN, BETWEEN, LIKE, and multi-column sorting
- Prerequisites: mod-01-foundations
- Subtopics: Comparison operators (=, !=, <>, <, <=, >, >=) | Boolean precedence (NOT > AND > OR) | IN, NOT IN, and range filtering with BETWEEN | Pattern matching with LIKE (%, _) and GLOB | Multi-column ORDER BY and NULLS FIRST/LAST

### 03. NULL Handling & Conditional Logic (45 min)
- Three-valued logic, COALESCE, NULLIF, CASE WHEN branching, and conditional aggregation
- Prerequisites: mod-02-filtering-sorting
- Subtopics: SQL Three-Valued Logic (TRUE, FALSE, UNKNOWN) | IS NULL / IS NOT NULL | COALESCE and IFNULL | NULLIF for safe division (preventing divide-by-zero) | Searched & Simple CASE WHEN expressions | Conditional aggregation (SUM(CASE WHEN ...))

### 04. Aggregate Functions & Grouping (45 min)
- COUNT(*)/COUNT(col)/DISTINCT, SUM, AVG, MIN, MAX, GROUP BY, and HAVING vs WHERE
- Prerequisites: mod-03-null-case
- Subtopics: COUNT(*) vs COUNT(column) vs COUNT(DISTINCT column) | SUM, AVG, MIN, MAX and NULL exclusion behavior | Single and multi-column GROUP BY | HAVING vs WHERE filtering stages | GROUP_CONCAT for string aggregation

### 05. Relational Joins & Multi-Table Analysis (55 min)
- INNER, LEFT, FULL/RIGHT patterns, CROSS JOIN, SELF JOIN, anti-joins, and fan-out traps
- Prerequisites: mod-04-aggregations
- Subtopics: INNER JOIN (matching intersections) | LEFT JOIN (preserving left table + NULL matching) | Anti-Joins (LEFT JOIN ... WHERE right.id IS NULL) | SELF JOIN (employee-manager & customer referral hierarchies) | CROSS JOIN (Cartesian products & calendar/grid generation) | RIGHT & FULL OUTER JOIN (SQLite 3.39+ & UNION ALL pattern) | Join cardinality & many-to-many fan-out double-counting trap

### 06. Subqueries & Set Operations (50 min)
- Scalar, derived & correlated subqueries, EXISTS vs IN, UNION/UNION ALL, INTERSECT, EXCEPT
- Prerequisites: mod-05-joins
- Subtopics: Scalar subqueries in SELECT and WHERE | Derived tables (subqueries in FROM) | Correlated subqueries vs non-correlated subqueries | EXISTS / NOT EXISTS vs IN / NOT IN (NULL safety) | UNION vs UNION ALL, INTERSECT, and EXCEPT

### 07. Common Table Expressions (CTEs) & Views (50 min)
- WITH clauses, chained multi-step pipelines, WITH RECURSIVE hierarchies, and reusable Views
- Prerequisites: mod-06-subqueries-sets
- Subtopics: Single WITH CTE syntax and readability | Chained CTEs (building step-by-step analytics pipelines) | Recursive CTEs (WITH RECURSIVE) for org charts & date series | CREATE VIEW / DROP VIEW for virtual reusable tables | CTEs vs Subqueries vs Views

### 08. Window Functions for Analytics (60 min)
- OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, running totals & moving averages
- Prerequisites: mod-07-ctes-views
- Subtopics: Window anatomy: OVER (PARTITION BY ... ORDER BY ...) | Ranking functions: ROW_NUMBER vs RANK vs DENSE_RANK | Value navigation: LAG, LEAD, FIRST_VALUE, LAST_VALUE | Running totals & rolling moving averages (ROWS BETWEEN) | NTILE(n) quartiles & top-N per group pattern

## Recommended Additions for Data Analyst Interviews (Modules 09–10)
### 09. String, Date/Time & Data Cleaning Functions (50 min)
- TRIM, SUBSTR, INSTR, REPLACE, STRFTIME, JULIANDAY, CAST, and deduplication patterns
- Prerequisites: mod-08-window-functions
- Subtopics: String cleanup: TRIM, LOWER, UPPER, LENGTH, REPLACE | String slicing & parsing: SUBSTR, INSTR, concatenation (||) | Date/Time extraction & math: STRFTIME, DATE, JULIANDAY | Explicit type conversion with CAST | Deduplicating dirty records with ROW_NUMBER() OVER (PARTITION BY ...)

### 10. DDL, DML, Constraints & Query Optimization (55 min)
- CREATE TABLE, constraints, INSERT/UPDATE/DELETE, Indexes, EXPLAIN QUERY PLAN, and SARGable queries
- Prerequisites: mod-09-strings-dates-cleaning
- Subtopics: DDL: CREATE TABLE, ALTER TABLE, DROP TABLE | Integrity constraints: PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK, DEFAULT | DML: INSERT, UPDATE, DELETE (always preview with SELECT first!) | Indexes (CREATE INDEX) & Composite Index column order | EXPLAIN QUERY PLAN & avoiding full table scans | SARGable predicates (never wrap indexed columns in functions!)
