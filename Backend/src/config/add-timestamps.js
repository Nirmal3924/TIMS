require('dotenv').config();
const { sequelize } = require('../models');

const tables = [
  'users', 'students', 'trainers', 'hr_profiles', 'courses', 'batches',
  'attendances', 'fees', 'projects', 'evaluations', 'certificates',
  'notifications', 'settings', 'audit_logs', 'enrollments', 'assignments',
  'submissions', 'feedbacks'
];

async function migrate() {
  console.log('Connecting to database...');
  await sequelize.authenticate();
  console.log('Connected.');
  for (const table of tables) {
    console.log(`Adding timestamps to table: ${table}`);
    try {
      await sequelize.query(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP`);
      await sequelize.query(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP`);
      console.log(`  Successfully added to ${table}`);
    } catch (e) {
      console.error(`  Failed for ${table}: ${e.message}`);
    }
  }
  console.log('Migration finished!');
  process.exit(0);
}

migrate().catch(err => {
  console.error(err);
  process.exit(1);
});
