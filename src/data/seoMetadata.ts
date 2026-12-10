export const SITE_URL = 'https://sql-revision-lab.vercel.app';
export const SITE_NAME = 'SQL Revision Lab';

export interface RouteFaqItem {
  question: string;
  answer: string;
}

export interface PageSeoMetadata {
  title: string;
  description: string;
  primaryKeyword: string;
  robots: 'index, follow' | 'noindex, follow';
  h1: string;
  intro: string;
  sqlExampleTitle?: string;
  sqlExampleCode?: string;
  sqlExampleNote?: string;
  relatedModules?: string[];
  faqs?: RouteFaqItem[];
}

export const HOMEPAGE_FAQS: RouteFaqItem[] = [
  {
    question: 'Can I practice SQL online without installing a database?',
    answer:
      'Yes. SQL Revision Lab runs a real SQLite WebAssembly engine directly in your browser. You can write, run, and validate queries against pre-loaded Hospital and NovaCommerce e-commerce databases with zero installation or login required.',
  },
  {
    question: 'What SQL topics are covered across the 10 modules?',
    answer:
      'The curriculum covers SQL basics for beginners (SELECT, DISTINCT, LIMIT), WHERE filtering and ORDER BY sorting, NULL handling and CASE expressions, GROUP BY and HAVING aggregations, relational JOINs, subqueries and set operations, CTEs and recursive queries, window functions, string and date data cleaning, and DDL/DML query optimization.',
  },
  {
    question: 'How does the SQL Practice Arena validate my answers?',
    answer:
      'When you run or validate an exercise in the Practice Arena or module workspace, SQL Revision Lab executes both your SQL query and the reference solution against an isolated database copy and compares column counts, row values, and ordering rules in real time.',
  },
  {
    question: 'Does SQL Revision Lab help prepare for Data Analyst SQL interviews?',
    answer:
      'Yes. Alongside 48 graded SQL exercises, the Interview Prep section includes 18 conceptual, debugging, output-prediction, and query-writing questions across 13 categories plus timed 12-minute and 20-minute mock assessments.',
  },
  {
    question: 'Is SQL Revision Lab free to use and does it save my progress?',
    answer:
      'All 10 learning modules, the SQL Practice Arena, Interview Prep mock assessments, and Learn SQL guides are completely free. Your solved exercises, quiz scores, and personal mistakes log are automatically saved locally in your browser with optional JSON export.',
  },
];

