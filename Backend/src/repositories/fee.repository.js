const { FeeStatus } = require('../config/db');
const { getPrisma } = require('../config/db');

const prisma = getPrisma();

const feeInclude = {
  student: {
    select: {
      id: true,
      studentId: true,
      fullName: true,
      email: true,
      phone: true,
      course: true,
      batch: true,
    },
  },
};

class FeeRepository {
  constructor(prismaClient = prisma) {
    this.prismaClient = prismaClient;
  }

  normalizeAmount(amount) {
    return Number(Number(amount).toFixed(2));
  }

  deriveStatus(paidAmount, remainingAmount) {
    if (remainingAmount <= 0) {
      return FeeStatus.PAID;
    }

    if (paidAmount > 0) {
      return FeeStatus.PARTIAL;
    }

    return FeeStatus.PENDING;
  }

  async withTransaction(operation) {
    return this.prismaClient.$transaction(operation);
  }

  buildWhere(filters = {}) {
    const { search = '', status = '', studentId = '' } = filters;
    const where = {};

    if (studentId) {
      where.studentId = studentId;
    }

    if (status && status !== 'All') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { feeType: { contains: search, mode: 'insensitive' } },
        { transactionId: { contains: search, mode: 'insensitive' } },
        { receiptNumber: { contains: search, mode: 'insensitive' } },
        { remarks: { contains: search, mode: 'insensitive' } },
        {
          student: {
            is: {
              OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { studentId: { contains: search, mode: 'insensitive' } },
              ],
            },
          },
        },
      ];
    }

    return where;
  }

  async getAllFees(filters = {}) {
    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.max(1, filters.limit ?? 10);
    const skip = (page - 1) * limit;
    const where = this.buildWhere(filters);

    const [fees, total] = await this.prismaClient.$transaction([
      this.prismaClient.fee.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: feeInclude,
      }),
      this.prismaClient.fee.count({ where }),
    ]);

    return {
      fees,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getFeeById(id) {
    return this.prismaClient.fee.findUnique({
      where: { id },
      include: feeInclude,
    });
  }

  async getFeeByReceiptNumber(receiptNumber) {
    return this.prismaClient.fee.findFirst({
      where: { receiptNumber },
      include: feeInclude,
    });
  }

  async getFeesByStudentId(studentId, status) {
    return this.prismaClient.fee.findMany({
      where: {
        studentId,
        ...(status && status !== 'All' ? { status } : {}),
      },
      orderBy: { dueDate: 'asc' },
      include: feeInclude,
    });
  }

  async getPendingFeesByStudentId(studentId) {
    return this.prismaClient.fee.findMany({
      where: {
        studentId,
        status: {
          in: [FeeStatus.PENDING, FeeStatus.PARTIAL, FeeStatus.OVERDUE],
        },
      },
      orderBy: { dueDate: 'asc' },
      include: feeInclude,
    });
  }

  async getOverdueFees() {
    return this.prismaClient.fee.findMany({
      where: {
        status: FeeStatus.OVERDUE,
      },
      orderBy: { dueDate: 'asc' },
      include: feeInclude,
    });
  }

  async createFee(data) {
    const paidAmount = this.normalizeAmount(data.paidAmount ?? 0);
    const amount = this.normalizeAmount(data.amount);
    const remainingAmount = this.normalizeAmount(
      data.remainingAmount ?? amount - paidAmount,
    );
    const status = this.deriveStatus(paidAmount, remainingAmount);

    return this.prismaClient.fee.create({
      data: {
        ...data,
        paidAmount,
        remainingAmount,
        status,
        paidAt: status === FeeStatus.PAID ? data.paidAt ?? new Date() : data.paidAt ?? null,
      },
      include: feeInclude,
    });
  }

  async updateFee(id, data) {
    return this.prismaClient.fee.update({
      where: { id },
      data,
      include: feeInclude,
    });
  }

  async deleteFee(id) {
    return this.prismaClient.fee.delete({
      where: { id },
    });
  }

  async recordPayment(feeId, paymentAmount, paymentData = {}) {
    if (paymentAmount <= 0) {
      throw new Error('Payment amount must be greater than zero');
    }

    return this.withTransaction(async (tx) => {
      const fee = await tx.fee.findUnique({
        where: { id: feeId },
      });

      if (!fee) {
        throw new Error('Fee record not found');
      }

      const normalizedPayment = this.normalizeAmount(paymentAmount);
      const newPaidAmount = this.normalizeAmount(fee.paidAmount + normalizedPayment);
      const newRemainingAmount = this.normalizeAmount(fee.remainingAmount - normalizedPayment);

      if (newRemainingAmount < 0) {
        throw new Error('Payment amount exceeds remaining balance');
      }

      const status = this.deriveStatus(newPaidAmount, newRemainingAmount);

      return tx.fee.update({
        where: { id: feeId },
        data: {
          paidAmount: newPaidAmount,
          remainingAmount: newRemainingAmount,
          status,
          paymentMethod: paymentData.paymentMethod ?? fee.paymentMethod,
          transactionId: paymentData.transactionId ?? fee.transactionId,
          receiptNumber: paymentData.receiptNumber ?? fee.receiptNumber,
          remarks: paymentData.remarks ?? fee.remarks,
          paidAt: status === FeeStatus.PAID ? paymentData.paidAt ?? new Date() : fee.paidAt,
        },
        include: feeInclude,
      });
    });
  }

  async adjustFeeAmount(feeId, amount) {
    if (amount <= 0) {
      throw new Error('Fee amount must be greater than zero');
    }

    return this.withTransaction(async (tx) => {
      const fee = await tx.fee.findUnique({
        where: { id: feeId },
      });

      if (!fee) {
        throw new Error('Fee record not found');
      }

      const normalizedAmount = this.normalizeAmount(amount);
      const remainingAmount = this.normalizeAmount(normalizedAmount - fee.paidAmount);

      if (remainingAmount < 0) {
        throw new Error('New fee amount cannot be less than the amount already paid');
      }

      return tx.fee.update({
        where: { id: feeId },
        data: {
          amount: normalizedAmount,
          remainingAmount,
          status: this.deriveStatus(fee.paidAmount, remainingAmount),
          paidAt: remainingAmount === 0 ? fee.paidAt ?? new Date() : fee.paidAt,
        },
        include: feeInclude,
      });
    });
  }

  async getFeeStats() {
    const [totalFees, totalPaidFees, totalPendingFees, totalOverdueFees, feeAmountSummary] =
      await this.prismaClient.$transaction([
        this.prismaClient.fee.count(),
        this.prismaClient.fee.count({ where: { status: FeeStatus.PAID } }),
        this.prismaClient.fee.count({ where: { status: FeeStatus.PENDING } }),
        this.prismaClient.fee.count({ where: { status: FeeStatus.OVERDUE } }),
        this.prismaClient.fee.aggregate({
          _sum: {
            amount: true,
            paidAmount: true,
            remainingAmount: true,
          },
        }),
      ]);

    return {
      totalFees,
      totalPaidFees,
      totalPendingFees,
      totalOverdueFees,
      totalAmount: feeAmountSummary._sum.amount ?? 0,
      totalPaidAmount: feeAmountSummary._sum.paidAmount ?? 0,
      totalRemainingAmount: feeAmountSummary._sum.remainingAmount ?? 0,
    };
  }
}

const feeRepository = new FeeRepository();

module.exports = feeRepository;
module.exports.FeeRepository = FeeRepository;
module.exports.feeRepository = feeRepository;