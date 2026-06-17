const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class HRRepository {
  // 1. Get Aggregated Metrics for HR Dashboard
  async getHRDashboardSummary() {
    const totalTrainers = await prisma.trainer.count();
    const activeTrainers = await prisma.trainer.count({ where: { status: 'Active' } });
    
    const totalEnrollments = await prisma.enrollment.count();
    const activeEnrollments = await prisma.enrollment.count({ where: { status: 'Active' } });
    const completedEnrollments = await prisma.enrollment.count({ where: { status: 'Completed' } });

    const totalFeedbacks = await prisma.feedback.count();
    const feedbacks = await prisma.feedback.findMany({ select: { rating: true } });
    const avgRating = feedbacks.length > 0 
      ? feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length 
      : 0;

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
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { trainerId: { contains: search } }
      ];
    }

    return prisma.trainer.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
  }

  // 3. Enrollment Audit & Clearance Methods
  async findAllEnrollments(filters = {}) {
    const { search, status, progressThreshold } = filters;
    const where = {};

    if (status && status !== 'All') {
      where.status = status;
    }
    if (progressThreshold === 'Completed') {
      where.progress = 100.0;
    } else if (progressThreshold === 'InProgress') {
      where.progress = { lt: 100.0 };
    }

    if (search) {
      where.student = {
        fullName: { contains: search }
      };
    }

    return prisma.enrollment.findMany({
      where,
      include: {
        student: {
          select: {
            fullName: true,
            email: true,
            studentId: true
          }
        },
        course: {
          select: {
            name: true
          }
        },
        batch: {
          select: {
            batchCode: true
          }
        },
        trainer: {
          select: {
            fullName: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // 4. Update Enrollment Clearance Details
  async updateEnrollmentStatus(id, updateData) {
    return prisma.enrollment.update({
      where: { id },
      data: updateData,
      include: {
        student: true,
        course: true
      }
    });
  }

  // 5. Feedback Management Queries
  async findAllFeedbacks(filters = {}) {
    const { search, minRating } = filters;
    const where = {};

    if (minRating && minRating !== 'All') {
      where.rating = {
        gte: Number(minRating),
        lt: Number(minRating) + 1
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { comment: { contains: search } },
        {
          trainer: {
            fullName: { contains: search }
          }
        }
      ];
    }

    return prisma.feedback.findMany({
      where,
      include: {
        student: {
          select: {
            fullName: true,
            email: true
          }
        },
        trainer: {
          select: {
            fullName: true
          }
        },
        course: {
          select: {
            name: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // 6. Reply to Feedback
  async replyToFeedback(id, responseText) {
    return prisma.feedback.update({
      where: { id },
      data: {
        response: responseText,
        isRead: true,
        respondedAt: new Date()
      }
    });
  }

  // 7. System Audit Log Entries
  async createAuditLog(logData) {
    return prisma.auditLog.create({
      data: {
        userId: logData.userId,
        action: logData.action,
        entityType: logData.entityType,
        entityId: logData.entityId,
        changes: JSON.stringify(logData.changes),
        ipAddress: logData.ipAddress,
        userAgent: logData.userAgent,
        createdAt: new Date()
      }
    });
  }

  // 8. Fetch Audit Logs
  async findAuditLogs(filters = {}) {
    const { search, action } = filters;
    const where = {};

    if (action && action !== 'All') {
      where.action = action;
    }

    if (search) {
      where.OR = [
        { entityType: { contains: search } },
        { userId: { contains: search } }
      ];
    }

    return prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100 // Limit retrieval size to prevent lag
    });
  }
}

module.exports = new HRRepository();
