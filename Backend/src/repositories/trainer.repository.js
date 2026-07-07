const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class TrainerRepository {
  // Get trainer's batches for attendance sheets dropdown matrix
  async getTrainerBatches(trainerId) {
    return prisma.batch.findMany({
      where: {
        trainerId: trainerId,
      },
      include: {
        course: true,
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Evaluate project
  async evaluateProject(projectId, evaluationData) {
    const { score, feedback, status, evaluatedBy } = evaluationData;

    return prisma.project.update({
      where: {
        id: projectId,
      },
      data: {
        score: score,
        feedback: feedback,
        status: status,
        evaluatedBy: evaluatedBy,
        evaluatedAt: new Date(),
      },
      include: {
        student: true,
      },
    });
  }

  // Get project by ID
  async getProjectById(projectId) {
    return prisma.project.findUnique({
      where: {
        id: projectId,
      },
      include: {
        student: true,
      },
    });
  }

  // Get trainer's projects for evaluation
  async getTrainerProjects(trainerId, status) {
    const where = {
      student: {
        batch: {
          trainerId: trainerId,
        },
      },
    };

    if (status && status !== 'All') {
      where.status = status;
    }

    return prisma.project.findMany({
      where,
      include: {
        student: true,
        batch: true,
        course: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ============================================
  // TRAINER CRUD OPERATIONS
  // ============================================

  async getTotalCount() {
    return prisma.trainer.count();
  }

  async existsByEmail(email) {
    const count = await prisma.trainer.count({ where: { email } });
    return count > 0;
  }

  async existsByTrainerId(trainerId) {
    const count = await prisma.trainer.count({ where: { trainerId } });
    return count > 0;
  }

  async getNextTrainerId() {
    const count = await this.getTotalCount();
    return `TRN${String(count + 1).padStart(3, '0')}`;
  }

  async getAllTrainers() {
    return prisma.trainer.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        batches: { include: { course: true } }
      }
    });
  }

  async getTrainerById(id) {
    return prisma.trainer.findUnique({
      where: { id },
      include: {
        batches: { include: { course: true } }
      }
    });
  }

  async createTrainer(data) {
    const trainerId = await this.getNextTrainerId();
    return prisma.trainer.create({
      data: {
        ...data,
        trainerId,
        joiningDate: data.joiningDate || new Date(),
        status: data.status || 'Active',
      }
    });
  }

  async updateTrainer(id, data) {
    return prisma.trainer.update({
      where: { id },
      data,
    });
  }

  async deleteTrainer(id) {
    return prisma.trainer.delete({
      where: { id },
    });
  }
}

module.exports = new TrainerRepository();