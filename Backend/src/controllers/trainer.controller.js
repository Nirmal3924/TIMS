const trainerService = require('../services/trainer.service');
const AppError = require('../utils/AppError');

class TrainerController {
  // GET /api/v1/trainers/batches/:trainerId - Get trainer's batches for attendance sheets dropdown matrix
  async getTrainerBatches(req, res, next) {
    try {
      const { trainerId } = req.params;
      const result = await trainerService.getTrainerBatches(trainerId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/trainers/projects/evaluate - Evaluate a project
  async evaluateProject(req, res, next) {
    try {
      const { projectId, score, feedback, status } = req.body;
      const { id: evaluatedBy } = req.user;

      if (!projectId) {
        throw new AppError('Project ID is required', 400);
      }

      const evaluationData = {
        score,
        feedback,
        status,
        evaluatedBy,
      };

      const result = await trainerService.evaluateProject(projectId, evaluationData);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/trainers/projects - Get trainer's projects for evaluation
  async getTrainerProjects(req, res, next) {
    try {
      const { trainerId } = req.params;
      const { status } = req.query;
      const result = await trainerService.getTrainerProjects(trainerId, status);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // TRAINER CRUD OPERATIONS
  // ============================================

  async getAllTrainers(req, res, next) {
    try {
      const result = await trainerService.getAllTrainers();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTrainerById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await trainerService.getTrainerById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async createTrainer(req, res, next) {
    try {
      const result = await trainerService.createTrainer(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateTrainer(req, res, next) {
    try {
      const { id } = req.params;
      const result = await trainerService.updateTrainer(id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteTrainer(req, res, next) {
    try {
      const { id } = req.params;
      const result = await trainerService.deleteTrainer(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // MY STUDENTS OPERATIONS
  // ============================================

  async getTrainerStudents(req, res, next) {
    try {
      const trainerId = req.params.trainerId === 'me' ? req.user.trainerProfileId : req.params.trainerId;
      const filters = {
        search: req.query.search || '',
        status: req.query.status || '',
        attendanceRange: req.query.attendanceRange || '',
      };
      const result = await trainerService.getTrainerStudents(trainerId, filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTrainerStudentProfile(req, res, next) {
    try {
      const trainerId = req.params.trainerId === 'me' ? req.user.trainerProfileId : req.params.trainerId;
      const { studentId } = req.params;
      const result = await trainerService.getTrainerStudentProfile(trainerId, studentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async addStudentNote(req, res, next) {
    try {
      const trainerId = req.params.trainerId === 'me' ? req.user.trainerProfileId : req.params.trainerId;
      const { studentId } = req.params;
      const { note } = req.body;
      const result = await trainerService.addStudentNote(trainerId, studentId, note);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteStudentNote(req, res, next) {
    try {
      const trainerId = req.params.trainerId === 'me' ? req.user.trainerProfileId : req.params.trainerId;
      const { studentId, noteId } = req.params;
      const result = await trainerService.deleteStudentNote(trainerId, studentId, noteId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async exportStudentReport(req, res, next) {
    try {
      const { studentId, format } = req.params;
      await trainerService.exportStudentReport(studentId, format, res);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // BATCH DETAILS & NOTES FOR TRAINER
  // ============================================

  async getTrainerBatchDetails(req, res, next) {
    try {
      const trainerId = req.params.trainerId === 'me' ? req.user.trainerProfileId : req.params.trainerId;
      const { batchId } = req.params;
      const result = await trainerService.getTrainerBatchDetails(trainerId, batchId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getBatchNotes(req, res, next) {
    try {
      const trainerId = req.params.trainerId === 'me' ? req.user.trainerProfileId : req.params.trainerId;
      const { batchId } = req.params;
      const result = await trainerService.getBatchNotes(trainerId, batchId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async addBatchNote(req, res, next) {
    try {
      const trainerId = req.params.trainerId === 'me' ? req.user.trainerProfileId : req.params.trainerId;
      const { batchId } = req.params;
      const { note } = req.body;
      const result = await trainerService.addBatchNote(trainerId, batchId, note);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteBatchNote(req, res, next) {
    try {
      const trainerId = req.params.trainerId === 'me' ? req.user.trainerProfileId : req.params.trainerId;
      const { batchId, noteId } = req.params;
      const result = await trainerService.deleteBatchNote(trainerId, batchId, noteId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TrainerController();