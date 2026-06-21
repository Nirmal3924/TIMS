const feeRepository = require('../repositories/fee.repository');
const AppError = require('../utils/AppError');
const PDFDocument = require('pdfkit');
const { getPrisma } = require('../config/db');
const prisma = getPrisma();

class FeeService {
  // ============================================
  // FEE STRUCTURE CONFIG
  // ============================================
  async createStructure(data) {
    const existing = await feeRepository.getStructureByCourseId(data.courseId);
    if (existing) {
      throw new AppError('Fee structure already exists for this course. Use update instead.', 400);
    }
    return feeRepository.createStructure(data);
  }

  async getStructureByCourseId(courseId) {
    return feeRepository.getStructureByCourseId(courseId);
  }

  async getAllStructures() {
    return feeRepository.getAllStructures();
  }

  async updateStructure(id, data) {
    return feeRepository.updateStructure(id, data);
  }

  async deleteStructure(id) {
    return feeRepository.deleteStructure(id);
  }

  // ============================================
  // STUDENT FEE CALCULATIONS
  // ============================================
  async createStudentFee(data) {
    const finalFee = Number(data.totalFee) - Number(data.discountAmount || 0) - Number(data.scholarshipAmount || 0);
    const pendingAmount = finalFee;

    const studentFeeData = {
      ...data,
      finalFee: Math.max(0, finalFee),
      pendingAmount: Math.max(0, pendingAmount),
      status: 'PENDING',
    };

    return feeRepository.createStudentFee(studentFeeData);
  }

  async applyDiscount(id, discountData) {
    const feeRecord = await feeRepository.getStudentFeeById(id);
    if (!feeRecord) {
      throw new AppError('Student fee record not found', 404);
    }

    const discountAmount = discountData.discountAmount !== undefined ? Number(discountData.discountAmount) : feeRecord.discountAmount;
    const scholarshipAmount = discountData.scholarshipAmount !== undefined ? Number(discountData.scholarshipAmount) : feeRecord.scholarshipAmount;

    const finalFee = Number(feeRecord.totalFee) - discountAmount - scholarshipAmount;
    const pendingAmount = finalFee - feeRecord.paidAmount;

    let status = feeRecord.status;
    if (pendingAmount <= 0) {
      status = 'PAID';
    } else if (feeRecord.paidAmount > 0) {
      status = 'PARTIALLY_PAID';
    } else {
      status = 'PENDING';
    }

    return feeRepository.updateStudentFee(id, {
      discountAmount,
      scholarshipAmount,
      finalFee: Math.max(0, finalFee),
      pendingAmount: Math.max(0, pendingAmount),
      status,
    });
  }

  async getStudentFeeById(id) {
    const record = await feeRepository.getStudentFeeById(id);
    if (!record) {
      throw new AppError('Fee record not found', 404);
    }
    return record;
  }

  async getStudentFees(filters) {
    return feeRepository.getStudentFees(filters);
  }

  // ============================================
  // PAYMENT PROCESSING
  // ============================================
  async recordPayment(paymentData, currentUser) {
    const { studentId, feeRecordId, amount, paymentMethod, transactionId, remarks } = paymentData;

    const feeRecord = await feeRepository.getStudentFeeById(feeRecordId);
    if (!feeRecord) {
      throw new AppError('Student fee record not found', 404);
    }

    if (amount > feeRecord.pendingAmount) {
      throw new AppError(`Payment amount (INR ${amount}) exceeds outstanding dues (INR ${feeRecord.pendingAmount})`, 400);
    }

    const newPaidAmount = feeRecord.paidAmount + amount;
    const newPendingAmount = feeRecord.pendingAmount - amount;

    let status = 'PENDING';
    if (newPendingAmount <= 0) {
      status = 'PAID';
    } else if (newPaidAmount > 0) {
      status = 'PARTIALLY_PAID';
    }

    // Generate unique receipt number: REC-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randStr = Math.floor(1000 + Math.random() * 9000);
    const receiptNumber = `REC-${dateStr}-${randStr}`;

    // Execute updates inside a transaction
    return prisma.$transaction(async (tx) => {
      // 1. Update StudentFee record
      await tx.studentFee.update({
        where: { id: feeRecordId },
        data: {
          paidAmount: newPaidAmount,
          pendingAmount: newPendingAmount,
          status,
        },
      });

      // 2. Create Payment log
      return tx.payment.create({
        data: {
          receiptNumber,
          studentId,
          feeRecordId,
          amount,
          paymentMethod,
          transactionId,
          remarks,
          collectedBy: currentUser.name || currentUser.email || 'System',
          status: 'SUCCESS',
        },
        include: {
          student: true,
          feeRecord: {
            include: { course: true },
          },
        },
      });
    });
  }

