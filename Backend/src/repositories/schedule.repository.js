const { 
  Schedule, 
  ScheduleAttendance, 
  SessionNote, 
  ScheduleHistory,
  Batch,
  Course,
  Trainer,
  Student,
  Enrollment
} = require('../models');
const { Op } = require('sequelize');

class ScheduleRepository {
  // Check scheduling overlap for a trainer
  async checkOverlap(trainerId, startTime, endTime, excludeScheduleId = null) {
    const whereClause = {
      trainerId,
      status: 'Scheduled',
      [Op.or]: [
        {
          startTime: {
            [Op.lt]: new Date(endTime)
          },
          endTime: {
            [Op.gt]: new Date(startTime)
          }
        }
      ]
    };

    if (excludeScheduleId) {
      whereClause.id = { [Op.ne]: excludeScheduleId };
    }

    const count = await Schedule.count({ where: whereClause });
    return count > 0;
  }

  // Schedule CRUD operations
  async createSchedule(data, transaction) {
    return Schedule.create(data, { transaction });
  }

  async findScheduleById(id, options = {}) {
    return Schedule.findByPk(id, {
      include: [
        { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
        { model: Trainer, as: 'trainer', attributes: ['id', 'fullName'] },
        { model: SessionNote, as: 'notes' },
        { model: ScheduleHistory, as: 'histories', order: [['changedAt', 'DESC']] }
      ],
      ...options
    });
  }

  async findAllTrainerSchedules(trainerId, startDate, endDate) {
    const whereClause = { trainerId };
    
    if (startDate && endDate) {
      whereClause.startTime = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    return Schedule.findAll({
      where: whereClause,
      include: [
        { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'code'] }
      ],
      order: [['startTime', 'ASC']]
    });
  }

  async updateSchedule(id, data, transaction) {
    await Schedule.update(data, { where: { id }, transaction });
    return this.findScheduleById(id, { transaction });
  }

  // Attendance queries
  async createOrUpdateAttendance(data, transaction) {
    const existing = await ScheduleAttendance.findOne({
      where: { scheduleId: data.scheduleId, studentId: data.studentId },
      transaction
    });

    if (existing) {
      await ScheduleAttendance.update(data, { where: { id: existing.id }, transaction });
      return ScheduleAttendance.findByPk(existing.id, { transaction });
    } else {
      return ScheduleAttendance.create(data, { transaction });
    }
  }

  async findAttendanceBySchedule(scheduleId) {
    return ScheduleAttendance.findAll({
      where: { scheduleId },
      include: [
        { model: Student, as: 'student', attributes: ['id', 'fullName', 'studentId'] }
      ],
      order: [['student', 'fullName', 'ASC']]
    });
  }

  // Notes queries
  async saveSessionNote(data, transaction) {
    const existing = await SessionNote.findOne({
      where: { scheduleId: data.scheduleId },
      transaction
    });

    if (existing) {
      await SessionNote.update(data, { where: { id: existing.id }, transaction });
      return SessionNote.findByPk(existing.id, { transaction });
    } else {
      return SessionNote.create(data, { transaction });
    }
  }

  async findNoteBySchedule(scheduleId) {
    return SessionNote.findOne({ where: { scheduleId } });
  }

  // Audit history
  async createScheduleHistory(historyData, transaction) {
    return ScheduleHistory.create(historyData, { transaction });
  }

  // Summary Metrics
  async getTrainerSummary(trainerId) {
    const totalSessions = await Schedule.count({ where: { trainerId } });
    const completedSessions = await Schedule.count({ where: { trainerId, status: 'Completed' } });
    const cancelledSessions = await Schedule.count({ where: { trainerId, status: 'Cancelled' } });
    
    // Average attendance rate across completed sessions
    const completedSchedules = await Schedule.findAll({
      where: { trainerId, status: 'Completed' },
      attributes: ['id']
    });

    let avgAttendance = 0;
    if (completedSchedules.length > 0) {
      const scheduleIds = completedSchedules.map(s => s.id);
      const totalPresent = await ScheduleAttendance.count({
        where: { scheduleId: { [Op.in]: scheduleIds }, status: 'Present' }
      });
      const totalRecords = await ScheduleAttendance.count({
        where: { scheduleId: { [Op.in]: scheduleIds } }
      });
      
      avgAttendance = totalRecords > 0 ? (totalPresent / totalRecords) * 100 : 0;
    }

    return {
      totalSessions,
      completedSessions,
      cancelledSessions,
      scheduledSessions: totalSessions - completedSessions - cancelledSessions,
      averageAttendanceRate: parseFloat(avgAttendance.toFixed(2))
    };
  }
}

module.exports = new ScheduleRepository();