export const MODULE_SEO_MAP: Record<string, PageSeoMetadata> = {
  'mod-01-foundations': {
    title: 'SQL Basics for Beginners – Module 01 | SQL Revision Lab',
    description:
      'Learn SQL basics for beginners: SELECT columns, DISTINCT, aliases, arithmetic expressions, LIMIT pagination, and SQL logical query execution order with live SQLite practice.',
    primaryKeyword: 'SQL basics for beginners',
    robots: 'index, follow',
    h1: 'Module 01: SQL Basics for Beginners — Foundations & Query Anatomy',
    intro:
      'Master SQL basics for beginners by writing clean SELECT projections, removing duplicates with DISTINCT, computing column expressions, paginating with LIMIT and OFFSET, and understanding SQL logical query execution order.',
    relatedModules: ['mod-02-filtering-sorting', 'mod-03-null-case'],
    faqs: [
      {
        question: 'What is the most important rule in SQL basics for beginners?',
        answer:
          'Understanding logical query execution order (FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT) explains why SELECT aliases work inside ORDER BY but cannot be referenced inside WHERE.',
      },
      {
        question: 'Does SELECT DISTINCT apply to one column or all selected columns?',
        answer:
          'DISTINCT applies to the entire combination of columns in your SELECT list, returning each unique tuple rather than deduplicating only the first column.',
      },
    ],
  },
  'mod-02-filtering-sorting': {
    title: 'SQL WHERE and ORDER BY Exercises – Module 02 | SQL Revision Lab',
    description:
      'Solve hands-on SQL WHERE and ORDER BY exercises covering AND/OR precedence, IN, BETWEEN, LIKE wildcards, and multi-column sorting in live SQLite.',
    primaryKeyword: 'SQL WHERE and ORDER BY exercises',
    robots: 'index, follow',
    h1: 'Module 02: SQL WHERE and ORDER BY Exercises — Filtering & Pattern Matching',
    intro:
      'Practice SQL WHERE and ORDER BY exercises to isolate exact customer cohorts with comparison operators, boolean precedence (NOT, AND, OR), IN, BETWEEN ranges, LIKE pattern wildcards, and deterministic NULLS FIRST/LAST sorting.',
    relatedModules: ['mod-01-foundations', 'mod-03-null-case'],
    faqs: [
      {
        question: 'Why do parentheses matter when mixing AND and OR in SQL WHERE clauses?',
        answer:
          'SQL evaluates NOT first, then AND, then OR. Without parentheses around OR conditions, an AND filter binds only to the adjacent clause and lets unintended rows leak into your output.',
      },
      {
        question: 'When is BETWEEN risky for date filtering?',
        answer:
          'BETWEEN includes both endpoints, so filtering datetime strings with BETWEEN can exclude events later on the end date. Using >= start AND < next_day is safer for timestamps.',
      },
    ],
  },
  'mod-03-null-case': {
    title: 'SQL NULL and CASE Practice – Module 03 | SQL Revision Lab',
    description:
      'Master SQL NULL and CASE practice: three-valued logic, IS NULL, COALESCE, NULLIF safe division, CASE WHEN classification, and conditional aggregation.',
    primaryKeyword: 'SQL NULL and CASE practice',
    robots: 'index, follow',
    h1: 'Module 03: SQL NULL and CASE Practice — Missing Values & Conditional Logic',
    intro:
      'Build rock-solid defensive queries with SQL NULL and CASE practice. Learn SQL three-valued logic, COALESCE fallbacks, NULLIF divide-by-zero protection, CASE WHEN bucketing, and conditional aggregation with SUM(CASE WHEN ...).',
    relatedModules: ['mod-02-filtering-sorting', 'mod-04-aggregations'],
    faqs: [
      {
        question: 'Why does WHERE column = NULL always return zero rows?',
        answer:
          'In SQL three-valued logic, NULL represents an unknown value, so comparing anything to NULL with = or != yields UNKNOWN rather than TRUE. Always use IS NULL or IS NOT NULL.',
      },
      {
        question: 'How does NULLIF prevent division-by-zero errors in SQL?',
        answer:
          'Wrapping the denominator as x * 1.0 / NULLIF(y, 0) turns zero into NULL so SQL safely returns NULL instead of throwing a divide-by-zero error.',
      },
    ],
  },
  'mod-04-aggregations': {
    title: 'SQL GROUP BY Exercises – Module 04 | SQL Revision Lab',
    description:
      'Practice interactive SQL GROUP BY exercises with COUNT(*), COUNT(col), SUM, AVG, MIN, MAX, and HAVING vs WHERE filtering on real analytics tables.',
    primaryKeyword: 'SQL GROUP BY exercises',
    robots: 'index, follow',
    h1: 'Module 04: SQL GROUP BY Exercises — Aggregate Functions & HAVING',
    intro:
      'Turn transactional rows into stakeholder KPIs through SQL GROUP BY exercises. Compare COUNT(*) vs COUNT(column) vs COUNT(DISTINCT), spot AVG NULL skew, group across dimensions, and filter aggregated cohorts with HAVING.',
    relatedModules: ['mod-03-null-case', 'mod-05-joins'],
    faqs: [
      {
        question: 'What is the difference between WHERE and HAVING in SQL GROUP BY queries?',
        answer:
          'WHERE filters individual rows before GROUP BY executes, whereas HAVING filters aggregated groups after GROUP BY has computed COUNT, SUM, or AVG values.',
      },
      {
        question: 'Does AVG(column) treat NULL values as zero?',
        answer:
          'No. AVG ignores NULL rows completely and divides only by COUNT(column). Wrap nullable values in COALESCE(column, 0) if missing values should count as zero.',
      },
    ],
  },
  'mod-05-joins': {
    title: 'SQL JOIN Practice – Module 05 | SQL Revision Lab',
    description:
      'Master SQL JOIN practice with interactive INNER JOIN, LEFT JOIN, anti-join, SELF JOIN, CROSS JOIN, and join fan-out prevention exercises.',
    primaryKeyword: 'SQL JOIN practice',
    robots: 'index, follow',
    h1: 'Module 05: SQL JOIN Practice — Multi-Table Analysis & Fan-Out Safety',
    intro:
      'Strengthen your relational modeling skills with SQL JOIN practice across customers, orders, order items, products, and employees. Learn INNER JOIN, LEFT JOIN filter placement, anti-joins, SELF JOIN hierarchies, and preventing 1:N fan-out double counting.',
    relatedModules: ['mod-04-aggregations', 'mod-06-subqueries-sets'],
    faqs: [
      {
        question: 'Why does filtering a right-hand table in WHERE break a LEFT JOIN?',
        answer:
          'Unmatched rows from the left table have NULL in all right-table columns. Testing right_table.col = value in WHERE rejects those NULL rows and silently turns your LEFT JOIN into an INNER JOIN.',
      },
      {
        question: 'How do you find records in table A that have no match in table B?',
        answer:
          'Use the anti-join pattern: LEFT JOIN table B on the join key, then filter WHERE B.primary_key IS NULL.',
      },
    ],
  },
  'mod-06-subqueries-sets': {
    title: 'SQL Subquery Exercises – Module 06 | SQL Revision Lab',
    description:
      'Solve SQL subquery exercises covering scalar subqueries, correlated subqueries, NOT EXISTS vs NOT IN NULL traps, UNION ALL, INTERSECT, and EXCEPT.',
    primaryKeyword: 'SQL subquery exercises',
    robots: 'index, follow',
    h1: 'Module 06: SQL Subquery Exercises — Scalar, Correlated & Set Operations',
    intro:
      'Go beyond single-pass queries with SQL subquery exercises and set operations. Compute dynamic thresholds with scalar and correlated subqueries, avoid the classic NOT IN NULL trap with NOT EXISTS, and combine datasets via UNION ALL, INTERSECT, and EXCEPT.',
    relatedModules: ['mod-05-joins', 'mod-07-ctes-views'],
    faqs: [
      {
        question: 'Why is NOT EXISTS safer than NOT IN in SQL subqueries?',
        answer:
          'If a subquery returns even one NULL value, x NOT IN (...) evaluates to UNKNOWN for every row and returns zero results. NOT EXISTS tests row existence cleanly regardless of NULLs.',
      },
      {
        question: 'When should you prefer UNION ALL over UNION?',
        answer:
          'Use UNION ALL whenever duplicates are impossible or should be kept, because it avoids the extra sort or hash deduplication step required by UNION.',
      },
    ],
  },
  'mod-07-ctes-views': {
    title: 'SQL CTE Practice – Module 07 | SQL Revision Lab',
    description:
      'Build modular SQL pipelines with SQL CTE practice: single WITH clauses, chained multi-step CTEs, WITH RECURSIVE hierarchies, calendar spines, and Views.',
    primaryKeyword: 'SQL CTE practice',
    robots: 'index, follow',
    h1: 'Module 07: SQL CTE Practice — WITH Clauses, Recursive Queries & Views',
    intro:
      'Structure complex multi-grain analytics cleanly with SQL CTE practice. Chain sequential WITH blocks, traverse org-chart hierarchies and generate contiguous monthly spines using WITH RECURSIVE, and encapsulate logic in reusable Views.',
    relatedModules: ['mod-06-subqueries-sets', 'mod-08-window-functions'],
    faqs: [
      {
        question: 'Can you chain multiple CTEs in a single SQL query?',
        answer:
          'Yes. Write WITH once at the top and separate each named CTE block with a comma so later CTEs can query earlier ones top-to-bottom.',
      },
      {
        question: 'What are the required parts of a recursive CTE?',
        answer:
          'A WITH RECURSIVE query needs an anchor member (starting rows), a UNION ALL or UNION separator, a recursive member referencing the CTE itself, and a WHERE termination condition.',
      },
    ],
  },
  'mod-08-window-functions': {
    title: 'SQL Window Functions Exercises – Module 08 | SQL Revision Lab',
    description:
      'Practice SQL window functions exercises: OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, running totals, and rolling moving averages.',
    primaryKeyword: 'SQL window functions exercises',
    robots: 'index, follow',
    h1: 'Module 08: SQL Window Functions Exercises — Ranking, LAG & Running Totals',
    intro:
      'Master senior analytics queries through SQL window functions exercises. Compare ROW_NUMBER vs RANK vs DENSE_RANK, calculate period-over-period changes with LAG and LEAD, and write exact running totals and moving averages with ROWS BETWEEN.',
    relatedModules: ['mod-07-ctes-views', 'mod-09-strings-dates-cleaning'],
    faqs: [
      {
        question: 'Why must ROW_NUMBER() be wrapped in a CTE before filtering with WHERE?',
        answer:
          'Window functions execute after FROM, WHERE, GROUP BY, and HAVING. Wrapping the ranking query inside a CTE allows the outer SELECT to filter WHERE rn <= N.',
      },
      {
        question: 'Why should running totals specify ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW?',
        answer:
          'When ORDER BY is used inside SUM() OVER without a frame, SQL defaults to RANGE BETWEEN, which lumps tied dates together instead of accumulating strictly row by row.',
      },
    ],
  },
  'mod-09-strings-dates-cleaning': {
    title: 'SQL String and Date Functions – Module 09 | SQL Revision Lab',
    description:
      'Learn SQL string and date functions in SQLite: TRIM, SUBSTR, INSTR, REPLACE, STRFTIME, JULIANDAY, CAST, and ROW_NUMBER deduplication.',
    primaryKeyword: 'SQL string and date functions',
    robots: 'index, follow',
    h1: 'Module 09: SQL String and Date Functions — Text Parsing & Data Cleaning',
    intro:
      'Clean raw exports directly inside your database using SQL string and date functions. Parse domains with 1-indexed SUBSTR and INSTR, format monthly and quarterly cohorts with STRFTIME, compute exact day differences via JULIANDAY, and deduplicate duplicate records.',
    relatedModules: ['mod-08-window-functions', 'mod-10-ddl-dml-optimization'],
    faqs: [
      {
        question: 'Are SQL string functions like SUBSTR and INSTR 0-indexed or 1-indexed?',
        answer:
          'Standard SQL and SQLite use 1-based indexing for SUBSTR and INSTR. Passing 0 as the start index shifts one position before the first character and returns fewer characters than expected.',
      },
      {
        question: 'How do you deduplicate rows in SQL keeping the earliest or latest record?',
        answer:
          'Partition ROW_NUMBER() by the duplicate key ordered by timestamp and unique ID inside a CTE, then keep rows where rn = 1.',
      },
    ],
  },
  'mod-10-ddl-dml-optimization': {
    title: 'SQL DDL and DML Practice – Module 10 | SQL Revision Lab',
    description:
      'Hands-on SQL DDL and DML practice: CREATE TABLE, constraints, INSERT/UPDATE/DELETE safety, B-Tree indexes, EXPLAIN QUERY PLAN, and SARGable queries.',
    primaryKeyword: 'SQL DDL and DML practice',
    robots: 'index, follow',
    h1: 'Module 10: SQL DDL and DML Practice — Constraints, Indexes & Optimization',
    intro:
      'Protect data integrity and speed up slow queries with SQL DDL and DML practice. Design constrained schemas with PRIMARY KEY, FOREIGN KEY, and CHECK constraints, stage summary tables, inspect EXPLAIN QUERY PLAN, and rewrite non-SARGable filters for index seeks.',
    relatedModules: ['mod-09-strings-dates-cleaning', 'mod-05-joins'],
    faqs: [
      {
        question: 'What makes a SQL WHERE filter SARGable?',
        answer:
          'A predicate is SARGable when the indexed column stays bare on one side of the comparison (such as order_date >= \'2024-01-01\') instead of being wrapped in functions like STRFTIME or LOWER.',
      },
      {
        question: 'What is the difference between DELETE and DROP TABLE?',
        answer:
          'DELETE removes specific rows matching a WHERE filter while keeping the table schema and indexes intact, whereas DROP TABLE permanently removes the table definition, constraints, indexes, and all rows.',
      },
    ],
  },
};

