-- =========================
-- 1. Категории
-- =========================

INSERT INTO categories (name, parent_category_id) VALUES
('Кирпич', NULL),
('Цемент', NULL),
('Сухие смеси', NULL);

-- =========================
-- 2. Материалы
-- =========================

INSERT INTO materials (category_id, name, description, properties, unit, price, image_url, is_active)
VALUES
(1, 'Кирпич красный М150', 'Строительный полнотелый кирпич', '{"марка": "М150", "вес": "3.5 кг"}', 'шт', 25.00, NULL, TRUE),
(1, 'Кирпич силикатный', 'Белый силикатный кирпич', '{"марка": "М200", "вес": "3.8 кг"}', 'шт', 30.00, NULL, TRUE),
(2, 'Цемент М500', 'Портландцемент М500', '{"вес_мешка": "50 кг"}', 'мешок', 450.00, NULL, TRUE),
(3, 'Штукатурка гипсовая', 'Сухая смесь для внутренних работ', '{"вес_мешка": "30 кг"}', 'мешок', 380.00, NULL, TRUE);

-- =========================
-- 3. Остатки на складе
-- =========================

INSERT INTO stock (material_id, quantity) VALUES
(1, 1000),
(2, 800),
(3, 500),
(4, 300);

-- =========================
-- 4. Менеджер
-- =========================

-- Предполагается, что role_id:
-- client = 1
-- manager = 2
-- admin = 3

INSERT INTO users (email, password_hash, role_id, is_active)
VALUES ('manager@optstroy.local', '$2a$10$7Q8vYbTz3lKz0K9QeXkM0eZ5vJr9JwQw3JfNfOqF8kRzYwTzVqQeK', 2, TRUE);

INSERT INTO employees (user_id, fio, position)
VALUES ((SELECT id FROM users WHERE email = 'manager@optstroy.local'),
        'Иванов Иван Иванович',
        'Менеджер по продажам');

-- =========================
-- 5. Тестовый клиент
-- =========================

INSERT INTO users (email, password_hash, role_id, is_active)
VALUES ('client@optstroy.local', '$2a$10$7Q8vYbTz3lKz0K9QeXkM0eZ5vJr9JwQw3JfNfOqF8kRzYwTzVqQeK', 1, TRUE);

INSERT INTO clients (user_id, company_name, contact_person_fio, phone, delivery_address)
VALUES (
    (SELECT id FROM users WHERE email = 'client@optstroy.local'),
    'ООО СтройИнвест',
    'Петров Петр Петрович',
    '+7 900 000 00 00',
    'г. Москва, ул. Строителей, д. 10'
);

-- =========================
-- 6. Тестовый заказ
-- =========================

INSERT INTO orders (client_id, manager_id, status, total_amount)
VALUES (
    (SELECT id FROM clients WHERE user_id = (SELECT id FROM users WHERE email = 'client@optstroy.local')),
    (SELECT id FROM employees WHERE user_id = (SELECT id FROM users WHERE email = 'manager@optstroy.local')),
    'создан',
    5000.00
);

INSERT INTO order_items (order_id, material_id, quantity, price_at_moment, sum_at_moment)
VALUES
((SELECT id FROM orders ORDER BY id DESC LIMIT 1), 1, 100, 25.00, 2500.00),
((SELECT id FROM orders ORDER BY id DESC LIMIT 1), 3, 5, 450.00, 2250.00);

-- =========================
-- 7. Приход товара
-- =========================

INSERT INTO arrivals (employee_id, document_info, supplier)
VALUES (
    (SELECT id FROM employees WHERE user_id = (SELECT id FROM users WHERE email = 'manager@optstroy.local')),
    'Накладная №123',
    'ООО Поставщик'
);

INSERT INTO arrival_items (arrival_id, material_id, quantity)
VALUES
((SELECT id FROM arrivals ORDER BY id DESC LIMIT 1), 1, 200),
((SELECT id FROM arrivals ORDER BY id DESC LIMIT 1), 3, 100);