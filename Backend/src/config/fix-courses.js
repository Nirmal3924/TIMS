require('dotenv').config();
const { sequelize } = require('../models');

async function run() {
  await sequelize.authenticate();
  console.log('Connected to DB');

  // Check columns of courses
  const [columns] = await sequelize.query(`
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = 'courses' AND table_schema = 'public'
  `);
  
  const colNames = columns.map(c => c.column_name);
  console.log('Current course columns:', colNames);

  // Add missing columns if they don't exist
  const columnsToAdd = [
    { name: 'image_url', definition: 'VARCHAR(255)' },
    { name: 'technologies', definition: 'TEXT' },
    { name: 'modules', definition: 'TEXT' },
    { name: 'learning_outcomes', definition: 'TEXT' },
    { name: 'is_active', definition: 'BOOLEAN DEFAULT true' }
  ];

  for (const col of columnsToAdd) {
    if (!colNames.includes(col.name)) {
      console.log(`Adding column: ${col.name}`);
      await sequelize.query(`ALTER TABLE "courses" ADD COLUMN "${col.name}" ${col.definition}`);
    }
  }

  // Also check if "isActive" (camelCase) exists, and copy its values to "is_active" before dropping it
  if (colNames.includes('isActive')) {
    console.log('Migrating isActive to is_active...');
    await sequelize.query('UPDATE "courses" SET "is_active" = "isActive"');
    await sequelize.query('ALTER TABLE "courses" DROP COLUMN "isActive"');
    console.log('Dropped old isActive column.');
  }

  console.log('Finished fixing courses table!');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
