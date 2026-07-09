const { Student, Trainer, Batch, User, Course, ActivityLog, Enrollment, Document, Feedback } = require('../models');

class DashboardService {
  async getAdminDashboard() {
    const [
      totalStudents,
      totalTrainers,
      totalBatches,
      pendingApprovals,
      activeCourses,
      recentActivity,
      usersGrouped
    ] = await Promise.all([
      Student.count(),
      Trainer.count(),
      Batch.count(),
      User.count({ where: { status: 'PENDING' } }),
      Course.count({ where: { status: 'Active' } }),
      ActivityLog.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: [{ model: User, as: 'user', required: false }]
      }),
      User.findAll({
        attributes: [
          'status',
          [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      })
    ]);

    const stats = usersGrouped.map(item => ({
      status: item.status,
      _count: parseInt(item.count || 0, 10)
    }));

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
      Student.count(),
      Student.count({ where: { status: 'Active' } }),
      Trainer.count(),
      Course.count(),
      Course.count({ where: { status: 'Active' } }),
      Batch.count(),
      Enrollment.count({ where: { status: 'Pending' } }),
      Document.count({ where: { status: 'PENDING' } }),
      Student.findAll({
        limit: 3,
        order: [['createdAt', 'DESC']]
      }),
      Trainer.findAll({
        limit: 3,
        order: [['createdAt', 'DESC']]
      }),
      Enrollment.findAll({
        limit: 5,
        order: [['enrollmentDate', 'DESC']],
        include: [
          { model: Student, as: 'student', required: false },
          { model: Course, as: 'course', required: false }
        ]
      }),
      Feedback.findAll({
        limit: 3,
        order: [['createdAt', 'DESC']],
        include: [{ model: Student, as: 'student', required: false }]
      }),
      ActivityLog.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: [{ model: User, as: 'user', required: false }]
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
      recentStudents: recentStudents.map(s => s.get({ plain: true })),
      recentTrainers: recentTrainers.map(t => t.get({ plain: true })),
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
    const batchesCount = await Batch.count({ where: { trainerId } });
    return {
      summary: {
        batchesCount
      }
    };
  }

  async getStudentDashboard(studentId) {
    const enrollmentsCount = await Enrollment.count({ where: { studentId } });
    return {
      summary: {
        enrollmentsCount
      }
    };
  }
}

module.exports = new DashboardService();
