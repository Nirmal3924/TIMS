const { sequelize, DataTypes } = require('./sequelize');

const Evaluation = sequelize.define('Evaluation', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  trainerId: { type: DataTypes.UUID, allowNull: false, field: 'trainer_id' },
  projectId: { type: DataTypes.UUID, allowNull: false, field: 'project_id' },
  criteria: { type: DataTypes.STRING, allowNull: false },
  marks: { type: DataTypes.FLOAT, allowNull: false },
  weightage: { type: DataTypes.FLOAT, defaultValue: 1.0 },
  comments: { type: DataTypes.TEXT },
  evaluatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'evaluated_at' }
}, { tableName: 'evaluations' });

module.exports = Evaluation;
