require('dotenv').config();
const { getPrisma } = require('../src/config/db');

async function test() {
  const prisma = getPrisma();
  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: 'admin', mode: 'insensitive' } },
          { email: { contains: 'admin', mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      }
    });
    console.log("Search 'admin' results:", users);

    const allUsers = await prisma.user.findMany({
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      }
    });
    console.log("First 5 users in DB:", allUsers);
  } catch (err) {
    console.error("Test failed:", err);
  }
}

test();
