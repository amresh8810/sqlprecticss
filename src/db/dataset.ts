export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INTEGER PRIMARY KEY,
  dept_name TEXT NOT NULL UNIQUE,
  location TEXT NOT NULL,
  annual_budget REAL NOT NULL CHECK (annual_budget >= 0)
);

CREATE TABLE employees (
  emp_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  dept_id INTEGER NOT NULL,
  manager_id INTEGER,
  role TEXT NOT NULL,
  salary REAL NOT NULL CHECK (salary > 0),
  hire_date TEXT NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id),
  FOREIGN KEY (manager_id) REFERENCES employees(emp_id)
);

CREATE TABLE categories (
  category_id INTEGER PRIMARY KEY,
  category_name TEXT NOT NULL UNIQUE,
  parent_category_id INTEGER,
  FOREIGN KEY (parent_category_id) REFERENCES categories(category_id)
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  product_name TEXT NOT NULL,
  category_id INTEGER NOT NULL,
  unit_price REAL NOT NULL CHECK (unit_price > 0),
  cost_price REAL NOT NULL CHECK (cost_price >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  segment TEXT NOT NULL CHECK (segment IN ('Consumer', 'SMB', 'Enterprise')),
  signup_date TEXT NOT NULL,
  referred_by INTEGER,
  FOREIGN KEY (referred_by) REFERENCES customers(customer_id)
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'shipped', 'processing', 'cancelled', 'returned')),
  discount_pct REAL,
  shipping_fee REAL NOT NULL DEFAULT 0,
  sales_rep_id INTEGER,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (sales_rep_id) REFERENCES employees(emp_id)
);

CREATE TABLE order_items (
  order_item_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price REAL NOT NULL CHECK (unit_price > 0),
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

CREATE TABLE payments (
  payment_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  payment_date TEXT NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('card', 'upi', 'bank_transfer', 'wallet')),
  amount REAL NOT NULL CHECK (amount >= 0),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('paid', 'failed', 'refunded')),
  FOREIGN KEY (order_id) REFERENCES orders(order_id)
);
`;

export const SEED_SQL = `
INSERT INTO departments (dept_id, dept_name, location, annual_budget) VALUES
(1, 'Executive', 'Bengaluru', 1200000),
(2, 'Sales', 'Mumbai', 850000),
(3, 'Analytics', 'Bengaluru', 620000),
(4, 'Operations', 'Delhi', 540000),
(5, 'Customer Success', 'Hyderabad', 410000);

INSERT INTO employees (emp_id, full_name, email, dept_id, manager_id, role, salary, hire_date) VALUES
(101, 'Aarav Mehta', 'aarav.mehta@novacommerce.io', 1, NULL, 'Chief Executive Officer', 240000, '2021-01-10'),
(102, 'Priya Nair', 'priya.nair@novacommerce.io', 2, 101, 'VP of Sales', 165000, '2021-06-15'),
(103, 'Rohan Kulkarni', 'rohan.k@novacommerce.io', 3, 101, 'Lead Data Scientist', 155000, '2022-02-01'),
(104, 'Sneha Iyer', 'sneha.iyer@novacommerce.io', 2, 102, 'Senior Account Executive', 112000, '2022-08-19'),
(105, 'Kabir Verma', 'kabir.v@novacommerce.io', 2, 102, 'Account Executive', 92000, '2023-03-12'),
(106, 'Meera Krishnan', 'meera.k@novacommerce.io', 3, 103, 'Senior Data Analyst', 118000, '2022-11-05'),
(107, 'Devansh Patel', NULL, 3, 103, 'Junior Data Analyst', 76000, '2024-01-22'),
(108, 'Nisha Rao', 'nisha.rao@novacommerce.io', 4, 101, 'Operations Manager', 105000, '2022-05-09'),
(109, 'Vikram Joshi', 'vikram.j@novacommerce.io', 5, 108, 'Customer Success Lead', 89000, '2023-07-14'),
(110, 'Tanvi Deshmukh', 'tanvi.d@novacommerce.io', 2, 102, 'Sales Specialist', 84000, '2024-04-03');

INSERT INTO categories (category_id, category_name, parent_category_id) VALUES
(1, 'Electronics', NULL),
(2, 'Workspace', NULL),
(3, 'Audio', 1),
(4, 'Accessories', 1),
(5, 'Ergonomic Furniture', 2),
(6, 'Smart Home', 1);

