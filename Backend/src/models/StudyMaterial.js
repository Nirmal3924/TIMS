module.exports = (sequelize, DataTypes) => {
  return sequelize.define('StudyMaterial', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    fileUrl: { type: DataTypes.STRING, allowNull: false, field: 'file_url' },
    fileName: { type: DataTypes.STRING, allowNull: false, field: 'file_name' },
    fileSize: { type: DataTypes.INTEGER, field: 'file_size' },
    mimeType: { type: DataTypes.STRING, field: 'mime_type' },
    trainerId: { type: DataTypes.UUID, allowNull: false, field: 'trainer_id' },
    batchId: { type: DataTypes.UUID, field: 'batch_id' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'study_materials' });
};
