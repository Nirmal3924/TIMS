const { Sequelize, DataTypes } = require('sequelize');

// Initialize Sequelize dynamically using the DATABASE_URL environment variable
const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:qwer@localhost:5432/company';
const isSqlite = dbUrl.startsWith('file:') || dbUrl.startsWith('sqlite:');

const sequelizeOptions = {
  dialect: isSqlite ? 'sqlite' : 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
  },
};

if (isSqlite) {
  const dbPath = dbUrl.replace(/^(file:|sqlite:)/, '');
  sequelizeOptions.storage = dbPath;
}

const sequelize = isSqlite 
  ? new Sequelize(sequelizeOptions) 
  : new Sequelize(dbUrl, sequelizeOptions);

const originalDefine = sequelize.define.bind(sequelize);
sequelize.define = function (modelName, attributes, options) {
  const mergedAttributes = {
    ...attributes,
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
  };
  return originalDefine(modelName, mergedAttributes, options);
};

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
  userId: { type: DataTypes.STRING, unique: true, field: 'user_id' },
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
  userId: { type: DataTypes.STRING, unique: true, field: 'user_id' },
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
  userId: { type: DataTypes.STRING, unique: true, field: 'user_id' },
}, { tableName: 'hr_profiles' });

const Course = sequelize.define('Course', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, unique: true, allowNull: false },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  description: { type: DataTypes.TEXT },
  duration: { type: DataTypes.STRING },
  durationWeeks: { type: DataTypes.INTEGER, field: 'duration_weeks' },
  price: { type: DataTypes.FLOAT },
  fees: { type: DataTypes.FLOAT },
  category: { type: DataTypes.STRING },
  syllabus: { type: DataTypes.TEXT },
  prerequisites: { type: DataTypes.TEXT },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
}, { tableName: 'courses' });

const Batch = sequelize.define('Batch', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, defaultValue: '', allowNull: false },
  description: { type: DataTypes.TEXT },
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

const FeeStructure = sequelize.define('FeeStructure', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  courseId: { type: DataTypes.STRING, allowNull: false, unique: true, field: 'course_id' },
  totalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'total_fee' },
  registrationFee: { type: DataTypes.FLOAT, allowNull: false, field: 'registration_fee' },
  installmentAllowed: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'installment_allowed' },
  numberOfInstallments: { type: DataTypes.INTEGER, defaultValue: 3, field: 'number_of_installments' },
}, { tableName: 'fee_structures' });

const StudentFee = sequelize.define('StudentFee', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  courseId: { type: DataTypes.STRING, allowNull: false, field: 'course_id' },
  batchId: { type: DataTypes.STRING, field: 'batch_id' },
  totalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'total_fee' },
  discountAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'discount_amount' },
  scholarshipAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'scholarship_amount' },
  finalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'final_fee' },
  paidAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'paid_amount' },
  pendingAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'pending_amount' },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
}, { tableName: 'student_fees' });

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  receiptNumber: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'receipt_number' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  feeRecordId: { type: DataTypes.STRING, allowNull: false, field: 'fee_record_id' },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  paymentMethod: { type: DataTypes.STRING, allowNull: false, field: 'payment_method' },
  transactionId: { type: DataTypes.STRING, field: 'transaction_id' },
  remarks: { type: DataTypes.STRING },
  paymentDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'payment_date' },
  collectedBy: { type: DataTypes.STRING, allowNull: false, field: 'collected_by' },
  status: { type: DataTypes.STRING, defaultValue: 'SUCCESS' },
}, { tableName: 'payments' });

const RefundRequest = sequelize.define('RefundRequest', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  paymentId: { type: DataTypes.STRING, allowNull: false, field: 'payment_id' },
  refundAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'refund_amount' },
  reason: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  approvedBy: { type: DataTypes.STRING, field: 'approved_by' },
  approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
}, { tableName: 'refund_requests' });

const Project = sequelize.define('Project', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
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
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  projectId: { type: DataTypes.STRING, allowNull: false, field: 'project_id' },
  criteria: { type: DataTypes.STRING, allowNull: false },
  marks: { type: DataTypes.FLOAT, allowNull: false },
  weightage: { type: DataTypes.FLOAT, defaultValue: 1.0 },
  comments: { type: DataTypes.TEXT },
  evaluatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'evaluated_at' },
}, { tableName: 'evaluations' });

