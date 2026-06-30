const { sequelize, DataTypes } = require('./sequelize');

const MaterialDownload = sequelize.define('MaterialDownload', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  materialId: { type: DataTypes.STRING, allowNull: false, field: 'material_id' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  downloadedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'downloaded_at' }
}, {
  tableName: 'material_downloads',
  indexes: [
    { fields: ['material_id'] },
    { fields: ['student_id'] }
  ]
});

module.exports = MaterialDownload;
