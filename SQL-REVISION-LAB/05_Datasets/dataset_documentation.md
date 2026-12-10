# NovaCommerce Analytics Dataset Documentation

This relational SQLite database models an e-commerce & corporate operations company with 8 interconnected tables:

1. **departments** (5 rows): `dept_id` (PK), `dept_name`, `location`, `annual_budget`.
2. **employees** (10 rows): `emp_id` (PK), `full_name`, `email` (nullable), `dept_id` (FK), `manager_id` (self-FK, NULL for CEO), `role`, `salary`, `hire_date`.
3. **categories** (6 rows): `category_id` (PK), `category_name`, `parent_category_id` (self-FK).
4. **products** (10 rows): `product_id` (PK), `sku`, `product_name`, `category_id` (FK), `unit_price`, `cost_price`, `stock_qty`, `is_active`. Includes 1 legacy inactive product never ordered (`product_id = 210`).
5. **customers** (12 rows): `customer_id` (PK), `full_name`, `email` (nullable), `city`, `country`, `segment`, `signup_date`, `referred_by` (self-FK). Includes duplicate-name business edge case ('Ananya Sharma' in Bengaluru & Delhi) and 2 zero-order signups (IDs 10, 12).
6. **orders** (20 rows): `order_id` (PK), `customer_id` (FK), `order_date`, `status` (`completed`, `shipped`, `processing`, `cancelled`, `returned`), `discount_pct` (nullable), `shipping_fee`, `sales_rep_id` (nullable FK).
7. **order_items** (30 rows): `order_item_id` (PK), `order_id` (FK), `product_id` (FK), `quantity`, `unit_price`.
8. **payments** (20 rows): `payment_id` (PK), `order_id` (FK), `payment_date`, `payment_method`, `amount`, `payment_status` (`paid`, `failed`, `refunded`). Includes retry pattern on `order_id = 1013`.