export const PAGE_SEO_MAP: Record<
  'home' | 'curriculumIndex' | 'sandbox' | 'interview' | 'progress' | 'docs' | 'learnIndex',
  PageSeoMetadata
> = {
  home: {
    title: 'SQL Practice Online – SQL Revision Lab | Free Interactive Studio',
    description:
      'Master SQL practice online with 10 structured modules, 48 interactive SQLite exercises, live browser query execution, and Data Analyst SQL interview prep.',
    primaryKeyword: 'SQL practice online',
    robots: 'index, follow',
    h1: 'Master SQL Through Hands-on Practice',
    intro:
      'Learn SQL from fundamentals to advanced queries through interactive exercises, practical examples, and interview preparation.',
    faqs: HOMEPAGE_FAQS,
  },
  curriculumIndex: {
    title: '10-Module SQL Curriculum – From Basics to Window Functions | SQL Revision Lab',
    description:
      'Follow a structured 10-module SQL learning path from SELECT foundations and JOINs to CTEs, Window Functions, and query optimization.',
    primaryKeyword: 'SQL curriculum',
    robots: 'index, follow',
    h1: '10-Module Structured SQL Curriculum',
    intro:
      'Work systematically from SQL basics for beginners through aggregations, relational joins, CTEs, window functions, and performance tuning.',
  },
  sandbox: {
    title: 'Interactive SQL Exercises & Practice Arena – SQL Revision Lab',
    description:
      'Solve 48 interactive SQL exercises across Hospital and NovaCommerce databases or run custom SQLite queries in our free browser playground.',
    primaryKeyword: 'Interactive SQL exercises',
    robots: 'index, follow',
    h1: 'Interactive SQL Exercises & Live Practice Arena',
    intro:
      'Sharpen your query-writing speed with 48 interactive SQL exercises across Easy, Medium, and Hard tiers on two realistic schemas—Hospital DB and NovaCommerce DB—or switch to the Free Playground to test custom DDL, CTEs, and window functions.',
    sqlExampleTitle: 'Sample Query: Customer Spend & Completed Order Count',
    sqlExampleCode: `SELECT
  c.customer_id,
  c.full_name,
  COUNT(DISTINCT o.order_id) AS completed_orders,
  ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_paid
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id AND o.status = 'completed'
LEFT JOIN payments AS p
  ON o.order_id = p.order_id AND p.payment_status = 'paid'
GROUP BY c.customer_id, c.full_name
ORDER BY total_paid DESC, c.customer_id ASC;`,
    sqlExampleNote:
      'Notice how placing status predicates inside the LEFT JOIN ON clauses preserves zero-order customers while excluding failed payment retries.',
    relatedModules: ['mod-04-aggregations', 'mod-05-joins', 'mod-08-window-functions'],
    faqs: [
      {
        question: 'How many interactive SQL exercises are included in the Practice Arena?',
        answer:
          'You get 48 interactive SQL exercises: 18 clinical analytics drills on the Hospital database and 30 e-commerce challenges mapped to all 10 curriculum modules on NovaCommerce DB.',
      },
      {
        question: 'Can I create temporary tables or test CREATE INDEX in the Free Playground?',
        answer:
          'Yes. The Free Playground runs an isolated in-memory SQLite database where you can run DDL, DML, CTEs, window functions, and EXPLAIN QUERY PLAN, and click Reset DB anytime.',
      },
    ],
  },
  interview: {
    title: 'SQL Interview Questions & Timed Mock Lab – SQL Revision Lab',
    description:
      'Practice 18 real Data Analyst SQL interview questions across 13 topics—conceptual traps, debugging, and live SQLite coding—plus timed mock assessments.',
    primaryKeyword: 'SQL interview questions',
    robots: 'index, follow',
    h1: 'SQL Interview Questions & Timed Mock Lab',
    intro:
      'Prepare for technical screens with curated SQL interview questions spanning conceptual pitfalls, output prediction, bug fixing, and live SQLite query writing across 13 high-frequency Data Analyst categories.',
    sqlExampleTitle: 'Classic Interview Pattern: Fixing the LEFT JOIN + WHERE Trap',
    sqlExampleCode: `SELECT
  c.customer_id,
  c.full_name,
  COUNT(o.order_id) AS completed_orders
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id
  AND o.status = 'completed'
GROUP BY c.customer_id, c.full_name
ORDER BY completed_orders DESC, c.customer_id ASC;`,
    sqlExampleNote:
      'Using COUNT(o.order_id) instead of COUNT(*) ensures preserved zero-order customers report 0 rather than 1.',
    relatedModules: ['mod-05-joins', 'mod-06-subqueries-sets', 'mod-08-window-functions'],
    faqs: [
      {
        question: 'What types of SQL interview questions appear in Data Analyst technical screens?',
        answer:
          'Technical screens typically mix SQL logical execution order, NULL behavior in COUNT/NOT IN, LEFT JOIN filtering traps, GROUP BY + HAVING aggregations, self-joins, and window ranking functions like ROW_NUMBER and DENSE_RANK.',
      },
      {
        question: 'How do the timed SQL mock assessments work?',
        answer:
          'Choose either an 8-question Quick Screen (12 minutes) or a 12-question Full Technical Round (20 minutes). Live SQL coding tasks are auto-checked against the SQLite engine alongside conceptual multiple-choice questions.',
      },
    ],
  },
  progress: {
    title: 'Progress Analytics & Mistakes Log – SQL Revision Lab',
    description:
      'Personal SQL learning progress analytics, exercise accuracy metrics, weak-topic queue, and mistakes revision log.',
    primaryKeyword: 'SQL progress tracker',
    robots: 'noindex, follow',
    h1: 'Progress Analytics & Mistakes Log',
    intro:
      'Track module mastery, exercise accuracy, weak-topic revision priorities, and personal SQL mistakes.',
  },
  docs: {
    title: 'SQL Lab Files, Schemas & Cheatsheet Mapper – SQL Revision Lab',
    description:
      'Browse and download 37 SQL markdown guides, dataset schemas, practice scripts, and map your personal SQL cheatsheet against the 10-module syllabus.',
    primaryKeyword: 'SQL cheatsheet and schemas',
    robots: 'index, follow',
    h1: 'SQL Lab Files & Cheatsheet Coverage Mapper',
    intro:
      'Inspect complete Markdown curriculum summaries, dataset documentation, and cross-reference your personal SQL cheatsheet keywords against all 10 learning modules.',
  },
  learnIndex: {
    title: 'Learn SQL Guides & Practice Articles – SQL Revision Lab',
    description:
      'Read practical SQL tutorials and exercise collections covering 50 beginner SQL questions, SQL JOIN examples, GROUP BY, Window Functions, and fresher interview prep.',
    primaryKeyword: 'Learn SQL',
    robots: 'index, follow',
    h1: 'Learn SQL: Practical Guides & Exercise Collections',
    intro:
      'In-depth SQL study guides with clear learning objectives, verified SQLite examples, and hands-on practice questions linked directly to our interactive workspace.',
  },
};