INSERT INTO products (product_id, sku, product_name, category_id, unit_price, cost_price, stock_qty, is_active) VALUES
(201, 'ELEC-101', 'Noise-Canceling Studio Headphones', 3, 249.00, 110.00, 42, 1),
(202, 'ELEC-102', 'USB-C 4K Monitor 27-inch', 1, 429.00, 260.00, 18, 1),
(203, 'ACC-201', 'Mechanical Tactile Keyboard', 4, 139.00, 58.00, 65, 1),
(204, 'ACC-202', 'Precision Wireless Mouse', 4, 79.00, 29.00, 90, 1),
(205, 'FURN-301', 'Standing Desk Converter', 5, 299.00, 165.00, 14, 1),
(206, 'FURN-302', 'Lumbar Mesh Task Chair', 5, 389.00, 210.00, 9, 1),
(207, 'SMRT-401', 'Wi-Fi Smart Desk Lamp', 6, 64.00, 25.00, 55, 1),
(208, 'AUD-501', 'USB Condenser Podcast Mic', 3, 129.00, 52.00, 31, 1),
(209, 'ACC-203', 'Braided Thunderbolt 4 Cable', 4, 34.00, 9.00, 150, 1),
(210, 'SMRT-402', 'Legacy Smart Plug v1', 6, 29.00, 11.00, 0, 0);

INSERT INTO customers (customer_id, full_name, email, city, country, segment, signup_date, referred_by) VALUES
(1, 'Ananya Sharma', 'ananya.sharma@gmail.com', 'Bengaluru', 'India', 'Enterprise', '2024-01-08', NULL),
(2, 'Rahul Kapoor', 'rahul.kapoor@outlook.com', 'Mumbai', 'India', 'SMB', '2024-01-19', 1),
(3, 'Sophia Chen', 'sophia.chen@techmail.com', 'Singapore', 'Singapore', 'Enterprise', '2024-02-04', NULL),
(4, 'Liam O''Connor', 'liam.oconnor@dublin.ie', 'Dublin', 'Ireland', 'Consumer', '2024-02-21', NULL),
(5, 'Ananya Sharma', 'ananya.delhi@yahoo.com', 'Delhi', 'India', 'Consumer', '2024-03-11', 1),
(6, 'Arjun Malhotra', NULL, 'Pune', 'India', 'SMB', '2024-03-27', 2),
(7, 'Maya Lin', 'maya.lin@cloudworks.sg', 'Singapore', 'Singapore', 'Enterprise', '2024-04-15', 3),
(8, 'Noah Becker', 'noah.becker@berlin.de', 'Berlin', 'Germany', 'Consumer', '2024-05-03', NULL),
(9, 'Ishita Banerjee', 'ishita.b@kolkata.in', 'Kolkata', 'India', 'SMB', '2024-06-18', 2),
(10, 'Daniel Kim', 'daniel.kim@seoul.kr', 'Seoul', 'South Korea', 'Consumer', '2024-07-09', NULL),
(11, 'Zoya Merchant', 'zoya.m@mumbai.in', 'Mumbai', 'India', 'Enterprise', '2024-08-14', 1),
(12, 'Elena Rostova', 'elena.r@example.com', 'Warsaw', 'Poland', 'Consumer', '2024-09-25', 8);

