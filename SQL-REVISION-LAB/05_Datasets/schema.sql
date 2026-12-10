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
