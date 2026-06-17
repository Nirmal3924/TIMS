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
}

module.exports = new TrainerController();