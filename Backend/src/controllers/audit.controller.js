const { getPrisma } = require('../config/db');

const getAuditLogs = async (req, res, next) => {
  try {
    const prisma = getPrisma();

    const logs = await prisma.auditLog.findMany({
      orderBy: [{ createdAt: 'desc' }],
      take: 50
    });

    return res.status(200).json({
      success: true,
      message: 'Audit logs retrieved successfully',
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAuditLogs
};
