const feeRepository = require('../repositories/fee.repository');
const AppError = require('../utils/AppError');
const PDFDocument = require('pdfkit');
const { Op } = require('sequelize');
const { sequelize, Enrollment, StudentFee, Payment, Student, Course, Batch, RefundRequest } = require('../models');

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
    const result = await feeRepository.getStudentFees(filters);
    
    if (filters.studentId && result.studentFees && result.studentFees.length === 0) {
      const enrollments = await Enrollment.findAll({
        where: { studentId: filters.studentId },
        include: [
          { model: Course, as: 'course' },
          { model: Batch, as: 'batch' }
        ]
      });
      
      if (enrollments && enrollments.length > 0) {
        for (const enrollment of enrollments) {
          const courseFee = enrollment.course?.fees || enrollment.course?.price || 25000;
          await this.createStudentFee({
            studentId: filters.studentId,
            courseId: enrollment.courseId,
            batchId: enrollment.batchId || null,
            totalFee: courseFee,
            discountAmount: 0,
            scholarshipAmount: 0,
            finalFee: courseFee,
            paidAmount: 0,
            pendingAmount: courseFee,
            status: 'PENDING'
          });
        }
        
        return feeRepository.getStudentFees(filters);
      }
    }
    
    return result;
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
    return sequelize.transaction(async (t) => {
      // 1. Update StudentFee record
      await StudentFee.update(
        {
          paidAmount: newPaidAmount,
          pendingAmount: newPendingAmount,
          status,
        },
        {
          where: { id: feeRecordId },
          transaction: t
        }
      );

      // 2. Create Payment log
      const payment = await Payment.create(
        {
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
        { transaction: t }
      );

      const refreshed = await Payment.findByPk(payment.id, {
        include: [
          { model: Student, as: 'student' },
          {
            model: StudentFee,
            as: 'feeRecord',
            include: [{ model: Course, as: 'course' }]
          }
        ],
        transaction: t
      });

      return refreshed ? refreshed.get({ plain: true }) : null;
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

    return sequelize.transaction(async (t) => {
      // Update RefundRequest details
      await RefundRequest.update(
        {
          status: 'APPROVED',
          approvedBy: adminUser.name || adminUser.email || 'Admin',
          approvedAt: new Date(),
        },
        {
          where: { id },
          transaction: t
        }
      );

      // Update student fee amounts
      const feeRecord = await StudentFee.findByPk(request.payment.feeRecordId, { transaction: t });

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

        await feeRecord.update(
          {
            paidAmount: newPaidAmount,
            pendingAmount: newPendingAmount,
            status: newStatus,
          },
          { transaction: t }
        );
      }

      // Mark payment status as REFUNDED
      await Payment.update(
        { status: 'REFUNDED' },
        {
          where: { id: request.paymentId },
          transaction: t
        }
      );

      const refreshed = await RefundRequest.findByPk(id, { transaction: t });
      return refreshed ? refreshed.get({ plain: true }) : null;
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
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        const buffers = [];

        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // Register custom fonts to support Indian Rupee symbol (₹)
        try {
          doc.registerFont('Arial', 'C:/Windows/Fonts/arial.ttf');
          doc.registerFont('Arial-Bold', 'C:/Windows/Fonts/arialbd.ttf');
          doc.font('Arial');
        } catch (e) {
          doc.font('Helvetica');
        }

        // Helper to format Date & Time
        const formatDateTime = (date) => {
          if (!date) return 'N/A';
          const d = new Date(date);
          const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
          const day = d.getDate();
          const month = months[d.getMonth()];
          const year = d.getFullYear();
          let hours = d.getHours();
          const minutes = String(d.getMinutes()).padStart(2, '0');
          const ampm = hours >= 12 ? 'AM' : 'PM';
          hours = hours % 12;
          hours = hours ? hours : 12;
          return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
        };

        // Resolve receipt number safely
        let receiptNo = payment.receiptNumber || 'N/A';
        if (receiptNo === 'null' || !receiptNo) {
          receiptNo = `REC-2026-${String(payment.id || '').slice(0, 4).toUpperCase()}`;
        }

        // Draw Blue Header Banner
        doc.fillColor('#1e3a8a').rect(0, 0, 595.28, 110).fill();

        // Brand Title
        doc.fillColor('#ffffff').fontSize(22).font('Arial-Bold').text('TIMS ACADEMY', 50, 25);
        doc.fillColor('#93c5fd').fontSize(9).font('Arial').text('Training & Internship Management System', 50, 52);

        // Header Metadata
        doc.fillColor('#ffffff').fontSize(10).font('Arial-Bold').text(`Receipt No: ${receiptNo}`, 350, 25, { width: 195, align: 'right' });
        doc.fillColor('#93c5fd').fontSize(8).font('Arial').text(`Generated: ${formatDateTime(new Date())}`, 350, 42, { width: 195, align: 'right' });

        // Prominent Status Badge (Green "PAID")
        doc.fillColor('#10b981').roundedRect(480, 60, 65, 20, 3).fill();
        doc.fillColor('#ffffff').fontSize(9).font('Arial-Bold').text('PAID', 480, 65, { width: 65, align: 'center' });

        // Helper to draw bordered columns/cards
        const drawCard = (title, items, x, y, width, height) => {
          doc.lineWidth(1).strokeColor('#e2e8f0').roundedRect(x, y, width, height, 6).stroke();
          doc.fillColor('#1e3a8a').fontSize(10).font('Arial-Bold').text(title, x + 12, y + 12);
          
          let currY = y + 32;
          items.forEach(item => {
            doc.fillColor('#64748b').fontSize(8).font('Arial').text(item.label, x + 12, currY, { width: 80 });
            if (item.value === 'PAID') {
              doc.fillColor('#10b981').font('Arial-Bold');
            } else {
              doc.fillColor('#0f172a').font('Arial-Bold');
            }
            doc.fontSize(8).text(item.value || 'N/A', x + 95, currY, { width: width - 107, lineGap: 2 });
            
            const textHeight = doc.heightOfString(item.value || 'N/A', { width: width - 107 });
            currY += Math.max(14, textHeight + 4);
          });
        };

        // Draw Student Card
        const studentItems = [
          { label: 'Student Name:', value: payment.student?.fullName },
          { label: 'Student ID:', value: payment.student?.studentId },
          { label: 'Email:', value: payment.student?.email },
          { label: 'Phone Number:', value: payment.student?.phone },
          { label: 'Course Name:', value: payment.feeRecord?.course?.name || payment.student?.course },
          { label: 'Batch Name:', value: payment.feeRecord?.batch?.batchCode || payment.student?.batch }
        ];
        drawCard('STUDENT INFORMATION', studentItems, 50, 135, 235, 160);

        // Draw Payment Card
        const paymentItems = [
          { label: 'Payment Date:', value: formatDateTime(payment.paymentDate) },
          { label: 'Payment Method:', value: payment.paymentMethod },
          { label: 'Transaction ID:', value: payment.transactionId || 'N/A' },
          { label: 'Collected By:', value: payment.collectedBy || 'System' },
          { label: 'Payment Status:', value: 'PAID' }
        ];
        drawCard('PAYMENT DETAILS', paymentItems, 310, 135, 235, 160);

        // Table Title
        doc.fillColor('#1e3a8a').fontSize(11).font('Arial-Bold').text('FEE SUMMARY BREAKDOWN', 50, 315);

        // Table Header
        doc.fillColor('#f8fafc').rect(50, 330, 495, 22).fill();
        doc.strokeColor('#e2e8f0').lineWidth(1).rect(50, 330, 495, 22).stroke();
        doc.fillColor('#475569').fontSize(8).font('Arial-Bold').text('DESCRIPTION', 62, 337);
        doc.text('AMOUNT', 400, 337, { width: 133, align: 'right' });

        // Render Table Rows
        let rowY = 358;
        const drawRow = (desc, amountVal, isNegative = false, isBold = false) => {
          doc.fillColor(isBold ? '#0f172a' : '#334155').fontSize(9).font(isBold ? 'Arial-Bold' : 'Arial').text(desc, 62, rowY);
          const formattedAmount = `${isNegative ? '-' : ''}₹${Math.abs(amountVal).toLocaleString('en-IN')}`;
          doc.fillColor(isBold ? '#0f172a' : '#334155').fontSize(9).font(isBold ? 'Arial-Bold' : 'Arial').text(formattedAmount, 400, rowY, { width: 133, align: 'right' });
          
          doc.strokeColor('#f1f5f9').lineWidth(1).moveTo(50, rowY + 15).lineTo(545, rowY + 15).stroke();
          rowY += 21;
        };

        const totalCourseFee = payment.feeRecord?.totalFee || 0;
        const discountAmount = (payment.feeRecord?.discountAmount || 0) + (payment.feeRecord?.scholarshipAmount || 0);
        const finalFee = payment.feeRecord?.finalFee || 0;
        const pendingAmount = payment.feeRecord?.pendingAmount || 0;

        drawRow('Course Registration & Tuition Fee', totalCourseFee);
        if (discountAmount > 0) {
          drawRow('Scholarship / Promotional Discount', discountAmount, true);
        }
        drawRow('Tax (GST 0%)', 0);
        drawRow('Final Net Course Fee', finalFee, false, true);
        drawRow('Outstanding Balance Dues', pendingAmount, false, true);

        // Highlight Box: Total Paid in this Transaction
        rowY += 6;
        doc.fillColor('#e0f2fe').rect(50, rowY, 495, 26).fill();
        doc.strokeColor('#bae6fd').lineWidth(1).rect(50, rowY, 495, 26).stroke();
        doc.fillColor('#0369a1').fontSize(9).font('Arial-Bold').text('TOTAL PAID IN THIS TRANSACTION', 62, rowY + 9);
        doc.text(`₹${(payment.amount || 0).toLocaleString('en-IN')}`, 400, rowY + 9, { width: 133, align: 'right' });
        rowY += 38;

        // Remarks Box
        doc.fillColor('#f8fafc').roundedRect(50, rowY, 495, 55, 4).fill();
        doc.strokeColor('#e2e8f0').lineWidth(0.5).roundedRect(50, rowY, 495, 55, 4).stroke();
        doc.fillColor('#1e3a8a').fontSize(8).font('Arial-Bold').text('REMARKS & INSTRUCTIONS', 62, rowY + 10);
        const remarksText = payment.remarks || 'Your payment has been successfully processed. Thank you for choosing TIMS Academy.';
        doc.fillColor('#475569').fontSize(8).font('Arial').text(remarksText, 62, rowY + 22, { width: 471, lineGap: 2 });

        // Fixed Footer at the bottom of the page
        doc.strokeColor('#e2e8f0').lineWidth(0.75).moveTo(50, 745).lineTo(545, 745).stroke();
        doc.fillColor('#64748b').fontSize(8).font('Arial').text('This is a computer-generated receipt and does not require a physical signature.', 50, 755, { align: 'center' });
        doc.text('Support: support@timsacademy.com  |  Website: www.timsacademy.com', 50, 769, { align: 'center' });
        doc.fontSize(7).text(`Generated on: ${formatDateTime(new Date())}  |  Page 1 of 1`, 50, 783, { align: 'center' });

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
      queryData = await Payment.findAll({
        where: { paymentDate: { [Op.gte]: today } },
        include: [
          { model: Student, as: 'student' },
          {
            model: StudentFee,
            as: 'feeRecord',
            include: [{ model: Course, as: 'course' }]
          }
        ],
      });
    } else if (reportType === 'monthly') {
      const firstDay = new Date();
      firstDay.setDate(1);
      firstDay.setHours(0, 0, 0, 0);
      queryData = await Payment.findAll({
        where: { paymentDate: { [Op.gte]: firstDay } },
        include: [
          { model: Student, as: 'student' },
          {
            model: StudentFee,
            as: 'feeRecord',
            include: [{ model: Course, as: 'course' }]
          }
        ],
      });
    } else {
      // Default: All Payments
      queryData = await Payment.findAll({
        include: [
          { model: Student, as: 'student' },
          {
            model: StudentFee,
            as: 'feeRecord',
            include: [{ model: Course, as: 'course' }]
          }
        ],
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

    return Buffer.from(JSON.stringify(queryData, null, 2), 'utf-8');
  }
}

module.exports = new FeeService();
