const { sequelize, DataTypes } = require('./sequelize');

const RefundRequest = sequelize.define('RefundRequest', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  paymentId: { type: DataTypes.UUID, allowNull: false, field: 'payment_id' },
  refundAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'refund_amount' },
  reason: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  approvedBy: { type: DataTypes.STRING, field: 'approved_by' },
  approvedAt: { type: DataTypes.DATE, field: 'approved_at' }
}, { tableName: 'refund_requests' });

module.exports = RefundRequest;
