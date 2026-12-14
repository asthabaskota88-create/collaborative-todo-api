# Collaborative To-Do List REST API

Node.js + Express + Sequelize (SQLite or PostgreSQL). See **SETUP.md** for database configuration and **api.http** / **postman_collection.json** for ready-made requests.

```bash
npm install
cp .env.example .env
npm start
```

## Project structure

```
server.js                  entry point (DB connect + listen)
src/app.js                 Express app, middleware, routes
src/config/database.js     Sequelize connection (env driven)
src/models/Task.js         Task data model
src/routes/taskRoutes.js   route definitions
src/controllers/           request handlers
src/middleware/            validation + global error handler
test/api.test.js           automated endpoint tests
```
