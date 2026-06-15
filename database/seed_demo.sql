INSERT INTO users (email, password_hash, role_id)
SELECT 'admin@optstroy.local', '$2b$12$K3GB0e9iD70NEUjdBliDX.GSXC/iJlfaZ3KG8pTFuF.Em7b1Jphba', roles.id
FROM roles
WHERE roles.name = 'admin'
ON CONFLICT (email) DO NOTHING;

INSERT INTO employees (user_id, fio, position)
SELECT users.id, 'Администратор ОптСтрой', 'Администратор'
FROM users
WHERE users.email = 'admin@optstroy.local'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO categories (name)
VALUES ('Сухие смеси'), ('Кирпич'), ('Пиломатериалы')
ON CONFLICT DO NOTHING;
