const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Expense = sequelize.define('Expense', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title:    { type: DataTypes.STRING(200), allowNull: false },
  amount:   { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  category: { type: DataTypes.STRING(50), defaultValue: 'other' },
  date:     { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
  notes:    { type: DataTypes.TEXT },
  created_by: { type: DataTypes.INTEGER },
}, { tableName: 'expenses', timestamps: true, createdAt: 'created_at', updatedAt: false });

module.exports = Expense;