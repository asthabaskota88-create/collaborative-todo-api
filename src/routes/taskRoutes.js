'use strict';

const express = require('express');
const controller = require('../controllers/taskController');
const { validateCreateOrReplace, validatePartialUpdate } = require('../middleware/validateTask');

const router = express.Router();

router.route('/')
  .post(validateCreateOrReplace, controller.createTask)
  .get(controller.getTasks);

router.route('/:id')
  .get(controller.getTaskById)
  .put(validateCreateOrReplace, controller.replaceTask)
  .patch(validatePartialUpdate, controller.updateTask)
  .delete(controller.deleteTask);

module.exports = router;
