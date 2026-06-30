const { sequelize, DataTypes } = require('./sequelize');

const Enrollment = sequelize.define('Enrollment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
  batchId: { type: DataTypes.UUID, field: 'batch_id' },
  trainerId: { type: DataTypes.UUID, field: 'trainer_id' },
  enrollmentDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'enrollment_date' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  progress: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  grade: { type: DataTypes.STRING },
  remarks: { type: DataTypes.STRING },
  completedAt: { type: DataTypes.DATE, field: 'completed_at' },
  droppedAt: { type: DataTypes.DATE, field: 'dropped_at' },
}, {
  tableName: 'enrollments',
  indexes: [
    { unique: true, fields: ['student_id', 'course_id', 'batch_id'] }
  ]
});

module.exports = Enrollment;
