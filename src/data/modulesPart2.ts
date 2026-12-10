import { CurriculumModule } from './types';

export const MODULES_PART_2: CurriculumModule[] = [
  {
    id: 'mod-06-subqueries-sets',
    number: 6,
    title: 'Subqueries & Set Operations',
    subtitle: 'Scalar, derived & correlated subqueries, EXISTS vs IN, UNION/UNION ALL, INTERSECT, EXCEPT',
    track: 'Core Foundation',
    estimatedMinutes: 50,
    prerequisites: ['mod-05-joins'],
    subtopics: [
      'Scalar subqueries in SELECT and WHERE',
      'Derived tables (subqueries in FROM)',
      'Correlated subqueries vs non-correlated subqueries',
      'EXISTS / NOT EXISTS vs IN / NOT IN (NULL safety)',
      'UNION vs UNION ALL, INTERSECT, and EXCEPT'
    ],
    conceptExplanation: {
      overview:
        'Subqueries nest one query inside another to compute dynamic thresholds (like company average salary) or row-wise checks, while Set Operations stack query results vertically to combine, intersect, or subtract cohorts.',
      whyItExists:
        'You cannot write WHERE salary > AVG(salary) directly because WHERE runs before aggregates. Subqueries let SQL compute AVG(salary) first and feed that threshold into the outer query.',
      realWorldAnalyticsUse:
        'Finding products priced above their category average (correlated subquery), safely checking customers without orders using NOT EXISTS, or combining web/mobile event tables with UNION ALL.',
      interviewImportance:
        'Interviewers routinely ask: "Why is NOT EXISTS safer than NOT IN?", "When do you prefer UNION ALL over UNION?", and "Find employees earning more than their department average."'
    },
    syntax: {
      standardSyntax: `-- Scalar & Correlated Subquery
SELECT full_name, salary
FROM employees e
WHERE salary > (
  SELECT AVG(salary)
  FROM employees e2
  WHERE e2.dept_id = e.dept_id
);

-- Set Operations
SELECT customer_id FROM customers WHERE country = 'India'
EXCEPT
SELECT customer_id FROM orders WHERE status = 'completed';`,
      components: [
        { part: 'Scalar Subquery', meaning: 'Returns a single value (1 row, 1 column) usable inside WHERE or SELECT.' },
        { part: 'Correlated Subquery', meaning: 'References a column from the outer query and evaluates per outer row.' },
        { part: 'EXISTS (subquery)', meaning: 'Short-circuits to TRUE as soon as the inner query finds 1 matching row.' },
        { part: 'UNION ALL vs UNION', meaning: 'UNION ALL stacks rows fast without deduplicating; UNION removes duplicates via a sort/hash.' },
        { part: 'INTERSECT / EXCEPT', meaning: 'Returns rows common to both queries (INTERSECT) or in the first query only (EXCEPT).' }
      ],
      rulesAndRestrictions: [
        'All branches of UNION / INTERSECT / EXCEPT must return the exact same number of columns with compatible types.',
        'ORDER BY and LIMIT apply only at the very end of a set operation.',
        'NOT IN returns 0 rows if the subquery ever produces a single NULL; NOT EXISTS handles NULLs safely.'
      ]
    },
    examples: [
      {
        id: 'm6-ex1',
        level: 'Beginner',
        title: 'Products Priced Above Overall Catalog Average',
        businessQuestion: 'Which active products cost more than the average unit price of all active products?',
        query: `SELECT
  product_name,
  unit_price,
  ROUND((SELECT AVG(unit_price) FROM products WHERE is_active = 1), 2) AS catalog_avg
FROM products
WHERE is_active = 1
  AND unit_price > (SELECT AVG(unit_price) FROM products WHERE is_active = 1)
ORDER BY unit_price DESC;`,
        lineByLine: [
          { line: '(SELECT AVG(unit_price) FROM products WHERE is_active = 1)', explanation: 'Scalar subquery computing the benchmark average once.' },
          { line: 'WHERE is_active = 1 AND unit_price > (...)', explanation: 'Compares each active SKU against the dynamic average.' }
        ],
        expectedOutputSummary: '4 premium SKUs above the ~$200.11 active catalog average (Monitor, Chair, Standing Desk, Headphones).',
        whyItWorks: 'Scalar subqueries turn dynamic aggregates into reusable thresholds inside WHERE.'
      },
      {
        id: 'm6-ex2',
        level: 'Intermediate',
        title: 'Correlated Subquery: Above Department Average Earners',
        businessQuestion: 'Find employees who earn strictly more than the average salary of their own department.',
        query: `SELECT
  e.emp_id,
  e.full_name,
  e.dept_id,
  e.salary
FROM employees AS e
WHERE e.salary > (
  SELECT AVG(e2.salary)
  FROM employees AS e2
  WHERE e2.dept_id = e.dept_id
)
ORDER BY e.dept_id ASC, e.salary DESC;`,
        lineByLine: [
          { line: 'WHERE e2.dept_id = e.dept_id', explanation: 'Correlates the inner average to the outer employee\'s department.' },
          { line: 'e.salary > (...)', explanation: 'Retains only employees outperforming their department mean.' }
        ],
        expectedOutputSummary: '3 employees: Priya Nair & Sneha Iyer in Sales, Rohan Kulkarni in Analytics.',
        whyItWorks: 'Departments with 1 employee (Executive, Operations, Customer Success) equal their own average, so > excludes them.'
      },
      {
        id: 'm6-ex3',
        level: 'Advanced',
        title: 'Set Difference with EXCEPT: Signups Without Paid Payments',
        businessQuestion: 'Identify customer IDs who exist in customers EXCEPT those who have at least one paid payment.',
        query: `SELECT customer_id FROM customers
EXCEPT
SELECT DISTINCT o.customer_id
FROM orders AS o
INNER JOIN payments AS p
  ON o.order_id = p.order_id
WHERE p.payment_status = 'paid'
ORDER BY customer_id ASC;`,
        lineByLine: [
          { line: 'SELECT customer_id FROM customers', explanation: 'Full universe of registered customer IDs (1..12).' },
          { line: 'EXCEPT', explanation: 'Subtracts all customer IDs returned by the second query.' },
          { line: 'WHERE p.payment_status = \'paid\'', explanation: 'Excludes refunded/failed-only attempts so unpaid accounts remain.' }
        ],
        expectedOutputSummary: '3 customer IDs: 4? Wait—customer 4 paid order 1016! Returns customer 10 (no orders) and customer 12 (no orders).',
        whyItWorks: 'EXCEPT cleanly expresses A minus B without needing outer join NULL filters.'
      }
    ],
    commonMistakes: [
      {
        title: 'Using NOT IN on a nullable column subquery',
        category: 'Logical',
        wrongSql: `SELECT full_name FROM employees
WHERE emp_id NOT IN (SELECT manager_id FROM employees);`,
        whyWrong: 'Aarav Mehta has manager_id = NULL, so the subquery returns a NULL; emp_id NOT IN (..., NULL) evaluates to UNKNOWN for every row, returning 0 employees!',
        fixedSql: `SELECT e.full_name FROM employees e
WHERE NOT EXISTS (
  SELECT 1 FROM employees sub WHERE sub.manager_id = e.emp_id
);`,
        howToIdentify: 'Never use NOT IN (SELECT nullable_col ...). Always use NOT EXISTS or filter WHERE nullable_col IS NOT NULL inside the subquery.'
      },
      {
        title: 'Using UNION when UNION ALL is intended',
        category: 'Performance',
        wrongSql: `SELECT order_id, 'completed' AS bucket FROM orders WHERE status = 'completed'
UNION
SELECT order_id, 'shipped' AS bucket FROM orders WHERE status = 'shipped';`,
        whyWrong: 'The buckets are already disjoint, yet UNION forces an expensive sort/distinct pass across all rows.',
        fixedSql: `SELECT order_id, 'completed' AS bucket FROM orders WHERE status = 'completed'
UNION ALL
SELECT order_id, 'shipped' AS bucket FROM orders WHERE status = 'shipped';`,
        howToIdentify: 'Default to UNION ALL unless duplicate removal across combined result sets is explicitly required.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'Use EXISTS / NOT EXISTS instead of IN / NOT IN when NULLs may appear.',
        'UNION removes duplicates (slower); UNION ALL keeps all rows (faster).',
        'Correlated subqueries reference an alias from the outer query.'
      ],
      syntaxToRemember: `WHERE NOT EXISTS (
  SELECT 1 FROM child c WHERE c.parent_id = p.id
)`,
      interviewQuestions: [
        {
          question: 'Why does NOT IN fail when the subquery contains NULL, while NOT EXISTS succeeds?',
          conciseAnswer: 'NOT IN translates to x != a AND x != NULL, which is always UNKNOWN; NOT EXISTS checks row existence (TRUE/FALSE) regardless of NULL values.'
        },
        {
          question: 'When should you use UNION ALL instead of UNION?',
          conciseAnswer: 'Whenever duplicates are impossible or should be preserved, because UNION ALL avoids the overhead of sorting/hashing to deduplicate.'
        }
      ],
      memoryTrick: 'EXISTS = boolean existence check (never breaks on NULLs); UNION ALL = "All rows, fast".'
    },
    exercises: [
      {
        id: 'm6-ex-b',
        moduleId: 'mod-06-subqueries-sets',
        level: 'Beginner',
        title: 'Employees Earning Above Company Average',
        problemStatement: 'Return full_name, role, and salary of all employees whose salary is strictly greater than the overall company average salary, sorted by salary DESC.',
        businessContext: 'Compensation distribution check against company mean.',
        relevantTables: ['employees'],
        expectedOutputDescription: 'Employees with salary > AVG(salary) ordered by salary DESC.',
        starterSql: `-- Compare salary to scalar subquery (SELECT AVG(salary) FROM employees)\n`,
        hints: [
          'Place (SELECT AVG(salary) FROM employees) inside WHERE salary > ...',
          'Order by salary DESC.'
        ],
        solutionSql: `SELECT full_name, role, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;`,
        solutionExplanation: 'Computes the overall average salary ($121,500) in a scalar subquery and filters rows exceeding it.',
        orderMatters: true
      },
      {
        id: 'm6-ex-i',
        moduleId: 'mod-06-subqueries-sets',
        level: 'Intermediate',
        title: 'Individual Contributors (Non-Managers via NOT EXISTS)',
        problemStatement: 'Find emp_id, full_name, and role of every employee who does NOT manage anyone else, using NOT EXISTS. Sort by emp_id ASC.',
        businessContext: 'HR wants a list of individual contributors with zero direct reports (without falling into the manager_id NULL trap!).',
        relevantTables: ['employees'],
        expectedOutputDescription: '6 employees who are not listed as manager_id for any employee.',
        starterSql: `-- Use NOT EXISTS to avoid the NULL trap in manager_id\n`,
        hints: [
          'Check NOT EXISTS (SELECT 1 FROM employees sub WHERE sub.manager_id = e.emp_id).',
          'Sort by e.emp_id ASC.'
        ],
        solutionSql: `SELECT e.emp_id, e.full_name, e.role
FROM employees AS e
WHERE NOT EXISTS (
  SELECT 1
  FROM employees AS sub
  WHERE sub.manager_id = e.emp_id
)
ORDER BY e.emp_id ASC;`,
        solutionExplanation: 'NOT EXISTS safely tests whether any employee points to e.emp_id as their manager.',
        orderMatters: true
      },
      {
        id: 'm6-ex-a',
        moduleId: 'mod-06-subqueries-sets',
        level: 'Advanced',
        title: 'Products Priced Above Their Category Average',
        problemStatement: 'Find product_id, product_name, category_id, and unit_price for products whose unit_price is strictly higher than the average unit_price of products in their same category_id. Order by category_id ASC, unit_price DESC.',
        businessContext: 'Category managers want to flag premium-priced SKUs within each category.',
        relevantTables: ['products'],
        expectedOutputDescription: 'Products exceeding their own category\'s average unit_price.',
        starterSql: `-- Write a correlated subquery referencing p.category_id\n`,
        hints: [
          'Alias outer products as p and inner products as p2.',
          'Correlate with WHERE p2.category_id = p.category_id.'
        ],
        solutionSql: `SELECT p.product_id, p.product_name, p.category_id, p.unit_price
FROM products AS p
WHERE p.unit_price > (
  SELECT AVG(p2.unit_price)
  FROM products AS p2
  WHERE p2.category_id = p.category_id
)
ORDER BY p.category_id ASC, p.unit_price DESC;`,
        solutionExplanation: 'Evaluates category-level average per product via correlated subquery.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm6-q1',
        question: 'Which statement about EXISTS is TRUE?',
        options: [
          'EXISTS requires the inner query to return exactly 1 column of integers',
          'EXISTS stops scanning as soon as one matching row is found',
          'EXISTS fails if the inner table contains NULLs',
          'EXISTS cannot be correlated with the outer query'
        ],
        correctIndex: 1,
        explanation: 'EXISTS performs a semi-join that short-circuits on the first matching row.'
      },
      {
        id: 'm6-q2',
        question: 'What is the output of SELECT 1 UNION ALL SELECT 1?',
        options: ['One row (1)', 'Two rows (1, 1)', 'Error', 'NULL'],
        correctIndex: 1,
        explanation: 'UNION ALL preserves duplicate rows across combined queries.'
      },
      {
        id: 'm6-q3',
        question: 'Which set operator returns rows present in Query A AND also in Query B?',
        options: ['UNION', 'EXCEPT', 'INTERSECT', 'CROSS JOIN'],
        correctIndex: 2,
        explanation: 'INTERSECT returns the set intersection of both queries.'
      },
      {
        id: 'm6-q4',
        question: 'Can an ORDER BY clause appear inside the first branch of a UNION query before the UNION keyword?',
        options: [
          'Yes, always',
          'No, ORDER BY belongs once at the end of the combined set operation (unless wrapped in a subquery)',
          'Only with LIMIT',
          'Only in INTERSECT'
        ],
        correctIndex: 1,
        explanation: 'Standard SQL restricts ORDER BY to the final combined result of set operations.'
      }
    ]
  },
  {
    id: 'mod-07-ctes-views',
    number: 7,
    title: 'Common Table Expressions (CTEs) & Views',
    subtitle: 'WITH clauses, chained multi-step pipelines, WITH RECURSIVE hierarchies, and reusable Views',
    track: 'Core Foundation',
    estimatedMinutes: 50,
    prerequisites: ['mod-06-subqueries-sets'],
    subtopics: [
      'Single WITH CTE syntax and readability',
      'Chained CTEs (building step-by-step analytics pipelines)',
      'Recursive CTEs (WITH RECURSIVE) for org charts & date series',
      'CREATE VIEW / DROP VIEW for virtual reusable tables',
      'CTEs vs Subqueries vs Views'
    ],
    conceptExplanation: {
      overview:
        'A Common Table Expression (CTE) defines a temporary named result set scoped to a single query using the WITH keyword. Instead of nesting three layers of unreadable subqueries inside FROM, CTEs read top-to-bottom like clean data pipeline steps. Views persist a named SELECT definition in the database schema for reuse.',
      whyItExists:
        'Analytical SQL often requires multi-grain transformations: first compute order totals, then aggregate by customer, then compare against segment benchmarks. CTEs make each grain explicit, testable, and self-documenting.',
      realWorldAnalyticsUse:
        'Building multi-stage funnel reports, generating contiguous monthly date spines with WITH RECURSIVE so zero-sale months do not vanish from charts, and exposing clean reporting layers via Views.',
      interviewImportance:
        'Senior analytics interviews expect CTEs as the default way to structure complex queries—and recursive CTEs appear frequently for org-chart depth or filling missing calendar dates.'
    },
    syntax: {
      standardSyntax: `WITH step_one AS (
  SELECT ...
  FROM ...
),
step_two AS (
  SELECT ...
  FROM step_one
)
SELECT * FROM step_two;

-- Recursive CTE structure
WITH RECURSIVE series(n) AS (
  SELECT 1                -- Anchor member
  UNION ALL
  SELECT n + 1 FROM series WHERE n < 12 -- Recursive member + termination!
)
SELECT * FROM series;`,
      components: [
        { part: 'WITH cte_name AS (...)', meaning: 'Defines a temporary named query block available to subsequent CTEs and the main SELECT.' },
        { part: 'Chained CTEs', meaning: 'Comma-separated CTEs where later CTEs query earlier ones.' },
        { part: 'WITH RECURSIVE', meaning: 'Combines an anchor query with a self-referencing recursive step bounded by a WHERE stop condition.' },
        { part: 'CREATE VIEW name AS', meaning: 'Saves a virtual table definition in the database metadata.' }
      ],
      rulesAndRestrictions: [
        'Never repeat the WITH keyword when chaining multiple CTEs—separate them with commas.',
        'Always include a termination condition (e.g., WHERE n < 12) in recursive CTEs to avoid infinite loops.',
        'Views store query logic, not physical data (unlike materialized views in Postgres/Snowflake).'
      ]
    },
    examples: [
      {
        id: 'm7-ex1',
        level: 'Beginner',
        title: 'Clean Order Totals with a Single CTE',
        businessQuestion: 'Compute net order revenue (after discount_pct, excluding cancelled/returned) and return top 5 orders.',
        query: `WITH order_net AS (
  SELECT
    o.order_id,
    o.customer_id,
    o.order_date,
    ROUND(
      SUM(oi.quantity * oi.unit_price) * (1.0 - COALESCE(o.discount_pct, 0) / 100.0),
      2
    ) AS net_items_total
  FROM orders AS o
  INNER JOIN order_items AS oi ON o.order_id = oi.order_id
  WHERE o.status IN ('completed', 'shipped')
  GROUP BY o.order_id, o.customer_id, o.order_date, o.discount_pct
)
SELECT *
FROM order_net
ORDER BY net_items_total DESC
LIMIT 5;`,
        lineByLine: [
          { line: 'WITH order_net AS (...)', explanation: 'Encapsulates the line-item aggregation and discount math at the order grain.' },
          { line: 'SELECT * FROM order_net ORDER BY net_items_total DESC LIMIT 5;', explanation: 'Queries the clean intermediate result.' }
        ],
        expectedOutputSummary: 'Top 5 orders led by order 1014 (~$1,505.12) and order 1008 (~$1,467.75).',
        whyItWorks: 'Separating grain computation into a CTE prevents repeating the SUM/discount formula in outer clauses.'
      },
      {
        id: 'm7-ex2',
        level: 'Intermediate',
        title: 'Chained CTEs: Segment Average vs Customer Spend',
        businessQuestion: 'Compare each customer\'s completed spend against their segment\'s average customer spend.',
        query: `WITH customer_spend AS (
  SELECT
    c.customer_id,
    c.full_name,
    c.segment,
    ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_spent
  FROM customers AS c
  LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'completed'
  LEFT JOIN payments AS p ON o.order_id = p.order_id AND p.payment_status = 'paid'
  GROUP BY c.customer_id, c.full_name, c.segment
),
segment_avg AS (
  SELECT
    segment,
    ROUND(AVG(total_spent), 2) AS avg_segment_spend
  FROM customer_spend
  GROUP BY segment
)
SELECT
  cs.full_name,
  cs.segment,
  cs.total_spent,
  sa.avg_segment_spend,
  ROUND(cs.total_spent - sa.avg_segment_spend, 2) AS diff_from_segment_avg
FROM customer_spend AS cs
INNER JOIN segment_avg AS sa ON cs.segment = sa.segment
ORDER BY cs.segment ASC, cs.total_spent DESC;`,
        lineByLine: [
          { line: 'customer_spend AS (...)', explanation: 'Stage 1 establishes one row per customer.' },
          { line: 'segment_avg AS (...)', explanation: 'Stage 2 aggregates Stage 1 by segment.' },
          { line: 'Final SELECT joining cs and sa', explanation: 'Compares individual customers cleanly against their peer benchmark.' }
        ],
        expectedOutputSummary: 'All 12 customers with exact positive/negative variance from their segment mean.',
        whyItWorks: 'Chaining two CTEs guarantees that zero-spend customers are included in the segment denominator.'
      },
      {
        id: 'm7-ex3',
        level: 'Advanced',
        title: 'Recursive CTE: Org Chart Hierarchy & Reporting Depth',
        businessQuestion: 'Build the full company reporting tree starting from the CEO, showing each employee\'s reporting depth (level 0 = CEO) and reporting path.',
        query: `WITH RECURSIVE org_tree AS (
  SELECT
    emp_id,
    full_name,
    role,
    manager_id,
    0 AS depth,
    full_name AS chain
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT
    e.emp_id,
    e.full_name,
    e.role,
    e.manager_id,
    ot.depth + 1,
    ot.chain || ' -> ' || e.full_name
  FROM employees AS e
  INNER JOIN org_tree AS ot ON e.manager_id = ot.emp_id
)
SELECT emp_id, full_name, role, depth, chain
FROM org_tree
ORDER BY depth ASC, emp_id ASC;`,
        lineByLine: [
          { line: 'WHERE manager_id IS NULL', explanation: 'Anchor query selects the CEO at depth 0.' },
          { line: 'INNER JOIN org_tree AS ot ON e.manager_id = ot.emp_id', explanation: 'Recursive step walks down one management level per iteration.' },
          { line: 'ot.chain || \' -> \' || e.full_name', explanation: 'Concatenates the full leadership path.' }
        ],
        expectedOutputSummary: 'All 10 employees across depths 0, 1, and 2 with readable paths like "Aarav Mehta -> Priya Nair -> Sneha Iyer".',
        whyItWorks: 'Each iteration finds direct reports of the prior level until no more children match the join.'
      }
    ],
    commonMistakes: [
      {
        title: 'Writing WITH twice when chaining CTEs',
        category: 'Syntax',
        wrongSql: `WITH a AS (SELECT * FROM orders)
WITH b AS (SELECT * FROM a)
SELECT * FROM b;`,
        whyWrong: 'SQL only allows one WITH keyword per query block; subsequent CTEs must be separated by commas.',
        fixedSql: `WITH a AS (SELECT * FROM orders),
b AS (SELECT * FROM a)
SELECT * FROM b;`,
        howToIdentify: 'Check for syntax errors near the second WITH keyword.'
      },
      {
        title: 'Omitting a stop condition in WITH RECURSIVE',
        category: 'Logical',
        wrongSql: `WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums
)
SELECT * FROM nums;`,
        whyWrong: 'Creates an infinite recursive loop that hangs or hits the recursion limit.',
        fixedSql: `WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 10
)
SELECT * FROM nums;`,
        howToIdentify: 'Always verify the recursive branch has a WHERE termination predicate or finite graph traversal.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'CTEs improve modularity, readability, and multi-grain analytics.',
        'Chain multiple CTEs with commas, never repeat WITH.',
        'WITH RECURSIVE requires Anchor + UNION ALL + Recursive Step + Stop Condition.'
      ],
      syntaxToRemember: `WITH cte1 AS (...),
cte2 AS (SELECT ... FROM cte1)
SELECT * FROM cte2;`,
      interviewQuestions: [
        {
          question: 'What is the difference between a CTE and a View?',
          conciseAnswer: 'A CTE exists only for the execution of a single query, whereas a View is stored persistently in the database catalog for reuse across queries.'
        },
        {
          question: 'Name two classic Data Analyst use cases for WITH RECURSIVE.',
          conciseAnswer: '1) Traversing hierarchical trees (org charts, nested categories), and 2) Generating a continuous calendar/date spine to fill gaps in sparse time-series data.'
        }
      ],
      memoryTrick: 'CTE = "Clean Temporary Expression" scoped to one query; View = saved virtual table.'
    },
    exercises: [
      {
        id: 'm7-ex-b',
        moduleId: 'mod-07-ctes-views',
        level: 'Beginner',
        title: 'Department Payroll Benchmark via CTE',
        problemStatement: 'Using a CTE named dept_payroll that computes dept_id and total_payroll from employees, join it with departments to return dept_name, annual_budget, total_payroll, and budget_remaining (annual_budget - total_payroll), sorted by budget_remaining DESC.',
        businessContext: 'Finance wants to see how much departmental budget remains after annual salaries.',
        relevantTables: ['employees', 'departments'],
        expectedOutputDescription: '5 departments with dept_name, annual_budget, total_payroll, budget_remaining.',
        starterSql: `-- Define WITH dept_payroll AS (...) then join departments\n`,
        hints: [
          'Aggregate SUM(salary) by dept_id inside the CTE.',
          'Join departments d ON d.dept_id = dp.dept_id.'
        ],
        solutionSql: `WITH dept_payroll AS (
  SELECT dept_id, SUM(salary) AS total_payroll
  FROM employees
  GROUP BY dept_id
)
SELECT
  d.dept_name,
  d.annual_budget,
  dp.total_payroll,
  d.annual_budget - dp.total_payroll AS budget_remaining
FROM departments AS d
INNER JOIN dept_payroll AS dp
  ON d.dept_id = dp.dept_id
ORDER BY budget_remaining DESC;`,
        solutionExplanation: 'Isolates payroll aggregation in a CTE before joining to department budgets.',
        orderMatters: true
      },
      {
        id: 'm7-ex-i',
        moduleId: 'mod-07-ctes-views',
        level: 'Intermediate',
        title: 'Chained CTEs: High-Value Customers Above Overall Average LTV',
        problemStatement: 'Using chained CTEs: (1) compute total_paid per customer across paid payments on completed orders (including 0 for customers with none), then (2) return customer_id, full_name, and total_paid for customers whose total_paid exceeds the average customer total_paid. Order by total_paid DESC.',
        businessContext: 'CRM targeting for VIP loyalty tier invitations.',
        relevantTables: ['customers', 'orders', 'payments'],
        expectedOutputDescription: 'Customers spending above the 12-customer mean LTV, sorted by total_paid DESC.',
        starterSql: `-- Chain customer_ltv and avg_ltv CTEs\n`,
        hints: [
          'First CTE: LEFT JOIN customers -> orders (completed) -> payments (paid).',
          'Filter outer SELECT WHERE total_paid > (SELECT AVG(total_paid) FROM customer_ltv).'
        ],
        solutionSql: `WITH customer_ltv AS (
  SELECT
    c.customer_id,
    c.full_name,
    ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_paid
  FROM customers AS c
  LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'completed'
  LEFT JOIN payments AS p ON o.order_id = p.order_id AND p.payment_status = 'paid'
  GROUP BY c.customer_id, c.full_name
)
SELECT customer_id, full_name, total_paid
FROM customer_ltv
WHERE total_paid > (SELECT AVG(total_paid) FROM customer_ltv)
ORDER BY total_paid DESC;`,
        solutionExplanation: 'Uses the customer_ltv CTE both as the source table and to compute the mean LTV benchmark.',
        orderMatters: true
      },
      {
        id: 'm7-ex-a',
        moduleId: 'mod-07-ctes-views',
        level: 'Advanced',
        title: 'Recursive Calendar Spine for All 12 Months of 2024',
        problemStatement: 'Use WITH RECURSIVE to generate all 12 months of 2024 (\'2024-01\' through \'2024-12\'), then LEFT JOIN completed orders by SUBSTR(order_date, 1, 7) to return order_month and completed_order_count (0 if none), ordered chronologically.',
        businessContext: 'Executive dashboards must show zero-activity months instead of skipping gaps on time-series charts.',
        relevantTables: ['orders'],
        expectedOutputDescription: '12 rows from 2024-01 to 2024-12 with exact completed order counts.',
        starterSql: `-- Generate month numbers 1..12 recursively, format YYYY-MM, and LEFT JOIN orders\n`,
        hints: [
          'Anchor SELECT 1 AS m UNION ALL SELECT m + 1 FROM months WHERE m < 12.',
          "Format month as '2024-' || PRINTF('%02d', m) (or CASE WHEN m < 10 THEN '0' || m ELSE CAST(m AS TEXT) END)."
        ],
        solutionSql: `WITH RECURSIVE months(m) AS (
  SELECT 1
  UNION ALL
  SELECT m + 1 FROM months WHERE m < 12
),
month_spine AS (
  SELECT '2024-' || PRINTF('%02d', m) AS order_month
  FROM months
)
SELECT
  ms.order_month,
  COUNT(o.order_id) AS completed_order_count
FROM month_spine AS ms
LEFT JOIN orders AS o
  ON SUBSTR(o.order_date, 1, 7) = ms.order_month
  AND o.status = 'completed'
GROUP BY ms.order_month
ORDER BY ms.order_month ASC;`,
        solutionExplanation: 'Generates a guaranteed 12-month spine with WITH RECURSIVE and preserves empty months via LEFT JOIN.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm7-q1',
        question: 'How do you define two sequential CTEs named first_cte and second_cte?',
        options: [
          'WITH first_cte AS (...) WITH second_cte AS (...)',
          'WITH first_cte AS (...), second_cte AS (...)',
          'CTE first_cte AS (...); CTE second_cte AS (...);',
          'WITH first_cte AS (...) AND second_cte AS (...)'
        ],
        correctIndex: 1,
        explanation: 'Separate chained CTEs with a comma under a single WITH keyword.'
      },
      {
        id: 'm7-q2',
        question: 'Which two parts MUST a WITH RECURSIVE CTE contain?',
        options: [
          'A VIEW and an INDEX',
          'An anchor member and a recursive member joined by UNION ALL (or UNION) with a termination condition',
          'Two CROSS JOINs',
          'A window frame and PARTITION BY'
        ],
        correctIndex: 1,
        explanation: 'Recursive CTEs initialize with an anchor query and iterate using a self-referencing query until termination.'
      },
      {
        id: 'm7-q3',
        question: 'Does a standard SQL VIEW store a copy of table rows on disk?',
        options: [
          'Yes, always',
          'No—a standard View stores only the SQL definition and runs dynamically when queried',
          'Yes, for 24 hours',
          'Only if it uses GROUP BY'
        ],
        correctIndex: 1,
        explanation: 'Standard views are virtual tables; materialized views (where supported) store physical snapshots.'
      },
      {
        id: 'm7-q4',
        question: 'Why are CTEs preferred over deeply nested derived tables in analytics?',
        options: [
          'CTEs automatically create primary keys',
          'CTEs organize multi-grain logic top-to-bottom cleanly and allow referencing earlier steps',
          'CTEs bypass WHERE validation',
          'Subqueries cannot use GROUP BY'
        ],
        correctIndex: 1,
        explanation: 'CTEs express data transformations sequentially and are vastly easier to debug and review.'
      }
    ]
  },
  {
    id: 'mod-08-window-functions',
    number: 8,
    title: 'Window Functions for Analytics',
    subtitle: 'OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, running totals & moving averages',
    track: 'Core Foundation',
    estimatedMinutes: 60,
    prerequisites: ['mod-07-ctes-views'],
    subtopics: [
      'Window anatomy: OVER (PARTITION BY ... ORDER BY ...)',
      'Ranking functions: ROW_NUMBER vs RANK vs DENSE_RANK',
      'Value navigation: LAG, LEAD, FIRST_VALUE, LAST_VALUE',
      'Running totals & rolling moving averages (ROWS BETWEEN)',
      'NTILE(n) quartiles & top-N per group pattern'
    ],
    conceptExplanation: {
      overview:
        'Window functions perform calculations across a set of table rows related to the current row—WITHOUT collapsing rows into a single summary row like GROUP BY does. You keep full row detail while adding rank, previous-order comparison, or cumulative revenue alongside it.',
      whyItExists:
        'Before window functions, tasks like "Top 2 earners per department", "Month-over-month revenue growth", and "7-day moving average" required clumsy self-joins or correlated subqueries. Window functions solve them cleanly in one readable pass.',
      realWorldAnalyticsUse:
        'Top-N per category, MoM / YoY growth via LAG, customer order sequence numbering, retention/time-between-orders calculation, and cumulative revenue pacing.',
      interviewImportance:
        'Window functions are the #1 differentiator between junior and senior Data Analyst / Data Scientist SQL interviews. Expect ROW_NUMBER vs RANK vs DENSE_RANK, LAG/LEAD, running totals, and top-N-per-group using a CTE + QUALIFY/WHERE.'
    },
    syntax: {
      standardSyntax: `SELECT
  col1,
  metric,
  ROW_NUMBER() OVER (PARTITION BY group_col ORDER BY metric DESC) AS rn,
  RANK()       OVER (PARTITION BY group_col ORDER BY metric DESC) AS rnk,
  DENSE_RANK() OVER (PARTITION BY group_col ORDER BY metric DESC) AS drnk,
  LAG(metric, 1) OVER (PARTITION BY group_col ORDER BY date_col) AS prev_metric,
  SUM(metric)  OVER (
    PARTITION BY group_col
    ORDER BY date_col
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM table_name;`,
      components: [
        { part: 'PARTITION BY', meaning: 'Resets the window calculation independently for each group (optional).' },
        { part: 'ORDER BY (inside OVER)', meaning: 'Defines row sequence for ranking, LAG/LEAD, and running frames.' },
        { part: 'ROW_NUMBER / RANK / DENSE_RANK', meaning: '1,2,3,4 vs 1,2,2,4 (skips) vs 1,2,2,3 (no gaps).' },
        { part: 'LAG / LEAD', meaning: 'Reads values from prior or subsequent rows in the partition.' },
        { part: 'ROWS BETWEEN ...', meaning: 'Defines exact sliding frame (e.g., 2 PRECEDING AND CURRENT ROW for 3-period moving avg).' }
      ],
      rulesAndRestrictions: [
        'Window functions execute AFTER WHERE, GROUP BY, and HAVING—you cannot put ROW_NUMBER() directly inside WHERE; wrap it in a CTE first!',
        'Watch out for SQL\'s default frame when ORDER BY is used in SUM() OVER: it defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which groups tied ORDER BY values together. Use ROWS BETWEEN for exact row-by-row running totals.',
        'LAST_VALUE() defaults to CURRENT ROW as the frame end—always add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING if you want the true partition last value!'
      ]
    },
    examples: [
      {
        id: 'm8-ex1',
        level: 'Beginner',
        title: 'Ranking Employees Within Each Department',
        businessQuestion: 'Rank employees by salary within each department using ROW_NUMBER, RANK, and DENSE_RANK.',
        query: `SELECT
  d.dept_name,
  e.full_name,
  e.salary,
  ROW_NUMBER() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC, e.emp_id ASC) AS dept_row_num,
  DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_dense_rank
FROM employees AS e
INNER JOIN departments AS d ON e.dept_id = d.dept_id
ORDER BY d.dept_name ASC, dept_row_num ASC;`,
        lineByLine: [
          { line: 'PARTITION BY e.dept_id', explanation: 'Restarts numbering at 1 for each department.' },
          { line: 'ORDER BY e.salary DESC, e.emp_id ASC', explanation: 'Breaks ties deterministically for ROW_NUMBER.' }
        ],
        expectedOutputSummary: 'All 10 employees with per-department rankings side by side.',
        whyItWorks: 'Unlike GROUP BY, every individual employee remains visible while gaining their department rank.'
      },
      {
        id: 'm8-ex2',
        level: 'Intermediate',
        title: 'Days Between Customer Orders with LAG',
        businessQuestion: 'For each completed order, show the previous completed order date for that same customer and days elapsed since that prior order.',
        query: `SELECT
  customer_id,
  order_id,
  order_date,
  LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS prev_order_date,
  CAST(
    JULIANDAY(order_date) - JULIANDAY(
      LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)
    ) AS INTEGER
  ) AS days_since_prev_order
FROM orders
WHERE status = 'completed'
ORDER BY customer_id ASC, order_date ASC;`,
        lineByLine: [
          { line: 'LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)', explanation: 'Looks back 1 row within the same customer\'s timeline.' },
          { line: 'JULIANDAY(order_date) - JULIANDAY(...)', explanation: 'Computes exact day difference (NULL for each customer\'s first order).' }
        ],
        expectedOutputSummary: '16 completed orders; repeat buyers show exact days between orders (e.g., Customer 1: 55 days, then 162 days).',
        whyItWorks: 'LAG eliminates complex self-joins on sequence numbers.'
      },
      {
        id: 'm8-ex3',
        level: 'Advanced',
        title: 'Monthly Paid Revenue, Running Total & MoM Growth',
        businessQuestion: 'Calculate monthly paid revenue, cumulative YTD revenue, and month-over-month percentage change.',
        query: `WITH monthly_rev AS (
  SELECT
    SUBSTR(payment_date, 1, 7) AS pay_month,
    ROUND(SUM(amount), 2) AS monthly_revenue
  FROM payments
  WHERE payment_status = 'paid'
  GROUP BY SUBSTR(payment_date, 1, 7)
)
SELECT
  pay_month,
  monthly_revenue,
  ROUND(
    SUM(monthly_revenue) OVER (
      ORDER BY pay_month ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ),
    2
  ) AS cumulative_revenue,
  LAG(monthly_revenue) OVER (ORDER BY pay_month ASC) AS prev_month_revenue,
  ROUND(
    (monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY pay_month ASC)) * 100.0
    / NULLIF(LAG(monthly_revenue) OVER (ORDER BY pay_month ASC), 0),
    1
  ) AS mom_growth_pct
FROM monthly_rev
ORDER BY pay_month ASC;`,
        lineByLine: [
          { line: 'WITH monthly_rev AS (...)', explanation: 'First aggregates payments to monthly grain.' },
          { line: 'SUM(monthly_revenue) OVER (ORDER BY pay_month ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)', explanation: 'Computes running YTD sum.' },
          { line: 'LAG(monthly_revenue) OVER (ORDER BY pay_month ASC)', explanation: 'Fetches prior month revenue for MoM growth.' }
        ],
        expectedOutputSummary: '12 monthly rows in 2024 with cumulative revenue climbing cleanly to ~$9,873.57.',
        whyItWorks: 'Aggregating to monthly grain inside a CTE first keeps the window frame simple and exact.'
      }
    ],
    commonMistakes: [
      {
        title: 'Filtering a window function directly inside WHERE',
        category: 'Syntax',
        wrongSql: `SELECT emp_id, full_name, salary
FROM employees
WHERE ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) = 1;`,
        whyWrong: 'WHERE executes before window functions. SQLite throws "misuse of window function ROW_NUMBER()".',
        fixedSql: `WITH ranked AS (
  SELECT emp_id, full_name, salary, dept_id,
    ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn
  FROM employees
)
SELECT emp_id, full_name, salary, dept_id
FROM ranked
WHERE rn = 1;`,
        howToIdentify: 'Always wrap window ranking queries inside a CTE before filtering on rn = 1 or rn <= 3.'
      },
      {
        title: 'Using LAST_VALUE without specifying the full frame',
        category: 'Logical',
        wrongSql: `SELECT full_name, salary,
  LAST_VALUE(salary) OVER (PARTITION BY dept_id ORDER BY salary ASC) AS max_sal
FROM employees;`,
        whyWrong: 'Default window frame stops at CURRENT ROW, so LAST_VALUE simply returns the current row\'s salary!',
        fixedSql: `SELECT full_name, salary,
  LAST_VALUE(salary) OVER (
    PARTITION BY dept_id ORDER BY salary ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS max_sal
FROM employees;`,
        howToIdentify: 'Prefer MAX(...) OVER (PARTITION BY ...) or specify UNBOUNDED FOLLOWING with LAST_VALUE.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'Window functions keep all rows intact while adding group/ordered metrics.',
        'ROW_NUMBER (1,2,3,4), RANK (1,2,2,4), DENSE_RANK (1,2,2,3).',
        'Wrap window results in a CTE before filtering with WHERE.',
        'Use ROWS BETWEEN for exact running totals and moving averages.'
      ],
      syntaxToRemember: `WITH ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY grp ORDER BY val DESC) AS dr
  FROM tbl
)
SELECT * FROM ranked WHERE dr <= 2;`,
      interviewQuestions: [
        {
          question: 'Compare ROW_NUMBER(), RANK(), and DENSE_RANK() on scores [100, 90, 90, 80].',
          conciseAnswer: 'ROW_NUMBER -> 1, 2, 3, 4; RANK -> 1, 2, 2, 4; DENSE_RANK -> 1, 2, 2, 3.'
        },
        {
          question: 'How do you write a 3-row moving average in SQL?',
          conciseAnswer: 'AVG(metric) OVER (ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW).'
        }
      ],
      memoryTrick: 'DENSE_RANK is "dense" = no gaps in ranks; ROWS BETWEEN avoids default RANGE tie surprises.'
    },
    exercises: [
      {
        id: 'm8-ex-b',
        moduleId: 'mod-08-window-functions',
        level: 'Beginner',
        title: 'Top 2 Highest-Paid Employees per Department',
        problemStatement: 'Using a CTE and ROW_NUMBER() partitioned by dept_id ordered by salary DESC, emp_id ASC, return dept_id, full_name, salary, and dept_rank for the top 2 earners in every department. Order final output by dept_id ASC, dept_rank ASC.',
        businessContext: 'Department leadership spotlight for top 2 compensated staff per unit.',
        relevantTables: ['employees'],
        expectedOutputDescription: 'Rows with dept_rank <= 2 ordered by dept_id ASC, dept_rank ASC.',
        starterSql: `-- Wrap ROW_NUMBER() inside a CTE, then filter WHERE dept_rank <= 2\n`,
        hints: [
          'Use ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC, emp_id ASC) AS dept_rank.',
          'Filter WHERE dept_rank <= 2 in the outer SELECT.'
        ],
        solutionSql: `WITH ranked_emp AS (
  SELECT
    dept_id,
    full_name,
    salary,
    ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC, emp_id ASC) AS dept_rank
  FROM employees
)
SELECT dept_id, full_name, salary, dept_rank
FROM ranked_emp
WHERE dept_rank <= 2
ORDER BY dept_id ASC, dept_rank ASC;`,
        solutionExplanation: 'Computes deterministic per-department ranks inside a CTE before filtering to top 2.',
        orderMatters: true
      },
      {
        id: 'm8-ex-i',
        moduleId: 'mod-08-window-functions',
        level: 'Intermediate',
        title: 'Running Cumulative Paid Revenue Across Payments',
        problemStatement: 'For all payments with payment_status = \'paid\', return payment_id, payment_date, amount, and running_total (rounded to 2 decimals) ordered chronologically by payment_date ASC, payment_id ASC.',
        businessContext: 'Cash-flow curve tracking cumulative settled revenue over time.',
        relevantTables: ['payments'],
        expectedOutputDescription: '17 paid payments with exact row-by-row running_total.',
        starterSql: `-- Use SUM(amount) OVER (ORDER BY ... ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)\n`,
        hints: [
          "Filter WHERE payment_status = 'paid'.",
          'Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW so tied dates accumulate row by row.'
        ],
        solutionSql: `SELECT
  payment_id,
  payment_date,
  amount,
  ROUND(
    SUM(amount) OVER (
      ORDER BY payment_date ASC, payment_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ),
    2
  ) AS running_total
FROM payments
WHERE payment_status = 'paid'
ORDER BY payment_date ASC, payment_id ASC;`,
        solutionExplanation: 'Computes an exact row-wise running sum of settled payments.',
        orderMatters: true
      },
      {
        id: 'm8-ex-a',
        moduleId: 'mod-08-window-functions',
        level: 'Advanced',
        title: 'First vs Latest Order Amount per Repeat Customer',
        problemStatement: 'For customers who have at least 2 paid payments (joined via orders), compute each paid payment\'s previous payment amount using LAG(), and return customer_id, order_id, payment_date, amount, prev_amount, and ROUND(amount - prev_amount, 2) AS amount_delta (only for rows where prev_amount IS NOT NULL). Sort by customer_id ASC, payment_date ASC.',
        businessContext: 'Customer expansion analysis measuring whether repeat purchases grow or shrink in basket size.',
        relevantTables: ['orders', 'payments'],
        expectedOutputDescription: 'Sequential repeat payment rows showing previous payment and delta.',
        starterSql: `-- Join orders and paid payments, compute LAG(p.amount) in a CTE, then filter prev_amount IS NOT NULL\n`,
        hints: [
          'Use LAG(p.amount) OVER (PARTITION BY o.customer_id ORDER BY p.payment_date ASC, p.payment_id ASC).',
          'Filter WHERE prev_amount IS NOT NULL in the outer query.'
        ],
        solutionSql: `WITH customer_pay_seq AS (
  SELECT
    o.customer_id,
    o.order_id,
    p.payment_date,
    p.amount,
    LAG(p.amount) OVER (
      PARTITION BY o.customer_id
      ORDER BY p.payment_date ASC, p.payment_id ASC
    ) AS prev_amount
  FROM orders AS o
  INNER JOIN payments AS p
    ON o.order_id = p.order_id
  WHERE p.payment_status = 'paid'
)
SELECT
  customer_id,
  order_id,
  payment_date,
  amount,
  prev_amount,
  ROUND(amount - prev_amount, 2) AS amount_delta
FROM customer_pay_seq
WHERE prev_amount IS NOT NULL
ORDER BY customer_id ASC, payment_date ASC;`,
        solutionExplanation: 'Tracks consecutive paid orders per customer and isolates repeat transactions with exact dollar change.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm8-q1',
        question: 'If three products in a category tie for top revenue at $500 and the next product has $300, what rank does DENSE_RANK() assign the $300 product?',
        options: ['4', '3', '2', '1'],
        correctIndex: 2,
        explanation: 'DENSE_RANK assigns 1, 1, 1 to the three tied products and 2 (no gaps) to the next distinct value ($300), whereas RANK() would assign 4.'
      },
      {
        id: 'm8-q2',
        question: 'Why must you put ROW_NUMBER() inside a CTE before writing WHERE rn <= 3?',
        options: [
          'ROW_NUMBER() cannot take parameters',
          'WHERE is evaluated before window functions in SQL logical execution order',
          'CTEs automatically cache window frames',
          'SQLite forbids aliases in SELECT'
        ],
        correctIndex: 1,
        explanation: 'Window functions run after WHERE, GROUP BY, and HAVING, so filtering on a window rank requires a CTE or subquery (or QUALIFY in dialects like Snowflake/BigQuery).'
      },
      {
        id: 'm8-q3',
        question: 'What does LAG(revenue, 1) OVER (ORDER BY month) return for the very first month?',
        options: ['0', 'The last month\'s revenue', 'NULL', 'Syntax error'],
        correctIndex: 2,
        explanation: 'When no prior row exists in the partition, LAG returns NULL (unless a third default argument like LAG(revenue, 1, 0) is supplied).'
      },
      {
        id: 'm8-q4',
        question: 'Which window frame calculates a 5-row moving average ending at the current row?',
        options: [
          'ROWS BETWEEN 5 PRECEDING AND CURRENT ROW',
          'ROWS BETWEEN 4 PRECEDING AND CURRENT ROW',
          'ROWS BETWEEN UNBOUNDED PRECEDING AND 5 FOLLOWING',
          'RANGE BETWEEN 5 FOLLOWING AND CURRENT ROW'
        ],
        correctIndex: 1,
        explanation: '4 preceding rows + 1 current row = 5 rows total.'
      }
    ]
  },
  {
    id: 'mod-09-strings-dates-cleaning',
    number: 9,
    title: 'String, Date/Time & Data Cleaning Functions',
    subtitle: 'TRIM, SUBSTR, INSTR, REPLACE, STRFTIME, JULIANDAY, CAST, and deduplication patterns',
    track: 'Recommended Addition',
    estimatedMinutes: 50,
    prerequisites: ['mod-08-window-functions'],
    subtopics: [
      'String cleanup: TRIM, LOWER, UPPER, LENGTH, REPLACE',
      'String slicing & parsing: SUBSTR, INSTR, concatenation (||)',
      'Date/Time extraction & math: STRFTIME, DATE, JULIANDAY',
      'Explicit type conversion with CAST',
      'Deduplicating dirty records with ROW_NUMBER() OVER (PARTITION BY ...)'
    ],
    conceptExplanation: {
      overview:
        'Real analytics datasets rarely arrive clean: emails contain mixed case or extra domains, dates need grouping by quarter/month/weekday, and CRM exports contain duplicate customer names. String, date, and casting functions standardize messy text into clean analytical dimensions.',
      whyItExists:
        '80% of practical data work involves cleaning and standardizing fields before modeling. Parsing email domains, computing tenure in days, and deduplicating repeated records directly in SQL avoids brittle spreadsheet fixes.',
      realWorldAnalyticsUse:
        'Extracting email domains (@gmail.com vs corporate), computing customer signup-to-first-order lag in days, normalizing phone/SKU strings, and keeping only the latest record per duplicate name.',
      interviewImportance:
        'Take-home SQL tests and live coding rounds almost always include date truncation (monthly/quarterly cohorts), string parsing, or "remove duplicate rows keeping the earliest/latest record".'
    },
    syntax: {
      standardSyntax: `-- String & Date Functions (SQLite)
SELECT
  LOWER(TRIM(email)) AS clean_email,
  SUBSTR(email, INSTR(email, '@') + 1) AS email_domain,
  STRFTIME('%Y-%m', order_date) AS year_month,
  CAST(JULIANDAY(order_date) - JULIANDAY(signup_date) AS INTEGER) AS days_to_order
FROM ...;`,
      components: [
        { part: 'SUBSTR(str, start, len)', meaning: '1-indexed substring extraction (if len omitted, runs to end).' },
        { part: 'INSTR(str, sub)', meaning: 'Returns 1-based index of first occurrence of sub (0 if not found).' },
        { part: 'STRFTIME(fmt, date)', meaning: 'Formats SQLite ISO dates (\'%Y-%m\', \'%Y\', \'%m\', \'%w\' weekday).' },
        { part: 'JULIANDAY(date)', meaning: 'Converts date to continuous Julian day count for exact day subtraction.' },
        { part: 'CAST(expr AS type)', meaning: 'Converts between INTEGER, REAL, and TEXT explicitly.' }
      ],
      rulesAndRestrictions: [
        'SUBSTR and INSTR in SQL are 1-indexed (not 0-indexed like Python/JS).',
        'SQLite stores dates as ISO-8601 TEXT (\'YYYY-MM-DD\'), INTEGER Unix epoch, or REAL Julian days.',
        'Always check INSTR(email, \'@\') > 0 or email IS NOT NULL before slicing email domains.'
      ]
    },
    examples: [
      {
        id: 'm9-ex1',
        level: 'Beginner',
        title: 'Extract & Count Customer Email Domains',
        businessQuestion: 'Which email domains are most common among customers with a valid email?',
        query: `SELECT
  LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS email_domain,
  COUNT(*) AS customer_count
FROM customers
WHERE email IS NOT NULL AND INSTR(email, '@') > 0
GROUP BY LOWER(SUBSTR(email, INSTR(email, '@') + 1))
ORDER BY customer_count DESC, email_domain ASC;`,
        lineByLine: [
          { line: "INSTR(email, '@') + 1", explanation: 'Finds the position immediately after the @ symbol.' },
          { line: 'SUBSTR(email, ...)', explanation: 'Extracts everything from that character to the end.' },
          { line: 'LOWER(...)', explanation: 'Normalizes casing before grouping.' }
        ],
        expectedOutputSummary: '11 distinct domains across 11 non-NULL customer emails.',
        whyItWorks: 'Combining INSTR + SUBSTR parses variable-length email domains cleanly without regex.'
      },
      {
        id: 'm9-ex2',
        level: 'Intermediate',
        title: 'Time-to-First-Order Cohort Activation Metric',
        businessQuestion: 'For every customer who placed at least one non-cancelled order, compute days between signup_date and their first non-cancelled order.',
        query: `SELECT
  c.customer_id,
  c.full_name,
  c.signup_date,
  MIN(o.order_date) AS first_order_date,
  CAST(JULIANDAY(MIN(o.order_date)) - JULIANDAY(c.signup_date) AS INTEGER) AS days_to_first_order
FROM customers AS c
INNER JOIN orders AS o
  ON c.customer_id = o.customer_id
WHERE o.status != 'cancelled'
GROUP BY c.customer_id, c.full_name, c.signup_date
ORDER BY days_to_first_order ASC, c.customer_id ASC;`,
        lineByLine: [
          { line: 'MIN(o.order_date) AS first_order_date', explanation: 'Finds each customer\'s earliest valid order.' },
          { line: 'JULIANDAY(MIN(...)) - JULIANDAY(c.signup_date)', explanation: 'Calculates exact elapsed calendar days.' }
        ],
        expectedOutputSummary: '10 activated customers with days_to_first_order ranging from 4 days up to 74 days.',
        whyItWorks: 'JULIANDAY handles month lengths and leap years accurately (2024 is a leap year!).'
      },
      {
        id: 'm9-ex3',
        level: 'Advanced',
        title: 'Deduplicate Customers Sharing the Same Full Name',
        businessQuestion: 'Notice two customers are named "Ananya Sharma". Write a deduplication query keeping only the earliest signup per full_name.',
        query: `WITH deduped AS (
  SELECT
    customer_id,
    full_name,
    email,
    city,
    signup_date,
    ROW_NUMBER() OVER (
      PARTITION BY LOWER(TRIM(full_name))
      ORDER BY signup_date ASC, customer_id ASC
    ) AS rn
  FROM customers
)
SELECT customer_id, full_name, email, city, signup_date
FROM deduped
WHERE rn = 1
ORDER BY customer_id ASC;`,
        lineByLine: [
          { line: 'PARTITION BY LOWER(TRIM(full_name))', explanation: 'Groups records with matching normalized names.' },
          { line: 'ORDER BY signup_date ASC, customer_id ASC', explanation: 'Picks the original earliest account deterministically.' },
          { line: 'WHERE rn = 1', explanation: 'Keeps exactly one canonical row per name.' }
        ],
        expectedOutputSummary: '11 unique customer names (retaining customer_id 1 in Bengaluru and dropping duplicate name row 5 in Delhi).',
        whyItWorks: 'ROW_NUMBER() inside a CTE is the industry-standard SQL deduplication pattern.'
      }
    ],
    commonMistakes: [
      {
        title: 'Forgetting 1-based indexing in SUBSTR',
        category: 'Logical',
        wrongSql: `SELECT SUBSTR(sku, 0, 4) FROM products;`,
        whyWrong: 'In SQL, index 0 is one position BEFORE the first character, so SUBSTR(sku, 0, 4) only returns 3 characters!',
        fixedSql: `SELECT SUBSTR(sku, 1, 4) FROM products;`,
        howToIdentify: 'Always start SUBSTR indices at 1.'
      },
      {
        title: 'Subtracting ISO date strings directly with -',
        category: 'Logical',
        wrongSql: `SELECT '2024-03-10' - '2024-01-15' AS days_diff;`,
        whyWrong: 'SQLite implicitly casts the leading digits \'2024\' to integer 2024, returning 0 instead of 55 days!',
        fixedSql: `SELECT CAST(JULIANDAY('2024-03-10') - JULIANDAY('2024-01-15') AS INTEGER) AS days_diff;`,
        howToIdentify: 'Never use - directly on date strings; use JULIANDAY (SQLite) or DATEDIFF (Postgres/Snowflake).'
      }
    ],
    quickRevision: {
      keyPoints: [
        'SQL string indexing is 1-based (SUBSTR, INSTR).',
        'Use STRFTIME(\'%Y-%m\', dt) for monthly cohorts in SQLite.',
        'Use JULIANDAY(d2) - JULIANDAY(d1) for exact day differences.',
        'Deduplicate with ROW_NUMBER() OVER (PARTITION BY dedup_key ORDER BY tie_breaker) WHERE rn = 1.'
      ],
      syntaxToRemember: `STRFTIME('%Y-%m', order_date)
CAST(JULIANDAY(d2) - JULIANDAY(d1) AS INTEGER)
SUBSTR(col, 1, INSTR(col, '-') - 1)`,
      interviewQuestions: [
        {
          question: 'How do you deduplicate a table keeping only the most recent row per email?',
          conciseAnswer: 'Use a CTE with ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY updated_at DESC) AS rn and select WHERE rn = 1.'
        },
        {
          question: 'Why does \'2024-05-10\' - \'2024-04-10\' return 0 in SQLite?',
          conciseAnswer: 'Because SQLite converts text strings starting with digits to the leading integer (2024 - 2024 = 0) instead of performing date arithmetic.'
        }
      ],
      memoryTrick: 'SQL strings start at 1; always use JULIANDAY before subtracting dates.'
    },
    exercises: [
      {
        id: 'm9-ex-b',
        moduleId: 'mod-09-strings-dates-cleaning',
        level: 'Beginner',
        title: 'Extract SKU Category Prefix',
        problemStatement: 'From products, extract the prefix before the hyphen (-) in sku (e.g., ELEC from ELEC-101) as sku_prefix, and count how many products share each sku_prefix. Order by product_count DESC, sku_prefix ASC.',
        businessContext: 'Catalog taxonomy audit grouping SKUs by prefix.',
        relevantTables: ['products'],
        expectedOutputDescription: 'Columns: sku_prefix, product_count ordered by product_count DESC, sku_prefix ASC.',
        starterSql: `-- Use SUBSTR and INSTR(sku, '-')\n`,
        hints: [
          "SUBSTR(sku, 1, INSTR(sku, '-') - 1) extracts everything before the first hyphen.",
          'Group by that expression.'
        ],
        solutionSql: `SELECT
  SUBSTR(sku, 1, INSTR(sku, '-') - 1) AS sku_prefix,
  COUNT(*) AS product_count
FROM products
GROUP BY SUBSTR(sku, 1, INSTR(sku, '-') - 1)
ORDER BY product_count DESC, sku_prefix ASC;`,
        solutionExplanation: 'Uses INSTR to locate the hyphen dynamically regardless of prefix length (3 or 4 chars).',
        orderMatters: true
      },
      {
        id: 'm9-ex-i',
        moduleId: 'mod-09-strings-dates-cleaning',
        level: 'Intermediate',
        title: 'Quarterly Revenue Summary Using STRFTIME',
        problemStatement: 'Using payments (payment_status = \'paid\'), group revenue by 2024 quarter (\'Q1\', \'Q2\', \'Q3\', \'Q4\') using STRFTIME(\'%m\', payment_date) and a CASE expression, returning quarter_label, payment_count, and ROUND(SUM(amount), 2) AS total_revenue. Order by quarter_label ASC.',
        businessContext: 'Quarterly board reporting from raw daily payment dates.',
        relevantTables: ['payments'],
        expectedOutputDescription: '4 rows (Q1..Q4) with payment_count and total_revenue.',
        starterSql: `-- Extract month with STRFTIME('%m', payment_date) and map to Q1..Q4\n`,
        hints: [
          "STRFTIME('%m', payment_date) returns '01'..'12'.",
          "Use CASE WHEN STRFTIME('%m', payment_date) IN ('01','02','03') THEN 'Q1' ... END."
        ],
        solutionSql: `SELECT
  CASE
    WHEN STRFTIME('%m', payment_date) IN ('01', '02', '03') THEN 'Q1'
    WHEN STRFTIME('%m', payment_date) IN ('04', '05', '06') THEN 'Q2'
    WHEN STRFTIME('%m', payment_date) IN ('07', '08', '09') THEN 'Q3'
    ELSE 'Q4'
  END AS quarter_label,
  COUNT(*) AS payment_count,
  ROUND(SUM(amount), 2) AS total_revenue
FROM payments
WHERE payment_status = 'paid'
GROUP BY quarter_label
ORDER BY quarter_label ASC;`,
        solutionExplanation: 'Maps zero-padded month strings from STRFTIME into clean fiscal quarters.',
        orderMatters: true
      },
      {
        id: 'm9-ex-a',
        moduleId: 'mod-09-strings-dates-cleaning',
        level: 'Advanced',
        title: 'Latest Successful Payment per Order (Deduplicating Retry Attempts)',
        problemStatement: 'Remember that order 1013 has a failed retry and a paid attempt, while some orders were refunded or failed. Using ROW_NUMBER() partitioned by order_id ordered by payment_date DESC, payment_id DESC, return the single latest payment row (order_id, payment_id, payment_method, amount, payment_status) for each order_id. Sort by order_id ASC.',
        businessContext: 'Finance needs exactly one canonical latest payment status per order without duplicating order 1013.',
        relevantTables: ['payments'],
        expectedOutputDescription: '19 distinct order_id rows with their latest payment attempt.',
        starterSql: `-- Use ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY payment_date DESC, payment_id DESC)\n`,
        hints: [
          'Wrap ROW_NUMBER() in a CTE.',
          'Select WHERE rn = 1 and ORDER BY order_id ASC.'
        ],
        solutionSql: `WITH latest_payment AS (
  SELECT
    order_id,
    payment_id,
    payment_method,
    amount,
    payment_status,
    ROW_NUMBER() OVER (
      PARTITION BY order_id
      ORDER BY payment_date DESC, payment_id DESC
    ) AS rn
  FROM payments
)
SELECT order_id, payment_id, payment_method, amount, payment_status
FROM latest_payment
WHERE rn = 1
ORDER BY order_id ASC;`,
        solutionExplanation: 'Deduplicates multi-attempt payment logs cleanly down to one latest row per order.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm9-q1',
        question: 'What does SUBSTR(\'ANALYTICS\', 1, 4) return in SQLite?',
        options: ['NALY', 'ANAL', 'AN', 'ANALY'],
        correctIndex: 1,
        explanation: 'SQL SUBSTR starts at position 1 and takes 4 characters: A-N-A-L.'
      },
      {
        id: 'm9-q2',
        question: 'Which SQLite expression formats \'2024-08-19\' as \'2024-08\'?',
        options: [
          "DATE_TRUNC('month', '2024-08-19')",
          "STRFTIME('%Y-%m', '2024-08-19')",
          "FORMAT('2024-08-19', 'YYYY-MM')",
          "MONTH('2024-08-19')"
        ],
        correctIndex: 1,
        explanation: 'SQLite uses STRFTIME(\'%Y-%m\', date_col) to extract year-month strings.'
      },
      {
        id: 'm9-q3',
        question: 'What does INSTR(\'a@b.com\', \'@\') return?',
        options: ['1', '2', '3', '0'],
        correctIndex: 1,
        explanation: '1-based indexing places \'@\' at character position 2.'
      },
      {
        id: 'm9-q4',
        question: 'Which window function is safest for deduplication when two duplicate rows could share the exact same timestamp?',
        options: ['RANK()', 'DENSE_RANK()', 'ROW_NUMBER() with a unique tie-breaker column like id', 'FIRST_VALUE()'],
        correctIndex: 2,
        explanation: 'RANK and DENSE_RANK keep ties (returning >1 row), whereas ROW_NUMBER() with a unique tie-breaker guarantees exactly 1 row.'
      }
    ]
  },
  {
    id: 'mod-10-ddl-dml-optimization',
    number: 10,
    title: 'DDL, DML, Constraints & Query Optimization',
    subtitle: 'CREATE TABLE, constraints, INSERT/UPDATE/DELETE, Indexes, EXPLAIN QUERY PLAN, and SARGable queries',
    track: 'Recommended Addition',
    estimatedMinutes: 55,
    prerequisites: ['mod-09-strings-dates-cleaning'],
    subtopics: [
      'DDL: CREATE TABLE, ALTER TABLE, DROP TABLE',
      'Integrity constraints: PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK, DEFAULT',
      'DML: INSERT, UPDATE, DELETE (always preview with SELECT first!)',
      'Indexes (CREATE INDEX) & Composite Index column order',
      'EXPLAIN QUERY PLAN & avoiding full table scans',
      'SARGable predicates (never wrap indexed columns in functions!)'
    ],
    conceptExplanation: {
      overview:
        'Writing correct SQL is half the job; writing fast, maintainable SQL over million-row analytics warehouses and understanding table constraints is what separates strong engineers. Indexes speed up lookups from O(N) scans to O(log N) B-Tree seeks—unless a non-SARGable expression disables them.',
      whyItExists:
        'Constraints enforce data integrity at write time so garbage data never enters analytics tables. Query optimization ensures dashboards load in milliseconds instead of timing out.',
      realWorldAnalyticsUse:
        'Creating staging tables, safely updating records inside transactions, diagnosing slow queries with EXPLAIN QUERY PLAN, and rewriting WHERE STRFTIME(\'%Y\', order_date) = \'2024\' into indexed range predicates.',
      interviewImportance:
        'System design and senior Data Analyst/Engineer interviews test B-Tree index usage, SARGable predicates, DELETE vs TRUNCATE vs DROP, and reading execution plans.'
    },
    syntax: {
      standardSyntax: `-- DDL with Integrity Constraints
CREATE TABLE IF NOT EXISTS campaign_leads (
  lead_id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  budget REAL NOT NULL CHECK (budget >= 0),
  created_at TEXT NOT NULL DEFAULT (DATE('now'))
);

-- Index & Execution Plan Inspection
CREATE INDEX idx_orders_cust_date ON orders(customer_id, order_date);
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 1 AND order_date >= '2024-06-01';`,
      components: [
        { part: 'PRIMARY KEY / FOREIGN KEY', meaning: 'Uniquely identifies rows and enforces referential integrity across tables.' },
        { part: 'CHECK / UNIQUE / NOT NULL', meaning: 'Prevents invalid domain values, duplicates, or missing mandatory fields.' },
        { part: 'CREATE INDEX', meaning: 'Builds a sorted B-Tree lookup structure on target columns.' },
        { part: 'EXPLAIN QUERY PLAN', meaning: 'Shows whether SQLite performs SCAN (full table) or SEARCH USING INDEX.' }
      ],
      rulesAndRestrictions: [
        'Always run a SELECT with the exact WHERE clause BEFORE executing UPDATE or DELETE.',
        'Non-SARGable predicates like WHERE LOWER(email) = ... or WHERE STRFTIME(\'%Y\', dt) = \'2024\' prevent standard B-Tree indexes from being used.',
        'DELETE removes specific rows (logged, filterable with WHERE); DROP deletes the entire table structure and data.'
      ]
    },
    examples: [
      {
        id: 'm10-ex1',
        level: 'Beginner',
        title: 'Inspecting Query Execution Plan (SCAN vs SEARCH)',
        businessQuestion: 'Check how SQLite plans a lookup on orders by customer_id vs primary key order_id.',
        query: `EXPLAIN QUERY PLAN
SELECT order_id, order_date, status
FROM orders
WHERE order_id = 1008;`,
        lineByLine: [
          { line: 'EXPLAIN QUERY PLAN', explanation: 'Asks SQLite to output its execution strategy instead of table rows.' },
          { line: 'WHERE order_id = 1008', explanation: 'Uses the PRIMARY KEY B-Tree directly (SEARCH orders USING INTEGER PRIMARY KEY).' }
        ],
        expectedOutputSummary: 'Shows "SEARCH orders USING INTEGER PRIMARY KEY (rowid=?)"—O(log N) instant lookup.',
        whyItWorks: 'Primary keys are automatically indexed, avoiding a full table scan.'
      },
      {
        id: 'm10-ex2',
        level: 'Intermediate',
        title: 'Rewriting Non-SARGable Date Filters',
        businessQuestion: 'Compare non-SARGable function filtering vs SARGable range filtering for 2024 Q4 orders.',
        query: `-- SARGable range filter (index-friendly!)
SELECT order_id, customer_id, order_date, status
FROM orders
WHERE order_date >= '2024-10-01'
  AND order_date < '2025-01-01'
ORDER BY order_date ASC;`,
        lineByLine: [
          { line: "order_date >= '2024-10-01' AND order_date < '2025-01-01'", explanation: 'Leaves the column order_date bare (unwrapped by functions) so an index on order_date can seek directly to 2024-10-01.' }
        ],
        expectedOutputSummary: '5 Q4 2024 orders (1016 through 1020).',
        whyItWorks: 'SARGable ("Search ARGument-able") predicates allow range seeks on B-Tree indexes instead of running STRFTIME() on every row.'
      },
      {
        id: 'm10-ex3',
        level: 'Advanced',
        title: 'Composite Index & Safe Analytics Sandbox DML',
        businessQuestion: 'Create a temporary analytics summary table, populate high-value customers, and inspect the query plan.',
        query: `CREATE TEMP TABLE vip_summary AS
SELECT
  c.customer_id,
  c.full_name,
  ROUND(SUM(p.amount), 2) AS total_paid
FROM customers AS c
INNER JOIN orders AS o ON c.customer_id = o.customer_id
INNER JOIN payments AS p ON o.order_id = p.order_id
WHERE p.payment_status = 'paid'
GROUP BY c.customer_id, c.full_name
HAVING SUM(p.amount) >= 1000;

SELECT * FROM vip_summary ORDER BY total_paid DESC;`,
        lineByLine: [
          { line: 'CREATE TEMP TABLE vip_summary AS ...', explanation: 'Materializes an intermediate cohort for fast repeated session queries without altering permanent schema.' },
          { line: 'SELECT * FROM vip_summary ORDER BY total_paid DESC;', explanation: 'Reads the materialized summary.' }
        ],
        expectedOutputSummary: '4 VIP customers with >= $1,000 paid spend (Sophia Chen, Ananya Sharma, Zoya Merchant, Maya Lin).',
        whyItWorks: 'CTAS (Create Table As Select) is widely used in analytics engineering for staging intermediate datasets.'
      }
    ],
    commonMistakes: [
      {
        title: 'Wrapping an indexed column in a function inside WHERE',
        category: 'Performance',
        wrongSql: `SELECT * FROM orders WHERE SUBSTR(order_date, 1, 4) = '2024';`,
        whyWrong: 'Wrapping order_date in SUBSTR forces the engine to scan and evaluate every single row, bypassing any B-Tree index on order_date.',
        fixedSql: `SELECT * FROM orders WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';`,
        howToIdentify: 'Keep indexed columns bare on the left side of comparisons (=, >=, <, BETWEEN).'
      },
      {
        title: 'Running UPDATE or DELETE without a WHERE clause',
        category: 'Logical',
        wrongSql: `UPDATE products SET is_active = 0;`,
        whyWrong: 'Deactivates EVERY product in the catalog instead of a target SKU!',
        fixedSql: `UPDATE products SET is_active = 0 WHERE product_id = 210;`,
        howToIdentify: 'Always write and run the SELECT version first, verify row count, then swap SELECT * for DELETE or UPDATE.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'Constraints: PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK, DEFAULT.',
        'SARGable rule: never wrap filtered columns in functions like LOWER(col) or STRFTIME(..., col).',
        'Composite index (a, b) speeds up queries on (a) and (a, b), not standalone (b).',
        'DELETE removes rows (WHERE supported); DROP deletes the entire table.'
      ],
      syntaxToRemember: `CREATE INDEX idx_name ON tbl(col1, col2);
EXPLAIN QUERY PLAN SELECT ...;
WHERE date_col >= '2024-01-01' AND date_col < '2024-02-01'`,
      interviewQuestions: [
        {
          question: 'What does SARGable mean and give one example of fixing a non-SARGable query?',
          conciseAnswer: 'Search ARGument-able: predicates that can use an index. Replace WHERE YEAR(order_date) = 2024 with WHERE order_date >= \'2024-01-01\' AND order_date < \'2025-01-01\'.'
        },
        {
          question: 'What is the difference between DELETE, TRUNCATE, and DROP?',
          conciseAnswer: 'DELETE removes selected rows with WHERE and can be rolled back; TRUNCATE quickly clears all rows (in Postgres/MySQL); DROP removes both data and table definition.'
        }
      ],
      memoryTrick: 'SARGable = "Keep the column naked on the left side of WHERE so indexes can see it!"'
    },
    exercises: [
      {
        id: 'm10-ex-b',
        moduleId: 'mod-10-ddl-dml-optimization',
        level: 'Beginner',
        title: 'SARGable Q4 2024 Order Lookup',
        problemStatement: 'Write a SARGable query (without calling STRFTIME or SUBSTR on order_date in WHERE) to return order_id, customer_id, order_date, and status for all orders placed in November 2024, ordered by order_date ASC.',
        businessContext: 'Optimization review replacing slow function-wrapped date filters with index-friendly range bounds.',
        relevantTables: ['orders'],
        expectedOutputDescription: '2 orders in November 2024 (1018 and 1019) sorted by order_date ASC.',
        starterSql: `-- Filter November 2024 using >= and < without wrapping order_date in functions\n`,
        hints: [
          "Use order_date >= '2024-11-01' AND order_date < '2024-12-01'.",
          'Sort by order_date ASC.'
        ],
        solutionSql: `SELECT order_id, customer_id, order_date, status
FROM orders
WHERE order_date >= '2024-11-01'
  AND order_date < '2024-12-01'
ORDER BY order_date ASC;`,
        solutionExplanation: 'Uses clean half-open range predicates that allow B-Tree index range scans.',
        orderMatters: true
      },
      {
        id: 'm10-ex-i',
        moduleId: 'mod-10-ddl-dml-optimization',
        level: 'Intermediate',
        title: 'Verify Index Usage with EXPLAIN QUERY PLAN',
        problemStatement: 'Create an index named idx_orders_status_date on orders(status, order_date), then run EXPLAIN QUERY PLAN for SELECT order_id, order_date FROM orders WHERE status = \'completed\' AND order_date >= \'2024-09-01\'.',
        businessContext: 'Verify that adding a composite index changes SQLite from SCAN orders to SEARCH orders USING COVERING INDEX / INDEX.',
        relevantTables: ['orders'],
        expectedOutputDescription: 'EXPLAIN QUERY PLAN output row showing SEARCH orders USING INDEX idx_orders_status_date.',
        starterSql: `-- Create composite index and run EXPLAIN QUERY PLAN\n`,
        hints: [
          'CREATE INDEX idx_orders_status_date ON orders(status, order_date);',
          'Follow with EXPLAIN QUERY PLAN SELECT ...;'
        ],
        solutionSql: `CREATE INDEX idx_orders_status_date ON orders(status, order_date);
EXPLAIN QUERY PLAN
SELECT order_id, order_date
FROM orders
WHERE status = 'completed'
  AND order_date >= '2024-09-01';`,
        solutionExplanation: 'Because status is the equality prefix and order_date is the range suffix, the composite index (status, order_date) is optimal.',
        orderMatters: false,
        ignoreColumnNames: true
      },
      {
        id: 'm10-ex-a',
        moduleId: 'mod-10-ddl-dml-optimization',
        level: 'Advanced',
        title: 'Safe Staging Table & Constrained Analytical Export',
        problemStatement: 'Create a TEMP TABLE named category_perf (category_name TEXT PRIMARY KEY, units_sold INTEGER NOT NULL CHECK (units_sold >= 0), revenue REAL NOT NULL), insert completed-order totals per category, and select all rows ordered by revenue DESC.',
        businessContext: 'Analytics engineering staging pattern enforcing schema constraints before dashboard consumption.',
        relevantTables: ['categories', 'products', 'order_items', 'orders'],
        expectedOutputDescription: 'Category performance rows ordered by revenue DESC.',
        starterSql: `-- Create TEMP TABLE with constraints, INSERT INTO ... SELECT ..., then SELECT *\n`,
        hints: [
          'Join categories -> products -> order_items -> orders (WHERE o.status = \'completed\').',
          'Insert aggregated results into category_perf, then SELECT * FROM category_perf ORDER BY revenue DESC.'
        ],
        solutionSql: `CREATE TEMP TABLE category_perf (
  category_name TEXT PRIMARY KEY,
  units_sold INTEGER NOT NULL CHECK (units_sold >= 0),
  revenue REAL NOT NULL
);

INSERT INTO category_perf (category_name, units_sold, revenue)
SELECT
  cat.category_name,
  SUM(oi.quantity) AS units_sold,
  ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
FROM categories AS cat
INNER JOIN products AS p ON cat.category_id = p.category_id
INNER JOIN order_items AS oi ON p.product_id = oi.product_id
INNER JOIN orders AS o ON oi.order_id = o.order_id
WHERE o.status = 'completed'
GROUP BY cat.category_name;

SELECT category_name, units_sold, revenue
FROM category_perf
ORDER BY revenue DESC;`,
        solutionExplanation: 'Demonstrates constrained DDL + INSERT-SELECT + final ordered readout.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm10-q1',
        question: 'Given a composite index on orders(customer_id, order_date), which query CANNOT efficiently use that index?',
        options: [
          "WHERE customer_id = 1",
          "WHERE customer_id = 1 AND order_date >= '2024-06-01'",
          "WHERE order_date >= '2024-06-01'",
          "WHERE customer_id = 1 ORDER BY order_date"
        ],
        correctIndex: 2,
        explanation: 'A B-Tree composite index (a, b) is sorted first by a; filtering solely on b cannot use the leading prefix.'
      },
      {
        id: 'm10-q2',
        question: 'Which predicate is SARGable (index-friendly)?',
        options: [
          "WHERE LOWER(city) = 'mumbai'",
          "WHERE unit_price * 1.1 > 200",
          "WHERE order_date >= '2024-01-01' AND order_date < '2024-02-01'",
          "WHERE STRFTIME('%Y', order_date) = '2024'"
        ],
        correctIndex: 2,
        explanation: 'Leaving order_date bare on the left side lets the query planner seek the index directly.'
      },
      {
        id: 'm10-q3',
        question: 'Which constraint ensures a column never receives negative values at write time?',
        options: ['UNIQUE', 'CHECK (col >= 0)', 'FOREIGN KEY', 'DEFAULT 0'],
        correctIndex: 1,
        explanation: 'CHECK constraints validate domain predicates whenever rows are inserted or updated.'
      },
      {
        id: 'm10-q4',
        question: 'Which command deletes a table\'s structure, indexes, and all rows permanently?',
        options: ['DELETE FROM tbl;', 'TRUNCATE TABLE tbl;', 'DROP TABLE tbl;', 'ALTER TABLE tbl;'],
        correctIndex: 2,
        explanation: 'DROP TABLE removes the entire table definition and its data.'
      }
    ]
  }
];
