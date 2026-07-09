require('dotenv').config();
const { Batch, Course, Trainer } = require('../src/models');

async function test() {
  try {
    const batches = await Batch.findAll({
      include: [
        { model: Course, as: 'course' },
        { model: Trainer, as: 'trainer' }
      ]
    });
    console.log(`Found ${batches.length} batches:`);
    for (const b of batches) {
      console.log(`- ID: ${b.id}, Code: ${b.batchCode}, Name: ${b.name}, TrainerId: ${b.trainerId}, CourseId: ${b.courseId}`);
    }
  } catch (error) {
    console.error('Error finding batches:', error);
  }
}

test();
