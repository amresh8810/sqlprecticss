# Final SQL Interview Mock Assessment Bank

## 1. [Beginner · SQL Fundamentals · Conceptual] Logical Query Execution Order
In what exact logical order does a SQL engine evaluate the following clauses: SELECT, FROM, WHERE, GROUP BY, HAVING, DISTINCT, ORDER BY, LIMIT?

- **Explanation:** SQL binds source tables in FROM first, filters rows in WHERE, forms groups in GROUP BY, filters groups in HAVING, projects expressions in SELECT, deduplicates in DISTINCT, sorts in ORDER BY, and caps rows in LIMIT.
- **Follow-up Tip:** Use this to explain why SELECT aliases work in ORDER BY but fail in WHERE.

## 2. [Beginner · Filtering & Sorting · Debugging] Fix Operator Precedence Bug in Order Audit
An analyst wrote a query to fetch completed OR shipped orders in 2024 that had a shipping_fee > 0, but cancelled/returned orders are sneaking in! Fix the query against the orders table and return order_id, status, shipping_fee sorted by order_id ASC.

- **Explanation:** AND binds tighter than OR. Without parentheses, the database treated it as status = 'completed' OR (status = 'shipped' AND shipping_fee > 0), including $0-shipping completed orders!
- **Follow-up Tip:** Prefer status IN ('completed', 'shipped') to avoid OR precedence bugs altogether.

## 3. [Beginner · Aggregate Functions · Output-Prediction] COUNT(*) vs COUNT(col) vs AVG(col) with NULLs
A table sample_scores has 4 rows with score values: 100, 80, NULL, 60. What do COUNT(*), COUNT(score), and AVG(score) return respectively?

- **Explanation:** COUNT(*) counts all 4 rows; COUNT(score) skips the NULL row and returns 3; AVG(score) divides 240 by 3 non-NULL rows = 80 (not 60!).
- **Follow-up Tip:** If NULL should count as zero in business KPIs, write AVG(COALESCE(score, 0)).

## 4. [Intermediate · Aggregate Functions · Query-Writing] High-Retention Customers with >= 3 Completed Orders
Write a query joining customers and orders to return customer_id, full_name, and completed_count for customers with at least 3 completed orders, sorted by customer_id ASC.

- **Explanation:** Filters completed orders in WHERE before grouping by customer_id, full_name and filtering HAVING COUNT(*) >= 3.
- **Follow-up Tip:** Always group by primary key (customer_id) alongside full_name because two customers share the name Ananya Sharma!

## 5. [Intermediate · Joins · Debugging] Restore Missing Zero-Order Customers in LEFT JOIN
This query was meant to return ALL 12 customers with their count of completed orders, including 0 for non-buyers. Right now it only returns 7 rows! Fix it so all 12 customers appear, ordered by completed_orders DESC, customer_id ASC.

- **Explanation:** Moving o.status = 'completed' from WHERE into the LEFT JOIN ON clause preserves unmatched customers with NULL right columns, and COUNT(o.order_id) safely evaluates to 0 for them.
- **Follow-up Tip:** Never use COUNT(*) with LEFT JOIN when counting child matches—COUNT(*) counts the preserved NULL row as 1!

## 6. [Intermediate · Joins · Query-Writing] Managers and Direct Report Count (SELF JOIN)
Write a query using employees to return manager_id, manager_name, and direct_report_count for every employee who manages at least 1 direct report, sorted by direct_report_count DESC, manager_id ASC.

- **Explanation:** Joins employees as manager (m) to employees as report (e) on e.manager_id = m.emp_id.
- **Follow-up Tip:** INNER JOIN naturally excludes non-managers here because we only want people with >= 1 direct report.

## 7. [Intermediate · Subqueries · Output-Prediction] The Classic NOT IN + NULL Interview Trap
What does SELECT COUNT(*) FROM customers WHERE customer_id NOT IN (SELECT referred_by FROM customers); return on our dataset where referred_by contains NULLs?

- **Explanation:** Because some customers have referred_by IS NULL, the subquery produces at least one NULL. Any x NOT IN (..., NULL) evaluates to UNKNOWN, returning 0 rows!
- **Follow-up Tip:** Always rewrite as NOT EXISTS or add WHERE referred_by IS NOT NULL inside the subquery.

## 8. [Advanced · Subqueries · Query-Writing] Second Highest Paid Employee Without Window Functions
Using a subquery (without LIMIT/OFFSET or window functions), return the full_name and salary of the employee(s) earning the second-highest salary in employees.

- **Explanation:** The inner subquery finds the max salary ($240k); the middle subquery finds the max below $240k ($165k); the outer query retrieves the matching employee.
- **Follow-up Tip:** For Nth highest salary in general, DENSE_RANK() is far cleaner and handles ties consistently.

## 9. [Advanced · CTEs · Query-Writing] Top Customer by Paid Spend per Segment
Using CTEs and DENSE_RANK(), find the #1 highest-spending customer in each segment (Consumer, SMB, Enterprise) based on paid payments on completed orders. Return segment, customer_id, full_name, total_paid, ordered by segment ASC.

- **Explanation:** Separating customer aggregation and window ranking into chained CTEs prevents fan-out and keeps grain crystal clear.
- **Follow-up Tip:** Ask your interviewer whether ties for #1 should both be returned (DENSE_RANK) or broken arbitrarily (ROW_NUMBER).

