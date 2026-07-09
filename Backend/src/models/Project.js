module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Project', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: true, field: 'student_id' },
    courseId: { type: DataTypes.UUID, field: 'course_id' },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    technology: { type: DataTypes.STRING },
    githubUrl: { type: DataTypes.STRING, field: 'github_url' },
    liveUrl: { type: DataTypes.STRING, field: 'live_url' },
    submissionDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'submission_date' },
    status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
    marks: { type: DataTypes.FLOAT },
    feedback: { type: DataTypes.TEXT },
    evaluatedBy: { type: DataTypes.STRING, field: 'evaluated_by' },
    evaluatedAt: { type: DataTypes.DATE, field: 'evaluated_at' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
  }, { tableName: 'projects' });
};
