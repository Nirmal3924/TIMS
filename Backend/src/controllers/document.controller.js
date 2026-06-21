const documentService = require('../services/document.service');
const AppError = require('../utils/AppError');
const fs = require('fs');
const path = require('path');
const {
  uploadDocumentSchema,
  verifyDocumentSchema,
  rejectDocumentSchema,
  requestReuploadSchema,
} = require('../validations/document.validation');

class DocumentController {
  // POST /api/v1/documents/upload
  async uploadDocument(req, res, next) {
    try {
      const parsed = uploadDocumentSchema.parse(req.body);
      const result = await documentService.uploadDocument(req.file, parsed.documentType, req.user);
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

  // POST /api/v1/documents/reupload/:id
  async reuploadDocument(req, res, next) {
    try {
      const { id } = req.params;
      const result = await documentService.reuploadDocument(id, req.file, req.user);
      res.status(200).json(result);
    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      next(error);
    }
  }

  // PATCH /api/v1/documents/:id/verify
  async verifyDocument(req, res, next) {
    try {
      const { id } = req.params;
      const parsed = verifyDocumentSchema.parse(req.body);
      const result = await documentService.verifyDocument(id, parsed.remarks, req.user);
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

  // PATCH /api/v1/documents/:id/reject
  async rejectDocument(req, res, next) {
    try {
      const { id } = req.params;
      const parsed = rejectDocumentSchema.parse(req.body);
      const result = await documentService.rejectDocument(id, parsed.remarks, req.user);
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

  // PATCH /api/v1/documents/:id/request-reupload
  async requestReupload(req, res, next) {
    try {
      const { id } = req.params;
      const parsed = requestReuploadSchema.parse(req.body);
      const result = await documentService.requestReupload(id, parsed.remarks, req.user);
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

  // GET /api/v1/documents/:id
  async getDocumentById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await documentService.getDocumentById(id, req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/documents
  async getAllDocuments(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        status = '',
        documentType = '',
        userType = '',
        userId = '',
      } = req.query;

      const result = await documentService.getAllDocuments(
        {
          page: parseInt(page),
          limit: parseInt(limit),
          search,
          status,
          documentType,
          userType,
          userId,
        },
        req.user
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/documents/:id/history
  async getDocumentHistory(req, res, next) {
    try {
      const { id } = req.params;
      const result = await documentService.getDocumentHistory(id, req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/documents/stats
  async getStats(req, res, next) {
    try {
      const result = await documentService.getStats(req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/documents/:id/download
  async downloadDocument(req, res, next) {
    try {
      const { id } = req.params;
      const result = await documentService.getDocumentById(id, req.user);
      const document = result.data;

      const filePath = path.join(__dirname, '../..', document.fileUrl);

      if (!fs.existsSync(filePath)) {
        throw new AppError('File not found on server storage', 404);
      }

      res.download(filePath, document.fileName);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DocumentController();
