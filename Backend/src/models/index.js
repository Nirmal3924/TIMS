const { sequelize } = require('./sequelize');

// Load split models
const User = require('./User');
const Student = require('./Student');
const Trainer = require('./Trainer');
const HrProfile = require('./HrProfile');
const Course = require('./Course');
const Batch = require('./Batch');
const Attendance = require('./Attendance');
const FeeStructure = require('./FeeStructure');
const StudentFee = require('./StudentFee');
const Payment = require('./Payment');
const RefundRequest = require('./RefundRequest');
const Project = require('./Project');
const Evaluation = require('./Evaluation');
const Certificate = require('./Certificate');
const Notification = require('./Notification');
const LeaveRequest = require('./LeaveRequest');
const Setting = require('./Setting');
const AuditLog = require('./AuditLog');
const Enrollment = require('./Enrollment');
const Assignment = require('./Assignment');
const Submission = require('./Submission');
const Feedback = require('./Feedback');
const Document = require('./Document');
const VerificationHistory = require('./VerificationHistory');
const Conversation = require('./Conversation');
const Message = require('./Message');

// Dynamic modules added
const StudyMaterial = require('./StudyMaterial');
const StudyMaterialFile = require('./StudyMaterialFile');
const MaterialView = require('./MaterialView');
const MaterialDownload = require('./MaterialDownload');
const Assessment = require('./Assessment');
const Marks = require('./Marks');
const GradeHistory = require('./GradeHistory');
const ResultPublishLog = require('./ResultPublishLog');
const Schedule = require('./Schedule');
const ScheduleAttendance = require('./ScheduleAttendance');
const SessionNote = require('./SessionNote');
const ScheduleHistory = require('./ScheduleHistory');

// Associations Setup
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

Course.hasMany(Batch, { foreignKey: 'courseId', as: 'batches' });
Batch.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Course.hasMany(Project, { foreignKey: 'courseId', as: 'projects' });
Project.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Course.hasMany(Enrollment, { foreignKey: 'courseId', as: 'enrollments' });
Enrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Batch.hasMany(Attendance, { foreignKey: 'batchId', as: 'attendances' });
Attendance.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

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

// Study Material Associations
StudyMaterial.hasMany(StudyMaterialFile, { foreignKey: 'materialId', as: 'files', onDelete: 'CASCADE' });
StudyMaterialFile.belongsTo(StudyMaterial, { foreignKey: 'materialId', as: 'material' });

StudyMaterial.hasMany(MaterialView, { foreignKey: 'materialId', as: 'views', onDelete: 'CASCADE' });
MaterialView.belongsTo(StudyMaterial, { foreignKey: 'materialId', as: 'material' });

StudyMaterial.hasMany(MaterialDownload, { foreignKey: 'materialId', as: 'downloads', onDelete: 'CASCADE' });
MaterialDownload.belongsTo(StudyMaterial, { foreignKey: 'materialId', as: 'material' });

Student.hasMany(MaterialView, { foreignKey: 'studentId', as: 'materialViews', onDelete: 'CASCADE' });
MaterialView.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Student.hasMany(MaterialDownload, { foreignKey: 'studentId', as: 'materialDownloads', onDelete: 'CASCADE' });
MaterialDownload.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Assessment / Marks Associations
Course.hasMany(Assessment, { foreignKey: 'courseId', as: 'assessments' });
Assessment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Batch.hasMany(Assessment, { foreignKey: 'batchId', as: 'assessments', onDelete: 'CASCADE' });
Assessment.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

Trainer.hasMany(Assessment, { foreignKey: 'trainerId', as: 'assessments' });
Assessment.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Assessment.hasMany(Marks, { foreignKey: 'assessmentId', as: 'marks', onDelete: 'CASCADE' });
Marks.belongsTo(Assessment, { foreignKey: 'assessmentId', as: 'assessment' });

Student.hasMany(Marks, { foreignKey: 'studentId', as: 'marks', onDelete: 'CASCADE' });
Marks.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Marks.hasMany(GradeHistory, { foreignKey: 'markId', as: 'histories', onDelete: 'CASCADE' });
GradeHistory.belongsTo(Marks, { foreignKey: 'markId', as: 'mark' });

Assessment.hasMany(ResultPublishLog, { foreignKey: 'assessmentId', as: 'publishLogs', onDelete: 'CASCADE' });
ResultPublishLog.belongsTo(Assessment, { foreignKey: 'assessmentId', as: 'assessment' });

// Schedule Associations
Trainer.hasMany(Schedule, { foreignKey: 'trainerId', as: 'schedules' });
Schedule.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

Batch.hasMany(Schedule, { foreignKey: 'batchId', as: 'schedules', onDelete: 'CASCADE' });
Schedule.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

Course.hasMany(Schedule, { foreignKey: 'courseId', as: 'schedules' });
Schedule.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Schedule.hasMany(ScheduleAttendance, { foreignKey: 'scheduleId', as: 'attendances', onDelete: 'CASCADE' });
ScheduleAttendance.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

Student.hasMany(ScheduleAttendance, { foreignKey: 'studentId', as: 'scheduleAttendances', onDelete: 'CASCADE' });
ScheduleAttendance.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Schedule.hasOne(SessionNote, { foreignKey: 'scheduleId', as: 'notes', onDelete: 'CASCADE' });
SessionNote.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

Schedule.hasMany(ScheduleHistory, { foreignKey: 'scheduleId', as: 'histories', onDelete: 'CASCADE' });
ScheduleHistory.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

module.exports = {
  sequelize,
  User,
  Student,
  Trainer,
  HrProfile,
  Course,
  Batch,
  Attendance,
  FeeStructure,
  StudentFee,
  Payment,
  RefundRequest,
  Project,
  Evaluation,
  Certificate,
  Notification,
  Setting,
  AuditLog,
  Enrollment,
  Assignment,
  Submission,
  Feedback,
  Document,
  VerificationHistory,
  Conversation,
  Message,
  StudyMaterial,
  StudyMaterialFile,
  MaterialView,
  MaterialDownload,
  Assessment,
  Marks,
  GradeHistory,
  ResultPublishLog,
  Schedule,
  ScheduleAttendance,
  SessionNote,
  ScheduleHistory,
  LeaveRequest
};
