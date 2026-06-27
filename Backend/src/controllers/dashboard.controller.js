const dashboardService = require('../services/dashboard.service');

const getDashboardOverview = async (req, res, next) => {
  try {
    const role = req.user.role;
    let data = {};

    if (role === 'SUPER_ADMIN' || role === 'ADMIN') {
      data = await dashboardService.getAdminDashboard();
    } else if (role === 'HR') {
      data = await dashboardService.getHRDashboard();
    } else if (role === 'TRAINER') {
      data = await dashboardService.getTrainerDashboard(req.user.trainerProfileId);
    } else if (role === 'STUDENT') {
      data = await dashboardService.getStudentDashboard(req.user.studentProfileId);
    } else {
      return res.status(403).json({
        success: false,
        message: `Dashboard not configured for role: ${role}`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Dashboard analytics retrieved successfully',
      data
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardOverview
};