const Certificate = sequelize.define('Certificate', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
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

const LeaveRequest = sequelize.define('LeaveRequest', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, allowNull: false }, // Student, Trainer, Staff
  userId: { type: DataTypes.STRING, allowNull: false, field: 'user_id' },
  batchId: { type: DataTypes.STRING, field: 'batch_id' },
  departmentId: { type: DataTypes.STRING, field: 'department_id' },
  leaveType: { type: DataTypes.STRING, allowNull: false, field: 'leave_type' }, // SICK_LEAVE, CASUAL_LEAVE, etc.
  startDate: { type: DataTypes.DATE, allowNull: false, field: 'start_date' },
  endDate: { type: DataTypes.DATE, allowNull: false, field: 'end_date' },
  reason: { type: DataTypes.TEXT, allowNull: false },
  attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
  appliedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'applied_at' },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' }, // PENDING, APPROVED, etc.
  remarks: { type: DataTypes.TEXT },
  approvedBy: { type: DataTypes.STRING, field: 'approved_by' },
  approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
}, { tableName: 'leave_requests' });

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
  userId: { type: DataTypes.STRING, field: 'user_id' },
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
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  batchId: { type: DataTypes.STRING, allowNull: false, field: 'batch_id' },
  courseId: { type: DataTypes.STRING, allowNull: true, field: 'course_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  instructions: { type: DataTypes.TEXT },
  attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
  maxMarks: { type: DataTypes.FLOAT, defaultValue: 100, field: 'max_marks' },
  dueDate: { type: DataTypes.DATE, allowNull: false, field: 'due_date' },
  status: { type: DataTypes.STRING, defaultValue: 'Draft' },
  allowLateSubmission: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'allow_late_submission' },
  publishedAt: { type: DataTypes.DATE, field: 'published_at' },
}, {
  tableName: 'assignments',
  indexes: [
    { fields: ['batch_id'] },
    { fields: ['trainer_id'] },
    { fields: ['course_id'] },
    { fields: ['status'] },
  ]
});

const Submission = sequelize.define('Submission', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  assignmentId: { type: DataTypes.STRING, allowNull: false, field: 'assignment_id' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  submissionUrl: { type: DataTypes.STRING, field: 'submission_url' },
  attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
  remarks: { type: DataTypes.TEXT },
  submittedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'submitted_at' },
  status: { type: DataTypes.STRING, defaultValue: 'Submitted' },
  marks: { type: DataTypes.FLOAT },
  feedback: { type: DataTypes.TEXT },
  gradedBy: { type: DataTypes.STRING, field: 'graded_by' },
  gradedAt: { type: DataTypes.DATE, field: 'graded_at' },
  resubmissionAllowed: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'resubmission_allowed' },
}, {
  tableName: 'submissions',
  indexes: [
    { unique: true, fields: ['assignment_id', 'student_id'] }
  ]
});

const AssignmentFile = sequelize.define('AssignmentFile', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  assignmentId: { type: DataTypes.STRING, allowNull: false, field: 'assignment_id' },
  fileName: { type: DataTypes.STRING, allowNull: false, field: 'file_name' },
  fileUrl: { type: DataTypes.STRING, allowNull: false, field: 'file_url' },
  fileSize: { type: DataTypes.INTEGER, allowNull: false, field: 'file_size' },
  mimeType: { type: DataTypes.STRING, allowNull: false, field: 'mime_type' },
  uploadedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'uploaded_at' },
}, {
  tableName: 'assignment_files',
  indexes: [{ fields: ['assignment_id'] }]
});

const SubmissionFile = sequelize.define('SubmissionFile', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  submissionId: { type: DataTypes.STRING, allowNull: false, field: 'submission_id' },
  fileName: { type: DataTypes.STRING, allowNull: false, field: 'file_name' },
  fileUrl: { type: DataTypes.STRING, allowNull: false, field: 'file_url' },
  fileSize: { type: DataTypes.INTEGER, allowNull: false, field: 'file_size' },
  mimeType: { type: DataTypes.STRING, allowNull: false, field: 'mime_type' },
  uploadedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'uploaded_at' },
}, {
  tableName: 'submission_files',
  indexes: [{ fields: ['submission_id'] }]
});

