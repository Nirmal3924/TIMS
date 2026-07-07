const { Sequelize, DataTypes } = require('sequelize');

// Initialize Sequelize dynamically using the DATABASE_URL environment variable
const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:qwer@localhost:5432/company';
const isSqlite = dbUrl.startsWith('file:') || dbUrl.startsWith('sqlite:');

const sequelizeOptions = {
  dialect: isSqlite ? 'sqlite' : 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: false,
  },
};

if (isSqlite) {
  // Extract path from file:./dev.db or sqlite:./dev.db
  const dbPath = dbUrl.replace(/^(file:|sqlite:)/, '');
  sequelizeOptions.storage = dbPath;
}

const sequelize = isSqlite 
  ? new Sequelize(sequelizeOptions) 
  : new Sequelize(dbUrl, sequelizeOptions);


// Intercept define to globally specify default timestamp attributes.
// This ensures that sync({ alter: true }) adds columns with a DEFAULT constraint,
// preventing "contains null values" errors for existing rows in postgres.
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'users' });

const Student = sequelize.define('Student', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, unique: true, allowNull: false, field: 'student_id' },
  fullName: { type: DataTypes.STRING, allowNull: false, field: 'full_name' },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: true },
  college: { type: DataTypes.STRING, allowNull: true },
  course: { type: DataTypes.STRING, allowNull: true },
  batch: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  joiningDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'joining_date' },
  endDate: { type: DataTypes.DATE, field: 'end_date' },
  photo: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  city: { type: DataTypes.STRING },
  state: { type: DataTypes.STRING },
  pincode: { type: DataTypes.STRING },
  emergencyContact: { type: DataTypes.STRING, field: 'emergency_contact' },
  dateOfBirth: { type: DataTypes.DATE, field: 'date_of_birth' },
  gender: { type: DataTypes.STRING },
  country: { type: DataTypes.STRING },
  guardianName: { type: DataTypes.STRING, field: 'guardian_name' },
  bloodGroup: { type: DataTypes.STRING, field: 'blood_group' },
  bio: { type: DataTypes.TEXT },
  userId: { type: DataTypes.UUID, unique: true, field: 'user_id' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  dateOfBirth: { type: DataTypes.DATE, field: 'date_of_birth' },
  gender: { type: DataTypes.STRING },
  address: { type: DataTypes.STRING },
  city: { type: DataTypes.STRING },
  state: { type: DataTypes.STRING },
  country: { type: DataTypes.STRING },
  pincode: { type: DataTypes.STRING },
  emergencyContact: { type: DataTypes.STRING, field: 'emergency_contact' },
  bloodGroup: { type: DataTypes.STRING, field: 'blood_group' },
  department: { type: DataTypes.STRING },
  designation: { type: DataTypes.STRING },
  userId: { type: DataTypes.UUID, unique: true, field: 'user_id' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  imageUrl: { type: DataTypes.STRING, field: 'image_url' },
  technologies: { type: DataTypes.TEXT },
  modules: { type: DataTypes.TEXT },
  learningOutcomes: { type: DataTypes.TEXT, field: 'learning_outcomes' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  sessionId: { type: DataTypes.UUID, field: 'session_id' },
}, {
  tableName: 'attendances',
  indexes: [
    { unique: true, fields: ['student_id', 'date'] }
  ]
});

const Session = sequelize.define('Session', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  batchId: { type: DataTypes.UUID, allowNull: false, field: 'batch_id' },
  trainerId: { type: DataTypes.UUID, allowNull: false, field: 'trainer_id' },
  date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
  startTime: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'start_time' },
  endTime: { type: DataTypes.DATE, field: 'end_time' },
}, {
  tableName: 'sessions',
  indexes: [
    { unique: true, fields: ['batch_id', 'date'] }
  ]
});

