require('dotenv').config();
const { sequelize } = require('../src/models');

async function check() {
  try {
    await sequelize.authenticate();
    const res = await sequelize.query(
      `SELECT table_name FROM information_schema.tables WHERE table_name = 'study_materials'`
    );
    console.log('Result:', res);
  } catch (error) {
    console.error(error);
  } finally {
    await sequelize.close();
  }
}

check();
