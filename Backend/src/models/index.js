const { Sequelize, DataTypes } = require('sequelize');

// Initialize Sequelize dynamically using the DATABASE_URL environment variable
const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:qwer@localhost:5432/company';
const sequelize = new Sequelize(dbUrl, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: false,
  },
});

// Define Models
const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, defaultValue: 'STUDENT' },
  name: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  avatar: { type: DataTypes.STRING },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  status: { type: DataTypes.STRING, defaultValue: 'APPROVED' },
  isApproved: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_approved' },
  approvedBy: { type: DataTypes.STRING, field: 'approved_by' },
  approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
  rejectionReason: { type: DataTypes.STRING, field: 'rejection_reason' },
  lastLogin: { type: DataTypes.DATE, field: 'last_login' },
}, { tableName: 'users' });

const Student = sequelize.define('Student', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'student_id' },
  fullName: { type: DataTypes.STRING, allowNull: false, field: 'full_name' },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  college: { type: DataTypes.STRING, allowNull: false },
  course: { type: DataTypes.STRING, allowNull: false },
  batch: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  joiningDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'joining_date' },
  endDate: { type: DataTypes.DATE, field: 'end_date' },
  photo: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  city: { type: DataTypes.STRING },
  state: { type: DataTypes.STRING },
  pincode: { type: DataTypes.STRING },
  emergencyContact: { type: DataTypes.STRING, field: 'emergency_contact' },
  userId: { type: DataTypes.UUID, unique: true, field: 'user_id' },
}, { tableName: 'students' });

const Trainer = sequelize.define('Trainer', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  trainerId: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'trainer_id' },
  fullName: { type: DataTypes.STRING, allowNull: false, field: 'full_name' },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  specialization: { type: DataTypes.STRING, allowNull: false },
  experience: { type: DataTypes.INTEGER, defaultValue: 0 },
  qualification: { type: DataTypes.STRING },
  bio: { type: DataTypes.TEXT },
  photo: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  joiningDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'joining_date' },
  userId: { type: DataTypes.UUID, unique: true, field: 'user_id' },
}, { tableName: 'trainers' });

const HrProfile = sequelize.define('HrProfile', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  hrId: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'hr_id' },
  fullName: { type: DataTypes.STRING, allowNull: false, field: 'full_name' },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  department: { type: DataTypes.STRING, defaultValue: 'Talent Operations' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  joiningDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'joining_date' },
  userId: { type: DataTypes.UUID, unique: true, field: 'user_id' },
}, { tableName: 'hr_profiles' });

const Course = sequelize.define('Course', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, unique: true, allowNull: false },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  description: { type: DataTypes.TEXT },
  duration: { type: DataTypes.STRING },
  durationWeeks: { type: DataTypes.INTEGER, field: 'duration_weeks' },
  price: { type: DataTypes.FLOAT },
  syllabus: { type: DataTypes.TEXT },
  prerequisites: { type: DataTypes.TEXT },
  imageUrl: { type: DataTypes.STRING, field: 'image_url' },
  technologies: { type: DataTypes.TEXT },
  modules: { type: DataTypes.TEXT },
  learningOutcomes: { type: DataTypes.TEXT, field: 'learning_outcomes' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
}, { tableName: 'courses' });

const Batch = sequelize.define('Batch', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  batchCode: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'batch_code' },
  courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
  trainerId: { type: DataTypes.UUID, field: 'trainer_id' },
  startDate: { type: DataTypes.DATE, allowNull: false, field: 'start_date' },
  endDate: { type: DataTypes.DATE, allowNull: false, field: 'end_date' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  maxStudents: { type: DataTypes.INTEGER, defaultValue: 30, field: 'max_students' },
  currentStudents: { type: DataTypes.INTEGER, defaultValue: 0, field: 'current_students' },
  timing: { type: DataTypes.STRING },
  daysOfWeek: { type: DataTypes.STRING, allowNull: false, field: 'days_of_week' },
  roomNumber: { type: DataTypes.STRING, field: 'room_number' },
}, { tableName: 'batches' });

const Attendance = sequelize.define('Attendance', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  batchId: { type: DataTypes.UUID, allowNull: false, field: 'batch_id' },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  status: { type: DataTypes.STRING, defaultValue: 'PRESENT' },
  checkInTime: { type: DataTypes.DATE, field: 'check_in_time' },
  checkOutTime: { type: DataTypes.DATE, field: 'check_out_time' },
  remarks: { type: DataTypes.STRING },
  markedBy: { type: DataTypes.STRING, field: 'marked_by' },
}, {
  tableName: 'attendances',
  indexes: [
    { unique: true, fields: ['student_id', 'date'] }
  ]
});

