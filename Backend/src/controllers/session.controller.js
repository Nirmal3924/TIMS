const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const { sequelize, Session, Batch, Trainer, Enrollment, Student, Attendance } = require('../models');

class SessionController {
  // ============================================
  // CREATE / START SESSION
  // ============================================
  
  // POST /api/v1/sessions
  // Starts a session for a batch today (Trainer only)
  async startSession(req, res, next) {
    try {
      const { batchId } = req.body;
      const trainerId = req.user?.trainerProfileId || req.user?.id; // Assumes user has trainer profile ID attached

      if (!batchId) {
        throw new AppError('Batch ID is required', 400);
      }

      // Check if batch exists
      const batch = await Batch.findByPk(batchId);

      if (!batch) {
        throw new AppError('Batch not found', 404);
      }

      // Verify trainer is assigned to batch (unless admin)
      if (req.user?.role === 'TRAINER' && batch.trainerId !== trainerId) {
        // Find trainer by user ID just in case
        const trainer = await Trainer.findOne({
          where: { userId: req.user.id }
        });
        if (!trainer || batch.trainerId !== trainer.id) {
          throw new AppError('You are not authorized to start a session for this batch', 403);
        }
      }

      // Use DATEONLY logic: YYYY-MM-DD
      const todayStr = new Date().toISOString().split('T')[0];

      // Check if session already exists for this batch and date
      let session = await Session.findOne({
        where: {
          batchId,
          date: new Date(todayStr),
        },
      });

      if (session) {
        return res.status(200).json({
          success: true,
          message: 'Session already active for today',
          data: session.get({ plain: true }),
        });
      }

      // Create new session
      const actualTrainerId = batch.trainerId || trainerId;
      session = await Session.create({
        batchId,
        trainerId: actualTrainerId,
        date: new Date(todayStr),
        startTime: new Date(),
        status: 'ACTIVE',
      });

      logger.info(`Session ${session.id} started for Batch ${batchId} by Trainer ${actualTrainerId}`);

      res.status(201).json({
        success: true,
        message: 'Session started successfully',
        data: session.get({ plain: true }),
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // MARK TRAINER & STUDENT ATTENDANCE (TRANSACTIONAL)
  // ============================================

  // POST /api/v1/sessions/:sessionId/attendance
  // Marks trainer attendance and automatically marks all students present (Trainer only)
  async markAttendance(req, res, next) {
    try {
      const { sessionId } = req.params;
      const markedBy = req.user?.name || req.user?.id || 'Trainer';

      // 1. Fetch Session details
      const session = await Session.findByPk(sessionId, {
        include: [{ model: Batch, as: 'batch' }]
      });

      if (!session) {
        throw new AppError('Session not found', 404);
      }

      const batchId = session.batchId;
      const dateStr = session.date.toISOString().split('T')[0];

      // 2. Fetch all enrolled active students for this batch
      const enrollments = await Enrollment.findAll({
        where: {
          batchId,
          status: 'Active',
        },
        include: [{ model: Student, as: 'student' }],
      });

      if (enrollments.length === 0) {
        throw new AppError('No active students enrolled in this batch', 400);
      }

      // 3. Mark trainer check-in time if not already marked
      await session.update({ startTime: new Date() });

      // 4. Perform transaction to mark all students present
      const studentAttendanceRecords = await sequelize.transaction(async (t) => {
        const records = [];

        for (const enrollment of enrollments) {
          const student = enrollment.student;
          if (!student) continue;

          // Upsert student attendance (prevent duplicates)
          const [record, created] = await Attendance.findOrCreate({
            where: {
              studentId: student.id,
              date: new Date(dateStr)
            },
            defaults: {
              batchId,
              status: 'PRESENT',
              sessionId,
              markedBy,
              checkInTime: new Date()
            },
            transaction: t
          });

          if (!created) {
            await record.update({
              status: 'PRESENT',
              sessionId,
              markedBy,
              checkInTime: new Date()
            }, { transaction: t });
          }

          records.push({
            ...record.get({ plain: true }),
            student: {
              id: student.id,
              fullName: student.fullName,
              studentId: student.studentId,
              email: student.email,
            }
          });
        }

        return records;
      });

      // 5. Broadcast live WebSocket update to the batch room
      const io = req.app.get('io');
      if (io) {
        io.to(`batch_${batchId}`).emit('attendance_updated', {
          sessionId,
          date: dateStr,
          type: 'SESSION_STARTED',
          records: studentAttendanceRecords,
        });
        logger.info(`Broadcasted real-time session attendance for batch_${batchId}`);
      }

      res.status(200).json({
        success: true,
        message: 'Trainer check-in completed. All students marked Present.',
        data: {
          session: session.get({ plain: true }),
          studentsMarked: studentAttendanceRecords.length,
          records: studentAttendanceRecords,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // GET TODAY'S SESSION FOR A BATCH
  // ============================================

  // GET /api/v1/sessions/batch/:batchId/today
  async getTodaySession(req, res, next) {
    try {
      const { batchId } = req.params;
      const todayStr = new Date().toISOString().split('T')[0];

      const session = await Session.findOne({
        where: {
          batchId,
          date: new Date(todayStr),
        },
      });

      res.status(200).json({
        success: true,
        data: session ? session.get({ plain: true }) : null,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // GET SESSION ATTENDANCE DETAILS
  // ============================================

  // GET /api/v1/sessions/:sessionId/attendance
  async getSessionAttendance(req, res, next) {
    try {
      const { sessionId } = req.params;

      const session = await Session.findByPk(sessionId);

      if (!session) {
        throw new AppError('Session not found', 404);
      }

      // Fetch all attendance records linked to this session
      const records = await Attendance.findAll({
        where: { sessionId },
        include: [
          {
            model: Student,
            as: 'student',
            attributes: ['id', 'studentId', 'fullName', 'email', 'phone', 'photo']
          }
        ],
        order: [[{ model: Student, as: 'student' }, 'fullName', 'ASC']]
      });

      res.status(200).json({
        success: true,
        data: {
          session: session.get({ plain: true }),
          records: records.map(r => r.get({ plain: true })),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // MANUAL OVERRIDE (Trainer only)
  // ============================================

  // PATCH /api/v1/sessions/:sessionId/attendance/:attendanceId
  // Trainer can manually change a student's attendance status (PRESENT, ABSENT, LATE)
  async overrideAttendance(req, res, next) {
    try {
      const { sessionId, attendanceId } = req.params;
      const { status, remarks } = req.body;
      const markedBy = req.user?.name || req.user?.id || 'Trainer';

      if (!['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'].includes(status)) {
        throw new AppError('Invalid attendance status', 400);
      }

      // Fetch the record first
      const record = await Attendance.findByPk(attendanceId, {
        include: [{ model: Student, as: 'student' }]
      });

      if (!record || record.sessionId !== sessionId) {
        throw new AppError('Attendance record not found for this session', 404);
      }

      // Update attendance status
      const updatedRecord = await record.update({
        status,
        remarks: remarks || record.remarks,
        markedBy,
      });

      const refreshed = await Attendance.findByPk(attendanceId, {
        include: [
          {
            model: Student,
            as: 'student',
            attributes: ['id', 'studentId', 'fullName', 'email']
          }
        ]
      });

      // Broadcast update via WebSocket
      const io = req.app.get('io');
      if (io) {
        io.to(`batch_${record.batchId}`).emit('student_attendance_changed', {
          sessionId,
          attendanceId,
          studentId: record.studentId,
          status,
          record: refreshed.get({ plain: true }),
        });
        logger.info(`Broadcasted status change for student ${record.studentId} in batch_${record.batchId}`);
      }

      res.status(200).json({
        success: true,
        message: 'Attendance overridden successfully',
        data: refreshed.get({ plain: true }),
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SessionController();
