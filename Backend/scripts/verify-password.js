
const { getPrisma } = require('./src/config/db');
const bcrypt = require('bcryptjs');

async function main() {
  const prisma = getPrisma();
  const email = 'admin@tims.com';
  const testPassword = 'password123';

  const user = await prisma.user.findUnique({ where: { email } });
  
  if (!user) {
    console.log('User not found');
    return;
  }

  console.log('User found!');
  console.log('Hashed password:', user.password);
  
  const match = await bcrypt.compare(testPassword, user.password);
  
  console.log('Password matches:', match);
}

main().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
