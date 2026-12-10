# Module Quizzes

## Module 01: SQL Foundations & Query Anatomy
1. **Which clause executes FIRST logically in a standard SQL SELECT query?**
   - A) SELECT
   - B) WHERE
   - C) FROM
   - D) ORDER BY
   - *Answer:* C — The database first identifies and joins source tables in FROM before filtering (WHERE) or projecting columns (SELECT).

2. **What does SELECT DISTINCT city, country FROM customers return?**
   - A) Only rows where city equals country
   - B) Unique combinations of city and country
   - C) Unique cities paired with the first matching country
   - D) A syntax error because DISTINCT only accepts one column
   - *Answer:* B — DISTINCT applies across all columns in the SELECT list, returning each unique tuple.

3. **In SQLite, what does SELECT 7 / 2 AS result; evaluate to?**
   - A) 3.5
   - B) 3
   - C) 4
   - D) NULL
   - *Answer:* B — Dividing two integers performs integer division in SQLite, truncating the decimal to 3.

4. **Why does LIMIT 5 OFFSET 5 return rows 6 through 10?**
   - A) OFFSET skips the first 5 rows and LIMIT returns up to 5 rows after that
   - B) LIMIT specifies the ending row index
   - C) OFFSET multiplies the page size by 5
   - D) SQLite 1-indexes OFFSET from row 6
   - *Answer:* A — OFFSET N skips N rows in the sorted result set, and LIMIT M returns the next M rows.

## Module 02: Filtering, Sorting & Pattern Matching
1. **Which operator has the HIGHEST precedence in a SQL WHERE clause?**
   - A) OR
   - B) AND
   - C) NOT
   - D) They evaluate strictly left-to-right
   - *Answer:* C — Parentheses override everything, followed by NOT, then AND, then OR.

2. **Which pattern matches a 4-letter word starting with "S" and ending with "L"?**
   - A) LIKE 'S%L'
   - B) LIKE 'S__L'
   - C) LIKE 'S_L'
   - D) LIKE 'S*L'
   - *Answer:* B — Two underscores (__) represent two single characters between S and L, making 4 characters total.

3. **What happens if you run WHERE status NOT IN ('cancelled', NULL)?**
   - A) Returns all rows except cancelled
   - B) Returns 0 rows because comparison with NULL yields UNKNOWN
   - C) Throws a SQL syntax error
   - D) Treats NULL as an empty string
   - *Answer:* B — NOT IN expands to status != 'cancelled' AND status != NULL; the second term is always UNKNOWN, causing the entire predicate to fail.

4. **In ORDER BY discount_pct DESC NULLS LAST, where do NULL discounts appear?**
   - A) At the top of the result set
   - B) At the bottom of the result set
   - C) They are filtered out
   - D) Randomly interleaved
   - *Answer:* B — NULLS LAST explicitly places NULL values after all non-NULL sorted rows.

## Module 03: NULL Handling & Conditional Logic
1. **What does SELECT COALESCE(NULL, NULL, 15, 30); return?**
   - A) NULL
   - B) 15
   - C) 30
   - D) 45
   - *Answer:* B — COALESCE returns the very first non-NULL expression in its argument list, which is 15.

2. **Why do analysts write x / NULLIF(y, 0) instead of x / y?**
   - A) It rounds the result to integer
   - B) If y is 0, NULLIF returns NULL so division yields NULL instead of crashing or returning Infinity
   - C) It converts y from string to float
   - D) It ignores NULL values in x
   - *Answer:* B — NULLIF(y, 0) turns 0 into NULL, and any number divided by NULL safely evaluates to NULL.

3. **What does CASE WHEN 1 = 2 THEN 'A' END return when no ELSE clause is provided?**
   - A) Empty string
   - B) 0
   - C) NULL
   - D) Syntax error
   - *Answer:* C — When no WHEN branch matches and ELSE is omitted, CASE evaluates to NULL.

4. **What happens if you add 10 + NULL in SQL?**
   - A) 10
   - B) 0
   - C) NULL
   - D) Type mismatch error
   - *Answer:* C — Arithmetic operations with NULL propagate NULL unless handled with COALESCE.

## Module 04: Aggregate Functions & Grouping
1. **Which query correctly finds departments with an average salary above $120,000?**
   - A) SELECT dept_id FROM employees WHERE AVG(salary) > 120000 GROUP BY dept_id;
   - B) SELECT dept_id FROM employees GROUP BY dept_id HAVING AVG(salary) > 120000;
   - C) SELECT dept_id FROM employees GROUP BY dept_id WHERE AVG(salary) > 120000;
   - D) SELECT dept_id, AVG(salary) FROM employees HAVING salary > 120000;
   - *Answer:* B — Aggregate conditions must be placed in HAVING after GROUP BY.

2. **If a table has 10 rows and 3 of them have NULL in column email, what is COUNT(*) - COUNT(email)?**
   - A) 10
   - B) 7
   - C) 3
   - D) NULL
   - *Answer:* C — COUNT(*) is 10 and COUNT(email) is 7, so the difference (3) equals the exact count of NULL emails.

