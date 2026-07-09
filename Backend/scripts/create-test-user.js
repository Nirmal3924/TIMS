
const { getPrisma } = require('./src/config/db');
const bcrypt = require('bcryptjs');

async function main() {
  console.log('Creating test user...');
  const prisma = getPrisma();
  
  const email = 'test@example.com';
  const password = 'test123';
  
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role: 'ADMIN',
      name: 'Test User',
      isActive: true,
    },
  });

  console.log('✅ Test user created!');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', user.id);
}

main().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
