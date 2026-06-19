const leaveService = require('../services/leave.service');
const AppError = require('../utils/AppError');
const fs = require('fs');
const path = require('path');
const { applyLeaveSchema, reviewLeaveSchema } = require('../validations/leave.validation');

class LeaveController {
  // POST /api/v1/leaves
  async applyLeave(req, res, next) {
    try {
      const parsed = applyLeaveSchema.parse(req.body);
      const result = await leaveService.applyLeave(parsed, req.file, req.user);
      res.status(201).json(result);
    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      if (error.name === 'ZodError') {
        const issues = error.errors || error.issues || [];
        const firstError = issues[0]?.message || 'Validation failed';
        return next(new AppError(firstError, 400));
      }
      next(error);
    }
  }

  // PATCH /api/v1/leaves/:id/review
  async reviewLeave(req, res, next) {
    try {
      const { id } = req.params;
      const parsed = reviewLeaveSchema.parse(req.body);
      const result = await leaveService.reviewLeave(id, parsed, req.user);
      res.status(200).json(result);
    } catch (error) {
      if (error.name === 'ZodError') {
        const issues = error.errors || error.issues || [];
        const firstError = issues[0]?.message || 'Validation failed';
        return next(new AppError(firstError, 400));
      }
      next(error);
    }
  }

  // GET /api/v1/leaves/:id
  async getLeaveRequestById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await leaveService.getLeaveRequestById(id, req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/leaves
  async getLeaveRequests(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        role = '',
        status = '',
        leaveType = '',
        batchId = '',
        startDate = '',
        endDate = '',
      } = req.query;

      const result = await leaveService.getLeaveRequests(
        {
          page: parseInt(page),
          limit: parseInt(limit),
          search,
          role,
          status,
          leaveType,
          batchId,
          startDate,
          endDate,
        },
        req.user
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/leaves/stats
  async getStats(req, res, next) {
    try {
      const result = await leaveService.getStats(req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/leaves/:id/download
  async downloadAttachment(req, res, next) {
    try {
      const { id } = req.params;
      const result = await leaveService.getLeaveRequestById(id, req.user);
      const leave = result.data;

      if (!leave.attachmentUrl) {
        throw new AppError('No attachment uploaded with this request', 404);
      }

      const filePath = path.join(__dirname, '../..', leave.attachmentUrl);

      if (!fs.existsSync(filePath)) {
        throw new AppError('File not found on server storage', 404);
      }

      const fileName = path.basename(filePath);
      res.download(filePath, fileName);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LeaveController();
