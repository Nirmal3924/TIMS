const { getPrisma } = require('../config/db');
const prisma = getPrisma();

const studentFeeInclude = {
  student: {
    select: {
      id: true,
      studentId: true,
      fullName: true,
      email: true,
      phone: true,
    },
  },
  course: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  batch: {
    select: {
      id: true,
      name: true,
      batchCode: true,
    },
  },
  payments: {
    orderBy: { paymentDate: 'desc' },
  },
};

class FeeRepository {
  // ============================================
  // FEE STRUCTURE OPERATIONS
  // ============================================
  async createStructure(data) {
    return prisma.feeStructure.create({
      data,
      include: { course: true },
    });
  }

  async getStructureById(id) {
    return prisma.feeStructure.findUnique({
      where: { id },
      include: { course: true },
    });
  }

  async getStructureByCourseId(courseId) {
    return prisma.feeStructure.findUnique({
      where: { courseId },
      include: { course: true },
    });
  }

  async getAllStructures() {
    return prisma.feeStructure.findMany({
      include: { course: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStructure(id, data) {
    return prisma.feeStructure.update({
      where: { id },
      data,
      include: { course: true },
    });
  }

  async deleteStructure(id) {
    return prisma.feeStructure.delete({
      where: { id },
    });
  }

  // ============================================
  // STUDENT FEE OPERATIONS
  // ============================================
  async createStudentFee(data) {
    return prisma.studentFee.create({
      data,
      include: studentFeeInclude,
    });
  }

  async getStudentFeeById(id) {
    return prisma.studentFee.findUnique({
      where: { id },
      include: studentFeeInclude,
    });
  }

  async getStudentFees({
    page = 1,
    limit = 10,
    search = '',
    status = '',
    studentId = '',
    courseId = '',
    batchId = '',
  }) {
    const skip = (page - 1) * limit;
    const where = {};

    if (studentId) {
      where.studentId = studentId;
    }
    if (courseId) {
      where.courseId = courseId;
    }
    if (batchId) {
      where.batchId = batchId;
    }
    if (status && status !== 'All') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        {
          student: {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { studentId: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    const [studentFees, total] = await Promise.all([
      prisma.studentFee.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: studentFeeInclude,
      }),
      prisma.studentFee.count({ where }),
    ]);

    return {
      studentFees,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateStudentFee(id, data) {
    return prisma.studentFee.update({
      where: { id },
      data,
      include: studentFeeInclude,
    });
  }

  async deleteStudentFee(id) {
    return prisma.studentFee.delete({
      where: { id },
    });
  }

  // ============================================
  // PAYMENT OPERATIONS
  // ============================================
  async createPayment(data) {
    return prisma.payment.create({
      data,
      include: {
        student: true,
        feeRecord: {
          include: { course: true, batch: true },
        },
      },
    });
  }

  async getPaymentById(id) {
    return prisma.payment.findUnique({
      where: { id },
      include: {
        student: true,
        feeRecord: {
          include: { course: true, batch: true },
        },
      },
    });
  }

  async getPayments({ page = 1, limit = 10, search = '' }) {
    const skip = (page - 1) * limit;
    const where = {};

    if (search) {
      where.OR = [
        { receiptNumber: { contains: search, mode: 'insensitive' } },
        { transactionId: { contains: search, mode: 'insensitive' } },
        {
          student: {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { studentId: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { paymentDate: 'desc' },
        include: {
          student: true,
          feeRecord: {
            include: { course: true },
          },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      payments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getPaymentsByStudentId(studentId) {
    return prisma.payment.findMany({
      where: { studentId },
      orderBy: { paymentDate: 'desc' },
      include: {
        feeRecord: {
          include: { course: true },
        },
      },
    });
  }

  // ============================================
  // REFUND OPERATIONS
  // ============================================
  async createRefundRequest(data) {
    return prisma.refundRequest.create({
      data,
      include: {
        student: true,
        payment: true,
      },
    });
  }

  async getRefundRequestById(id) {
    return prisma.refundRequest.findUnique({
      where: { id },
      include: {
        student: true,
        payment: true,
      },
    });
  }

  async getRefundRequests() {
    return prisma.refundRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        student: true,
        payment: true,
      },
    });
  }

  async updateRefundRequest(id, data) {
    return prisma.refundRequest.update({
      where: { id },
      data,
      include: {
        student: true,
        payment: true,
      },
    });
  }

  // ============================================
  // DASHBOARD ANALYTICS STATS
  // ============================================
  async getFeeStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalCollectedSummary,
      todayCollectedSummary,
      monthlyCollectedSummary,
      pendingFeesSummary,
      overdueFeesCount,
      refundRequestsCount,
    ] = await Promise.all([
      // Total collected
      prisma.payment.aggregate({
        where: { status: 'SUCCESS' },
        _sum: { amount: true },
      }),
      // Today's collection
      prisma.payment.aggregate({
        where: {
          status: 'SUCCESS',
          paymentDate: { gte: today },
        },
        _sum: { amount: true },
      }),
      // Monthly collection
      prisma.payment.aggregate({
        where: {
          status: 'SUCCESS',
          paymentDate: { gte: firstDayOfMonth },
        },
        _sum: { amount: true },
      }),
      // Pending Fees
      prisma.studentFee.aggregate({
        _sum: { pendingAmount: true },
      }),
      // Overdue count
      prisma.studentFee.count({
        where: { status: 'OVERDUE' },
      }),
      // Refund requests count
      prisma.refundRequest.count({
        where: { status: 'PENDING' },
      }),
    ]);

    // Payment method distribution
    const methodDistribution = await prisma.payment.groupBy({
      by: ['paymentMethod'],
      where: { status: 'SUCCESS' },
      _sum: { amount: true },
    });

    // Course-wise collections
    const courseWiseCollections = await prisma.studentFee.groupBy({
      by: ['courseId'],
      _sum: { paidAmount: true },
    });

    const enrichedCourseWise = await Promise.all(
      courseWiseCollections.map(async (item) => {
        const course = await prisma.course.findUnique({
          where: { id: item.courseId },
          select: { name: true, code: true },
        });
        return {
          courseName: course?.name || 'Unknown Course',
          courseCode: course?.code || '',
          amount: item._sum.paidAmount || 0,
        };
      })
    );

    return {
      totalCollected: totalCollectedSummary._sum.amount || 0,
      todayCollection: todayCollectedSummary._sum.amount || 0,
      monthlyCollection: monthlyCollectedSummary._sum.amount || 0,
      pendingFees: pendingFeesSummary._sum.pendingAmount || 0,
      overdueFeesCount,
      refundRequestsCount,
      paymentMethodDistribution: methodDistribution.map((m) => ({
        method: m.paymentMethod,
        amount: m._sum.amount || 0,
      })),
      courseWiseRevenue: enrichedCourseWise,
    };
  }
}

module.exports = new FeeRepository();