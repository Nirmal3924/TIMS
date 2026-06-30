const { sequelize, DataTypes } = require('./sequelize');

const StudyMaterialFile = sequelize.define('StudyMaterialFile', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  materialId: { type: DataTypes.STRING, allowNull: false, field: 'material_id' },
  fileName: { type: DataTypes.STRING, allowNull: false, field: 'file_name' },
  fileUrl: { type: DataTypes.STRING, allowNull: false, field: 'file_url' },
  fileType: { type: DataTypes.STRING, field: 'file_type' },
  fileSize: { type: DataTypes.INTEGER, field: 'file_size' }
}, {
  tableName: 'study_material_files',
  indexes: [{ fields: ['material_id'] }]
});

module.exports = StudyMaterialFile;
