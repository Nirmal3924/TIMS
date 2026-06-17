const trainerRepository = require('../repositories/trainer.repository');
const AppError = require('../utils/AppError');

class TrainerService {
  // Get trainer's batches for attendance sheets dropdown matrix
  async getTrainerBatches(trainerId) {
    try {
      const batches = await trainerRepository.getTrainerBatches(trainerId);
      
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch trainer batches', 500);
    }
  }

  // Evaluate project
  async evaluateProject(projectId, evaluationData) {
    try {
      // Check if project exists
      const existingProject = await trainerRepository.getProjectById(projectId);
      
      if (!existingProject) {
        throw new AppError('Project not found', 404);
      }

      // Validate score if provided
      if (evaluationData.score !== undefined && (evaluationData.score < 0 || evaluationData.score > 100)) {
        throw new AppError('Score must be between 0 and 100', 400);
      }

      const project = await trainerRepository.evaluateProject(projectId, evaluationData);
      
      return {
        success: true,
        data: project,
        message: 'Project evaluated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to evaluate project', 500);
    }
  }

  // Get trainer's projects for evaluation
  async getTrainerProjects(trainerId, status) {
    try {
      const projects = await trainerRepository.getTrainerProjects(trainerId, status);
      
      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch projects', 500);
    }
  }
}

module.exports = new TrainerService();