# ОптСтрой

Веб-приложение для оптовой компании строительных материалов. Проект построен на SvelteKit, Prisma ORM и PostgreSQL.

## Структура

- `frontend/` — SvelteKit-приложение и REST API.
- `database/database_schema.sql` — SQL-схема PostgreSQL.
- `prisma/schema.prisma` — схема Prisma ORM.
- `.env.example` — пример переменных окружения.

## Запуск

1. Установите зависимости:

```bash
pnpm install
```

2. Создайте `.env` на основе `.env.example`:

```bash
cp .env.example .env
cp .env.example frontend/.env
```

3. Запустите PostgreSQL. Пример через Podman:

```bash
podman run --name optstroy-postgres -e POSTGRES_USER=optstroy -e POSTGRES_PASSWORD=optstroy -e POSTGRES_DB=optstroy -p 5432:5432 -d postgres:16
```

4. Создайте таблицы одним из способов:

```bash
psql "$DATABASE_URL" -f database/database_schema.sql
```

или через Prisma:

```bash
pnpm prisma:db:push
```

5. При необходимости добавьте демо-администратора и стартовые категории:

```bash
podman exec -i optstroy-postgres psql -U optstroy -d optstroy < database/seed_demo.sql
```

Демо-доступ: `admin@optstroy.local`, пароль `Admin12345`.

6. Сгенерируйте Prisma Client:

```bash
pnpm prisma:generate
```

7. Запустите приложение:

```bash
pnpm dev
```

## Проверка

```bash
pnpm check
pnpm build
```

## Безопасность

JWT подписывается алгоритмом HS256 и хранится в httpOnly cookie. Секрет задается переменной `JWT_SECRET`. В production cookie получает флаг `secure=true`.

## Роли

В системе используются роли `client`, `manager`, `admin`. Начальные роли создаются SQL-файлом `database/database_schema.sql`.
