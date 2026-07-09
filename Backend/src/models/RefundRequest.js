module.exports = (sequelize, DataTypes) => {
  return sequelize.define('RefundRequest', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
    paymentId: { type: DataTypes.UUID, allowNull: false, field: 'payment_id' },
    refundAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'refund_amount' },
    reason: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
    approvedBy: { type: DataTypes.STRING, field: 'approved_by' },
    approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'refund_requests' });
};
