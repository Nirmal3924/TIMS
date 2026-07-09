module.exports = (sequelize, DataTypes) => {
  return sequelize.define('AuditLog', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.STRING, field: 'user_id' },
    action: { type: DataTypes.STRING, allowNull: false },
    entityType: { type: DataTypes.STRING, allowNull: false, field: 'entity_type' },
    entityId: { type: DataTypes.STRING, field: 'entity_id' },
    changes: { type: DataTypes.TEXT },
    ipAddress: { type: DataTypes.STRING, field: 'ip_address' },
    userAgent: { type: DataTypes.STRING, field: 'user_agent' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'audit_logs' });
};
