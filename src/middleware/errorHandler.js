'use strict';

/** Fallback for unknown routes. */
function notFound(req, res, next) {
  res.status(404).json({ error: 'Not Found', message: `Route ${req.method} ${req.originalUrl} does not exist` });
}

/**
 * Global error-handling middleware (4 arguments = Express error handler).
 * Full details are logged on the server; the client only ever receives a clean message,
 * never a stack trace or raw database error.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Malformed JSON body raised by express.json()
  if (err.type === 'entity.parse.failed') {
    return res
      .status(400)
      .json({ error: 'Bad Request', message: 'Request body contains malformed JSON' });
  }

  // Payload larger than the configured limit
  if (err.type === 'entity.too.large') {
    return res
      .status(413)
      .json({ error: 'Payload Too Large', message: 'Request body is too large' });
  }

  // Sequelize validation problems that slipped past the controller checks
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Validation failed',
      details: err.errors.map((e) => e.message),
    });
  }

  // Everything else is an unexpected failure (database down, bug, ...)
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  res
    .status(500)
    .json({ error: 'Internal Server Error', message: 'Something went wrong on the server' });
}

module.exports = { notFound, errorHandler };
