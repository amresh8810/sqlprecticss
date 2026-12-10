# Module 09: String, Date/Time & Data Cleaning Functions
> TRIM, SUBSTR, INSTR, REPLACE, STRFTIME, JULIANDAY, CAST, and deduplication patterns
- **Track**: Recommended Addition
- **Estimated Study Time**: 50 minutes
- **Prerequisites**: mod-08-window-functions

## Subtopics Covered
- String cleanup: TRIM, LOWER, UPPER, LENGTH, REPLACE
- String slicing & parsing: SUBSTR, INSTR, concatenation (||)
- Date/Time extraction & math: STRFTIME, DATE, JULIANDAY
- Explicit type conversion with CAST
- Deduplicating dirty records with ROW_NUMBER() OVER (PARTITION BY ...)

## A. Concept Explanation
### Overview
Real analytics datasets rarely arrive clean: emails contain mixed case or extra domains, dates need grouping by quarter/month/weekday, and CRM exports contain duplicate customer names. String, date, and casting functions standardize messy text into clean analytical dimensions.

### Why It Exists
80% of practical data work involves cleaning and standardizing fields before modeling. Parsing email domains, computing tenure in days, and deduplicating repeated records directly in SQL avoids brittle spreadsheet fixes.

### Real-World Data Analytics Use
Extracting email domains (@gmail.com vs corporate), computing customer signup-to-first-order lag in days, normalizing phone/SKU strings, and keeping only the latest record per duplicate name.

### Interview Importance
Take-home SQL tests and live coding rounds almost always include date truncation (monthly/quarterly cohorts), string parsing, or "remove duplicate rows keeping the earliest/latest record".

## B. Syntax
```sql
-- String & Date Functions (SQLite)
SELECT
  LOWER(TRIM(email)) AS clean_email,
  SUBSTR(email, INSTR(email, '@') + 1) AS email_domain,
  STRFTIME('%Y-%m', order_date) AS year_month,
  CAST(JULIANDAY(order_date) - JULIANDAY(signup_date) AS INTEGER) AS days_to_order
FROM ...;
```

### Syntax Components
- **SUBSTR(str, start, len)**: 1-indexed substring extraction (if len omitted, runs to end).
- **INSTR(str, sub)**: Returns 1-based index of first occurrence of sub (0 if not found).
- **STRFTIME(fmt, date)**: Formats SQLite ISO dates ('%Y-%m', '%Y', '%m', '%w' weekday).
- **JULIANDAY(date)**: Converts date to continuous Julian day count for exact day subtraction.
- **CAST(expr AS type)**: Converts between INTEGER, REAL, and TEXT explicitly.

### Rules & Restrictions
- SUBSTR and INSTR in SQL are 1-indexed (not 0-indexed like Python/JS).
- SQLite stores dates as ISO-8601 TEXT ('YYYY-MM-DD'), INTEGER Unix epoch, or REAL Julian days.
- Always check INSTR(email, '@') > 0 or email IS NOT NULL before slicing email domains.

## C. Practical Examples
### Beginner: Extract & Count Customer Email Domains
**Business Question:** Which email domains are most common among customers with a valid email?

```sql
SELECT
  LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS email_domain,
  COUNT(*) AS customer_count
FROM customers
WHERE email IS NOT NULL AND INSTR(email, '@') > 0
GROUP BY LOWER(SUBSTR(email, INSTR(email, '@') + 1))
ORDER BY customer_count DESC, email_domain ASC;
```

**Line-by-Line Breakdown:**
- `INSTR(email, '@') + 1` — Finds the position immediately after the @ symbol.
- `SUBSTR(email, ...)` — Extracts everything from that character to the end.
- `LOWER(...)` — Normalizes casing before grouping.

**Expected Output:** 11 distinct domains across 11 non-NULL customer emails.
**Why It Works:** Combining INSTR + SUBSTR parses variable-length email domains cleanly without regex.

