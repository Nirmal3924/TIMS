require('dotenv').config();
const batchService = require('../src/services/batch.service');

async function run() {
  try {
    const trainerId = 'c9f1e7a2-c0c5-4634-8dc7-23ef9a13a5f7';
    console.log('Calling getBatchesByTrainer for trainerId:', trainerId);
    const result = await batchService.getBatchesByTrainer(trainerId);
    console.log('Result:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Error in service:', error);
  }
}

run();
