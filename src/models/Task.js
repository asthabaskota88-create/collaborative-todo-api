'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Task = sequelize.define(
  'Task',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      set(value) {
        this.setDataValue('title', typeof value === 'string' ? value.trim() : value);
      },
      validate: {
        notEmpty: { msg: 'title is required' },
        len: { args: [1, 100], msg: 'title must be 1-100 characters' },
      },
    },
    description: { type: DataTypes.TEXT, allowNull: true },
    isCompleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    dueDate: { type: DataTypes.DATE, allowNull: true },
  },
  { tableName: 'tasks', timestamps: true }
);

module.exports = Task;
