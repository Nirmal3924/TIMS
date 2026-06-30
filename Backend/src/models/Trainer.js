const { sequelize, DataTypes } = require('./sequelize');

const Trainer = sequelize.define('Trainer', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  trainerId: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'trainer_id' },
  fullName: { type: DataTypes.STRING, allowNull: false, field: 'full_name' },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  specialization: { type: DataTypes.STRING, allowNull: false },
  experience: { type: DataTypes.INTEGER, defaultValue: 0 },
  qualification: { type: DataTypes.STRING },
  bio: { type: DataTypes.TEXT },
  photo: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  joiningDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'joining_date' },
  userId: { type: DataTypes.UUID, unique: true, field: 'user_id' }
}, { tableName: 'trainers' });

module.exports = Trainer;
