const { getPrisma } = require('../config/db');
const prisma = getPrisma();

class LeaveRepository {
  async createRequest(data) {
    return prisma.leaveRequest.create({
      data,
    });
  }

  async findRequestById(id) {
    return prisma.leaveRequest.findUnique({
      where: { id },
    });
  }

  async findRequests({
    page = 1,
    limit = 10,
    search = '',
    role = '',
    status = '',
    leaveType = '',
    batchId = '',
    userId = '',
    startDate = '',
    endDate = '',
  }) {
    const skip = (page - 1) * limit;
    const where = {};

    if (userId) {
      where.userId = userId;
    }
    if (role && role !== 'All') {
      where.role = role;
    }
    if (status && status !== 'All') {
      where.status = status;
    }
    if (leaveType && leaveType !== 'All') {
      where.leaveType = leaveType;
    }
    if (batchId) {
      where.batchId = batchId;
    }

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) {
        where.startDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.startDate.lte = new Date(endDate);
      }
    }

    const [leaves, total] = await Promise.all([
      prisma.leaveRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { appliedAt: 'desc' },
      }),
      prisma.leaveRequest.count({ where }),
    ]);

    return {
      leaves,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateRequest(id, data) {
    return prisma.leaveRequest.update({
      where: { id },
      data,
    });
  }

  async deleteRequest(id) {
    return prisma.leaveRequest.delete({
      where: { id },
    });
  }

  async getStats(userId = '') {
    const where = {};
    if (userId) {
      where.userId = userId;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, pending, underReview, approved, rejected, todayLeaves] = await Promise.all([
      prisma.leaveRequest.count({ where }),
      prisma.leaveRequest.count({ where: { ...where, status: 'PENDING' } }),
      prisma.leaveRequest.count({ where: { ...where, status: 'UNDER_REVIEW' } }),
      prisma.leaveRequest.count({ where: { ...where, status: 'APPROVED' } }),
      prisma.leaveRequest.count({ where: { ...where, status: 'REJECTED' } }),
      prisma.leaveRequest.count({
        where: {
          ...where,
          startDate: { lte: today },
          endDate: { gte: today },
          status: 'APPROVED',
        },
      }),
    ]);

    return {
      total,
      pending: pending + underReview,
      approved,
      rejected,
      todayLeaves,
    };
  }
}

module.exports = new LeaveRepository();
