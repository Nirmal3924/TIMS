const { getPrisma } = require('../config/db');

class DashboardService {
  async getAdminDashboard() {
    const prisma = getPrisma();

    const [
      totalStudents,
      totalTrainers,
      totalBatches,
      pendingApprovals,
      activeCourses,
      recentActivity,
      stats
    ] = await Promise.all([
      prisma.student.count(),
      prisma.trainer.count(),
      prisma.batch.count(),
      prisma.user.count({ where: { status: 'PENDING' } }),
      prisma.course.count({ where: { status: 'Active' } }),
      prisma.activityLog.findMany({
        take: 5,
        orderBy: [{ createdAt: 'desc' }],
        include: { user: true }
      }),
      // Simple aggregation of statuses for chart or card representation
      prisma.user.groupBy({
        by: ['status'],
        _count: true
      })
    ]);

    return {
      summary: {
        totalStudents,
        totalTrainers,
        totalBatches,
        pendingApprovals,
        activeCourses
      },
      recentActivity: recentActivity.map(log => ({
        id: log.id,
        userId: log.userId,
        userName: log.user?.name || 'System',
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        details: log.details,
        createdAt: log.createdAt
      })),
      stats
    };
  }

  async getHRDashboard() {
    const prisma = getPrisma();

    // Fetch counts and entities needed for HR Dashboard
    const [
      totalStudents,
      activeStudents,
      totalTrainers,
      totalCourses,
      activeCourses,
      totalBatches,
      pendingEnrollmentsCount,
      pendingDocumentsCount,
      recentStudents,
      recentTrainers,
      recentEnrollments,
      recentFeedbacks,
      recentActivity
    ] = await Promise.all([
      prisma.student.count(),
      prisma.student.count({ where: { status: 'Active' } }),
      prisma.trainer.count(),
      prisma.course.count(),
      prisma.course.count({ where: { status: 'Active' } }),
      prisma.batch.count(),
      prisma.enrollment.count({ where: { status: 'Pending' } }),
      prisma.document.count({ where: { status: 'PENDING' } }),
      prisma.student.findMany({
        take: 3,
        orderBy: [{ createdAt: 'desc' }]
      }),
      prisma.trainer.findMany({
        take: 3,
        orderBy: [{ createdAt: 'desc' }]
      }),
      prisma.enrollment.findMany({
        take: 5,
        orderBy: [{ enrollmentDate: 'desc' }],
        include: { student: true, course: true }
      }),
      prisma.feedback.findMany({
        take: 3,
        orderBy: [{ createdAt: 'desc' }],
        include: { student: true }
      }),
      prisma.activityLog.findMany({
        take: 5,
        orderBy: [{ createdAt: 'desc' }],
        include: { user: true }
      })
    ]);

    return {
      summary: {
        totalStudents,
        activeStudents,
        totalTrainers,
        totalCourses,
        activeCourses,
        totalBatches,
        pendingEnrollments: pendingEnrollmentsCount,
        pendingDocuments: pendingDocumentsCount
      },
      recentStudents,
      recentTrainers,
      recentEnrollments: recentEnrollments.map(e => ({
        id: e.id,
        studentName: e.student?.fullName || 'N/A',
        course: e.course?.name || 'N/A',
        date: e.enrollmentDate,
        status: e.status
      })),
      recentFeedbacks: recentFeedbacks.map(f => ({
        id: f.id,
        studentName: f.student?.fullName || 'Anonymous',
        comment: f.comment,
        rating: f.rating,
        course: f.courseId || 'N/A',
        date: f.createdAt
      })),
      recentActivity: recentActivity.map(log => ({
        id: log.id,
        userId: log.userId,
        userName: log.user?.name || 'System',
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        details: log.details,
        createdAt: log.createdAt
      }))
    };
  }

  async getTrainerDashboard(trainerId) {
    const prisma = getPrisma();
    const batchesCount = await prisma.batch.count({ where: { trainerId } });
    return {
      summary: {
        batchesCount
      }
    };
  }

  async getStudentDashboard(studentId) {
    const prisma = getPrisma();
    const enrollmentsCount = await prisma.enrollment.count({ where: { studentId } });
    return {
      summary: {
        enrollmentsCount
      }
    };
  }
}

module.exports = new DashboardService();
