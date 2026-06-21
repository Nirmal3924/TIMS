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

  // GET /api/v1/hr/enrollments/requests - Fetch all enrollment requests
  async getEnrollmentRequests(req, res, next) {
    try {
      const { search, status, course, batch, documentStatus } = req.query;
      const filters = { search, status, course, batch, documentStatus };
      const result = await hrService.getEnrollmentRequests(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/hr/enrollments/requests/:id - Fetch enrollment request details by ID
  async getEnrollmentRequestById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await hrService.getEnrollmentRequestById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/hr/enrollments/requests/:id/status - Update enrollment request status
  async updateEnrollmentRequestStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, remarks } = req.body;
      const operatorUser = req.user ? `${req.user.name || 'HR'} (${req.user.role || 'HR'})` : 'HR_OPERATOR';
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      if (!status) {
        throw new AppError('Status field is required', 400);
      }

      const result = await hrService.updateEnrollmentRequestStatus(
        id,
        status,
        remarks,
        operatorUser,
        clientIp,
        userAgent
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/hr/enrollments/requests/:id/batch - Assign batch to student enrollment
  async assignBatch(req, res, next) {
    try {
      const { id } = req.params;
      const { batchId } = req.body;
      const operatorUser = req.user ? `${req.user.name || 'HR'} (${req.user.role || 'HR'})` : 'HR_OPERATOR';
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      if (!batchId) {
        throw new AppError('batchId parameter is required', 400);
      }

      const result = await hrService.assignBatch(
        id,
        batchId,
        operatorUser,
        clientIp,
        userAgent
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/hr/documents/:docId/verify - Verify / reject uploaded student documents
  async verifyDocument(req, res, next) {
    try {
      const { docId } = req.params;
      const { status, remarks } = req.body;
      const operatorUser = req.user ? `${req.user.name || 'HR'} (${req.user.role || 'HR'})` : 'HR_OPERATOR';
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      if (!status) {
        throw new AppError('Verification status is required', 400);
      }

      const result = await hrService.verifyDocument(
        docId,
        status,
        remarks,
        operatorUser,
        clientIp,
        userAgent
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/hr/enrollments/requests/:id/request-documents - Request missing documents alert
  async requestMissingDocuments(req, res, next) {
    try {
      const { id } = req.params;
      const operatorUser = req.user ? `${req.user.name || 'HR'} (${req.user.role || 'HR'})` : 'HR_OPERATOR';
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      const result = await hrService.requestMissingDocuments(
        id,
        operatorUser,
        clientIp,
        userAgent
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/hr/enrollments/requests/:id/send-reminder - Dispatches email reminders
  async sendReminder(req, res, next) {
    try {
      const { id } = req.params;
      const operatorUser = req.user ? `${req.user.name || 'HR'} (${req.user.role || 'HR'})` : 'HR_OPERATOR';
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      const result = await hrService.sendReminder(
        id,
        operatorUser,
        clientIp,
        userAgent
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/hr/enrollments/document-summary - Fetch summary of document statistics
  async getDocumentStatsSummary(req, res, next) {
    try {
      const result = await hrService.getDocumentStatsSummary();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new HRController();
