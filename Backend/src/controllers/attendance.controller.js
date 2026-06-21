const attendanceRepository = require('../repositories/attendance.repository');
const attendanceSessionRepository = require('../repositories/attendanceSession.repository');
const AppError = require('../utils/AppError');

class AttendanceController {
  // Helper to verify session restrictions
  async verifySession(req, batchId, date) {
    if (!batchId || !date) return;
    const session = await attendanceSessionRepository.getSession(batchId, date);
    if (!session) {
      if (req.user?.role === 'TRAINER') {
        throw new AppError('Attendance session has not been started yet. Please start the session first.', 400);
      }
      return;
    }
    if (session.status === 'LOCKED') {
      throw new AppError('Attendance session is locked. No edits are allowed.', 403);
    }
    
    // Check 15 minutes window for Trainers
    const timeElapsed = Date.now() - new Date(session.createdAt).getTime();
    const limitWindow = 15 * 60 * 1000; // 15 minutes
    if (req.user?.role === 'TRAINER' && timeElapsed > limitWindow) {
      throw new AppError('Time window for editing attendance has expired (15 minutes limit).', 403);
    }
  }

  // ============================================
  // SESSION OPERATIONS
  // ============================================

  async startSession(req, res, next) {
    try {
      const { batchId, date } = req.body;
      if (!batchId || !date) {
        throw new AppError('Batch ID and date are required', 400);
      }
      const session = await attendanceSessionRepository.startSession(batchId, date);
      res.status(200).json({
        success: true,
        message: 'Attendance session started successfully',
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }

  async endSession(req, res, next) {
    try {
      const { batchId, date } = req.body;
      if (!batchId || !date) {
        throw new AppError('Batch ID and date are required', 400);
      }
      const session = await attendanceSessionRepository.endSession(batchId, date);
      res.status(200).json({
        success: true,
        message: 'Attendance session locked successfully',
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSessionStatus(req, res, next) {
    try {
      const { batchId, date } = req.params;
      if (!batchId || !date) {
        throw new AppError('Batch ID and date are required', 400);
      }
      const session = await attendanceSessionRepository.getSession(batchId, date);
      res.status(200).json({
        success: true,
        data: session ? {
          ...session,
          timeElapsedMs: Date.now() - new Date(session.createdAt).getTime()
        } : null,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // BULK OPERATIONS
  // ============================================

  // Bulk mark attendance
  async bulkMarkAttendance(req, res, next) {
    try {
      const { attendanceRecords } = req.body;
      if (!attendanceRecords || attendanceRecords.length === 0) {
        throw new AppError('No attendance records provided', 400);
      }
      
      const { batchId, date } = attendanceRecords[0];
      await this.verifySession(req, batchId, date);

      const markedBy = req.user?.id;
      const result = await attendanceRepository.bulkMarkAttendance(
        attendanceRecords.map(record => ({ ...record, markedBy }))
      );

      res.status(200).json({
        success: true,
        message: 'Attendance marked successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Bulk create attendance
  async bulkCreateAttendance(req, res, next) {
    try {
      const { attendanceRecords } = req.body;
      if (!attendanceRecords || attendanceRecords.length === 0) {
        throw new AppError('No attendance records provided', 400);
      }

      const { batchId, date } = attendanceRecords[0];
      await this.verifySession(req, batchId, date);

      const markedBy = req.user?.id;
      const result = await attendanceRepository.bulkCreateAttendance(
        attendanceRecords.map(record => ({ ...record, markedBy }))
      );

      res.status(200).json({
        success: true,
        message: 'Attendance created successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Bulk update status
  async bulkUpdateStatus(req, res, next) {
    try {
      const { ids, status } = req.body;
      if (!ids || ids.length === 0) {
        throw new AppError('No record IDs provided', 400);
      }

      // Load first record to verify session
      const firstRecord = await attendanceRepository.getAttendanceById(ids[0]);
      if (firstRecord) {
        await this.verifySession(req, firstRecord.batchId, firstRecord.date);
      }

      const markedBy = req.user?.id;
      const result = await attendanceRepository.bulkUpdateAttendanceStatus(
        ids,
        status,
        markedBy
      );

      res.status(200).json({
        success: true,
        message: 'Attendance status updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Bulk delete attendance
  async bulkDeleteAttendance(req, res, next) {
    try {
      const { ids } = req.body;
      if (!ids || ids.length === 0) {
        throw new AppError('No record IDs provided', 400);
      }

      const firstRecord = await attendanceRepository.getAttendanceById(ids[0]);
      if (firstRecord) {
        await this.verifySession(req, firstRecord.batchId, firstRecord.date);
      }

      const result = await attendanceRepository.bulkDeleteAttendance(ids);

      res.status(200).json({
        success: true,
        message: 'Attendance deleted successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all attendance
  async getAllAttendance(req, res, next) {
    try {
      const { batchId, startDate, endDate } = req.query;
      const result = await attendanceRepository.getAttendanceByBatch(
        batchId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get attendance by date and batch
  async getAttendanceByDateAndBatch(req, res, next) {
    try {
      const { batchId, date } = req.params;
      const result = await attendanceRepository.getAttendanceByDateAndBatch(
        date,
        batchId
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get today's attendance for batch
  async getTodayAttendance(req, res, next) {
    try {
      const { batchId } = req.params;
      const result = await attendanceRepository.getTodayAttendance(batchId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get attendance by student
  async getAttendanceByStudent(req, res, next) {
    try {
      const { studentId } = req.params;
      const { startDate, endDate } = req.query;
      const result = await attendanceRepository.getAttendanceByStudent(
        studentId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get attendance by batch
  async getAttendanceByBatch(req, res, next) {
    try {
      const { batchId } = req.params;
      const { startDate, endDate } = req.query;
      const result = await attendanceRepository.getAttendanceByBatch(
        batchId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get attendance by ID
  async getAttendanceById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await attendanceRepository.getAttendanceById(id);

      if (!result) {
        throw new AppError('Attendance record not found', 404);
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Check if attendance exists
  async checkAttendanceExists(req, res, next) {
    try {
      const { studentId, date } = req.params;
      const exists = await attendanceRepository.attendanceExists(studentId, date);

      res.status(200).json({
        success: true,
        data: { exists },
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create single attendance
  async createAttendance(req, res, next) {
    try {
      const { batchId, date } = req.body;
      await this.verifySession(req, batchId, date);

      const attendanceData = {
        ...req.body,
        markedBy: req.user?.id,
      };
      const result = await attendanceRepository.createAttendance(attendanceData);

      res.status(201).json({
        success: true,
        message: 'Attendance created successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update attendance completely
  async updateAttendance(req, res, next) {
    try {
      const { id } = req.params;
      const record = await attendanceRepository.getAttendanceById(id);
      if (record) {
        await this.verifySession(req, record.batchId, record.date);
      }

      const updateData = {
        ...req.body,
        markedBy: req.user?.id,
      };
      const result = await attendanceRepository.updateAttendance(id, updateData);

      res.status(200).json({
        success: true,
        message: 'Attendance updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update attendance partially
  async updateAttendancePartial(req, res, next) {
    try {
      const { id } = req.params;
      const record = await attendanceRepository.getAttendanceById(id);
      if (record) {
        await this.verifySession(req, record.batchId, record.date);
      }

      const updateData = {
        ...req.body,
        markedBy: req.user?.id,
      };
      const result = await attendanceRepository.updateAttendance(id, updateData);

      res.status(200).json({
        success: true,
        message: 'Attendance updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update check-out time
  async updateCheckOutTime(req, res, next) {
    try {
      const { id } = req.params;
      const record = await attendanceRepository.getAttendanceById(id);
      if (record) {
        await this.verifySession(req, record.batchId, record.date);
      }

      const { checkOutTime } = req.body;
      const markedBy = req.user?.id;
      const result = await attendanceRepository.updateCheckOutTime(
        id,
        checkOutTime,
        markedBy
      );

      res.status(200).json({
        success: true,
        message: 'Check-out time updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete attendance record
  async deleteAttendance(req, res, next) {
    try {
      const { id } = req.params;
      const record = await attendanceRepository.getAttendanceById(id);
      if (record) {
        await this.verifySession(req, record.batchId, record.date);
      }

      const result = await attendanceRepository.deleteAttendance(id);

      res.status(200).json({
        success: true,
        message: 'Attendance deleted successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete attendance by date and batch
  async deleteAttendanceByDateAndBatch(req, res, next) {
    try {
      const { batchId, date } = req.params;
      await this.verifySession(req, batchId, date);

      const result = await attendanceRepository.deleteAttendanceByDateAndBatch(
        date,
        batchId
      );

      res.status(200).json({
        success: true,
        message: 'Attendance deleted successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get student attendance stats
  async getStudentAttendanceStats(req, res, next) {
    try {
      const { studentId } = req.params;
      const { startDate, endDate } = req.query;
      const result = await attendanceRepository.getStudentAttendanceStats(
        studentId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get batch attendance stats
  async getBatchAttendanceStats(req, res, next) {
    try {
      const { batchId } = req.params;
      const { startDate, endDate } = req.query;
      const result = await attendanceRepository.getBatchAttendanceStats(
        batchId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get daily attendance summary
  async getDailyAttendanceSummary(req, res, next) {
    try {
      const { batchId } = req.params;
      const { startDate, endDate } = req.query;
      const result = await attendanceRepository.getDailyAttendanceSummary(
        batchId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get attendance trend
  async getAttendanceTrend(req, res, next) {
    try {
      const { batchId } = req.params;
      const { days } = req.query;
      const result = await attendanceRepository.getAttendanceTrend(
        batchId,
        days ? parseInt(days) : undefined
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get students with low attendance
  async getStudentsWithLowAttendance(req, res, next) {
    try {
      const { batchId } = req.params;
      const { threshold, startDate, endDate } = req.query;
      const result = await attendanceRepository.getStudentsWithLowAttendance(
        batchId,
        threshold ? parseInt(threshold) : undefined,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get attendance leaderboard
  async getAttendanceLeaderboard(req, res, next) {
    try {
      const { batchId } = req.params;
      const { limit, startDate, endDate } = req.query;
      const result = await attendanceRepository.getAttendanceLeaderboard(
        batchId,
        limit ? parseInt(limit) : undefined,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // EXPORT ROUTES
  // ============================================

  // Export CSV
  async exportCSV(req, res, next) {
    try {
      const { batchId, startDate, endDate } = req.query;
      if (!batchId) {
        throw new AppError('Batch ID is required', 400);
      }
      const records = await attendanceRepository.exportAttendance(
        batchId,
        startDate || new Date(new Date().setDate(new Date().getDate() - 30)),
        endDate || new Date()
      );

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=attendance_report_${batchId}.csv`);

      let csv = 'Date,Student ID,Student Name,Status,Remarks,Course,Batch Code\n';
      for (const record of records) {
        const recordDate = new Date(record.date).toLocaleDateString('en-IN');
        const sId = record.student?.studentId || 'N/A';
        const sName = record.student?.fullName || 'N/A';
        const status = record.status;
        const remarks = record.remarks || '';
        const course = record.batch?.course?.name || 'N/A';
        const batchCode = record.batch?.batchCode || 'N/A';

        const line = [
          `"${recordDate}"`,
          `"${sId}"`,
          `"${sName.replace(/"/g, '""')}"`,
          `"${status}"`,
          `"${remarks.replace(/"/g, '""')}"`,
          `"${course.replace(/"/g, '""')}"`,
          `"${batchCode}"`
        ].join(',');

        csv += line + '\n';
      }

      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }

  // Export Excel
  async exportExcel(req, res, next) {
    try {
      // For simplicity, reuse the CSV format or return a simulated excel
      return this.exportCSV(req, res, next);
    } catch (error) {
      next(error);
    }
  }

  // Export PDF
  async exportPDF(req, res, next) {
    try {
      const { batchId, startDate, endDate } = req.query;
      if (!batchId) {
        throw new AppError('Batch ID is required', 400);
      }
      const records = await attendanceRepository.exportAttendance(
        batchId,
        startDate || new Date(new Date().setDate(new Date().getDate() - 30)),
        endDate || new Date()
      );

      const PDFDocument = require('pdfkit');
      const doc = new PDFDocument({ margin: 40 });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=attendance_report_${batchId}.pdf`);
      doc.pipe(res);

      // Title & Header
      doc.fontSize(20).text('TIMS - Attendance Report', { align: 'center' });
      doc.moveDown(0.5);
      
      const batchCode = records[0]?.batch?.batchCode || batchId;
      const courseName = records[0]?.batch?.course?.name || 'N/A';
      
      doc.fontSize(12).text(`Batch Code: ${batchCode}`);
      doc.text(`Course: ${courseName}`);
      doc.text(`Period: ${startDate || 'Last 30 Days'} to ${endDate || 'Today'}`);
      doc.moveDown(1);

      // Draw table header
      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Date', 40, 150, { width: 90 });
      doc.text('Student ID', 130, 150, { width: 90 });
      doc.text('Student Name', 220, 150, { width: 150 });
      doc.text('Status', 370, 150, { width: 80 });
      doc.text('Remarks', 450, 150, { width: 100 });
      
      doc.moveTo(40, 165).lineTo(560, 165).stroke();
      doc.font('Helvetica');

      let y = 175;
      for (const record of records) {
        if (y > 700) {
          doc.addPage();
          y = 50;
        }
        const recordDate = new Date(record.date).toLocaleDateString('en-IN');
        doc.text(recordDate, 40, y, { width: 90 });
        doc.text(record.student?.studentId || 'N/A', 130, y, { width: 90 });
        doc.text(record.student?.fullName || 'N/A', 220, y, { width: 150 });
        doc.text(record.status, 370, y, { width: 80 });
        doc.text(record.remarks || '', 450, y, { width: 100 });
        y += 20;
      }

      doc.end();
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // CORE ROLL CALL MATRIX OVERRIDE FUNCTIONS
  // ============================================

  // Override roll call matrix
  async overrideRollCallMatrix(req, res, next) {
    try {
      const { batchId, date, attendanceOverrides } = req.body;
      await this.verifySession(req, batchId, date);

      const markedBy = req.user?.id;
      const result = await attendanceRepository.overrideRollCallMatrix(
        batchId,
        date,
        attendanceOverrides,
        markedBy
      );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Reset roll call overrides
  async resetRollCallOverrides(req, res, next) {
    try {
      const { studentIds, date } = req.body;
      
      // Load first to get batchId for session verification
      if (studentIds && studentIds.length > 0) {
        const checkRecord = await attendanceRepository.getAttendanceByStudentAndDate(studentIds[0], date);
        if (checkRecord) {
          await this.verifySession(req, checkRecord.batchId, date);
        }
      }

      const result = await attendanceRepository.resetRollCallOverrides(
        studentIds,
        date
      );

      res.status(200).json({
        success: true,
        message: 'Roll call overrides reset successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get roll call override history
  async getRollCallOverrideHistory(req, res, next) {
    try {
      const { batchId, date } = req.params;
      const result = await attendanceRepository.getRollCallOverrideHistory(
        batchId,
        date
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get roll call matrix
  async getRollCallMatrix(req, res, next) {
    try {
      const { batchId, date } = req.params;
      const result = await attendanceRepository.getRollCallMatrix(
        batchId,
        date
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Mark entire batch present
  async markEntireBatchPresent(req, res, next) {
    try {
      const { batchId, date } = req.body;
      await this.verifySession(req, batchId, date);

      const markedBy = req.user?.id;
      const result = await attendanceRepository.markEntireBatchPresent(
        batchId,
        date,
        markedBy
      );

      res.status(200).json({
        success: true,
        message: 'Entire batch marked as present successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AttendanceController();
