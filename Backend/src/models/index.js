const { Sequelize, DataTypes } = require('sequelize');

// Initialize Sequelize dynamically using the DATABASE_URL environment variable
const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:qwer@localhost:5432/company';

const sequelizeOptions = {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: false,
  },
};

const sequelize = new Sequelize(dbUrl, sequelizeOptions);

// Intercept define to globally specify default timestamp attributes.
const originalDefine = sequelize.define.bind(sequelize);
sequelize.define = function (modelName, attributes, options) {
  const mergedAttributes = {
    ...attributes,
  };
  
  if (!attributes.createdAt && (!options || options.createdAt !== false)) {
    mergedAttributes.createdAt = {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    };
  }
  if (!attributes.updatedAt && (!options || options.updatedAt !== false)) {
    mergedAttributes.updatedAt = {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    };
  }
  
  return originalDefine(modelName, mergedAttributes, options);
};

// Import model definitions
const User = require('./User')(sequelize, DataTypes);
const Student = require('./Student')(sequelize, DataTypes);
const Trainer = require('./Trainer')(sequelize, DataTypes);
const HrProfile = require('./HrProfile')(sequelize, DataTypes);
const Course = require('./Course')(sequelize, DataTypes);
const Batch = require('./Batch')(sequelize, DataTypes);
const Attendance = require('./Attendance')(sequelize, DataTypes);
const Session = require('./Session')(sequelize, DataTypes);
const FeeStructure = require('./FeeStructure')(sequelize, DataTypes);
const StudentFee = require('./StudentFee')(sequelize, DataTypes);
const Fee = require('./Fee')(sequelize, DataTypes);
const Payment = require('./Payment')(sequelize, DataTypes);
const RefundRequest = require('./RefundRequest')(sequelize, DataTypes);
const Project = require('./Project')(sequelize, DataTypes);
const Evaluation = require('./Evaluation')(sequelize, DataTypes);
const Certificate = require('./Certificate')(sequelize, DataTypes);
const Notification = require('./Notification')(sequelize, DataTypes);
const NotificationRecipient = require('./NotificationRecipient')(sequelize, DataTypes);
const Setting = require('./Setting')(sequelize, DataTypes);
const AuditLog = require('./AuditLog')(sequelize, DataTypes);
const ActivityLog = require('./ActivityLog')(sequelize, DataTypes);
const Enrollment = require('./Enrollment')(sequelize, DataTypes);
const Assignment = require('./Assignment')(sequelize, DataTypes);
const Submission = require('./Submission')(sequelize, DataTypes);
const Feedback = require('./Feedback')(sequelize, DataTypes);
const Document = require('./Document')(sequelize, DataTypes);
const VerificationHistory = require('./VerificationHistory')(sequelize, DataTypes);
const LeaveRequest = require('./Leave')(sequelize, DataTypes); // Note: defined as LeaveRequest inside Leave.js
const Conversation = require('./Conversation')(sequelize, DataTypes);
const Message = require('./Message')(sequelize, DataTypes);
const StudyMaterial = require('./StudyMaterial')(sequelize, DataTypes);

