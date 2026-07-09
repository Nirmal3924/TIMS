module.exports = (sequelize, DataTypes) => {
  return sequelize.define('StudentFee', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
    courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
    batchId: { type: DataTypes.UUID, field: 'batch_id' },
    totalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'total_fee' },
    discountAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'discount_amount' },
    scholarshipAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'scholarship_amount' },
    finalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'final_fee' },
    paidAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'paid_amount' },
    pendingAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'pending_amount' },
    status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { 
    tableName: 'student_fees',
    indexes: [
      { fields: ['student_id'] },
      { fields: ['course_id'] }
    ]
  });
};
