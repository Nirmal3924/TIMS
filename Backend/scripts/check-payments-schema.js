const { sequelize } = require('./src/models');

(async () => {
  try {
    const [results] = await sequelize.query(
      `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'payments' ORDER BY ordinal_position`
    );
    console.log('Payments columns:', JSON.stringify(results, null, 2));
    
    const [courses] = await sequelize.query(
      `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'courses' ORDER BY ordinal_position`
    );
    console.log('Courses columns:', JSON.stringify(courses, null, 2));
  } catch(e) {
    console.log('Error:', e.message);
  } finally {
    process.exit();
  }
})();
