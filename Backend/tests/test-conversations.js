require('dotenv').config();
const { getPrisma } = require('../src/config/db');

async function run() {
  const prisma = getPrisma();
  try {
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          has: '129e53b0-fe8b-4b8c-8b25-618b2a8861f7',
        },
      },
    });
    console.log("Conversations for student:", conversations);

    const allConversations = await prisma.conversation.findMany({
      take: 5
    });
    console.log("All conversations:", allConversations);
  } catch (err) {
    console.error("Test failed:", err);
  }
}

run();