## 10. [Intermediate · Window Functions · Conceptual] ROWS BETWEEN vs RANGE BETWEEN in Running Totals
Why can SUM(amount) OVER (ORDER BY order_date) produce surprising "jumped" running totals on dates with multiple orders?

- **Explanation:** RANGE treats rows with identical ORDER BY keys as peers and sums all of them for each peer row. Specifying ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW calculates a strict row-by-row running total.
- **Follow-up Tip:** Always add a tie-breaker in ORDER BY plus explicit ROWS BETWEEN for deterministic financial ledgers.

## 11. [Advanced · Window Functions · Query-Writing] 3-Order Moving Average of Paid Payment Amount
For all paid payments ordered by payment_date ASC, payment_id ASC, return payment_id, payment_date, amount, and moving_avg_3 (ROUND of AVG over the current row and 2 preceding rows).

- **Explanation:** ROWS BETWEEN 2 PRECEDING AND CURRENT ROW averages up to 3 consecutive rows (1 row at index 1, 2 at index 2, 3 thereafter).
- **Follow-up Tip:** Mention how rolling windows smooth volatile daily revenue spikes in executive dashboards.

## 12. [Intermediate · CASE Statements · Query-Writing] Segment-Wise Revenue Pivot via Conditional Aggregation
Return a single row summarizing total paid revenue (rounded to 2 decimals) split across 3 columns: enterprise_rev, smb_rev, and consumer_rev.

- **Explanation:** Conditional SUM(CASE WHEN ...) cleanly pivots segment categories into side-by-side columns.
- **Follow-up Tip:** Notice how ELSE 0 ensures columns return 0 instead of NULL if a segment has zero rows.

## 13. [Beginner · NULL Handling · Conceptual] COUNT(NULL) vs COUNT(1) vs COUNT(*)
If table T has 5 rows, what does SELECT COUNT(*), COUNT(1), COUNT(NULL) FROM T; return?

- **Explanation:** COUNT(*) and COUNT(1) both count every row (5) because literal 1 is non-NULL; COUNT(NULL) evaluates NULL on every row and ignores NULLs, returning 0.
- **Follow-up Tip:** Modern query optimizers treat COUNT(*) and COUNT(1) identically.

## 14. [Intermediate · Date & String Functions · Query-Writing] Customer Signup Cohorts by Year-Month
Group customers by signup_month (STRFTIME('%Y-%m', signup_date)) and count signups per month, ordered chronologically by signup_month ASC.

- **Explanation:** STRFTIME('%Y-%m', signup_date) truncates ISO dates to YYYY-MM cohort buckets.
- **Follow-up Tip:** In PostgreSQL or Snowflake, the equivalent is DATE_TRUNC('month', signup_date).

## 15. [Advanced · Data Cleaning · Scenario-Based] Handling Duplicate Payment Retries & Duplicate Names
In our payments table, order 1013 had a failed card payment followed by a successful bank_transfer payment. If an analyst joins orders -> payments without filtering or deduplicating, what two metrics break and how would you harden the pipeline?

- **Explanation:** Joining a 1:N payment attempt log directly to orders duplicates order rows, inflating order counts and any order-level attributes like shipping_fee.
- **Follow-up Tip:** Always inspect table grain (1 row per order vs 1 row per payment attempt) before joining.

## 16. [Advanced · Query Optimization · Conceptual] Why Leading-Wildcard LIKE and Function-Wrapped WHERE Hurt Performance
Why can an index on customers(email) speed up WHERE email LIKE 'ananya%' but NOT WHERE email LIKE '%gmail.com' or WHERE LOWER(email) = 'a@b.com'?

- **Explanation:** B-Tree indexes are ordered alphabetically from the first character. A prefix match ('ananya%') maps to a contiguous range, whereas '%gmail.com' or LOWER(email) requires scanning every index/table entry unless a functional/expression index exists.
- **Follow-up Tip:** In Postgres/SQLite, you can create an expression index ON customers(LOWER(email)) if case-insensitive lookups are frequent.

## 17. [Advanced · Real-World Business Analysis · Query-Writing] Referral Program Conversion Rate & Revenue Attribution
For customers who referred at least 1 other customer (self-join customers c_ref to customers c_new on c_new.referred_by = c_ref.customer_id), return referrer_id (c_ref.customer_id), referrer_name (c_ref.full_name), and referred_count (COUNT of referred customers), ordered by referred_count DESC, referrer_id ASC.

- **Explanation:** Self-joins customers to aggregate how many downstream signups each referrer generated (Ananya Sharma leads with 3 referrals).
- **Follow-up Tip:** Next step in an interview: LEFT JOIN orders to calculate referral LTV!

## 18. [Intermediate · Real-World Business Analysis · Scenario-Based] Measuring Product Return Rate Without Distorting Volume
A stakeholder asks for the "Top 5 products with the highest return rate". Product X sold 1 unit and had 1 return (100% return rate), while Product Y sold 500 units and had 40 returns (8%). What should a Senior Data Analyst recommend in SQL?

- **Explanation:** Small-sample ratios create misleading rankings. Filtering low-volume denominators with HAVING and surfacing absolute volume alongside percentage makes the analysis decision-ready.
- **Follow-up Tip:** Interviewers love when you proactively mention sample-size bias and denominator thresholds!
