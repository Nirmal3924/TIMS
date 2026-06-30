const { sequelize, DataTypes } = require('./sequelize');

const Conversation = sequelize.define('Conversation', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  participants: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false },
  lastMessage: { type: DataTypes.TEXT, field: 'last_message' }
}, { tableName: 'conversations' });

module.exports = Conversation;
