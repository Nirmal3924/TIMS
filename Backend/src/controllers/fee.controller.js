const feeService = require('../services/fee.service');
const AppError = require('../utils/AppError');
const {
  feeStructureSchema,
  studentFeeSchema,
  applyDiscountSchema,
  paymentSchema,
  refundRequestSchema,
} = require('../validations/fee.validation');

class FeeController {
  // ============================================
  // FEE STRUCTURE ENDPOINTS
  // ============================================
  async createStructure(req, res, next) {
    try {
      const parsed = feeStructureSchema.parse(req.body);
      const result = await feeService.createStructure(parsed);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      if (error.name === 'ZodError') {
        return next(new AppError(error.errors[0]?.message || 'Validation failed', 400));
      }
      next(error);
    }
  }

  async getStructureByCourseId(req, res, next) {
    try {
      const { courseId } = req.params;
      const result = await feeService.getStructureByCourseId(courseId);
      if (!result) {
        throw new AppError('Fee structure not found for this course', 404);
      }
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getAllStructures(req, res, next) {
    try {
      const result = await feeService.getAllStructures();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateStructure(req, res, next) {
    try {
      const { id } = req.params;
      const result = await feeService.updateStructure(id, req.body);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteStructure(req, res, next) {
    try {
      const { id } = req.params;
      await feeService.deleteStructure(id);
      res.status(200).json({ success: true, message: 'Structure deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // STUDENT FEE ENDPOINTS
  // ============================================
  async createStudentFee(req, res, next) {
    try {
      const parsed = studentFeeSchema.parse(req.body);
      const result = await feeService.createStudentFee(parsed);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      if (error.name === 'ZodError') {
        return next(new AppError(error.errors[0]?.message || 'Validation failed', 400));
      }
      next(error);
    }
  }

  async applyDiscount(req, res, next) {
    try {
      const { id } = req.params;
      const parsed = applyDiscountSchema.parse(req.body);
      const result = await feeService.applyDiscount(id, parsed);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      if (error.name === 'ZodError') {
        return next(new AppError(error.errors[0]?.message || 'Validation failed', 400));
      }
      next(error);
    }
  }

  async getStudentFeeById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await feeService.getStudentFeeById(id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getStudentFees(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        status = '',
        studentId = '',
        courseId = '',
        batchId = '',
      } = req.query;

      let targetStudentId = studentId;
      if (req.user && req.user.role === 'STUDENT') {
        targetStudentId = req.user.studentProfileId;
      }

      const result = await feeService.getStudentFees({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        status,
        studentId: targetStudentId,
        courseId,
        batchId,
      });

      res.status(200).json({
        success: true,
        data: result.studentFees,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // PAYMENT ENDPOINTS
  // ============================================
  async recordPayment(req, res, next) {
    try {
      const parsed = paymentSchema.parse(req.body);
      const result = await feeService.recordPayment(parsed, req.user);
      res.status(201).json({ success: true, data: result, message: 'Payment recorded successfully' });
    } catch (error) {
      if (error.name === 'ZodError') {
        return next(new AppError(error.errors[0]?.message || 'Validation failed', 400));
      }
      next(error);
    }
  }

  async getPaymentById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await feeService.getPaymentById(id);
      if (!result) {
        throw new AppError('Payment not found', 404);
      }
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getPayments(req, res, next) {
    try {
      const { page = 1, limit = 10, search = '' } = req.query;
      const result = await feeService.getPayments({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
      });
      res.status(200).json({
        success: true,
        data: result.payments,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getPaymentsByStudentId(req, res, next) {
    try {
      const { studentId } = req.params;
      
      let targetStudentId = studentId;
      if (req.user && req.user.role === 'STUDENT') {
        targetStudentId = req.user.studentProfileId;
      }
      
      const result = await feeService.getPaymentsByStudentId(targetStudentId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // REFUND ENDPOINTS
  // ============================================
  async createRefundRequest(req, res, next) {
    try {
      const parsed = refundRequestSchema.parse(req.body);
      const result = await feeService.createRefundRequest(parsed);
      res.status(201).json({ success: true, data: result, message: 'Refund request created' });
    } catch (error) {
      if (error.name === 'ZodError') {
        return next(new AppError(error.errors[0]?.message || 'Validation failed', 400));
      }
      next(error);
    }
  }

  async approveRefund(req, res, next) {
    try {
      const { id } = req.params;
      const result = await feeService.approveRefund(id, req.user);
      res.status(200).json({ success: true, data: result, message: 'Refund approved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async rejectRefund(req, res, next) {
    try {
      const { id } = req.params;
      const result = await feeService.rejectRefund(id, req.user);
      res.status(200).json({ success: true, data: result, message: 'Refund request rejected' });
    } catch (error) {
      next(error);
    }
  }

  async getRefundRequests(req, res, next) {
    try {
      const result = await feeService.getRefundRequests();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // RECEIPT & REPORTS DOWNLOADS
  // ============================================
  async downloadReceipt(req, res, next) {
    try {
      const { id } = req.params;
      
      if (req.user && req.user.role === 'STUDENT') {
        const payment = await feeService.getPaymentById(id);
        if (!payment || payment.studentId !== req.user.studentProfileId) {
          throw new AppError('Access denied. You can only download your own receipts.', 403);
        }
      }

      const pdfBuffer = await feeService.generateReceiptPDF(id);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=receipt-${id}.pdf`);
      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }

  async downloadReport(req, res, next) {
    try {
      const { type = 'all', format = 'csv' } = req.query;
      const buffer = await feeService.generateReport(type, format);

      res.setHeader('Content-Type', format === 'csv' ? 'text/csv' : 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename=report-${type}-${Date.now()}.${format}`);
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  }

  async getFeeStats(req, res, next) {
    try {
      const result = await feeService.getFeeStats();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new FeeController();
