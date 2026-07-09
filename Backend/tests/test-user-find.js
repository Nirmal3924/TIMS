require('dotenv').config();
const userRepository = require('../src/repositories/user.repository');

async function run() {
  try {
    const userId = '21faa128-c5d5-4352-9039-d5bcc256e1dc';
    console.log('Finding user by ID:', userId);
    const user = await userRepository.findById(userId);
    console.log('User object:', JSON.stringify(user, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }
}

run();
