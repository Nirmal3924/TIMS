const fs = require('fs');
const path = require('path');
require('dotenv').config();
const {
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
  StudyMaterial
} = require('../src/models');

const toCamelCase = (str) => str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());

const mapRow = (row) => {
  const newRow = {};
  for (const key of Object.keys(row)) {
    if (row[key] !== undefined) {
      newRow[toCamelCase(key)] = row[key];
    }
  }
  return newRow;
};

async function main() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // 1. Sync database (creates missing tables, adds missing columns)
    console.log('Syncing database models...');
    await sequelize.sync({ alter: true });
    console.log('Database synced successfully.');

    // 2. Load backup data
    const backupPath = path.resolve(__dirname, '../db_backup_full.json');
    if (!fs.existsSync(backupPath)) {
      console.log('No backup file found to seed.');
      return;
    }

    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));

    // 3. Define seeding order to respect foreign key constraints
    const seedTargets = [
      { key: 'users', model: User },
      { key: 'students', model: Student },
      { key: 'trainers', model: Trainer },
      { key: 'hr_profiles', model: HrProfile },
      { key: 'courses', model: Course },
      { key: 'batches', model: Batch },
      { key: 'enrollments', model: Enrollment },
      { key: 'attendances', model: Attendance },
      { key: 'fee_structures', model: FeeStructure },
      { key: 'student_fees', model: StudentFee },
      { key: 'payments', model: Payment },
      { key: 'refund_requests', model: RefundRequest },
      { key: 'projects', model: Project },
      { key: 'evaluations', model: Evaluation },
      { key: 'certificates', model: Certificate },
      { key: 'notifications', model: Notification },
      { key: 'leave_requests', model: LeaveRequest },
      { key: 'settings', model: Setting },
      { key: 'audit_logs', model: AuditLog },
      { key: 'assignments', model: Assignment },
      { key: 'submissions', model: Submission },
      { key: 'feedbacks', model: Feedback },
      { key: 'documents', model: Document },
      { key: 'verification_history', model: VerificationHistory },
      { key: 'conversations', model: Conversation },
      { key: 'messages', model: Message }
    ];

    for (const target of seedTargets) {
      const data = backupData[target.key];
      if (data && data.length > 0) {
        const count = await target.model.count();
        if (count === 0) {
          console.log(`Seeding ${target.key}...`);
          const mapped = data.map(mapRow);
          await target.model.bulkCreate(mapped, { validate: true });
          console.log(`Successfully seeded ${mapped.length} records into ${target.key}.`);
        } else {
          console.log(`Table ${target.key} already has ${count} records. Skipping seeding.`);
        }
      }
    }

    console.log('Database initialization and seeding completed successfully!');
  } catch (error) {
    console.error('Error during database initialization:', error);
  } finally {
    await sequelize.close();
  }
}

main();
