const marksService = require('../services/marks.service');

class MarksController {
  // Assessment Methods
  async createAssessment(req, res, next) {
    try {
      const result = await marksService.createAssessment(req.user, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async listAssessments(req, res, next) {
    try {
      const result = await marksService.listAssessments(req.user, req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getAssessment(req, res, next) {
    try {
      const result = await marksService.getAssessment(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateAssessment(req, res, next) {
    try {
      const result = await marksService.updateAssessment(req.user, req.params.id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteAssessment(req, res, next) {
    try {
      const result = await marksService.deleteAssessment(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Marks Entry Methods
  async addMark(req, res, next) {
    try {
      const result = await marksService.addStudentMark(req.user, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async bulkUpload(req, res, next) {
    try {
      const result = await marksService.bulkUploadMarks(req.user, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async listMarks(req, res, next) {
    try {
      const result = await marksService.listMarks(req.user, req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateMark(req, res, next) {
    try {
      const result = await marksService.updateMark(req.user, req.params.id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteMark(req, res, next) {
    try {
      const result = await marksService.deleteMark(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Result publishing
  async publishResult(req, res, next) {
    try {
      const result = await marksService.publishResult(req.user, req.params.assessmentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async unpublishResult(req, res, next) {
    try {
      const result = await marksService.unpublishResult(req.user, req.params.assessmentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Analytics
  async getAnalytics(req, res, next) {
    try {
      const result = await marksService.getAnalytics(req.user, req.params.assessmentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getReport(req, res, next) {
    try {
      const result = await marksService.getReport(req.user, req.params.assessmentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Student results portal
  async getStudentResults(req, res, next) {
    try {
      const result = await marksService.getStudentResults(req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MarksController();
