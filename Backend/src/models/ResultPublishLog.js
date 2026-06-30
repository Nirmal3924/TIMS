const { sequelize, DataTypes } = require('./sequelize');

const ResultPublishLog = sequelize.define('ResultPublishLog', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  assessmentId: { type: DataTypes.STRING, allowNull: false, field: 'assessment_id' },
  publishedBy: { type: DataTypes.STRING, allowNull: false, field: 'published_by' },
  publishedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'published_at' },
  status: { type: DataTypes.STRING, defaultValue: 'Published' }
}, {
  tableName: 'result_publish_logs'
});

module.exports = ResultPublishLog;
