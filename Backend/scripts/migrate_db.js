const dotenv = require('dotenv');
dotenv.config();

const { sequelize } = require('./src/models');

async function migrate() {
  console.log('Running raw SQL schema migrations...');
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');

    // 1. Add course_id, razorpay_order_id, razorpay_payment_id to payments
    await sequelize.query(`
      ALTER TABLE "payments" 
      ADD COLUMN IF NOT EXISTS "course_id" UUID NULL,
      ADD COLUMN IF NOT EXISTS "razorpay_order_id" VARCHAR(255) NULL,
      ADD COLUMN IF NOT EXISTS "razorpay_payment_id" VARCHAR(255) NULL;
    `);
    console.log('Added new columns to payments table.');

    // 2. Drop NOT NULL constraint on receipt_number, fee_record_id, collected_by in payments
    await sequelize.query(`
      ALTER TABLE "payments" ALTER COLUMN "receipt_number" DROP NOT NULL;
      ALTER TABLE "payments" ALTER COLUMN "fee_record_id" DROP NOT NULL;
      ALTER TABLE "payments" ALTER COLUMN "collected_by" DROP NOT NULL;
    `);
    console.log('Modified constraints on existing columns in payments table.');

    // 3. Create index on course_id and razorpay_order_id if not exists
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS "payments_course_id" ON "payments" ("course_id");
      CREATE INDEX IF NOT EXISTS "payments_razorpay_order_id" ON "payments" ("razorpay_order_id");
    `);
    console.log('Created indices.');

    console.log('Migration completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

migrate();
