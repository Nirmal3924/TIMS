require('dotenv').config();
const communicationService = require('../src/services/communication.service');

async function test() {
  const sender = { id: '129e53b0-fe8b-4b8c-8b25-618b2a8861f7', role: 'STUDENT', email: 'std@gmail.com' };
  const receiverId = '8b453ab3-72f8-457f-b9f5-8a2944f6de12'; // Admin
  try {
    const res = await communicationService.sendMessage({
      receiverId,
      type: 'chat',
      content: 'Hello Admin!'
    }, sender);
    console.log("Result:", res);
  } catch (err) {
    console.error("Test failed:", err);
  }
}

test();
