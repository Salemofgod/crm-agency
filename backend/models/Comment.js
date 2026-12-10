const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Comment = sequelize.define('Comment', {
  id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sale_id:   { type: DataTypes.INTEGER },
  task_id:   { type: DataTypes.INTEGER },
  author_id: { type: DataTypes.INTEGER },
  content:   { type: DataTypes.TEXT, allowNull: false },
}, {
  tableName: 'comments',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Comment;