const AssignmentEvaluation = sequelize.define('AssignmentEvaluation', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  submissionId: { type: DataTypes.STRING, allowNull: false, unique: true, field: 'submission_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  marks: { type: DataTypes.FLOAT, allowNull: false },
  grade: { type: DataTypes.STRING, allowNull: false },
  feedback: { type: DataTypes.TEXT },
  evaluatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'evaluated_at' },
}, {
  tableName: 'assignment_evaluations',
  indexes: [
    { fields: ['submission_id'] },
    { fields: ['trainer_id'] },
  ]
});

const EvaluationHistory = sequelize.define('EvaluationHistory', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  evaluationId: { type: DataTypes.STRING, allowNull: false, field: 'evaluation_id' },
  submissionId: { type: DataTypes.STRING, allowNull: false, field: 'submission_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  marks: { type: DataTypes.FLOAT, allowNull: false },
  grade: { type: DataTypes.STRING, allowNull: false },
  feedback: { type: DataTypes.TEXT },
  action: { type: DataTypes.STRING, allowNull: false, defaultValue: 'EVALUATED' },
  evaluatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'evaluated_at' },
}, {
  tableName: 'evaluation_history',
  indexes: [
    { fields: ['evaluation_id'] },
    { fields: ['submission_id'] },
  ]
});

const StudyMaterial = sequelize.define('StudyMaterial', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  courseId: { type: DataTypes.STRING, allowNull: false, field: 'course_id' },
  batchId: { type: DataTypes.STRING, allowNull: false, field: 'batch_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  topic: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: 'Draft' }, // Draft, Published, Archived
  visibility: { type: DataTypes.STRING, defaultValue: 'Batch' }, // Batch, Public
  totalDownloads: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_downloads' },
  totalViews: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_views' }
}, {
  tableName: 'study_materials',
  indexes: [
    { fields: ['course_id'] },
    { fields: ['batch_id'] },
    { fields: ['trainer_id'] },
    { fields: ['status'] }
  ]
});

const StudyMaterialFile = sequelize.define('StudyMaterialFile', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  materialId: { type: DataTypes.STRING, allowNull: false, field: 'material_id' },
  fileName: { type: DataTypes.STRING, allowNull: false, field: 'file_name' },
  fileUrl: { type: DataTypes.STRING, allowNull: false, field: 'file_url' },
  fileType: { type: DataTypes.STRING, field: 'file_type' },
  fileSize: { type: DataTypes.INTEGER, field: 'file_size' }
}, {
  tableName: 'study_material_files',
  indexes: [{ fields: ['material_id'] }]
});

const MaterialView = sequelize.define('MaterialView', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  materialId: { type: DataTypes.STRING, allowNull: false, field: 'material_id' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  viewedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'viewed_at' }
}, {
  tableName: 'material_views',
  indexes: [
    { fields: ['material_id'] },
    { fields: ['student_id'] }
  ]
});

const MaterialDownload = sequelize.define('MaterialDownload', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  materialId: { type: DataTypes.STRING, allowNull: false, field: 'material_id' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  downloadedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'downloaded_at' }
}, {
  tableName: 'material_downloads',
  indexes: [
    { fields: ['material_id'] },
    { fields: ['student_id'] }
  ]
});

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

const ResultPublishLog = sequelize.define('ResultPublishLog', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  assessmentId: { type: DataTypes.STRING, allowNull: false, field: 'assessment_id' },
  publishedBy: { type: DataTypes.STRING, allowNull: false, field: 'published_by' },
  publishedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'published_at' },
  status: { type: DataTypes.STRING, defaultValue: 'Published' }
}, {
  tableName: 'result_publish_logs'
});

const Schedule = sequelize.define('Schedule', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  batchId: { type: DataTypes.STRING, allowNull: false, field: 'batch_id' },
  courseId: { type: DataTypes.STRING, allowNull: false, field: 'course_id' },
  title: { type: DataTypes.STRING, allowNull: false },
  topic: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
  startTime: { type: DataTypes.DATE, allowNull: false, field: 'start_time' },
  endTime: { type: DataTypes.DATE, allowNull: false, field: 'end_time' },
  type: { type: DataTypes.STRING, defaultValue: 'Offline' }, // Online, Offline
  meetingLink: { type: DataTypes.STRING, field: 'meeting_link' },
  status: { type: DataTypes.STRING, defaultValue: 'Scheduled' } // Scheduled, Completed, Cancelled
}, {
  tableName: 'schedules',
  indexes: [
    { fields: ['trainer_id'] },
    { fields: ['batch_id'] },
    { fields: ['start_time', 'end_time'] }
  ]
});

