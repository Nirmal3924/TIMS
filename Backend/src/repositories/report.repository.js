const { Prisma } = require('../config/db');
const { getPrisma } = require('../config/db');
const models = require('../models');

const prisma = getPrisma();
const isSqlite = models.sequelize?.options?.dialect === 'sqlite';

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
    return {};
  }

  return {
    gte: startDate || undefined,
    lte: endDate || undefined,
  };
};

const hasValue = (value) => value !== undefined && value !== null && value !== '';

const addTextSearch = (where, fields = [], search = '') => {
  const query = String(search || '').trim();
  if (!query) {
    return where;
  }

  where.OR = fields.map((field) => ({
    [field]: { contains: query, mode: 'insensitive' },
  }));

  return where;
};

const groupToMap = (rows = [], keyField = 'status', countField = '_count') =>
  rows.reduce((accumulator, row) => {
    accumulator[row[keyField]] = row[countField]?.id || row[countField] || 0;
    return accumulator;
  }, {});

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
      where.studentId = { contains: String(filters.studentId), mode: 'insensitive' };
    }

    addTextSearch(where, ['fullName', 'email', 'phone', 'studentId', 'course', 'batch', 'college'], filters.search);

    const joiningDateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (Object.keys(joiningDateRange).length) {
      where.joiningDate = joiningDateRange;
    }

    const [total, active, inactive, recentAdmissions, byCourse, byBatch] = await Promise.all([
      prisma.student.count({ where }),
      prisma.student.count({ where: { ...where, status: 'Active' } }),
      prisma.student.count({ where: { ...where, status: 'Inactive' } }),
      prisma.student.count({
        where: {
          ...where,
          joiningDate: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.student.groupBy({
        by: ['course'],
        where,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      prisma.student.groupBy({
        by: ['batch'],
        where,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
    ]);

    const admissionTrend = isSqlite
      ? await prisma.$queryRawUnsafe(`
          SELECT
            strftime('%Y-%m', "joining_date") AS bucket,
            CAST(COUNT(*) AS INT) AS count
          FROM "students"
          WHERE 1=1
            ${filters.startDate ? `AND "joining_date" >= '${new Date(filters.startDate).toISOString()}'` : ''}
            ${filters.endDate ? `AND "joining_date" <= '${new Date(filters.endDate).toISOString()}'` : ''}
          GROUP BY 1
          ORDER BY 1 ASC
        `)
      : await prisma.$queryRaw`
          SELECT
            TO_CHAR(DATE_TRUNC('month', "joining_date"), 'YYYY-MM') AS bucket,
            COUNT(*)::int AS count
          FROM "students"
          WHERE (${filters.startDate ? Prisma.sql`"joining_date" >= ${new Date(filters.startDate)}` : Prisma.sql`TRUE`})
            AND (${filters.endDate ? Prisma.sql`"joining_date" <= ${new Date(filters.endDate)}` : Prisma.sql`TRUE`})
          GROUP BY 1
          ORDER BY 1 ASC
        `;

    return {
      total,
      active,
      inactive,
      recentAdmissions,
      byCourse: byCourse.map((item) => ({ course: item.course || 'Unknown', count: item._count.id })),
      byBatch: byBatch.map((item) => ({ batch: item.batch || 'Unknown', count: item._count.id })),
      admissionTrend,
    };
  }

  async getStudentTrend(filters = {}, months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const where = {
      joiningDate: {
        gte: toDate(filters.startDate) || startDate,
        lte: toDate(filters.endDate) || undefined,
      },
    };

    const rows = isSqlite
      ? await prisma.$queryRawUnsafe(`
          SELECT
            strftime('%Y-%m', "joining_date") AS bucket,
            CAST(COUNT(*) AS INT) AS count
          FROM "students"
          WHERE "joining_date" >= '${new Date(where.joiningDate.gte).toISOString()}'
            ${where.joiningDate.lte ? `AND "joining_date" <= '${new Date(where.joiningDate.lte).toISOString()}'` : ''}
          GROUP BY 1
          ORDER BY 1 ASC
        `)
      : await prisma.$queryRaw`
          SELECT
            TO_CHAR(DATE_TRUNC('month', "joining_date"), 'YYYY-MM') AS bucket,
            COUNT(*)::int AS count
          FROM "students"
          WHERE "joining_date" >= ${where.joiningDate.gte}
            ${where.joiningDate.lte ? Prisma.sql`AND "joining_date" <= ${where.joiningDate.lte}` : Prisma.empty}
          GROUP BY 1
          ORDER BY 1 ASC
        `;

    return rows;
  }

  // ============================================
  // FEE ANALYTICS
  // ============================================

  async getFeeSummary(filters = {}) {
    const where = {};
    const studentRelationFilter = {};

    if (hasValue(filters.status) && filters.status !== 'All') {
      where.status = filters.status;
    }

    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }

    if (hasValue(filters.feeType)) {
      where.feeType = { contains: String(filters.feeType), mode: 'insensitive' };
    }

    if (hasValue(filters.batch)) {
      studentRelationFilter.batch = filters.batch;
    }

    if (hasValue(filters.course)) {
      studentRelationFilter.course = filters.course;
    }

    if (Object.keys(studentRelationFilter).length) {
      where.student = { is: studentRelationFilter };
    }

    addTextSearch(where, ['feeType', 'transactionId', 'receiptNumber', 'remarks'], filters.search);

    const dueDateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (Object.keys(dueDateRange).length) {
      where.dueDate = dueDateRange;
    }

    const [totalFees, paidFees, pendingFees, overdueFees, partialFees, amountTotals, byStatus, byFeeType] = await Promise.all([
      prisma.fee.count({ where }),
      prisma.fee.count({ where: { ...where, status: 'PAID' } }),
      prisma.fee.count({ where: { ...where, status: 'PENDING' } }),
      prisma.fee.count({ where: { ...where, status: 'OVERDUE' } }),
      prisma.fee.count({ where: { ...where, status: 'PARTIAL' } }),
      prisma.fee.aggregate({
        where,
        _sum: {
          amount: true,
          paidAmount: true,
          remainingAmount: true,
        },
      }),
      prisma.fee.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
        _sum: { amount: true, paidAmount: true, remainingAmount: true },
      }),
      prisma.fee.groupBy({
        by: ['feeType'],
        where,
        _count: { id: true },
        _sum: { amount: true, paidAmount: true, remainingAmount: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
    ]);

    const collectionRate = amountTotals._sum.amount
      ? Number((((amountTotals._sum.paidAmount || 0) / amountTotals._sum.amount) * 100).toFixed(2))
      : 0;

    const overdueAging = isSqlite
      ? await prisma.$queryRawUnsafe(`
          SELECT
            CASE
              WHEN "due_date" < datetime('now', '-90 days') THEN '90+ days'
              WHEN "due_date" < datetime('now', '-60 days') THEN '60-90 days'
              WHEN "due_date" < datetime('now', '-30 days') THEN '30-60 days'
              ELSE '0-30 days'
            END AS bucket,
            CAST(COUNT(*) AS INT) AS count,
            COALESCE(SUM("remaining_amount"), 0) AS amount
          FROM "student_fees"
          WHERE "remaining_amount" > 0
          GROUP BY 1
          ORDER BY 1
        `)
      : await prisma.$queryRaw`
          SELECT
            CASE
              WHEN "due_date" < NOW() - INTERVAL '90 days' THEN '90+ days'
              WHEN "due_date" < NOW() - INTERVAL '60 days' THEN '60-90 days'
              WHEN "due_date" < NOW() - INTERVAL '30 days' THEN '30-60 days'
              ELSE '0-30 days'
            END AS bucket,
            COUNT(*)::int AS count,
            COALESCE(SUM("remaining_amount"), 0)::float AS amount
          FROM "fees"
          WHERE "remaining_amount" > 0
          GROUP BY 1
          ORDER BY 1
        `;

    const monthlyCollectionTrend = isSqlite
      ? await prisma.$queryRawUnsafe(`
          SELECT
            strftime('%Y-%m', "paid_at") AS bucket,
            CAST(COUNT(*) AS INT) AS count,
            COALESCE(SUM("paid_amount"), 0) AS amount
          FROM "student_fees"
          WHERE "paid_at" IS NOT NULL
            ${filters.startDate ? `AND "paid_at" >= '${new Date(filters.startDate).toISOString()}'` : ''}
            ${filters.endDate ? `AND "paid_at" <= '${new Date(filters.endDate).toISOString()}'` : ''}
          GROUP BY 1
          ORDER BY 1 ASC
        `)
      : await prisma.$queryRaw`
          SELECT
            TO_CHAR(DATE_TRUNC('month', "paid_at"), 'YYYY-MM') AS bucket,
            COUNT(*)::int AS count,
            COALESCE(SUM("paid_amount"), 0)::float AS amount
          FROM "fees"
          WHERE "paid_at" IS NOT NULL
            ${filters.startDate ? Prisma.sql`AND "paid_at" >= ${new Date(filters.startDate)}` : Prisma.empty}
            ${filters.endDate ? Prisma.sql`AND "paid_at" <= ${new Date(filters.endDate)}` : Prisma.empty}
          GROUP BY 1
          ORDER BY 1 ASC
        `;

    return {
      totalFees,
      paidFees,
      pendingFees,
      overdueFees,
      partialFees,
      totalAmount: amountTotals._sum.amount || 0,
      totalPaidAmount: amountTotals._sum.paidAmount || 0,
      totalRemainingAmount: amountTotals._sum.remainingAmount || 0,
      collectionRate,
      byStatus: byStatus.map((item) => ({
        status: item.status,
        count: item._count.id,
        amount: item._sum.amount || 0,
        paidAmount: item._sum.paidAmount || 0,
        remainingAmount: item._sum.remainingAmount || 0,
      })),
      byFeeType: byFeeType.map((item) => ({
        feeType: item.feeType || 'Unknown',
        count: item._count.id,
        amount: item._sum.amount || 0,
        paidAmount: item._sum.paidAmount || 0,
        remainingAmount: item._sum.remainingAmount || 0,
      })),
      overdueAging,
      monthlyCollectionTrend,
    };
  }

  async getFeeAgingReport(filters = {}) {
    const rows = await prisma.$queryRaw`
      SELECT
        CASE
          WHEN "due_date" < NOW() - INTERVAL '90 days' THEN '90+ days'
          WHEN "due_date" < NOW() - INTERVAL '60 days' THEN '60-90 days'
          WHEN "due_date" < NOW() - INTERVAL '30 days' THEN '30-60 days'
          ELSE '0-30 days'
        END AS bucket,
        COUNT(*)::int AS count,
        COALESCE(SUM("remaining_amount"), 0)::float AS amount
      FROM "fees"
      WHERE "remaining_amount" > 0
      GROUP BY 1
      ORDER BY 1
    `;

    return rows;
  }

  // ============================================
  // ATTENDANCE ANALYTICS
  // ============================================

  async getAttendanceSummary(filters = {}) {
    const where = {};
    const studentRelationFilter = {};
    const batchRelationFilter = {};

    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }

    if (hasValue(filters.batch)) {
      batchRelationFilter.batchCode = filters.batch;
    }

    if (hasValue(filters.course)) {
      studentRelationFilter.course = filters.course;
    }

    if (Object.keys(studentRelationFilter).length) {
      where.student = { is: studentRelationFilter };
    }

    if (Object.keys(batchRelationFilter).length) {
      where.batch = { is: batchRelationFilter };
    }

    const dateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (Object.keys(dateRange).length) {
      where.date = dateRange;
    }

    const [totalAttendance, presentCount, absentCount, lateCount, excusedCount, statusBreakdown, trend] = await Promise.all([
      prisma.attendance.count({ where }),
      prisma.attendance.count({ where: { ...where, status: 'PRESENT' } }),
      prisma.attendance.count({ where: { ...where, status: 'ABSENT' } }),
      prisma.attendance.count({ where: { ...where, status: 'LATE' } }),
      prisma.attendance.count({ where: { ...where, status: 'EXCUSED' } }),
      prisma.attendance.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
      }),
      isSqlite
        ? prisma.$queryRawUnsafe(`
            SELECT
              strftime('%Y-%m', "date") AS bucket,
              CAST(COUNT(*) AS INT) AS count
            FROM "attendances"
            WHERE 1 = 1
              ${filters.startDate ? `AND "date" >= '${new Date(filters.startDate).toISOString()}'` : ''}
              ${filters.endDate ? `AND "date" <= '${new Date(filters.endDate).toISOString()}'` : ''}
            GROUP BY 1
            ORDER BY 1 ASC
          `)
        : prisma.$queryRaw`
            SELECT
              TO_CHAR(DATE_TRUNC('month', "date"), 'YYYY-MM') AS bucket,
              COUNT(*)::int AS count
            FROM "attendances"
            WHERE 1 = 1
              ${filters.startDate ? Prisma.sql`AND "date" >= ${new Date(filters.startDate)}` : Prisma.empty}
              ${filters.endDate ? Prisma.sql`AND "date" <= ${new Date(filters.endDate)}` : Prisma.empty}
            GROUP BY 1
            ORDER BY 1 ASC
          `,
    ]);

    return {
      totalAttendance,
      presentCount,
      absentCount,
      lateCount,
      excusedCount,
      attendanceRate: totalAttendance
        ? Number((((presentCount + lateCount) / totalAttendance) * 100).toFixed(2))
        : 0,
      statusBreakdown: statusBreakdown.map((item) => ({ status: item.status, count: item._count.id })),
      trend,
    };
  }

  async getAttendanceByBatch(filters = {}) {
    const rows = await prisma.attendance.groupBy({
      by: ['batchId', 'status'],
      where: {
        ...(hasValue(filters.studentId) ? { studentId: filters.studentId } : {}),
      },
      _count: { id: true },
    });

    return rows;
  }

  // ============================================
  // PROJECT ANALYTICS
  // ============================================

  async getProjectSummary(filters = {}) {
    const where = {};
    const courseRelationFilter = {};

    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }

    if (hasValue(filters.course)) {
      courseRelationFilter.name = filters.course;
    }

    if (Object.keys(courseRelationFilter).length) {
      where.course = { is: courseRelationFilter };
    }

    if (hasValue(filters.status) && filters.status !== 'All') {
      where.status = filters.status;
    }

    addTextSearch(where, ['title', 'description', 'technology', 'githubUrl', 'liveUrl'], filters.search);

    const dateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (Object.keys(dateRange).length) {
      where.submissionDate = dateRange;
    }

    const [totalProjects, pendingProjects, inProgressProjects, completedProjects, evaluatedProjects, byStatus, byCourse] = await Promise.all([
      prisma.project.count({ where }),
      prisma.project.count({ where: { ...where, status: 'PENDING' } }),
      prisma.project.count({ where: { ...where, status: 'IN_PROGRESS' } }),
      prisma.project.count({ where: { ...where, status: 'COMPLETED' } }),
      prisma.project.count({ where: { ...where, status: 'EVALUATED' } }),
      prisma.project.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
      }),
      prisma.project.groupBy({
        by: ['courseId'],
        where,
        _count: { id: true },
      }),
    ]);

    return {
      totalProjects,
      pendingProjects,
      inProgressProjects,
      completedProjects,
      evaluatedProjects,
      byStatus: byStatus.map((item) => ({ status: item.status, count: item._count.id })),
      byCourse,
    };
  }

  async getProjectEvaluationSummary(filters = {}) {
    const where = {};
    const projectRelationFilter = {};

    if (hasValue(filters.trainerId)) {
      where.trainerId = filters.trainerId;
    }

    if (hasValue(filters.courseId)) {
      projectRelationFilter.courseId = filters.courseId;
    }

    if (Object.keys(projectRelationFilter).length) {
      where.project = { is: projectRelationFilter };
    }

    const [totalEvaluations, averageMarks, byTrainer] = await Promise.all([
      prisma.evaluation.count({ where }),
      prisma.evaluation.aggregate({
        where,
        _avg: { marks: true },
        _sum: { marks: true },
      }),
      prisma.evaluation.groupBy({
        by: ['trainerId'],
        where,
        _count: { id: true },
        _avg: { marks: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
    ]);

    return {
      totalEvaluations,
      averageMarks: averageMarks._avg.marks || 0,
      totalMarks: averageMarks._sum.marks || 0,
      byTrainer,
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
      where.course = { contains: String(filters.course), mode: 'insensitive' };
    }

    if (hasValue(filters.batch)) {
      where.batch = { contains: String(filters.batch), mode: 'insensitive' };
    }

    const dateRange = buildDateRange(filters, 'startDate', 'endDate');
    if (Object.keys(dateRange).length) {
      where.issueDate = dateRange;
    }

    const [totalCertificates, issuedCertificates, pendingCertificates, revokedCertificates, byStatus] = await Promise.all([
      prisma.certificate.count({ where }),
      prisma.certificate.count({ where: { ...where, status: 'ISSUED' } }),
      prisma.certificate.count({ where: { ...where, status: 'PENDING' } }),
      prisma.certificate.count({ where: { ...where, status: 'REVOKED' } }),
      prisma.certificate.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
      }),
    ]);

    const issuanceTrend = isSqlite
      ? await prisma.$queryRawUnsafe(`
          SELECT
            strftime('%Y-%m', "issue_date") AS bucket,
            CAST(COUNT(*) AS INT) AS count
          FROM "certificates"
          WHERE 1 = 1
            ${filters.startDate ? `AND "issue_date" >= '${new Date(filters.startDate).toISOString()}'` : ''}
            ${filters.endDate ? `AND "issue_date" <= '${new Date(filters.endDate).toISOString()}'` : ''}
          GROUP BY 1
          ORDER BY 1 ASC
        `)
      : await prisma.$queryRaw`
          SELECT
            TO_CHAR(DATE_TRUNC('month', "issue_date"), 'YYYY-MM') AS bucket,
            COUNT(*)::int AS count
          FROM "certificates"
          WHERE 1 = 1
            ${filters.startDate ? Prisma.sql`AND "issue_date" >= ${new Date(filters.startDate)}` : Prisma.empty}
            ${filters.endDate ? Prisma.sql`AND "issue_date" <= ${new Date(filters.endDate)}` : Prisma.empty}
          GROUP BY 1
          ORDER BY 1 ASC
        `;

    return {
      totalCertificates,
      issuedCertificates,
      pendingCertificates,
      revokedCertificates,
      issuanceRate: totalCertificates ? Number(((issuedCertificates / totalCertificates) * 100).toFixed(2)) : 0,
      byStatus: byStatus.map((item) => ({ status: item.status, count: item._count.id })),
      issuanceTrend,
    };
  }

  // ============================================
  // OPERATIONAL REPORTS
  // ============================================

  async getRevenueTrend(filters = {}, months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const rows = isSqlite
      ? await prisma.$queryRawUnsafe(`
          SELECT
            strftime('%Y-%m', "paid_at") AS bucket,
            CAST(COUNT(*) AS INT) AS count,
            COALESCE(SUM("paid_amount"), 0) AS amount
          FROM "student_fees"
          WHERE "paid_at" IS NOT NULL
            AND "paid_at" >= '${new Date(toDate(filters.startDate) || startDate).toISOString()}'
            ${filters.endDate ? `AND "paid_at" <= '${new Date(filters.endDate).toISOString()}'` : ''}
          GROUP BY 1
          ORDER BY 1 ASC
        `)
      : await prisma.$queryRaw`
          SELECT
            TO_CHAR(DATE_TRUNC('month', "paid_at"), 'YYYY-MM') AS bucket,
            COUNT(*)::int AS count,
            COALESCE(SUM("paid_amount"), 0)::float AS amount
          FROM "fees"
          WHERE "paid_at" IS NOT NULL
            AND "paid_at" >= ${toDate(filters.startDate) || startDate}
            ${filters.endDate ? Prisma.sql`AND "paid_at" <= ${new Date(filters.endDate)}` : Prisma.empty}
          GROUP BY 1
          ORDER BY 1 ASC
        `;

    return rows;
  }

  async getTopCoursesByEnrollment(limit = 10) {
    const courses = await prisma.enrollment.groupBy({
      by: ['courseId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });

    return courses;
  }

  async getBatchPerformance(filters = {}) {
    const where = {};
    const courseRelationFilter = {};

    if (hasValue(filters.course)) {
      courseRelationFilter.name = filters.course;
    }

    if (Object.keys(courseRelationFilter).length) {
      where.course = { is: courseRelationFilter };
    }

    const rows = await prisma.batch.findMany({
      where,
      include: {
        course: true,
        trainer: true,
        _count: {
          select: {
            enrollments: true,
            attendances: true,
            assignments: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return rows;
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
    const where = {};
    const studentRelationFilter = {};

    if (hasValue(filters.studentId)) {
      where.studentId = filters.studentId;
    }

    if (hasValue(filters.course)) {
      studentRelationFilter.course = filters.course;
    }

    if (hasValue(filters.batch)) {
      studentRelationFilter.batch = filters.batch;
    }

    if (Object.keys(studentRelationFilter).length) {
      where.student = { is: studentRelationFilter };
    }

    const [totalProjects, avgMarks, attendanceStats] = await Promise.all([
      prisma.project.count({ where: { studentId: filters.studentId } }),
      prisma.evaluation.aggregate({
        where: { studentId: filters.studentId },
        _avg: { marks: true },
        _count: { id: true },
      }),
      this.getAttendanceSummary(filters),
    ]);

    return {
      studentId: filters.studentId,
      totalProjects,
      averageMarks: avgMarks._avg.marks || 0,
      totalEvaluations: avgMarks._count.id,
      attendanceRate: attendanceStats.attendanceRate,
      lastUpdated: new Date().toISOString(),
    };
  }

  async getCourseCompletionAnalytics(filters = {}) {
    const where = {};

    if (hasValue(filters.course)) {
      where.name = { contains: filters.course, mode: 'insensitive' };
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        _count: {
          select: {
            batches: true,
            enrollments: true,
          },
        },
      },
    });

    return courses.map((course) => ({
      courseId: course.id,
      courseName: course.name,
      totalBatches: course._count.batches,
      totalEnrollments: course._count.enrollments,
      completionRate: course._count.enrollments > 0 
        ? Math.min(100, Math.floor((course._count.enrollments / (course.capacity || 1)) * 100)) 
        : 0,
    }));
  }

  async getTrainerEfficiencyReport(filters = {}) {
    const where = {};

    if (hasValue(filters.trainerId)) {
      where.id = filters.trainerId;
    }

    const trainers = await prisma.trainer.findMany({
      where,
      include: {
        _count: {
          select: {
            batches: true,
            evaluations: true,
          },
        },
        batches: {
          include: {
            _count: { select: { enrollments: true } },
          },
        },
      },
      take: 20,
    });

    return trainers.map((trainer) => ({
      trainerId: trainer.id,
      trainerName: trainer.fullName,
      totalBatches: trainer._count.batches,
      totalStudents: trainer.batches.reduce((sum, b) => sum + b._count.enrollments, 0),
      totalEvaluations: trainer._count.evaluations,
      efficiencyScore: trainer._count.batches > 0 ? Math.min(100, trainer._count.evaluations / trainer._count.batches * 10) : 0,
    }));
  }

  async getRealTimeAttendanceTracker(date = new Date()) {
    const targetDate = toDate(date) || new Date();
    const where = { date: targetDate };

    const [totalMarked, present, absent, late, byBatch] = await Promise.all([
      prisma.attendance.count({ where }),
      prisma.attendance.count({ where: { ...where, status: 'PRESENT' } }),
      prisma.attendance.count({ where: { ...where, status: 'ABSENT' } }),
      prisma.attendance.count({ where: { ...where, status: 'LATE' } }),
      prisma.attendance.groupBy({
        by: ['batchId'],
        where,
        _count: { id: true },
      }),
    ]);

    return {
      date: targetDate.toISOString(),
      totalMarked,
      present,
      absent,
      late,
      presentRate: totalMarked > 0 ? Number(((present / totalMarked) * 100).toFixed(2)) : 0,
      byBatch,
      lastSyncedAt: new Date().toISOString(),
    };
  }

  async getFeeCollectionForecast(filters = {}) {
    const now = new Date();
    const next30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const next90Days = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const [dueNext30Days, dueNext90Days, overdueTotal] = await Promise.all([
      prisma.fee.aggregate({
        where: {
          dueDate: { gte: now, lte: next30Days },
          status: 'PENDING',
        },
        _sum: { remainingAmount: true },
        _count: { id: true },
      }),
      prisma.fee.aggregate({
        where: {
          dueDate: { gte: now, lte: next90Days },
          status: 'PENDING',
        },
        _sum: { remainingAmount: true },
        _count: { id: true },
      }),
      prisma.fee.aggregate({
        where: {
          dueDate: { lt: now },
          status: { in: ['PENDING', 'OVERDUE'] },
        },
        _sum: { remainingAmount: true },
        _count: { id: true },
      }),
    ]);

    return {
      generatedAt: now.toISOString(),
      next30Days: {
        amount: dueNext30Days._sum.remainingAmount || 0,
        count: dueNext30Days._count.id,
      },
      next90Days: {
        amount: dueNext90Days._sum.remainingAmount || 0,
        count: dueNext90Days._count.id,
      },
      overdue: {
        amount: overdueTotal._sum.remainingAmount || 0,
        count: overdueTotal._count.id,
      },
    };
  }
}

module.exports = new ReportRepository();
