const assignmentRepository = require('../repositories/assignment.repository');
const notificationService = require('./notification.service');
const AppError = require('../utils/AppError');
const { sequelize, Batch, Course, Trainer, Student, AssignmentFile, SubmissionFile } = require('../models');

class AssignmentService {
  // Helpers to check permissions and resolve IDs
  async _resolveTrainerProfileId(userId) {
    const trainer = await Trainer.findOne({ where: { userId } });
    if (!trainer) throw new AppError('Trainer profile not found', 404);
    return trainer.id;
  }

  async _resolveStudentProfileId(userId) {
    const student = await Student.findOne({ where: { userId } });
    if (!student) throw new AppError('Student profile not found', 404);
    return student.id;
  }

  async _verifyTrainerBatchAccess(trainerProfileId, batchId) {
    const batch = await Batch.findByPk(batchId);
    if (!batch) throw new AppError('Batch not found', 404);
    if (batch.trainerId !== trainerProfileId) {
      throw new AppError('Access denied: You are not assigned to this batch', 403);
    }
    return batch;
  }

  // ============================================
  // ASSIGNMENT SERVICES
  // ============================================

  async createAssignment(user, body, files = []) {
    const transaction = await sequelize.transaction();
    try {
      let trainerProfileId = null;
      let courseId = body.courseId;

      if (user.role === 'TRAINER') {
        trainerProfileId = await this._resolveTrainerProfileId(user.id);
        const batch = await this._verifyTrainerBatchAccess(trainerProfileId, body.batchId);
        courseId = batch.courseId; // Always match batch course
      } else if (user.role === 'ADMIN') {
        const batch = await Batch.findByPk(body.batchId);
        if (!batch) throw new AppError('Batch not found', 404);
        trainerProfileId = batch.trainerId;
        courseId = batch.courseId;
        if (!trainerProfileId) {
          throw new AppError('A valid trainer must be assigned to this batch first', 400);
        }
      } else {
        throw new AppError('Permission denied', 403);
      }

      const fileData = files.map(file => ({
        fileName: file.originalname,
        fileUrl: `/uploads/assignments/${file.filename}`,
        fileSize: file.size,
        mimeType: file.mimetype
      }));

      const assignmentData = {
        title: body.title,
        description: body.description,
        instructions: body.instructions,
        batchId: body.batchId,
        courseId,
        trainerId: trainerProfileId,
        dueDate: new Date(body.dueDate),
        maxMarks: Number(body.maxMarks) || 100,
        allowLateSubmission: body.allowLateSubmission === 'true' || body.allowLateSubmission === true,
        status: body.status || 'Draft',
        publishedAt: body.status === 'Published' ? new Date() : null
      };

      const assignment = await assignmentRepository.createAssignment(assignmentData, fileData, transaction);
      await transaction.commit();

      if (assignment.status === 'Published') {
        notificationService.notifyAssignmentPublished(assignment.id).catch(console.error);
      }

      return { success: true, message: 'Assignment created successfully', data: assignment };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async listAssignments(user, query) {
    const filters = {};
    const pagination = { page: Number(query.page) || 1, limit: Number(query.limit) || 10 };
    const sort = { sortBy: query.sortBy || 'createdAt', sortOrder: query.sortOrder || 'DESC' };

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      const batchIds = await assignmentRepository.findTrainerBatchIds(trainerProfileId);
      filters.batchId = batchIds;
    } else if (user.role === 'STUDENT') {
      const studentProfileId = await this._resolveStudentProfileId(user.id);
      const batchIds = await assignmentRepository.findStudentEnrolledBatchIds(studentProfileId);
      filters.batchId = batchIds;
      filters.status = 'Published'; // Students only see published
    } else if (user.role === 'HR' || user.role === 'ADMIN') {
      if (query.batchId) filters.batchId = query.batchId;
      if (query.courseId) filters.courseId = query.courseId;
      if (query.status) filters.status = query.status;
    }

    if (query.search) filters.search = query.search;

    const result = await assignmentRepository.findAllAssignments(filters, pagination, sort);
    return { success: true, ...result };
  }

  async getAssignment(user, id) {
    const assignment = await assignmentRepository.findAssignmentById(id);
    if (!assignment) throw new AppError('Assignment not found', 404);

    // Verify Access
    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assignment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied to this assignment', 403);
      }
    } else if (user.role === 'STUDENT') {
      const studentProfileId = await this._resolveStudentProfileId(user.id);
      const enrolledBatches = await assignmentRepository.findStudentEnrolledBatchIds(studentProfileId);
      if (!enrolledBatches.includes(assignment.batchId)) {
        throw new AppError('Access denied: You are not enrolled in this batch', 403);
      }
      if (assignment.status !== 'Published') {
        throw new AppError('Assignment is not yet published', 403);
      }
    }

