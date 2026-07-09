require('dotenv').config();
const { Batch, Trainer } = require('../src/models');

async function run() {
  try {
    const trainer = await Trainer.findOne({ where: { email: 'trainer@tims.com' } });
    if (!trainer) {
      console.log('Trainer not found');
      return;
    }
    console.log('Trainer ID:', trainer.id);
    console.log('Trainer User ID:', trainer.userId);

    const batches = await Batch.findAll({
      where: { trainerId: trainer.id }
    });
    console.log('Sequelize batches count:', batches.length);
    for (const b of batches) {
      console.log('Batch:', b.id, b.batchCode, b.name, b.trainerId);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

run();
