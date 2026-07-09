const path = require('path');
require('dotenv').config();
const batchRepository = require('../src/repositories/batch.repository');

async function test() {
  try {
    const id = '3c9a02ba-a108-441e-8277-cbfa1946b4ee';
    console.log(`Fetching batch details for ID: ${id}...`);
    const batch = await batchRepository.getBatchById(id);
    console.log('Batch fetched successfully:', batch ? batch.id : 'null');
  } catch (error) {
    console.error('Error fetching batch:', error);
  }
}

test();
