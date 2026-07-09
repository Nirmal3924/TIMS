require('dotenv').config();
const { sequelize } = require('./src/models');

async function checkColumnExists(tableName, columnName) {
  const [results] = await sequelize.query(
    `SELECT 1 FROM information_schema.columns WHERE table_name = :tableName AND column_name = :columnName AND table_schema = 'public'`,
    { replacements: { tableName, columnName } }
  );
  return results.length > 0;
}

async function checkIndexExists(indexName) {
  const [results] = await sequelize.query(
    `SELECT 1 FROM pg_indexes WHERE indexname = :indexName`,
    { replacements: { indexName } }
  );
  return results.length > 0;
}

async function checkConstraintExists(tableName, constraintName) {
  const [results] = await sequelize.query(
    `SELECT 1 FROM information_schema.table_constraints WHERE table_name = :tableName AND constraint_name = :constraintName`,
    { replacements: { tableName, constraintName } }
  );
  return results.length > 0;
}

async function renameColumnIfNeed(tableName, oldCol, newCol) {
  const oldExists = await checkColumnExists(tableName, oldCol);
  const newExists = await checkColumnExists(tableName, newCol);
  if (oldExists && !newExists) {
    console.log(`Renaming ${tableName}.${oldCol} -> ${newCol}...`);
    await sequelize.query(`ALTER TABLE "${tableName}" RENAME COLUMN "${oldCol}" TO "${newCol}"`);
    console.log(`Successfully renamed ${tableName}.${oldCol} to ${newCol}`);
  } else if (oldExists && newExists) {
    console.warn(`WARNING: Both ${tableName}.${oldCol} and ${tableName}.${newCol} exist! Skipping rename.`);
  } else {
    console.log(`Rename check: ${tableName}.${newCol} already exists or ${tableName}.${oldCol} is missing. No action/rename needed.`);
  }
}

async function addColumnIfMissing(tableName, columnName, definition) {
  const exists = await checkColumnExists(tableName, columnName);
  if (!exists) {
    console.log(`Adding column ${tableName}.${columnName}...`);
    await sequelize.query(`ALTER TABLE "${tableName}" ADD COLUMN "${columnName}" ${definition}`);
    console.log(`Successfully added ${tableName}.${columnName}`);
  } else {
    console.log(`Column ${tableName}.${columnName} already exists.`);
  }
}

async function addForeignKeyIfMissing(tableName, constraintName, sql) {
  const exists = await checkConstraintExists(tableName, constraintName);
  if (!exists) {
    console.log(`Adding foreign key constraint ${constraintName} on table ${tableName}...`);
    await sequelize.query(`ALTER TABLE "${tableName}" ADD CONSTRAINT "${constraintName}" ${sql}`);
    console.log(`Successfully added constraint ${constraintName}`);
  } else {
    console.log(`Constraint ${constraintName} on table ${tableName} already exists.`);
  }
}

async function createIndexIfMissing(tableName, indexName, sql) {
  const exists = await checkIndexExists(indexName);
  if (!exists) {
    console.log(`Creating index ${indexName} on table ${tableName}...`);
    await sequelize.query(sql);
    console.log(`Successfully created index ${indexName}`);
  } else {
    console.log(`Index ${indexName} already exists.`);
  }
}

async function runRepair() {
  try {
    await sequelize.authenticate();
    console.log('Successfully connected to the database.');

    // 1. Check Courses ID Datatype
    const [coursesIdCol] = await sequelize.query(
      `SELECT data_type FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'id'`
    );
    const coursesIdType = coursesIdCol[0]?.data_type || 'TEXT';
    console.log(`Validated courses.id datatype is: ${coursesIdType}`);

    // 2. Fix Enrollments table timestamps
    console.log('\n--- Repairing Enrollments Table ---');
    await renameColumnIfNeed('enrollments', 'createdAt', 'created_at');
    await renameColumnIfNeed('enrollments', 'updatedAt', 'updated_at');

    // 3. Fix Payments table
    console.log('\n--- Repairing Payments Table ---');
    // Add columns (type matches courses.id)
    await addColumnIfMissing('payments', 'course_id', `${coursesIdType} NULL`);
    await addColumnIfMissing('payments', 'razorpay_order_id', 'VARCHAR(255) NULL');
    await addColumnIfMissing('payments', 'razorpay_payment_id', 'VARCHAR(255) NULL');
    
    // Add Foreign Key
    await addForeignKeyIfMissing(
      'payments', 
      'payments_course_id_fkey', 
      `FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL ON UPDATE CASCADE`
    );

    // Timestamps renaming
    await renameColumnIfNeed('payments', 'createdAt', 'created_at');
    await renameColumnIfNeed('payments', 'updatedAt', 'updated_at');

    // Indexes
    await createIndexIfMissing(
      'payments',
      'payments_course_id',
      `CREATE INDEX "payments_course_id" ON "payments" ("course_id")`
    );
    await createIndexIfMissing(
      'payments',
      'payments_razorpay_order_id',
      `CREATE INDEX "payments_razorpay_order_id" ON "payments" ("razorpay_order_id")`
    );

    // 4. Rename camelCase columns to snake_case for all tables
    console.log('\n--- Renaming Timestamps to snake_case ---');
    const tablesToRename = [
      'users', 'students', 'trainers', 'hr_profiles', 'courses', 'batches', 
      'attendances', 'projects', 'certificates', 'student_fees', 'payments', 
      'refund_requests', 'enrollments', 'assignments', 'submissions', 
      'feedbacks', 'conversations', 'messages', 'notifications'
    ];
    for (const table of tablesToRename) {
      const [tableCheck] = await sequelize.query(
        `SELECT 1 FROM information_schema.tables WHERE table_name = :table AND table_schema = 'public'`,
        { replacements: { table } }
      );
      if (tableCheck.length > 0) {
        await renameColumnIfNeed(table, 'createdAt', 'created_at');
        await renameColumnIfNeed(table, 'updatedAt', 'updated_at');
      }
    }

    // 5. Ensure created_at/updated_at exist on all tables
    const tablesWithTimestamps = [
      'users', 'students', 'trainers', 'hr_profiles', 'courses', 'batches', 
      'attendances', 'projects', 'certificates', 'student_fees', 'payments', 
      'refund_requests', 'enrollments', 'assignments', 'submissions', 
      'feedbacks', 'conversations', 'messages', 'notifications'
    ];

    console.log('\n--- Ensuring Timestamps Exist on All Tables ---');
    for (const table of tablesWithTimestamps) {
      const [tableCheck] = await sequelize.query(
        `SELECT 1 FROM information_schema.tables WHERE table_name = :table`,
        { replacements: { table } }
      );
      if (tableCheck.length > 0) {
        await addColumnIfMissing(table, 'created_at', 'TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP');
        await addColumnIfMissing(table, 'updated_at', 'TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP');
      }
    }

    console.log('\nAll database repairs completed successfully.');
  } catch (error) {
    console.error('Database repair failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

runRepair();
