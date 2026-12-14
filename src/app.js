'use strict';

const express = require('express');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware: parse incoming JSON bodies safely (size-limited).
app.use(express.json({ limit: '100kb' }));

// Simple health check for deployment platforms and manual testing.
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Resource routes
app.use('/api/tasks', taskRoutes);

// Anything that did not match a route -> JSON 404
app.use(notFound);

// Global error handler MUST be registered last.
app.use(errorHandler);

module.exports = app;
