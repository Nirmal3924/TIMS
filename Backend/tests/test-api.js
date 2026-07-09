const dotenv = require('dotenv');
dotenv.config();
const { getPrisma } = require('../src/config/db');

async function main() {
  const prisma = getPrisma();
  try {
    const trainer = await prisma.trainer.findFirst({
      where: { email: 'trainer@tims.com' }
    });
    console.log("Trainer found:", trainer);

    const batches = await prisma.batch.findMany({
      where: { trainerId: trainer.id }
    });
    console.log("Batches for trainer:", batches);
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
