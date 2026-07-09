module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Submission', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    assignmentId: { type: DataTypes.UUID, allowNull: false, field: 'assignment_id' },
    studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
    submissionUrl: { type: DataTypes.STRING, field: 'submission_url' },
    attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
    submittedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'submitted_at' },
    status: { type: DataTypes.STRING, defaultValue: 'Submitted' },
    marks: { type: DataTypes.FLOAT },
    feedback: { type: DataTypes.TEXT },
    gradedBy: { type: DataTypes.STRING, field: 'graded_by' },
    gradedAt: { type: DataTypes.DATE, field: 'graded_at' },
  }, {
    tableName: 'submissions',
    indexes: [
      { unique: true, fields: ['assignment_id', 'student_id'] }
    ]
  });
};
