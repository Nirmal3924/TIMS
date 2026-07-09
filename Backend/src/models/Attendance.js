module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Attendance', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
    batchId: { type: DataTypes.UUID, allowNull: false, field: 'batch_id' },
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    status: { type: DataTypes.STRING, defaultValue: 'PRESENT' },
    checkInTime: { type: DataTypes.DATE, field: 'check_in_time' },
    checkOutTime: { type: DataTypes.DATE, field: 'check_out_time' },
    remarks: { type: DataTypes.STRING },
    markedBy: { type: DataTypes.STRING, field: 'marked_by' },
    sessionId: { type: DataTypes.UUID, field: 'session_id' },
    // Override indicators
    isOverridden: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_overridden' },
    overrideReason: { type: DataTypes.STRING, field: 'override_reason' },
    overriddenAt: { type: DataTypes.DATE, field: 'overridden_at' },
    overriddenBy: { type: DataTypes.STRING, field: 'overridden_by' },
  }, {
    tableName: 'attendances',
    indexes: [
      { unique: true, fields: ['student_id', 'date'] }
    ]
  });
};
