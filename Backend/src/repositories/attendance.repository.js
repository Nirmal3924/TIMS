const { Op } = require('sequelize');
const { sequelize, Attendance, Student, Batch, Course } = require('../models');

class AttendanceRepository {
  // ============================================
  // BULK OPERATIONS (Transactional)
  // ============================================

  // Bulk create/update attendance with transaction
  async bulkMarkAttendance(attendanceRecords) {
    return sequelize.transaction(async (t) => {
      const results = [];

      for (const record of attendanceRecords) {
        const { studentId, batchId, date, status, checkInTime, checkOutTime, remarks, markedBy } = record;

        // Upsert logic
        const recordDate = new Date(date);
        let attendance = await Attendance.findOne({
          where: { studentId, date: recordDate },
          transaction: t,
        });

        const updateData = {
          status,
          checkInTime: checkInTime ? new Date(checkInTime) : undefined,
          checkOutTime: checkOutTime ? new Date(checkOutTime) : undefined,
          remarks,
          markedBy,
        };

        if (attendance) {
          await attendance.update(updateData, { transaction: t });
        } else {
          attendance = await Attendance.create({
            studentId,
            batchId,
            date: recordDate,
            ...updateData,
          }, { transaction: t });
        }

        results.push(attendance.get({ plain: true }));
      }

      return results;
    });
  }

  // Bulk create attendance (fail if exists)
  async bulkCreateAttendance(attendanceRecords) {
    return sequelize.transaction(async (t) => {
      const data = attendanceRecords.map((record) => ({
        studentId: record.studentId,
        batchId: record.batchId,
        date: new Date(record.date),
        status: record.status || 'PRESENT',
        checkInTime: record.checkInTime ? new Date(record.checkInTime) : undefined,
        checkOutTime: record.checkOutTime ? new Date(record.checkOutTime) : undefined,
        remarks: record.remarks,
        markedBy: record.markedBy,
      }));

      const results = await Attendance.bulkCreate(data, { transaction: t });
      return results.map(r => r.get({ plain: true }));
    });
  }

  // Bulk update attendance status
  async bulkUpdateAttendanceStatus(ids, status, markedBy) {
    const [count] = await Attendance.update(
      { status, markedBy },
      { where: { id: { [Op.in]: ids } } }
    );
    return { count };
  }

