'use strict';

const MAX_TITLE_LENGTH = 100;

/**
 * Validates and sanitises a task payload.
 *  - requireTitle = true  -> used by POST and PUT (title must be present)
 *  - requireTitle = false -> used by PATCH (only validates the fields that were sent)
 * Only whitelisted fields are copied to req.validated, so clients cannot set id/createdAt, etc.
 */
function buildValidator({ requireTitle }) {
  return function validateTask(req, res, next) {
    const body = req.body;
    const errors = [];

    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      return res
        .status(400)
        .json({ error: 'Bad Request', message: 'Request body must be a JSON object' });
    }

    const data = {};

    // title
    if (body.title !== undefined || requireTitle) {
      if (typeof body.title !== 'string' || body.title.trim().length === 0) {
        errors.push('title is required and must be a non-empty string');
      } else if (body.title.trim().length > MAX_TITLE_LENGTH) {
        errors.push(`title must be at most ${MAX_TITLE_LENGTH} characters`);
      } else {
        data.title = body.title.trim();
      }
    }

    // description (optional)
    if (body.description !== undefined) {
      if (body.description !== null && typeof body.description !== 'string') {
        errors.push('description must be a string');
      } else {
        data.description = body.description;
      }
    }

    // isCompleted (optional)
    if (body.isCompleted !== undefined) {
      if (typeof body.isCompleted !== 'boolean') {
        errors.push('isCompleted must be a boolean (true or false)');
      } else {
        data.isCompleted = body.isCompleted;
      }
    }

    // dueDate (optional, ISO date string or null)
    if (body.dueDate !== undefined) {
      if (body.dueDate === null) {
        data.dueDate = null;
      } else {
        const parsed = new Date(body.dueDate);
        if (typeof body.dueDate !== 'string' || Number.isNaN(parsed.getTime())) {
          errors.push('dueDate must be a valid date string (e.g. 2026-12-31T17:00:00Z)');
        } else {
          data.dueDate = parsed;
        }
      }
    }

    if (errors.length > 0) {
      return res
        .status(400)
        .json({ error: 'Bad Request', message: 'Validation failed', details: errors });
    }

    req.validated = data;
    next();
  };
}

module.exports = {
  validateCreateOrReplace: buildValidator({ requireTitle: true }),
  validatePartialUpdate: buildValidator({ requireTitle: false }),
};
