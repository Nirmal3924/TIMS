const { getPrisma } = require('./src/config/db');

async function test() {
  try {
    const prisma = getPrisma();
    const user = await prisma.user.findUnique({
      where: { email: 'student@tims.com' }
    });
    console.log('User:', user);

    if (!user) return;

    const student = await prisma.student.findUnique({
      where: { userId: user.id }
    });
    console.log('Student Profile:', student);

    if (!student) return;

    const enrollment = await prisma.enrollment.findFirst({
      where: {
        studentId: student.id,
        status: 'Active',
        batchId: { not: null }
      },
      include: {
        batch: {
          include: {
            trainer: true
          }
        },
        course: true,
        trainer: true
      }
    });
    console.log('Enrollment found:', enrollment);

    const allEnrollments = await prisma.enrollment.findMany({
      where: { studentId: student.id }
    });
    console.log('All Student Enrollments:', allEnrollments);

  } catch (error) {
    console.error('Error during test:', error);
  }
}

test();
