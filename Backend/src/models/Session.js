module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Session', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    batchId: { type: DataTypes.UUID, allowNull: false, field: 'batch_id' },
    trainerId: { type: DataTypes.UUID, allowNull: false, field: 'trainer_id' },
    date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
    startTime: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'start_time' },
    endTime: { type: DataTypes.DATE, field: 'end_time' },
  }, {
    tableName: 'sessions',
    indexes: [
      { unique: true, fields: ['batch_id', 'date'] }
    ]
  });
};
