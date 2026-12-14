'use strict';

const path = require('path');
const { Sequelize } = require('sequelize');

/**
 * Database selection is driven entirely by environment variables:
 *   DB_DIALECT=sqlite   (default) -> file based, zero setup, still persistent
 *   DB_DIALECT=postgres           -> uses DATABASE_URL (local or cloud, e.g. Neon/Supabase/Render)
 */
const dialect = (process.env.DB_DIALECT || 'sqlite').toLowerCase();

let sequelize;

if (dialect === 'postgres') {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL must be set when DB_DIALECT=postgres');
  }
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false,
    // Most cloud providers require SSL. Set DB_SSL=true to enable it.
    dialectOptions:
      process.env.DB_SSL === 'true'
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : {},
  });
} else {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || path.join(__dirname, '..', '..', 'data', 'todo.sqlite'),
    logging: false,
  });
}

async function connectDatabase() {
  await sequelize.authenticate();
  console.log(`Database connected (${dialect})`);
}

module.exports = { sequelize, connectDatabase };
