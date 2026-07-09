module.exports = (sequelize, DataTypes) => {
  return sequelize.define('User', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, defaultValue: 'STUDENT' },
    name: { type: DataTypes.STRING },
    phone: { type: DataTypes.STRING },
    avatar: { type: DataTypes.STRING },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
    status: { type: DataTypes.STRING, defaultValue: 'APPROVED' },
    isApproved: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_approved' },
    approvedBy: { type: DataTypes.STRING, field: 'approved_by' },
    approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
    rejectionReason: { type: DataTypes.STRING, field: 'rejection_reason' },
    lastLogin: { type: DataTypes.DATE, field: 'last_login' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'users' });
};
