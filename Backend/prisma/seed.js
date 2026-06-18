require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Hash passwords
  const password = await bcrypt.hash('password123', 10);

  // 1. Create Admin User (APPROVED)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@tims.com' },
    update: {},
    create: {
      email: 'admin@tims.com',
      password,
      role: 'ADMIN',
      name: 'System Admin',
      phone: '+91-9999999999',
      status: 'APPROVED',
      isApproved: true,
      approvedAt: new Date(),
    },
  });

  console.log('✅ Admin created: admin@tims.com / password123');

<<<<<<< HEAD
  // 1b. Create HR User & Profile
  const hrUser = await prisma.user.upsert({
    where: { email: 'hr@tims.com' },
    update: {},
    create: {
      email: 'hr@tims.com',
      password,
      role: 'HR',
      name: 'HR Manager',
      phone: '+91-7777766666',
    },
  });

  await prisma.hrProfile.upsert({
    where: { email: 'hr@tims.com' },
    update: {},
    create: {
      hrId: 'HR-2026-001',
      fullName: 'HR Manager',
      email: 'hr@tims.com',
      phone: '+91-7777766666',
      department: 'Talent Operations',
      userId: hrUser.id,
    },
  });

  console.log('✅ HR User & Profile created: hr@tims.com / password123');

  // 2. Create Trainer
=======
  // 2. Create Trainer (PENDING)
>>>>>>> nirmal
  const trainerUser = await prisma.user.upsert({
    where: { email: 'trainer@tims.com' },
    update: {},
    create: {
      email: 'trainer@tims.com',
      password,
      role: 'TRAINER',
      name: 'John Trainer',
      phone: '+91-8888888888',
      status: 'PENDING',
      isApproved: false,
    },
  });

  // 3. Create HR (PENDING)
  const hrUser = await prisma.user.upsert({
    where: { email: 'hr@tims.com' },
    update: {},
    create: {
      email: 'hr@tims.com',
      password,
      role: 'HR',
      name: 'Jane HR',
      phone: '+91-6666666666',
      status: 'PENDING',
      isApproved: false,
    },
  });

  console.log('✅ Trainer created: trainer@tims.com / password123 (Pending approval)');
  console.log('✅ HR created: hr@tims.com / password123 (Pending approval)');

  // 4. Create Trainer Profile
  const trainer = await prisma.trainer.upsert({
    where: { email: 'trainer@tims.com' },
    update: {},
    create: {
      trainerId: 'TRN-001',
      fullName: 'John Trainer',
      email: 'trainer@tims.com',
      phone: '+91-8888888888',
      specialization: 'Full Stack Web Development',
      experience: 5,
      userId: trainerUser.id,
    },
  });

  // 5. Create Course
  const course = await prisma.course.upsert({
    where: { code: 'FSD-2024' },
    update: {},
    create: {
      name: 'Full Stack Web Development',
      code: 'FSD-2024',
      description: 'Complete full stack development course (MERN stack)',
      duration: '6 Months',
      durationWeeks: 24,
      price: 25000,
    },
  });

  console.log('✅ Course created');

  // 6. Create Batch
  const batch = await prisma.batch.upsert({
    where: { batchCode: 'FSD-2024-01' },
    update: {},
    create: {
      batchCode: 'FSD-2024-01',
      courseId: course.id,
      trainerId: trainer.id,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-06-30'),
      maxStudents: 30,
      currentStudents: 0,
      daysOfWeek: 'Mon,Wed,Fri',
      timing: '9:00 AM - 12:00 PM',
    },
  });

  console.log('✅ Batch created');

  // 7. Create Student
  const studentUser = await prisma.user.upsert({
    where: { email: 'student@tims.com' },
    update: {},
    create: {
      email: 'student@tims.com',
      password,
      role: 'STUDENT',
      name: 'Jane Student',
      phone: '+91-7777777777',
      status: 'APPROVED',
      isApproved: true,
      approvedAt: new Date(),
    },
  });

  const student = await prisma.student.upsert({
    where: { email: 'student@tims.com' },
    update: {},
    create: {
      studentId: 'STD-001',
      fullName: 'Jane Student',
      email: 'student@tims.com',
      phone: '+91-7777777777',
      college: 'ABC College of Engineering',
      course: 'Full Stack Web Development',
      batch: 'FSD-2024-01',
      joiningDate: new Date('2024-01-01'),
      userId: studentUser.id,
    },
  });

  console.log('✅ Student created: student@tims.com / password123');

  // 8. Create Enrollment
  await prisma.enrollment.upsert({
    where: { studentId_courseId_batchId: { studentId: student.id, courseId: course.id, batchId: batch.id } },
    update: {},
    create: {
      studentId: student.id,
      courseId: course.id,
      batchId: batch.id,
      trainerId: trainer.id,
    },
  });

  console.log('✅ Enrollment created');

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n--- Login Credentials ---');
  console.log('Admin: admin@tims.com / password123');
<<<<<<< HEAD
  console.log('HR: hr@tims.com / password123');
  console.log('Trainer: trainer@tims.com / password123');
=======
  console.log('Trainer: trainer@tims.com / password123 (Pending approval)');
  console.log('HR: hr@tims.com / password123 (Pending approval)');
>>>>>>> nirmal
  console.log('Student: student@tims.com / password123');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
