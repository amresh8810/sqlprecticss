export interface ArticleSqlExample {
  title: string;
  explanation: string;
  sql: string;
  expectedSummary: string;
  dataset: 'NovaCommerce DB' | 'Hospital DB';
}

export interface ArticlePracticeQuestion {
  number: number;
  topic: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  hint: string;
  solutionSql: string;
}

export interface LearnArticle {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: 'Beginners' | 'Joins & Grouping' | 'Window Functions' | 'Interview Prep';
  readTime: string;
  levelLabel: string;
  datasetUsed: string;
  publishedDate: string;
  excerpt: string;
  introduction: string[];
  learningObjectives: string[];
  sqlExamples: ArticleSqlExample[];
  practiceQuestions: ArticlePracticeQuestion[];
  relatedModuleIds: string[];
  faqs: { question: string; answer: string }[];
}

export const LEARN_ARTICLES: LearnArticle[] = [
  {
    slug: '50-sql-practice-questions-for-beginners',
    title: '50 SQL Practice Questions for Beginners',
    seoTitle: '50 SQL Practice Questions for Beginners (With Answers) | SQL Revision Lab',
    metaDescription:
      'Practice 50 beginner SQL questions organized by SELECT, WHERE, NULL/CASE, GROUP BY, and JOINs with verified SQLite solutions.',
    category: 'Beginners',
    readTime: '18 min read',
    levelLabel: 'Beginner',
    datasetUsed: 'NovaCommerce & Hospital DB',
    publishedDate: '2026-04-12',
    excerpt:
      'Build lasting muscle memory with 50 progressive SQL practice questions covering projection, filtering, conditional logic, aggregations, and table joins.',
    introduction: [
      'Reading SQL syntax diagrams helps you recognize keywords, but writing queries from scratch under real schema constraints is how fluency develops. Beginners often get stuck not on keywords themselves, but on knowing when to use WHERE vs HAVING, how NULL behaves in comparisons, and how to join parent and child tables without losing rows.',
      'This structured set of 50 SQL practice questions progresses through five core skill blocks—10 questions each on SELECT & DISTINCT, WHERE & ORDER BY, NULL & CASE, GROUP BY & HAVING, and Relational JOINs. Every question maps directly to the live NovaCommerce and Hospital schemas inside SQL Revision Lab so you can test and verify each solution in seconds.',
    ],
    learningObjectives: [
      'Project columns, remove duplicates with DISTINCT, and calculate arithmetic margins cleanly.',
      'Combine comparison operators, IN, BETWEEN, LIKE wildcards, and parentheses safely in WHERE.',
      'Handle missing data using IS NULL, COALESCE, NULLIF, and conditional CASE WHEN logic.',
      'Summarize cohorts with COUNT, SUM, AVG, GROUP BY, and post-aggregation HAVING filters.',
      'Connect multi-table business entities using INNER JOIN, LEFT JOIN, anti-joins, and SELF JOINs.',
    ],
    sqlExamples: [
      {
        title: 'Example 1: Computing Derived Profit Margins & Sorting',
        explanation:
          'Beginner queries frequently compute row-level metrics in SELECT and sort by that computed alias.',
        sql: `SELECT
  sku,
  product_name,
  unit_price,
  cost_price,
  ROUND(unit_price - cost_price, 2) AS unit_profit
FROM products
WHERE is_active = 1
ORDER BY unit_profit DESC
LIMIT 5;`,
        expectedSummary: 'Returns the top 5 active products ranked by dollar profit per unit.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 2: Filtering Cohorts Safely with Parentheses',
        explanation:
          'Wrapping OR filters inside parentheses guarantees AND filters apply to both branches.',
        sql: `SELECT order_id, customer_id, order_date, status
FROM orders
WHERE order_date >= '2024-07-01'
  AND (status = 'completed' OR status = 'shipped')
ORDER BY order_date ASC;`,
        expectedSummary: 'Lists H2 2024 orders that were completed or shipped chronologically.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 3: Summarizing Paid Revenue per Payment Method',
        explanation:
          'Combine WHERE (row filter) with GROUP BY and HAVING to isolate meaningful transaction volumes.',
        sql: `SELECT
  payment_method,
  COUNT(*) AS paid_transactions,
  ROUND(SUM(amount), 2) AS total_paid
FROM payments
WHERE payment_status = 'paid'
GROUP BY payment_method
HAVING COUNT(*) >= 2
ORDER BY total_paid DESC;`,
        expectedSummary: 'Shows payment channels with at least 2 successful payments.',
        dataset: 'NovaCommerce DB',
      },
    ],
    practiceQuestions: [
      // Set 1: SELECT, DISTINCT, LIMIT (1-10)
      {
        number: 1,
        topic: 'SELECT',
        level: 'Beginner',
        question: 'Select full_name, city, and country for all customers.',
        hint: 'Specify column names instead of SELECT *.',
        solutionSql: 'SELECT full_name, city, country FROM customers;',
      },
      {
        number: 2,
        topic: 'DISTINCT',
        level: 'Beginner',
        question: 'List every unique country represented in the customers table alphabetically.',
        hint: 'Combine SELECT DISTINCT with ORDER BY country ASC.',
        solutionSql: 'SELECT DISTINCT country FROM customers ORDER BY country ASC;',
      },
      {
        number: 3,
        topic: 'DISTINCT',
        level: 'Beginner',
        question: 'Find all unique (city, country) pairs in customers sorted by country, then city.',
        hint: 'DISTINCT applies across all listed columns.',
        solutionSql: 'SELECT DISTINCT city, country FROM customers ORDER BY country ASC, city ASC;',
      },
      {
        number: 4,
        topic: 'Expressions',
        level: 'Beginner',
        question: 'Display product_name, unit_price, cost_price, and unit_profit (unit_price - cost_price).',
        hint: 'Use AS unit_profit to name the computed column.',
        solutionSql: 'SELECT product_name, unit_price, cost_price, ROUND(unit_price - cost_price, 2) AS unit_profit FROM products;',
      },
      {
        number: 5,
        topic: 'LIMIT',
        level: 'Beginner',
        question: 'Retrieve the 3 highest-priced products ordered from most expensive to least.',
        hint: 'Always pair LIMIT with ORDER BY.',
        solutionSql: 'SELECT product_name, unit_price FROM products ORDER BY unit_price DESC LIMIT 3;',
      },
      {
        number: 6,
        topic: 'OFFSET',
        level: 'Beginner',
        question: 'Return the 2nd and 3rd highest-paid employees (full_name, salary).',
        hint: 'Use LIMIT 2 OFFSET 1 after sorting by salary DESC.',
        solutionSql: 'SELECT full_name, salary FROM employees ORDER BY salary DESC, emp_id ASC LIMIT 2 OFFSET 1;',
      },
      {
        number: 7,
        topic: 'Expressions',
        level: 'Beginner',
        question: 'Compute inventory_value (stock_qty * unit_price) for all products with stock_qty > 0.',
        hint: 'Filter stock_qty > 0 in WHERE and order by inventory_value DESC.',
        solutionSql: 'SELECT product_name, stock_qty, ROUND(stock_qty * unit_price, 2) AS inventory_value FROM products WHERE stock_qty > 0 ORDER BY inventory_value DESC;',
      },
      {
        number: 8,
        topic: 'Concatenation',
        level: 'Beginner',
        question: 'From Hospital DB patients, return patient_id and full_name (first_name || " " || last_name).',
        hint: 'SQLite uses || to concatenate strings.',
        solutionSql: "SELECT patient_id, first_name || ' ' || last_name AS full_name FROM patients;",
      },
      {
        number: 9,
        topic: 'DISTINCT',
        level: 'Beginner',
        question: 'List all unique medical specialties in the doctors table alphabetically.',
        hint: 'Use SELECT DISTINCT specialty FROM doctors.',
        solutionSql: 'SELECT DISTINCT specialty FROM doctors ORDER BY specialty ASC;',
      },
      {
        number: 10,
        topic: 'Arithmetic',
        level: 'Beginner',
        question: 'Show each department name and its monthly budget (annual_budget / 12.0 rounded to 2 decimals).',
        hint: 'Divide by 12.0 to avoid integer truncation.',
        solutionSql: 'SELECT dept_name, ROUND(annual_budget / 12.0, 2) AS monthly_budget FROM departments;',
      },
      // Set 2: WHERE, IN, BETWEEN, LIKE, ORDER BY (11-20)
      {
        number: 11,
        topic: 'WHERE',
        level: 'Beginner',
        question: 'Find all Enterprise segment customers in customers.',
        hint: "Use WHERE segment = 'Enterprise'.",
        solutionSql: "SELECT customer_id, full_name, country FROM customers WHERE segment = 'Enterprise';",
      },
      {
        number: 12,
        topic: 'IN',
        level: 'Beginner',
        question: 'Return customers located in India or Singapore.',
        hint: "Use country IN ('India', 'Singapore').",
        solutionSql: "SELECT full_name, city, country FROM customers WHERE country IN ('India', 'Singapore');",
      },
      {
        number: 13,
        topic: 'BETWEEN',
        level: 'Beginner',
        question: 'List employees whose salary is between 85,000 and 120,000 inclusive.',
        hint: 'BETWEEN includes both boundary values.',
        solutionSql: 'SELECT full_name, role, salary FROM employees WHERE salary BETWEEN 85000 AND 120000 ORDER BY salary DESC;',
      },
      {
        number: 14,
        topic: 'LIKE',
        level: 'Beginner',
        question: 'Find products whose SKU starts with ELEC-.',
        hint: "LIKE 'ELEC-%' matches prefix ELEC-.",
        solutionSql: "SELECT sku, product_name FROM products WHERE sku LIKE 'ELEC-%';",
      },
      {
        number: 15,
        topic: 'LIKE',
        level: 'Beginner',
        question: 'In Hospital DB, list patients whose first_name starts with C.',
        hint: "WHERE first_name LIKE 'C%'.",
        solutionSql: "SELECT patient_id, first_name, last_name FROM patients WHERE first_name LIKE 'C%' ORDER BY first_name ASC;",
      },
      {
        number: 16,
        topic: 'Boolean Logic',
        level: 'Beginner',
        question: 'Find orders in 2024 Q3 that are either completed or shipped.',
        hint: "Group status IN ('completed', 'shipped') with date BETWEEN.",
        solutionSql: "SELECT order_id, order_date, status FROM orders WHERE order_date BETWEEN '2024-07-01' AND '2024-09-30' AND status IN ('completed', 'shipped');",
      },
      {
        number: 17,
        topic: 'Exclusion',
        level: 'Beginner',
        question: 'Return all orders whose status is NOT cancelled and NOT returned.',
        hint: "Use status NOT IN ('cancelled', 'returned').",
        solutionSql: "SELECT order_id, status, order_date FROM orders WHERE status NOT IN ('cancelled', 'returned');",
      },
      {
        number: 18,
        topic: 'ORDER BY',
        level: 'Beginner',
        question: 'Sort active products by category_id ASC and unit_price DESC.',
        hint: 'Separate multi-column sort directions with commas.',
        solutionSql: 'SELECT category_id, product_name, unit_price FROM products WHERE is_active = 1 ORDER BY category_id ASC, unit_price DESC;',
      },
      {
        number: 19,
        topic: 'NULLS FIRST',
        level: 'Beginner',
        question: 'List orders sorted with NULL sales_rep_id rows first, then order_date ASC.',
        hint: 'Use sales_rep_id ASC NULLS FIRST.',
        solutionSql: 'SELECT order_id, sales_rep_id, order_date FROM orders ORDER BY sales_rep_id ASC NULLS FIRST, order_date ASC;',
      },
      {
        number: 20,
        topic: 'Range Filter',
        level: 'Beginner',
        question: 'In Hospital DB, find male patients weighing between 80 and 100 kg.',
        hint: "Combine gender = 'M' AND weight BETWEEN 80 AND 100.",
        solutionSql: "SELECT first_name, last_name, weight FROM patients WHERE gender = 'M' AND weight BETWEEN 80 AND 100 ORDER BY weight DESC;",
      },
      // Set 3: NULL & CASE (21-30)
      {
        number: 21,
        topic: 'IS NULL',
        level: 'Beginner',
        question: 'Find customers who do not have an email address recorded.',
        hint: 'Always use IS NULL, never = NULL.',
        solutionSql: 'SELECT customer_id, full_name FROM customers WHERE email IS NULL;',
      },
      {
        number: 22,
        topic: 'IS NOT NULL',
        level: 'Beginner',
        question: 'List patients in Hospital DB who have a recorded allergy.',
        hint: 'Filter WHERE allergies IS NOT NULL.',
        solutionSql: 'SELECT first_name, last_name, allergies FROM patients WHERE allergies IS NOT NULL;',
      },
      {
        number: 23,
        topic: 'COALESCE',
        level: 'Beginner',
        question: 'Display order_id and discount_pct with NULL discounts replaced by 0.',
        hint: 'Use COALESCE(discount_pct, 0).',
        solutionSql: 'SELECT order_id, COALESCE(discount_pct, 0) AS effective_discount FROM orders;',
      },
      {
        number: 24,
        topic: 'COALESCE',
        level: 'Beginner',
        question: 'Show employee full_name and email, displaying "NO_EMAIL" when email is missing.',
        hint: "COALESCE(email, 'NO_EMAIL').",
        solutionSql: "SELECT full_name, COALESCE(email, 'NO_EMAIL') AS contact_email FROM employees;",
      },
      {
        number: 25,
        topic: 'CASE WHEN',
        level: 'Beginner',
        question: 'Classify employees into "Senior" (salary >= 110000) or "Standard" (< 110000).',
        hint: 'End every CASE expression with END AS alias.',
        solutionSql: "SELECT full_name, salary, CASE WHEN salary >= 110000 THEN 'Senior' ELSE 'Standard' END AS tier FROM employees;",
      },
      {
        number: 26,
        topic: 'CASE WHEN',
        level: 'Intermediate',
        question: 'Tag products as "Premium" (>= 250), "Mid" (100 to <250), or "Budget" (< 100).',
        hint: 'Order CASE thresholds from highest to lowest.',
        solutionSql: "SELECT product_name, unit_price, CASE WHEN unit_price >= 250 THEN 'Premium' WHEN unit_price >= 100 THEN 'Mid' ELSE 'Budget' END AS price_tier FROM products;",
      },
      {
        number: 27,
        topic: 'NULLIF',
        level: 'Intermediate',
        question: 'Safely calculate gross margin percentage per product guarding against unit_price = 0.',
        hint: 'Divide by NULLIF(unit_price, 0).',
        solutionSql: 'SELECT product_name, ROUND(((unit_price - cost_price) / NULLIF(unit_price, 0)) * 100.0, 1) AS margin_pct FROM products;',
      },
      {
        number: 28,
        topic: 'Conditional Aggregation',
        level: 'Intermediate',
        question: 'Count male vs female patients in a single summary row from Hospital DB.',
        hint: 'Use SUM(CASE WHEN gender = \'M\' THEN 1 ELSE 0 END).',
        solutionSql: "SELECT SUM(CASE WHEN gender = 'M' THEN 1 ELSE 0 END) AS male_count, SUM(CASE WHEN gender = 'F' THEN 1 ELSE 0 END) AS female_count FROM patients;",
      },
      {
        number: 29,
        topic: 'Conditional Aggregation',
        level: 'Intermediate',
        question: 'Count total admissions and currently open admissions (discharge_date IS NULL).',
        hint: 'Use COUNT(*) and SUM(CASE WHEN discharge_date IS NULL THEN 1 ELSE 0 END).',
        solutionSql: 'SELECT COUNT(*) AS total_admissions, SUM(CASE WHEN discharge_date IS NULL THEN 1 ELSE 0 END) AS open_admissions FROM admissions;',
      },
      {
        number: 30,
        topic: 'CASE in ORDER BY',
        level: 'Intermediate',
        question: 'Show distinct non-NULL allergies with "Penicillin" first and all others alphabetical.',
        hint: 'Use CASE WHEN allergies = \'Penicillin\' THEN 0 ELSE 1 END inside ORDER BY.',
        solutionSql: "SELECT DISTINCT allergies FROM patients WHERE allergies IS NOT NULL ORDER BY CASE WHEN allergies = 'Penicillin' THEN 0 ELSE 1 END, allergies ASC;",
      },
      // Set 4: GROUP BY & HAVING (31-40)
      {
        number: 31,
        topic: 'Aggregations',
        level: 'Beginner',
        question: 'Find the total number of customers and distinct countries.',
        hint: 'Use COUNT(*) and COUNT(DISTINCT country).',
        solutionSql: 'SELECT COUNT(*) AS total_customers, COUNT(DISTINCT country) AS distinct_countries FROM customers;',
      },
      {
        number: 32,
        topic: 'GROUP BY',
        level: 'Beginner',
        question: 'Count how many customers belong to each customer segment.',
        hint: 'GROUP BY segment.',
        solutionSql: 'SELECT segment, COUNT(*) AS customer_count FROM customers GROUP BY segment ORDER BY customer_count DESC;',
      },
      {
        number: 33,
        topic: 'GROUP BY',
        level: 'Beginner',
        question: 'Calculate min, avg, and max salary per department ID.',
        hint: 'GROUP BY dept_id and use MIN, AVG, MAX.',
        solutionSql: 'SELECT dept_id, MIN(salary) AS min_sal, ROUND(AVG(salary), 2) AS avg_sal, MAX(salary) AS max_sal FROM employees GROUP BY dept_id;',
      },
      {
        number: 34,
        topic: 'HAVING',
        level: 'Intermediate',
        question: 'List countries that have at least 2 registered customers.',
        hint: 'Filter aggregated group counts using HAVING COUNT(*) >= 2.',
        solutionSql: 'SELECT country, COUNT(*) AS customer_count FROM customers GROUP BY country HAVING COUNT(*) >= 2 ORDER BY customer_count DESC;',
      },
      {
        number: 35,
        topic: 'HAVING',
        level: 'Intermediate',
        question: 'Find customer IDs who placed 2 or more completed orders.',
        hint: "Filter WHERE status = 'completed' before GROUP BY, then HAVING COUNT(*) >= 2.",
        solutionSql: "SELECT customer_id, COUNT(*) AS completed_orders FROM orders WHERE status = 'completed' GROUP BY customer_id HAVING COUNT(*) >= 2 ORDER BY completed_orders DESC;",
      },
      {
        number: 36,
        topic: 'GROUP BY',
        level: 'Beginner',
        question: 'Find total paid revenue grouped by payment_method.',
        hint: "Filter WHERE payment_status = 'paid' first.",
        solutionSql: "SELECT payment_method, ROUND(SUM(amount), 2) AS paid_revenue FROM payments WHERE payment_status = 'paid' GROUP BY payment_method ORDER BY paid_revenue DESC;",
      },
      {
        number: 37,
        topic: 'HAVING',
        level: 'Intermediate',
        question: 'In Hospital DB, find first names shared by exactly 1 patient.',
        hint: 'GROUP BY first_name HAVING COUNT(*) = 1.',
        solutionSql: 'SELECT first_name FROM patients GROUP BY first_name HAVING COUNT(*) = 1 ORDER BY first_name ASC;',
      },
      {
        number: 38,
        topic: 'HAVING',
        level: 'Intermediate',
        question: 'In Hospital DB, find patient_ids admitted more than once.',
        hint: 'GROUP BY patient_id HAVING COUNT(*) > 1.',
        solutionSql: 'SELECT patient_id, COUNT(*) AS admission_count FROM admissions GROUP BY patient_id HAVING COUNT(*) > 1 ORDER BY admission_count DESC;',
      },
      {
        number: 39,
        topic: 'Multi-Column GROUP BY',
        level: 'Intermediate',
        question: 'Count orders by status and whether a sales_rep_id was assigned ("Assisted" vs "Self-Serve").',
        hint: 'Group by status and a CASE expression.',
        solutionSql: "SELECT status, CASE WHEN sales_rep_id IS NOT NULL THEN 'Assisted' ELSE 'Self-Serve' END AS channel, COUNT(*) AS order_count FROM orders GROUP BY status, channel ORDER BY status, channel;",
      },
      {
        number: 40,
        topic: 'HAVING + DISTINCT',
        level: 'Intermediate',
        question: 'Find product_ids from order_items that sold at least 5 total units across all orders.',
        hint: 'HAVING SUM(quantity) >= 5.',
        solutionSql: 'SELECT product_id, SUM(quantity) AS total_units FROM order_items GROUP BY product_id HAVING SUM(quantity) >= 5 ORDER BY total_units DESC;',
      },
      // Set 5: Relational JOINs (41-50)
      {
        number: 41,
        topic: 'INNER JOIN',
        level: 'Beginner',
        question: 'Show each employee\'s full_name alongside their department name (dept_name).',
        hint: 'Join employees e INNER JOIN departments d ON e.dept_id = d.dept_id.',
        solutionSql: 'SELECT e.full_name, e.role, d.dept_name FROM employees AS e INNER JOIN departments AS d ON e.dept_id = d.dept_id;',
      },
      {
        number: 42,
        topic: 'INNER JOIN',
        level: 'Beginner',
        question: 'List each product_name with its category_name.',
        hint: 'Join products p to categories c on p.category_id = c.category_id.',
        solutionSql: 'SELECT p.product_name, c.category_name, p.unit_price FROM products AS p INNER JOIN categories AS c ON p.category_id = c.category_id;',
      },
      {
        number: 43,
        topic: 'INNER JOIN',
        level: 'Beginner',
        question: 'In Hospital DB, show each patient\'s first_name, last_name, and full province_name.',
        hint: 'Join patients and province_names on province_id.',
        solutionSql: 'SELECT p.first_name, p.last_name, pn.province_name FROM patients AS p INNER JOIN province_names AS pn ON p.province_id = pn.province_id;',
      },
      {
        number: 44,
        topic: 'LEFT JOIN',
        level: 'Intermediate',
        question: 'List ALL customers and their count of completed orders (including 0 for non-buyers).',
        hint: "Put o.status = 'completed' inside the LEFT JOIN ON clause, and use COUNT(o.order_id).",
        solutionSql: "SELECT c.customer_id, c.full_name, COUNT(o.order_id) AS completed_orders FROM customers AS c LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'completed' GROUP BY c.customer_id, c.full_name ORDER BY completed_orders DESC;",
      },
      {
        number: 45,
        topic: 'Anti-Join',
        level: 'Intermediate',
        question: 'Find all customers who have NEVER placed any order.',
        hint: 'LEFT JOIN orders o and filter WHERE o.order_id IS NULL.',
        solutionSql: 'SELECT c.customer_id, c.full_name FROM customers AS c LEFT JOIN orders AS o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL;',
      },
      {
        number: 46,
        topic: 'Anti-Join',
        level: 'Intermediate',
        question: 'Find products that have never appeared in order_items.',
        hint: 'LEFT JOIN order_items oi WHERE oi.order_item_id IS NULL.',
        solutionSql: 'SELECT p.product_id, p.product_name FROM products AS p LEFT JOIN order_items AS oi ON p.product_id = oi.product_id WHERE oi.order_item_id IS NULL;',
      },
      {
        number: 47,
        topic: 'SELF JOIN',
        level: 'Intermediate',
        question: 'Display every employee\'s name and their manager\'s name (keeping the CEO).',
        hint: 'LEFT JOIN employees AS m ON e.manager_id = m.emp_id.',
        solutionSql: "SELECT e.full_name AS employee, COALESCE(m.full_name, 'CEO') AS manager FROM employees AS e LEFT JOIN employees AS m ON e.manager_id = m.emp_id;",
      },
      {
        number: 48,
        topic: 'SELF JOIN',
        level: 'Intermediate',
        question: 'List customers who referred other customers and count how many referrals each made.',
        hint: 'Join customers ref INNER JOIN customers new_c ON new_c.referred_by = ref.customer_id.',
        solutionSql: 'SELECT ref.full_name AS referrer, COUNT(new_c.customer_id) AS referral_count FROM customers AS ref INNER JOIN customers AS new_c ON new_c.referred_by = ref.customer_id GROUP BY ref.customer_id, ref.full_name ORDER BY referral_count DESC;',
      },
      {
        number: 49,
        topic: 'Multi-Table JOIN',
        level: 'Intermediate',
        question: 'In Hospital DB, list patient name, doctor name, and diagnosis for all admissions.',
        hint: 'Join admissions to patients and doctors.',
        solutionSql: "SELECT p.first_name || ' ' || p.last_name AS patient_name, d.first_name || ' ' || d.last_name AS doctor_name, a.diagnosis FROM admissions AS a INNER JOIN patients AS p ON a.patient_id = p.patient_id INNER JOIN doctors AS d ON a.attending_doctor_id = d.doctor_id;",
      },
      {
        number: 50,
        topic: 'JOIN + Aggregation',
        level: 'Intermediate',
        question: 'Calculate total units sold and revenue per product_name for completed orders.',
        hint: 'Join orders -> order_items -> products with WHERE o.status = \'completed\'.',
        solutionSql: "SELECT p.product_name, SUM(oi.quantity) AS units_sold, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS gross_revenue FROM orders AS o INNER JOIN order_items AS oi ON o.order_id = oi.order_id INNER JOIN products AS p ON oi.product_id = p.product_id WHERE o.status = 'completed' GROUP BY p.product_id, p.product_name ORDER BY gross_revenue DESC;",
      },
    ],
    relatedModuleIds: [
      'mod-01-foundations',
      'mod-02-filtering-sorting',
      'mod-03-null-case',
      'mod-04-aggregations',
      'mod-05-joins',
    ],
    faqs: [
      {
        question: 'In what order should beginners study these 50 SQL questions?',
        answer:
          'Work sequentially from Question 1 to 50: start with SELECT/DISTINCT (1–10), build filtering fluency with WHERE (11–20), master NULLs and CASE (21–30), practice GROUP BY/HAVING (31–40), and then join tables (41–50).',
      },
      {
        question: 'Can I test all 50 queries directly inside SQL Revision Lab?',
        answer:
          'Yes. Every query targets either the NovaCommerce or Hospital SQLite database available in the Practice Arena Free Playground.',
      },
    ],
  },
  {
    slug: 'sql-join-practice-with-examples',
    title: 'SQL JOIN Practice with Examples',
    seoTitle: 'SQL JOIN Practice with Examples (INNER, LEFT, Anti-Join) | SQL Revision Lab',
    metaDescription:
      'Master SQL JOIN practice with real multi-table examples: INNER JOIN, LEFT JOIN filter placement, anti-joins, SELF JOINs, and avoiding fan-out traps.',
    category: 'Joins & Grouping',
    readTime: '11 min read',
    levelLabel: 'Beginner to Intermediate',
    datasetUsed: 'NovaCommerce & Hospital DB',
    publishedDate: '2026-04-14',
    excerpt:
      'Learn how relational joins reconnect normalized tables—and avoid the two deadliest join bugs: turning a LEFT JOIN into an INNER JOIN and 1:N fan-out double counting.',
    introduction: [
      'Normalized databases store customers, orders, line items, and payments in separate tables so attributes are not repeated on every transaction row. Recombining those tables accurately with JOINs is the backbone of analytical SQL.',
      'Beyond basic INNER JOIN syntax, technical interviews focus heavily on edge cases: keeping zero-activity entities with LEFT JOIN, writing anti-joins to find missing records, traversing hierarchies via SELF JOIN, and preventing many-to-many fan-out inflation.',
    ],
    learningObjectives: [
      'Understand when to choose INNER JOIN vs LEFT JOIN based on business requirements.',
      'Prevent the classic WHERE filter trap that accidentally converts LEFT JOIN into INNER JOIN.',
      'Write clean anti-joins (LEFT JOIN ... WHERE right.pk IS NULL) to detect unpurchased SKUs or inactive accounts.',
      'Model parent-child relationships on a single table with SELF JOINs.',
      'Pre-aggregate 1:N child tables so parent metrics like shipping_fee never double-count.',
    ],
    sqlExamples: [
      {
        title: 'Example 1: Preserving Zero-Order Customers (LEFT JOIN ON Placement)',
        explanation:
          'Filtering o.status = \'completed\' inside ON instead of WHERE keeps customers who have 0 completed orders.',
        sql: `SELECT
  c.customer_id,
  c.full_name,
  COUNT(o.order_id) AS completed_orders
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id
  AND o.status = 'completed'
GROUP BY c.customer_id, c.full_name
ORDER BY completed_orders DESC, c.customer_id ASC;`,
        expectedSummary: 'Returns all 12 customers, including non-buyers with completed_orders = 0.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 2: Anti-Join for Unordered Products',
        explanation:
          'An anti-join pairs LEFT JOIN with IS NULL on the right table primary key to find orphaned or zero-demand rows.',
        sql: `SELECT
  p.product_id,
  p.sku,
  p.product_name
FROM products AS p
LEFT JOIN order_items AS oi
  ON p.product_id = oi.product_id
WHERE oi.order_item_id IS NULL
ORDER BY p.product_id ASC;`,
        expectedSummary: 'Identifies product_id 210 (Legacy Smart Plug v1) with zero historical sales.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 3: Employee Org Chart via SELF JOIN',
        explanation:
          'Alias the employees table twice (e for employee, m for manager) and use LEFT JOIN so the CEO is not dropped.',
        sql: `SELECT
  e.emp_id,
  e.full_name AS employee_name,
  e.role,
  COALESCE(m.full_name, 'Executive Root') AS manager_name
FROM employees AS e
LEFT JOIN employees AS m
  ON e.manager_id = m.emp_id
ORDER BY e.emp_id ASC;`,
        expectedSummary: 'Shows all 10 employees alongside their manager without losing Aarav Mehta.',
        dataset: 'NovaCommerce DB',
      },
    ],
    practiceQuestions: [
      {
        number: 1,
        topic: 'LEFT JOIN',
        level: 'Beginner',
        question: 'In Hospital DB, return every doctor (doctor_id, full_name, specialty) and their total number of admissions, keeping any doctor with 0 admissions.',
        hint: 'Use LEFT JOIN admissions a ON d.doctor_id = a.attending_doctor_id and COUNT(a.admission_id).',
        solutionSql: `SELECT
  d.doctor_id,
  d.first_name || ' ' || d.last_name AS full_name,
  d.specialty,
  COUNT(a.admission_id) AS admissions_total
FROM doctors AS d
LEFT JOIN admissions AS a
  ON d.doctor_id = a.attending_doctor_id
GROUP BY d.doctor_id, d.first_name, d.last_name, d.specialty
ORDER BY admissions_total DESC, d.doctor_id ASC;`,
      },
      {
        number: 2,
        topic: 'Anti-Join',
        level: 'Intermediate',
        question: 'Find all customers in NovaCommerce who have never placed an order.',
        hint: 'LEFT JOIN orders o and filter WHERE o.order_id IS NULL.',
        solutionSql: `SELECT c.customer_id, c.full_name, c.signup_date
FROM customers AS c
LEFT JOIN orders AS o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id ASC;`,
      },
      {
        number: 3,
        topic: 'Multi-Table Join',
        level: 'Intermediate',
        question: 'In Hospital DB, list patient_name, doctor_name, and diagnosis for Cardiology admissions where the patient was born before 1970-01-01.',
        hint: "Join admissions -> patients and doctors, filtering d.specialty = 'Cardiologist' AND p.birth_date < '1970-01-01'.",
        solutionSql: `SELECT
  p.first_name || ' ' || p.last_name AS patient_name,
  d.first_name || ' ' || d.last_name AS doctor_name,
  a.diagnosis
FROM admissions AS a
INNER JOIN patients AS p ON a.patient_id = p.patient_id
INNER JOIN doctors AS d ON a.attending_doctor_id = d.doctor_id
WHERE d.specialty = 'Cardiologist'
  AND p.birth_date < '1970-01-01'
ORDER BY p.patient_id ASC;`,
      },
      {
        number: 4,
        topic: 'Fan-Out Safe LTV',
        level: 'Advanced',
        question: 'For all 12 customers, compute completed_orders and total_paid across paid payments on completed orders without double counting orders.',
        hint: 'Put status predicates in both LEFT JOIN ON clauses and use COUNT(DISTINCT o.order_id).',
        solutionSql: `SELECT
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
      },
    ],
    relatedModuleIds: ['mod-05-joins', 'mod-04-aggregations', 'mod-06-subqueries-sets'],
    faqs: [
      {
        question: 'Should I use COUNT(*) or COUNT(child.id) after a LEFT JOIN?',
        answer:
          'Always use COUNT(child.id) (or COUNT(DISTINCT child.id)) when counting matched child rows after a LEFT JOIN, because COUNT(*) counts an unmatched parent row with NULL child values as 1 instead of 0.',
      },
      {
        question: 'How do you prevent SQL join fan-out before aggregating?',
        answer:
          'Verify the grain of each table first. If you must combine two independent 1:N child tables (such as order_items and payments), pre-aggregate each child table down to the shared parent key inside CTEs before joining.',
      },
    ],
  },
  {
    slug: 'sql-window-functions-exercises',
    title: 'SQL Window Functions Exercises',
    seoTitle: 'SQL Window Functions Exercises (RANK, LAG, Running Totals) | SQL Revision Lab',
    metaDescription:
      'Practice SQL window functions exercises with OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, and running totals on real analytics tables.',
    category: 'Window Functions',
    readTime: '12 min read',
    levelLabel: 'Intermediate to Advanced',
    datasetUsed: 'NovaCommerce & Hospital DB',
    publishedDate: '2026-04-16',
    excerpt:
      'Unlock senior-level analytics queries without collapsing rows: top-N per group, retention intervals via LAG, and exact row-by-row running totals.',
    introduction: [
      'GROUP BY reduces multiple rows into one summary row per group, which strips away individual row details. Window functions perform calculations across related rows defined by OVER (PARTITION BY ... ORDER BY ...) while preserving every original row.',
      'Because SQL evaluates window functions after WHERE, GROUP BY, and HAVING, mastering window patterns—especially wrapping rankings inside a CTE and controlling frame bounds with ROWS BETWEEN—is essential for Data Analyst and Data Engineering interviews.',
    ],
    learningObjectives: [
      'Distinguish ROW_NUMBER(), RANK(), and DENSE_RANK() when tie scores occur.',
      'Solve Top-N per group challenges cleanly using a CTE plus ROW_NUMBER() or DENSE_RANK().',
      'Compute days between repeat orders or admissions using LAG() and JULIANDAY().',
      'Avoid the default RANGE BETWEEN tie trap by writing explicit ROWS BETWEEN frames.',
    ],
    sqlExamples: [
      {
        title: 'Example 1: Top 2 Highest-Paid Employees per Department',
        explanation:
          'Wrap ROW_NUMBER() inside a CTE so the outer query can filter WHERE dept_rank <= 2.',
        sql: `WITH ranked_emp AS (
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
        expectedSummary: 'Returns up to 2 highest earners per department without collapsing rows.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 2: Customer Repeat Order Interval with LAG',
        explanation:
          'LAG reads the prior row within each customer partition ordered chronologically.',
        sql: `SELECT
  customer_id,
  order_id,
  order_date,
  LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS prev_order_date,
  CAST(
    JULIANDAY(order_date) - JULIANDAY(
      LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)
    ) AS INTEGER
  ) AS days_since_prev
FROM orders
WHERE status = 'completed'
ORDER BY customer_id ASC, order_date ASC;`,
        expectedSummary: 'Displays exact days elapsed between consecutive completed orders per customer.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 3: Cumulative Paid Revenue with Explicit Frame',
        explanation:
          'Using ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW ensures tied dates increment sequentially.',
        sql: `SELECT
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
        expectedSummary: 'Produces a strict row-by-row cumulative cash flow ledger across paid orders.',
        dataset: 'NovaCommerce DB',
      },
    ],
    practiceQuestions: [
      {
        number: 1,
        topic: 'Ranking',
        level: 'Intermediate',
        question: 'Rank all employees globally by salary DESC using both RANK() and DENSE_RANK().',
        hint: 'Omit PARTITION BY inside OVER() to rank across the entire table.',
        solutionSql: `SELECT
  full_name,
  salary,
  RANK() OVER (ORDER BY salary DESC) AS rnk,
  DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk
FROM employees
ORDER BY salary DESC, emp_id ASC;`,
      },
      {
        number: 2,
        topic: 'Moving Average',
        level: 'Advanced',
        question: 'Compute a 3-payment moving average (moving_avg_3) over paid payments ordered by payment_date ASC, payment_id ASC.',
        hint: 'Use AVG(amount) OVER (ORDER BY payment_date ASC, payment_id ASC ROWS BETWEEN 2 PRECEDING AND CURRENT ROW).',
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
      },
      {
        number: 3,
        topic: 'Readmission Gap',
        level: 'Advanced',
        question: 'In Hospital DB, calculate days_between repeat admissions for patients admitted more than once.',
        hint: 'Use LAG(admission_date) OVER (PARTITION BY patient_id ORDER BY admission_date ASC) in a CTE and filter WHERE prev_admission_date IS NOT NULL.',
        solutionSql: `WITH adm_seq AS (
  SELECT
    patient_id,
    admission_id,
    admission_date,
    LAG(admission_date) OVER (PARTITION BY patient_id ORDER BY admission_date ASC, admission_id ASC) AS prev_admission_date
  FROM admissions
)
SELECT
  patient_id,
  admission_id,
  admission_date,
  prev_admission_date,
  CAST(JULIANDAY(admission_date) - JULIANDAY(prev_admission_date) AS INTEGER) AS days_between
FROM adm_seq
WHERE prev_admission_date IS NOT NULL
ORDER BY patient_id ASC, admission_date ASC;`,
      },
      {
        number: 4,
        topic: 'Top-N per Specialty',
        level: 'Advanced',
        question: 'In Hospital DB, find the longest inpatient stay (stay_days) for each doctor specialty.',
        hint: 'Compute stay_days for discharged admissions, apply DENSE_RANK() partitioned by specialty, and keep rank 1.',
        solutionSql: `WITH stays AS (
  SELECT
    d.specialty,
    d.first_name || ' ' || d.last_name AS doctor_name,
    a.diagnosis,
    CAST(JULIANDAY(a.discharge_date) - JULIANDAY(a.admission_date) AS INTEGER) AS stay_days
  FROM admissions AS a
  INNER JOIN doctors AS d ON a.attending_doctor_id = d.doctor_id
  WHERE a.discharge_date IS NOT NULL
),
ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY specialty ORDER BY stay_days DESC) AS rnk
  FROM stays
)
SELECT specialty, doctor_name, diagnosis, stay_days
FROM ranked
WHERE rnk = 1
ORDER BY stay_days DESC, specialty ASC;`,
      },
    ],
    relatedModuleIds: ['mod-08-window-functions', 'mod-07-ctes-views', 'mod-09-strings-dates-cleaning'],
    faqs: [
      {
        question: 'What is the difference between RANK() and DENSE_RANK()?',
        answer:
          'When two rows tie at rank 1, RANK() skips rank 2 and assigns 3 to the next row, whereas DENSE_RANK() leaves no gaps and assigns 2.',
      },
      {
        question: 'Can I use window functions directly inside a WHERE clause?',
        answer:
          'No in standard SQL and SQLite. Because WHERE runs before window evaluation, compute the window function in a CTE or subquery first and filter in the outer query.',
      },
    ],
  },
  {
    slug: 'sql-interview-questions-for-freshers',
    title: 'SQL Interview Questions for Freshers',
    seoTitle: 'SQL Interview Questions for Freshers (With Live SQL Answers) | SQL Revision Lab',
    metaDescription:
      'Prepare for fresher Data Analyst and developer interviews with essential SQL conceptual questions, NULL traps, query debugging, and coding drills.',
    category: 'Interview Prep',
    readTime: '14 min read',
    levelLabel: 'Beginner to Intermediate',
    datasetUsed: 'NovaCommerce DB',
    publishedDate: '2026-04-18',
    excerpt:
      'Review the exact conceptual, debugging, and query-writing SQL questions interviewers use to screen fresh graduates and aspiring Data Analysts.',
    introduction: [
      'Entry-level SQL interviews rarely test obscure syntax; instead, interviewers look for crisp fundamentals. They want to know whether you understand SQL execution order, handle NULL edge cases defensively, write readable aggregations, and spot subtle join bugs.',
      'This guide pairs conceptual explanations with runnable SQLite queries so you can explain both what the answer is and why it behaves that way in production.',
    ],
    learningObjectives: [
      'Explain SQL logical query execution order from FROM through LIMIT.',
      'Predict exact outputs for COUNT(*), COUNT(col), AVG(col), and NOT IN with NULL values.',
      'Debug broken WHERE precedence and LEFT JOIN filtering queries quickly.',
      'Write clean Nth-highest salary, self-join, and cohort aggregation queries.',
    ],
    sqlExamples: [
      {
        title: 'Example 1: Second-Highest Salary Using Subqueries',
        explanation:
          'A classic fresher whiteboard question asks for the second-highest salary without relying on LIMIT.',
        sql: `SELECT full_name, salary
FROM employees
WHERE salary = (
  SELECT MAX(salary)
  FROM employees
  WHERE salary < (SELECT MAX(salary) FROM employees)
);`,
        expectedSummary: 'Finds the max below the CEO salary ($165,000 — Priya Nair).',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 2: Avoiding the NOT IN + NULL Trap with NOT EXISTS',
        explanation:
          'If manager_id contains NULL, emp_id NOT IN (SELECT manager_id ...) silently returns 0 rows. NOT EXISTS fixes it.',
        sql: `SELECT e.emp_id, e.full_name, e.role
FROM employees AS e
WHERE NOT EXISTS (
  SELECT 1
  FROM employees AS sub
  WHERE sub.manager_id = e.emp_id
)
ORDER BY e.emp_id ASC;`,
        expectedSummary: 'Safely returns all 6 individual contributors who manage zero direct reports.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 3: Segment Revenue Pivot in One Query',
        explanation:
          'Conditional aggregation pivots categories cleanly into columns without multiple joins.',
        sql: `SELECT
  ROUND(SUM(CASE WHEN c.segment = 'Enterprise' THEN p.amount ELSE 0 END), 2) AS enterprise_rev,
  ROUND(SUM(CASE WHEN c.segment = 'SMB' THEN p.amount ELSE 0 END), 2) AS smb_rev,
  ROUND(SUM(CASE WHEN c.segment = 'Consumer' THEN p.amount ELSE 0 END), 2) AS consumer_rev
FROM customers AS c
INNER JOIN orders AS o ON c.customer_id = o.customer_id
INNER JOIN payments AS p ON o.order_id = p.order_id
WHERE p.payment_status = 'paid';`,
        expectedSummary: 'Outputs total settled revenue side by side across all three customer segments.',
        dataset: 'NovaCommerce DB',
      },
    ],
    practiceQuestions: [
      {
        number: 1,
        topic: 'Execution Order',
        level: 'Beginner',
        question: 'Why does SELECT unit_price - cost_price AS profit FROM products WHERE profit > 50 fail, while ORDER BY profit DESC succeeds?',
        hint: 'Compare when WHERE vs SELECT vs ORDER BY run logically.',
        solutionSql: `SELECT product_name, (unit_price - cost_price) AS profit
FROM products
WHERE (unit_price - cost_price) > 50
ORDER BY profit DESC;`,
      },
      {
        number: 2,
        topic: 'NULL Logic',
        level: 'Beginner',
        question: 'Write a single query showing total customers, customers with an email, and customers missing an email using COUNT.',
        hint: 'Subtract COUNT(email) from COUNT(*).',
        solutionSql: `SELECT
  COUNT(*) AS total_customers,
  COUNT(email) AS with_email,
  COUNT(*) - COUNT(email) AS missing_email
FROM customers;`,
      },
      {
        number: 3,
        topic: 'GROUP BY + HAVING',
        level: 'Intermediate',
        question: 'Find all customers (customer_id, full_name, completed_count) with at least 3 completed orders.',
        hint: 'Group by customer_id AND full_name so distinct customers sharing a name do not merge.',
        solutionSql: `SELECT
  c.customer_id,
  c.full_name,
  COUNT(*) AS completed_count
FROM customers AS c
INNER JOIN orders AS o ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
GROUP BY c.customer_id, c.full_name
HAVING COUNT(*) >= 3
ORDER BY c.customer_id ASC;`,
      },
      {
        number: 4,
        topic: 'Deduplication',
        level: 'Intermediate',
        question: 'Customers contains two rows named "Ananya Sharma". Write a query returning only the earliest signup per full_name.',
        hint: 'Partition ROW_NUMBER() by LOWER(TRIM(full_name)) ordered by signup_date ASC, customer_id ASC.',
        solutionSql: `WITH dedup AS (
  SELECT
    customer_id,
    full_name,
    city,
    signup_date,
    ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(full_name)) ORDER BY signup_date ASC, customer_id ASC) AS rn
  FROM customers
)
SELECT customer_id, full_name, city, signup_date
FROM dedup
WHERE rn = 1
ORDER BY customer_id ASC;`,
      },
    ],
    relatedModuleIds: [
      'mod-01-foundations',
      'mod-04-aggregations',
      'mod-05-joins',
      'mod-06-subqueries-sets',
      'mod-08-window-functions',
    ],
    faqs: [
      {
        question: 'What SQL topics should freshers prioritize before a Data Analyst interview?',
        answer:
          'Focus on SELECT logical execution order, WHERE precedence, GROUP BY vs HAVING, LEFT JOIN filter rules, NULL safety (COALESCE and NOT EXISTS), and basic window functions (ROW_NUMBER and DENSE_RANK).',
      },
      {
        question: 'Where can I take a timed SQL mock interview online?',
        answer:
          'Open the Interview Prep section in SQL Revision Lab and switch to Timed Mock Assessment to run 12-minute or 20-minute graded tests.',
      },
    ],
  },
  {
    slug: 'sql-group-by-exercises',
    title: 'SQL GROUP BY Exercises',
    seoTitle: 'SQL GROUP BY Exercises & HAVING Practice (With Solutions) | SQL Revision Lab',
    metaDescription:
      'Practice SQL GROUP BY exercises covering COUNT, SUM, AVG, HAVING vs WHERE, multi-column grouping, and conditional aggregation with live SQLite solutions.',
    category: 'Joins & Grouping',
    readTime: '10 min read',
    levelLabel: 'Beginner to Intermediate',
    datasetUsed: 'NovaCommerce & Hospital DB',
    publishedDate: '2026-04-20',
    excerpt:
      'Learn how GROUP BY sets output granularity, why WHERE belongs before grouping while HAVING runs after, and how conditional aggregation builds KPI scorecards.',
    introduction: [
      'Every executive dashboard starts with aggregation: grouping thousands of transactions by month, product category, or customer segment. Defining the exact GROUP BY grain ensures every row in your output represents one clear entity.',
      'These SQL GROUP BY exercises drill three critical skills: choosing the right aggregate function with NULL awareness, separating row-level WHERE filters from group-level HAVING filters, and pivoting metrics into columns using CASE.',
    ],
    learningObjectives: [
      'Set exact table granularity with single and multi-column GROUP BY clauses.',
      'Separate pre-aggregation WHERE filters from post-aggregation HAVING conditions.',
      'Understand how NULLs affect COUNT(*), COUNT(col), SUM, and AVG.',
      'Use COUNT(DISTINCT ...) inside HAVING to detect broad customer or cohort reach.',
    ],
    sqlExamples: [
      {
        title: 'Example 1: Comparing AVG(col) vs AVG(COALESCE(col, 0))',
        explanation:
          'AVG skips NULLs completely; deciding whether missing values mean "0%" or "not applicable" changes monthly averages.',
        sql: `SELECT
  SUBSTR(order_date, 1, 7) AS order_month,
  COUNT(*) AS total_orders,
  COUNT(discount_pct) AS discounted_orders,
  ROUND(AVG(discount_pct), 2) AS avg_when_logged,
  ROUND(AVG(COALESCE(discount_pct, 0)), 2) AS avg_across_all_orders
FROM orders
WHERE status != 'cancelled'
GROUP BY SUBSTR(order_date, 1, 7)
HAVING COUNT(*) >= 2
ORDER BY order_month ASC;`,
        expectedSummary: 'Shows months with 2+ valid orders alongside both average calculations.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 2: Repeat Buyers Filtered with HAVING',
        explanation:
          'Filter status = \'completed\' in WHERE before grouping so cancelled orders never count toward repeat status.',
        sql: `SELECT
  customer_id,
  COUNT(*) AS completed_orders,
  MIN(order_date) AS first_order,
  MAX(order_date) AS latest_order
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY completed_orders DESC, customer_id ASC;`,
        expectedSummary: 'Identifies repeat buyers with 2 or more completed orders.',
        dataset: 'NovaCommerce DB',
      },
      {
        title: 'Example 3: Payment Reliability Breakdown per Channel',
        explanation:
          'Combine GROUP BY payment_method with SUM(CASE WHEN ...) to pivot paid, failed, and refunded counts.',
        sql: `SELECT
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
        expectedSummary: 'Returns 1 summary row per payment method with exact conversion percentage.',
        dataset: 'NovaCommerce DB',
      },
    ],
    practiceQuestions: [
      {
        number: 1,
        topic: 'GROUP BY',
        level: 'Beginner',
        question: 'Count customers per country and find each country\'s earliest signup_date, ordered by customer_count DESC, country ASC.',
        hint: 'Use COUNT(*) and MIN(signup_date) grouped by country.',
        solutionSql: `SELECT
  country,
  COUNT(*) AS customer_count,
  MIN(signup_date) AS earliest_signup
FROM customers
GROUP BY country
ORDER BY customer_count DESC, country ASC;`,
      },
      {
        number: 2,
        topic: 'HAVING',
        level: 'Intermediate',
        question: 'Find product_ids from order_items that generated at least $1,000 in gross_revenue (quantity * unit_price).',
        hint: 'Group by product_id and filter HAVING SUM(quantity * unit_price) >= 1000.',
        solutionSql: `SELECT
  product_id,
  SUM(quantity) AS total_units,
  ROUND(SUM(quantity * unit_price), 2) AS gross_revenue
FROM order_items
GROUP BY product_id
HAVING SUM(quantity * unit_price) >= 1000
ORDER BY gross_revenue DESC;`,
      },
      {
        number: 3,
        topic: 'HAVING COUNT(DISTINCT)',
        level: 'Intermediate',
        question: 'Find sales_rep_ids (IS NOT NULL) from non-cancelled orders who served at least 3 distinct customers.',
        hint: 'Put row exclusions in WHERE and COUNT(DISTINCT customer_id) >= 3 in HAVING.',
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
      },
      {
        number: 4,
        topic: 'Histogram Bucketing',
        level: 'Advanced',
        question: 'In Hospital DB, group patients into 10 kg weight buckets (weight_group = (weight / 10) * 10) and count patients per bucket.',
        hint: 'Group by (weight / 10) * 10 and sort weight_group DESC.',
        solutionSql: `SELECT
  (weight / 10) * 10 AS weight_group,
  COUNT(*) AS patient_count
FROM patients
GROUP BY (weight / 10) * 10
ORDER BY weight_group DESC;`,
      },
    ],
    relatedModuleIds: ['mod-04-aggregations', 'mod-03-null-case', 'mod-05-joins'],
    faqs: [
      {
        question: 'Why does SQL throw an error if I put COUNT(*) inside WHERE?',
        answer:
          'WHERE filters individual rows before GROUP BY creates groups, so aggregate totals do not exist yet at the WHERE stage. Place aggregate conditions in HAVING instead.',
      },
      {
        question: 'Why should non-aggregate filters stay in WHERE instead of HAVING?',
        answer:
          'Filtering row-level conditions like status = \'completed\' in WHERE discards unwanted rows before grouping, saving memory and allowing index usage.',
      },
    ],
  },
];

export function getArticleBySlug(slug: string): LearnArticle | undefined {
  return LEARN_ARTICLES.find((a) => a.slug === slug);
}
