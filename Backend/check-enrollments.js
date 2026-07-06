require('dotenv').config();
const { getPrisma } = require('./src/config/db');
const prisma = getPrisma();

async function run() {
  const batchId = '3c9a02ba-a108-441e-8277-cbfa1946b4ee';
  const batch = await prisma.batch.findUnique({
    where: { id: batchId },
    include: {
      enrollments: {
        include: {
          student: true
        }
      }
    }
  });

  console.log('Batch Details:', batch);
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
