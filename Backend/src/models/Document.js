module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Document', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.STRING, allowNull: false, field: 'user_id' },
    userType: { type: DataTypes.STRING, allowNull: false, field: 'user_type' },
    documentType: { type: DataTypes.STRING, allowNull: false, field: 'document_type' },
    fileName: { type: DataTypes.STRING, allowNull: false, field: 'file_name' },
    fileUrl: { type: DataTypes.STRING, allowNull: false, field: 'file_url' },
    fileSize: { type: DataTypes.INTEGER, allowNull: false, field: 'file_size' },
    mimeType: { type: DataTypes.STRING, allowNull: false, field: 'mime_type' },
    status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
    remarks: { type: DataTypes.TEXT },
    verifiedBy: { type: DataTypes.STRING, field: 'verified_by' },
    verifiedAt: { type: DataTypes.DATE, field: 'verified_at' },
    uploadedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'uploaded_at' },
    deletedAt: { type: DataTypes.DATE, field: 'deleted_at' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'documents', paranoid: true });
};
