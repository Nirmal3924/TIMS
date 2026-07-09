const { Op } = require('sequelize');
const { sequelize, FeeStructure, Course, StudentFee, Student, Batch, Payment, RefundRequest } = require('../models');

const studentFeeInclude = [
  {
    model: Student,
    as: 'student',
    attributes: ['id', 'studentId', 'fullName', 'email', 'phone']
  },
  {
    model: Course,
    as: 'course',
    attributes: ['id', 'name', 'code']
  },
  {
    model: Batch,
    as: 'batch',
    attributes: ['id', 'name', 'batchCode']
  },
  {
    model: Payment,
    as: 'payments'
  }
];

class FeeRepository {
  // ============================================
  // FEE STRUCTURE OPERATIONS
  // ============================================
  async createStructure(data) {
    const structure = await FeeStructure.create(data);
    const refreshed = await FeeStructure.findByPk(structure.id, {
      include: [{ model: Course, as: 'course' }]
    });
    return refreshed.get({ plain: true });
  }

  async getStructureById(id) {
    const structure = await FeeStructure.findByPk(id, {
      include: [{ model: Course, as: 'course' }]
    });
    return structure ? structure.get({ plain: true }) : null;
  }

  async getStructureByCourseId(courseId) {
    const structure = await FeeStructure.findOne({
      where: { courseId },
      include: [{ model: Course, as: 'course' }]
    });
    return structure ? structure.get({ plain: true }) : null;
  }

  async getAllStructures() {
    const structures = await FeeStructure.findAll({
      include: [{ model: Course, as: 'course' }],
      order: [['createdAt', 'DESC']]
    });
    return structures.map(s => s.get({ plain: true }));
  }

  async updateStructure(id, data) {
    const structure = await FeeStructure.findByPk(id);
    if (!structure) return null;
    await structure.update(data);
    const refreshed = await FeeStructure.findByPk(id, {
      include: [{ model: Course, as: 'course' }]
    });
    return refreshed.get({ plain: true });
  }

  async deleteStructure(id) {
    const structure = await FeeStructure.findByPk(id);
    if (!structure) return null;
    const data = structure.get({ plain: true });
    await structure.destroy();
    return data;
  }

  // ============================================
  // STUDENT FEE OPERATIONS
  // ============================================
  async createStudentFee(data) {
    const record = await StudentFee.create(data);
    const refreshed = await StudentFee.findByPk(record.id, {
      include: studentFeeInclude,
      order: [[{ model: Payment, as: 'payments' }, 'paymentDate', 'DESC']]
    });
    return refreshed.get({ plain: true });
  }

