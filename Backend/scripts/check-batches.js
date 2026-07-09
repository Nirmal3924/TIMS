const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const trainers = await prisma.trainer.findMany({
      include: {
        user: true
      }
    });
    console.log("=== TRAINERS ===");
    for (const t of trainers) {
      console.log(`Trainer ID: ${t.id}, Name: ${t.fullName}, UserID: ${t.userId}, UserEmail: ${t.user?.email}`);
    }

    const batches = await prisma.batch.findMany({
      include: {
        trainer: true,
        course: true
      }
    });
    console.log("=== BATCHES ===");
    for (const b of batches) {
      console.log(`Batch ID: ${b.id}, Code: ${b.batchCode}, Name: ${b.name}, Trainer: ${b.trainer?.fullName} (ID: ${b.trainerId})`);
    }
  } catch (error) {
    console.error("Error reading database:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