INSERT INTO orders (order_id, customer_id, order_date, status, discount_pct, shipping_fee, sales_rep_id) VALUES
(1001, 1, '2024-01-15', 'completed', 10.0, 0.00, 104),
(1002, 2, '2024-02-03', 'completed', NULL, 15.00, 105),
(1003, 3, '2024-02-18', 'completed', 5.0, 0.00, 104),
(1004, 1, '2024-03-10', 'completed', 10.0, 0.00, 104),
(1005, 4, '2024-03-22', 'returned', NULL, 18.00, NULL),
(1006, 5, '2024-04-05', 'completed', 0.0, 12.00, 105),
(1007, 6, '2024-04-29', 'cancelled', 15.0, 10.00, 110),
(1008, 7, '2024-05-14', 'completed', 5.0, 0.00, 104),
(1009, 2, '2024-06-02', 'completed', NULL, 15.00, 105),
(1010, 3, '2024-06-21', 'completed', 12.0, 0.00, 104),
(1011, 8, '2024-07-11', 'shipped', NULL, 20.00, NULL),
(1012, 9, '2024-07-28', 'completed', 5.0, 10.00, 110),
(1013, 1, '2024-08-19', 'completed', 10.0, 0.00, 104),
(1014, 11, '2024-09-04', 'completed', 8.0, 0.00, 104),
(1015, 7, '2024-09-22', 'completed', 5.0, 0.00, 104),
(1016, 4, '2024-10-08', 'completed', NULL, 18.00, 105),
(1017, 9, '2024-10-27', 'processing', 0.0, 10.00, 110),
(1018, 11, '2024-11-12', 'completed', 10.0, 0.00, 104),
(1019, 3, '2024-11-29', 'completed', 5.0, 0.00, 104),
(1020, 6, '2024-12-10', 'completed', NULL, 12.00, 105);

INSERT INTO order_items (order_item_id, order_id, product_id, quantity, unit_price) VALUES
(1, 1001, 202, 2, 429.00),
(2, 1001, 203, 2, 139.00),
(3, 1002, 201, 1, 249.00),
(4, 1002, 204, 2, 79.00),
(5, 1003, 206, 2, 389.00),
(6, 1004, 205, 1, 299.00),
(7, 1004, 209, 3, 34.00),
(8, 1005, 201, 1, 249.00),
(9, 1006, 207, 2, 64.00),
(10, 1007, 202, 1, 429.00),
(11, 1008, 202, 3, 429.00),
(12, 1008, 208, 2, 129.00),
(13, 1009, 203, 1, 139.00),
(14, 1009, 209, 2, 34.00),
(15, 1010, 205, 2, 299.00),
(16, 1010, 206, 1, 389.00),
(17, 1011, 204, 1, 79.00),
(18, 1011, 207, 1, 64.00),
(19, 1012, 208, 1, 129.00),
(20, 1013, 201, 3, 249.00),
(21, 1014, 202, 2, 429.00),
(22, 1014, 206, 2, 389.00),
(23, 1015, 203, 2, 139.00),
(24, 1016, 204, 1, 79.00),
(25, 1017, 207, 3, 64.00),
(26, 1018, 205, 2, 299.00),
(27, 1019, 202, 1, 429.00),
(28, 1019, 208, 1, 129.00),
(29, 1020, 203, 1, 139.00),
(30, 1020, 209, 4, 34.00);

INSERT INTO payments (payment_id, order_id, payment_date, payment_method, amount, payment_status) VALUES
(5001, 1001, '2024-01-15', 'bank_transfer', 1022.40, 'paid'),
(5002, 1002, '2024-02-03', 'upi', 422.00, 'paid'),
(5003, 1003, '2024-02-18', 'card', 739.10, 'paid'),
(5004, 1004, '2024-03-10', 'bank_transfer', 360.90, 'paid'),
(5005, 1005, '2024-03-22', 'card', 267.00, 'refunded'),
(5006, 1006, '2024-04-05', 'wallet', 140.00, 'paid'),
(5007, 1007, '2024-04-29', 'card', 374.65, 'failed'),
(5008, 1008, '2024-05-14', 'bank_transfer', 1467.75, 'paid'),
(5009, 1009, '2024-06-02', 'upi', 222.00, 'paid'),
(5010, 1010, '2024-06-21', 'bank_transfer', 868.56, 'paid'),
(5011, 1011, '2024-07-11', 'card', 163.00, 'paid'),
(5012, 1012, '2024-07-28', 'upi', 132.55, 'paid'),
(5013, 1013, '2024-08-19', 'card', 672.30, 'failed'),
(5014, 1013, '2024-08-19', 'bank_transfer', 672.30, 'paid'),
(5015, 1014, '2024-09-04', 'bank_transfer', 1505.12, 'paid'),
(5016, 1015, '2024-09-22', 'card', 264.10, 'paid'),
(5017, 1016, '2024-10-08', 'wallet', 97.00, 'paid'),
(5018, 1018, '2024-11-12', 'bank_transfer', 538.20, 'paid'),
(5019, 1019, '2024-11-29', 'card', 530.10, 'paid'),
(5020, 1020, '2024-12-10', 'upi', 287.00, 'paid');
`;
