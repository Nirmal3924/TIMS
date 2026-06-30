const { sequelize, DataTypes } = require('./sequelize');

const Assessment = sequelize.define('Assessment', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false }, // Assignment, Quiz, Practical, Viva, Project, Mid Exam, Final Exam
  courseId: { type: DataTypes.STRING, allowNull: false, field: 'course_id' },
  batchId: { type: DataTypes.STRING, allowNull: false, field: 'batch_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  totalMarks: { type: DataTypes.FLOAT, allowNull: false, field: 'total_marks' },
  examDate: { type: DataTypes.DATE, field: 'exam_date' },
  status: { type: DataTypes.STRING, defaultValue: 'Draft' } // Draft, Published
}, {
  tableName: 'assessments',
  indexes: [
    { fields: ['course_id'] },
    { fields: ['batch_id'] },
    { fields: ['trainer_id'] }
  ]
});

module.exports = Assessment;