const ScheduleAttendance = sequelize.define('ScheduleAttendance', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  scheduleId: { type: DataTypes.STRING, allowNull: false, field: 'schedule_id' },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  status: { type: DataTypes.STRING, defaultValue: 'Present' }, // Present, Absent, Late
  markedBy: { type: DataTypes.STRING, field: 'marked_by' },
  markedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'marked_at' }
}, {
  tableName: 'schedule_attendances',
  indexes: [
    { unique: true, fields: ['schedule_id', 'student_id'] }
  ]
});

const SessionNote = sequelize.define('SessionNote', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  scheduleId: { type: DataTypes.STRING, allowNull: false, unique: true, field: 'schedule_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  notes: { type: DataTypes.TEXT },
  homework: { type: DataTypes.TEXT },
  attachments: { type: DataTypes.STRING } // file url or links
}, {
  tableName: 'session_notes',
  indexes: [{ fields: ['schedule_id'] }]
});

const ScheduleHistory = sequelize.define('ScheduleHistory', {
  id: { type: DataTypes.STRING, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  scheduleId: { type: DataTypes.STRING, allowNull: false, field: 'schedule_id' },
  oldTime: { type: DataTypes.DATE, field: 'old_time' },
  newTime: { type: DataTypes.DATE, field: 'new_time' },
  oldStatus: { type: DataTypes.STRING, field: 'old_status' },
  newStatus: { type: DataTypes.STRING, field: 'new_status' },
  reason: { type: DataTypes.TEXT },
  changedBy: { type: DataTypes.STRING, field: 'changed_by' },
  changedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'changed_at' }
}, {
  tableName: 'schedule_histories',
  indexes: [{ fields: ['schedule_id'] }]
});

const Feedback = sequelize.define('Feedback', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  trainerId: { type: DataTypes.STRING, field: 'trainer_id' },
  courseId: { type: DataTypes.STRING, field: 'course_id' },
  batchId: { type: DataTypes.STRING, field: 'batch_id' },
  type: { type: DataTypes.STRING, allowNull: false },
  rating: { type: DataTypes.FLOAT, allowNull: false },
  title: { type: DataTypes.STRING },
  comment: { type: DataTypes.TEXT },
  isAnonymous: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_anonymous' },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
  response: { type: DataTypes.TEXT },
  respondedAt: { type: DataTypes.DATE, field: 'responded_at' },
}, { tableName: 'feedbacks' });

const Document = sequelize.define('Document', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.STRING, allowNull: false, field: 'user_id' },
  userType: { type: DataTypes.STRING, allowNull: false, field: 'user_type' },
  documentType: { type: DataTypes.STRING, allowNull: false, field: 'document_type' },
  fileName: { type: DataTypes.STRING, allowNull: false, field: 'file_name' },
  fileUrl: { type: DataTypes.STRING, allowNull: false, field: 'file_url' },
  fileSize: { type: DataTypes.INTEGER, allowNull: false, field: 'file_size' },
  mimeType: { type: DataTypes.STRING, allowNull: false, field: 'mime_type' },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  remarks: { type: DataTypes.TEXT },
  verifiedBy: { type: DataTypes.STRING, field: 'verified_by' },
  verifiedAt: { type: DataTypes.DATE, field: 'verified_at' },
  uploadedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'uploaded_at' },
  deletedAt: { type: DataTypes.DATE, field: 'deleted_at' },
}, { tableName: 'documents', paranoid: true });

const VerificationHistory = sequelize.define('VerificationHistory', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  documentId: { type: DataTypes.STRING, allowNull: false, field: 'document_id' },
  action: { type: DataTypes.STRING, allowNull: false },
  oldStatus: { type: DataTypes.STRING, allowNull: false, field: 'old_status' },
  newStatus: { type: DataTypes.STRING, allowNull: false, field: 'new_status' },
  remarks: { type: DataTypes.TEXT },
  performedBy: { type: DataTypes.STRING, allowNull: false, field: 'performed_by' },
  performedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'performed_at' },
}, { tableName: 'verification_history' });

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

Course.hasMany(Assignment, { foreignKey: 'courseId', as: 'assignments' });
Assignment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Assignment.hasMany(AssignmentFile, { foreignKey: 'assignmentId', as: 'files', onDelete: 'CASCADE' });
AssignmentFile.belongsTo(Assignment, { foreignKey: 'assignmentId', as: 'assignment' });

