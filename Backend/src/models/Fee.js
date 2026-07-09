module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Fee', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
    feeType: { type: DataTypes.STRING, allowNull: false, field: 'fee_type' },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    paidAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'paid_amount' },
    remainingAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'remaining_amount' },
    dueDate: { type: DataTypes.DATE, allowNull: false, field: 'due_date' },
    status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
    paymentMethod: { type: DataTypes.STRING, field: 'payment_method' },
    transactionId: { type: DataTypes.STRING, field: 'transaction_id' },
    receiptNumber: { type: DataTypes.STRING, field: 'receipt_number' },
    remarks: { type: DataTypes.TEXT },
    paidAt: { type: DataTypes.DATE, field: 'paid_at' },
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE }
  }, { tableName: 'fees' });
};
