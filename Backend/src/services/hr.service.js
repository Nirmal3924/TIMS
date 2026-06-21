const hrRepository = require('../repositories/hr.repository');
const AppError = require('../utils/AppError');

class HRService {
  // 1. Fetch HR Dashboard Metrics
  async getHRDashboardSummary() {
    try {
      const summary = await hrRepository.getHRDashboardSummary();
      return {
        success: true,
        data: summary,
      };
    } catch (error) {
      throw new AppError('Failed to calculate HR statistics summary', 500);
    }
  }

  // 2. Fetch all trainers with filters
  async getAllTrainers(filters = {}) {
    try {
      const trainers = await hrRepository.findAllTrainers(filters);
      return {
        success: true,
        data: trainers,
      };
    } catch (error) {
      throw new AppError('Failed to retrieve trainers data collection', 500);
    }
  }

  // 3. Fetch all enrollments with filters
  async getAllEnrollments(filters = {}) {
    try {
      const enrollments = await hrRepository.findAllEnrollments(filters);
      return {
        success: true,
        data: enrollments,
      };
    } catch (error) {
      throw new AppError('Failed to retrieve enrollment audit logs', 500);
    }
  }

  // 4. Update student enrollment clearance (status, progress, grade, remarks)
  async updateEnrollmentClearance(id, updateData, operatorUser, clientIp, userAgent) {
    try {
      // Validate clearance params
      if (updateData.progress !== undefined && (updateData.progress < 0 || updateData.progress > 100)) {
        throw new AppError('Course progress percentage must be between 0 and 100', 400);
      }

      const updated = await hrRepository.updateEnrollmentStatus(id, updateData);

      // System audit log integration
      await hrRepository.createAuditLog({
        userId: operatorUser || 'SYSTEM',
        action: 'UPDATE',
        entityType: 'Enrollment',
        entityId: id,
        changes: updateData,
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System Internal',
      });

      return {
        success: true,
        data: updated,
        message: 'Enrollment status updated and logged in audit log successfully.',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to update enrollment clearance: ${error.message}`, 500);
    }
  }

  // 5. Fetch all student feedbacks
  async getAllFeedbacks(filters = {}) {
    try {
      const feedbacks = await hrRepository.findAllFeedbacks(filters);
      return {
        success: true,
        data: feedbacks,
      };
    } catch (error) {
      throw new AppError('Failed to fetch reviews collection', 500);
    }
  }

  // 6. Reply to feedback
  async replyToFeedback(id, responseText, operatorUser, clientIp, userAgent) {
    try {
      if (!responseText || !responseText.trim()) {
        throw new AppError('Response comment text is required', 400);
      }

      const updated = await hrRepository.replyToFeedback(id, responseText);

      // System audit log integration
      await hrRepository.createAuditLog({
        userId: operatorUser || 'SYSTEM',
        action: 'UPDATE',
        entityType: 'Feedback',
        entityId: id,
        changes: { response: responseText, isRead: true },
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System Internal',
      });

      return {
        success: true,
        data: updated,
        message: 'Response dispatched and cataloged successfully.',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to reply to feedback: ${error.message}`, 500);
    }
  }

  // 7. System Audit Logs Retrieval
  async getAllAuditLogs(filters = {}) {
    try {
      const logs = await hrRepository.findAuditLogs(filters);
      return {
        success: true,
        data: logs,
      };
    } catch (error) {
      throw new AppError('Failed to retrieve system operations history log', 500);
    }
  }

  // 8. Helper to evaluate mandatory documents for a student
  _evaluateDocuments(userDocs = []) {
    const mandatoryTypes = ['RESUME', 'IDENTITY_CARD', 'QUALIFICATION_CERTIFICATE'];
    const uploadedTypes = userDocs
      .filter(d => !d.deletedAt)
      .map(d => d.documentType.toUpperCase());

    const missing = [];
    let uploadedCount = 0;

    if (!uploadedTypes.includes('RESUME')) missing.push('Resume/CV');
    else uploadedCount++;

    if (!uploadedTypes.includes('IDENTITY_CARD')) missing.push('Aadhaar Card (Identity Document)');
    else uploadedCount++;

    if (!uploadedTypes.includes('QUALIFICATION_CERTIFICATE')) missing.push('Qualification Certificate');
    else uploadedCount++;

    const isComplete = missing.length === 0;
    const progressPercent = Math.round((uploadedCount / 3) * 100);

    return {
      isComplete,
      missing,
      uploadedCount,
      progressPercent,
      totalMandatory: 3
    };
  }

