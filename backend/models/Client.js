const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Client = sequelize.define('Client', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:        { type: DataTypes.STRING(150), allowNull: false },
  email:       { type: DataTypes.STRING(150), allowNull: false, unique: true },
  phone:       { type: DataTypes.STRING(50) },
  company:     { type: DataTypes.STRING(150) },
  address:     { type: DataTypes.TEXT },
  status:      { type: DataTypes.STRING(20), defaultValue: 'active' },
  notes:       { type: DataTypes.TEXT },
  
  // Champs pour les personnes morales
  type:        { type: DataTypes.STRING(20), defaultValue: 'individual' },
  legal_name:  { type: DataTypes.STRING(150) },
  siret:       { type: DataTypes.STRING(20) },
  vat_number:  { type: DataTypes.STRING(30) },

  // NOUVEAUX CHAMPS : Company Profile (White Label)
  company_logo:    { type: DataTypes.TEXT },
  company_name:    { type: DataTypes.STRING(150) },
  company_status:  { type: DataTypes.STRING(20) },
  company_address: { type: DataTypes.TEXT },
  company_email:   { type: DataTypes.STRING(150) },
  company_phone:   { type: DataTypes.STRING(50) },
  company_website: { type: DataTypes.STRING(200) },
  white_label:     { type: DataTypes.BOOLEAN, defaultValue: false },

  // Relations
  created_by:  { type: DataTypes.INTEGER },
  owner_id:    { type: DataTypes.INTEGER },
}, {
  tableName: 'clients',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Client;