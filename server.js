'use strict';

require('dotenv').config({ quiet: true });

const app = require('./src/app');
const { sequelize, connectDatabase } = require('./src/config/database');
require('./src/models/Task'); // registers the Task model with Sequelize

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectDatabase();
    await sequelize.sync(); // creates the "tasks" table if it does not exist yet

    const server = app.listen(PORT, () => {
      console.log(`To-Do API listening on http://localhost:${PORT}`);
    });

    // Close the HTTP server and the DB connection cleanly on Ctrl+C / deploy restarts.
    const shutdown = async (signal) => {
      console.log(`${signal} received: shutting down...`);
      server.close(async () => {
        await sequelize.close();
        process.exit(0);
      });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
