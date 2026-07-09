
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking seeded users...');

  const users = await prisma.user.findMany();

  console.log('\nUsers:');
  users.forEach(user => {
    console.log(`- ${user.name} (${user.email}) - Role: ${user.role} - Status: ${user.status} - Approved: ${user.isApproved}`);
  });
}

main()
  .catch(e => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
