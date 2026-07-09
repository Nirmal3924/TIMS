module.exports = (sequelize, DataTypes) => {
  return sequelize.define('NotificationRecipient', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    notificationId: { type: DataTypes.TEXT, allowNull: false, field: 'notification_id' },
    userId: { type: DataTypes.TEXT, allowNull: false, field: 'user_id' },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
    readAt: { type: DataTypes.DATE, field: 'read_at' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'notification_recipients' });
};
