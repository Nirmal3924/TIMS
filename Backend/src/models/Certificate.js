const { sequelize, DataTypes } = require('./sequelize');

const Certificate = sequelize.define('Certificate', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  certificateNo: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'certificate_no' },
  course: { type: DataTypes.STRING, allowNull: false },
  batch: { type: DataTypes.STRING, allowNull: false },
  issueDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'issue_date' },
  validUntil: { type: DataTypes.DATE, field: 'valid_until' },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  pdfUrl: { type: DataTypes.STRING, field: 'pdf_url' },
  remarks: { type: DataTypes.STRING }
}, { 
  tableName: 'certificates',
  indexes: [
    { fields: ['student_id'] }
  ]
});

module.exports = Certificate;
