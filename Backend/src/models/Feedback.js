module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Feedback', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
    trainerId: { type: DataTypes.UUID, field: 'trainer_id' },
    courseId: { type: DataTypes.STRING, field: 'course_id' },
    batchId: { type: DataTypes.STRING, field: 'batch_id' },
    type: { type: DataTypes.STRING, allowNull: false },
    rating: { type: DataTypes.FLOAT, allowNull: false },
    title: { type: DataTypes.STRING },
    comment: { type: DataTypes.TEXT },
    isAnonymous: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_anonymous' },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
    response: { type: DataTypes.TEXT },
    respondedAt: { type: DataTypes.DATE, field: 'responded_at' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'feedbacks' });
};
