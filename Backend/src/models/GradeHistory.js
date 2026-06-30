const { sequelize, DataTypes } = require('./sequelize');

const GradeHistory = sequelize.define('GradeHistory', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  markId: { type: DataTypes.STRING, allowNull: false, field: 'mark_id' },
  oldMarks: { type: DataTypes.FLOAT, field: 'old_marks' },
  newMarks: { type: DataTypes.FLOAT, field: 'new_marks' },
  oldGrade: { type: DataTypes.STRING, field: 'old_grade' },
  newGrade: { type: DataTypes.STRING, field: 'new_grade' },
  reason: { type: DataTypes.TEXT },
  changedBy: { type: DataTypes.STRING, field: 'changed_by' },
  changedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'changed_at' }
}, {
  tableName: 'grade_histories',
  indexes: [{ fields: ['mark_id'] }]
});

module.exports = GradeHistory;
