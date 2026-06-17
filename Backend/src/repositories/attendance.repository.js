const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class AttendanceRepository {
  // ============================================
  // BULK OPERATIONS (Transactional)
  // ============================================

  // Bulk create/update attendance with transaction
  async bulkMarkAttendance(attendanceRecords) {
    return prisma.$transaction(async (tx) => {
      const results = [];

      for (const record of attendanceRecords) {
        const { studentId, batchId, date, status, checkInTime, checkOutTime, remarks, markedBy } = record;

        // Upsert: Create if not exists, update if exists
        const attendance = await tx.attendance.upsert({
          where: {
            studentId_date: {
              studentId,
              date: new Date(date),
            },
          },
          update: {
            status,
            checkInTime: checkInTime ? new Date(checkInTime) : undefined,
            checkOutTime: checkOutTime ? new Date(checkOutTime) : undefined,
            remarks,
            markedBy,
          },
          create: {
            studentId,
            batchId,
            date: new Date(date),
            status,
            checkInTime: checkInTime ? new Date(checkInTime) : undefined,
            checkOutTime: checkOutTime ? new Date(checkOutTime) : undefined,
            remarks,
            markedBy,
          },
        });

        results.push(attendance);
      }

      return results;
    });
  }

  // Bulk create attendance (fail if exists)
  async bulkCreateAttendance(attendanceRecords) {
    return prisma.$transaction(
      attendanceRecords.map((record) =>
        prisma.attendance.create({
          data: {
            studentId: record.studentId,
            batchId: record.batchId,
            date: new Date(record.date),
            status: record.status || 'PRESENT',
            checkInTime: record.checkInTime ? new Date(record.checkInTime) : undefined,
            checkOutTime: record.checkOutTime ? new Date(record.checkOutTime) : undefined,
            remarks: record.remarks,
            markedBy: record.markedBy,
          },
        })
      ),
      {
        isolationLevel: 'Serializable',
      }
    );
  }

  // Bulk update attendance status
  async bulkUpdateAttendanceStatus(ids, status, markedBy) {
    return prisma.attendance.updateMany({
      where: {
        id: { in: ids },
      },
      data: {
        status,
        markedBy,
      },
    });
  }

  // Bulk delete attendance
  async bulkDeleteAttendance(ids) {
    return prisma.$transaction([
      prisma.attendance.deleteMany({
        where: {
          id: { in: ids },
        },
      }),
    ]);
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

    return prisma.attendance.findMany({
      where: {
        batchId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            fullName: true,
            email: true,
            phone: true,
            photo: true,
          },
        },
        batch: {
          select: {
            id: true,
            batchCode: true,
            course: {
              select: {
                name: true,
                code: true,
              },
            },
          },
        },
      },
      orderBy: {
        student: {
          fullName: 'asc',
        },
      },
    });
  }

  // Get attendance by student ID
  async getAttendanceByStudent(studentId, startDate, endDate) {
    const where = {
      studentId,
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    return prisma.attendance.findMany({
      where,
      include: {
        batch: {
          select: {
            id: true,
            batchCode: true,
            course: {
              select: {
                name: true,
                code: true,
              },
            },
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  // Get attendance by batch with date range
  async getAttendanceByBatch(batchId, startDate, endDate) {
    const where = {
      batchId,
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    return prisma.attendance.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            fullName: true,
            photo: true,
          },
        },
      },
      orderBy: [
        { date: 'desc' },
        { student: { fullName: 'asc' } },
      ],
    });
  }

  // Get attendance by ID
  async getAttendanceById(id) {
    return prisma.attendance.findUnique({
      where: { id },
      include: {
        student: true,
        batch: true,
      },
    });
  }

  // Get single attendance record
  async getAttendanceByStudentAndDate(studentId, date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    return prisma.attendance.findFirst({
      where: {
        studentId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        student: true,
        batch: true,
      },
    });
  }

  // Get today's attendance for batch
  async getTodayAttendance(batchId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return prisma.attendance.findMany({
      where: {
        batchId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            fullName: true,
            photo: true,
          },
        },
      },
      orderBy: {
        student: {
          fullName: 'asc',
        },
      },
    });
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get attendance statistics for student
  async getStudentAttendanceStats(studentId, startDate, endDate) {
    const where = {
      studentId,
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const stats = await prisma.attendance.groupBy({
      by: ['status'],
      where,
      _count: true,
    });

    const total = await prisma.attendance.count({ where });

    // Calculate percentages
    const result = {
      total,
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      percentage: 0,
    };

    stats.forEach((stat) => {
      result[stat.status.toLowerCase()] = stat._count;
    });

    // Calculate attendance percentage (present + late / total)
    if (total > 0) {
      result.percentage = Math.round(
        ((result.present + result.late) / total) * 100
      );
    }

    return result;
  }

  // Get attendance statistics for batch
  async getBatchAttendanceStats(batchId, startDate, endDate) {
    const where = {
      batchId,
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const stats = await prisma.attendance.groupBy({
      by: ['status'],
      where,
      _count: true,
    });

    const total = await prisma.attendance.count({ where });
    const uniqueStudents = await prisma.attendance.count({
      where,
      distinct: ['studentId'],
    });

    const result = {
      total,
      uniqueStudents,
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      averageAttendance: 0,
    };

    stats.forEach((stat) => {
      result[stat.status.toLowerCase()] = stat._count;
    });

    // Calculate average attendance rate
    if (total > 0) {
      result.averageAttendance = Math.round(
        ((result.present + result.late) / total) * 100
      );
    }

    return result;
  }

  // Get daily attendance summary
  async getDailyAttendanceSummary(batchId, startDate, endDate) {
    const attendances = await prisma.attendance.findMany({
      where: {
        batchId,
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      },
      select: {
        date: true,
        status: true,
      },
    });

    // Group by date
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

      summary[dateKey][record.status.toLowerCase()]++;
      summary[dateKey].total++;
    });

    return Object.values(summary).sort((a, b) =>
      new Date(a.date) - new Date(b.date)
    );
  }

  // Get attendance trend
  async getAttendanceTrend(batchId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const dailySummary = await this.getDailyAttendanceSummary(
      batchId,
      startDate,
      new Date()
    );

    return dailySummary.map((day) => ({
      ...day,
      attendanceRate: day.total > 0
        ? Math.round(((day.present + day.late) / day.total) * 100)
        : 0,
    }));
  }

  // Get students with low attendance
  async getStudentsWithLowAttendance(batchId, threshold = 75, startDate, endDate) {
    const attendances = await prisma.attendance.findMany({
      where: {
        batchId,
        date: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined,
        },
      },
      select: {
        studentId: true,
        status: true,
      },
    });

    // Group by student
    const studentStats = {};
    attendances.forEach((record) => {
      if (!studentStats[record.studentId]) {
        studentStats[record.studentId] = {
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
        };
      }

      studentStats[record.studentId][record.status.toLowerCase()]++;
      studentStats[record.studentId].total++;
    });

    // Calculate percentages and filter
    const lowAttendanceStudents = [];
    for (const [studentId, stats] of Object.entries(studentStats)) {
      const percentage = stats.total > 0
        ? Math.round(((stats.present + stats.late) / stats.total) * 100)
        : 0;

      if (percentage < threshold) {
        lowAttendanceStudents.push({
          studentId,
          ...stats,
          percentage,
        });
      }
    }

    // Fetch student details
    const studentIds = lowAttendanceStudents.map((s) => s.studentId);
    const students = await prisma.student.findMany({
      where: {
        id: { in: studentIds },
      },
      select: {
        id: true,
        studentId: true,
        fullName: true,
        email: true,
        phone: true,
        photo: true,
      },
    });

    // Merge data
    return lowAttendanceStudents.map((stats) => {
      const student = students.find((s) => s.id === stats.studentId);
      return {
        ...stats,
        student,
      };
    });
  }

  // Get attendance leaderboard (top students)
  async getAttendanceLeaderboard(batchId, limit = 10, startDate, endDate) {
    const attendances = await prisma.attendance.findMany({
      where: {
        batchId,
        date: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined,
        },
      },
      select: {
        studentId: true,
        status: true,
      },
    });

    // Group by student
    const studentStats = {};
    attendances.forEach((record) => {
      if (!studentStats[record.studentId]) {
        studentStats[record.studentId] = {
          total: 0,
          present: 0,
          late: 0,
        };
      }

      studentStats[record.studentId][record.status.toLowerCase()]++;
      studentStats[record.studentId].total++;
    });

    // Calculate percentages
    const leaderboard = Object.entries(studentStats).map(([studentId, stats]) => ({
      studentId,
      ...stats,
      percentage: stats.total > 0
        ? Math.round(((stats.present + stats.late) / stats.total) * 100)
        : 0,
    }));

    // Sort by percentage and take top N
    leaderboard.sort((a, b) => b.percentage - a.percentage);
    const topStudents = leaderboard.slice(0, limit);

    // Fetch student details
    const studentIds = topStudents.map((s) => s.studentId);
    const students = await prisma.student.findMany({
      where: {
        id: { in: studentIds },
      },
      select: {
        id: true,
        studentId: true,
        fullName: true,
        photo: true,
      },
    });

    // Merge data
    return topStudents.map((stats) => {
      const student = students.find((s) => s.id === stats.studentId);
      return {
        ...stats,
        student,
      };
    });
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create single attendance record
  async createAttendance(data) {
    return prisma.attendance.create({
      data: {
        ...data,
        date: new Date(data.date),
        checkInTime: data.checkInTime ? new Date(data.checkInTime) : undefined,
        checkOutTime: data.checkOutTime ? new Date(data.checkOutTime) : undefined,
      },
    });
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update attendance
  async updateAttendance(id, data) {
    return prisma.attendance.update({
      where: { id },
      data: {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
        checkInTime: data.checkInTime ? new Date(data.checkInTime) : undefined,
        checkOutTime: data.checkOutTime ? new Date(data.checkOutTime) : undefined,
      },
    });
  }

  // Update check-out time
  async updateCheckOutTime(id, checkOutTime, markedBy) {
    return prisma.attendance.update({
      where: { id },
      data: {
        checkOutTime: new Date(checkOutTime),
        markedBy,
      },
    });
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete attendance
  async deleteAttendance(id) {
    return prisma.attendance.delete({
      where: { id },
    });
  }

  // Delete attendance by date and batch
  async deleteAttendanceByDateAndBatch(date, batchId) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    return prisma.attendance.deleteMany({
      where: {
        batchId,
        date: {
          gte: startDate,
          lte: endDate,
        },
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

    const count = await prisma.attendance.count({
      where: {
        studentId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    return count > 0;
  }

  // Get attendance count
  async getAttendanceCount(batchId, startDate, endDate) {
    const where = {
      batchId,
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    return prisma.attendance.count({ where });
  }

  // Get unique students count
  async getUniqueStudentsCount(batchId, startDate, endDate) {
    const where = {
      batchId,
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    return prisma.attendance.count({
      where,
      distinct: ['studentId'],
    });
  }

  // ============================================
  // EXPORT OPERATIONS
  // ============================================

  // Export attendance data
  async exportAttendance(batchId, startDate, endDate) {
    return prisma.attendance.findMany({
      where: {
        batchId,
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      },
      include: {
        student: {
          select: {
            studentId: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        batch: {
          select: {
            batchCode: true,
            course: {
              select: {
                name: true,
                code: true,
              },
            },
          },
        },
      },
      orderBy: [
        { date: 'asc' },
        { student: { fullName: 'asc' } },
      ],
    });
  }

  // ============================================
  // CORE ROLL CALL MATRIX OVERRIDE BLOCK
  // ============================================

  // Override attendance with transactional rollback support
  async overrideRollCallMatrix(batchId, date, attendanceOverrides, markedBy) {
    return prisma.$transaction(async (tx) => {
      // Get current attendance records for verification
      const currentRecords = await tx.attendance.findMany({
        where: {
          batchId,
          date: {
            gte: new Date(date),
            lte: new Date(date),
          },
        },
      });

      const results = [];

      for (const override of attendanceOverrides) {
        const { studentId, newStatus, remarks, overrideReason } = override;

        // Upsert the attendance record
        const updatedAttendance = await tx.attendance.upsert({
          where: {
            studentId_date: {
              studentId,
              date: new Date(date),
            },
          },
          create: {
            studentId,
            batchId,
            date: new Date(date),
            status: newStatus,
            remarks: remarks || overrideReason,
            markedBy,
            overrideReason,
            isOverridden: true,
            overriddenAt: new Date(),
            overriddenBy: markedBy,
          },
          update: {
            status: newStatus,
            remarks: remarks || overrideReason,
            markedBy,
            overrideReason,
            isOverridden: true,
            overriddenAt: new Date(),
            overriddenBy: markedBy,
          },
          include: {
            student: true,
          },
        });

        results.push(updatedAttendance);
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
    return prisma.attendance.updateMany({
      where: {
        studentId: { in: studentIds },
        date: {
          gte: new Date(date),
          lte: new Date(date),
        },
      },
      data: {
        isOverridden: false,
        overrideReason: null,
        overriddenAt: null,
        overriddenBy: null,
      },
    });
  }

  // Get override history for a batch and date
  async getRollCallOverrideHistory(batchId, date) {
    return prisma.attendance.findMany({
      where: {
        batchId,
        date: {
          gte: new Date(date),
          lte: new Date(date),
        },
        isOverridden: true,
      },
      include: {
        student: true,
      },
    });
  }

  // Get roll call matrix with override indicators
  async getRollCallMatrix(batchId, date) {
    // First get all active students in the batch
    const students = await prisma.student.findMany({
      where: {
        batchId,
        status: 'Active',
      },
    });

    // Then get attendance records for the date
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const attendances = await prisma.attendance.findMany({
      where: {
        batchId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        student: true,
      },
    });

    // Create a map for quick lookup
    const attendanceMap = {};
    attendances.forEach((att) => {
      attendanceMap[att.studentId] = att;
    });

    // Build the full roll call matrix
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

    // Sort by student name
    rollCallMatrix.sort((a, b) =>
      a.student.fullName.localeCompare(b.student.fullName)
    );

    // Calculate summary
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

    return {
      batchId,
      date,
      summary,
      rollCallMatrix,
    };
  }

  // Mark entire batch as present with one click
  async markEntireBatchPresent(batchId, date, markedBy) {
    const students = await prisma.student.findMany({
      where: {
        batchId,
        status: 'Active',
      },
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
