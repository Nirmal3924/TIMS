module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Conversation', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    participants: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      allowNull: false,
    },
    lastMessage: { type: DataTypes.TEXT, field: 'last_message' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'conversations', createdAt: false });
};
