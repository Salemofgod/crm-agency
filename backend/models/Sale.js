const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Sale = sequelize.define('Sale', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title:       { type: DataTypes.STRING(200), allowNull: false },
  client_id:   { type: DataTypes.INTEGER, allowNull: false },
  amount:      { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  
  // On remplace ENUM par STRING pour accepter le nouveau statut sans erreur SQL
  status:      { type: DataTypes.STRING, defaultValue: 'pending' },
  
  description: { type: DataTypes.TEXT },
  deal_date:   { type: DataTypes.DATEONLY },
  
  // L'étape du projet (1 à 6)
  current_step:{ type: DataTypes.INTEGER, defaultValue: 1 },

  // Les champs pour l'acompte
  deposit_amount: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  deposit_paid:   { type: DataTypes.BOOLEAN, defaultValue: false },

  created_by:  { type: DataTypes.INTEGER },
  owner_id:    { type: DataTypes.INTEGER },
}, {
  tableName: 'sales',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Sale;