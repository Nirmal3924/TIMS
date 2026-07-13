const { Op } = require('sequelize');
const { Trainer, Enrollment, Feedback, Student, Course, Batch, AuditLog, sequelize } = require('../models');

class HRRepository {
  // 1. Get Aggregated Metrics for HR Dashboard
  async getHRDashboardSummary() {
    const totalTrainers = await Trainer.count();
    const activeTrainers = await Trainer.count({ where: { status: 'Active' } });
    
    const totalEnrollments = await Enrollment.count();
    const activeEnrollments = await Enrollment.count({ where: { status: 'Active' } });
    const completedEnrollments = await Enrollment.count({ where: { status: 'Completed' } });

    const totalFeedbacks = await Feedback.count();
    const feedbackResult = await Feedback.findOne({
      attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'avgRating']],
      raw: true
    });
    const avgRating = feedbackResult ? parseFloat(feedbackResult.avgRating) || 0 : 0;

    return {
      trainers: { total: totalTrainers, active: activeTrainers },
      enrollments: { total: totalEnrollments, active: activeEnrollments, completed: completedEnrollments },
      feedbacks: { total: totalFeedbacks, averageRating: Number(avgRating.toFixed(2)) }
    };
  }

  // 2. Trainer Schema Access Methods
  async findAllTrainers(filters = {}) {
    const { search, specialization, status } = filters;
    const where = {};

    if (status && status !== 'All') {
      where.status = status;
    }
    if (specialization && specialization !== 'All') {
      where.specialization = specialization;
    }
    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { fullName: { [Op.iLike]: searchLike } },
        { email: { [Op.iLike]: searchLike } },
        { trainerId: { [Op.iLike]: searchLike } }
      ];
    }

    const trainers = await Trainer.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });
    return trainers.map(t => t.get({ plain: true }));
  }

  // 3. Enrollment Audit & Clearance Methods
  async findAllEnrollments(filters = {}) {
    const { search, status, progressThreshold } = filters;
    const where = {};
    const studentWhere = {};

    if (status && status !== 'All') {
      where.status = status;
    }
    if (progressThreshold === 'Completed') {
      where.progress = 100.0;
    } else if (progressThreshold === 'InProgress') {
      where.progress = { [Op.lt]: 100.0 };
    }

    if (search) {
      studentWhere.fullName = { [Op.iLike]: `%${search}%` };
    }

    const enrollments = await Enrollment.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          where: Object.keys(studentWhere).length ? studentWhere : undefined,
          required: Object.keys(studentWhere).length > 0,
          attributes: ['fullName', 'email', 'studentId']
        },
        {
          model: Course,
          as: 'course',
          attributes: ['name']
        },
        {
          model: Batch,
          as: 'batch',
          attributes: ['batchCode']
        },
        {
          model: Trainer,
          as: 'trainer',
          attributes: ['fullName']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return enrollments.map(e => e.get({ plain: true }));
  }

  // 4. Update Enrollment Clearance Details
  async updateEnrollmentStatus(id, updateData) {
    const enrollment = await Enrollment.findByPk(id);
    if (!enrollment) return null;
    await enrollment.update(updateData);
    const refreshed = await Enrollment.findByPk(id, {
      include: [
        { model: Student, as: 'student' },
        { model: Course, as: 'course' }
      ]
    });
    return refreshed.get({ plain: true });
  }

  // 5. Feedback Management Queries
  async findAllFeedbacks(filters = {}) {
    const { search, minRating } = filters;
    const where = {};
    const trainerWhere = {};

    if (minRating && minRating !== 'All') {
      const min = Number(minRating);
      where.rating = {
        [Op.gte]: min,
        [Op.lt]: min + 1
      };
    }

    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { title: { [Op.iLike]: searchLike } },
        { comment: { [Op.iLike]: searchLike } }
      ];
      trainerWhere.fullName = { [Op.iLike]: searchLike };
    }

    const include = [
      {
        model: Student,
        as: 'student',
        attributes: ['fullName', 'email']
      },
      {
        model: Trainer,
        as: 'trainer',
        where: Object.keys(trainerWhere).length ? trainerWhere : undefined,
        required: false, // If search is active, we can match EITHER feedback or trainer.
        attributes: ['fullName']
      },
      {
        model: Course,
        as: 'course',
        attributes: ['name']
      }
    ];

    const feedbacks = await Feedback.findAll({
      where,
      include,
      order: [['createdAt', 'DESC']]
    });
    return feedbacks.map(f => f.get({ plain: true }));
  }

  // 6. Reply to Feedback
  async replyToFeedback(id, responseText) {
    const feedback = await Feedback.findByPk(id);
    if (!feedback) return null;
    const updated = await feedback.update({
      response: responseText,
      isRead: true,
      respondedAt: new Date()
    });
    return updated.get({ plain: true });
  }

  // 7. System Audit Log Entries
  async createAuditLog(logData) {
    const log = await AuditLog.create({
      userId: logData.userId,
      action: logData.action,
      entityType: logData.entityType,
      entityId: logData.entityId,
      changes: JSON.stringify(logData.changes),
      ipAddress: logData.ipAddress,
      userAgent: logData.userAgent,
      createdAt: new Date()
    });
    return log.get({ plain: true });
  }

  // 8. Fetch Audit Logs
  async findAuditLogs(filters = {}) {
    const { search, action } = filters;
    const where = {};

    if (action && action !== 'All') {
      where.action = action;
    }

    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { entityType: { [Op.iLike]: searchLike } },
        { userId: { [Op.iLike]: searchLike } }
      ];
    }

    const logs = await AuditLog.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: 100
    });
    return logs.map(l => l.get({ plain: true }));
  }
}

module.exports = new HRRepository();
