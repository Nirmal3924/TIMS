const attendanceRepository = require('../repositories/attendance.repository');
const AppError = require('../utils/AppError');

class AttendanceController {
  // ============================================
  // BULK OPERATIONS
  // ============================================

  // Bulk mark attendance
  async bulkMarkAttendance(req, res, next) {
    try {
      const { attendanceRecords } = req.body;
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
      const { batchId, studentId, startDate, endDate } = req.query;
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
      const result = await attendanceRepository.exportAttendance(
        batchId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        message: 'Export functionality is not implemented yet',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Export Excel
  async exportExcel(req, res, next) {
    try {
      const { batchId, startDate, endDate } = req.query;
      const result = await attendanceRepository.exportAttendance(
        batchId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        message: 'Export functionality is not implemented yet',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Export PDF
  async exportPDF(req, res, next) {
    try {
      const { batchId, startDate, endDate } = req.query;
      const result = await attendanceRepository.exportAttendance(
        batchId,
        startDate,
        endDate
      );

      res.status(200).json({
        success: true,
        message: 'Export functionality is not implemented yet',
        data: result,
      });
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
