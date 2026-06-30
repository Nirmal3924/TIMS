const { sequelize, DataTypes } = require('./sequelize');

const ScheduleAttendance = sequelize.define('ScheduleAttendance', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  scheduleId: { type: DataTypes.STRING, allowNull: false, field: 'schedule_id' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  status: { type: DataTypes.STRING, defaultValue: 'Present' }, // Present, Absent, Late
  markedBy: { type: DataTypes.STRING, field: 'marked_by' },
  markedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'marked_at' }
}, {
  tableName: 'schedule_attendances',
  indexes: [
    { unique: true, fields: ['schedule_id', 'student_id'] }
  ]
});

module.exports = ScheduleAttendance;
