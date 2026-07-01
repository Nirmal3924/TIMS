const hrRepository = require('../repositories/hr.repository');
const AppError = require('../utils/AppError');

class HRService {
  // 1. Fetch HR Dashboard Metrics
  async getHRDashboardSummary() {
    try {
      const summary = await hrRepository.getHRDashboardSummary();
      return {
        success: true,
        data: summary,
      };
    } catch (error) {
      console.error("HR Dashboard Summary Error:", error);
      throw new AppError(`Failed to calculate HR statistics summary: ${error.message}`, 500);
    }
  }

  // 2. Fetch all trainers with filters
  async getAllTrainers(filters = {}) {
    try {
      const trainers = await hrRepository.findAllTrainers(filters);
      return {
        success: true,
        data: trainers,
      };
    } catch (error) {
      throw new AppError('Failed to retrieve trainers data collection', 500);
    }
  }

  // 3. Fetch all enrollments with filters
  async getAllEnrollments(filters = {}) {
    try {
      const enrollments = await hrRepository.findAllEnrollments(filters);
      return {
        success: true,
        data: enrollments,
      };
    } catch (error) {
      throw new AppError('Failed to retrieve enrollment audit logs', 500);
    }
  }

  // 4. Update student enrollment clearance (status, progress, grade, remarks)
  async updateEnrollmentClearance(id, updateData, operatorUser, clientIp, userAgent) {
    try {
      // Validate clearance params
      if (updateData.progress !== undefined && (updateData.progress < 0 || updateData.progress > 100)) {
        throw new AppError('Course progress percentage must be between 0 and 100', 400);
      }

      const updated = await hrRepository.updateEnrollmentStatus(id, updateData);

      // System audit log integration
      await hrRepository.createAuditLog({
        userId: operatorUser || 'SYSTEM',
        action: 'UPDATE',
        entityType: 'Enrollment',
        entityId: id,
        changes: updateData,
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System Internal',
      });

      return {
        success: true,
        data: updated,
        message: 'Enrollment status updated and logged in audit log successfully.',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to update enrollment clearance: ${error.message}`, 500);
    }
  }

  // 5. Fetch all student feedbacks
  async getAllFeedbacks(filters = {}) {
    try {
      const feedbacks = await hrRepository.findAllFeedbacks(filters);
      return {
        success: true,
        data: feedbacks,
      };
    } catch (error) {
      throw new AppError('Failed to fetch reviews collection', 500);
    }
  }

  // 6. Reply to feedback
  async replyToFeedback(id, responseText, operatorUser, clientIp, userAgent) {
    try {
      if (!responseText || !responseText.trim()) {
        throw new AppError('Response comment text is required', 400);
      }

      const updated = await hrRepository.replyToFeedback(id, responseText);

      // System audit log integration
      await hrRepository.createAuditLog({
        userId: operatorUser || 'SYSTEM',
        action: 'UPDATE',
        entityType: 'Feedback',
        entityId: id,
        changes: { response: responseText, isRead: true },
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System Internal',
      });

      return {
        success: true,
        data: updated,
        message: 'Response dispatched and cataloged successfully.',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to reply to feedback: ${error.message}`, 500);
    }
  }

  // 7. System Audit Logs Retrieval
  async getAllAuditLogs(filters = {}) {
    try {
      const logs = await hrRepository.findAuditLogs(filters);
      return {
        success: true,
        data: logs,
      };
    } catch (error) {
      throw new AppError('Failed to retrieve system operations history log', 500);
    }
  }
}

module.exports = new HRService();