// Associations
User.hasOne(Student, { foreignKey: 'userId', as: 'student', onDelete: 'CASCADE' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Trainer, { foreignKey: 'userId', as: 'trainer', onDelete: 'CASCADE' });
Trainer.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(HrProfile, { foreignKey: 'userId', as: 'hrProfile', onDelete: 'CASCADE' });
HrProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Student.hasMany(Attendance, { foreignKey: 'studentId', as: 'attendances', onDelete: 'CASCADE' });
Attendance.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(StudentFee, { foreignKey: 'studentId', as: 'studentFees', onDelete: 'CASCADE' });
StudentFee.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(Fee, { foreignKey: 'studentId', as: 'fees', onDelete: 'CASCADE' });
Fee.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(Payment, { foreignKey: 'studentId', as: 'payments', onDelete: 'CASCADE' });
Payment.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(RefundRequest, { foreignKey: 'studentId', as: 'refundRequests', onDelete: 'CASCADE' });
RefundRequest.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Course.hasOne(FeeStructure, { foreignKey: 'courseId', as: 'feeStructure', onDelete: 'CASCADE' });
FeeStructure.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Course.hasMany(StudentFee, { foreignKey: 'courseId', as: 'studentFees' });
StudentFee.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Batch.hasMany(StudentFee, { foreignKey: 'batchId', as: 'studentFees' });
StudentFee.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

StudentFee.hasMany(Payment, { foreignKey: 'feeRecordId', as: 'payments', onDelete: 'CASCADE' });
Payment.belongsTo(StudentFee, { foreignKey: 'feeRecordId', as: 'feeRecord' });

Course.hasMany(Payment, { foreignKey: 'courseId', as: 'payments' });
Payment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Payment.hasMany(RefundRequest, { foreignKey: 'paymentId', as: 'refundRequests', onDelete: 'CASCADE' });
RefundRequest.belongsTo(Payment, { foreignKey: 'paymentId', as: 'payment' });

Student.hasMany(Project, { foreignKey: 'studentId', as: 'projects', onDelete: 'CASCADE' });
Project.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(Certificate, { foreignKey: 'studentId', as: 'certificates', onDelete: 'CASCADE' });
Certificate.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(Enrollment, { foreignKey: 'studentId', as: 'enrollments', onDelete: 'CASCADE' });
Enrollment.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(Submission, { foreignKey: 'studentId', as: 'submissions', onDelete: 'CASCADE' });
Submission.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(Feedback, { foreignKey: 'studentId', as: 'feedbacks', onDelete: 'CASCADE' });
Feedback.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Trainer.hasMany(Batch, { foreignKey: 'trainerId', as: 'batches' });
Batch.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Trainer.hasMany(Evaluation, { foreignKey: 'trainerId', as: 'evaluations' });
Evaluation.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Trainer.hasMany(Enrollment, { foreignKey: 'trainerId', as: 'enrollments' });
Enrollment.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Trainer.hasMany(Assignment, { foreignKey: 'trainerId', as: 'assignments' });
Assignment.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Trainer.hasMany(Feedback, { foreignKey: 'trainerId', as: 'feedbacks' });
Feedback.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Course.hasMany(Feedback, { foreignKey: 'courseId', as: 'feedbacks' });
Feedback.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Course.hasMany(Batch, { foreignKey: 'courseId', as: 'batches' });
Batch.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Course.hasMany(Project, { foreignKey: 'courseId', as: 'projects' });
Project.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Course.hasMany(Enrollment, { foreignKey: 'courseId', as: 'enrollments' });
Enrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Batch.hasMany(Attendance, { foreignKey: 'batchId', as: 'attendances' });
Attendance.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

Batch.hasMany(Session, { foreignKey: 'batchId', as: 'sessions', onDelete: 'CASCADE' });
Session.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

Trainer.hasMany(Session, { foreignKey: 'trainerId', as: 'sessions', onDelete: 'CASCADE' });
Session.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Session.hasMany(Attendance, { foreignKey: 'sessionId', as: 'attendances', onDelete: 'CASCADE' });
Attendance.belongsTo(Session, { foreignKey: 'sessionId', as: 'session' });

Batch.hasMany(Enrollment, { foreignKey: 'batchId', as: 'enrollments' });
Enrollment.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

Batch.hasMany(Assignment, { foreignKey: 'batchId', as: 'assignments', onDelete: 'CASCADE' });
Assignment.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

Project.hasMany(Evaluation, { foreignKey: 'projectId', as: 'evaluations', onDelete: 'CASCADE' });
Evaluation.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

Assignment.hasMany(Submission, { foreignKey: 'assignmentId', as: 'submissions', onDelete: 'CASCADE' });
Submission.belongsTo(Assignment, { foreignKey: 'assignmentId', as: 'assignment' });

Document.hasMany(VerificationHistory, { foreignKey: 'documentId', as: 'history', onDelete: 'CASCADE' });
VerificationHistory.belongsTo(Document, { foreignKey: 'documentId', as: 'document' });

User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

Notification.hasMany(NotificationRecipient, { foreignKey: 'notificationId', as: 'recipients', onDelete: 'CASCADE' });
NotificationRecipient.belongsTo(Notification, { foreignKey: 'notificationId', as: 'notification' });

User.hasMany(NotificationRecipient, { foreignKey: 'userId', as: 'notificationsReceived', onDelete: 'CASCADE' });
NotificationRecipient.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(ActivityLog, { foreignKey: 'userId', as: 'activities', onDelete: 'CASCADE' });
ActivityLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Trainer.hasMany(StudyMaterial, { foreignKey: 'trainerId', as: 'studyMaterials', onDelete: 'CASCADE' });
StudyMaterial.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Batch.hasMany(StudyMaterial, { foreignKey: 'batchId', as: 'studyMaterials', onDelete: 'CASCADE' });
StudyMaterial.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

module.exports = {
  sequelize,
  User,
  Student,
  Trainer,
  HrProfile,
  Course,
  Batch,
  Attendance,
  Session,
  FeeStructure,
  StudentFee,
  Fee,
  Payment,
  RefundRequest,
  Project,
  Evaluation,
  Certificate,
  Notification,
  NotificationRecipient,
  Setting,
  AuditLog,
  ActivityLog,
  Enrollment,
  Assignment,
  Submission,
  Feedback,
  Document,
  VerificationHistory,
  LeaveRequest,
  Conversation,
  Message,
  StudyMaterial,
};