const FeeStructure = sequelize.define('FeeStructure', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  courseId: { type: DataTypes.UUID, allowNull: false, unique: true, field: 'course_id' },
  totalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'total_fee' },
  registrationFee: { type: DataTypes.FLOAT, allowNull: false, field: 'registration_fee' },
  installmentAllowed: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'installment_allowed' },
  numberOfInstallments: { type: DataTypes.INTEGER, defaultValue: 3, field: 'number_of_installments' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'fee_structures' });

const StudentFee = sequelize.define('StudentFee', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
  batchId: { type: DataTypes.UUID, field: 'batch_id' },
  totalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'total_fee' },
  discountAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'discount_amount' },
  scholarshipAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'scholarship_amount' },
  finalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'final_fee' },
  paidAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'paid_amount' },
  pendingAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'pending_amount' },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { 
  tableName: 'student_fees',
  indexes: [
    { fields: ['student_id'] },
    { fields: ['course_id'] }
  ]
});

const Fee = sequelize.define('Fee', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.STRING, allowNull: false, field: 'student_id' },
  feeType: { type: DataTypes.STRING, allowNull: false, field: 'fee_type' },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  paidAmount: { type: DataTypes.FLOAT, defaultValue: 0, field: 'paid_amount' },
  remainingAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'remaining_amount' },
  dueDate: { type: DataTypes.DATE, allowNull: false, field: 'due_date' },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  paymentMethod: { type: DataTypes.STRING, field: 'payment_method' },
  transactionId: { type: DataTypes.STRING, field: 'transaction_id' },
  receiptNumber: { type: DataTypes.STRING, field: 'receipt_number' },
  remarks: { type: DataTypes.TEXT },
  paidAt: { type: DataTypes.DATE, field: 'paid_at' },
  createdAt: { type: DataTypes.DATE },
  updatedAt: { type: DataTypes.DATE }
}, { tableName: 'fees' });

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  receiptNumber: { type: DataTypes.STRING, unique: true, allowNull: true, field: 'receipt_number' },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  courseId: { type: DataTypes.UUID, allowNull: true, field: 'course_id' },
  feeRecordId: { type: DataTypes.UUID, allowNull: true, field: 'fee_record_id' },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  paymentMethod: { type: DataTypes.STRING, allowNull: false, field: 'payment_method' },
  transactionId: { type: DataTypes.STRING, field: 'transaction_id' },
  razorpayOrderId: { type: DataTypes.STRING, field: 'razorpay_order_id', allowNull: true },
  razorpayPaymentId: { type: DataTypes.STRING, field: 'razorpay_payment_id', allowNull: true },
  remarks: { type: DataTypes.STRING },
  paymentDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'payment_date' },
  collectedBy: { type: DataTypes.STRING, allowNull: true, field: 'collected_by' },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { 
  tableName: 'payments',
  indexes: [
    { fields: ['student_id'] },
    { fields: ['fee_record_id'] },
    { fields: ['course_id'] },
    { fields: ['razorpay_order_id'] }
  ]
});

const RefundRequest = sequelize.define('RefundRequest', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  studentId: { type: DataTypes.UUID, allowNull: false, field: 'student_id' },
  paymentId: { type: DataTypes.UUID, allowNull: false, field: 'payment_id' },
  refundAmount: { type: DataTypes.FLOAT, allowNull: false, field: 'refund_amount' },
  reason: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' },
  approvedBy: { type: DataTypes.STRING, field: 'approved_by' },
  approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'refund_requests' });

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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { 
  tableName: 'certificates',
  indexes: [
    { fields: ['student_id'] }
  ]
});

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
  title: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false }, // PostgreSQL column is "isRead" (camelCase)
  link: { type: DataTypes.STRING },
  metadata: { type: DataTypes.TEXT },
  createdAt: { type: DataTypes.DATE, field: 'created_at' }
}, { 
  tableName: 'notifications',
  updatedAt: false,
  indexes: [
    { fields: ['user_id'] }
  ]
});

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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'leave_requests' });

