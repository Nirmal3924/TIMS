const { Op } = require('sequelize');
const { sequelize, Student, Fee, StudentFee, Course, Attendance, Batch, Evaluation, Trainer, Certificate, Payment, RefundRequest } = require('../models');

const toDate = (value) => {
  if (!value) {
    return null;
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const buildDateRange = (filters = {}, startKey = 'startDate', endKey = 'endDate') => {
  const startDate = toDate(filters[startKey]);
  const endDate = toDate(filters[endKey]);

  if (!startDate && !endDate) {
    return null;
  }

  const range = {};
  if (startDate) range[Op.gte] = startDate;
  if (endDate) range[Op.lte] = endDate;
  return range;
};

const hasValue = (value) => value !== undefined && value !== null && value !== '';

const addTextSearch = (where, fields = [], search = '') => {
  const query = String(search || '').trim();
  if (!query) {
    return where;
  }

  const searchLike = `%${query}%`;
  where[Op.or] = fields.map((field) => ({
    [field]: { [Op.iLike]: searchLike },
  }));

  return where;
};

class ReportRepository {
  // ============================================
  // DASHBOARD SUMMARY
  // ============================================

  async getDashboardSummary(filters = {}) {
    const [studentStats, feeStats, attendanceStats, projectStats, certificateStats] = await Promise.all([
      this.getStudentSummary(filters),
      this.getFeeSummary(filters),
      this.getAttendanceSummary(filters),
      this.getProjectSummary(filters),
      this.getCertificateSummary(filters),
    ]);

    return {
      generatedAt: new Date().toISOString(),
      filters: this.normalizeFilters(filters),
      students: studentStats,
      fees: feeStats,
      attendance: attendanceStats,
      projects: projectStats,
      certificates: certificateStats,
    };
  }

  normalizeFilters(filters = {}) {
    return {
      search: filters.search || '',
      status: filters.status || '',
      course: filters.course || '',
      batch: filters.batch || '',
      trainerId: filters.trainerId || '',
      studentId: filters.studentId || '',
      startDate: filters.startDate || filters.from || '',
      endDate: filters.endDate || filters.to || '',
    };
  }

  // ============================================
  // STUDENT ANALYTICS
  // ============================================

  async getStudentSummary(filters = {}) {
    const where = {};

    if (hasValue(filters.status) && filters.status !== 'All') {
      where.status = filters.status;
    }
    if (hasValue(filters.course)) {
      where.course = filters.course;
    }
    if (hasValue(filters.batch)) {
      where.batch = filters.batch;
    }
    if (hasValue(filters.studentId)) {
      where.studentId = { [Op.iLike]: `%${filters.studentId}%` };
    }

    addTextSearch(where, ['fullName', 'email', 'phone', 'studentId', 'course', 'batch', 'college'], filters.search);

    const joiningDateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (joiningDateRange) {
      where.joiningDate = joiningDateRange;
    }

    const [total, active, inactive, recentAdmissions] = await Promise.all([
      Student.count({ where }),
      Student.count({ where: { ...where, status: 'Active' } }),
      Student.count({ where: { ...where, status: 'Inactive' } }),
      Student.count({
        where: {
          ...where,
          joiningDate: {
            [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

    // Group by course
    const byCourseRaw = await Student.findAll({
      attributes: ['course', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      where,
      group: ['course'],
      order: [[sequelize.literal('count'), 'DESC']],
      limit: 10,
    });

    // Group by batch
    const byBatchRaw = await Student.findAll({
      attributes: ['batch', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      where,
      group: ['batch'],
      order: [[sequelize.literal('count'), 'DESC']],
      limit: 10,
    });

    const bucketExpr = sequelize.fn('TO_CHAR', sequelize.col('joining_date'), 'YYYY-MM');

    const admissionTrendRaw = await Student.findAll({
      attributes: [
        [bucketExpr, 'bucket'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        ...where,
        joiningDate: { [Op.ne]: null }
      },
      group: [sequelize.literal('bucket')],
      order: [[sequelize.literal('bucket'), 'ASC']],
      raw: true
    });

    return {
      total,
      active,
      inactive,
      recentAdmissions,
      byCourse: byCourseRaw.map(item => ({
        course: item.getDataValue('course') || 'Unknown',
        count: parseInt(item.getDataValue('count') || 0, 10)
      })),
      byBatch: byBatchRaw.map(item => ({
        batch: item.getDataValue('batch') || 'Unknown',
        count: parseInt(item.getDataValue('count') || 0, 10)
      })),
      admissionTrend: admissionTrendRaw.map(item => ({
        bucket: item.bucket,
        count: parseInt(item.count || 0, 10)
      }))
    };
  }

  async getStudentTrend(filters = {}, months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const where = {
      joiningDate: {
        [Op.gte]: toDate(filters.startDate) || startDate,
      }
    };
    const endDate = toDate(filters.endDate);
    if (endDate) {
      where.joiningDate[Op.lte] = endDate;
    }

    const bucketExpr = sequelize.fn('TO_CHAR', sequelize.col('joining_date'), 'YYYY-MM');

    const rows = await Student.findAll({
      attributes: [
        [bucketExpr, 'bucket'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where,
      group: [sequelize.literal('bucket')],
      order: [[sequelize.literal('bucket'), 'ASC']],
      raw: true
    });

    return rows.map(r => ({
      bucket: r.bucket,
      count: parseInt(r.count || 0, 10)
    }));
  }

  // ============================================
  // FEE ANALYTICS
  // ============================================

  async getFeeSummary(filters = {}) {
    const where = {};
    const studentWhere = {};

    if (hasValue(filters.status) && filters.status !== 'All') {
      where.status = filters.status;
    }
    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }
    if (hasValue(filters.feeType)) {
      where.feeType = { [Op.iLike]: `%${filters.feeType}%` };
    }
    if (hasValue(filters.batch)) {
      studentWhere.batch = filters.batch;
    }
    if (hasValue(filters.course)) {
      studentWhere.course = filters.course;
    }

    addTextSearch(where, ['feeType', 'transactionId', 'receiptNumber', 'remarks'], filters.search);

    const dueDateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (dueDateRange) {
      where.dueDate = dueDateRange;
    }

    const include = [];
    if (Object.keys(studentWhere).length > 0) {
      include.push({
        model: Student,
        as: 'student',
        where: studentWhere,
        required: true
      });
    }

    const [totalFees, paidFees, pendingFees, overdueFees, partialFees, amountStats, byStatusRaw, byFeeTypeRaw] = await Promise.all([
      Fee.count({ where, include }),
      Fee.count({ where: { ...where, status: 'PAID' }, include }),
      Fee.count({ where: { ...where, status: 'PENDING' }, include }),
      Fee.count({ where: { ...where, status: 'OVERDUE' }, include }),
      Fee.count({ where: { ...where, status: 'PARTIAL' }, include }),
      Fee.findOne({
        attributes: [
          [sequelize.fn('SUM', sequelize.col('amount')), 'sumAmount'],
          [sequelize.fn('SUM', sequelize.col('paid_amount')), 'sumPaidAmount'],
          [sequelize.fn('SUM', sequelize.col('remaining_amount')), 'sumRemainingAmount']
        ],
        where,
        include,
        raw: true
      }),
      Fee.findAll({
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
          [sequelize.fn('SUM', sequelize.col('amount')), 'sumAmount'],
          [sequelize.fn('SUM', sequelize.col('paid_amount')), 'sumPaidAmount'],
          [sequelize.fn('SUM', sequelize.col('remaining_amount')), 'sumRemainingAmount']
        ],
        where,
        include,
        group: ['status']
      }),
      Fee.findAll({
        attributes: [
          'feeType',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
          [sequelize.fn('SUM', sequelize.col('amount')), 'sumAmount'],
          [sequelize.fn('SUM', sequelize.col('paid_amount')), 'sumPaidAmount'],
          [sequelize.fn('SUM', sequelize.col('remaining_amount')), 'sumRemainingAmount']
        ],
        where,
        include,
        group: ['feeType'],
        order: [[sequelize.literal('count'), 'DESC']],
        limit: 10
      })
    ]);

    const sumAmount = parseFloat(amountStats?.sumAmount || 0);
    const sumPaidAmount = parseFloat(amountStats?.sumPaidAmount || 0);
    const sumRemainingAmount = parseFloat(amountStats?.sumRemainingAmount || 0);

    const collectionRate = sumAmount ? Number(((sumPaidAmount / sumAmount) * 100).toFixed(2)) : 0;

    // Overdue aging (relative to due_date)
    const intervalExpr = (days) => `NOW() - INTERVAL '${days} days'`;

    const overdueAging = await Fee.findAll({
      attributes: [
        [
          sequelize.literal(`CASE
            WHEN "due_date" < ${intervalExpr(90)} THEN '90+ days'
            WHEN "due_date" < ${intervalExpr(60)} THEN '60-90 days'
            WHEN "due_date" < ${intervalExpr(30)} THEN '30-60 days'
            ELSE '0-30 days'
          END`),
          'bucket'
        ],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('remaining_amount')), 'amount']
      ],
      where: {
        remainingAmount: { [Op.gt]: 0 }
      },
      group: [sequelize.literal('bucket')],
      order: [sequelize.literal('bucket')],
      raw: true
    });

    // Monthly collection trend (grouped by paid_at)
    const paidAtBucket = sequelize.fn('TO_CHAR', sequelize.col('paid_at'), 'YYYY-MM');

    const monthlyCollectionTrendRaw = await Fee.findAll({
      attributes: [
        [paidAtBucket, 'bucket'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('paid_amount')), 'amount']
      ],
      where: {
        paidAt: { [Op.ne]: null }
      },
      group: [sequelize.literal('bucket')],
      order: [[sequelize.literal('bucket'), 'ASC']],
      raw: true
    });

    return {
      totalFees,
      paidFees,
      pendingFees,
      overdueFees,
      partialFees,
      totalAmount: sumAmount,
      totalPaidAmount: sumPaidAmount,
      totalRemainingAmount: sumRemainingAmount,
      collectionRate,
      byStatus: byStatusRaw.map(item => ({
        status: item.getDataValue('status'),
        count: parseInt(item.getDataValue('count') || 0, 10),
        amount: parseFloat(item.getDataValue('sumAmount') || 0),
        paidAmount: parseFloat(item.getDataValue('sumPaidAmount') || 0),
        remainingAmount: parseFloat(item.getDataValue('sumRemainingAmount') || 0),
      })),
      byFeeType: byFeeTypeRaw.map(item => ({
        feeType: item.getDataValue('feeType') || 'Unknown',
        count: parseInt(item.getDataValue('count') || 0, 10),
        amount: parseFloat(item.getDataValue('sumAmount') || 0),
        paidAmount: parseFloat(item.getDataValue('sumPaidAmount') || 0),
        remainingAmount: parseFloat(item.getDataValue('sumRemainingAmount') || 0),
      })),
      overdueAging: overdueAging.map(item => ({
        bucket: item.bucket,
        count: parseInt(item.count || 0, 10),
        amount: parseFloat(item.amount || 0)
      })),
      monthlyCollectionTrend: monthlyCollectionTrendRaw.map(item => ({
        bucket: item.bucket,
        count: parseInt(item.count || 0, 10),
        amount: parseFloat(item.amount || 0)
      }))
    };
  }

  async getFeeAgingReport(filters = {}) {
    const intervalExpr = (days) => `NOW() - INTERVAL '${days} days'`;

    const overdueAging = await Fee.findAll({
      attributes: [
        [
          sequelize.literal(`CASE
            WHEN "due_date" < ${intervalExpr(90)} THEN '90+ days'
            WHEN "due_date" < ${intervalExpr(60)} THEN '60-90 days'
            WHEN "due_date" < ${intervalExpr(30)} THEN '30-60 days'
            ELSE '0-30 days'
          END`),
          'bucket'
        ],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('remaining_amount')), 'amount']
      ],
      where: {
        remainingAmount: { [Op.gt]: 0 }
      },
      group: [sequelize.literal('bucket')],
      order: [sequelize.literal('bucket')],
      raw: true
    });

    return overdueAging.map(item => ({
      bucket: item.bucket,
      count: parseInt(item.count || 0, 10),
      amount: parseFloat(item.amount || 0)
    }));
  }

  // ============================================
  // ATTENDANCE ANALYTICS
  // ============================================

  async getAttendanceSummary(filters = {}) {
    const where = {};
    const studentWhere = {};
    const batchWhere = {};

    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }
    if (hasValue(filters.batch)) {
      batchWhere.batchCode = filters.batch;
    }
    if (hasValue(filters.course)) {
      studentWhere.course = filters.course;
    }

    const include = [];
    if (Object.keys(studentWhere).length > 0) {
      include.push({
        model: Student,
        as: 'student',
        where: studentWhere,
        required: true
      });
    }
    if (Object.keys(batchWhere).length > 0) {
      include.push({
        model: Batch,
        as: 'batch',
        where: batchWhere,
        required: true
      });
    }

    const dateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (dateRange) {
      where.date = dateRange;
    }

    const [totalAttendance, presentCount, absentCount, lateCount, excusedCount, statusBreakdownRaw] = await Promise.all([
      Attendance.count({ where, include }),
      Attendance.count({ where: { ...where, status: 'PRESENT' }, include }),
      Attendance.count({ where: { ...where, status: 'ABSENT' }, include }),
      Attendance.count({ where: { ...where, status: 'LATE' }, include }),
      Attendance.count({ where: { ...where, status: 'EXCUSED' }, include }),
      Attendance.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        where,
        include,
        group: ['status']
      })
    ]);

    const dateBucket = sequelize.fn('TO_CHAR', sequelize.col('date'), 'YYYY-MM');

    const trendRaw = await Attendance.findAll({
      attributes: [
        [dateBucket, 'bucket'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where,
      include,
      group: [sequelize.literal('bucket')],
      order: [[sequelize.literal('bucket'), 'ASC']],
      raw: true
    });

    return {
      totalAttendance,
      presentCount,
      absentCount,
      lateCount,
      excusedCount,
      attendanceRate: totalAttendance
        ? Number((((presentCount + lateCount) / totalAttendance) * 100).toFixed(2))
        : 0,
      statusBreakdown: statusBreakdownRaw.map(item => ({
        status: item.getDataValue('status'),
        count: parseInt(item.getDataValue('count') || 0, 10)
      })),
      trend: trendRaw.map(item => ({
        bucket: item.bucket,
        count: parseInt(item.count || 0, 10)
      }))
    };
  }

  async getAttendanceByBatch(filters = {}) {
    const where = {};
    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }

    const rows = await Attendance.findAll({
      attributes: [
        'batchId',
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where,
      group: ['batchId', 'status'],
      raw: true
    });

    return rows.map(r => ({
      batchId: r.batchId,
      status: r.status,
      _count: { id: parseInt(r.count || 0, 10) }
    }));
  }

  // ============================================
  // PROJECT ANALYTICS
  // ============================================

  async getProjectSummary(filters = {}) {
    const where = {};
    const courseWhere = {};

    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }
    if (hasValue(filters.course)) {
      courseWhere.name = filters.course;
    }
    if (hasValue(filters.status) && filters.status !== 'All') {
      where.status = filters.status;
    }

    addTextSearch(where, ['title', 'description', 'technology', 'githubUrl', 'liveUrl'], filters.search);

    const dateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (dateRange) {
      where.submissionDate = dateRange;
    }

    const include = [];
    if (Object.keys(courseWhere).length > 0) {
      include.push({
        model: Course,
        as: 'course',
        where: courseWhere,
        required: true
      });
    }

    const [totalProjects, pendingProjects, inProgressProjects, completedProjects, evaluatedProjects, byStatusRaw, byCourseRaw] = await Promise.all([
      Project.count({ where, include }),
      Project.count({ where: { ...where, status: 'PENDING' }, include }),
      Project.count({ where: { ...where, status: 'IN_PROGRESS' }, include }),
      Project.count({ where: { ...where, status: 'COMPLETED' }, include }),
      Project.count({ where: { ...where, status: 'EVALUATED' }, include }),
      Project.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        where,
        include,
        group: ['status']
      }),
      Project.findAll({
        attributes: ['courseId', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        where,
        include,
        group: ['courseId']
      })
    ]);

    return {
      totalProjects,
      pendingProjects,
      inProgressProjects,
      completedProjects,
      evaluatedProjects,
      byStatus: byStatusRaw.map(item => ({
        status: item.getDataValue('status'),
        count: parseInt(item.getDataValue('count') || 0, 10)
      })),
      byCourse: byCourseRaw.map(item => ({
        courseId: item.getDataValue('courseId'),
        _count: { id: parseInt(item.getDataValue('count') || 0, 10) }
      }))
    };
  }

  async getProjectEvaluationSummary(filters = {}) {
    const where = {};
    const projectWhere = {};

    if (hasValue(filters.trainerId)) {
      where.trainerId = filters.trainerId;
    }
    if (hasValue(filters.courseId)) {
      projectWhere.courseId = filters.courseId;
    }

    const include = [];
    if (Object.keys(projectWhere).length > 0) {
      include.push({
        model: Project,
        as: 'project',
        where: projectWhere,
        required: true
      });
    }

    const [totalEvaluations, stats, byTrainerRaw] = await Promise.all([
      Evaluation.count({ where, include }),
      Evaluation.findOne({
        attributes: [
          [sequelize.fn('AVG', sequelize.col('marks')), 'avgMarks'],
          [sequelize.fn('SUM', sequelize.col('marks')), 'sumMarks']
        ],
        where,
        include,
        raw: true
      }),
      Evaluation.findAll({
        attributes: [
          'trainerId',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
          [sequelize.fn('AVG', sequelize.col('marks')), 'avgMarks']
        ],
        where,
        include,
        group: ['trainerId'],
        order: [[sequelize.literal('count'), 'DESC']],
        limit: 10
      })
    ]);

    return {
      totalEvaluations,
      averageMarks: parseFloat(stats?.avgMarks || 0),
      totalMarks: parseFloat(stats?.sumMarks || 0),
      byTrainer: byTrainerRaw.map(item => ({
        trainerId: item.getDataValue('trainerId'),
        _count: { id: parseInt(item.getDataValue('count') || 0, 10) },
        _avg: { marks: parseFloat(item.getDataValue('avgMarks') || 0) }
      }))
    };
  }

  // ============================================
  // CERTIFICATE ANALYTICS
  // ============================================

  async getCertificateSummary(filters = {}) {
    const where = {};

    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }
    if (hasValue(filters.status) && filters.status !== 'All') {
      where.status = filters.status;
    }
    if (hasValue(filters.course)) {
      where.course = { [Op.iLike]: `%${filters.course}%` };
    }
    if (hasValue(filters.batch)) {
      where.batch = { [Op.iLike]: `%${filters.batch}%` };
    }

    const dateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (dateRange) {
      where.issueDate = dateRange;
    }

    const [totalCertificates, issuedCertificates, pendingCertificates, revokedCertificates, byStatusRaw] = await Promise.all([
      Certificate.count({ where }),
      Certificate.count({ where: { ...where, status: 'ISSUED' } }),
      Certificate.count({ where: { ...where, status: 'PENDING' } }),
      Certificate.count({ where: { ...where, status: 'REVOKED' } }),
      Certificate.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        where,
        group: ['status']
      })
    ]);

    const issueDateBucket = sequelize.fn('TO_CHAR', sequelize.col('issue_date'), 'YYYY-MM');

    const trendRaw = await Certificate.findAll({
      attributes: [
        [issueDateBucket, 'bucket'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where,
      group: [sequelize.literal('bucket')],
      order: [[sequelize.literal('bucket'), 'ASC']],
      raw: true
    });

    return {
      totalCertificates,
      issuedCertificates,
      pendingCertificates,
      revokedCertificates,
      issuanceRate: totalCertificates ? Number(((issuedCertificates / totalCertificates) * 100).toFixed(2)) : 0,
      byStatus: byStatusRaw.map(item => ({
        status: item.getDataValue('status'),
        count: parseInt(item.getDataValue('count') || 0, 10)
      })),
      issuanceTrend: trendRaw.map(item => ({
        bucket: item.bucket,
        count: parseInt(item.count || 0, 10)
      }))
    };
  }

  // ============================================
  // OPERATIONAL REPORTS
  // ============================================

  async getRevenueTrend(filters = {}, months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const where = {
      paidAt: {
        [Op.ne]: null,
        [Op.gte]: toDate(filters.startDate) || startDate
      }
    };
    if (filters.endDate) {
      where.paidAt[Op.lte] = new Date(filters.endDate);
    }

    const paidAtBucket = sequelize.fn('TO_CHAR', sequelize.col('paid_at'), 'YYYY-MM');

    const rows = await Fee.findAll({
      attributes: [
        [paidAtBucket, 'bucket'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('paid_amount')), 'amount']
      ],
      where,
      group: [sequelize.literal('bucket')],
      order: [[sequelize.literal('bucket'), 'ASC']],
      raw: true
    });

    return rows.map(r => ({
      bucket: r.bucket,
      count: parseInt(r.count || 0, 10),
      amount: parseFloat(r.amount || 0)
    }));
  }

  async getTopCoursesByEnrollment(limit = 10) {
    const stats = await Enrollment.findAll({
      attributes: [
        'courseId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['courseId'],
      order: [[sequelize.literal('count'), 'DESC']],
      limit,
      raw: true
    });

    return stats.map(r => ({
      courseId: r.courseId,
      _count: { id: parseInt(r.count || 0, 10) }
    }));
  }

  async getBatchPerformance(filters = {}) {
    const where = {};
    const courseWhere = {};

    if (hasValue(filters.course)) {
      courseWhere.name = filters.course;
    }

    const include = [{ model: Course, as: 'course' }, { model: Trainer, as: 'trainer' }];
    if (Object.keys(courseWhere).length > 0) {
      include[0].where = courseWhere;
      include[0].required = true;
    }

    const rows = await Batch.findAll({
      where,
      include,
      order: [['createdAt', 'DESC']],
      limit: 20
    });

    return await Promise.all(rows.map(async (batch) => {
      const plain = batch.get({ plain: true });
      const [enrollments, attendances, assignments] = await Promise.all([
        Enrollment.count({ where: { batchId: batch.id } }),
        Attendance.count({ where: { batchId: batch.id } }),
        Assignment.count({ where: { batchId: batch.id } })
      ]);
      plain._count = { enrollments, attendances, assignments };
      return plain;
    }));
  }

  async getOperationalSummary(filters = {}) {
    const [dashboard, revenueTrend, batchPerformance] = await Promise.all([
      this.getDashboardSummary(filters),
      this.getRevenueTrend(filters),
      this.getBatchPerformance(filters),
    ]);

    return {
      ...dashboard,
      revenueTrend,
      batchPerformance,
    };
  }

  // ============================================
  // ANALYTICAL TRACKING FUNCTIONS
  // ============================================

  async getStudentPerformanceTracker(filters = {}) {
    const [totalProjects, avgMarksStats, attendanceStats] = await Promise.all([
      Project.count({ where: { studentId: filters.studentId } }),
      Evaluation.findOne({
        attributes: [
          [sequelize.fn('AVG', sequelize.col('marks')), 'avgMarks'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { studentId: filters.studentId },
        raw: true
      }),
      this.getAttendanceSummary(filters),
    ]);

    return {
      studentId: filters.studentId,
      totalProjects,
      averageMarks: parseFloat(avgMarksStats?.avgMarks || 0),
      totalEvaluations: parseInt(avgMarksStats?.count || 0, 10),
      attendanceRate: attendanceStats.attendanceRate,
      lastUpdated: new Date().toISOString(),
    };
  }

  async getCourseCompletionAnalytics(filters = {}) {
    const where = {};
    if (hasValue(filters.course)) {
      where.name = { [Op.iLike]: `%${filters.course}%` };
    }

    const courses = await Course.findAll({ where });

    return await Promise.all(courses.map(async (course) => {
      const [batchesCount, enrollmentsCount] = await Promise.all([
        Batch.count({ where: { courseId: course.id } }),
        Enrollment.count({ where: { courseId: course.id } })
      ]);

      return {
        courseId: course.id,
        courseName: course.name,
        totalBatches: batchesCount,
        totalEnrollments: enrollmentsCount,
        completionRate: enrollmentsCount > 0 
          ? Math.min(100, Math.floor((enrollmentsCount / (course.capacity || 1)) * 100)) 
          : 0,
      };
    }));
  }

  async getTrainerEfficiencyReport(filters = {}) {
    const where = {};
    if (hasValue(filters.trainerId)) {
      where.id = filters.trainerId;
    }

    const trainers = await Trainer.findAll({
      where,
      limit: 20
    });

    return await Promise.all(trainers.map(async (trainer) => {
      const [batchesCount, evaluationsCount, batches] = await Promise.all([
        Batch.count({ where: { trainerId: trainer.id } }),
        Evaluation.count({ where: { trainerId: trainer.id } }),
        Batch.findAll({ where: { trainerId: trainer.id } })
      ]);

      let totalStudents = 0;
      for (const b of batches) {
        totalStudents += await Enrollment.count({ where: { batchId: b.id } });
      }

      return {
        trainerId: trainer.id,
        trainerName: trainer.fullName,
        totalBatches: batchesCount,
        totalStudents,
        totalEvaluations: evaluationsCount,
        efficiencyScore: batchesCount > 0 ? Math.min(100, (evaluationsCount / batchesCount) * 10) : 0,
      };
    }));
  }

  async getRealTimeAttendanceTracker(date = new Date()) {
    const targetDate = toDate(date) || new Date();
    targetDate.setHours(0, 0, 0, 0);

    const [totalMarked, present, absent, late, byBatchRaw] = await Promise.all([
      Attendance.count({ where: { date: targetDate } }),
      Attendance.count({ where: { date: targetDate, status: 'PRESENT' } }),
      Attendance.count({ where: { date: targetDate, status: 'ABSENT' } }),
      Attendance.count({ where: { date: targetDate, status: 'LATE' } }),
      Attendance.findAll({
        attributes: [
          'batchId',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { date: targetDate },
        group: ['batchId']
      })
    ]);

    return {
      date: targetDate.toISOString(),
      totalMarked,
      present,
      absent,
      late,
      presentRate: totalMarked > 0 ? Number(((present / totalMarked) * 100).toFixed(2)) : 0,
      byBatch: byBatchRaw.map(item => ({
        batchId: item.getDataValue('batchId'),
        _count: { id: parseInt(item.getDataValue('count') || 0, 10) }
      })),
      lastSyncedAt: new Date().toISOString(),
    };
  }

  async getFeeCollectionForecast(filters = {}) {
    const now = new Date();
    const next30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const next90Days = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const [due30, due90, overdue] = await Promise.all([
      Fee.findOne({
        attributes: [
          [sequelize.fn('SUM', sequelize.col('remaining_amount')), 'sumRemaining'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: {
          dueDate: { [Op.gte]: now, [Op.lte]: next30Days },
          status: 'PENDING'
        },
        raw: true
      }),
      Fee.findOne({
        attributes: [
          [sequelize.fn('SUM', sequelize.col('remaining_amount')), 'sumRemaining'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: {
          dueDate: { [Op.gte]: now, [Op.lte]: next90Days },
          status: 'PENDING'
        },
        raw: true
      }),
      Fee.findOne({
        attributes: [
          [sequelize.fn('SUM', sequelize.col('remaining_amount')), 'sumRemaining'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: {
          dueDate: { [Op.lt]: now },
          status: { [Op.in]: ['PENDING', 'OVERDUE'] }
        },
        raw: true
      })
    ]);

    return {
      generatedAt: now.toISOString(),
      next30Days: {
        amount: parseFloat(due30?.sumRemaining || 0),
        count: parseInt(due30?.count || 0, 10)
      },
      next90Days: {
        amount: parseFloat(due90?.sumRemaining || 0),
        count: parseInt(due90?.count || 0, 10)
      },
      overdue: {
        amount: parseFloat(overdue?.sumRemaining || 0),
        count: parseInt(overdue?.count || 0, 10)
      }
    };
  }
}

module.exports = new ReportRepository();
