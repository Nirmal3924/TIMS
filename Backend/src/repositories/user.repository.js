const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class UserRepository {
  async create(data) {
    return await prisma.user.create({
      data,
    });
  }

  async findByEmail(email) {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id) {
    return await prisma.user.findUnique({
      where: { id },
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