  // 9. Fetch all enrollment requests with missing doc computations
  async getEnrollmentRequests(filters = {}) {
    try {
      const enrollments = await hrRepository.findAllEnrollments(filters);
      const mapped = await Promise.all(enrollments.map(async (e) => {
        let userDocs = [];
        if (e.student && e.student.userId) {
          userDocs = await hrRepository.findUserDocuments(e.student.userId);
        }
        const docEvaluation = this._evaluateDocuments(userDocs);
        return {
          ...e,
          docEvaluation
        };
      }));

      // Apply document status filter in code if specified
      let resultData = mapped;
      if (filters.documentStatus) {
        if (filters.documentStatus === 'Complete') {
          resultData = mapped.filter(m => m.docEvaluation.isComplete);
        } else if (filters.documentStatus === 'Missing Documents') {
          resultData = mapped.filter(m => !m.docEvaluation.isComplete);
        }
      }

      return {
        success: true,
        data: resultData
      };
    } catch (error) {
      throw new AppError(`Failed to fetch enrollment requests: ${error.message}`, 500);
    }
  }

  // 10. Fetch detailed enrollment request by ID
  async getEnrollmentRequestById(id) {
    try {
      const enrollment = await hrRepository.findEnrollmentById(id);
      if (!enrollment) {
        throw new AppError('Enrollment request record not found', 404);
      }

      let userDocs = [];
      if (enrollment.student && enrollment.student.userId) {
        userDocs = await hrRepository.findUserDocuments(enrollment.student.userId);
      }

      const docEvaluation = this._evaluateDocuments(userDocs);

      return {
        success: true,
        data: {
          ...enrollment,
          userDocs,
          docEvaluation
        }
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to fetch enrollment request details: ${error.message}`, 500);
    }
  }

  // 11. Transition enrollment request status (Pending, Approved, Rejected)
  async updateEnrollmentRequestStatus(id, status, remarks, operatorUser, clientIp, userAgent) {
    try {
      const enrollment = await hrRepository.findEnrollmentById(id);
      if (!enrollment) {
        throw new AppError('Enrollment request record not found', 404);
      }

      // Validation check for Approval
      if (status === 'Approved' || status === 'Active Student' || status === 'Batch Assigned') {
        let userDocs = [];
        if (enrollment.student && enrollment.student.userId) {
          userDocs = await hrRepository.findUserDocuments(enrollment.student.userId);
        }
        const evaluation = this._evaluateDocuments(userDocs);
        if (!evaluation.isComplete) {
          throw new AppError('All mandatory documents must be uploaded before approval.', 400);
        }
      }

      const updateData = { status };
      if (remarks !== undefined) updateData.remarks = remarks;

      const updated = await hrRepository.updateEnrollmentStatus(id, updateData);

      // System audit logging
      await hrRepository.createAuditLog({
        userId: operatorUser || 'HR_OPERATOR',
        action: 'STATUS_CHANGE',
        entityType: 'Enrollment',
        entityId: id,
        changes: { status, remarks },
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System'
      });

      // Dispatch templated email notification
      const { sendEmail } = require('../utils/email');
      if (status === 'Approved') {
        await sendEmail({
          to: updated.student?.email,
          subject: 'Enrollment Application Approved - TIMS',
          text: `Dear ${updated.student?.fullName},\n\nWe are pleased to inform you that your enrollment request for ${updated.course?.name} has been approved.\n\nOur operations team will allocate a training cohort/batch for you shortly.\n\nThank You,\nHR Team`,
          html: `<p>Dear <strong>${updated.student?.fullName}</strong>,</p><p>We are pleased to inform you that your enrollment request for <strong>${updated.course?.name}</strong> has been approved.</p><p>Our operations team will allocate a training cohort/batch for you shortly.</p><p>Thank You,<br/>HR Team</p>`
        });
      } else if (status === 'Rejected') {
        await sendEmail({
          to: updated.student?.email,
          subject: 'Enrollment Application Update - TIMS',
          text: `Dear ${updated.student?.fullName},\n\nYour application status for ${updated.course?.name} has been updated to Rejected.\n\nReason: ${remarks || 'Review requirements unmet'}.\n\nPlease contact support for details.\n\nThank You,\nHR Team`,
          html: `<p>Dear <strong>${updated.student?.fullName}</strong>,</p><p>Your application status for <strong>${updated.course?.name}</strong> has been updated to <strong>Rejected</strong>.</p><p><strong>Reason:</strong> ${remarks || 'Review requirements unmet'}.</p><p>Please contact support for details.</p><p>Thank You,<br/>HR Team</p>`
        });
      }

      return {
        success: true,
        data: updated,
        message: `Enrollment request successfully transitioned to ${status}`
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to update request status: ${error.message}`, 500);
    }
  }

