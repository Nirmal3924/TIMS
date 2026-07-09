require('dotenv').config();
const { sequelize } = require('../src/models');

async function main() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Query pg_database to list all databases
    const [databases] = await sequelize.query(`SELECT datname FROM pg_database WHERE datistemplate = false`);
    console.log('Databases in Postgres:', JSON.stringify(databases.map(d => d.datname)));

    // Let's query all tables in public schema
    const [tables] = await sequelize.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`
    );
    console.log('Tables raw:', JSON.stringify(tables));
    for (const t of tables) {
      const tableName = t.table_name || t.TABLE_NAME || (typeof t === 'string' ? t : Object.values(t)[0]);
      console.log(`- ${tableName}`);
      const [columns] = await sequelize.query(
        `SELECT column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_name = ? AND table_schema = 'public' ORDER BY ordinal_position`,
        { replacements: [tableName] }
      );
      for (const col of columns) {
        console.log(`  * ${col.column_name} (${col.data_type}, nullable: ${col.is_nullable}, default: ${col.column_default})`);
      }
    }
  } catch (error) {
    console.error('Error checking DB schema:', error);
  } finally {
    await sequelize.close();
  }
}

main();
