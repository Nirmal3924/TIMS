const scheduleRepository = require('../repositories/schedule.repository');
const notificationService = require('./notification.service');
const AppError = require('../utils/AppError');
const { sequelize, Batch, Trainer, Student, Enrollment, Schedule, ScheduleAttendance } = require('../models');

class ScheduleService {
  async _resolveTrainerProfileId(userId) {
    const trainer = await Trainer.findOne({ where: { userId } });
    if (!trainer) throw new AppError('Trainer profile not found', 404);
    return trainer.id;
  }

  async _verifyTrainerBatchAccess(trainerProfileId, batchId) {
    const batch = await Batch.findByPk(batchId);
    if (!batch) throw new AppError('Batch not found', 404);
    if (batch.trainerId !== trainerProfileId) {
      throw new AppError('Access denied: You are not assigned to this batch', 403);
    }
    return batch;
  }

  // ============================================
  // SCHEDULE CRUD
  // ============================================

  async createSchedule(user, body) {
    let trainerProfileId = null;
    let courseId = null;

    if (user.role === 'TRAINER') {
      trainerProfileId = await this._resolveTrainerProfileId(user.id);
      const batch = await this._verifyTrainerBatchAccess(trainerProfileId, body.batchId);
      courseId = batch.courseId;
    } else if (user.role === 'ADMIN') {
      const batch = await Batch.findByPk(body.batchId);
      if (!batch) throw new AppError('Batch not found', 404);
      trainerProfileId = batch.trainerId;
      courseId = batch.courseId;
      if (!trainerProfileId) {
        throw new AppError('A trainer must be assigned to this batch first', 400);
      }
    } else {
      throw new AppError('Permission denied', 403);
    }

    // Overlap conflict validation
    const hasConflict = await scheduleRepository.checkOverlap(trainerProfileId, body.startTime, body.endTime);
    if (hasConflict) {
      throw new AppError('Time Conflict: Trainer already has an active session scheduled during this time slot', 400);
    }

    const scheduleData = {
      trainerId: trainerProfileId,
      batchId: body.batchId,
      courseId,
      title: body.title,
      topic: body.topic,
      description: body.description,
      startTime: new Date(body.startTime),
      endTime: new Date(body.endTime),
      type: body.type || 'Offline',
      meetingLink: body.meetingLink,
      status: 'Scheduled'
    };

    const schedule = await scheduleRepository.createSchedule(scheduleData);
    
    // Notify students
    this._notifyBatchStudents(schedule.batchId, 'Class Scheduled', `A new session "${schedule.title}" is scheduled for ${new Date(schedule.startTime).toLocaleString()}.`);

    return { success: true, message: 'Class session scheduled successfully', data: schedule };
  }

  async getTrainerSchedules(user, trainerId, startDate, endDate) {
    let targetTrainerId = trainerId;
    if (user.role === 'TRAINER') {
      const profileId = await this._resolveTrainerProfileId(user.id);
      targetTrainerId = profileId;
    }

    const list = await scheduleRepository.findAllTrainerSchedules(targetTrainerId, startDate, endDate);
    return { success: true, data: list };
  }

