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
            students: true,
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
}

module.exports = new TrainerRepository();