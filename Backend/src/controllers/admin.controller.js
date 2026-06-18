const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');

class AdminController {
  // Get user statistics
  async getStats(req, res, next) {
    try {
      const counts = await userRepository.countByStatus();
      res.status(200).json({
        success: true,
        data: counts,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get users by status
  async getUsersByStatus(req, res, next) {
    try {
      const { status } = req.params;
      const validStatuses = ['PENDING', 'APPROVED', 'REJECTED'];

      if (!validStatuses.includes(status.toUpperCase())) {
        throw new AppError('Invalid status', 400);
      }

      const users = await userRepository.findByStatus(status.toUpperCase());
      res.status(200).json({
        success: true,
        data: users.map(user => ({
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          role: user.role,
          status: user.status,
          isApproved: user.isApproved,
          createdAt: user.createdAt,
          rejectionReason: user.rejectionReason,
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all users
  async getAllUsers(req, res, next) {
    try {
      const users = await userRepository.findAll();
      res.status(200).json({
        success: true,
        data: users.map(user => ({
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          role: user.role,
          status: user.status,
          isApproved: user.isApproved,
          createdAt: user.createdAt,
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  // Approve user
  async approveUser(req, res, next) {
    try {
      const { userId } = req.params;
      const adminId = req.user.id;

      const user = await userRepository.update(userId, {
        status: 'APPROVED',
        isApproved: true,
        approvedBy: adminId,
        approvedAt: new Date(),
        rejectionReason: null,
      });

      res.status(200).json({
        success: true,
        message: 'User approved successfully',
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
          isApproved: user.isApproved,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Reject user
  async rejectUser(req, res, next) {
    try {
      const { userId } = req.params;
      const { rejectionReason } = req.body;

      const user = await userRepository.update(userId, {
        status: 'REJECTED',
        isApproved: false,
        rejectionReason: rejectionReason || null,
      });

      res.status(200).json({
        success: true,
        message: 'User rejected successfully',
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
          isApproved: user.isApproved,
          rejectionReason: user.rejectionReason,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();