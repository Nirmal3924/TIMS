
const { getPrisma } = require('./src/config/db');

async function main() {
  console.log('Checking users in database...');
  const prisma = getPrisma();
  
  const users = await prisma.user.findMany();
  
  console.log('\nUsers:');
  users.forEach(user => {
    console.log(`- ${user.name} (${user.email}) - ${user.role} - ${user.status} - Approved: ${user.isApproved}`);
  });
}

main().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