  async getPaymentById(id) {
    return feeRepository.getPaymentById(id);
  }

  async getPayments(filters) {
    return feeRepository.getPayments(filters);
  }

  async getPaymentsByStudentId(studentId) {
    return feeRepository.getPaymentsByStudentId(studentId);
  }

  // ============================================
  // REFUND WORKFLOW
  // ============================================
  async createRefundRequest(refundData) {
    const payment = await feeRepository.getPaymentById(refundData.paymentId);
    if (!payment) {
      throw new AppError('Payment transaction not found', 404);
    }

    if (refundData.refundAmount > payment.amount) {
      throw new AppError(`Refund amount (INR ${refundData.refundAmount}) cannot exceed transaction amount (INR ${payment.amount})`, 400);
    }

    return feeRepository.createRefundRequest(refundData);
  }

  async approveRefund(id, adminUser) {
    const request = await feeRepository.getRefundRequestById(id);
    if (!request) {
      throw new AppError('Refund request not found', 404);
    }

    if (request.status !== 'PENDING') {
      throw new AppError(`Refund request is already ${request.status}`, 400);
    }

    return prisma.$transaction(async (tx) => {
      // Update RefundRequest details
      const updatedRequest = await tx.refundRequest.update({
        where: { id },
        data: {
          status: 'APPROVED',
          approvedBy: adminUser.name || adminUser.email || 'Admin',
          approvedAt: new Date(),
        },
      });

      // Update student fee amounts
      const feeRecord = await tx.studentFee.findUnique({
        where: { id: request.payment.feeRecordId },
      });

      if (feeRecord) {
        const newPaidAmount = Math.max(0, feeRecord.paidAmount - request.refundAmount);
        const newPendingAmount = Math.max(0, feeRecord.pendingAmount + request.refundAmount);
        
        let newStatus = 'PENDING';
        if (newPaidAmount > 0 && newPendingAmount > 0) {
          newStatus = 'PARTIALLY_PAID';
        } else if (newPaidAmount === 0) {
          newStatus = 'PENDING';
        } else if (newPendingAmount === 0) {
          newStatus = 'PAID';
        }

        await tx.studentFee.update({
          where: { id: feeRecord.id },
          data: {
            paidAmount: newPaidAmount,
            pendingAmount: newPendingAmount,
            status: newStatus,
          },
        });
      }

      // Mark payment status as REFUNDED
      await tx.payment.update({
        where: { id: request.paymentId },
        data: { status: 'REFUNDED' },
      });

      return updatedRequest;
    });
  }

  async rejectRefund(id, adminUser) {
    const request = await feeRepository.getRefundRequestById(id);
    if (!request) {
      throw new AppError('Refund request not found', 404);
    }

    if (request.status !== 'PENDING') {
      throw new AppError(`Refund request is already ${request.status}`, 400);
    }

    return feeRepository.updateRefundRequest(id, {
      status: 'REJECTED',
      approvedBy: adminUser.name || adminUser.email || 'Admin',
      approvedAt: new Date(),
    });
  }

  async getRefundRequests() {
    return feeRepository.getRefundRequests();
  }

  // ============================================
  // ANALYTICS & DASHBOARD STATS
  // ============================================
  async getFeeStats() {
    return feeRepository.getFeeStats();
  }

