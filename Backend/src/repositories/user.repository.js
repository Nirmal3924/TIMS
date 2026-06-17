const { getPrisma } = require('../config/db');

class UserRepository {
  async create(data) {
    const prisma = getPrisma();
    return await prisma.user.create({
      data,
    });
  }

  async findByEmail(email) {
    const prisma = getPrisma();
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id) {
    const prisma = getPrisma();
    return await prisma.user.findUnique({
      where: { id },
    });
  }

  async update(id, data) {
    const prisma = getPrisma();
    return await prisma.user.update({
      where: { id },
      data,
    });
  }

  async updateLastLogin(id) {
    const prisma = getPrisma();
    return await prisma.user.update({
      where: { id },
      data: { lastLogin: new Date() },
    });
  }
}

module.exports = new UserRepository();