  // 12. Assign a batch to an enrollment
  async assignBatch(id, batchId, operatorUser, clientIp, userAgent) {
    try {
      const enrollment = await hrRepository.findEnrollmentById(id);
      if (!enrollment) {
        throw new AppError('Enrollment request record not found', 404);
      }

      // Mandatory documents check
      let userDocs = [];
      if (enrollment.student && enrollment.student.userId) {
        userDocs = await hrRepository.findUserDocuments(enrollment.student.userId);
      }
      const evaluation = this._evaluateDocuments(userDocs);
      if (!evaluation.isComplete) {
        throw new AppError('All mandatory documents must be uploaded before batch assignment.', 400);
      }

      // Batch capacity check
      const capacityInfo = await hrRepository.getBatchCapacity(batchId);
      if (!capacityInfo) {
        throw new AppError('The requested training cohort batch does not exist', 404);
      }
      if (capacityInfo.currentStudents >= capacityInfo.maxStudents) {
        throw new AppError(`Selected batch is already at full capacity (${capacityInfo.currentStudents}/${capacityInfo.maxStudents}).`, 400);
      }

      const updateData = {
        batchId,
        status: 'Batch Assigned'
      };

      const updated = await hrRepository.updateEnrollmentStatus(id, updateData);

      // Audit Log
      await hrRepository.createAuditLog({
        userId: operatorUser || 'HR_OPERATOR',
        action: 'BATCH_ASSIGNMENT',
        entityType: 'Enrollment',
        entityId: id,
        changes: { batchId, status: 'Batch Assigned' },
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System'
      });

      // Send email
      const { sendEmail } = require('../utils/email');
      await sendEmail({
        to: updated.student?.email,
        subject: 'Batch Allocation Complete - TIMS',
        text: `Dear ${updated.student?.fullName},\n\nYou have been successfully allocated to batch ${capacityInfo.batchCode} for the course ${updated.course?.name}.\n\nTrainer: ${capacityInfo.trainerName}.\n\nWelcome to TIMS!\n\nThank You,\nHR Team`,
        html: `<p>Dear <strong>${updated.student?.fullName}</strong>,</p><p>You have been successfully allocated to batch <strong>${capacityInfo.batchCode}</strong> for the course <strong>${updated.course?.name}</strong>.</p><p><strong>Trainer:</strong> ${capacityInfo.trainerName}</p><p>Welcome to TIMS!</p><p>Thank You,<br/>HR Team</p>`
      });

      return {
        success: true,
        data: updated,
        message: 'Batch allocated and student welcomed successfully'
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to assign cohort batch: ${error.message}`, 500);
    }
  }

  // 13. Verify individual student documents
  async verifyDocument(docId, status, remarks, operatorUser, clientIp, userAgent) {
    try {
      const doc = await hrRepository.findDocumentById(docId);
      if (!doc) {
        throw new AppError('Document record not found', 404);
      }

      const updated = await hrRepository.updateDocumentStatus(docId, {
        status,
        remarks,
        verifiedBy: operatorUser || 'HR_OPERATOR',
        verifiedAt: new Date()
      });

      await hrRepository.createVerificationHistory({
        documentId: docId,
        action: status === 'VERIFIED' ? 'VERIFY' : 'REJECT',
        oldStatus: doc.status,
        newStatus: status,
        remarks,
        performedBy: operatorUser || 'HR_OPERATOR'
      });

      // System audit log
      await hrRepository.createAuditLog({
        userId: operatorUser || 'HR_OPERATOR',
        action: status === 'VERIFIED' ? 'DOCUMENT_VERIFIED' : 'DOCUMENT_REJECTED',
        entityType: 'Document',
        entityId: docId,
        changes: { status, remarks },
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System'
      });

      // Trigger automatic status upgrade from Documents Pending to Under Review if complete
      if (doc.userType === 'STUDENT') {
        const prisma = require('../config/db').getPrisma();
        const student = await prisma.student.findUnique({
          where: { userId: doc.userId },
          include: { enrollments: true }
        });

        if (student && student.enrollments.length > 0) {
          const userDocs = await hrRepository.findUserDocuments(student.userId);
          const evaluation = this._evaluateDocuments(userDocs);

          // Update each enrollment currently in Documents Pending
          for (const enroll of student.enrollments) {
            if (enroll.status === 'Documents Pending' && evaluation.isComplete) {
              await hrRepository.updateEnrollmentStatus(enroll.id, { status: 'Under Review' });
              await hrRepository.createAuditLog({
                userId: 'SYSTEM',
                action: 'AUTO_UPGRADE',
                entityType: 'Enrollment',
                entityId: enroll.id,
                changes: { status: 'Under Review' },
                ipAddress: '127.0.0.1',
                userAgent: 'Auto-Trigger Engine'
              });
            }
          }
        }
      }

      return {
        success: true,
        data: updated,
        message: `Document status successfully set to ${status}`
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to verify document: ${error.message}`, 500);
    }
  }