  // ============================================
  // RECEIPT GENERATION ENGINE (PDFKIT)
  // ============================================
  async generateReceiptPDF(paymentId) {
    const payment = await feeRepository.getPaymentById(paymentId);
    if (!payment) {
      throw new AppError('Payment details not found', 404);
    }

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50, size: 'A5' });
        const buffers = [];

        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // Header Title
        doc.fillColor('#1e1b4b').fontSize(16).text('TIMS ACADEMY', { align: 'center', underline: true });
        doc.fillColor('#475569').fontSize(8).text('INVOICE / RECEIPT GENERATED SECURELY BY SYSTEM', { align: 'center' });
        doc.moveDown(1.5);

        // Receipt Meta Table
        doc.fillColor('#000000').fontSize(9);
        doc.text(`Receipt Number: ${payment.receiptNumber}`, { font: 'Helvetica-Bold' });
        doc.text(`Payment Date: ${payment.paymentDate.toLocaleString('en-IN')}`);
        doc.text(`Collected By: ${payment.collectedBy}`);
        doc.moveDown(1);

        // Horizontal Line
        doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke('#e2e8f0');
        doc.moveDown(1);

        // Student & Course info
        doc.text(`Student Name: ${payment.student?.fullName || 'N/A'}`);
        doc.text(`Student ID: ${payment.student?.studentId || 'N/A'}`);
        doc.text(`Course: ${payment.feeRecord?.course?.name || 'N/A'}`);
        doc.text(`Batch ID: ${payment.feeRecord?.batchId || 'N/A'}`);
        doc.moveDown(1);

        doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke('#e2e8f0');
        doc.moveDown(1);

        // Financial Details
        doc.text(`Transaction Status: ${payment.status}`, { font: 'Helvetica-Bold' });
        doc.text(`Payment Method: ${payment.paymentMethod}`);
        if (payment.transactionId) {
          doc.text(`Transaction ID: ${payment.transactionId}`);
        }
        if (payment.remarks) {
          doc.text(`Remarks: ${payment.remarks}`);
        }
        doc.moveDown(1);

        // Total Highlight Box
        doc.rect(50, doc.y, doc.page.width - 100, 30).fill('#f1f5f9');
        doc.fillColor('#0f172a').text(`TOTAL AMOUNT PAID: INR ${payment.amount.toLocaleString('en-IN')}`, 60, doc.y - 20, { font: 'Helvetica-Bold' });
        
        doc.moveDown(2);
        doc.fillColor('#64748b').fontSize(8).text('Thank you for choosing TIMS. Please save this receipt for your records.', { align: 'center' });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }

  // ============================================
  // EXPORT REPORTS GENERATOR
  // ============================================
  async generateReport(reportType, format = 'csv') {
    let queryData = [];
    const headers = ['Receipt No', 'Student Name', 'Student ID', 'Course', 'Amount (INR)', 'Method', 'Date', 'Status'];

    if (reportType === 'daily') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      queryData = await prisma.payment.findMany({
        where: { paymentDate: { gte: today } },
        include: { student: true, feeRecord: { include: { course: true } } },
      });
    } else if (reportType === 'monthly') {
      const firstDay = new Date();
      firstDay.setDate(1);
      firstDay.setHours(0, 0, 0, 0);
      queryData = await prisma.payment.findMany({
        where: { paymentDate: { gte: firstDay } },
        include: { student: true, feeRecord: { include: { course: true } } },
      });
    } else {
      // Default: All Payments
      queryData = await prisma.payment.findMany({
        include: { student: true, feeRecord: { include: { course: true } } },
      });
    }

    if (format === 'csv') {
      let csvContent = headers.join(',') + '\n';
      queryData.forEach((p) => {
        const row = [
          p.receiptNumber,
          `"${p.student?.fullName || ''}"`,
          p.student?.studentId || '',
          `"${p.feeRecord?.course?.name || ''}"`,
          p.amount,
          p.paymentMethod,
          p.paymentDate.toISOString().slice(0, 10),
          p.status,
        ];
        csvContent += row.join(',') + '\n';
      });
      return Buffer.from(csvContent, 'utf-8');
    }

    // Default returns plain summary text if other formats are requested but unsupported
    return Buffer.from(JSON.stringify(queryData, null, 2), 'utf-8');
  }
}

module.exports = new FeeService();