    const subStats = await assignmentRepository.countSubmissions(id);
    const analyticsSummary = await assignmentRepository.getAssignmentAnalytics(id, assignment.batchId);

    return {
      success: true,
      data: {
        assignment,
        submissionCount: subStats.total,
        pendingCount: subStats.pending,
        analyticsSummary
      }
    };
  }

  async updateAssignment(user, id, body, files = []) {
    const transaction = await sequelize.transaction();
    try {
      const assignment = await assignmentRepository.findAssignmentById(id, { transaction });
      if (!assignment) throw new AppError('Assignment not found', 404);

      if (user.role === 'TRAINER') {
        const trainerProfileId = await this._resolveTrainerProfileId(user.id);
        if (assignment.trainerId !== trainerProfileId) {
          throw new AppError('Access denied', 403);
        }
      }

      const subStats = await assignmentRepository.countSubmissions(id);
      if (subStats.total > 0) {
        if (body.batchId && body.batchId !== assignment.batchId) {
          throw new AppError('Cannot change Batch because submissions already exist', 400);
        }
        if (body.courseId && body.courseId !== assignment.courseId) {
          throw new AppError('Cannot change Course because submissions already exist', 400);
        }
      }

      const updateData = {};
      if (body.title) updateData.title = body.title;
      if (body.description) updateData.description = body.description;
      if (body.instructions) updateData.instructions = body.instructions;
      if (body.dueDate) updateData.dueDate = new Date(body.dueDate);
      if (body.maxMarks) updateData.maxMarks = Number(body.maxMarks);
      if (body.allowLateSubmission !== undefined) {
        updateData.allowLateSubmission = body.allowLateSubmission === 'true' || body.allowLateSubmission === true;
      }
      if (body.status && body.status !== assignment.status) {
        updateData.status = body.status;
        if (body.status === 'Published') {
          updateData.publishedAt = new Date();
        }
      }

      const fileData = files.map(file => ({
        fileName: file.originalname,
        fileUrl: `/uploads/assignments/${file.filename}`,
        fileSize: file.size,
        mimeType: file.mimetype
      }));

      const updated = await assignmentRepository.updateAssignment(id, updateData, fileData, transaction);
      await transaction.commit();

      if (body.status === 'Published' && assignment.status !== 'Published') {
        notificationService.notifyAssignmentPublished(id).catch(console.error);
      }

      return { success: true, message: 'Assignment updated successfully', data: updated };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteAssignment(user, id) {
    const assignment = await assignmentRepository.findAssignmentById(id);
    if (!assignment) throw new AppError('Assignment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assignment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const subStats = await assignmentRepository.countSubmissions(id);
    if (subStats.total > 0 && user.role !== 'ADMIN') {
      throw new AppError('Cannot delete assignment with active student submissions. Admin override required.', 400);
    }

    await assignmentRepository.deleteAssignment(id);
    return { success: true, message: 'Assignment deleted successfully' };
  }

  async publishAssignment(user, id) {
    return this.updateAssignment(user, id, { status: 'Published' });
  }

  async unpublishAssignment(user, id) {
    return this.updateAssignment(user, id, { status: 'Draft' });
  }

  // ============================================
  // STUDENT SUBMISSION SERVICES
  // ============================================

  async submitAssignment(user, assignmentId, body, files = []) {
    if (files.length === 0) {
      throw new AppError('Submission file is required', 400);
    }

    const assignment = await assignmentRepository.findAssignmentById(assignmentId);
    if (!assignment) throw new AppError('Assignment not found', 404);
    if (assignment.status !== 'Published') {
      throw new AppError('Assignment is not available for submissions', 400);
    }

    const studentProfileId = await this._resolveStudentProfileId(user.id);
    const enrolledBatches = await assignmentRepository.findStudentEnrolledBatchIds(studentProfileId);
    if (!enrolledBatches.includes(assignment.batchId)) {
      throw new AppError('You are not enrolled in the batch for this assignment', 403);
    }

    const existingSubmission = await assignmentRepository.findSubmissionByAssignmentAndStudent(assignmentId, studentProfileId);
    if (existingSubmission) {
      if (!existingSubmission.resubmissionAllowed) {
        throw new AppError('Re-submission is not allowed for this assignment', 400);
      }
      // Re-submissions are routed to updateSubmission instead or overwritten
      throw new AppError('Submission already exists. Please edit/update your submission instead.', 400);
    }

    const isLate = new Date() > new Date(assignment.dueDate);
    if (isLate && !assignment.allowLateSubmission) {
      throw new AppError('Late submission is not allowed for this assignment', 400);
    }

    const transaction = await sequelize.transaction();
    try {
      const fileData = files.map(file => ({
        fileName: file.originalname,
        fileUrl: `/uploads/submissions/${file.filename}`,
        fileSize: file.size,
        mimeType: file.mimetype
      }));

      const submissionData = {
        assignmentId,
        studentId: studentProfileId,
        remarks: body.remarks,
        status: isLate ? 'Late' : 'Submitted',
        submittedAt: new Date()
      };

      const submission = await assignmentRepository.createSubmission(submissionData, fileData, transaction);
      await transaction.commit();

      notificationService.notifySubmissionReceived(submission.id).catch(console.error);

      return { success: true, message: 'Assignment submitted successfully', data: submission };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getStudentAssignments(user, query) {
    const studentProfileId = await this._resolveStudentProfileId(user.id);
    const enrolledBatches = await assignmentRepository.findStudentEnrolledBatchIds(studentProfileId);

    const filters = {
      batchId: enrolledBatches,
      status: 'Published'
    };
    if (query.search) filters.search = query.search;

    const pagination = { page: Number(query.page) || 1, limit: Number(query.limit) || 10 };
    const sort = { sortBy: 'dueDate', sortOrder: 'ASC' };

    const result = await assignmentRepository.findAllAssignments(filters, pagination, sort);
    
    // Attach submission status for each assignment
    const assignmentsWithStatus = await Promise.all(result.assignments.map(async (asgn) => {
      const submission = await assignmentRepository.findSubmissionByAssignmentAndStudent(asgn.id, studentProfileId);
      return {
        ...asgn.toJSON(),
        submissionStatus: submission ? submission.status : 'Pending',
        submissionId: submission ? submission.id : null,
        grade: submission?.evaluation ? submission.evaluation.grade : null,
        marks: submission?.evaluation ? submission.evaluation.marks : null
      };
    }));

    return {
      success: true,
      total: result.total,
      assignments: assignmentsWithStatus,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages
    };
  }

  async getStudentAssignment(user, assignmentId) {
    const studentProfileId = await this._resolveStudentProfileId(user.id);
    const assignment = await assignmentRepository.findAssignmentById(assignmentId);
    if (!assignment) throw new AppError('Assignment not found', 404);

    const enrolledBatches = await assignmentRepository.findStudentEnrolledBatchIds(studentProfileId);
    if (!enrolledBatches.includes(assignment.batchId)) {
      throw new AppError('Access denied', 403);
    }

    const submission = await assignmentRepository.findSubmissionByAssignmentAndStudent(assignmentId, studentProfileId);

    return {
      success: true,
      data: {
        assignment,
        submission
      }
    };
  }

  async updateSubmission(user, submissionId, body, files = []) {
    const submission = await assignmentRepository.findSubmissionById(submissionId);
    if (!submission) throw new AppError('Submission not found', 404);

    const studentProfileId = await this._resolveStudentProfileId(user.id);
    if (submission.studentId !== studentProfileId) {
      throw new AppError('Access denied: You can only edit your own submissions', 403);
    }

    if (!submission.resubmissionAllowed) {
      throw new AppError('Re-submission has been locked by the trainer', 400);
    }

    const assignment = await assignmentRepository.findAssignmentById(submission.assignmentId);
    const isLate = new Date() > new Date(assignment.dueDate);
    if (isLate && !assignment.allowLateSubmission) {
      throw new AppError('Late resubmission is not allowed', 400);
    }

    const transaction = await sequelize.transaction();
    try {
      const fileData = files.map(file => ({
        fileName: file.originalname,
        fileUrl: `/uploads/submissions/${file.filename}`,
        fileSize: file.size,
        mimeType: file.mimetype
      }));

      const updateData = {
        remarks: body.remarks || submission.remarks,
        status: isLate ? 'Late' : 'Submitted',
        submittedAt: new Date()
      };

      const updated = await assignmentRepository.updateSubmission(submissionId, updateData, fileData, transaction);
      await transaction.commit();

      return { success: true, message: 'Submission updated successfully', data: updated };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteSubmission(user, submissionId) {
    const submission = await assignmentRepository.findSubmissionById(submissionId);
    if (!submission) throw new AppError('Submission not found', 404);

    const studentProfileId = await this._resolveStudentProfileId(user.id);
    if (submission.studentId !== studentProfileId) {
      throw new AppError('Access denied', 403);
    }

    if (submission.status === 'Graded') {
      throw new AppError('Cannot delete a graded submission', 400);
    }

    await assignmentRepository.deleteSubmission(submissionId);
    return { success: true, message: 'Submission deleted successfully' };
  }

  // ============================================
  // TRAINER SUBMISSION & EVALUATION SERVICES
  // ============================================

  async getSubmissions(user, assignmentId, query) {
    const assignment = await assignmentRepository.findAssignmentById(assignmentId);
    if (!assignment) throw new AppError('Assignment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assignment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const pagination = { page: Number(query.page) || 1, limit: Number(query.limit) || 10 };
    const result = await assignmentRepository.findSubmissionsByAssignment(assignmentId, pagination);
    return { success: true, ...result };
  }

  async getSubmissionDetail(user, submissionId) {
    const submission = await assignmentRepository.findSubmissionById(submissionId);
    if (!submission) throw new AppError('Submission not found', 404);

    const assignment = await assignmentRepository.findAssignmentById(submission.assignmentId);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assignment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    return { success: true, data: { submission, assignment } };
  }

  _calculateGrade(marks, maxMarks) {
    const pct = (marks / maxMarks) * 100;
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B';
    if (pct >= 60) return 'C';
    return 'F';
  }

  async evaluateSubmission(user, submissionId, body) {
    const submission = await assignmentRepository.findSubmissionById(submissionId);
    if (!submission) throw new AppError('Submission not found', 404);

    const assignment = await assignmentRepository.findAssignmentById(submission.assignmentId);
    const trainerProfileId = await this._resolveTrainerProfileId(user.id);

    if (user.role === 'TRAINER' && assignment.trainerId !== trainerProfileId) {
      throw new AppError('Access denied', 403);
    }

    if (Number(body.marks) > assignment.maxMarks) {
      throw new AppError(`Marks cannot exceed maximum marks (${assignment.maxMarks})`, 400);
    }

    const existingEval = await assignmentRepository.findEvaluationBySubmission(submissionId);
    if (existingEval) {
      throw new AppError('Submission already evaluated. Use re-evaluation endpoint.', 400);
    }

    const grade = this._calculateGrade(Number(body.marks), assignment.maxMarks);

    const transaction = await sequelize.transaction();
    try {
      const evaluationData = {
        submissionId,
        trainerId: trainerProfileId,
        marks: Number(body.marks),
        grade,
        feedback: body.feedback
      };

      const historyData = {
        submissionId,
        trainerId: trainerProfileId,
        marks: Number(body.marks),
        grade,
        feedback: body.feedback,
        action: 'EVALUATED'
      };

      const evaluation = await assignmentRepository.createEvaluation(evaluationData, historyData, transaction);
      
      // Update submission status
      await Submission.update(
        { status: 'Graded', marks: Number(body.marks), feedback: body.feedback },
        { where: { id: submissionId }, transaction }
      );

      await transaction.commit();

      notificationService.notifyEvaluationCompleted(evaluation.id).catch(console.error);

      return { success: true, message: 'Submission evaluated successfully', data: evaluation };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async reEvaluateSubmission(user, submissionId, body) {
    const submission = await assignmentRepository.findSubmissionById(submissionId);
    if (!submission) throw new AppError('Submission not found', 404);

    const assignment = await assignmentRepository.findAssignmentById(submission.assignmentId);
    const trainerProfileId = await this._resolveTrainerProfileId(user.id);

    if (user.role === 'TRAINER' && assignment.trainerId !== trainerProfileId) {
      throw new AppError('Access denied', 403);
    }

    if (Number(body.marks) > assignment.maxMarks) {
      throw new AppError(`Marks cannot exceed maximum marks (${assignment.maxMarks})`, 400);
    }

    const existingEval = await assignmentRepository.findEvaluationBySubmission(submissionId);
    if (!existingEval) {
      throw new AppError('Submission has not been evaluated yet. Use evaluate endpoint.', 400);
    }

    const grade = this._calculateGrade(Number(body.marks), assignment.maxMarks);

    const transaction = await sequelize.transaction();
    try {
      const evaluationData = {
        marks: Number(body.marks),
        grade,
        feedback: body.feedback,
        evaluatedAt: new Date()
      };

      const historyData = {
        submissionId,
        trainerId: trainerProfileId,
        marks: Number(body.marks),
        grade,
        feedback: body.feedback,
        action: 'RE_EVALUATED'
      };

      const updatedEval = await assignmentRepository.updateEvaluation(existingEval.id, evaluationData, historyData, transaction);
      
      await Submission.update(
        { marks: Number(body.marks), feedback: body.feedback },
        { where: { id: submissionId }, transaction }
      );

      await transaction.commit();

      notificationService.notifyEvaluationCompleted(updatedEval.id).catch(console.error);

      return { success: true, message: 'Submission re-evaluated successfully', data: updatedEval };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // ============================================
  // ANALYTICS SERVICE
  // ============================================

  async getAssignmentAnalytics(user, assignmentId) {
    const assignment = await assignmentRepository.findAssignmentById(assignmentId);
    if (!assignment) throw new AppError('Assignment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assignment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const analytics = await assignmentRepository.getAssignmentAnalytics(assignmentId, assignment.batchId);
    return { success: true, data: analytics };
  }
}

module.exports = new AssignmentService();