  async getSchedule(user, id) {
    const schedule = await scheduleRepository.findScheduleById(id);
    if (!schedule) throw new AppError('Schedule session not found', 404);

    // Access check
    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (schedule.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    return { success: true, data: schedule };
  }

  async updateSchedule(user, id, body) {
    const schedule = await scheduleRepository.findScheduleById(id);
    if (!schedule) throw new AppError('Schedule not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (schedule.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const newStartTime = body.startTime ? new Date(body.startTime) : new Date(schedule.startTime);
    const newEndTime = body.endTime ? new Date(body.endTime) : new Date(schedule.endTime);

    // Overlap conflict checks on time updates
    if (body.startTime || body.endTime) {
      const hasConflict = await scheduleRepository.checkOverlap(schedule.trainerId, newStartTime, newEndTime, id);
      if (hasConflict) {
        throw new AppError('Time Conflict: Trainer already has an active session scheduled during this new time slot', 400);
      }
    }

    const transaction = await sequelize.transaction();
    try {
      const historyData = {
        scheduleId: id,
        oldTime: schedule.startTime,
        newTime: newStartTime,
        oldStatus: schedule.status,
        newStatus: body.status || schedule.status,
        reason: body.reason || 'Correction',
        changedBy: user.name || user.email
      };

      await scheduleRepository.createScheduleHistory(historyData, transaction);

      const updateData = {
        title: body.title || schedule.title,
        topic: body.topic || schedule.topic,
        description: body.description || schedule.description,
        startTime: newStartTime,
        endTime: newEndTime,
        type: body.type || schedule.type,
        meetingLink: body.meetingLink !== undefined ? body.meetingLink : schedule.meetingLink,
        status: body.status || schedule.status
      };

      const updated = await scheduleRepository.updateSchedule(id, updateData, transaction);
      await transaction.commit();

      // Notifications on schedule updates
      if (body.status === 'Cancelled' && schedule.status !== 'Cancelled') {
        this._notifyBatchStudents(schedule.batchId, 'Class Cancelled', `Session "${updated.title}" scheduled for ${new Date(schedule.startTime).toLocaleDateString()} has been cancelled.`);
      } else if (body.startTime && new Date(body.startTime).getTime() !== new Date(schedule.startTime).getTime()) {
        this._notifyBatchStudents(schedule.batchId, 'Class Rescheduled', `Session "${updated.title}" has been rescheduled to ${new Date(newStartTime).toLocaleString()}.`);
      }

      return { success: true, message: 'Class session updated successfully and history logged.', data: updated };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteSchedule(user, id) {
    return this.updateSchedule(user, id, { status: 'Cancelled', reason: 'Trainer deleted session' });
  }

  // ============================================
  // BULK ATTENDANCE LOGGING
  // ============================================

  async saveBulkAttendance(user, body) {
    const schedule = await scheduleRepository.findScheduleById(body.scheduleId);
    if (!schedule) throw new AppError('Schedule session not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (schedule.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const transaction = await sequelize.transaction();
    try {
      const results = [];
      for (const item of body.attendance) {
        const attendanceRecord = {
          scheduleId: body.scheduleId,
          studentId: item.studentId,
          status: item.status,
          markedBy: user.name || user.email,
          markedAt: new Date()
        };

        const rec = await scheduleRepository.createOrUpdateAttendance(attendanceRecord, transaction);
        results.push(rec);

        // Notify student on attendance marking
        this._notifyStudent(item.studentId, 'Attendance Marked', `You have been marked "${item.status}" for class "${schedule.title}".`);
      }

      await transaction.commit();
      return { success: true, message: `Logged attendance for ${results.length} students.` };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getAttendanceList(user, scheduleId) {
    const schedule = await scheduleRepository.findScheduleById(scheduleId);
    if (!schedule) throw new AppError('Schedule session not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (schedule.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const list = await scheduleRepository.findAttendanceBySchedule(scheduleId);
    return { success: true, data: list };
  }

  // ============================================
  // SESSION NOTES LOGGING
  // ============================================

  async saveSessionNote(user, body) {
    const schedule = await scheduleRepository.findScheduleById(body.scheduleId);
    if (!schedule) throw new AppError('Schedule session not found', 404);

    let trainerProfileId = null;
    if (user.role === 'TRAINER') {
      trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (schedule.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    } else {
      trainerProfileId = schedule.trainerId;
    }

    const noteData = {
      scheduleId: body.scheduleId,
      trainerId: trainerProfileId,
      notes: body.notes,
      homework: body.homework,
      attachments: body.attachments
    };

    const note = await scheduleRepository.saveSessionNote(noteData);
    
    // Automatically flag schedule status as completed when notes are logged
    if (schedule.status === 'Scheduled') {
      await Schedule.update({ status: 'Completed' }, { where: { id: body.scheduleId } });
    }

    // Notify students on homework updates
    if (body.homework) {
      this._notifyBatchStudents(schedule.batchId, 'Homework Assigned', `Homework has been assigned for topic "${schedule.topic || schedule.title}".`);
    }

    return { success: true, message: 'Session notes saved successfully', data: note };
  }

  async getSessionNote(user, scheduleId) {
    const schedule = await scheduleRepository.findScheduleById(scheduleId);
    if (!schedule) throw new AppError('Schedule session not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (schedule.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const note = await scheduleRepository.findNoteBySchedule(scheduleId);
    return { success: true, data: note };
  }

  // ============================================
  // TRAINER ANALYTICS SUMMARY
  // ============================================

  async getTrainerSummary(user) {
    const trainerProfileId = await this._resolveTrainerProfileId(user.id);
    const summary = await scheduleRepository.getTrainerSummary(trainerProfileId);
    return { success: true, data: summary };
  }

  // ============================================
  // NOTIFICATION UTILITIES
  // ============================================
  async _notifyStudent(studentId, title, message) {
    try {
      const student = await Student.findByPk(studentId);
      if (student && student.userId) {
        await notificationService.createNotification(student.userId, title, message, 'SCHEDULE_ATTENDANCE', '/student/schedule');
      }
    } catch (e) {
      console.error('Notification failed:', e.message);
    }
  }

  async _notifyBatchStudents(batchId, title, message) {
    try {
      const enrollments = await Enrollment.findAll({
        where: { batchId, status: 'Active' },
        include: [{ model: Student, as: 'student', attributes: ['userId'] }]
      });

      for (const e of enrollments) {
        if (e.student && e.student.userId) {
          await notificationService.createNotification(e.student.userId, title, message, 'SCHEDULE_UPDATE', '/student/schedule');
        }
      }
    } catch (e) {
      console.error('Batch notification failed:', e.message);
    }
  }
}

module.exports = new ScheduleService();
