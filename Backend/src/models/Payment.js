module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Payment', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    receiptNumber: { type: DataTypes.STRING, unique: true, allowNull: true, field: 'receipt_number' },
    studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
    courseId: { type: DataTypes.UUID, allowNull: true, field: 'course_id' },
    feeRecordId: { type: DataTypes.UUID, allowNull: true, field: 'fee_record_id' },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    paymentMethod: { type: DataTypes.STRING, allowNull: false, field: 'payment_method' },
    transactionId: { type: DataTypes.STRING, field: 'transaction_id' },
    razorpayOrderId: { type: DataTypes.STRING, field: 'razorpay_order_id', allowNull: true },
    razorpayPaymentId: { type: DataTypes.STRING, field: 'razorpay_payment_id', allowNull: true },
    remarks: { type: DataTypes.STRING },
    paymentDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'payment_date' },
    collectedBy: { type: DataTypes.STRING, allowNull: true, field: 'collected_by' },
    status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { 
    tableName: 'payments',
    indexes: [
      { fields: ['student_id'] },
      { fields: ['fee_record_id'] },
      { fields: ['course_id'] },
      { fields: ['razorpay_order_id'] }
    ]
  });
};
