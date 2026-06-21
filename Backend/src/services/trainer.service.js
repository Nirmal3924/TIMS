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

  // ============================================
  // TRAINER CRUD OPERATIONS
  // ============================================

  async getAllTrainers() {
    try {
      const trainers = await trainerRepository.getAllTrainers();
      return {
        success: true,
        data: trainers,
      };
    } catch (error) {
      throw new AppError('Failed to retrieve trainers', 500);
    }
  }

  async getTrainerById(id) {
    const trainer = await trainerRepository.getTrainerById(id);
    if (!trainer) {
      throw new AppError('Trainer not found', 404);
    }
    return {
      success: true,
      data: trainer,
    };
  }

  async createTrainer(data) {
    const emailExists = await trainerRepository.existsByEmail(data.email);
    if (emailExists) {
      throw new AppError('Email address is already registered', 400);
    }
    const trainer = await trainerRepository.createTrainer(data);
    return {
      success: true,
      data: trainer,
      message: 'Trainer registered successfully',
    };
  }

  async updateTrainer(id, data) {
    const trainer = await trainerRepository.getTrainerById(id);
    if (!trainer) {
      throw new AppError('Trainer not found', 404);
    }
    if (data.email && data.email !== trainer.email) {
      const emailExists = await trainerRepository.existsByEmail(data.email);
      if (emailExists) {
        throw new AppError('Email address is already registered by another trainer', 400);
      }
    }

    // Sanitize incoming data to exclude read-only fields
    const updatePayload = { ...data };
    delete updatePayload.id;
    delete updatePayload.trainerId;
    delete updatePayload.createdAt;
    delete updatePayload.updatedAt;
    delete updatePayload.userId;

    const updated = await trainerRepository.updateTrainer(id, updatePayload);
    return {
      success: true,
      data: updated,
      message: 'Trainer updated successfully',
    };
  }

  async deleteTrainer(id) {
    const trainer = await trainerRepository.getTrainerById(id);
    if (!trainer) {
      throw new AppError('Trainer not found', 404);
    }
    await trainerRepository.deleteTrainer(id);
    return {
      success: true,
      message: 'Trainer deleted successfully',
    };
  }
}

module.exports = new TrainerService();