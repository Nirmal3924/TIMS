require('dotenv').config();
const { getPrisma } = require('./src/config/db');

async function repair() {
  const prisma = getPrisma();
  console.log('Starting trainer profile repair script...');

  try {
    // Find all users with role 'TRAINER' and status 'APPROVED'
    const approvedTrainerUsers = await prisma.user.findMany({
      where: {
        role: 'TRAINER',
        status: 'APPROVED'
      }
    });

    console.log(`Found ${approvedTrainerUsers.length} approved trainer users in User table.`);
    let createdCount = 0;
    let skippedCount = 0;

    for (const user of approvedTrainerUsers) {
      const existingTrainer = await prisma.trainer.findUnique({
        where: { userId: user.id }
      });

      if (!existingTrainer) {
        const trainerCount = await prisma.trainer.count();
        const trainerId = `TRN${String(trainerCount + 1).padStart(3, '0')}`;

        await prisma.trainer.create({
          data: {
            trainerId,
            fullName: user.name || 'Trainer',
            email: user.email,
            phone: user.phone || '0000000000',
            photo: user.avatar || '',
            specialization: 'General Development',
            experience: 0,
            userId: user.id
          }
        });
        console.log(`Created Trainer profile for: ${user.email} (${trainerId})`);
        createdCount++;
      } else {
        skippedCount++;
      }
    }

    console.log(`Repair completed successfully. Created: ${createdCount}, Skipped (already exist): ${skippedCount}`);
  } catch (error) {
    console.error('Error during repair:', error);
  } finally {
    const { disconnectDatabase } = require('./src/config/db');
    await disconnectDatabase();
  }
}

repair();
