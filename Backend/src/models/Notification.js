module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Notification', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
    title: { type: DataTypes.STRING, allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
    link: { type: DataTypes.STRING },
    metadata: { type: DataTypes.TEXT },
    createdAt: { type: DataTypes.DATE, field: 'created_at' }
  }, { 
    tableName: 'notifications',
    updatedAt: false,
    indexes: [
      { fields: ['user_id'] }
    ]
  });
};
