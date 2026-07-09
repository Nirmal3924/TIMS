const { Op } = require('sequelize');
const { LeaveRequest } = require('../models');

class LeaveRepository {
  async createRequest(data) {
    const request = await LeaveRequest.create(data);
    return request.get({ plain: true });
  }

  async findRequestById(id) {
    const request = await LeaveRequest.findByPk(id);
    return request ? request.get({ plain: true }) : null;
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
    const offset = (page - 1) * limit;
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
      where.name = { [Op.iLike]: `%${search}%` };
    }

    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) {
        where.startDate[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        where.startDate[Op.lte] = new Date(endDate);
      }
    }

    const { rows: leaves, count: total } = await LeaveRequest.findAndCountAll({
      where,
      limit,
      offset,
      order: [['appliedAt', 'DESC']],
    });

    return {
      leaves: leaves.map(l => l.get({ plain: true })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateRequest(id, data) {
    const request = await LeaveRequest.findByPk(id);
    if (!request) return null;
    const updated = await request.update(data);
    return updated.get({ plain: true });
  }

  async deleteRequest(id) {
    const request = await LeaveRequest.findByPk(id);
    if (!request) return null;
    const data = request.get({ plain: true });
    await request.destroy();
    return data;
  }

  async getStats(userId = '') {
    const where = {};
    if (userId) {
      where.userId = userId;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, pending, underReview, approved, rejected, todayLeaves] = await Promise.all([
      LeaveRequest.count({ where }),
      LeaveRequest.count({ where: { ...where, status: 'PENDING' } }),
      LeaveRequest.count({ where: { ...where, status: 'UNDER_REVIEW' } }),
      LeaveRequest.count({ where: { ...where, status: 'APPROVED' } }),
      LeaveRequest.count({ where: { ...where, status: 'REJECTED' } }),
      LeaveRequest.count({
        where: {
          ...where,
          startDate: { [Op.lte]: today },
          endDate: { [Op.gte]: today },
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
