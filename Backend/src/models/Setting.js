const { sequelize, DataTypes } = require('./sequelize');

const Setting = sequelize.define('Setting', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  key: { type: DataTypes.STRING, unique: true, allowNull: false },
  value: { type: DataTypes.TEXT, allowNull: false },
  description: { type: DataTypes.STRING },
  category: { type: DataTypes.STRING },
  isPublic: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_public' }
}, { tableName: 'settings' });

module.exports = Setting;
