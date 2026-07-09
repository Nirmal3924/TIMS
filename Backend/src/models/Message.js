module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Message', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    senderId: { type: DataTypes.UUID, allowNull: false, field: 'sender_id' },
    receiverId: { type: DataTypes.UUID, field: 'receiver_id' },
    batchId: { type: DataTypes.STRING, field: 'batch_id' },
    courseId: { type: DataTypes.STRING, field: 'course_id' },
    type: { type: DataTypes.STRING, allowNull: false },
    title: { type: DataTypes.STRING },
    content: { type: DataTypes.TEXT, allowNull: false },
    isBroadcast: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_broadcast' },
    scheduledAt: { type: DataTypes.DATE, field: 'scheduled_at' },
    sentAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'sent_at' },
    readAt: { type: DataTypes.DATE, field: 'read_at' },
    status: { type: DataTypes.STRING, defaultValue: 'SENT' },
    attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'messages' });
};
