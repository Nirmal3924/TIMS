require('dotenv').config();
const communicationService = require('../src/services/communication.service');

async function run() {
  // Let's test searching for 'admin' or 'student' for different simulated users
  
  // 1. Test as Admin user
  const adminUser = { id: '8b453ab3-72f8-457f-b9f5-8a2944f6de12', role: 'ADMIN' };
  const res1 = await communicationService.searchUsers('std', adminUser);
  console.log("Admin searching 'std':", res1.data);

  // 2. Test as Student user
  const studentUser = { id: '129e53b0-fe8b-4b8c-8b25-618b2a8861f7', role: 'STUDENT' };
  const res2 = await communicationService.searchUsers('admin', studentUser);
  console.log("Student searching 'admin':", res2.data);

  // 3. Test as Trainer user
  const trainerUser = { id: '21faa128-c5d5-4352-9039-d5bcc256e1dc', role: 'TRAINER' };
  const res3 = await communicationService.searchUsers('admin', trainerUser);
  console.log("Trainer searching 'admin':", res3.data);
}

run();
