const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Task = sequelize.define('Task', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title:       { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT },
  status:      { type: DataTypes.ENUM('todo', 'in_progress', 'done'), defaultValue: 'todo' },
  priority:    { type: DataTypes.ENUM('low', 'medium', 'high'), defaultValue: 'medium' },
  
  start_date:  { type: DataTypes.DATEONLY },
  due_date:    { type: DataTypes.DATEONLY },
  deadline:    { type: DataTypes.DATEONLY },

  project_step:{ type: DataTypes.INTEGER, defaultValue: 1 },

  is_accounting: { type: DataTypes.BOOLEAN, defaultValue: false },
  
  client_id:   { type: DataTypes.INTEGER },
  sale_id:     { type: DataTypes.INTEGER },
  assigned_to: { type: DataTypes.INTEGER },
  created_by:  { type: DataTypes.INTEGER },
}, {
  tableName: 'tasks',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Task;