const Fee = sequelize.define('Fee', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  feeType: { type: DataTypes.STRING, allowNull: false, field: 'fee_type' },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  paidAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'paid_amount' },
  remainingAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'remaining_amount' },
  dueDate: { type: DataTypes.DATE, allowNull: false, field: 'due_date' },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  paymentMethod: { type: DataTypes.STRING, field: 'payment_method' },
  transactionId: { type: DataTypes.STRING, field: 'transaction_id' },
  receiptNumber: { type: DataTypes.STRING, field: 'receipt_number' },
  remarks: { type: DataTypes.STRING },
  paidAt: { type: DataTypes.DATE, field: 'paid_at' },
}, { tableName: 'fees' });

const Project = sequelize.define('Project', {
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
}, { tableName: 'projects' });

const Evaluation = sequelize.define('Evaluation', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  trainerId: { type: DataTypes.UUID, allowNull: false, field: 'trainer_id' },
  projectId: { type: DataTypes.UUID, allowNull: false, field: 'project_id' },
  criteria: { type: DataTypes.STRING, allowNull: false },
  marks: { type: DataTypes.FLOAT, allowNull: false },
  weightage: { type: DataTypes.FLOAT, defaultValue: 1.0 },
  comments: { type: DataTypes.TEXT },
  evaluatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'evaluated_at' },
}, { tableName: 'evaluations' });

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
  remarks: { type: DataTypes.STRING },
}, { tableName: 'certificates' });

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
  title: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
  link: { type: DataTypes.STRING },
  metadata: { type: DataTypes.TEXT },
}, { tableName: 'notifications' });

const Setting = sequelize.define('Setting', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  key: { type: DataTypes.STRING, unique: true, allowNull: false },
  value: { type: DataTypes.TEXT, allowNull: false },
  description: { type: DataTypes.STRING },
  category: { type: DataTypes.STRING },
  isPublic: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_public' },
}, { tableName: 'settings' });

const AuditLog = sequelize.define('AuditLog', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, field: 'user_id' },
  action: { type: DataTypes.STRING, allowNull: false },
  entityType: { type: DataTypes.STRING, allowNull: false, field: 'entity_type' },
  entityId: { type: DataTypes.STRING, field: 'entity_id' },
  changes: { type: DataTypes.TEXT },
  ipAddress: { type: DataTypes.STRING, field: 'ip_address' },
  userAgent: { type: DataTypes.STRING, field: 'user_agent' },
}, { tableName: 'audit_logs' });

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

const Assignment = sequelize.define('Assignment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  batchId: { type: DataTypes.UUID, allowNull: false, field: 'batch_id' },
  trainerId: { type: DataTypes.UUID, allowNull: false, field: 'trainer_id' },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  instructions: { type: DataTypes.TEXT },
  attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
  maxMarks: { type: DataTypes.FLOAT, defaultValue: 100, field: 'max_marks' },
  dueDate: { type: DataTypes.DATE, allowNull: false, field: 'due_date' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
}, { tableName: 'assignments' });

const Submission = sequelize.define('Submission', {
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

const Feedback = sequelize.define('Feedback', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  trainerId: { type: DataTypes.UUID, field: 'trainer_id' },
  courseId: { type: DataTypes.UUID, field: 'course_id' },
  batchId: { type: DataTypes.UUID, field: 'batch_id' },
  type: { type: DataTypes.STRING, allowNull: false },
  rating: { type: DataTypes.FLOAT, allowNull: false },
  title: { type: DataTypes.STRING },
  comment: { type: DataTypes.TEXT },
  isAnonymous: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_anonymous' },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
  response: { type: DataTypes.TEXT },
  respondedAt: { type: DataTypes.DATE, field: 'responded_at' },
}, { tableName: 'feedbacks' });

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

Student.hasMany(Fee, { foreignKey: 'studentId', as: 'fees', onDelete: 'CASCADE' });
Fee.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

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

module.exports = {
  sequelize,
  User,
  Student,
  Trainer,
  HrProfile,
  Course,
  Batch,
  Attendance,
  Fee,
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
};
