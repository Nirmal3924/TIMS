module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Assignment', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    batchId: { type: DataTypes.UUID, allowNull: false, field: 'batch_id' },
    trainerId: { type: DataTypes.UUID, allowNull: false, field: 'trainer_id' },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    instructions: { type: DataTypes.TEXT },
    attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
    maxMarks: { type: DataTypes.FLOAT, defaultValue: 100, field: 'max_marks' },
    dueDate: { type: DataTypes.DATE, allowNull: false, field: 'due_date' },
    status: { type: DataTypes.STRING, defaultValue: 'Active' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'assignments' });
};
