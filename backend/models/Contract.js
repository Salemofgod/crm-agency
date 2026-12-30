const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Contract = sequelize.define('Contract', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sale_id:     { type: DataTypes.INTEGER },
  client_id:   { type: DataTypes.INTEGER },
  year:        { type: DataTypes.INTEGER },
  folder:      { type: DataTypes.STRING(255) },
  file_name:   { type: DataTypes.STRING(255) },
  file_url:    { type: DataTypes.TEXT },
  notes:       { type: DataTypes.TEXT },
  uploaded_by: { type: DataTypes.INTEGER },
}, {
  tableName: 'contracts',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Contract;