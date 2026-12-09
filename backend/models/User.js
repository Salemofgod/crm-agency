const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:     { type: DataTypes.STRING(100), allowNull: false },
  email:    { type: DataTypes.STRING(150), allowNull: false, unique: true, validate: { isEmail: true } },
  password: { type: DataTypes.STRING(255), allowNull: false },
  role:     { type: DataTypes.STRING(20), defaultValue: 'commercial' },
  team_id:  { type: DataTypes.INTEGER, allowNull: true },
  
  // Nouveaux champs pour les rôles Client, Stagiaire, DG
  client_id:  { type: DataTypes.INTEGER, allowNull: true },
  status:     { type: DataTypes.STRING(50), allowNull: true },
  start_date: { type: DataTypes.DATEONLY, allowNull: true },
  end_date:   { type: DataTypes.DATEONLY, allowNull: true },

  // Nouveau champ pour l'avatar
  avatar:     { type: DataTypes.TEXT, allowNull: true },

}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = User;