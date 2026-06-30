const { sequelize, DataTypes } = require('./sequelize');

const ScheduleHistory = sequelize.define('ScheduleHistory', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  scheduleId: { type: DataTypes.STRING, allowNull: false, field: 'schedule_id' },
  oldTime: { type: DataTypes.DATE, field: 'old_time' },
  newTime: { type: DataTypes.DATE, field: 'new_time' },
  oldStatus: { type: DataTypes.STRING, field: 'old_status' },
  newStatus: { type: DataTypes.STRING, field: 'new_status' },
  reason: { type: DataTypes.TEXT },
  changedBy: { type: DataTypes.STRING, field: 'changed_by' },
  changedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'changed_at' }
}, {
  tableName: 'schedule_histories',
  indexes: [{ fields: ['schedule_id'] }]
});

module.exports = ScheduleHistory;
