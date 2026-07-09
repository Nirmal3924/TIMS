module.exports = (sequelize, DataTypes) => {
  return sequelize.define('VerificationHistory', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    documentId: { type: DataTypes.UUID, allowNull: false, field: 'document_id' },
    action: { type: DataTypes.STRING, allowNull: false },
    oldStatus: { type: DataTypes.STRING, allowNull: false, field: 'old_status' },
    newStatus: { type: DataTypes.STRING, allowNull: false, field: 'new_status' },
    remarks: { type: DataTypes.TEXT },
    performedBy: { type: DataTypes.STRING, allowNull: false, field: 'performed_by' },
    performedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'performed_at' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'verification_history' });
};
