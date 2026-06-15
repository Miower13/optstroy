CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

INSERT INTO roles (name) VALUES ('client'), ('manager'), ('admin');

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

CREATE TABLE clients (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  company_name VARCHAR(255),
  contact_person_fio VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  delivery_address TEXT
);

CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  fio VARCHAR(255) NOT NULL,
  position VARCHAR(100)
);

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  parent_category_id INT REFERENCES categories(id) ON DELETE RESTRICT
);

CREATE TABLE materials (
  id SERIAL PRIMARY KEY,
  category_id INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  properties JSONB,
  unit VARCHAR(20) NOT NULL,
  price NUMERIC(18, 2) NOT NULL CHECK (price >= 0),
  image_url TEXT,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_materials_category_id ON materials(category_id);

CREATE TABLE stock (
  material_id INT PRIMARY KEY REFERENCES materials(id) ON DELETE RESTRICT,
  quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0)
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  client_id INT NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  manager_id INT REFERENCES employees(id) ON DELETE RESTRICT,
  status VARCHAR(50) NOT NULL DEFAULT 'создан',
  total_amount NUMERIC(18, 2) NOT NULL CHECK (total_amount >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT orders_status_check CHECK (status IN ('создан', 'подтвержден', 'собирается', 'отгружен', 'завершен', 'отменен'))
);

CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  material_id INT NOT NULL REFERENCES materials(id) ON DELETE RESTRICT,
  quantity INT NOT NULL CHECK (quantity > 0),
  price_at_moment NUMERIC(18, 2) NOT NULL CHECK (price_at_moment >= 0),
  sum_at_moment NUMERIC(18, 2) NOT NULL CHECK (sum_at_moment >= 0)
);

CREATE TABLE arrivals (
  id SERIAL PRIMARY KEY,
  employee_id INT NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
  document_info VARCHAR(255),
  supplier VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE arrival_items (
  id SERIAL PRIMARY KEY,
  arrival_id INT NOT NULL REFERENCES arrivals(id) ON DELETE RESTRICT,
  material_id INT NOT NULL REFERENCES materials(id) ON DELETE RESTRICT,
  quantity INT NOT NULL CHECK (quantity > 0)
);