Submission.hasMany(SubmissionFile, { foreignKey: 'submissionId', as: 'files', onDelete: 'CASCADE' });
SubmissionFile.belongsTo(Submission, { foreignKey: 'submissionId', as: 'submission' });

Submission.hasOne(AssignmentEvaluation, { foreignKey: 'submissionId', as: 'evaluation', onDelete: 'CASCADE' });
AssignmentEvaluation.belongsTo(Submission, { foreignKey: 'submissionId', as: 'submission' });

Trainer.hasMany(AssignmentEvaluation, { foreignKey: 'trainerId', as: 'assignmentEvaluations' });
AssignmentEvaluation.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

AssignmentEvaluation.hasMany(EvaluationHistory, { foreignKey: 'evaluationId', as: 'history', onDelete: 'CASCADE' });
EvaluationHistory.belongsTo(AssignmentEvaluation, { foreignKey: 'evaluationId', as: 'evaluation' });

Document.hasMany(VerificationHistory, { foreignKey: 'documentId', as: 'history', onDelete: 'CASCADE' });
VerificationHistory.belongsTo(Document, { foreignKey: 'documentId', as: 'document' });

const Conversation = sequelize.define('Conversation', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  participants: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false },
  lastMessage: { type: DataTypes.TEXT, field: 'last_message' },
}, { tableName: 'conversations' });

const Message = sequelize.define('Message', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  senderId: { type: DataTypes.STRING, allowNull: false, field: 'sender_id' },
  receiverId: { type: DataTypes.STRING, field: 'receiver_id' },
  batchId: { type: DataTypes.STRING, field: 'batch_id' },
  courseId: { type: DataTypes.STRING, field: 'course_id' },
  type: { type: DataTypes.STRING, allowNull: false },
  title: { type: DataTypes.STRING },
  content: { type: DataTypes.TEXT, allowNull: false },
  isBroadcast: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_broadcast' },
  scheduledAt: { type: DataTypes.DATE, field: 'scheduled_at' },
  sentAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'sent_at' },
  readAt: { type: DataTypes.DATE, field: 'read_at' },
  status: { type: DataTypes.STRING, defaultValue: 'SENT' },
  attachmentUrl: { type: DataTypes.STRING, field: 'attachment_url' },
}, { tableName: 'messages' });

User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

const StudentNote = sequelize.define('StudentNote', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  note: { type: DataTypes.TEXT, allowNull: false },
}, { tableName: 'student_notes' });

Student.hasMany(StudentNote, { foreignKey: 'studentId', as: 'notes', onDelete: 'CASCADE' });
StudentNote.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Trainer.hasMany(StudentNote, { foreignKey: 'trainerId', as: 'studentNotes', onDelete: 'CASCADE' });
StudentNote.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

const BatchNote = sequelize.define('BatchNote', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  batchId: { type: DataTypes.STRING, allowNull: false, field: 'batch_id' },
  trainerId: { type: DataTypes.STRING, allowNull: false, field: 'trainer_id' },
  note: { type: DataTypes.TEXT, allowNull: false },
}, { tableName: 'batch_notes' });

Batch.hasMany(BatchNote, { foreignKey: 'batchId', as: 'batchNotes', onDelete: 'CASCADE' });
BatchNote.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

Trainer.hasMany(BatchNote, { foreignKey: 'trainerId', as: 'batchNotes', onDelete: 'CASCADE' });
BatchNote.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

// Study Material Associations
Course.hasMany(StudyMaterial, { foreignKey: 'courseId', as: 'studyMaterials' });
StudyMaterial.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Batch.hasMany(StudyMaterial, { foreignKey: 'batchId', as: 'studyMaterials', onDelete: 'CASCADE' });
StudyMaterial.belongsTo(Batch, { foreignKey: 'batchId', as: 'batch' });

Trainer.hasMany(StudyMaterial, { foreignKey: 'trainerId', as: 'studyMaterials' });
StudyMaterial.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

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
  AssignmentFile,
  SubmissionFile,
  AssignmentEvaluation,
  EvaluationHistory,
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
  Feedback,
  Document,
  VerificationHistory,
  LeaveRequest,
  Conversation,
  Message,
  StudentNote,
  BatchNote,
};
