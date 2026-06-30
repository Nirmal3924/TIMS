const { sequelize, DataTypes } = require('./sequelize');

const Student = sequelize.define('Student', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'student_id' },
  fullName: { type: DataTypes.STRING, allowNull: false, field: 'full_name' },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  college: { type: DataTypes.STRING, allowNull: false },
  course: { type: DataTypes.STRING, allowNull: false },
  batch: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  joiningDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'joining_date' },
  endDate: { type: DataTypes.DATE, field: 'end_date' },
  photo: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  city: { type: DataTypes.STRING },
  state: { type: DataTypes.STRING },
  pincode: { type: DataTypes.STRING },
  emergencyContact: { type: DataTypes.STRING, field: 'emergency_contact' },
  userId: { type: DataTypes.UUID, unique: true, field: 'user_id' }
}, { tableName: 'students' });

module.exports = Student;
