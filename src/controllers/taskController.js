'use strict';

const Task = require('../models/Task');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const notFound = (res, id) =>
  res.status(404).json({ error: 'Not Found', message: `Task with id '${id}' was not found` });

/**
 * Looks a task up by id. A malformed id can never match a UUID, so it is treated as "not found"
 * (this also prevents PostgreSQL from throwing an invalid-uuid error).
 */
async function findTaskById(id) {
  if (!UUID_REGEX.test(id)) return null;
  return Task.findByPk(id);
}

// POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const task = await Task.create(req.validated);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks?completed=true|false
exports.getTasks = async (req, res, next) => {
  try {
    const where = {};
    const { completed } = req.query;

    if (completed !== undefined) {
      if (completed !== 'true' && completed !== 'false') {
        return res
          .status(400)
          .json({ error: 'Bad Request', message: "completed must be 'true' or 'false'" });
      }
      where.isCompleted = completed === 'true';
    }

    const tasks = await Task.findAll({ where, order: [['createdAt', 'DESC']] });
    res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id
exports.getTaskById = async (req, res, next) => {
  try {
    const task = await findTaskById(req.params.id);
    if (!task) return notFound(res, req.params.id);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id  (full replacement: omitted optional fields are reset to their defaults)
exports.replaceTask = async (req, res, next) => {
  try {
    const task = await findTaskById(req.params.id);
    if (!task) return notFound(res, req.params.id);

    const replacement = {
      description: null,
      isCompleted: false,
      dueDate: null,
      ...req.validated,
    };
    await task.update(replacement);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tasks/:id  (partial update: only the supplied fields change)
exports.updateTask = async (req, res, next) => {
  try {
    const task = await findTaskById(req.params.id);
    if (!task) return notFound(res, req.params.id);

    if (Object.keys(req.validated).length === 0) {
      return res.status(400).json({ error: 'Bad Request', message: 'No valid fields supplied to update' });
    }

    await task.update(req.validated);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await findTaskById(req.params.id);
    if (!task) return notFound(res, req.params.id);

    await task.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
