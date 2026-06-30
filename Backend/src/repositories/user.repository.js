const { getPrisma } = require('../config/db');
const prisma = getPrisma();

class UserRepository {
  async create(data) {
    return await prisma.user.create({
      data,
    });
  }

  async findByEmail(email) {
    return await prisma.user.findUnique({
      where: { email },
      include: {
        student: { select: { id: true, studentId: true } },
        trainer: { select: { id: true, trainerId: true } },
      },
    });
  }

  async findById(id) {
    return await prisma.user.findUnique({
      where: { id },
      include: {
        student: { select: { id: true, studentId: true } },
        trainer: { select: { id: true, trainerId: true } },
      },
    });
  }

  async update(id, data) {
    return await prisma.user.update({
      where: { id },
      data,
    });
  }

  async updateLastLogin(id) {
    return await prisma.user.update({
      where: { id },
      data: { lastLogin: new Date() },
    });
  }

  // Admin methods
  async findByStatus(status) {
    return await prisma.user.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll() {
    return await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async countByStatus() {
    const [pending, approved, rejected] = await Promise.all([
      prisma.user.count({ where: { status: 'PENDING' } }),
      prisma.user.count({ where: { status: 'APPROVED' } }),
      prisma.user.count({ where: { status: 'REJECTED' } }),
    ]);
    return { pending, approved, rejected };
  }
}

module.exports = new UserRepository();