  async getStudentFeeById(id) {
    const record = await StudentFee.findByPk(id, {
      include: studentFeeInclude,
      order: [[{ model: Payment, as: 'payments' }, 'paymentDate', 'DESC']]
    });
    return record ? record.get({ plain: true }) : null;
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
    const offset = (page - 1) * limit;
    const where = {};

    if (studentId) where.studentId = studentId;
    if (courseId) where.courseId = courseId;
    if (batchId) where.batchId = batchId;
    if (status && status !== 'All') where.status = status;

    const include = [...studentFeeInclude];

    if (search) {
      const searchLike = `%${search}%`;
      include[0] = {
        ...include[0],
        where: {
          [Op.or]: [
            { fullName: { [Op.iLike]: searchLike } },
            { email: { [Op.iLike]: searchLike } },
            { studentId: { [Op.iLike]: searchLike } }
          ]
        },
        required: true
      };
    }

    const { rows: studentFees, count: total } = await StudentFee.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC'], [{ model: Payment, as: 'payments' }, 'paymentDate', 'DESC']],
      include,
      distinct: true
    });

    return {
      studentFees: studentFees.map(sf => sf.get({ plain: true })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateStudentFee(id, data) {
    const record = await StudentFee.findByPk(id);
    if (!record) return null;
    await record.update(data);
    const refreshed = await StudentFee.findByPk(id, {
      include: studentFeeInclude,
      order: [[{ model: Payment, as: 'payments' }, 'paymentDate', 'DESC']]
    });
    return refreshed.get({ plain: true });
  }

  async deleteStudentFee(id) {
    const record = await StudentFee.findByPk(id);
    if (!record) return null;
    const data = record.get({ plain: true });
    await record.destroy();
    return data;
  }

  // ============================================
  // PAYMENT OPERATIONS
  // ============================================
  async createPayment(data) {
    const payment = await Payment.create(data);
    const refreshed = await Payment.findByPk(payment.id, {
      include: [
        { model: Student, as: 'student' },
        {
          model: StudentFee,
          as: 'feeRecord',
          include: [
            { model: Course, as: 'course' },
            { model: Batch, as: 'batch' }
          ]
        }
      ]
    });
    return refreshed.get({ plain: true });
  }

  async getPaymentById(id) {
    const payment = await Payment.findByPk(id, {
      include: [
        { model: Student, as: 'student' },
        {
          model: StudentFee,
          as: 'feeRecord',
          include: [
            { model: Course, as: 'course' },
            { model: Batch, as: 'batch' }
          ]
        }
      ]
    });
    return payment ? payment.get({ plain: true }) : null;
  }

  async getPayments({ page = 1, limit = 10, search = '' }) {
    const offset = (page - 1) * limit;
    const where = {};
    const include = [
      { model: Student, as: 'student' },
      {
        model: StudentFee,
        as: 'feeRecord',
        include: [{ model: Course, as: 'course' }]
      }
    ];

    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { receiptNumber: { [Op.iLike]: searchLike } },
        { transactionId: { [Op.iLike]: searchLike } }
      ];
      // We can also search in Student fields
      include[0] = {
        ...include[0],
        where: {
          [Op.or]: [
            { fullName: { [Op.iLike]: searchLike } },
            { studentId: { [Op.iLike]: searchLike } }
          ]
        },
        required: false // Optional OR relation can be tricky, keep it required: false unless fully matched
      };
    }

    const { rows: payments, count: total } = await Payment.findAndCountAll({
      where,
      limit,
      offset,
      order: [['paymentDate', 'DESC']],
      include,
      distinct: true
    });

    return {
      payments: payments.map(p => p.get({ plain: true })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getPaymentsByStudentId(studentId) {
    const payments = await Payment.findAll({
      where: { studentId },
      order: [['paymentDate', 'DESC']],
      include: [
        {
          model: StudentFee,
          as: 'feeRecord',
          include: [{ model: Course, as: 'course' }]
        }
      ]
    });
    return payments.map(p => p.get({ plain: true }));
  }

  // ============================================
  // REFUND OPERATIONS
  // ============================================
  async createRefundRequest(data) {
    const request = await RefundRequest.create(data);
    const refreshed = await RefundRequest.findByPk(request.id, {
      include: [
        { model: Student, as: 'student' },
        { model: Payment, as: 'payment' }
      ]
    });
    return refreshed.get({ plain: true });
  }

  async getRefundRequestById(id) {
    const request = await RefundRequest.findByPk(id, {
      include: [
        { model: Student, as: 'student' },
        { model: Payment, as: 'payment' }
      ]
    });
    return request ? request.get({ plain: true }) : null;
  }

  async getRefundRequests() {
    const requests = await RefundRequest.findAll({
      order: [['createdAt', 'DESC']],
      include: [
        { model: Student, as: 'student' },
        { model: Payment, as: 'payment' }
      ]
    });
    return requests.map(r => r.get({ plain: true }));
  }

  async updateRefundRequest(id, data) {
    const request = await RefundRequest.findByPk(id);
    if (!request) return null;
    await request.update(data);
    const refreshed = await RefundRequest.findByPk(id, {
      include: [
        { model: Student, as: 'student' },
        { model: Payment, as: 'payment' }
      ]
    });
    return refreshed.get({ plain: true });
  }

  // ============================================
  // DASHBOARD ANALYTICS STATS
  // ============================================
  async getFeeStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalCollected,
      todayCollection,
      monthlyCollection,
      pendingFees,
      overdueFeesCount,
      refundRequestsCount,
    ] = await Promise.all([
      Payment.sum('amount', { where: { status: 'SUCCESS' } }),
      Payment.sum('amount', {
        where: {
          status: 'SUCCESS',
          paymentDate: { [Op.gte]: today }
        }
      }),
      Payment.sum('amount', {
        where: {
          status: 'SUCCESS',
          paymentDate: { [Op.gte]: firstDayOfMonth }
        }
      }),
      StudentFee.sum('pendingAmount'),
      StudentFee.count({ where: { status: 'OVERDUE' } }),
      RefundRequest.count({ where: { status: 'PENDING' } }),
    ]);

    // Payment method distribution
    const methodDistribution = await Payment.findAll({
      attributes: [
        'paymentMethod',
        [sequelize.fn('SUM', sequelize.col('amount')), 'totalAmount']
      ],
      where: { status: 'SUCCESS' },
      group: ['paymentMethod']
    });

    // Course-wise collections
    const courseWiseCollections = await StudentFee.findAll({
      attributes: [
        'courseId',
        [sequelize.fn('SUM', sequelize.col('paid_amount')), 'totalPaid']
      ],
      group: ['courseId']
    });

    const enrichedCourseWise = await Promise.all(
      courseWiseCollections.map(async (item) => {
        const course = await Course.findByPk(item.courseId, {
          attributes: ['name', 'code']
        });
        return {
          courseName: course?.name || 'Unknown Course',
          courseCode: course?.code || '',
          amount: parseFloat(item.getDataValue('totalPaid') || 0)
        };
      })
    );

    return {
      totalCollected: totalCollected || 0,
      todayCollection: todayCollection || 0,
      monthlyCollection: monthlyCollection || 0,
      pendingFees: pendingFees || 0,
      overdueFeesCount,
      refundRequestsCount,
      paymentMethodDistribution: methodDistribution.map((m) => ({
        method: m.paymentMethod,
        amount: parseFloat(m.getDataValue('totalAmount') || 0)
      })),
      courseWiseRevenue: enrichedCourseWise
    };
  }
}

module.exports = new FeeRepository();