  // Bulk delete attendance
  async bulkDeleteAttendance(ids) {
    return sequelize.transaction(async (t) => {
      const count = await Attendance.destroy({
        where: { id: { [Op.in]: ids } },
        transaction: t,
      });
      return { count };
    });
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get attendance by date and batch
  async getAttendanceByDateAndBatch(date, batchId) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const attendances = await Attendance.findAll({
      where: {
        batchId,
        date: { [Op.gte]: startDate, [Op.lte]: endDate },
      },
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'studentId', 'fullName', 'email', 'phone', 'photo'],
        },
        {
          model: Batch,
          as: 'batch',
          attributes: ['id', 'batchCode'],
          include: [{ model: Course, as: 'course', attributes: ['name', 'code'] }],
        },
      ],
      order: [[{ model: Student, as: 'student' }, 'fullName', 'ASC']],
    });

    return attendances.map(a => a.get({ plain: true }));
  }

  // Get attendance by student ID
  async getAttendanceByStudent(studentId, startDate, endDate) {
    const where = { studentId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }

    const attendances = await Attendance.findAll({
      where,
      include: [
        {
          model: Batch,
          as: 'batch',
          attributes: ['id', 'batchCode'],
          include: [{ model: Course, as: 'course', attributes: ['name', 'code'] }],
        },
      ],
      order: [['date', 'DESC']],
    });

    return attendances.map(a => a.get({ plain: true }));
  }

  // Get attendance by batch with date range
  async getAttendanceByBatch(batchId, startDate, endDate) {
    const where = { batchId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }

    const attendances = await Attendance.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'studentId', 'fullName', 'photo'],
        },
      ],
      order: [
        ['date', 'DESC'],
        [{ model: Student, as: 'student' }, 'fullName', 'ASC'],
      ],
    });

    return attendances.map(a => a.get({ plain: true }));
  }

  // Get attendance by ID
  async getAttendanceById(id) {
    const attendance = await Attendance.findByPk(id, {
      include: [
        { model: Student, as: 'student' },
        { model: Batch, as: 'batch' },
      ],
    });
    return attendance ? attendance.get({ plain: true }) : null;
  }

  // Get single attendance record
  async getAttendanceByStudentAndDate(studentId, date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const attendance = await Attendance.findOne({
      where: {
        studentId,
        date: { [Op.gte]: startDate, [Op.lte]: endDate },
      },
      include: [
        { model: Student, as: 'student' },
        { model: Batch, as: 'batch' },
      ],
    });
    return attendance ? attendance.get({ plain: true }) : null;
  }

  // Get today's attendance for batch
  async getTodayAttendance(batchId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendances = await Attendance.findAll({
      where: {
        batchId,
        date: { [Op.gte]: today, [Op.lt]: tomorrow },
      },
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'studentId', 'fullName', 'photo'],
        },
      ],
      order: [[{ model: Student, as: 'student' }, 'fullName', 'ASC']],
    });

    return attendances.map(a => a.get({ plain: true }));
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get attendance statistics for student
  async getStudentAttendanceStats(studentId, startDate, endDate) {
    const where = { studentId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }

    const total = await Attendance.count({ where });
    const present = await Attendance.count({ where: { ...where, status: 'PRESENT' } });
    const absent = await Attendance.count({ where: { ...where, status: 'ABSENT' } });
    const late = await Attendance.count({ where: { ...where, status: 'LATE' } });
    const excused = await Attendance.count({ where: { ...where, status: 'EXCUSED' } });

    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return { total, present, absent, late, excused, percentage };
  }

  // Get attendance statistics for batch
  async getBatchAttendanceStats(batchId, startDate, endDate) {
    const where = { batchId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }

    const total = await Attendance.count({ where });
    const present = await Attendance.count({ where: { ...where, status: 'PRESENT' } });
    const absent = await Attendance.count({ where: { ...where, status: 'ABSENT' } });
    const late = await Attendance.count({ where: { ...where, status: 'LATE' } });
    const excused = await Attendance.count({ where: { ...where, status: 'EXCUSED' } });

    // Distinct count in Sequelize
    const uniqueStudents = await Attendance.count({
      where,
      distinct: true,
      col: 'studentId'
    });

    const averageAttendance = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return { total, uniqueStudents, present, absent, late, excused, averageAttendance };
  }

  // Get daily attendance summary
  async getDailyAttendanceSummary(batchId, startDate, endDate) {
    const attendances = await Attendance.findAll({
      where: {
        batchId,
        date: {
          [Op.gte]: new Date(startDate),
          [Op.lte]: new Date(endDate),
        },
      },
      attributes: ['date', 'status'],
    });

    const summary = {};
    attendances.forEach((record) => {
      const dateKey = record.date.toISOString().split('T')[0];
      if (!summary[dateKey]) {
        summary[dateKey] = {
          date: dateKey,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          total: 0,
        };
      }
      const statLower = record.status.toLowerCase();
      if (summary[dateKey][statLower] !== undefined) {
        summary[dateKey][statLower]++;
      }
      summary[dateKey].total++;
    });

    return Object.values(summary).sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  // Get attendance trend
  async getAttendanceTrend(batchId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const dailySummary = await this.getDailyAttendanceSummary(batchId, startDate, new Date());
    return dailySummary.map((day) => ({
      ...day,
      attendanceRate: day.total > 0 ? Math.round(((day.present + day.late) / day.total) * 100) : 0,
    }));
  }

  // Get students with low attendance
  async getStudentsWithLowAttendance(batchId, threshold = 75, startDate, endDate) {
    const whereRange = { batchId };
    if (startDate || endDate) {
      whereRange.date = {};
      if (startDate) whereRange.date[Op.gte] = new Date(startDate);
      if (endDate) whereRange.date[Op.lte] = new Date(endDate);
    }

    const attendances = await Attendance.findAll({
      where: whereRange,
      attributes: ['studentId', 'status'],
    });

    const studentStats = {};
    attendances.forEach((record) => {
      if (!studentStats[record.studentId]) {
        studentStats[record.studentId] = { total: 0, present: 0, absent: 0, late: 0, excused: 0 };
      }
      studentStats[record.studentId][record.status.toLowerCase()]++;
      studentStats[record.studentId].total++;
    });

    const lowAttendanceStudents = [];
    for (const [studentId, stats] of Object.entries(studentStats)) {
      const percentage = stats.total > 0 ? Math.round(((stats.present + stats.late) / stats.total) * 100) : 0;
      if (percentage < threshold) {
        lowAttendanceStudents.push({ studentId, ...stats, percentage });
      }
    }

    const studentIds = lowAttendanceStudents.map((s) => s.studentId);
    const students = await Student.findAll({
      where: { id: { [Op.in]: studentIds } },
      attributes: ['id', 'studentId', 'fullName', 'email', 'phone', 'photo'],
    });

    return lowAttendanceStudents.map((stats) => {
      const student = students.find((s) => s.id === stats.studentId);
      return { ...stats, student: student ? student.get({ plain: true }) : null };
    });
  }

  // Get attendance leaderboard (top students)
  async getAttendanceLeaderboard(batchId, limit = 10, startDate, endDate) {
    const whereRange = { batchId };
    if (startDate || endDate) {
      whereRange.date = {};
      if (startDate) whereRange.date[Op.gte] = new Date(startDate);
      if (endDate) whereRange.date[Op.lte] = new Date(endDate);
    }

    const attendances = await Attendance.findAll({
      where: whereRange,
      attributes: ['studentId', 'status'],
    });

    const studentStats = {};
    attendances.forEach((record) => {
      if (!studentStats[record.studentId]) {
        studentStats[record.studentId] = { total: 0, present: 0, late: 0 };
      }
      const statLower = record.status.toLowerCase();
      if (statLower === 'present' || statLower === 'late') {
        studentStats[record.studentId][statLower]++;
      }
      studentStats[record.studentId].total++;
    });

    const leaderboard = Object.entries(studentStats).map(([studentId, stats]) => ({
      studentId,
      ...stats,
      percentage: stats.total > 0 ? Math.round(((stats.present + stats.late) / stats.total) * 100) : 0,
    }));

    leaderboard.sort((a, b) => b.percentage - a.percentage);
    const topStudents = leaderboard.slice(0, limit);

    const studentIds = topStudents.map((s) => s.studentId);
    const students = await Student.findAll({
      where: { id: { [Op.in]: studentIds } },
      attributes: ['id', 'studentId', 'fullName', 'photo'],
    });

    return topStudents.map((stats) => {
      const student = students.find((s) => s.id === stats.studentId);
      return { ...stats, student: student ? student.get({ plain: true }) : null };
    });
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create single attendance record
  async createAttendance(data) {
    const attendance = await Attendance.create({
      ...data,
      date: new Date(data.date),
      checkInTime: data.checkInTime ? new Date(data.checkInTime) : undefined,
      checkOutTime: data.checkOutTime ? new Date(data.checkOutTime) : undefined,
    });
    return attendance.get({ plain: true });
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update attendance
  async updateAttendance(id, data) {
    const attendance = await Attendance.findByPk(id);
    if (!attendance) return null;
    const updated = await attendance.update({
      ...data,
      date: data.date ? new Date(data.date) : undefined,
      checkInTime: data.checkInTime ? new Date(data.checkInTime) : undefined,
      checkOutTime: data.checkOutTime ? new Date(data.checkOutTime) : undefined,
    });
    return updated.get({ plain: true });
  }

  // Update check-out time
  async updateCheckOutTime(id, checkOutTime, markedBy) {
    const attendance = await Attendance.findByPk(id);
    if (!attendance) return null;
    const updated = await attendance.update({
      checkOutTime: new Date(checkOutTime),
      markedBy,
    });
    return updated.get({ plain: true });
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete attendance
  async deleteAttendance(id) {
    const attendance = await Attendance.findByPk(id);
    if (!attendance) return null;
    const data = attendance.get({ plain: true });
    await attendance.destroy();
    return data;
  }

  // Delete attendance by date and batch
  async deleteAttendanceByDateAndBatch(date, batchId) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    return await Attendance.destroy({
      where: {
        batchId,
        date: { [Op.gte]: startDate, [Op.lte]: endDate },
      },
    });
  }

  // ============================================
  // VALIDATION & CHECKS
  // ============================================

  // Check if attendance exists
  async attendanceExists(studentId, date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const count = await Attendance.count({
      where: {
        studentId,
        date: { [Op.gte]: startDate, [Op.lte]: endDate },
      },
    });
    return count > 0;
  }

  // Get attendance count
  async getAttendanceCount(batchId, startDate, endDate) {
    const where = { batchId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }
    return await Attendance.count({ where });
  }

  // Get unique students count
  async getUniqueStudentsCount(batchId, startDate, endDate) {
    const where = { batchId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }
    return await Attendance.count({
      where,
      distinct: true,
      col: 'studentId'
    });
  }

  // ============================================
  // EXPORT OPERATIONS
  // ============================================

  // Export attendance data
  async exportAttendance(batchId, startDate, endDate) {
    const attendances = await Attendance.findAll({
      where: {
        batchId,
        date: {
          [Op.gte]: new Date(startDate),
          [Op.lte]: new Date(endDate),
        },
      },
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['studentId', 'fullName', 'email', 'phone'],
        },
        {
          model: Batch,
          as: 'batch',
          attributes: ['batchCode'],
          include: [{ model: Course, as: 'course', attributes: ['name', 'code'] }],
        },
      ],
      order: [
        ['date', 'ASC'],
        [{ model: Student, as: 'student' }, 'fullName', 'ASC'],
      ],
    });
    return attendances.map(a => a.get({ plain: true }));
  }

  // ============================================
  // CORE ROLL CALL MATRIX OVERRIDE BLOCK
  // ============================================

  // Override attendance with transactional rollback support
  async overrideRollCallMatrix(batchId, date, attendanceOverrides, markedBy) {
    return sequelize.transaction(async (t) => {
      const results = [];

      for (const override of attendanceOverrides) {
        const { studentId, newStatus, remarks, overrideReason } = override;

        const recordDate = new Date(date);
        let attendance = await Attendance.findOne({
          where: { studentId, date: recordDate },
          transaction: t,
        });

        const updateData = {
          status: newStatus,
          remarks: remarks || overrideReason,
          markedBy,
          overrideReason,
          isOverridden: true,
          overriddenAt: new Date(),
          overriddenBy: markedBy,
        };

        if (attendance) {
          await attendance.update(updateData, { transaction: t });
        } else {
          attendance = await Attendance.create({
            studentId,
            batchId,
            date: recordDate,
            ...updateData,
          }, { transaction: t });
        }

        results.push(attendance.get({ plain: true }));
      }

      return {
        success: true,
        message: 'Roll call matrix overridden successfully',
        totalOverrides: results.length,
        overrides: results,
      };
    });
  }

  // Reset override for specific attendance records
  async resetRollCallOverrides(studentIds, date) {
    const [count] = await Attendance.update(
      {
        isOverridden: false,
        overrideReason: null,
        overriddenAt: null,
        overriddenBy: null,
      },
      {
        where: {
          studentId: { [Op.in]: studentIds },
          date: {
            [Op.gte]: new Date(date),
            [Op.lte]: new Date(date),
          },
        },
      }
    );
    return { count };
  }

  // Get override history for a batch and date
  async getRollCallOverrideHistory(batchId, date) {
    const recordDate = new Date(date);
    const attendances = await Attendance.findAll({
      where: {
        batchId,
        date: recordDate,
        isOverridden: true,
      },
      include: [{ model: Student, as: 'student' }],
    });
    return attendances.map(a => a.get({ plain: true }));
  }

  // Get roll call matrix with override indicators
  async getRollCallMatrix(batchId, date) {
    // First get all active students in the batch
    const students = await Student.findAll({
      where: { batchId, status: 'Active' },
    });

    // Then get attendance records for the date
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const attendances = await Attendance.findAll({
      where: {
        batchId,
        date: { [Op.gte]: startDate, [Op.lte]: endDate },
      },
      include: [{ model: Student, as: 'student' }],
    });

    const attendanceMap = {};
    attendances.forEach((att) => {
      attendanceMap[att.studentId] = att;
    });

    const rollCallMatrix = students.map((student) => {
      const attendance = attendanceMap[student.id];
      return {
        studentId: student.id,
        student: {
          id: student.id,
          fullName: student.fullName,
          studentId: student.studentId,
          email: student.email,
          phone: student.phone,
          photo: student.photo,
        },
        status: attendance?.status || 'UNMARKED',
        remarks: attendance?.remarks,
        isOverridden: attendance?.isOverridden || false,
        overrideReason: attendance?.overrideReason,
        lastUpdated: attendance?.updatedAt,
        markedBy: attendance?.markedBy,
      };
    });

    rollCallMatrix.sort((a, b) => a.student.fullName.localeCompare(b.student.fullName));

    const summary = rollCallMatrix.reduce((acc, item) => {
      acc.total++;
      if (item.status === 'PRESENT') acc.present++;
      if (item.status === 'ABSENT') acc.absent++;
      if (item.status === 'LATE') acc.late++;
      if (item.status === 'EXCUSED') acc.excused++;
      if (item.status === 'UNMARKED') acc.unmarked++;
      if (item.isOverridden) acc.overridden++;
      return acc;
    }, {
      total: 0,
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      unmarked: 0,
      overridden: 0,
    });

    return { batchId, date, summary, rollCallMatrix };
  }

  // Mark entire batch as present with one click
  async markEntireBatchPresent(batchId, date, markedBy) {
    const students = await Student.findAll({
      where: { batchId, status: 'Active' },
    });

    const attendanceRecords = students.map((student) => ({
      studentId: student.id,
      batchId,
      date: new Date(date),
      status: 'PRESENT',
      markedBy,
    }));

    return this.bulkMarkAttendance(attendanceRecords);
  }
}

module.exports = new AttendanceRepository();