3. **Does GROUP BY sort your results automatically in all SQL databases?**
   - A) Yes, always ascending
   - B) No—never rely on GROUP BY for ordering; always add ORDER BY
   - C) Yes, descending by count
   - D) Only when using HAVING
   - *Answer:* B — While hash or sort grouping may happen internally, SQL guarantees output order ONLY when ORDER BY is specified.

4. **Where should non-aggregate filters like status = 'completed' be placed?**
   - A) HAVING
   - B) WHERE
   - C) ORDER BY
   - D) SELECT
   - *Answer:* B — Filtering rows in WHERE before grouping reduces work and allows index optimization.

## Module 05: Relational Joins & Multi-Table Analysis
1. **Which join pattern returns rows from table A that have NO match in table B?**
   - A) INNER JOIN ... WHERE B.id IS NULL
   - B) LEFT JOIN ... WHERE B.id IS NULL
   - C) CROSS JOIN ... WHERE A.id != B.id
   - D) RIGHT JOIN ... WHERE A.id IS NOT NULL
   - *Answer:* B — A LEFT JOIN keeps unmatched rows from A with NULLs for B, so WHERE B.id IS NULL isolates non-matching rows.

2. **If table A has 4 rows and table B has 5 rows, how many rows does SELECT * FROM A CROSS JOIN B return?**
   - A) 5
   - B) 9
   - C) 20
   - D) 4
   - *Answer:* C — CROSS JOIN produces the Cartesian product: 4 * 5 = 20 rows.

3. **Why did LEFT JOIN employees m ON e.manager_id = m.emp_id preserve the CEO while INNER JOIN would drop them?**
   - A) The CEO has salary > 200,000
   - B) The CEO has manager_id = NULL, which never matches any m.emp_id
   - C) INNER JOIN ignores primary keys
   - D) SELF JOIN requires LEFT JOIN syntax
   - *Answer:* B — Since NULL never equals any emp_id, an INNER JOIN drops the root employee with manager_id IS NULL.

4. **Order 1013 has 2 rows in payments (1 failed, 1 paid). What happens if you join orders to payments without filtering payment_status and then SUM(orders.shipping_fee)?**
   - A) shipping_fee is counted once
   - B) shipping_fee is double-counted because order 1013 appears twice
   - C) SQLite throws a fan-out error
   - D) payments rows are automatically deduplicated
   - *Answer:* B — Joining a 1:N child table duplicates parent columns across every child row.

## Module 06: Subqueries & Set Operations
1. **Which statement about EXISTS is TRUE?**
   - A) EXISTS requires the inner query to return exactly 1 column of integers
   - B) EXISTS stops scanning as soon as one matching row is found
   - C) EXISTS fails if the inner table contains NULLs
   - D) EXISTS cannot be correlated with the outer query
   - *Answer:* B — EXISTS performs a semi-join that short-circuits on the first matching row.

2. **What is the output of SELECT 1 UNION ALL SELECT 1?**
   - A) One row (1)
   - B) Two rows (1, 1)
   - C) Error
   - D) NULL
   - *Answer:* B — UNION ALL preserves duplicate rows across combined queries.

3. **Which set operator returns rows present in Query A AND also in Query B?**
   - A) UNION
   - B) EXCEPT
   - C) INTERSECT
   - D) CROSS JOIN
   - *Answer:* C — INTERSECT returns the set intersection of both queries.

4. **Can an ORDER BY clause appear inside the first branch of a UNION query before the UNION keyword?**
   - A) Yes, always
   - B) No, ORDER BY belongs once at the end of the combined set operation (unless wrapped in a subquery)
   - C) Only with LIMIT
   - D) Only in INTERSECT
   - *Answer:* B — Standard SQL restricts ORDER BY to the final combined result of set operations.

## Module 07: Common Table Expressions (CTEs) & Views
1. **How do you define two sequential CTEs named first_cte and second_cte?**
   - A) WITH first_cte AS (...) WITH second_cte AS (...)
   - B) WITH first_cte AS (...), second_cte AS (...)
   - C) CTE first_cte AS (...); CTE second_cte AS (...);
   - D) WITH first_cte AS (...) AND second_cte AS (...)
   - *Answer:* B — Separate chained CTEs with a comma under a single WITH keyword.

2. **Which two parts MUST a WITH RECURSIVE CTE contain?**
   - A) A VIEW and an INDEX
   - B) An anchor member and a recursive member joined by UNION ALL (or UNION) with a termination condition
   - C) Two CROSS JOINs
   - D) A window frame and PARTITION BY
   - *Answer:* B — Recursive CTEs initialize with an anchor query and iterate using a self-referencing query until termination.

3. **Does a standard SQL VIEW store a copy of table rows on disk?**
   - A) Yes, always
   - B) No—a standard View stores only the SQL definition and runs dynamically when queried
   - C) Yes, for 24 hours
   - D) Only if it uses GROUP BY
   - *Answer:* B — Standard views are virtual tables; materialized views (where supported) store physical snapshots.

