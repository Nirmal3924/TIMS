const { sequelize, DataTypes } = require('./sequelize');

const Batch = sequelize.define('Batch', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, defaultValue: '', allowNull: false },
  description: { type: DataTypes.TEXT },
  batchCode: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'batch_code' },
  courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
  trainerId: { type: DataTypes.UUID, field: 'trainer_id' },
  startDate: { type: DataTypes.DATE, allowNull: false, field: 'start_date' },
  endDate: { type: DataTypes.DATE, allowNull: false, field: 'end_date' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  maxStudents: { type: DataTypes.INTEGER, defaultValue: 30, field: 'max_students' },
  currentStudents: { type: DataTypes.INTEGER, defaultValue: 0, field: 'current_students' },
  timing: { type: DataTypes.STRING },
  daysOfWeek: { type: DataTypes.STRING, allowNull: false, field: 'days_of_week' },
  roomNumber: { type: DataTypes.STRING, field: 'room_number' }
}, { tableName: 'batches' });

module.exports = Batch;