const Setting = sequelize.define('Setting', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  key: { type: DataTypes.STRING, unique: true, allowNull: false },
  value: { type: DataTypes.TEXT, allowNull: false },
  description: { type: DataTypes.STRING },
  category: { type: DataTypes.STRING },
  isPublic: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_public' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'documents', paranoid: true });

const VerificationHistory = sequelize.define('VerificationHistory', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  documentId: { type: DataTypes.UUID, allowNull: false, field: 'document_id' },
  action: { type: DataTypes.STRING, allowNull: false },
  oldStatus: { type: DataTypes.STRING, allowNull: false, field: 'old_status' },
  newStatus: { type: DataTypes.STRING, allowNull: false, field: 'new_status' },
  remarks: { type: DataTypes.TEXT },
  performedBy: { type: DataTypes.STRING, allowNull: false, field: 'performed_by' },
  performedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'performed_at' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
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

const participantsType = isSqlite 
  ? DataTypes.TEXT 
  : DataTypes.ARRAY(DataTypes.TEXT);

const Conversation = sequelize.define('Conversation', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  participants: {
    type: participantsType,
    allowNull: false,
    get() {
      const rawValue = this.getDataValue('participants');
      if (!rawValue) return [];
      if (isSqlite) {
        try {
          return typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
        } catch (e) {
          return [];
        }
      }
      return rawValue;
    },
    set(val) {
      if (isSqlite) {
        this.setDataValue('participants', JSON.stringify(val || []));
      } else {
        this.setDataValue('participants', val);
      }
    }
  },
  lastMessage: { type: DataTypes.TEXT, field: 'last_message' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'conversations', createdAt: false });

const Message = sequelize.define('Message', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  senderId: { type: DataTypes.UUID, allowNull: false, field: 'sender_id' },
  receiverId: { type: DataTypes.UUID, field: 'receiver_id' },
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
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'messages' });

User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

// NotificationRecipient Model
const NotificationRecipient = sequelize.define('NotificationRecipient', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  notificationId: { type: DataTypes.TEXT, allowNull: false, field: 'notification_id' },
  userId: { type: DataTypes.TEXT, allowNull: false, field: 'user_id' },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
  readAt: { type: DataTypes.DATE, field: 'read_at' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'notification_recipients' });

// ActivityLog Model
const ActivityLog = sequelize.define('ActivityLog', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.TEXT, field: 'user_id' },
  action: { type: DataTypes.STRING, allowNull: false },
  entityType: { type: DataTypes.STRING, allowNull: false, field: 'entity_type' },
  entityId: { type: DataTypes.STRING, field: 'entity_id' },
  details: { type: DataTypes.TEXT },
  ipAddress: { type: DataTypes.STRING, field: 'ip_address' },
  userAgent: { type: DataTypes.STRING, field: 'user_agent' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'activity_logs' });

// Associations for new models
Notification.hasMany(NotificationRecipient, { foreignKey: 'notificationId', as: 'recipients', onDelete: 'CASCADE' });
NotificationRecipient.belongsTo(Notification, { foreignKey: 'notificationId', as: 'notification' });

User.hasMany(NotificationRecipient, { foreignKey: 'userId', as: 'notificationsReceived', onDelete: 'CASCADE' });
NotificationRecipient.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(ActivityLog, { foreignKey: 'userId', as: 'activities', onDelete: 'CASCADE' });
ActivityLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// StudyMaterial Model
const StudyMaterial = sequelize.define('StudyMaterial', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  fileUrl: { type: DataTypes.STRING, allowNull: false, field: 'file_url' },
  fileName: { type: DataTypes.STRING, allowNull: false, field: 'file_name' },
  fileSize: { type: DataTypes.INTEGER, field: 'file_size' },
  mimeType: { type: DataTypes.STRING, field: 'mime_type' },
  trainerId: { type: DataTypes.UUID, allowNull: false, field: 'trainer_id' },
  batchId: { type: DataTypes.UUID, field: 'batch_id' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'study_materials' });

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

