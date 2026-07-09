const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');
const { sequelize, User, Trainer, HrProfile } = require('../models');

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

      const result = await sequelize.transaction(async (t) => {
        // 1. Update user approval status
        const user = await User.findByPk(userId, { transaction: t });
        if (!user) {
          throw new Error('User not found');
        }

        await user.update({
          status: 'APPROVED',
          isApproved: true,
          approvedBy: adminId,
          approvedAt: new Date(),
          rejectionReason: null,
        }, { transaction: t });

        // 2. Check and create trainer profile if user is a TRAINER
        if (user.role === 'TRAINER') {
          const existingTrainer = await Trainer.findOne({
            where: { userId: user.id },
            transaction: t
          });

          if (!existingTrainer) {
            const trainerCount = await Trainer.count({ transaction: t });
            const trainerId = `TRN${String(trainerCount + 1).padStart(3, '0')}`;
            
            await Trainer.create({
              trainerId,
              fullName: user.name || 'Trainer',
              email: user.email,
              phone: user.phone || '0000000000',
              photo: user.avatar || '',
              specialization: 'General Development',
              experience: 0,
              userId: user.id
            }, { transaction: t });
          }
        }

        // 3. Check and create HR profile if user is an HR
        if (user.role === 'HR') {
          const existingHr = await HrProfile.findOne({
            where: { userId: user.id },
            transaction: t
          });

          if (!existingHr) {
            const hrCount = await HrProfile.count({ transaction: t });
            const hrId = `HR-${new Date().getFullYear()}-${String(hrCount + 1).padStart(3, '0')}`;
            
            await HrProfile.create({
              hrId,
              fullName: user.name || 'HR Manager',
              email: user.email,
              phone: user.phone || '0000000000',
              department: 'Talent Operations',
              userId: user.id
            }, { transaction: t });
          }
        }

        return user.get({ plain: true });
      });

      res.status(200).json({
        success: true,
        message: 'User approved successfully',
        data: {
          id: result.id,
          email: result.email,
          name: result.name,
          role: result.role,
          status: result.status,
          isApproved: result.isApproved,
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