4. **Why are CTEs preferred over deeply nested derived tables in analytics?**
   - A) CTEs automatically create primary keys
   - B) CTEs organize multi-grain logic top-to-bottom cleanly and allow referencing earlier steps
   - C) CTEs bypass WHERE validation
   - D) Subqueries cannot use GROUP BY
   - *Answer:* B — CTEs express data transformations sequentially and are vastly easier to debug and review.

## Module 08: Window Functions for Analytics
1. **If three products in a category tie for top revenue at $500 and the next product has $300, what rank does DENSE_RANK() assign the $300 product?**
   - A) 4
   - B) 3
   - C) 2
   - D) 1
   - *Answer:* C — DENSE_RANK assigns 1, 1, 1 to the three tied products and 2 (no gaps) to the next distinct value ($300), whereas RANK() would assign 4.

2. **Why must you put ROW_NUMBER() inside a CTE before writing WHERE rn <= 3?**
   - A) ROW_NUMBER() cannot take parameters
   - B) WHERE is evaluated before window functions in SQL logical execution order
   - C) CTEs automatically cache window frames
   - D) SQLite forbids aliases in SELECT
   - *Answer:* B — Window functions run after WHERE, GROUP BY, and HAVING, so filtering on a window rank requires a CTE or subquery (or QUALIFY in dialects like Snowflake/BigQuery).

3. **What does LAG(revenue, 1) OVER (ORDER BY month) return for the very first month?**
   - A) 0
   - B) The last month's revenue
   - C) NULL
   - D) Syntax error
   - *Answer:* C — When no prior row exists in the partition, LAG returns NULL (unless a third default argument like LAG(revenue, 1, 0) is supplied).

4. **Which window frame calculates a 5-row moving average ending at the current row?**
   - A) ROWS BETWEEN 5 PRECEDING AND CURRENT ROW
   - B) ROWS BETWEEN 4 PRECEDING AND CURRENT ROW
   - C) ROWS BETWEEN UNBOUNDED PRECEDING AND 5 FOLLOWING
   - D) RANGE BETWEEN 5 FOLLOWING AND CURRENT ROW
   - *Answer:* B — 4 preceding rows + 1 current row = 5 rows total.

## Module 09: String, Date/Time & Data Cleaning Functions
1. **What does SUBSTR('ANALYTICS', 1, 4) return in SQLite?**
   - A) NALY
   - B) ANAL
   - C) AN
   - D) ANALY
   - *Answer:* B — SQL SUBSTR starts at position 1 and takes 4 characters: A-N-A-L.

2. **Which SQLite expression formats '2024-08-19' as '2024-08'?**
   - A) DATE_TRUNC('month', '2024-08-19')
   - B) STRFTIME('%Y-%m', '2024-08-19')
   - C) FORMAT('2024-08-19', 'YYYY-MM')
   - D) MONTH('2024-08-19')
   - *Answer:* B — SQLite uses STRFTIME('%Y-%m', date_col) to extract year-month strings.

3. **What does INSTR('a@b.com', '@') return?**
   - A) 1
   - B) 2
   - C) 3
   - D) 0
   - *Answer:* B — 1-based indexing places '@' at character position 2.

4. **Which window function is safest for deduplication when two duplicate rows could share the exact same timestamp?**
   - A) RANK()
   - B) DENSE_RANK()
   - C) ROW_NUMBER() with a unique tie-breaker column like id
   - D) FIRST_VALUE()
   - *Answer:* C — RANK and DENSE_RANK keep ties (returning >1 row), whereas ROW_NUMBER() with a unique tie-breaker guarantees exactly 1 row.

## Module 10: DDL, DML, Constraints & Query Optimization
1. **Given a composite index on orders(customer_id, order_date), which query CANNOT efficiently use that index?**
   - A) WHERE customer_id = 1
   - B) WHERE customer_id = 1 AND order_date >= '2024-06-01'
   - C) WHERE order_date >= '2024-06-01'
   - D) WHERE customer_id = 1 ORDER BY order_date
   - *Answer:* C — A B-Tree composite index (a, b) is sorted first by a; filtering solely on b cannot use the leading prefix.

2. **Which predicate is SARGable (index-friendly)?**
   - A) WHERE LOWER(city) = 'mumbai'
   - B) WHERE unit_price * 1.1 > 200
   - C) WHERE order_date >= '2024-01-01' AND order_date < '2024-02-01'
   - D) WHERE STRFTIME('%Y', order_date) = '2024'
   - *Answer:* C — Leaving order_date bare on the left side lets the query planner seek the index directly.

3. **Which constraint ensures a column never receives negative values at write time?**
   - A) UNIQUE
   - B) CHECK (col >= 0)
   - C) FOREIGN KEY
   - D) DEFAULT 0
   - *Answer:* B — CHECK constraints validate domain predicates whenever rows are inserted or updated.

4. **Which command deletes a table's structure, indexes, and all rows permanently?**
   - A) DELETE FROM tbl;
   - B) TRUNCATE TABLE tbl;
   - C) DROP TABLE tbl;
   - D) ALTER TABLE tbl;
   - *Answer:* C — DROP TABLE removes the entire table definition and its data.
