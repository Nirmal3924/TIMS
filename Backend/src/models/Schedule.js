const { sequelize, DataTypes } = require('./sequelize');

const Schedule = sequelize.define('Schedule', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  batchId: { type: DataTypes.STRING, allowNull: false, field: 'batch_id' },
  courseId: { type: DataTypes.STRING, allowNull: false, field: 'course_id' },
  title: { type: DataTypes.STRING, allowNull: false },
  topic: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
  startTime: { type: DataTypes.DATE, allowNull: false, field: 'start_time' },
  endTime: { type: DataTypes.DATE, allowNull: false, field: 'end_time' },
  type: { type: DataTypes.STRING, defaultValue: 'Offline' }, // Online, Offline
  meetingLink: { type: DataTypes.STRING, field: 'meeting_link' },
  status: { type: DataTypes.STRING, defaultValue: 'Scheduled' } // Scheduled, Completed, Cancelled
}, {
  tableName: 'schedules',
  indexes: [
    { fields: ['trainer_id'] },
    { fields: ['batch_id'] },
    { fields: ['start_time', 'end_time'] }
  ]
});

module.exports = Schedule;
