const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Screenshot = sequelize.define('Screenshot', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sale_id:     { type: DataTypes.INTEGER },
  task_id:     { type: DataTypes.INTEGER },
  image_url:   { type: DataTypes.TEXT, allowNull: false },
  description: { type: DataTypes.STRING(255) },
}, {
  tableName: 'screenshots',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Screenshot;