const { sequelize, DataTypes } = require('./sequelize');

const StudyMaterial = sequelize.define('StudyMaterial', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  batchId: { type: DataTypes.STRING, allowNull: false, field: 'batch_id' },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  topic: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: 'Draft' }, // Draft, Published, Archived
  visibility: { type: DataTypes.STRING, defaultValue: 'Batch' } // Batch, Public
}, { tableName: 'study_materials' });

module.exports = StudyMaterial;
