const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class AttendanceSessionRepository {
  // Normalize date to YYYY-MM-DDT00:00:00.000Z
  normalizeDate(dateInput) {
    const d = new Date(dateInput);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  async getSession(batchId, date) {
    const targetDate = this.normalizeDate(date);
    return prisma.attendanceSession.findUnique({
      where: {
        batchId_date: {
          batchId,
          date: targetDate,
        },
      },
    });
  }

  async startSession(batchId, date) {
    const targetDate = this.normalizeDate(date);
    
    // Check if session already exists
    const existing = await this.getSession(batchId, date);
    if (existing) {
      return existing;
    }

    return prisma.attendanceSession.create({
      data: {
        batchId,
        date: targetDate,
        status: 'ACTIVE',
      },
    });
  }

  async endSession(batchId, date) {
    const targetDate = this.normalizeDate(date);
    
    const existing = await this.getSession(batchId, date);
    if (!existing) {
      // If session doesn't exist, create it as LOCKED directly
      return prisma.attendanceSession.create({
        data: {
          batchId,
          date: targetDate,
          status: 'LOCKED',
        },
      });
    }

    return prisma.attendanceSession.update({
      where: {
        batchId_date: {
          batchId,
          date: targetDate,
        },
      },
      data: {
        status: 'LOCKED',
      },
    });
  }
}

module.exports = new AttendanceSessionRepository();
