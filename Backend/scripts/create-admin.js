
require('dotenv').config();
const { getPrisma } = require('./src/config/db');
const bcrypt = require('bcryptjs');

async function main() {
  console.log('Creating admin user...');
  const prisma = getPrisma();

  const password = await bcrypt.hash('password123', 10);

  // Create admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@tims.com' },
    update: {},
    create: {
      email: 'admin@tims.com',
      password,
      role: 'ADMIN',
      name: 'System Admin',
      phone: '+91-9999999999',
    },
  });

  console.log('✅ Admin user created!');
  console.log('Email: admin@tims.com');
  console.log('Password: password123');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    const prisma = getPrisma();
    await prisma.$disconnect();
  });
