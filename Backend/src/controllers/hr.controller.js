const hrService = require('../services/hr.service');
const AppError = require('../utils/AppError');

class HRController {
  // GET /api/v1/hr/dashboard - Get HR dashboard summary KPIs
  async getHRDashboardSummary(req, res, next) {
    try {
      const result = await hrService.getHRDashboardSummary();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/hr/trainers - Retrieve all trainers with filters
  async getAllTrainers(req, res, next) {
    try {
      const { search, specialization, status } = req.query;
      const filters = { search, specialization, status };
      const result = await hrService.getAllTrainers(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/hr/enrollments - Retrieve all student enrollments for clearance audit
  async getAllEnrollments(req, res, next) {
    try {
      const { search, status, progressThreshold } = req.query;
      const filters = { search, status, progressThreshold };
      const result = await hrService.getAllEnrollments(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/hr/enrollments/:id/clearance - Update enrollment status & grade clearance
  async updateEnrollmentClearance(req, res, next) {
    try {
      const { id } = req.params;
      const { status, progress, grade, remarks } = req.body;
      const operatorUser = req.user ? `${req.user.name || 'HR'} (${req.user.role || 'HR'})` : 'HR_OPERATOR';
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      if (!id) {
        throw new AppError('Enrollment ID parameter is required', 400);
      }

      const updateData = {};
      if (status !== undefined) updateData.status = status;
      if (progress !== undefined) updateData.progress = Number(progress);
      if (grade !== undefined) updateData.grade = grade;
      if (remarks !== undefined) updateData.remarks = remarks;

      // Stamp graduation date if status is completed
      if (status === 'Completed') {
        updateData.completedAt = new Date();
      }

      const result = await hrService.updateEnrollmentClearance(
        id,
        updateData,
        operatorUser,
        clientIp,
        userAgent
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/hr/feedback - Fetch student feedbacks
  async getAllFeedbacks(req, res, next) {
    try {
      const { search, minRating } = req.query;
      const filters = { search, minRating };
      const result = await hrService.getAllFeedbacks(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/hr/feedback/:id/reply - Post reply to a feedback comment
  async replyToFeedback(req, res, next) {
    try {
      const { id } = req.params;
      const { response } = req.body;
      const operatorUser = req.user ? `${req.user.name || 'HR'} (${req.user.role || 'HR'})` : 'HR_OPERATOR';
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      if (!id) {
        throw new AppError('Feedback ID parameter is required', 400);
      }

      const result = await hrService.replyToFeedback(
        id,
        response,
        operatorUser,
        clientIp,
        userAgent
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/hr/audit-logs - Fetch system audit transaction logs
  async getAllAuditLogs(req, res, next) {
    try {
      const { search, action } = req.query;
      const filters = { search, action };
      const result = await hrService.getAllAuditLogs(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new HRController();
