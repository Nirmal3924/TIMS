const { Op } = require('sequelize');
const { sequelize, Trainer, Batch, Course, Project, Student, Enrollment } = require('../models');

class TrainerRepository {
  // Get trainer's batches for attendance sheets dropdown matrix
  async getTrainerBatches(trainerId) {
    const batches = await Batch.findAll({
      where: { trainerId },
      include: [
        { model: Course, as: 'course' }
      ],
      attributes: {
        include: [
          [
            sequelize.literal(`(
              SELECT COUNT(*)
              FROM enrollments AS e
              WHERE e.batch_id = "Batch".id
            )`),
            'enrollmentsCount'
          ]
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    return batches.map(b => {
      const count = parseInt(b.getDataValue('enrollmentsCount') || 0, 10);
      const plain = b.get({ plain: true });
      plain._count = { enrollments: count };
      return plain;
    });
  }

  // Evaluate project
  async evaluateProject(projectId, evaluationData) {
    const { score, feedback, status, evaluatedBy } = evaluationData;

    const project = await Project.findByPk(projectId);
    if (!project) return null;

    const updated = await project.update({
      marks: score, // Sequelize model maps 'marks' to score
      feedback: feedback,
      status: status,
      evaluatedBy: evaluatedBy,
      evaluatedAt: new Date(),
    });

    const refreshed = await Project.findByPk(projectId, {
      include: [{ model: Student, as: 'student' }]
    });
    return refreshed ? refreshed.get({ plain: true }) : null;
  }

  // Get project by ID
  async getProjectById(projectId) {
    const project = await Project.findOne({
      where: { id: projectId },
      include: [{ model: Student, as: 'student' }]
    });
    return project ? project.get({ plain: true }) : null;
  }

  // Get trainer's projects for evaluation
  async getTrainerProjects(trainerId, status) {
    const batches = await Batch.findAll({ where: { trainerId } });
    const batchCodes = batches.map(b => b.batchCode).filter(Boolean);
    const batchNames = batches.map(b => b.name).filter(Boolean);
    const allBatchIdentifiers = [...new Set([...batchCodes, ...batchNames])];

    const where = {};
    if (status && status !== 'All') {
      where.status = status;
    }

    if (allBatchIdentifiers.length === 0) {
      return [];
    }

    const projects = await Project.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          where: {
            batch: { [Op.in]: allBatchIdentifiers }
          },
          required: true
        },
        { model: Course, as: 'course' }
      ],
      order: [['createdAt', 'DESC']]
    });

    return projects.map(p => p.get({ plain: true }));
  }

  // ============================================
  // TRAINER CRUD OPERATIONS
  // ============================================

  async getTotalCount() {
    return await Trainer.count();
  }

  async existsByEmail(email) {
    const count = await Trainer.count({ where: { email } });
    return count > 0;
  }

  async existsByTrainerId(trainerId) {
    const count = await Trainer.count({ where: { trainerId } });
    return count > 0;
  }

  async getNextTrainerId() {
    const count = await this.getTotalCount();
    return `TRN${String(count + 1).padStart(3, '0')}`;
  }

  async getAllTrainers() {
    const trainers = await Trainer.findAll({
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Batch,
          as: 'batches',
          include: [{ model: Course, as: 'course' }]
        }
      ]
    });
    return trainers.map(t => t.get({ plain: true }));
  }

  async getTrainerById(id) {
    const trainer = await Trainer.findOne({
      where: { id },
      include: [
        {
          model: Batch,
          as: 'batches',
          include: [{ model: Course, as: 'course' }]
        }
      ]
    });
    return trainer ? trainer.get({ plain: true }) : null;
  }

  async createTrainer(data) {
    const trainerId = await this.getNextTrainerId();
    const trainer = await Trainer.create({
      ...data,
      trainerId,
      joiningDate: data.joiningDate || new Date(),
      status: data.status || 'Active',
    });
    return trainer.get({ plain: true });
  }

  async updateTrainer(id, data) {
    const trainer = await Trainer.findByPk(id);
    if (!trainer) return null;
    const updated = await trainer.update(data);
    return updated.get({ plain: true });
  }

  async deleteTrainer(id) {
    const trainer = await Trainer.findByPk(id);
    if (!trainer) return null;
    const data = trainer.get({ plain: true });
    await trainer.destroy();
    return data;
  }
}

module.exports = new TrainerRepository();