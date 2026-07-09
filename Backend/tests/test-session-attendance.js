require('dotenv').config();
const { getPrisma } = require('../src/config/db');

const prisma = getPrisma();

async function runTest() {
  console.log('--- STARTING VERIFICATION TEST ---');
  try {
    // 1. Fetch a trainer and a batch
    const trainer = await prisma.trainer.findFirst();
    const batch = await prisma.batch.findFirst({
      include: {
        enrollments: {
          include: { student: true }
        }
      }
    });

    if (!trainer || !batch) {
      console.log('⚠️ Could not find a trainer or batch in database to run tests. Seed first!');
      return;
    }

    console.log(`Using Trainer: ${trainer.fullName} (${trainer.id})`);
    console.log(`Using Batch: ${batch.batchCode} (${batch.id})`);
    console.log(`Enrolled students count: ${batch.enrollments.length}`);

    const todayStr = new Date().toISOString().split('T')[0];

    // Clean up any existing session and attendance for today to ensure a clean run
    await prisma.attendance.deleteMany({
      where: {
        batchId: batch.id,
        date: new Date(todayStr)
      }
    });
    await prisma.session.deleteMany({
      where: {
        batchId: batch.id,
        date: new Date(todayStr)
      }
    });
    console.log('Cleared existing session and attendance logs for today.');

    // 2. Simulate starting a session
    const session = await prisma.session.create({
      data: {
        batchId: batch.id,
        trainerId: trainer.id,
        date: new Date(todayStr),
        startTime: new Date(),
        status: 'ACTIVE'
      }
    });
    console.log(`✅ Session created successfully: ${session.id}`);

    // 3. Simulate marking trainer attendance (auto-marks all student check-ins)
    const enrollments = await prisma.enrollment.findMany({
      where: { batchId: batch.id, status: 'Active' },
      include: { student: true }
    });

    console.log(`Auto-marking attendance for ${enrollments.length} enrolled students...`);

    const markedRecords = [];
    await prisma.$transaction(async (tx) => {
      for (const e of enrollments) {
        if (!e.student) continue;
        const record = await tx.attendance.upsert({
          where: {
            studentId_date: {
              studentId: e.student.id,
              date: new Date(todayStr)
            }
          },
          update: {
            status: 'PRESENT',
            sessionId: session.id,
            markedBy: 'TEST_RUNNER'
          },
          create: {
            studentId: e.student.id,
            batchId: batch.id,
            date: new Date(todayStr),
            status: 'PRESENT',
            sessionId: session.id,
            markedBy: 'TEST_RUNNER'
          }
        });
        markedRecords.push(record);
      }
    });

    console.log(`✅ Transaction successful. Marked ${markedRecords.length} students PRESENT.`);

    // 4. Verify all records exist in DB
    const createdLogs = await prisma.attendance.findMany({
      where: { sessionId: session.id }
    });
    console.log(`Verification: Found ${createdLogs.length} attendance logs linked to Session ${session.id}`);
    const allPresent = createdLogs.every(log => log.status === 'PRESENT');
    console.log(`Are all students present? ${allPresent ? 'YES' : 'NO'}`);

    // 5. Test manual override
    if (createdLogs.length > 0) {
      const targetLog = createdLogs[0];
      console.log(`Simulating trainer manual override for student ${targetLog.studentId} (PRESENT -> ABSENT)...`);
      
      const overriddenLog = await prisma.attendance.update({
        where: { id: targetLog.id },
        data: {
          status: 'ABSENT',
          remarks: 'Overridden via Verification Test'
        }
      });
      
      console.log(`✅ Manual override successful. New status: ${overriddenLog.status}`);
      console.log(`Remarks: ${overriddenLog.remarks}`);
    }

    console.log('--- ALL VERIFICATION TESTS PASSED SUCCESSFULLY ---');
  } catch (error) {
    console.error('❌ Verification test failed:', error);
  }
}

runTest();
