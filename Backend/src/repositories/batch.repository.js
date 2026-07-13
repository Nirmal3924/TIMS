const { Op } = require('sequelize');
const { sequelize, Batch, Course, Trainer, Enrollment, Attendance, Assignment, Submission, Student } = require('../models');

class BatchRepository {
  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all batches with pagination and filters
  async getAllBatches(page = 1, limit = 10, search = '', status = '', courseId = '', user = null) {
    const offset = (page - 1) * limit;
    const where = {};
    const enrollmentWhere = {};
    let requireEnrollmentJoin = false;
    
    // Search across multiple fields
    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { batchCode: { [Op.iLike]: searchLike } },
        { timing: { [Op.iLike]: searchLike } },
        { roomNumber: { [Op.iLike]: searchLike } },
        { name: { [Op.iLike]: searchLike } },
      ];
    }
    
    // Filter by status
    if (status && status !== 'All') {
      where.status = status;
    }

    // Filter by course
    if (courseId) {
      where.courseId = courseId;
    }

    // Role-based filtering
    if (user) {
      if (user.role === 'TRAINER') {
        let trainerId = user.trainerProfileId;
        if (!trainerId) {
          const trainer = await Trainer.findOne({ where: { userId: user.id } });
          trainerId = trainer?.id || null;
        }
        if (trainerId) {
          const assignedCount = await Batch.count({ where: { trainerId } });
          if (assignedCount > 0) {
            where.trainerId = trainerId;
          }
        }
      } else if (user.role === 'STUDENT') {
        enrollmentWhere.studentId = user.studentProfileId;
        requireEnrollmentJoin = true;
      }
    }
    
    const include = [
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code', 'duration']
      },
      {
        model: Trainer,
        as: 'trainer',
        attributes: ['id', 'fullName', 'specialization', 'photo']
      }
    ];

    if (requireEnrollmentJoin) {
      include.push({
        model: Enrollment,
        as: 'enrollments',
        where: enrollmentWhere,
        required: true,
        attributes: []
      });
    }

    const { rows: batches, count: total } = await Batch.findAndCountAll({
      where,
      limit,
      offset,
      order: [['startDate', 'DESC']],
      include,
      distinct: true
    });
    
    // Process counts manually to avoid Sequelize complex group-by count problems
    const formattedBatches = await Promise.all(batches.map(async (b) => {
      const plain = b.get({ plain: true });
      const [attendancesCount, enrollmentsCount, assignmentsCount] = await Promise.all([
        Attendance.count({ where: { batchId: b.id } }),
        Enrollment.count({ where: { batchId: b.id } }),
        Assignment.count({ where: { batchId: b.id } })
      ]);
      plain._count = {
        attendances: attendancesCount,
        enrollments: enrollmentsCount,
        assignments: assignmentsCount
      };
      return plain;
    }));
    
    return {
      batches: formattedBatches,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get batch by ID with full details
  async getBatchById(id) {
    const batch = await Batch.findByPk(id, {
      include: [
        { model: Course, as: 'course' },
        { model: Trainer, as: 'trainer' },
        {
          model: Attendance,
          as: 'attendances',
          limit: 10,
          order: [['date', 'DESC']],
          include: [
            {
              model: Student,
              as: 'student',
              attributes: ['id', 'fullName', 'studentId', 'photo']
            }
          ]
        },
        {
          model: Enrollment,
          as: 'enrollments',
          include: [
            {
              model: Student,
              as: 'student',
              attributes: ['id', 'fullName', 'studentId', 'email', 'phone', 'photo']
            }
          ]
        },
        {
          model: Assignment,
          as: 'assignments',
          order: [['dueDate', 'DESC']],
          include: [
            {
              model: Trainer,
              as: 'trainer',
              attributes: ['id', 'fullName']
            }
          ]
        }
      ]
    });

    if (!batch) return null;
    const plain = batch.get({ plain: true });
    
    // Add submissions count for assignments
    if (plain.assignments) {
      for (let i = 0; i < plain.assignments.length; i++) {
        const count = await Submission.count({ where: { assignmentId: plain.assignments[i].id } });
        plain.assignments[i]._count = { submissions: count };
      }
    }
    return plain;
  }

  // Get batch by batch code
  async getBatchByCode(batchCode) {
    const batch = await Batch.findOne({
      where: { batchCode },
      include: [
        { model: Course, as: 'course' },
        { model: Trainer, as: 'trainer' }
      ]
    });

    if (!batch) return null;
    const plain = batch.get({ plain: true });

    const [attendancesCount, enrollmentsCount, assignmentsCount] = await Promise.all([
      Attendance.count({ where: { batchId: batch.id } }),
      Enrollment.count({ where: { batchId: batch.id } }),
      Assignment.count({ where: { batchId: batch.id } })
    ]);

    plain._count = {
      attendances: attendancesCount,
      enrollments: enrollmentsCount,
      assignments: assignmentsCount
    };

    return plain;
  }

  // Get active batches
  async getActiveBatches() {
    const batches = await Batch.findAll({
      where: { status: 'Active' },
      order: [['startDate', 'ASC']],
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['name', 'code']
        },
        {
          model: Trainer,
          as: 'trainer',
          attributes: ['fullName', 'specialization']
        }
      ]
    });
    return batches.map(b => b.get({ plain: true }));
  }

  // Get batches by course
  async getBatchesByCourse(courseId) {
    const batches = await Batch.findAll({
      where: { courseId },
      order: [['startDate', 'DESC']],
      include: [
        {
          model: Trainer,
          as: 'trainer',
          attributes: ['fullName', 'specialization']
        }
      ]
    });

    return await Promise.all(batches.map(async (b) => {
      const plain = b.get({ plain: true });
      const count = await Enrollment.count({ where: { batchId: b.id } });
      plain._count = { enrollments: count };
      return plain;
    }));
  }

  // Get batches by trainer
  async getBatchesByTrainer(trainerId) {
    let resolvedTrainerId = trainerId;
    const trainer = await Trainer.findOne({
      where: {
        [Op.or]: [
          { id: trainerId },
          { userId: trainerId }
        ]
      }
    });
    if (trainer) {
      resolvedTrainerId = trainer.id;
    }

    const batches = await Batch.findAll({
      where: { trainerId: resolvedTrainerId },
      order: [['startDate', 'DESC']],
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['name', 'code']
        }
      ]
    });

    return await Promise.all(batches.map(async (b) => {
      const plain = b.get({ plain: true });
      const count = await Enrollment.count({ where: { batchId: b.id } });
      plain._count = { enrollments: count };
      return plain;
    }));
  }

  // Get batches by date range
  async getBatchesByDateRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const batches = await Batch.findAll({
      where: {
        [Op.or]: [
          {
            startDate: {
              [Op.gte]: start,
              [Op.lte]: end
            }
          },
          {
            endDate: {
              [Op.gte]: start,
              [Op.lte]: end
            }
          }
        ]
      },
      order: [['startDate', 'ASC']],
      include: [
        { model: Course, as: 'course' },
        { model: Trainer, as: 'trainer' }
      ]
    });
    return batches.map(b => b.get({ plain: true }));
  }

  // Get batches with available seats
  async getBatchesWithAvailableSeats() {
    const batches = await Batch.findAll({
      where: {
        status: 'Active',
        currentStudents: {
          [Op.lt]: sequelize.col('max_students')
        }
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['name', 'code']
        },
        {
          model: Trainer,
          as: 'trainer',
          attributes: ['fullName']
        }
      ],
      order: [['startDate', 'ASC']]
    });
    return batches.map(b => b.get({ plain: true }));
  }

  // Get upcoming batches
  async getUpcomingBatches(days = 30) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    const batches = await Batch.findAll({
      where: {
        startDate: {
          [Op.gte]: new Date(),
          [Op.lte]: futureDate
        },
        status: 'Active'
      },
      include: [
        { model: Course, as: 'course' },
        { model: Trainer, as: 'trainer' }
      ],
      order: [['startDate', 'ASC']]
    });
    return batches.map(b => b.get({ plain: true }));
  }

  // Get ongoing batches
  async getOngoingBatches() {
    const today = new Date();

    const batches = await Batch.findAll({
      where: {
        status: 'Active',
        startDate: { [Op.lte]: today },
        endDate: { [Op.gte]: today }
      },
      include: [
        { model: Course, as: 'course' },
        { model: Trainer, as: 'trainer' }
      ],
      order: [['startDate', 'ASC']]
    });

    return await Promise.all(batches.map(async (b) => {
      const plain = b.get({ plain: true });
      const count = await Enrollment.count({ where: { batchId: b.id } });
      plain._count = { enrollments: count };
      return plain;
    }));
  }

  // Get completed batches
  async getCompletedBatches() {
    const batches = await Batch.findAll({
      where: {
        [Op.or]: [
          { status: 'Completed' },
          { endDate: { [Op.lt]: new Date() } }
        ]
      },
      order: [['endDate', 'DESC']],
      include: [
        { model: Course, as: 'course' },
        { model: Trainer, as: 'trainer' }
      ]
    });

    return await Promise.all(batches.map(async (b) => {
      const plain = b.get({ plain: true });
      const count = await Enrollment.count({ where: { batchId: b.id } });
      plain._count = { enrollments: count };
      return plain;
    }));
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new batch
  async createBatch(data) {
    const batch = await Batch.create({
      ...data,
      status: data.status || 'Active',
      currentStudents: data.currentStudents || 0
    });
    return batch.get({ plain: true });
  }

  // Bulk create batches
  async bulkCreateBatches(batchesData) {
    const data = batchesData.map(batch => ({
      ...batch,
      status: batch.status || 'Active',
      currentStudents: batch.currentStudents || 0
    }));
    return await Batch.bulkCreate(data, { ignoreDuplicates: true });
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update batch
  async updateBatch(id, data) {
    const batch = await Batch.findByPk(id);
    if (!batch) return null;
    const updated = await batch.update(data);
    return updated.get({ plain: true });
  }

  // Update batch status
  async updateBatchStatus(id, status) {
    const batch = await Batch.findByPk(id);
    if (!batch) return null;
    const updated = await batch.update({ status });
    return updated.get({ plain: true });
  }

  // Update batch trainer
  async updateBatchTrainer(id, trainerId) {
    const batch = await Batch.findByPk(id);
    if (!batch) return null;
    const updated = await batch.update({ trainerId });
    return updated.get({ plain: true });
  }

  // Increment current students count
  async incrementStudentCount(id, count = 1) {
    const batch = await Batch.findByPk(id);
    if (!batch) return null;
    const updated = await batch.increment('currentStudents', { by: count });
    await batch.reload();
    return batch.get({ plain: true });
  }

  // Decrement current students count
  async decrementStudentCount(id, count = 1) {
    const batch = await Batch.findByPk(id);
    if (!batch) return null;
    const updated = await batch.decrement('currentStudents', { by: count });
    await batch.reload();
    return batch.get({ plain: true });
  }

  // Bulk update batch status
  async bulkUpdateStatus(ids, status) {
    const [count] = await Batch.update(
      { status },
      { where: { id: { [Op.in]: ids } } }
    );
    return { count };
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete batch
  async deleteBatch(id) {
    const batch = await Batch.findByPk(id);
    if (!batch) return null;
    const data = batch.get({ plain: true });
    await batch.destroy();
    return data;
  }

  // Bulk delete batches
  async bulkDeleteBatches(ids) {
    const count = await Batch.destroy({
      where: { id: { [Op.in]: ids } }
    });
    return { count };
  }

  // Soft delete batch (set status to Cancelled)
  async softDeleteBatch(id) {
    const batch = await Batch.findByPk(id);
    if (!batch) return null;
    const updated = await batch.update({ status: 'Cancelled' });
    return updated.get({ plain: true });
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get batch statistics
  async getBatchStats() {
    const [total, active, completed, cancelled] = await Promise.all([
      Batch.count(),
      Batch.count({ where: { status: 'Active' } }),
      Batch.count({ where: { status: 'Completed' } }),
      Batch.count({ where: { status: 'Cancelled' } }),
    ]);

    const totalStudents = await Batch.sum('currentStudents') || 0;

    return {
      total,
      active,
      completed,
      cancelled,
      totalStudents,
    };
  }

  // Get batches count by course
  async getBatchesByCourseStats() {
    const stats = await Batch.findAll({
      attributes: [
        'courseId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'batchCount'],
        [sequelize.fn('SUM', sequelize.col('current_students')), 'totalStudents'],
      ],
      where: { status: 'Active' },
      group: ['courseId']
    });

    const courseIds = stats.map(s => s.courseId);
    const courses = await Course.findAll({
      where: { id: { [Op.in]: courseIds } },
      attributes: ['id', 'name', 'code']
    });

    return stats.map(stat => {
      const course = courses.find(c => c.id === stat.courseId);
      return {
        courseId: stat.courseId,
        courseName: course?.name || 'Unknown',
        courseCode: course?.code || 'N/A',
        batchCount: parseInt(stat.getDataValue('batchCount') || 0, 10),
        totalStudents: parseInt(stat.getDataValue('totalStudents') || 0, 10)
      };
    });
  }

  // Get enrollment trend for batches
  async getEnrollmentTrend(months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const batches = await Batch.findAll({
      attributes: ['startDate', 'currentStudents'],
      where: {
        startDate: { [Op.gte]: startDate }
      },
      order: [['startDate', 'ASC']]
    });

    const trend = {};
    batches.forEach(batch => {
      const date = new Date(batch.startDate);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      trend[key] = (trend[key] || 0) + batch.currentStudents;
    });

    return trend;
  }

  // Get average students per batch
  async getAverageStudentsPerBatch() {
    const averageResult = await Batch.findOne({
      attributes: [[sequelize.fn('AVG', sequelize.col('currentStudents')), 'avgStudents']],
      where: { status: 'Active' },
      raw: true
    });
    const average = averageResult ? parseFloat(averageResult.avgStudents) || 0 : 0;
    return average;
  }

  // Get batch capacity utilization
  async getCapacityUtilization() {
    const batches = await Batch.findAll({
      where: { status: 'Active' },
      attributes: ['maxStudents', 'currentStudents']
    });

    if (batches.length === 0) return 0;

    const totalCapacity = batches.reduce((sum, b) => sum + b.maxStudents, 0);
    const totalEnrolled = batches.reduce((sum, b) => sum + b.currentStudents, 0);

    return (totalEnrolled / totalCapacity) * 100;
  }

  // Get total batches count
  async getTotalCount() {
    return await Batch.count();
  }

  // Get count by status
  async getCountByStatus(status) {
    return await Batch.count({ where: { status } });
  }

  // ============================================
  // SEARCH & FILTER
  // ============================================

  // Advanced search with multiple criteria
  async advancedSearch(filters) {
    const { search, status, courseId, trainerId, dateFrom, dateTo, hasAvailableSeats } = filters;
    const where = {};

    // Text search
    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { batchCode: { [Op.iLike]: searchLike } },
        { timing: { [Op.iLike]: searchLike } },
        { roomNumber: { [Op.iLike]: searchLike } },
      ];
    }

    // Exact filters
    if (status && status !== 'All') where.status = status;
    if (courseId) where.courseId = courseId;
    if (trainerId) where.trainerId = trainerId;

    // Date range
    if (dateFrom || dateTo) {
      where.startDate = {};
      if (dateFrom) where.startDate[Op.gte] = new Date(dateFrom);
      if (dateTo) where.startDate[Op.lte] = new Date(dateTo);
    }

    // Available seats filter
    if (hasAvailableSeats) {
      where.currentStudents = {
        [Op.lt]: sequelize.col('max_students')
      };
    }

    const batches = await Batch.findAll({
      where,
      order: [['startDate', 'desc']],
      include: [
        { model: Course, as: 'course' },
        { model: Trainer, as: 'trainer' }
      ]
    });
    return batches.map(b => b.get({ plain: true }));
  }

  // Check if batch code exists
  async existsByCode(batchCode) {
    const count = await Batch.count({ where: { batchCode } });
    return count > 0;
  }

  // Get next batch code
  async getNextBatchCode() {
    const count = await this.getTotalCount();
    const year = new Date().getFullYear();
    return `BATCH-${year}-${String(count + 1).padStart(3, '0')}`;
  }

  // Check if batch is full
  async isBatchFull(id) {
    const batch = await Batch.findByPk(id, {
      attributes: ['maxStudents', 'currentStudents']
    });
    if (!batch) return true;
    return batch.currentStudents >= batch.maxStudents;
  }

  // Get available seats in batch
  async getAvailableSeats(id) {
    const batch = await Batch.findByPk(id, {
      attributes: ['maxStudents', 'currentStudents']
    });
    if (!batch) return 0;
    return batch.maxStudents - batch.currentStudents;
  }
}

module.exports = new BatchRepository();