### Intermediate: Time-to-First-Order Cohort Activation Metric
**Business Question:** For every customer who placed at least one non-cancelled order, compute days between signup_date and their first non-cancelled order.

```sql
SELECT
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
ORDER BY days_to_first_order ASC, c.customer_id ASC;
```

**Line-by-Line Breakdown:**
- `MIN(o.order_date) AS first_order_date` — Finds each customer's earliest valid order.
- `JULIANDAY(MIN(...)) - JULIANDAY(c.signup_date)` — Calculates exact elapsed calendar days.

**Expected Output:** 10 activated customers with days_to_first_order ranging from 4 days up to 74 days.
**Why It Works:** JULIANDAY handles month lengths and leap years accurately (2024 is a leap year!).

### Advanced: Deduplicate Customers Sharing the Same Full Name
**Business Question:** Notice two customers are named "Ananya Sharma". Write a deduplication query keeping only the earliest signup per full_name.

```sql
WITH deduped AS (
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
ORDER BY customer_id ASC;
```

**Line-by-Line Breakdown:**
- `PARTITION BY LOWER(TRIM(full_name))` — Groups records with matching normalized names.
- `ORDER BY signup_date ASC, customer_id ASC` — Picks the original earliest account deterministically.
- `WHERE rn = 1` — Keeps exactly one canonical row per name.

**Expected Output:** 11 unique customer names (retaining customer_id 1 in Bengaluru and dropping duplicate name row 5 in Delhi).
**Why It Works:** ROW_NUMBER() inside a CTE is the industry-standard SQL deduplication pattern.

## D. Common Mistakes
### Forgetting 1-based indexing in SUBSTR (Logical)
**Incorrect SQL:**
```sql
SELECT SUBSTR(sku, 0, 4) FROM products;
```
**Why It Fails:** In SQL, index 0 is one position BEFORE the first character, so SUBSTR(sku, 0, 4) only returns 3 characters!

**Corrected SQL:**
```sql
SELECT SUBSTR(sku, 1, 4) FROM products;
```
**How to Spot It:** Always start SUBSTR indices at 1.

### Subtracting ISO date strings directly with - (Logical)
**Incorrect SQL:**
```sql
SELECT '2024-03-10' - '2024-01-15' AS days_diff;
```
**Why It Fails:** SQLite implicitly casts the leading digits '2024' to integer 2024, returning 0 instead of 55 days!

**Corrected SQL:**
```sql
SELECT CAST(JULIANDAY('2024-03-10') - JULIANDAY('2024-01-15') AS INTEGER) AS days_diff;
```
**How to Spot It:** Never use - directly on date strings; use JULIANDAY (SQLite) or DATEDIFF (Postgres/Snowflake).

## E. Quick Revision
### Key Points
- SQL string indexing is 1-based (SUBSTR, INSTR).
- Use STRFTIME('%Y-%m', dt) for monthly cohorts in SQLite.
- Use JULIANDAY(d2) - JULIANDAY(d1) for exact day differences.
- Deduplicate with ROW_NUMBER() OVER (PARTITION BY dedup_key ORDER BY tie_breaker) WHERE rn = 1.

### Syntax to Remember
```sql
STRFTIME('%Y-%m', order_date)
CAST(JULIANDAY(d2) - JULIANDAY(d1) AS INTEGER)
SUBSTR(col, 1, INSTR(col, '-') - 1)
```

### Common Interview Questions
- **Q:** How do you deduplicate a table keeping only the most recent row per email?
  **A:** Use a CTE with ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY updated_at DESC) AS rn and select WHERE rn = 1.
- **Q:** Why does '2024-05-10' - '2024-04-10' return 0 in SQLite?
  **A:** Because SQLite converts text strings starting with digits to the leading integer (2024 - 2024 = 0) instead of performing date arithmetic.

**Memory Trick:** SQL strings start at 1; always use JULIANDAY before subtracting dates.
