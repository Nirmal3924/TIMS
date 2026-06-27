const { getPrisma } = require('../config/db');

const globalSearch = async (req, res, next) => {
  try {
    const prisma = getPrisma();
    const query = String(req.query.q || '').trim();
    const role = req.user.role;

    if (!query) {
      return res.status(200).json({
        success: true,
        message: 'Empty search query',
        data: { students: [], trainers: [], batches: [], enrollments: [] }
      });
    }

    let students = [];
    let trainers = [];
    let batches = [];
    let enrollments = [];

    // RBAC logic
    if (role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'HR') {
      // Admin and HR can search across everything
      [students, trainers, batches, enrollments] = await Promise.all([
        prisma.student.findMany({
          where: {
            OR: [
              { fullName: { contains: query } },
              { email: { contains: query } },
              { course: { contains: query } }
            ]
          },
          take: 10
        }),
        prisma.trainer.findMany({
          where: {
            OR: [
              { fullName: { contains: query } },
              { email: { contains: query } },
              { specialization: { contains: query } }
            ]
          },
          take: 10
        }),
        prisma.batch.findMany({
          where: {
            OR: [
              { name: { contains: query } },
              { batchCode: { contains: query } }
            ]
          },
          take: 10
        }),
        prisma.enrollment.findMany({
          where: {
            OR: [
              { status: { contains: query } }
            ]
          },
          include: { student: true, course: true },
          take: 10
        })
      ]);
    } else if (role === 'TRAINER') {
      // Trainers can only search batches they teach and students in their batches
      const trainerProfileId = req.user.trainerProfileId;

      batches = await prisma.batch.findMany({
        where: {
          trainerId: trainerProfileId,
          OR: [
            { name: { contains: query } },
            { batchCode: { contains: query } }
          ]
        },
        take: 10
      });

      const batchIds = batches.map(b => b.id);

      students = await prisma.student.findMany({
        where: {
          batch: { in: batches.map(b => b.name) }, // Match student batches
          OR: [
            { fullName: { contains: query } },
            { email: { contains: query } }
          ]
        },
        take: 10
      });
    } else if (role === 'STUDENT') {
      // Students can only see their own profile
      const studentProfileId = req.user.studentProfileId;
      const self = await prisma.student.findUnique({
        where: { id: studentProfileId }
      });

      if (self && (self.fullName.toLowerCase().includes(query.toLowerCase()) || self.email.toLowerCase().includes(query.toLowerCase()))) {
        students = [self];
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Global search completed successfully',
      data: {
        students,
        trainers,
        batches,
        enrollments
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  globalSearch
};
