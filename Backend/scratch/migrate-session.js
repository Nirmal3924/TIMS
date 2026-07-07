require('dotenv').config();
const { sequelize } = require('../src/models');

async function migrate() {
  console.log('Running session table migrations...');
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');

    // 1. Create sessions table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS "sessions" (
        "id" VARCHAR(255) PRIMARY KEY,
        "batch_id" VARCHAR(255) NOT NULL REFERENCES "batches"("id") ON DELETE CASCADE,
        "trainer_id" VARCHAR(255) NOT NULL REFERENCES "trainers"("id") ON DELETE CASCADE,
        "date" DATE NOT NULL,
        "start_time" TIMESTAMP WITH TIME ZONE NOT NULL,
        "end_time" TIMESTAMP WITH TIME ZONE NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Created sessions table.');

    // 2. Add unique constraint to sessions (batch_id, date)
    try {
      await sequelize.query(`
        ALTER TABLE "sessions" ADD CONSTRAINT "sessions_batch_id_date_key" UNIQUE ("batch_id", "date");
      `);
      console.log('Added unique constraint (batch_id, date) to sessions.');
    } catch (err) {
      if (err.message.includes('already exists')) {
        console.log('Unique constraint (batch_id, date) already exists.');
      } else {
        throw err;
      }
    }

    // 3. Add session_id to attendances table
    await sequelize.query(`
      ALTER TABLE "attendances" ADD COLUMN IF NOT EXISTS "session_id" VARCHAR(255) NULL REFERENCES "sessions"("id") ON DELETE CASCADE;
    `);
    console.log('Added session_id column to attendances table.');

    console.log('Migrations completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

migrate();
