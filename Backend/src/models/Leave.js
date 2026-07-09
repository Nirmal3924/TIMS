module.exports = (sequelize, DataTypes) => {
  return sequelize.define('LeaveRequest', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, allowNull: false },
    userId: { type: DataTypes.STRING, allowNull: false, field: 'user_id' },
    batchId: { type: DataTypes.STRING, field: 'batch_id' },
    departmentId: { type: DataTypes.STRING, field: 'department_id' },
    leaveType: { type: DataTypes.STRING, allowNull: false, field: 'leave_type' },
    startDate: { type: DataTypes.DATE, allowNull: false, field: 'start_date' },
    endDate: { type: DataTypes.DATE, allowNull: false, field: 'end_date' },
    reason: { type: DataTypes.TEXT, allowNull: false },
    attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
    appliedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'applied_at' },
    status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
    remarks: { type: DataTypes.TEXT },
    approvedBy: { type: DataTypes.STRING, field: 'approved_by' },
    approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'leave_requests' });
};
