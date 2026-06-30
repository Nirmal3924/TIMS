const { sequelize, DataTypes } = require('./sequelize');

const MaterialView = sequelize.define('MaterialView', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  materialId: { type: DataTypes.STRING, allowNull: false, field: 'material_id' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  viewedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'viewed_at' }
}, {
  tableName: 'material_views',
  indexes: [
    { fields: ['material_id'] },
    { fields: ['student_id'] }
  ]
});

module.exports = MaterialView;
