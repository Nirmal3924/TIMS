const { sequelize, DataTypes } = require('./sequelize');

const HrProfile = sequelize.define('HrProfile', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  hrId: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'hr_id' },
  fullName: { type: DataTypes.STRING, allowNull: false, field: 'full_name' },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  department: { type: DataTypes.STRING, defaultValue: 'Talent Operations' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  joiningDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'joining_date' },
  userId: { type: DataTypes.UUID, unique: true, field: 'user_id' }
}, { tableName: 'hr_profiles' });

module.exports = HrProfile;
