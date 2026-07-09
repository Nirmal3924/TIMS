const { sequelize } = require('./src/models');

(async () => {
  try {
    // Add missing columns to payments table with matching TEXT type
    console.log('Adding course_id column to payments...');
    await sequelize.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "course_id" TEXT REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE`);
    console.log('Done: course_id added');

    console.log('Adding razorpay_order_id column to payments...');
    await sequelize.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "razorpay_order_id" VARCHAR(255)`);
    console.log('Done: razorpay_order_id added');

    console.log('Adding razorpay_payment_id column to payments...');
    await sequelize.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "razorpay_payment_id" VARCHAR(255)`);
    console.log('Done: razorpay_payment_id added');

    // Rename timestamp columns if old-style exists
    const [cols] = await sequelize.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'payments'`);
    const colNames = cols.map(c => c.column_name);
    
    if (colNames.includes('createdAt') && !colNames.includes('created_at')) {
      console.log('Renaming createdAt -> created_at...');
      await sequelize.query(`ALTER TABLE "payments" RENAME COLUMN "createdAt" TO "created_at"`);
    }
    if (colNames.includes('updatedAt') && !colNames.includes('updated_at')) {
      console.log('Renaming updatedAt -> updated_at...');
      await sequelize.query(`ALTER TABLE "payments" RENAME COLUMN "updatedAt" TO "updated_at"`);
    }

    console.log('\nAll migrations complete!');
  } catch(e) {
    console.error('Error:', e.message);
  } finally {
    process.exit();
  }
})();
