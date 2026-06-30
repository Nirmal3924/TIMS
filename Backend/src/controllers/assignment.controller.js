const path = require('path');
const fs = require('fs');
const assignmentService = require('../services/assignment.service');
const AppError = require('../utils/AppError');
const { AssignmentFile, SubmissionFile } = require('../models');

class AssignmentController {
  async createAssignment(req, res, next) {
    try {
      const result = await assignmentService.createAssignment(req.user, req.body, req.files);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async listAssignments(req, res, next) {
    try {
      const result = await assignmentService.listAssignments(req.user, req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getAssignment(req, res, next) {
    try {
      const result = await assignmentService.getAssignment(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateAssignment(req, res, next) {
    try {
      const result = await assignmentService.updateAssignment(req.user, req.params.id, req.body, req.files);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteAssignment(req, res, next) {
    try {
      const result = await assignmentService.deleteAssignment(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async publishAssignment(req, res, next) {
    try {
      const result = await assignmentService.publishAssignment(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async unpublishAssignment(req, res, next) {
    try {
      const result = await assignmentService.unpublishAssignment(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async submitAssignment(req, res, next) {
    try {
      const result = await assignmentService.submitAssignment(req.user, req.params.id, req.body, req.files);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getStudentAssignments(req, res, next) {
    try {
      const result = await assignmentService.getStudentAssignments(req.user, req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getStudentAssignment(req, res, next) {
    try {
      const result = await assignmentService.getStudentAssignment(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateSubmission(req, res, next) {
    try {
      const result = await assignmentService.updateSubmission(req.user, req.params.id, req.body, req.files);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteSubmission(req, res, next) {
    try {
      const result = await assignmentService.deleteSubmission(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getSubmissions(req, res, next) {
    try {
      const result = await assignmentService.getSubmissions(req.user, req.params.id, req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getSubmissionDetail(req, res, next) {
    try {
      const result = await assignmentService.getSubmissionDetail(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async evaluateSubmission(req, res, next) {
    try {
      const result = await assignmentService.evaluateSubmission(req.user, req.params.id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async reEvaluateSubmission(req, res, next) {
    try {
      const result = await assignmentService.reEvaluateSubmission(req.user, req.params.id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getAnalytics(req, res, next) {
    try {
      const result = await assignmentService.getAssignmentAnalytics(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async downloadFile(req, res, next) {
    try {
      const { fileId } = req.params;
      
      // Look up in AssignmentFiles or SubmissionFiles
      let fileRecord = await AssignmentFile.findByPk(fileId);
      if (!fileRecord) {
        fileRecord = await SubmissionFile.findByPk(fileId);
      }

      if (!fileRecord) {
        return next(new AppError('File not found', 404));
      }

      const filePath = path.join(__dirname, '../../', fileRecord.fileUrl);
      if (!fs.existsSync(filePath)) {
        return next(new AppError('Physical file not found on disk', 404));
      }

      res.download(filePath, fileRecord.fileName);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AssignmentController();
