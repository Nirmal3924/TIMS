const path = require('path');
require('dotenv').config();
try {
  const models = require(path.resolve(__dirname, '../src/models'));
  console.log('Successfully imported models! Available models:', Object.keys(models));
} catch (e) {
  console.error('Failed to import models:', e);
}
