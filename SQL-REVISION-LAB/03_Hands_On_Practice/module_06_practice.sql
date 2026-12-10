-- ============================================================================
-- Module 06 Hands-On Practice: Subqueries & Set Operations
-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)
-- ============================================================================

-- [BEGINNER] Employees Earning Above Company Average
-- Tables: employees
-- Problem: Return full_name, role, and salary of all employees whose salary is strictly greater than the overall company average salary, sorted by salary DESC.
-- Context: Compensation distribution check against company mean.
-- Expected Output: Employees with salary > AVG(salary) ordered by salary DESC.

-- Reference Solution:
SELECT full_name, role, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;
-- Explanation: Computes the overall average salary ($121,500) in a scalar subquery and filters rows exceeding it.

-- [INTERMEDIATE] Individual Contributors (Non-Managers via NOT EXISTS)
-- Tables: employees
-- Problem: Find emp_id, full_name, and role of every employee who does NOT manage anyone else, using NOT EXISTS. Sort by emp_id ASC.
-- Context: HR wants a list of individual contributors with zero direct reports (without falling into the manager_id NULL trap!).
-- Expected Output: 6 employees who are not listed as manager_id for any employee.

-- Reference Solution:
SELECT e.emp_id, e.full_name, e.role
FROM employees AS e
WHERE NOT EXISTS (
  SELECT 1
  FROM employees AS sub
  WHERE sub.manager_id = e.emp_id
)
ORDER BY e.emp_id ASC;
-- Explanation: NOT EXISTS safely tests whether any employee points to e.emp_id as their manager.

-- [ADVANCED] Products Priced Above Their Category Average
-- Tables: products
-- Problem: Find product_id, product_name, category_id, and unit_price for products whose unit_price is strictly higher than the average unit_price of products in their same category_id. Order by category_id ASC, unit_price DESC.
-- Context: Category managers want to flag premium-priced SKUs within each category.
-- Expected Output: Products exceeding their own category's average unit_price.

-- Reference Solution:
SELECT p.product_id, p.product_name, p.category_id, p.unit_price
FROM products AS p
WHERE p.unit_price > (
  SELECT AVG(p2.unit_price)
  FROM products AS p2
  WHERE p2.category_id = p.category_id
)
ORDER BY p.category_id ASC, p.unit_price DESC;
-- Explanation: Evaluates category-level average per product via correlated subquery.
