module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Setting', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    key: { type: DataTypes.STRING, unique: true, allowNull: false },
    value: { type: DataTypes.TEXT, allowNull: false },
    description: { type: DataTypes.STRING },
    category: { type: DataTypes.STRING },
    isPublic: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_public' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'settings' });
};
