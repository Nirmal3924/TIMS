const { AuditLog } = require('../models');

const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.findAll({
      order: [['createdAt', 'DESC']],
      limit: 50
    });

    return res.status(200).json({
      success: true,
      message: 'Audit logs retrieved successfully',
      data: logs.map(l => l.get({ plain: true }))
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAuditLogs
};
