const { sequelize, DataTypes } = require('./sequelize');

const SessionNote = sequelize.define('SessionNote', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  scheduleId: { type: DataTypes.STRING, allowNull: false, unique: true, field: 'schedule_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  notes: { type: DataTypes.TEXT },
  homework: { type: DataTypes.TEXT },
  attachments: { type: DataTypes.STRING } // file url or links
}, {
  tableName: 'session_notes',
  indexes: [{ fields: ['schedule_id'] }]
});

module.exports = SessionNote;