  // 14. Dispatch Missing Documents alert email
  async requestMissingDocuments(id, operatorUser, clientIp, userAgent) {
    try {
      const enrollment = await hrRepository.findEnrollmentById(id);
      if (!enrollment) {
        throw new AppError('Enrollment request record not found', 404);
      }

      let userDocs = [];
      if (enrollment.student && enrollment.student.userId) {
        userDocs = await hrRepository.findUserDocuments(enrollment.student.userId);
      }

      const evaluation = this._evaluateDocuments(userDocs);
      if (evaluation.isComplete) {
        throw new AppError('This student has already uploaded all mandatory documents.', 400);
      }

      // Update status to Documents Pending
      const updated = await hrRepository.updateEnrollmentStatus(id, { status: 'Documents Pending' });

      // Audit Log
      await hrRepository.createAuditLog({
        userId: operatorUser || 'HR_OPERATOR',
        action: 'DOCUMENT_REQUEST',
        entityType: 'Enrollment',
        entityId: id,
        changes: { missing: evaluation.missing, status: 'Documents Pending' },
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System'
      });

      // Send email
      const { sendEmail } = require('../utils/email');
      const missingList = evaluation.missing.map(m => `* ${m}`).join('\n');
      const missingListHtml = evaluation.missing.map(m => `<li>${m}</li>`).join('');

      await sendEmail({
        to: updated.student?.email,
        subject: 'Missing Documents Required for Enrollment',
        text: `Dear ${updated.student?.fullName},\n\nYour enrollment application is currently under review.\n\nThe following required documents are missing:\n\n${missingList}\n\nPlease upload these documents to continue the enrollment process.\n\nThank You,\nHR Team`,
        html: `<p>Dear <strong>${updated.student?.fullName}</strong>,</p><p>Your enrollment application is currently under review.</p><p>The following required documents are missing:</p><ul>${missingListHtml}</ul><p>Please upload these documents to continue the enrollment process.</p><p>Thank You,<br/>HR Team</p>`
      });

      // Push internal notification
      const prisma = require('../config/db').getPrisma();
      await prisma.notification.create({
        data: {
          userId: enrollment.student.userId,
          title: 'Missing Documents Required',
          message: `Please upload required files: ${evaluation.missing.join(', ')}`,
          type: 'alert',
          link: '/student/documents'
        }
      });

      return {
        success: true,
        data: {
          missing: evaluation.missing,
          progress: evaluation.progressPercent
        },
        message: 'Missing documents alert sent successfully'
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to request missing files: ${error.message}`, 500);
    }
  }

  // 15. Dispatches manual email reminder
  async sendReminder(id, operatorUser, clientIp, userAgent) {
    try {
      const enrollment = await hrRepository.findEnrollmentById(id);
      if (!enrollment) {
        throw new AppError('Enrollment request record not found', 404);
      }

      let userDocs = [];
      if (enrollment.student && enrollment.student.userId) {
        userDocs = await hrRepository.findUserDocuments(enrollment.student.userId);
      }

      const evaluation = this._evaluateDocuments(userDocs);
      if (evaluation.isComplete) {
        throw new AppError('This student has already uploaded all mandatory documents.', 400);
      }

      // Log reminder action
      await hrRepository.createAuditLog({
        userId: operatorUser || 'HR_OPERATOR',
        action: 'REMINDER_SENT',
        entityType: 'Enrollment',
        entityId: id,
        changes: { missing: evaluation.missing },
        ipAddress: clientIp || '127.0.0.1',
        userAgent: userAgent || 'System'
      });

      const { sendEmail } = require('../utils/email');
      const missingListHtml = evaluation.missing.map(m => `<li>${m}</li>`).join('');

      await sendEmail({
        to: enrollment.student.email,
        subject: '[REMINDER] Missing Documents Required - TIMS',
        text: `Dear ${enrollment.student.fullName},\n\nThis is a reminder to upload your missing enrollment files:\n\n${evaluation.missing.join('\n')}\n\nPlease complete the upload to continue.\n\nThank You,\nHR Team`,
        html: `<p>Dear <strong>${enrollment.student.fullName}</strong>,</p><p>This is a reminder to upload your missing enrollment files:</p><ul>${missingListHtml}</ul><p>Please complete the upload to continue.</p><p>Thank You,<br/>HR Team</p>`
      });

      return {
        success: true,
        message: 'Document reminder sent successfully'
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to send reminder: ${error.message}`, 500);
    }
  }

  // 16. Get summary of documents pending & statistics
  async getDocumentStatsSummary() {
    try {
      const summary = await hrRepository.getDocumentStatsSummary();
      return {
        success: true,
        data: summary
      };
    } catch (error) {
      throw new AppError(`Failed to fetch documents summary stats: ${error.message}`, 500);
    }
  }
}

module.exports = new HRService();
