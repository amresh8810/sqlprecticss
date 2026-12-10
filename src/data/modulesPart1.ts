import { CurriculumModule } from './types';

export const MODULES_PART_1: CurriculumModule[] = [
  {
    id: 'mod-01-foundations',
    number: 1,
    title: 'SQL Foundations & Query Anatomy',
    subtitle: 'SELECT, DISTINCT, aliases, expressions, LIMIT, and logical execution order',
    track: 'Core Foundation',
    estimatedMinutes: 35,
    prerequisites: [],
    subtopics: [
      'SELECT & column projection',
      'DISTINCT deduplication',
      'Column & table aliases (AS)',
      'Calculated expressions & arithmetic',
      'LIMIT & OFFSET pagination',
      'SQL logical query execution order'
    ],
    conceptExplanation: {
      overview:
        'SQL (Structured Query Language) is a declarative language: you describe what result set you want, and the database query optimizer decides how to fetch it. Every analytical query begins with projecting columns from a table, deriving computed metrics, and shaping the returned rows cleanly.',
      whyItExists:
        'Relational tables store raw normalized facts across dozens of columns. Analysts rarely need every column or duplicate values; projection (SELECT), deduplication (DISTINCT), and computed expressions let you transform raw records into readable business KPIs without altering underlying tables.',
      realWorldAnalyticsUse:
        'Used daily when inspecting new tables, computing unit margins (unit_price - cost_price), generating distinct lists of active customer countries, or previewing top N records during exploratory data analysis (EDA).',
      interviewImportance:
        'Interviewers frequently test whether you understand SQL logical execution order (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT), because it explains why a column alias created in SELECT cannot be referenced inside WHERE.'
    },
    syntax: {
      standardSyntax: `SELECT [DISTINCT] column_or_expression AS alias_name
FROM table_name
[ORDER BY sort_expression ASC | DESC]
[LIMIT row_count OFFSET skip_count];`,
      components: [
        { part: 'SELECT', meaning: 'Specifies the columns, literals, or expressions to include in the output.' },
        { part: 'DISTINCT', meaning: 'Eliminates duplicate rows across all selected columns combined.' },
        { part: 'AS alias_name', meaning: 'Renames an output column or derived metric for readability.' },
        { part: 'FROM table_name', meaning: 'Identifies the source table or view evaluated first in logical execution.' },
        { part: 'LIMIT / OFFSET', meaning: 'Caps the number of returned rows and optionally skips leading rows.' }
      ],
      rulesAndRestrictions: [
        'Use single quotes for string literals (\'India\'), and double quotes only for identifiers with spaces.',
        'Avoid SELECT * in production analytics queries—explicitly name needed columns for clarity and I/O efficiency.',
        'Integer division in SQLite truncates decimals (e.g., 5 / 2 = 2); multiply by 1.0 or cast to REAL for decimal math.',
        'DISTINCT applies to the entire tuple of selected columns, not just the first column.'
      ]
    },
    examples: [
      {
        id: 'm1-ex1',
        level: 'Beginner',
        title: 'Inspect Distinct Customer Countries',
        businessQuestion: 'Which countries do our registered customers come from?',
        query: `SELECT DISTINCT country
FROM customers
ORDER BY country ASC;`,
        lineByLine: [
          { line: 'SELECT DISTINCT country', explanation: 'Selects unique values from the country column.' },
          { line: 'FROM customers', explanation: 'Reads records from the customers table.' },
          { line: 'ORDER BY country ASC;', explanation: 'Sorts the deduplicated countries alphabetically.' }
        ],
        expectedOutputSummary: '6 unique countries: Germany, India, Ireland, Poland, Singapore, South Korea.',
        whyItWorks: 'Although 12 customers exist with multiple buyers in India and Singapore, DISTINCT collapses identical country values into one row per country.'
      },
      {
        id: 'm1-ex2',
        level: 'Intermediate',
        title: 'Derived Profit Margin per Product',
        businessQuestion: 'Calculate dollar profit and gross margin percentage for every active product.',
        query: `SELECT
  sku,
  product_name,
  unit_price,
  cost_price,
  ROUND(unit_price - cost_price, 2) AS unit_profit,
  ROUND(((unit_price - cost_price) / unit_price) * 100.0, 1) AS margin_pct
FROM products
WHERE is_active = 1
ORDER BY margin_pct DESC;`,
        lineByLine: [
          { line: 'ROUND(unit_price - cost_price, 2) AS unit_profit', explanation: 'Subtracts cost from price and assigns a clear alias.' },
          { line: 'ROUND(((unit_price - cost_price) / unit_price) * 100.0, 1)', explanation: 'Computes percentage margin rounded to 1 decimal place.' },
          { line: 'WHERE is_active = 1', explanation: 'Filters out discontinued products before computing SELECT.' },
          { line: 'ORDER BY margin_pct DESC;', explanation: 'Orders by the SELECT alias (allowed because ORDER BY runs after SELECT).' }
        ],
        expectedOutputSummary: '9 active products ranked from highest gross margin (~73.5% for Braided Thunderbolt 4 Cable) down to ~39.4%.',
        whyItWorks: 'Because ORDER BY executes after SELECT in SQL logical order, referencing the margin_pct alias in ORDER BY is valid.'
      },
      {
        id: 'm1-ex3',
        level: 'Advanced',
        title: 'Paginated High-Value Line Items',
        businessQuestion: 'Find the 2nd and 3rd highest-revenue order line items using pagination.',
        query: `SELECT
  order_item_id,
  order_id,
  product_id,
  quantity,
  unit_price,
  ROUND(quantity * unit_price, 2) AS line_revenue
FROM order_items
ORDER BY line_revenue DESC, order_item_id ASC
LIMIT 2 OFFSET 1;`,
        lineByLine: [
          { line: 'ROUND(quantity * unit_price, 2) AS line_revenue', explanation: 'Computes gross line-item revenue.' },
          { line: 'ORDER BY line_revenue DESC, order_item_id ASC', explanation: 'Applies deterministic tie-breaking with order_item_id.' },
          { line: 'LIMIT 2 OFFSET 1;', explanation: 'Skips the #1 highest row and returns rows #2 and #3.' }
        ],
        expectedOutputSummary: 'Returns 2 rows (order_item_id 1 and 21, both with line_revenue = 858.00) right after the top item (1287.00).',
        whyItWorks: 'Adding a unique secondary sort key (order_item_id) guarantees consistent pagination across repeated executions.'
      }
    ],
    commonMistakes: [
      {
        title: 'Referencing a SELECT alias inside WHERE',
        category: 'Logical',
        wrongSql: `SELECT product_name, (unit_price - cost_price) AS profit
FROM products
WHERE profit > 100;`,
        whyWrong: 'WHERE runs before SELECT in logical execution order, so the alias profit does not exist yet during WHERE filtering.',
        fixedSql: `SELECT product_name, (unit_price - cost_price) AS profit
FROM products
WHERE (unit_price - cost_price) > 100;`,
        howToIdentify: 'Look for errors like "no such column: profit" when filtering on a calculated column.'
      },
      {
        title: 'Using LIMIT without ORDER BY',
        category: 'Logical',
        wrongSql: `SELECT order_id, order_date FROM orders LIMIT 5;`,
        whyWrong: 'Without ORDER BY, SQL engines return an arbitrary physical storage order, making "first 5" non-deterministic.',
        fixedSql: `SELECT order_id, order_date FROM orders ORDER BY order_date DESC, order_id DESC LIMIT 5;`,
        howToIdentify: 'Whenever a business prompt asks for "top", "latest", or "first N", verify an ORDER BY clause is present.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'SQL logical order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.',
        'Aliases defined in SELECT work in ORDER BY, not in WHERE or GROUP BY (in standard SQL).',
        'Multiply integers by 1.0 when computing percentages to avoid integer division truncation.'
      ],
      syntaxToRemember: `SELECT DISTINCT col1, (col2 * 1.0 / col3) AS ratio
FROM tbl
WHERE col2 > 0
ORDER BY ratio DESC
LIMIT 10 OFFSET 0;`,
      interviewQuestions: [
        {
          question: 'Why cannot a column alias defined in SELECT be used in the WHERE clause?',
          conciseAnswer: 'Because WHERE is evaluated before SELECT in SQL logical query execution order.'
        },
        {
          question: 'What is the difference between SELECT DISTINCT col1, col2 and SELECT DISTINCT col1?',
          conciseAnswer: 'DISTINCT applies to the full combination of all selected columns, returning unique pairs rather than unique single values.'
        }
      ],
      memoryTrick: 'Execution order mnemonic: "Fast Wizards Grow Healthy Salad Dressing On Lettuce" = FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.'
    },
    exercises: [
      {
        id: 'm1-ex-b',
        moduleId: 'mod-01-foundations',
        level: 'Beginner',
        title: 'Unique Customer Cities and Countries',
        problemStatement: 'List every unique combination of city and country from the customers table, ordered alphabetically by country and then city.',
        businessContext: 'Marketing wants an exact geographic directory of cities where NovaCommerce has acquired customers.',
        relevantTables: ['customers'],
        expectedOutputDescription: 'Two columns (city, country) with duplicate city/country pairs removed, sorted by country ASC, city ASC.',
        starterSql: `-- Write your query below\nSELECT \nFROM customers;`,
        hints: [
          'Use DISTINCT across both city and country columns.',
          'Sort using ORDER BY country ASC, city ASC.'
        ],
        solutionSql: `SELECT DISTINCT city, country
FROM customers
ORDER BY country ASC, city ASC;`,
        solutionExplanation: 'DISTINCT eliminates duplicate (city, country) pairs such as the two customers in Singapore and two in Mumbai, then sorts cleanly.',
        orderMatters: true
      },
      {
        id: 'm1-ex-i',
        moduleId: 'mod-01-foundations',
        level: 'Intermediate',
        title: 'Product Inventory Valuation',
        problemStatement: 'For all products with stock_qty > 0, return product_name, stock_qty, unit_price, and a computed column inventory_retail_value (stock_qty * unit_price), sorted from highest inventory value to lowest.',
        businessContext: 'Finance needs to audit the retail value of current warehouse stock across active SKUs.',
        relevantTables: ['products'],
        expectedOutputDescription: '4 columns: product_name, stock_qty, unit_price, inventory_retail_value sorted descending by inventory_retail_value.',
        starterSql: `-- Compute inventory_retail_value for in-stock products\n`,
        hints: [
          'Filter out zero-stock products using WHERE stock_qty > 0.',
          'Multiply stock_qty * unit_price and alias it as inventory_retail_value.'
        ],
        solutionSql: `SELECT
  product_name,
  stock_qty,
  unit_price,
  ROUND(stock_qty * unit_price, 2) AS inventory_retail_value
FROM products
WHERE stock_qty > 0
ORDER BY inventory_retail_value DESC;`,
        solutionExplanation: 'Filters out the legacy out-of-stock item, computes stock valuation per SKU, and orders descending.',
        orderMatters: true
      },
      {
        id: 'm1-ex-a',
        moduleId: 'mod-01-foundations',
        level: 'Advanced',
        title: 'Second & Third Highest Paid Employees',
        problemStatement: 'Retrieve the full_name, role, and salary of the employees ranking 2nd and 3rd in salary across the company.',
        businessContext: 'HR benchmarking requires identifying compensation immediately below the CEO tier.',
        relevantTables: ['employees'],
        expectedOutputDescription: '2 rows with full_name, role, salary ordered by salary DESC (Priya Nair and Rohan Kulkarni).',
        starterSql: `-- Return the 2nd and 3rd highest salaried employees\n`,
        hints: [
          'Order employees by salary DESC, emp_id ASC.',
          'Use LIMIT 2 OFFSET 1 to skip the single highest salary.'
        ],
        solutionSql: `SELECT full_name, role, salary
FROM employees
ORDER BY salary DESC, emp_id ASC
LIMIT 2 OFFSET 1;`,
        solutionExplanation: 'Sorting descending puts the CEO ($240,000) first; OFFSET 1 skips row 1 and LIMIT 2 returns rows 2 and 3.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm1-q1',
        question: 'Which clause executes FIRST logically in a standard SQL SELECT query?',
        options: ['SELECT', 'WHERE', 'FROM', 'ORDER BY'],
        correctIndex: 2,
        explanation: 'The database first identifies and joins source tables in FROM before filtering (WHERE) or projecting columns (SELECT).'
      },
      {
        id: 'm1-q2',
        question: 'What does SELECT DISTINCT city, country FROM customers return?',
        options: [
          'Only rows where city equals country',
          'Unique combinations of city and country',
          'Unique cities paired with the first matching country',
          'A syntax error because DISTINCT only accepts one column'
        ],
        correctIndex: 1,
        explanation: 'DISTINCT applies across all columns in the SELECT list, returning each unique tuple.'
      },
      {
        id: 'm1-q3',
        question: 'In SQLite, what does SELECT 7 / 2 AS result; evaluate to?',
        options: ['3.5', '3', '4', 'NULL'],
        correctIndex: 1,
        explanation: 'Dividing two integers performs integer division in SQLite, truncating the decimal to 3.'
      },
      {
        id: 'm1-q4',
        question: 'Why does LIMIT 5 OFFSET 5 return rows 6 through 10?',
        options: [
          'OFFSET skips the first 5 rows and LIMIT returns up to 5 rows after that',
          'LIMIT specifies the ending row index',
          'OFFSET multiplies the page size by 5',
          'SQLite 1-indexes OFFSET from row 6'
        ],
        correctIndex: 0,
        explanation: 'OFFSET N skips N rows in the sorted result set, and LIMIT M returns the next M rows.'
      }
    ]
  },
  {
    id: 'mod-02-filtering-sorting',
    number: 2,
    title: 'Filtering, Sorting & Pattern Matching',
    subtitle: 'WHERE predicates, operator precedence, IN, BETWEEN, LIKE, and multi-column sorting',
    track: 'Core Foundation',
    estimatedMinutes: 40,
    prerequisites: ['mod-01-foundations'],
    subtopics: [
      'Comparison operators (=, !=, <>, <, <=, >, >=)',
      'Boolean precedence (NOT > AND > OR)',
      'IN, NOT IN, and range filtering with BETWEEN',
      'Pattern matching with LIKE (%, _) and GLOB',
      'Multi-column ORDER BY and NULLS FIRST/LAST'
    ],
    conceptExplanation: {
      overview:
        'Filtering narrows millions of rows down to the exact cohort required for analysis, while sorting imposes deterministic business ordering. Mastering boolean precedence and pattern matching prevents silent data bugs where wrong rows slip into KPI reports.',
      whyItExists:
        'Real databases hold cancelled orders, test accounts, and mixed geographies. Analysts must isolate specific customer segments, date windows, and SKU families reliably before aggregating.',
      realWorldAnalyticsUse:
        'Segmenting Q3 completed orders in India, matching SKU prefixes like ELEC-%, or flagging orders above a revenue threshold with specific status exclusions.',
      interviewImportance:
        'A classic interview trap is combining AND and OR without parentheses, or using BETWEEN on timestamps without realizing upper bounds can drop end-of-day records.'
    },
    syntax: {
      standardSyntax: `SELECT columns
FROM table_name
WHERE condition1 AND (condition2 OR condition3)
  AND col_name IN ('val1', 'val2')
  AND date_col BETWEEN '2024-01-01' AND '2024-06-30'
  AND text_col LIKE 'prefix%'
ORDER BY col1 DESC, col2 ASC NULLS LAST;`,
      components: [
        { part: 'AND / OR / NOT', meaning: 'Combines predicates; NOT binds tightest, then AND, then OR.' },
        { part: 'IN (list)', meaning: 'Matches any value in a discrete set cleanly instead of chained ORs.' },
        { part: 'BETWEEN a AND b', meaning: 'Inclusive range check equivalent to col >= a AND col <= b.' },
        { part: 'LIKE pattern', meaning: 'Case-insensitive (in SQLite ASCII) wildcard match: % (0+ chars), _ (exactly 1 char).' },
        { part: 'NULLS FIRST / LAST', meaning: 'Explicitly controls where NULL values appear when sorting.' }
      ],
      rulesAndRestrictions: [
        'Always wrap mixed AND / OR conditions in parentheses to make intent unambiguous.',
        'BETWEEN is inclusive on both endpoints; for DATETIME strings with timestamps, prefer >= start AND < next_day.',
        'In SQLite, LIKE is case-insensitive for ASCII characters by default, whereas GLOB is case-sensitive and uses * and ?.',
        'NOT IN fails silently (returns 0 rows) if the list contains a NULL value—prefer NOT EXISTS for subqueries.'
      ]
    },
    examples: [
      {
        id: 'm2-ex1',
        level: 'Beginner',
        title: 'Filter Enterprise & SMB Customers in India',
        businessQuestion: 'Find all customers in India who belong to either the Enterprise or SMB segment.',
        query: `SELECT customer_id, full_name, city, segment
FROM customers
WHERE country = 'India'
  AND segment IN ('Enterprise', 'SMB')
ORDER BY segment ASC, full_name ASC;`,
        lineByLine: [
          { line: "WHERE country = 'India'", explanation: 'Restricts rows to India.' },
          { line: "AND segment IN ('Enterprise', 'SMB')", explanation: 'Matches either B2B segment cleanly.' },
          { line: 'ORDER BY segment ASC, full_name ASC;', explanation: 'Sorts alphabetically by segment, then name.' }
        ],
        expectedOutputSummary: '5 Indian B2B customers across Bengaluru, Mumbai, Pune, and Kolkata.',
        whyItWorks: 'IN avoids repeating segment = ... OR segment = ..., which also eliminates operator precedence mistakes.'
      },
      {
        id: 'm2-ex2',
        level: 'Intermediate',
        title: 'Pattern Matching on SKUs and Product Names',
        businessQuestion: 'Locate all active products whose SKU starts with ELEC- or ACC- and cost between $50 and $300.',
        query: `SELECT sku, product_name, unit_price
FROM products
WHERE is_active = 1
  AND (sku LIKE 'ELEC-%' OR sku LIKE 'ACC-%')
  AND unit_price BETWEEN 50 AND 300
ORDER BY unit_price DESC;`,
        lineByLine: [
          { line: "(sku LIKE 'ELEC-%' OR sku LIKE 'ACC-%')", explanation: 'Parentheses bind the OR condition tightly before combining with AND.' },
          { line: 'AND unit_price BETWEEN 50 AND 300', explanation: 'Inclusive price window [$50, $300].' }
        ],
        expectedOutputSummary: '3 products: Headphones ($249), Keyboard ($139), Wireless Mouse ($79).',
        whyItWorks: 'Without parentheses around the OR clause, is_active = 1 AND sku LIKE ELEC-% would bind together, letting inactive ACC-% rows leak into the output.'
      },
      {
        id: 'm2-ex3',
        level: 'Advanced',
        title: 'Explicit NULL Ordering in Sales Rep Audit',
        businessQuestion: 'List 2024 H1 orders showing unassisted (NULL sales_rep_id) orders first, then sorted by order_date.',
        query: `SELECT order_id, customer_id, order_date, status, sales_rep_id
FROM orders
WHERE order_date BETWEEN '2024-01-01' AND '2024-06-30'
ORDER BY sales_rep_id ASC NULLS FIRST, order_date ASC;`,
        lineByLine: [
          { line: "WHERE order_date BETWEEN '2024-01-01' AND '2024-06-30'", explanation: 'Filters ISO-8601 date strings for H1 2024.' },
          { line: 'ORDER BY sales_rep_id ASC NULLS FIRST', explanation: 'Forces self-serve orders (NULL sales_rep_id) to the top for audit.' }
        ],
        expectedOutputSummary: '10 orders from H1 2024 with order 1005 (sales_rep_id = NULL) appearing at the very top.',
        whyItWorks: 'ISO-8601 dates (YYYY-MM-DD) sort lexicographically in chronological order, and NULLS FIRST guarantees consistent placement across SQL dialects.'
      }
    ],
    commonMistakes: [
      {
        title: 'Missing parentheses around OR with AND',
        category: 'Logical',
        wrongSql: `SELECT * FROM orders
WHERE status = 'cancelled' OR status = 'returned' AND shipping_fee > 10;`,
        whyWrong: 'AND has higher precedence than OR, so this reads as status = cancelled OR (status = returned AND shipping_fee > 10), returning cancelled orders even when shipping_fee <= 10.',
        fixedSql: `SELECT * FROM orders
WHERE (status = 'cancelled' OR status = 'returned') AND shipping_fee > 10;`,
        howToIdentify: 'Inspect any WHERE clause mixing AND and OR without parentheses.'
      },
      {
        title: 'Using = NULL instead of IS NULL',
        category: 'Logical',
        wrongSql: `SELECT * FROM customers WHERE email = NULL;`,
        whyWrong: 'In SQL three-valued logic, comparing anything to NULL with = evaluates to UNKNOWN, returning zero rows.',
        fixedSql: `SELECT * FROM customers WHERE email IS NULL;`,
        howToIdentify: 'Never use = NULL or != NULL; always use IS NULL or IS NOT NULL.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'Precedence order: parentheses -> NOT -> AND -> OR.',
        'BETWEEN a AND b is inclusive of both a and b.',
        'LIKE uses % (zero or more chars) and _ (single character).',
        'Use NULLS FIRST / NULLS LAST to control NULL sort placement explicitly.'
      ],
      syntaxToRemember: `WHERE col1 IN ('A', 'B')
  AND (col2 LIKE 'PRO%' OR col3 BETWEEN 10 AND 50)
ORDER BY col4 DESC NULLS LAST;`,
      interviewQuestions: [
        {
          question: 'What is the difference between % and _ in a LIKE pattern?',
          conciseAnswer: '% matches zero or more characters of any length; _ matches exactly one single character.'
        },
        {
          question: 'Why is >= start AND < end_plus_one safer than BETWEEN for timestamp columns?',
          conciseAnswer: 'BETWEEN 2024-01-01 AND 2024-01-31 treats the upper bound as 2024-01-31 00:00:00, dropping all events later that day.'
        }
      ],
      memoryTrick: 'NAO precedence: NOT before AND before OR — just like multiplication before addition in math.'
    },
    exercises: [
      {
        id: 'm2-ex-b',
        moduleId: 'mod-02-filtering-sorting',
        level: 'Beginner',
        title: 'High-Salary Analytics & Sales Staff',
        problemStatement: 'Return full_name, role, and salary for employees earning at least 110,000, sorted from highest salary to lowest.',
        businessContext: 'Compensation review for senior individual contributors and leadership.',
        relevantTables: ['employees'],
        expectedOutputDescription: 'Rows with salary >= 110000 ordered by salary DESC.',
        starterSql: `-- Filter employees with salary >= 110000\n`,
        hints: [
          'Use WHERE salary >= 110000.',
          'Order by salary DESC.'
        ],
        solutionSql: `SELECT full_name, role, salary
FROM employees
WHERE salary >= 110000
ORDER BY salary DESC;`,
        solutionExplanation: 'Returns the 5 employees earning $110,000 or more sorted descending.',
        orderMatters: true
      },
      {
        id: 'm2-ex-i',
        moduleId: 'mod-02-filtering-sorting',
        level: 'Intermediate',
        title: 'Q3 2024 Completed or Shipped Orders',
        problemStatement: 'List order_id, customer_id, order_date, and status for orders placed in Q3 2024 (2024-07-01 through 2024-09-30) whose status is either completed or shipped, sorted chronologically by order_date ASC.',
        businessContext: 'Operations needs a list of fulfilled Q3 orders for quarterly shipping reconciliation.',
        relevantTables: ['orders'],
        expectedOutputDescription: '5 orders in Q3 2024 that are completed or shipped, ordered by order_date ASC.',
        starterSql: `-- Filter Q3 2024 completed or shipped orders\n`,
        hints: [
          "Use BETWEEN '2024-07-01' AND '2024-09-30' on order_date.",
          "Combine with status IN ('completed', 'shipped')."
        ],
        solutionSql: `SELECT order_id, customer_id, order_date, status
FROM orders
WHERE order_date BETWEEN '2024-07-01' AND '2024-09-30'
  AND status IN ('completed', 'shipped')
ORDER BY order_date ASC;`,
        solutionExplanation: 'Uses inclusive Q3 date bounds and IN filtering to pull orders 1011 through 1015.',
        orderMatters: true
      },
      {
        id: 'm2-ex-a',
        moduleId: 'mod-02-filtering-sorting',
        level: 'Advanced',
        title: 'Pattern-Matched Ergonomic & Audio SKUs',
        problemStatement: 'Find sku, product_name, unit_price, and stock_qty for active products whose SKU starts with AUD- or FURN-, OR whose product_name contains "Wireless" (regardless of SKU), provided unit_price is under 350. Sort by unit_price DESC.',
        businessContext: 'Merchandising is building a promotional catalog bundle under a $350 price ceiling.',
        relevantTables: ['products'],
        expectedOutputDescription: 'Matching active products under $350 sorted by unit_price DESC.',
        starterSql: `-- Mind your parentheses between AND and OR!\n`,
        hints: [
          'Group the SKU LIKE and product_name LIKE conditions inside parentheses.',
          'Check is_active = 1 AND unit_price < 350 outside the OR group.'
        ],
        solutionSql: `SELECT sku, product_name, unit_price, stock_qty
FROM products
WHERE is_active = 1
  AND unit_price < 350
  AND (sku LIKE 'AUD-%' OR sku LIKE 'FURN-%' OR product_name LIKE '%Wireless%')
ORDER BY unit_price DESC;`,
        solutionExplanation: 'Wrapping the three OR conditions inside parentheses prevents higher-priced or inactive items from bypassing unit_price < 350.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm2-q1',
        question: 'Which operator has the HIGHEST precedence in a SQL WHERE clause?',
        options: ['OR', 'AND', 'NOT', 'They evaluate strictly left-to-right'],
        correctIndex: 2,
        explanation: 'Parentheses override everything, followed by NOT, then AND, then OR.'
      },
      {
        id: 'm2-q2',
        question: 'Which pattern matches a 4-letter word starting with "S" and ending with "L"?',
        options: ["LIKE 'S%L'", "LIKE 'S__L'", "LIKE 'S_L'", "LIKE 'S*L'"],
        correctIndex: 1,
        explanation: 'Two underscores (__) represent two single characters between S and L, making 4 characters total.'
      },
      {
        id: 'm2-q3',
        question: 'What happens if you run WHERE status NOT IN (\'cancelled\', NULL)?',
        options: [
          'Returns all rows except cancelled',
          'Returns 0 rows because comparison with NULL yields UNKNOWN',
          'Throws a SQL syntax error',
          'Treats NULL as an empty string'
        ],
        correctIndex: 1,
        explanation: 'NOT IN expands to status != \'cancelled\' AND status != NULL; the second term is always UNKNOWN, causing the entire predicate to fail.'
      },
      {
        id: 'm2-q4',
        question: 'In ORDER BY discount_pct DESC NULLS LAST, where do NULL discounts appear?',
        options: ['At the top of the result set', 'At the bottom of the result set', 'They are filtered out', 'Randomly interleaved'],
        correctIndex: 1,
        explanation: 'NULLS LAST explicitly places NULL values after all non-NULL sorted rows.'
      }
    ]
  },
  {
    id: 'mod-03-null-case',
    number: 3,
    title: 'NULL Handling & Conditional Logic',
    subtitle: 'Three-valued logic, COALESCE, NULLIF, CASE WHEN branching, and conditional aggregation',
    track: 'Core Foundation',
    estimatedMinutes: 45,
    prerequisites: ['mod-02-filtering-sorting'],
    subtopics: [
      'SQL Three-Valued Logic (TRUE, FALSE, UNKNOWN)',
      'IS NULL / IS NOT NULL',
      'COALESCE and IFNULL',
      'NULLIF for safe division (preventing divide-by-zero)',
      'Searched & Simple CASE WHEN expressions',
      'Conditional aggregation (SUM(CASE WHEN ...))'
    ],
    conceptExplanation: {
      overview:
        'In SQL, NULL does not mean zero or an empty string—it represents an unknown or missing value. Standard comparison operators fail on NULL because comparing two unknowns is itself UNKNOWN. Conditional logic (COALESCE, NULLIF, CASE) lets analysts handle missingness safely and classify rows into business tiers.',
      whyItExists:
        'Real-world transactional data always has missing discounts, unassigned reps, or zero denominators. Without explicit NULL handling and CASE branching, averages skew, divisions crash, and segments disappear.',
      realWorldAnalyticsUse:
        'Replacing missing discount_pct with 0 via COALESCE, guarding conversion-rate ratios with NULLIF(denom, 0), bucketing customers into spending tiers, and pivoting status counts into columns using CASE inside SUM.',
      interviewImportance:
        'Conditional aggregation (SUM(CASE WHEN status = \'completed\' THEN 1 ELSE 0 END)) and NULL traps in COUNT/NOT IN are among the top 5 most-tested Data Analyst interview concepts.'
    },
    syntax: {
      standardSyntax: `-- NULL fallbacks and safe division
SELECT
  COALESCE(discount_pct, 0) AS effective_discount,
  amount / NULLIF(quantity, 0) AS avg_unit_amount,
  CASE
    WHEN salary >= 150000 THEN 'Executive'
    WHEN salary >= 100000 THEN 'Senior'
    ELSE 'Core'
  END AS compensation_band
FROM table_name;`,
      components: [
        { part: 'COALESCE(a, b, ...)', meaning: 'ANSI standard function returning the first non-NULL argument.' },
        { part: 'NULLIF(a, b)', meaning: 'Returns NULL if a = b, otherwise returns a—ideal for preventing division by zero.' },
        { part: 'CASE WHEN ... THEN ... ELSE ... END', meaning: 'Evaluates conditions top-to-bottom and returns the first match (or ELSE / NULL).' },
        { part: 'IS NULL / IS NOT NULL', meaning: 'The only reliable operators to test for missing values.' }
      ],
      rulesAndRestrictions: [
        'COALESCE is portable across SQLite, PostgreSQL, BigQuery, Snowflake, and SQL Server; IFNULL is dialect-specific.',
        'Any arithmetic with NULL (e.g., 100 + NULL) produces NULL unless wrapped in COALESCE.',
        'CASE stops at the first TRUE branch—always order overlapping thresholds from strictest/highest to lowest.',
        'Without an ELSE clause, unmatched rows in CASE return NULL.'
      ]
    },
    examples: [
      {
        id: 'm3-ex1',
        level: 'Beginner',
        title: 'Safe Default Discounts with COALESCE',
        businessQuestion: 'Display every order with its effective discount percentage (treating NULL as 0%).',
        query: `SELECT
  order_id,
  status,
  discount_pct AS raw_discount,
  COALESCE(discount_pct, 0.0) AS effective_discount
FROM orders
ORDER BY order_id ASC
LIMIT 8;`,
        lineByLine: [
          { line: 'discount_pct AS raw_discount', explanation: 'Preserves the raw column showing NULLs where no discount existed.' },
          { line: 'COALESCE(discount_pct, 0.0) AS effective_discount', explanation: 'Substitutes 0.0 whenever discount_pct is NULL.' }
        ],
        expectedOutputSummary: 'First 8 orders with orders 1002 and 1005 showing NULL raw_discount and 0.0 effective_discount.',
        whyItWorks: 'COALESCE evaluates left-to-right and stops at the first non-NULL value, preventing downstream math from turning into NULL.'
      },
      {
        id: 'm3-ex2',
        level: 'Intermediate',
        title: 'Employee Salary Band Classification',
        businessQuestion: 'Categorize employees into Executive (>=150k), Senior (100k–149k), and Core (<100k) compensation tiers.',
        query: `SELECT
  full_name,
  role,
  salary,
  CASE
    WHEN salary >= 150000 THEN 'Executive'
    WHEN salary >= 100000 THEN 'Senior'
    ELSE 'Core'
  END AS salary_tier
FROM employees
ORDER BY salary DESC;`,
        lineByLine: [
          { line: "WHEN salary >= 150000 THEN 'Executive'", explanation: 'Evaluated first for highest earners.' },
          { line: "WHEN salary >= 100000 THEN 'Senior'", explanation: 'Only reached if salary < 150000.' },
          { line: "ELSE 'Core' END AS salary_tier", explanation: 'Captures remaining employees cleanly.' }
        ],
        expectedOutputSummary: '10 employees tagged with Executive (3), Senior (3), and Core (4).',
        whyItWorks: 'Short-circuit evaluation guarantees an employee earning 165,000 hits Executive and does not fall through to Senior.'
      },
      {
        id: 'm3-ex3',
        level: 'Advanced',
        title: 'Pivot Order Statuses with Conditional Aggregation',
        businessQuestion: 'Produce a single-row executive summary counting completed, cancelled/returned, and in-flight orders plus completion rate.',
        query: `SELECT
  COUNT(*) AS total_orders,
  SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders,
  SUM(CASE WHEN status IN ('cancelled', 'returned') THEN 1 ELSE 0 END) AS lost_orders,
  SUM(CASE WHEN status IN ('shipped', 'processing') THEN 1 ELSE 0 END) AS in_flight_orders,
  ROUND(
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*), 0),
    1
  ) AS completion_rate_pct
FROM orders;`,
        lineByLine: [
          { line: "SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)", explanation: 'Counts rows matching the condition without needing separate queries.' },
          { line: 'NULLIF(COUNT(*), 0)', explanation: 'Guards against division-by-zero if the table were empty.' }
        ],
        expectedOutputSummary: '1 summary row: 20 total, 16 completed, 2 lost, 2 in-flight, 80.0% completion rate.',
        whyItWorks: 'Conditional aggregation pivots row categories into side-by-side KPI columns in one table scan.'
      }
    ],
    commonMistakes: [
      {
        title: 'Using != NULL to find non-missing rows',
        category: 'Logical',
        wrongSql: `SELECT full_name FROM customers WHERE email != NULL;`,
        whyWrong: 'email != NULL always evaluates to UNKNOWN, returning zero rows.',
        fixedSql: `SELECT full_name FROM customers WHERE email IS NOT NULL;`,
        howToIdentify: 'Verify all NULL checks use IS NULL or IS NOT NULL.'
      },
      {
        title: 'Misordered CASE thresholds',
        category: 'Logical',
        wrongSql: `SELECT full_name,
  CASE
    WHEN salary >= 80000 THEN 'Mid'
    WHEN salary >= 150000 THEN 'High'
    ELSE 'Entry'
  END AS band
FROM employees;`,
        whyWrong: 'Someone earning 240,000 matches salary >= 80000 first and is mislabeled Mid.',
        fixedSql: `SELECT full_name,
  CASE
    WHEN salary >= 150000 THEN 'High'
    WHEN salary >= 80000 THEN 'Mid'
    ELSE 'Entry'
  END AS band
FROM employees;`,
        howToIdentify: 'Always check whether CASE WHEN thresholds descend from narrowest/highest to broadest/lowest.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'NULL is unknown, never equal to 0, empty string, or even another NULL in = comparisons.',
        'COALESCE(col, fallback) is the ANSI standard way to supply defaults.',
        'NULLIF(num, 0) prevents division-by-zero crashes.',
        'SUM(CASE WHEN condition THEN 1 ELSE 0 END) pivots metrics into columns.'
      ],
      syntaxToRemember: `COALESCE(col, 0)
a * 1.0 / NULLIF(b, 0)
SUM(CASE WHEN cond THEN 1 ELSE 0 END)`,
      interviewQuestions: [
        {
          question: 'What is the difference between COALESCE and NULLIF?',
          conciseAnswer: 'COALESCE returns the first non-NULL value in a list; NULLIF(a, b) returns NULL when a equals b (otherwise a).'
        },
        {
          question: 'How does COUNT(col) behave when col contains NULLs compared to COUNT(*)?',
          conciseAnswer: 'COUNT(*) counts every row including NULLs; COUNT(col) counts only rows where col IS NOT NULL.'
        }
      ],
      memoryTrick: 'COALESCE = "coalesce to a backup"; NULLIF = "make it NULL IF equal (great for zero denominators)".'
    },
    exercises: [
      {
        id: 'm3-ex-b',
        moduleId: 'mod-03-null-case',
        level: 'Beginner',
        title: 'Identify Customers Missing Email or Referral',
        problemStatement: 'Return customer_id, full_name, and COALESCE(email, \'MISSING_EMAIL\') AS contact_email for all customers where email IS NULL OR referred_by IS NULL, ordered by customer_id ASC.',
        businessContext: 'CRM hygiene check to see unreferred leads and customers missing email contacts.',
        relevantTables: ['customers'],
        expectedOutputDescription: 'Rows where email is NULL or referred_by is NULL, with missing emails replaced by MISSING_EMAIL.',
        starterSql: `-- Use COALESCE and IS NULL\n`,
        hints: [
          'Use COALESCE(email, \'MISSING_EMAIL\') in SELECT.',
          'Filter with WHERE email IS NULL OR referred_by IS NULL.'
        ],
        solutionSql: `SELECT
  customer_id,
  full_name,
  COALESCE(email, 'MISSING_EMAIL') AS contact_email
FROM customers
WHERE email IS NULL OR referred_by IS NULL
ORDER BY customer_id ASC;`,
        solutionExplanation: 'Combines IS NULL filtering with COALESCE display formatting.',
        orderMatters: true
      },
      {
        id: 'm3-ex-i',
        moduleId: 'mod-03-null-case',
        level: 'Intermediate',
        title: 'Product Margin Tier Classification',
        problemStatement: 'For active products (is_active = 1), calculate margin_pct = ROUND(((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0, 1) and classify each product as margin_tier: "High Margin" (>= 55), "Standard Margin" (45 to <55), or "Low Margin" (<45). Sort by margin_pct DESC.',
        businessContext: 'Pricing strategy wants to flag high-margin hero SKUs vs tighter-margin hardware.',
        relevantTables: ['products'],
        expectedOutputDescription: 'Columns: product_name, margin_pct, margin_tier sorted by margin_pct DESC.',
        starterSql: `-- Classify active products by gross margin tier\n`,
        hints: [
          'Use CASE WHEN ... >= 55 THEN \'High Margin\' WHEN ... >= 45 THEN \'Standard Margin\' ELSE \'Low Margin\' END.',
          'Remember to filter WHERE is_active = 1.'
        ],
        solutionSql: `SELECT
  product_name,
  ROUND(((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0, 1) AS margin_pct,
  CASE
    WHEN ((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0 >= 55 THEN 'High Margin'
    WHEN ((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0 >= 45 THEN 'Standard Margin'
    ELSE 'Low Margin'
  END AS margin_tier
FROM products
WHERE is_active = 1
ORDER BY margin_pct DESC;`,
        solutionExplanation: 'Computes safe margin % with NULLIF and evaluates descending CASE thresholds.',
        orderMatters: true
      },
      {
        id: 'm3-ex-a',
        moduleId: 'mod-03-null-case',
        level: 'Advanced',
        title: 'Payment Method Success Breakdown',
        problemStatement: 'Using the payments table, write a single query returning one row per payment_method with columns: payment_method, paid_count, failed_count, refunded_count, and paid_rate_pct (rounded to 1 decimal place, using NULLIF to guard division). Order by payment_method ASC.',
        businessContext: 'Payments reliability review comparing card, UPI, bank transfer, and wallet success rates.',
        relevantTables: ['payments'],
        expectedOutputDescription: '4 rows (bank_transfer, card, upi, wallet) with counts and paid_rate_pct.',
        starterSql: `-- Combine GROUP BY with conditional SUM(CASE WHEN ...)\n`,
        hints: [
          'Group by payment_method.',
          'Use SUM(CASE WHEN payment_status = \'paid\' THEN 1 ELSE 0 END) for each status.'
        ],
        solutionSql: `SELECT
  payment_method,
  SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) AS paid_count,
  SUM(CASE WHEN payment_status = 'failed' THEN 1 ELSE 0 END) AS failed_count,
  SUM(CASE WHEN payment_status = 'refunded' THEN 1 ELSE 0 END) AS refunded_count,
  ROUND(
    SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*), 0),
    1
  ) AS paid_rate_pct
FROM payments
GROUP BY payment_method
ORDER BY payment_method ASC;`,
        solutionExplanation: 'Conditional aggregation pivots payment_status values per payment_method in a single pass.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm3-q1',
        question: 'What does SELECT COALESCE(NULL, NULL, 15, 30); return?',
        options: ['NULL', '15', '30', '45'],
        correctIndex: 1,
        explanation: 'COALESCE returns the very first non-NULL expression in its argument list, which is 15.'
      },
      {
        id: 'm3-q2',
        question: 'Why do analysts write x / NULLIF(y, 0) instead of x / y?',
        options: [
          'It rounds the result to integer',
          'If y is 0, NULLIF returns NULL so division yields NULL instead of crashing or returning Infinity',
          'It converts y from string to float',
          'It ignores NULL values in x'
        ],
        correctIndex: 1,
        explanation: 'NULLIF(y, 0) turns 0 into NULL, and any number divided by NULL safely evaluates to NULL.'
      },
      {
        id: 'm3-q3',
        question: 'What does CASE WHEN 1 = 2 THEN \'A\' END return when no ELSE clause is provided?',
        options: ['Empty string', '0', 'NULL', 'Syntax error'],
        correctIndex: 2,
        explanation: 'When no WHEN branch matches and ELSE is omitted, CASE evaluates to NULL.'
      },
      {
        id: 'm3-q4',
        question: 'What happens if you add 10 + NULL in SQL?',
        options: ['10', '0', 'NULL', 'Type mismatch error'],
        correctIndex: 2,
        explanation: 'Arithmetic operations with NULL propagate NULL unless handled with COALESCE.'
      }
    ]
  },
  {
    id: 'mod-04-aggregations',
    number: 4,
    title: 'Aggregate Functions & Grouping',
    subtitle: 'COUNT(*)/COUNT(col)/DISTINCT, SUM, AVG, MIN, MAX, GROUP BY, and HAVING vs WHERE',
    track: 'Core Foundation',
    estimatedMinutes: 45,
    prerequisites: ['mod-03-null-case'],
    subtopics: [
      'COUNT(*) vs COUNT(column) vs COUNT(DISTINCT column)',
      'SUM, AVG, MIN, MAX and NULL exclusion behavior',
      'Single and multi-column GROUP BY',
      'HAVING vs WHERE filtering stages',
      'GROUP_CONCAT for string aggregation'
    ],
    conceptExplanation: {
      overview:
        'Aggregations collapse multiple detail rows into summary metrics per entity—such as revenue per month, headcount per department, or orders per customer. GROUP BY defines the granularity of the output table, while HAVING filters those aggregated groups.',
      whyItExists:
        'Stakeholders rarely want raw transactional rows; they ask "What is our monthly revenue?", "Which customers placed 3+ orders?", and "What is the average salary per department?".',
      realWorldAnalyticsUse:
        'Computing KPI scorecards, cohort order frequency, identifying repeat buyers (HAVING COUNT(*) >= 2), and auditing missing emails via COUNT(*) - COUNT(email).',
      interviewImportance:
        'Almost every SQL coding screen asks a GROUP BY + HAVING question, and interviewers love probing the difference between WHERE (pre-aggregation row filter) and HAVING (post-aggregation group filter).'
    },
    syntax: {
      standardSyntax: `SELECT
  group_col1,
  COUNT(*) AS total_rows,
  COUNT(nullable_col) AS non_null_rows,
  COUNT(DISTINCT entity_id) AS unique_entities,
  ROUND(AVG(metric), 2) AS avg_metric
FROM table_name
WHERE row_level_condition
GROUP BY group_col1
HAVING COUNT(*) >= 2
ORDER BY total_rows DESC;`,
      components: [
        { part: 'COUNT(*) vs COUNT(col)', meaning: 'COUNT(*) counts all rows; COUNT(col) skips NULL values in col.' },
        { part: 'COUNT(DISTINCT col)', meaning: 'Counts unique non-NULL values within each group.' },
        { part: 'GROUP BY', meaning: 'Buckets rows sharing identical grouping keys into one summary row.' },
        { part: 'HAVING', meaning: 'Filters groups after aggregation (can reference aggregate functions).' }
      ],
      rulesAndRestrictions: [
        'Every non-aggregated column in SELECT should appear in GROUP BY (ANSI SQL rule; SQLite allows non-grouped columns with arbitrary values—avoid relying on that!).',
        'AVG(col) divides by COUNT(col), NOT COUNT(*)—NULL rows do NOT count as 0 in AVG.',
        'Put row-level filters (e.g., status = \'completed\') in WHERE rather than HAVING so fewer rows are grouped.'
      ]
    },
    examples: [
      {
        id: 'm4-ex1',
        level: 'Beginner',
        title: 'Employee Headcount and Salary Stats by Department',
        businessQuestion: 'For each department ID, calculate headcount, total payroll, and average salary.',
        query: `SELECT
  dept_id,
  COUNT(*) AS headcount,
  COUNT(email) AS employees_with_email,
  SUM(salary) AS total_payroll,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
GROUP BY dept_id
ORDER BY total_payroll DESC;`,
        lineByLine: [
          { line: 'COUNT(*) AS headcount', explanation: 'Counts every employee in the department.' },
          { line: 'COUNT(email) AS employees_with_email', explanation: 'Skips Devansh Patel whose email is NULL in dept 3.' },
          { line: 'GROUP BY dept_id', explanation: 'Produces one output row per department.' }
        ],
        expectedOutputSummary: '5 department rows; dept 2 has 4 employees ($453k total), dept 3 has 3 employees with only 2 emails.',
        whyItWorks: 'Demonstrates COUNT(*) vs COUNT(nullable_col) side by side within the same GROUP BY.'
      },
      {
        id: 'm4-ex2',
        level: 'Intermediate',
        title: 'Identify Repeat Completed Buyers with HAVING',
        businessQuestion: 'Which customers have placed at least 2 completed orders, and how many distinct order dates did they have?',
        query: `SELECT
  customer_id,
  COUNT(*) AS completed_order_count,
  MIN(order_date) AS first_order_date,
  MAX(order_date) AS latest_order_date
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY completed_order_count DESC, customer_id ASC;`,
        lineByLine: [
          { line: "WHERE status = 'completed'", explanation: 'Filters out cancelled/returned orders BEFORE grouping.' },
          { line: 'GROUP BY customer_id', explanation: 'Aggregates orders per customer.' },
          { line: 'HAVING COUNT(*) >= 2', explanation: 'Keeps only repeat customers.' }
        ],
        expectedOutputSummary: '5 repeat buyers: customer 1 (3 orders), customer 3 (3 orders), customer 2 (2), customer 7 (2), customer 11 (2).',
        whyItWorks: 'Putting status = \'completed\' in WHERE ensures cancelled orders do not inflate repeat counts.'
      },
      {
        id: 'm4-ex3',
        level: 'Advanced',
        title: 'Revenue & Discount Impact Audit with AVG Trap Awareness',
        businessQuestion: 'Summarize paid payments by month (YYYY-MM), showing payment count, gross paid, and average discount across orders.',
        query: `SELECT
  SUBSTR(order_date, 1, 7) AS order_month,
  COUNT(*) AS total_orders,
  COUNT(discount_pct) AS discounted_orders_logged,
  ROUND(AVG(discount_pct), 2) AS avg_when_logged,
  ROUND(AVG(COALESCE(discount_pct, 0)), 2) AS avg_across_all_orders
FROM orders
WHERE status != 'cancelled'
GROUP BY SUBSTR(order_date, 1, 7)
HAVING COUNT(*) >= 2
ORDER BY order_month ASC;`,
        lineByLine: [
          { line: 'SUBSTR(order_date, 1, 7) AS order_month', explanation: 'Extracts YYYY-MM month key.' },
          { line: 'AVG(discount_pct)', explanation: 'Ignores NULL discounts (denominator = non-NULL count).' },
          { line: 'AVG(COALESCE(discount_pct, 0))', explanation: 'Treats missing discounts as 0% across all orders.' }
        ],
        expectedOutputSummary: 'Months with 2+ non-cancelled orders showing why AVG(col) differs from AVG(COALESCE(col, 0)).',
        whyItWorks: 'Highlights one of the subtlest analytical bugs: whether NULL means "0%" or "not applicable" changes AVG dramatically.'
      }
    ],
    commonMistakes: [
      {
        title: 'Putting an aggregate function inside WHERE',
        category: 'Syntax',
        wrongSql: `SELECT customer_id, COUNT(*)
FROM orders
WHERE COUNT(*) > 2
GROUP BY customer_id;`,
        whyWrong: 'WHERE runs before GROUP BY, so group counts do not exist yet. SQL throws "misuse of aggregate: COUNT()".',
        fixedSql: `SELECT customer_id, COUNT(*) AS order_count
FROM orders
GROUP BY customer_id
HAVING COUNT(*) > 2;`,
        howToIdentify: 'Any filter referencing COUNT, SUM, AVG, MIN, or MAX belongs in HAVING (or an outer query/CTE).'
      },
      {
        title: 'Filtering row-level criteria in HAVING unnecessarily',
        category: 'Performance',
        wrongSql: `SELECT status, COUNT(*) FROM orders GROUP BY status HAVING status = 'completed';`,
        whyWrong: 'Groups all statuses first only to discard 4 out of 5 groups afterwards, wasting memory and CPU (and blocks index usage).',
        fixedSql: `SELECT status, COUNT(*) FROM orders WHERE status = 'completed' GROUP BY status;`,
        howToIdentify: 'If a condition does not contain an aggregate function, move it into WHERE.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'WHERE filters rows BEFORE grouping; HAVING filters groups AFTER grouping.',
        'COUNT(*) counts NULLs; COUNT(col), SUM(col), AVG(col) ignore NULLs.',
        'Every non-aggregated column in SELECT should be listed in GROUP BY.'
      ],
      syntaxToRemember: `SELECT col, COUNT(*) AS cnt, ROUND(AVG(val), 2) AS avg_val
FROM tbl
WHERE row_filter = 1
GROUP BY col
HAVING COUNT(*) >= 2;`,
      interviewQuestions: [
        {
          question: 'What is the difference between WHERE and HAVING?',
          conciseAnswer: 'WHERE filters individual rows before GROUP BY executes; HAVING filters aggregated groups after GROUP BY.'
        },
        {
          question: 'If a column has values [10, 20, NULL], what does AVG(col) return?',
          conciseAnswer: '15 (30 / 2), because AVG ignores NULL values completely.'
        }
      ],
      memoryTrick: 'WHERE = Row filter (R before G); HAVING = Group filter (comes after GROUP BY).'
    },
    exercises: [
      {
        id: 'm4-ex-b',
        moduleId: 'mod-04-aggregations',
        level: 'Beginner',
        title: 'Customer Count per Country',
        problemStatement: 'Count how many customers are in each country and show the earliest signup_date per country. Order by customer_count DESC, country ASC.',
        businessContext: 'Growth team wants a country distribution summary.',
        relevantTables: ['customers'],
        expectedOutputDescription: 'Columns: country, customer_count, earliest_signup sorted by customer_count DESC, country ASC.',
        starterSql: `-- Group customers by country\n`,
        hints: [
          'Use COUNT(*) and MIN(signup_date).',
          'Group by country and sort cleanly.'
        ],
        solutionSql: `SELECT
  country,
  COUNT(*) AS customer_count,
  MIN(signup_date) AS earliest_signup
FROM customers
GROUP BY country
ORDER BY customer_count DESC, country ASC;`,
        solutionExplanation: 'Aggregates count and minimum signup date per country.',
        orderMatters: true
      },
      {
        id: 'm4-ex-i',
        moduleId: 'mod-04-aggregations',
        level: 'Intermediate',
        title: 'High-Volume Products in Order Items',
        problemStatement: 'From order_items, find product_id, total_units_sold (SUM of quantity), and gross_revenue (ROUND(SUM(quantity * unit_price), 2)) for products that have sold at least 5 total units. Sort by gross_revenue DESC.',
        businessContext: 'Inventory planning needs to identify top-moving SKUs with >= 5 units sold.',
        relevantTables: ['order_items'],
        expectedOutputDescription: 'Columns: product_id, total_units_sold, gross_revenue for products with SUM(quantity) >= 5.',
        starterSql: `-- Group by product_id and filter with HAVING\n`,
        hints: [
          'SUM(quantity * unit_price) computes total revenue across all line items.',
          'Use HAVING SUM(quantity) >= 5.'
        ],
        solutionSql: `SELECT
  product_id,
  SUM(quantity) AS total_units_sold,
  ROUND(SUM(quantity * unit_price), 2) AS gross_revenue
FROM order_items
GROUP BY product_id
HAVING SUM(quantity) >= 5
ORDER BY gross_revenue DESC;`,
        solutionExplanation: 'Groups line items by product_id and filters groups using HAVING SUM(quantity) >= 5.',
        orderMatters: true
      },
      {
        id: 'm4-ex-a',
        moduleId: 'mod-04-aggregations',
        level: 'Advanced',
        title: 'Sales Reps with Broad Customer Reach',
        problemStatement: 'For non-cancelled orders that have an assigned sales_rep_id (IS NOT NULL), compute total_orders and unique_customers (COUNT(DISTINCT customer_id)) per sales_rep_id. Return only reps who served at least 3 distinct customers. Sort by unique_customers DESC, sales_rep_id ASC.',
        businessContext: 'Sales leadership wants to reward account reps managing broad portfolios rather than single-account concentration.',
        relevantTables: ['orders'],
        expectedOutputDescription: 'Columns: sales_rep_id, total_orders, unique_customers for reps with >= 3 distinct customers.',
        starterSql: `-- Filter row criteria in WHERE, distinct customer threshold in HAVING\n`,
        hints: [
          "Put status != 'cancelled' AND sales_rep_id IS NOT NULL in WHERE.",
          'Use HAVING COUNT(DISTINCT customer_id) >= 3.'
        ],
        solutionSql: `SELECT
  sales_rep_id,
  COUNT(*) AS total_orders,
  COUNT(DISTINCT customer_id) AS unique_customers
FROM orders
WHERE status != 'cancelled'
  AND sales_rep_id IS NOT NULL
GROUP BY sales_rep_id
HAVING COUNT(DISTINCT customer_id) >= 3
ORDER BY unique_customers DESC, sales_rep_id ASC;`,
        solutionExplanation: 'Combines row-level WHERE exclusions with DISTINCT aggregation inside HAVING.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm4-q1',
        question: 'Which query correctly finds departments with an average salary above $120,000?',
        options: [
          'SELECT dept_id FROM employees WHERE AVG(salary) > 120000 GROUP BY dept_id;',
          'SELECT dept_id FROM employees GROUP BY dept_id HAVING AVG(salary) > 120000;',
          'SELECT dept_id FROM employees GROUP BY dept_id WHERE AVG(salary) > 120000;',
          'SELECT dept_id, AVG(salary) FROM employees HAVING salary > 120000;'
        ],
        correctIndex: 1,
        explanation: 'Aggregate conditions must be placed in HAVING after GROUP BY.'
      },
      {
        id: 'm4-q2',
        question: 'If a table has 10 rows and 3 of them have NULL in column email, what is COUNT(*) - COUNT(email)?',
        options: ['10', '7', '3', 'NULL'],
        correctIndex: 2,
        explanation: 'COUNT(*) is 10 and COUNT(email) is 7, so the difference (3) equals the exact count of NULL emails.'
      },
      {
        id: 'm4-q3',
        question: 'Does GROUP BY sort your results automatically in all SQL databases?',
        options: [
          'Yes, always ascending',
          'No—never rely on GROUP BY for ordering; always add ORDER BY',
          'Yes, descending by count',
          'Only when using HAVING'
        ],
        correctIndex: 1,
        explanation: 'While hash or sort grouping may happen internally, SQL guarantees output order ONLY when ORDER BY is specified.'
      },
      {
        id: 'm4-q4',
        question: 'Where should non-aggregate filters like status = \'completed\' be placed?',
        options: ['HAVING', 'WHERE', 'ORDER BY', 'SELECT'],
        correctIndex: 1,
        explanation: 'Filtering rows in WHERE before grouping reduces work and allows index optimization.'
      }
    ]
  },
  {
    id: 'mod-05-joins',
    number: 5,
    title: 'Relational Joins & Multi-Table Analysis',
    subtitle: 'INNER, LEFT, FULL/RIGHT patterns, CROSS JOIN, SELF JOIN, anti-joins, and fan-out traps',
    track: 'Core Foundation',
    estimatedMinutes: 55,
    prerequisites: ['mod-04-aggregations'],
    subtopics: [
      'INNER JOIN (matching intersections)',
      'LEFT JOIN (preserving left table + NULL matching)',
      'Anti-Joins (LEFT JOIN ... WHERE right.id IS NULL)',
      'SELF JOIN (employee-manager & customer referral hierarchies)',
      'CROSS JOIN (Cartesian products & calendar/grid generation)',
      'RIGHT & FULL OUTER JOIN (SQLite 3.39+ & UNION ALL pattern)',
      'Join cardinality & many-to-many fan-out double-counting trap'
    ],
    conceptExplanation: {
      overview:
        'Normalized relational databases split entities across separate tables (customers, orders, order_items, products) to prevent redundancy. JOINs reconnect these tables along primary/foreign keys so analysts can slice revenue by customer segment, product category, or sales representative.',
      whyItExists:
        'Without joins, order_items has only product_id and order_id—no product names, no customer names, and no categories. Mastering join types ensures you neither silently drop zero-activity entities nor accidentally multiply sums via fan-out.',
      realWorldAnalyticsUse:
        'Calculating revenue per customer (keeping 0-order customers via LEFT JOIN), finding inactive SKUs never ordered (anti-join), mapping employees to their managers (SELF JOIN), and joining orders to order_items without duplicating shipping_fee.',
      interviewImportance:
        'Joins are the single highest-frequency SQL interview topic: expect questions on LEFT JOIN + WHERE trap (turning a LEFT JOIN into an INNER JOIN), anti-joins, self-joins, and preventing join fan-out before aggregation.'
    },
    syntax: {
      standardSyntax: `SELECT a.col1, b.col2
FROM left_table AS a
INNER JOIN right_table AS b
  ON a.key_id = b.key_id;

-- Anti-join pattern (rows in a with NO match in b)
SELECT a.*
FROM left_table AS a
LEFT JOIN right_table AS b
  ON a.key_id = b.key_id
WHERE b.key_id IS NULL;`,
      components: [
        { part: 'INNER JOIN', meaning: 'Returns only rows where the join key matches in both tables.' },
        { part: 'LEFT JOIN', meaning: 'Returns all rows from the left table, with NULLs on the right when no match exists.' },
        { part: 'ON condition', meaning: 'Defines how rows relate; filters on the right table placed in ON preserve unmatched left rows.' },
        { part: 'SELF JOIN', meaning: 'Joins a table to itself using distinct aliases (e.g., emp e LEFT JOIN emp m).' }
      ],
      rulesAndRestrictions: [
        'Always qualify columns with table aliases (e.g., o.order_id) in multi-table queries to avoid ambiguous column errors.',
        'Putting a right-table filter like WHERE o.status = \'completed\' after a LEFT JOIN discards unmatched NULL rows and silently turns it into an INNER JOIN!',
        'Joining a 1:N child table (orders -> payments or order_items) duplicates parent columns (like shipping_fee)—aggregate before joining or sum at the right grain.'
      ]
    },
    examples: [
      {
        id: 'm5-ex1',
        level: 'Beginner',
        title: 'Anti-Join: Customers Who Never Ordered',
        businessQuestion: 'Which registered customers have placed zero orders so far?',
        query: `SELECT
  c.customer_id,
  c.full_name,
  c.city,
  c.signup_date
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id ASC;`,
        lineByLine: [
          { line: 'LEFT JOIN orders AS o ON c.customer_id = o.customer_id', explanation: 'Keeps every customer even if they have no orders.' },
          { line: 'WHERE o.order_id IS NULL', explanation: 'Retains only customers whose right-side join produced NULL.' }
        ],
        expectedOutputSummary: '2 customers: Daniel Kim (id 10) and Elena Rostova (id 12).',
        whyItWorks: 'Because order_id is the primary key of orders (never NULL on real orders), o.order_id IS NULL guarantees zero matching orders.'
      },
      {
        id: 'm5-ex2',
        level: 'Intermediate',
        title: 'SELF JOIN: Employee & Manager Directory',
        businessQuestion: 'List every employee alongside their manager\'s name and role.',
        query: `SELECT
  e.emp_id,
  e.full_name AS employee_name,
  e.role AS employee_role,
  COALESCE(m.full_name, 'Top Executive (No Manager)') AS manager_name
FROM employees AS e
LEFT JOIN employees AS m
  ON e.manager_id = m.emp_id
ORDER BY e.emp_id ASC;`,
        lineByLine: [
          { line: 'FROM employees AS e LEFT JOIN employees AS m', explanation: 'Aliases the same table twice: e for subordinate, m for manager.' },
          { line: 'ON e.manager_id = m.emp_id', explanation: 'Links each employee\'s manager_id to their manager\'s emp_id.' },
          { line: 'LEFT JOIN instead of INNER JOIN', explanation: 'Prevents dropping the CEO whose manager_id is NULL.' }
        ],
        expectedOutputSummary: 'All 10 employees, with Aarav Mehta displaying "Top Executive (No Manager)".',
        whyItWorks: 'Using LEFT JOIN preserves the root of the org tree instead of silently dropping the CEO.'
      },
      {
        id: 'm5-ex3',
        level: 'Advanced',
        title: 'Revenue by Category Across Completed Orders',
        businessQuestion: 'Compute total units sold and gross item revenue per product category for completed orders only, preserving all categories.',
        query: `WITH completed_lines AS (
  SELECT
    p.category_id,
    oi.quantity,
    oi.quantity * oi.unit_price AS line_rev
  FROM orders AS o
  INNER JOIN order_items AS oi ON o.order_id = oi.order_id
  INNER JOIN products AS p ON oi.product_id = p.product_id
  WHERE o.status = 'completed'
)
SELECT
  cat.category_name,
  COALESCE(SUM(cl.quantity), 0) AS units_sold,
  ROUND(COALESCE(SUM(cl.line_rev), 0), 2) AS gross_revenue
FROM categories AS cat
LEFT JOIN completed_lines AS cl
  ON cat.category_id = cl.category_id
GROUP BY cat.category_id, cat.category_name
ORDER BY gross_revenue DESC;`,
        lineByLine: [
          { line: 'WITH completed_lines AS (...)', explanation: 'Filters to completed orders first so cancelled/returned lines never leak into category totals.' },
          { line: 'FROM categories AS cat LEFT JOIN completed_lines AS cl', explanation: 'Preserves parent categories (like Workspace) even when products sit in child categories.' }
        ],
        expectedOutputSummary: '6 categories led by Electronics ($3,003), Ergonomic Furniture ($2,854), and Audio ($1,765).',
        whyItWorks: 'Isolating the INNER JOIN of completed orders before LEFT JOINing to categories avoids subtle filter-order mistakes.'
      }
    ],
    commonMistakes: [
      {
        title: 'Turning a LEFT JOIN into an INNER JOIN via WHERE',
        category: 'Logical',
        wrongSql: `SELECT c.full_name, COUNT(o.order_id) AS completed_orders
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
GROUP BY c.customer_id, c.full_name;`,
        whyWrong: 'Customers with 0 orders have o.status = NULL, which fails WHERE o.status = \'completed\', dropping them completely!',
        fixedSql: `SELECT c.full_name, COUNT(o.order_id) AS completed_orders
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
  AND o.status = 'completed'
GROUP BY c.customer_id, c.full_name;`,
        howToIdentify: 'Whenever you LEFT JOIN table B and also filter on B, put B\'s filter in the ON clause (not WHERE) unless checking IS NULL.'
      },
      {
        title: 'Fan-out double-counting when joining orders to payments/order_items',
        category: 'Logical',
        wrongSql: `SELECT o.order_id, SUM(o.shipping_fee) AS shipping_total
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY o.order_id;`,
        whyWrong: 'Order 1001 has 2 line items, so SUM(o.shipping_fee) counts the shipping fee twice!',
        fixedSql: `SELECT o.order_id, MAX(o.shipping_fee) AS shipping_fee, SUM(oi.quantity * oi.unit_price) AS items_total
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY o.order_id;`,
        howToIdentify: 'Check table grain (1:N). Never SUM a parent-level column after joining a 1:N child table.'
      }
    ],
    quickRevision: {
      keyPoints: [
        'INNER JOIN = intersection; LEFT JOIN = all left rows + matching right rows.',
        'Anti-join: LEFT JOIN B ON ... WHERE B.pk IS NULL.',
        'Right-table filters in LEFT JOIN belong in ON, not WHERE.',
        'SELF JOIN requires two distinct aliases on the same table.'
      ],
      syntaxToRemember: `FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id AND o.status = 'completed'`,
      interviewQuestions: [
        {
          question: 'Why does placing a filter on the right table inside WHERE break a LEFT JOIN?',
          conciseAnswer: 'Unmatched left rows have NULL for all right-table columns; filtering on a right-table value in WHERE rejects those NULLs and converts the query into an INNER JOIN.'
        },
        {
          question: 'What is a join fan-out and how do you avoid it?',
          conciseAnswer: 'Joining a 1-to-many child table duplicates parent rows, inflating SUM/COUNT on parent columns. Pre-aggregate the child table in a CTE/subquery first or aggregate at the parent grain.'
        }
      ],
      memoryTrick: 'ON = "how to match while keeping the left side"; WHERE = "drop the final row if false".'
    },
    exercises: [
      {
        id: 'm5-ex-b',
        moduleId: 'mod-05-joins',
        level: 'Beginner',
        title: 'Employee Department Lookup',
        problemStatement: 'Join employees and departments to return full_name, role, dept_name, and location for all employees earning > 100,000, sorted by salary DESC.',
        businessContext: 'Leadership wants to see where senior staff are geographically located.',
        relevantTables: ['employees', 'departments'],
        expectedOutputDescription: 'Columns: full_name, role, dept_name, location ordered by salary DESC.',
        starterSql: `-- Join employees with departments\n`,
        hints: [
          'Join on e.dept_id = d.dept_id.',
          'Filter e.salary > 100000 and ORDER BY e.salary DESC.'
        ],
        solutionSql: `SELECT
  e.full_name,
  e.role,
  d.dept_name,
  d.location
FROM employees AS e
INNER JOIN departments AS d
  ON e.dept_id = d.dept_id
WHERE e.salary > 100000
ORDER BY e.salary DESC;`,
        solutionExplanation: 'Uses INNER JOIN on dept_id to enrich employee records with department metadata.',
        orderMatters: true
      },
      {
        id: 'm5-ex-i',
        moduleId: 'mod-05-joins',
        level: 'Intermediate',
        title: 'Products Never Ordered (Anti-Join)',
        problemStatement: 'Find every product (product_id, sku, product_name, is_active) that has NEVER appeared in order_items. Sort by product_id ASC.',
        businessContext: 'Catalog cleanup to identify SKUs with zero historical demand.',
        relevantTables: ['products', 'order_items'],
        expectedOutputDescription: '1 row: product_id 210 (Legacy Smart Plug v1).',
        starterSql: `-- Use LEFT JOIN + IS NULL anti-join pattern\n`,
        hints: [
          'LEFT JOIN products p to order_items oi ON p.product_id = oi.product_id.',
          'Filter WHERE oi.order_item_id IS NULL.'
        ],
        solutionSql: `SELECT
  p.product_id,
  p.sku,
  p.product_name,
  p.is_active
FROM products AS p
LEFT JOIN order_items AS oi
  ON p.product_id = oi.product_id
WHERE oi.order_item_id IS NULL
ORDER BY p.product_id ASC;`,
        solutionExplanation: 'Preserves all products and isolates the single SKU whose order_item_id is NULL.',
        orderMatters: true
      },
      {
        id: 'm5-ex-a',
        moduleId: 'mod-05-joins',
        level: 'Advanced',
        title: 'Customer Completed Order Count & Paid Spend (All Customers)',
        problemStatement: 'For ALL 12 customers (including those with 0 orders), return customer_id, full_name, completed_orders (COUNT of completed orders), and total_paid (ROUND(COALESCE(SUM of paid payments on completed orders), 0), 2). Order by total_paid DESC, customer_id ASC.',
        businessContext: 'Customer LTV leaderboard that must preserve zero-spend signups without double-counting retry payments.',
        relevantTables: ['customers', 'orders', 'payments'],
        expectedOutputDescription: '12 rows with customer_id, full_name, completed_orders, total_paid.',
        starterSql: `-- Watch out for LEFT JOIN filter placement and failed payment rows!\n`,
        hints: [
          'Put o.status = \'completed\' in the LEFT JOIN ON clause.',
          'Put p.payment_status = \'paid\' in the payments LEFT JOIN ON clause so failed/refunded retries do not inflate sums.'
        ],
        solutionSql: `SELECT
  c.customer_id,
  c.full_name,
  COUNT(DISTINCT o.order_id) AS completed_orders,
  ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_paid
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id
  AND o.status = 'completed'
LEFT JOIN payments AS p
  ON o.order_id = p.order_id
  AND p.payment_status = 'paid'
GROUP BY c.customer_id, c.full_name
ORDER BY total_paid DESC, c.customer_id ASC;`,
        solutionExplanation: 'Keeping both status predicates in their ON clauses preserves all 12 customers, while COUNT(DISTINCT o.order_id) guards order counts if multiple payments existed.',
        orderMatters: true
      }
    ],
    quiz: [
      {
        id: 'm5-q1',
        question: 'Which join pattern returns rows from table A that have NO match in table B?',
        options: [
          'INNER JOIN ... WHERE B.id IS NULL',
          'LEFT JOIN ... WHERE B.id IS NULL',
          'CROSS JOIN ... WHERE A.id != B.id',
          'RIGHT JOIN ... WHERE A.id IS NOT NULL'
        ],
        correctIndex: 1,
        explanation: 'A LEFT JOIN keeps unmatched rows from A with NULLs for B, so WHERE B.id IS NULL isolates non-matching rows.'
      },
      {
        id: 'm5-q2',
        question: 'If table A has 4 rows and table B has 5 rows, how many rows does SELECT * FROM A CROSS JOIN B return?',
        options: ['5', '9', '20', '4'],
        correctIndex: 2,
        explanation: 'CROSS JOIN produces the Cartesian product: 4 * 5 = 20 rows.'
      },
      {
        id: 'm5-q3',
        question: 'Why did LEFT JOIN employees m ON e.manager_id = m.emp_id preserve the CEO while INNER JOIN would drop them?',
        options: [
          'The CEO has salary > 200,000',
          'The CEO has manager_id = NULL, which never matches any m.emp_id',
          'INNER JOIN ignores primary keys',
          'SELF JOIN requires LEFT JOIN syntax'
        ],
        correctIndex: 1,
        explanation: 'Since NULL never equals any emp_id, an INNER JOIN drops the root employee with manager_id IS NULL.'
      },
      {
        id: 'm5-q4',
        question: 'Order 1013 has 2 rows in payments (1 failed, 1 paid). What happens if you join orders to payments without filtering payment_status and then SUM(orders.shipping_fee)?',
        options: [
          'shipping_fee is counted once',
          'shipping_fee is double-counted because order 1013 appears twice',
          'SQLite throws a fan-out error',
          'payments rows are automatically deduplicated'
        ],
        correctIndex: 1,
        explanation: 'Joining a 1:N child table duplicates parent columns across every child row.'
      }
    ]
  }
];
