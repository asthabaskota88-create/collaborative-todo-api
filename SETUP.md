# Database Setup & Run Guide

This API uses **Sequelize** as its ORM and supports two persistent databases, chosen with environment variables:

| Option | When to use | Install needed |
|---|---|---|
| **SQLite** (default) | Fastest way to test locally | None |
| **PostgreSQL** (local or cloud) | Production-style setup | A Postgres server or a free cloud database |

## 1. Install dependencies

```bash
git clone <YOUR-REPOSITORY-URL>
cd collaborative-todo-api
npm install
```

## 2. Create the environment file

```bash
cp .env.example .env      # Windows: copy .env.example .env
```

### Option A - SQLite (default, no setup)

`.env`:

```
PORT=3000
DB_DIALECT=sqlite
DB_STORAGE=./data/todo.sqlite
```

The file `data/todo.sqlite` is created automatically on first start.

### Option B - PostgreSQL (local)

1. Create a database: `createdb todo_db` (or use pgAdmin).
2. `.env`:

```
PORT=3000
DB_DIALECT=postgres
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/todo_db
```

### Option C - PostgreSQL (cloud, e.g. Neon / Supabase / Render)

1. Create a free Postgres project and copy its **connection string**.
2. `.env`:

```
PORT=3000
DB_DIALECT=postgres
DATABASE_URL=<paste connection string>
DB_SSL=true
```

> Never commit `.env`. It is already listed in `.gitignore`.

## 3. Start the server

```bash
npm start
```

Expected console output:

```
Database connected (sqlite)
To-Do API listening on http://localhost:3000
```

The `tasks` table is created automatically (`sequelize.sync()`).

## 4. Test the live endpoints

* **VS Code REST Client:** open `api.http` and click *Send Request* above each block.
* **Postman:** *Import* -> `postman_collection.json`. Run **1. Create Task** first (it saves `{{taskId}}`), then the rest.
* **curl:** `curl http://localhost:3000/api/tasks`

## 5. Run the automated tests (uses an in-memory database)

```bash
npm test
```

## API summary

| Method | Path | Success | Errors |
|---|---|---|---|
| POST | `/api/tasks` | 201 + task | 400 invalid body |
| GET | `/api/tasks` (`?completed=true\|false`) | 200 + array | 400 bad filter |
| GET | `/api/tasks/:id` | 200 + task | 404 |
| PUT / PATCH | `/api/tasks/:id` | 200 + task | 400, 404 |
| DELETE | `/api/tasks/:id` | 204 | 404 |
| any | unexpected failure | - | 500 clean JSON |
