const { sequelize, DataTypes } = require('./sequelize');

const Marks = sequelize.define('Marks', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  assessmentId: { type: DataTypes.STRING, allowNull: false, field: 'assessment_id' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  obtainedMarks: { type: DataTypes.FLOAT, allowNull: false, field: 'obtained_marks' },
  percentage: { type: DataTypes.FLOAT, allowNull: false },
  grade: { type: DataTypes.STRING, allowNull: false },
  result: { type: DataTypes.STRING, allowNull: false }, // Pass, Fail
  remarks: { type: DataTypes.TEXT },
  createdBy: { type: DataTypes.STRING, field: 'created_by' },
  updatedBy: { type: DataTypes.STRING, field: 'updated_by' }
}, {
  tableName: 'marks',
  indexes: [
    { unique: true, fields: ['assessment_id', 'student_id'] }
  ]
});

module.exports = Marks;
