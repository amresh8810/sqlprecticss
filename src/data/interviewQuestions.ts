import { InterviewQuestion } from './types';

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // 1. SQL Fundamentals
  {
    id: 'iq-01',
    category: 'SQL Fundamentals',
    type: 'Conceptual',
    level: 'Beginner',
    title: 'Logical Query Execution Order',
    prompt: 'In what exact logical order does a SQL engine evaluate the following clauses: SELECT, FROM, WHERE, GROUP BY, HAVING, DISTINCT, ORDER BY, LIMIT?',
    options: [
      'SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> DISTINCT -> ORDER BY -> LIMIT',
      'FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT',
      'FROM -> SELECT -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> DISTINCT -> LIMIT',
      'WHERE -> FROM -> GROUP BY -> SELECT -> HAVING -> ORDER BY -> LIMIT -> DISTINCT'
    ],
    correctOptionIndex: 1,
    answerExplanation:
      'SQL binds source tables in FROM first, filters rows in WHERE, forms groups in GROUP BY, filters groups in HAVING, projects expressions in SELECT, deduplicates in DISTINCT, sorts in ORDER BY, and caps rows in LIMIT.',
    followUpTip: 'Use this to explain why SELECT aliases work in ORDER BY but fail in WHERE.'
  },
  {
    id: 'iq-02',
    category: 'Filtering & Sorting',
    type: 'Debugging',
    level: 'Beginner',
    title: 'Fix Operator Precedence Bug in Order Audit',
    prompt: 'An analyst wrote a query to fetch completed OR shipped orders in 2024 that had a shipping_fee > 0, but cancelled/returned orders are sneaking in! Fix the query against the orders table and return order_id, status, shipping_fee sorted by order_id ASC.',
    codeSnippet: `SELECT order_id, status, shipping_fee
FROM orders
WHERE status = 'completed' OR status = 'shipped'
  AND shipping_fee > 0
ORDER BY order_id ASC;`,
    relevantTables: ['orders'],
    starterSql: `SELECT order_id, status, shipping_fee
FROM orders
WHERE status = 'completed' OR status = 'shipped'
  AND shipping_fee > 0
ORDER BY order_id ASC;`,
    solutionSql: `SELECT order_id, status, shipping_fee
FROM orders
WHERE (status = 'completed' OR status = 'shipped')
  AND shipping_fee > 0
ORDER BY order_id ASC;`,
    orderMatters: true,
    answerExplanation:
      'AND binds tighter than OR. Without parentheses, the database treated it as status = \'completed\' OR (status = \'shipped\' AND shipping_fee > 0), including $0-shipping completed orders!',
    followUpTip: 'Prefer status IN (\'completed\', \'shipped\') to avoid OR precedence bugs altogether.'
  },
  // 3. Aggregate Functions
  {
    id: 'iq-03',
    category: 'Aggregate Functions',
    type: 'Output-Prediction',
    level: 'Beginner',
    title: 'COUNT(*) vs COUNT(col) vs AVG(col) with NULLs',
    prompt: 'A table sample_scores has 4 rows with score values: 100, 80, NULL, 60. What do COUNT(*), COUNT(score), and AVG(score) return respectively?',
    options: [
      '4, 4, 60',
      '4, 3, 80',
      '3, 3, 80',
      '4, 3, 60'
    ],
    correctOptionIndex: 1,
    answerExplanation:
      'COUNT(*) counts all 4 rows; COUNT(score) skips the NULL row and returns 3; AVG(score) divides 240 by 3 non-NULL rows = 80 (not 60!).',
    followUpTip: 'If NULL should count as zero in business KPIs, write AVG(COALESCE(score, 0)).'
  },
  {
    id: 'iq-04',
    category: 'Aggregate Functions',
    type: 'Query-Writing',
    level: 'Intermediate',
    title: 'High-Retention Customers with >= 3 Completed Orders',
    prompt: 'Write a query joining customers and orders to return customer_id, full_name, and completed_count for customers with at least 3 completed orders, sorted by customer_id ASC.',
    relevantTables: ['customers', 'orders'],
    starterSql: `-- Find customers with >= 3 completed orders\n`,
    solutionSql: `SELECT
  c.customer_id,
  c.full_name,
  COUNT(*) AS completed_count
FROM customers AS c
INNER JOIN orders AS o
  ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
GROUP BY c.customer_id, c.full_name
HAVING COUNT(*) >= 3
ORDER BY c.customer_id ASC;`,
    orderMatters: true,
    answerExplanation: 'Filters completed orders in WHERE before grouping by customer_id, full_name and filtering HAVING COUNT(*) >= 3.',
    followUpTip: 'Always group by primary key (customer_id) alongside full_name because two customers share the name Ananya Sharma!'
  },
  // 4. Joins
  {
    id: 'iq-05',
    category: 'Joins',
    type: 'Debugging',
    level: 'Intermediate',
    title: 'Restore Missing Zero-Order Customers in LEFT JOIN',
    prompt: 'This query was meant to return ALL 12 customers with their count of completed orders, including 0 for non-buyers. Right now it only returns 7 rows! Fix it so all 12 customers appear, ordered by completed_orders DESC, customer_id ASC.',
    codeSnippet: `SELECT c.customer_id, c.full_name, COUNT(o.order_id) AS completed_orders
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
GROUP BY c.customer_id, c.full_name
ORDER BY completed_orders DESC, c.customer_id ASC;`,
    relevantTables: ['customers', 'orders'],
    starterSql: `SELECT c.customer_id, c.full_name, COUNT(o.order_id) AS completed_orders
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
GROUP BY c.customer_id, c.full_name
ORDER BY completed_orders DESC, c.customer_id ASC;`,
    solutionSql: `SELECT c.customer_id, c.full_name, COUNT(o.order_id) AS completed_orders
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
  AND o.status = 'completed'
GROUP BY c.customer_id, c.full_name
ORDER BY completed_orders DESC, c.customer_id ASC;`,
    orderMatters: true,
    answerExplanation: 'Moving o.status = \'completed\' from WHERE into the LEFT JOIN ON clause preserves unmatched customers with NULL right columns, and COUNT(o.order_id) safely evaluates to 0 for them.',
    followUpTip: 'Never use COUNT(*) with LEFT JOIN when counting child matches—COUNT(*) counts the preserved NULL row as 1!'
  },
  {
    id: 'iq-06',
    category: 'Joins',
    type: 'Query-Writing',
    level: 'Intermediate',
    title: 'Managers and Direct Report Count (SELF JOIN)',
    prompt: 'Write a query using employees to return manager_id, manager_name, and direct_report_count for every employee who manages at least 1 direct report, sorted by direct_report_count DESC, manager_id ASC.',
    relevantTables: ['employees'],
    starterSql: `-- Self-join employees to count direct reports per manager\n`,
    solutionSql: `SELECT
  m.emp_id AS manager_id,
  m.full_name AS manager_name,
  COUNT(e.emp_id) AS direct_report_count
FROM employees AS m
INNER JOIN employees AS e
  ON e.manager_id = m.emp_id
GROUP BY m.emp_id, m.full_name
ORDER BY direct_report_count DESC, m.emp_id ASC;`,
    orderMatters: true,
    answerExplanation: 'Joins employees as manager (m) to employees as report (e) on e.manager_id = m.emp_id.',
    followUpTip: 'INNER JOIN naturally excludes non-managers here because we only want people with >= 1 direct report.'
  },
  // 5. Subqueries
  {
    id: 'iq-07',
    category: 'Subqueries',
    type: 'Output-Prediction',
    level: 'Intermediate',
    title: 'The Classic NOT IN + NULL Interview Trap',
    prompt: 'What does SELECT COUNT(*) FROM customers WHERE customer_id NOT IN (SELECT referred_by FROM customers); return on our dataset where referred_by contains NULLs?',
    options: ['12', '7', '0', '5'],
    correctOptionIndex: 2,
    answerExplanation: 'Because some customers have referred_by IS NULL, the subquery produces at least one NULL. Any x NOT IN (..., NULL) evaluates to UNKNOWN, returning 0 rows!',
    followUpTip: 'Always rewrite as NOT EXISTS or add WHERE referred_by IS NOT NULL inside the subquery.'
  },
  {
    id: 'iq-08',
    category: 'Subqueries',
    type: 'Query-Writing',
    level: 'Advanced',
    title: 'Second Highest Paid Employee Without Window Functions',
    prompt: 'Using a subquery (without LIMIT/OFFSET or window functions), return the full_name and salary of the employee(s) earning the second-highest salary in employees.',
    relevantTables: ['employees'],
    starterSql: `-- Find second highest salary using subqueries\n`,
    solutionSql: `SELECT full_name, salary
FROM employees
WHERE salary = (
  SELECT MAX(salary)
  FROM employees
  WHERE salary < (SELECT MAX(salary) FROM employees)
);`,
    orderMatters: false,
    answerExplanation: 'The inner subquery finds the max salary ($240k); the middle subquery finds the max below $240k ($165k); the outer query retrieves the matching employee.',
    followUpTip: 'For Nth highest salary in general, DENSE_RANK() is far cleaner and handles ties consistently.'
  },
  // 6. CTEs
  {
    id: 'iq-09',
    category: 'CTEs',
    type: 'Query-Writing',
    level: 'Advanced',
    title: 'Top Customer by Paid Spend per Segment',
    prompt: 'Using CTEs and DENSE_RANK(), find the #1 highest-spending customer in each segment (Consumer, SMB, Enterprise) based on paid payments on completed orders. Return segment, customer_id, full_name, total_paid, ordered by segment ASC.',
    relevantTables: ['customers', 'orders', 'payments'],
    starterSql: `-- Step 1 CTE: total_paid per customer; Step 2 CTE: rank within segment\n`,
    solutionSql: `WITH customer_spend AS (
  SELECT
    c.customer_id,
    c.full_name,
    c.segment,
    ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_paid
  FROM customers AS c
  INNER JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'completed'
  INNER JOIN payments AS p ON o.order_id = p.order_id AND p.payment_status = 'paid'
  GROUP BY c.customer_id, c.full_name, c.segment
),
ranked AS (
  SELECT
    segment,
    customer_id,
    full_name,
    total_paid,
    DENSE_RANK() OVER (PARTITION BY segment ORDER BY total_paid DESC) AS rnk
  FROM customer_spend
)
SELECT segment, customer_id, full_name, total_paid
FROM ranked
WHERE rnk = 1
ORDER BY segment ASC;`,
    orderMatters: true,
    answerExplanation: 'Separating customer aggregation and window ranking into chained CTEs prevents fan-out and keeps grain crystal clear.',
    followUpTip: 'Ask your interviewer whether ties for #1 should both be returned (DENSE_RANK) or broken arbitrarily (ROW_NUMBER).'
  },
  // 7. Window Functions
  {
    id: 'iq-10',
    category: 'Window Functions',
    type: 'Conceptual',
    level: 'Intermediate',
    title: 'ROWS BETWEEN vs RANGE BETWEEN in Running Totals',
    prompt: 'Why can SUM(amount) OVER (ORDER BY order_date) produce surprising "jumped" running totals on dates with multiple orders?',
    options: [
      'SQLite ignores ORDER BY inside SUM() OVER',
      'The default frame when ORDER BY is present is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which bundles all tied order_date rows together',
      'SUM() OVER requires GROUP BY',
      'It sorts descending by default'
    ],
    correctOptionIndex: 1,
    answerExplanation: 'RANGE treats rows with identical ORDER BY keys as peers and sums all of them for each peer row. Specifying ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW calculates a strict row-by-row running total.',
    followUpTip: 'Always add a tie-breaker in ORDER BY plus explicit ROWS BETWEEN for deterministic financial ledgers.'
  },
  {
    id: 'iq-11',
    category: 'Window Functions',
    type: 'Query-Writing',
    level: 'Advanced',
    title: '3-Order Moving Average of Paid Payment Amount',
    prompt: 'For all paid payments ordered by payment_date ASC, payment_id ASC, return payment_id, payment_date, amount, and moving_avg_3 (ROUND of AVG over the current row and 2 preceding rows).',
    relevantTables: ['payments'],
    starterSql: `-- Compute 3-row moving average using ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n`,
    solutionSql: `SELECT
  payment_id,
  payment_date,
  amount,
  ROUND(
    AVG(amount) OVER (
      ORDER BY payment_date ASC, payment_id ASC
      ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ),
    2
  ) AS moving_avg_3
FROM payments
WHERE payment_status = 'paid'
ORDER BY payment_date ASC, payment_id ASC;`,
    orderMatters: true,
    answerExplanation: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW averages up to 3 consecutive rows (1 row at index 1, 2 at index 2, 3 thereafter).',
    followUpTip: 'Mention how rolling windows smooth volatile daily revenue spikes in executive dashboards.'
  },
  // 8. CASE Statements
  {
    id: 'iq-12',
    category: 'CASE Statements',
    type: 'Query-Writing',
    level: 'Intermediate',
    title: 'Segment-Wise Revenue Pivot via Conditional Aggregation',
    prompt: 'Return a single row summarizing total paid revenue (rounded to 2 decimals) split across 3 columns: enterprise_rev, smb_rev, and consumer_rev.',
    relevantTables: ['customers', 'orders', 'payments'],
    starterSql: `-- Pivot customer segment revenue into 3 columns in one row\n`,
    solutionSql: `SELECT
  ROUND(SUM(CASE WHEN c.segment = 'Enterprise' THEN p.amount ELSE 0 END), 2) AS enterprise_rev,
  ROUND(SUM(CASE WHEN c.segment = 'SMB' THEN p.amount ELSE 0 END), 2) AS smb_rev,
  ROUND(SUM(CASE WHEN c.segment = 'Consumer' THEN p.amount ELSE 0 END), 2) AS consumer_rev
FROM customers AS c
INNER JOIN orders AS o ON c.customer_id = o.customer_id
INNER JOIN payments AS p ON o.order_id = p.order_id
WHERE p.payment_status = 'paid';`,
    orderMatters: false,
    answerExplanation: 'Conditional SUM(CASE WHEN ...) cleanly pivots segment categories into side-by-side columns.',
    followUpTip: 'Notice how ELSE 0 ensures columns return 0 instead of NULL if a segment has zero rows.'
  },
  // 9. NULL Handling
  {
    id: 'iq-13',
    category: 'NULL Handling',
    type: 'Conceptual',
    level: 'Beginner',
    title: 'COUNT(NULL) vs COUNT(1) vs COUNT(*)',
    prompt: 'If table T has 5 rows, what does SELECT COUNT(*), COUNT(1), COUNT(NULL) FROM T; return?',
    options: ['5, 1, 0', '5, 5, 0', '5, 5, NULL', '5, 1, NULL'],
    correctOptionIndex: 1,
    answerExplanation: 'COUNT(*) and COUNT(1) both count every row (5) because literal 1 is non-NULL; COUNT(NULL) evaluates NULL on every row and ignores NULLs, returning 0.',
    followUpTip: 'Modern query optimizers treat COUNT(*) and COUNT(1) identically.'
  },
  // 10. Date & String Functions
  {
    id: 'iq-14',
    category: 'Date & String Functions',
    type: 'Query-Writing',
    level: 'Intermediate',
    title: 'Customer Signup Cohorts by Year-Month',
    prompt: 'Group customers by signup_month (STRFTIME(\'%Y-%m\', signup_date)) and count signups per month, ordered chronologically by signup_month ASC.',
    relevantTables: ['customers'],
    starterSql: `-- Group customer signups by YYYY-MM\n`,
    solutionSql: `SELECT
  STRFTIME('%Y-%m', signup_date) AS signup_month,
  COUNT(*) AS new_customers
FROM customers
GROUP BY STRFTIME('%Y-%m', signup_date)
ORDER BY signup_month ASC;`,
    orderMatters: true,
    answerExplanation: 'STRFTIME(\'%Y-%m\', signup_date) truncates ISO dates to YYYY-MM cohort buckets.',
    followUpTip: 'In PostgreSQL or Snowflake, the equivalent is DATE_TRUNC(\'month\', signup_date).'
  },
  // 11. Data Cleaning
  {
    id: 'iq-15',
    category: 'Data Cleaning',
    type: 'Scenario-Based',
    level: 'Advanced',
    title: 'Handling Duplicate Payment Retries & Duplicate Names',
    prompt: 'In our payments table, order 1013 had a failed card payment followed by a successful bank_transfer payment. If an analyst joins orders -> payments without filtering or deduplicating, what two metrics break and how would you harden the pipeline?',
    options: [
      'Nothing breaks because SQLite deduplicates foreign keys automatically',
      'Order count inflates (order 1013 counted twice) and total order shipping_fee / item revenue inflates via fan-out; fix by filtering payment_status = \'paid\' or deduplicating via ROW_NUMBER() per order_id before joining',
      'AVG(amount) becomes negative',
      'GROUP BY throws a primary key violation'
    ],
    correctOptionIndex: 1,
    answerExplanation: 'Joining a 1:N payment attempt log directly to orders duplicates order rows, inflating order counts and any order-level attributes like shipping_fee.',
    followUpTip: 'Always inspect table grain (1 row per order vs 1 row per payment attempt) before joining.'
  },
  // 12. Query Optimization
  {
    id: 'iq-16',
    category: 'Query Optimization',
    type: 'Conceptual',
    level: 'Advanced',
    title: 'Why Leading-Wildcard LIKE and Function-Wrapped WHERE Hurt Performance',
    prompt: 'Why can an index on customers(email) speed up WHERE email LIKE \'ananya%\' but NOT WHERE email LIKE \'%gmail.com\' or WHERE LOWER(email) = \'a@b.com\'?',
    options: [
      'B-Tree indexes sort strings left-to-right; leading % or wrapping the column in LOWER() prevents the engine from seeking a contiguous B-Tree prefix range',
      'SQLite only indexes numeric columns',
      'LIKE never uses indexes under any circumstance',
      'LOWER() deletes the index automatically'
    ],
    correctOptionIndex: 0,
    answerExplanation: 'B-Tree indexes are ordered alphabetically from the first character. A prefix match (\'ananya%\') maps to a contiguous range, whereas \'%gmail.com\' or LOWER(email) requires scanning every index/table entry unless a functional/expression index exists.',
    followUpTip: 'In Postgres/SQLite, you can create an expression index ON customers(LOWER(email)) if case-insensitive lookups are frequent.'
  },
  // 13. Real-World Business Analysis
  {
    id: 'iq-17',
    category: 'Real-World Business Analysis',
    type: 'Query-Writing',
    level: 'Advanced',
    title: 'Referral Program Conversion Rate & Revenue Attribution',
    prompt: 'For customers who referred at least 1 other customer (self-join customers c_ref to customers c_new on c_new.referred_by = c_ref.customer_id), return referrer_id (c_ref.customer_id), referrer_name (c_ref.full_name), and referred_count (COUNT of referred customers), ordered by referred_count DESC, referrer_id ASC.',
    relevantTables: ['customers'],
    starterSql: `-- Self-join customers to measure top referrers\n`,
    solutionSql: `SELECT
  ref.customer_id AS referrer_id,
  ref.full_name AS referrer_name,
  COUNT(new_c.customer_id) AS referred_count
FROM customers AS ref
INNER JOIN customers AS new_c
  ON new_c.referred_by = ref.customer_id
GROUP BY ref.customer_id, ref.full_name
ORDER BY referred_count DESC, ref.customer_id ASC;`,
    orderMatters: true,
    answerExplanation: 'Self-joins customers to aggregate how many downstream signups each referrer generated (Ananya Sharma leads with 3 referrals).',
    followUpTip: 'Next step in an interview: LEFT JOIN orders to calculate referral LTV!'
  },
  {
    id: 'iq-18',
    category: 'Real-World Business Analysis',
    type: 'Scenario-Based',
    level: 'Intermediate',
    title: 'Measuring Product Return Rate Without Distorting Volume',
    prompt: 'A stakeholder asks for the "Top 5 products with the highest return rate". Product X sold 1 unit and had 1 return (100% return rate), while Product Y sold 500 units and had 40 returns (8%). What should a Senior Data Analyst recommend in SQL?',
    options: [
      'Report Product X #1 at 100% with no threshold',
      'Apply a minimum volume threshold in HAVING (e.g., HAVING SUM(quantity) >= 10) or report both return_rate_pct and total_units_returned alongside volume',
      'Replace returns with NULL',
      'Use CROSS JOIN to equalize quantities'
    ],
    correctOptionIndex: 1,
    answerExplanation: 'Small-sample ratios create misleading rankings. Filtering low-volume denominators with HAVING and surfacing absolute volume alongside percentage makes the analysis decision-ready.',
    followUpTip: 'Interviewers love when you proactively mention sample-size bias and denominator thresholds!'
  }
];
