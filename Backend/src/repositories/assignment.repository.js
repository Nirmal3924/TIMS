const { 
  Assignment, 
  AssignmentFile, 
  Submission, 
  SubmissionFile, 
  AssignmentEvaluation, 
  EvaluationHistory,
  Batch,
  Student,
  Trainer,
  Course,
  Enrollment
} = require('../models');
const { Op } = require('sequelize');

class AssignmentRepository {
  // ============================================
  // RBAC HELPERS
  // ============================================

  async findTrainerBatchIds(trainerProfileId) {
    const batches = await Batch.findAll({
      where: { trainerId: trainerProfileId },
      attributes: ['id']
    });
    return batches.map(b => b.id);
  }

  async findStudentEnrolledBatchIds(studentProfileId) {
    const enrollments = await Enrollment.findAll({
      where: { studentId: studentProfileId, status: 'Active' },
      attributes: ['batchId']
    });
    return enrollments.map(e => e.batchId);
  }

  // ============================================
  // ASSIGNMENT CRUD
  // ============================================

  async createAssignment(data, files = [], transaction) {
    const assignment = await Assignment.create(data, { transaction });
    if (files.length > 0) {
      const fileRecords = files.map(f => ({
        assignmentId: assignment.id,
        fileName: f.fileName,
        fileUrl: f.fileUrl,
        fileSize: f.fileSize,
        mimeType: f.mimeType
      }));
      await AssignmentFile.bulkCreate(fileRecords, { transaction });
    }
    return this.findAssignmentById(assignment.id, { transaction });
  }

  async findAllAssignments(filters, pagination, sort) {
    const { page, limit } = pagination;
    const { sortBy, sortOrder } = sort;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (filters.batchId) {
      if (Array.isArray(filters.batchId)) {
        whereClause.batchId = { [Op.in]: filters.batchId };
      } else {
        whereClause.batchId = filters.batchId;
      }
    }
    if (filters.courseId) whereClause.courseId = filters.courseId;
    if (filters.status) {
      if (filters.status === 'Expired') {
        whereClause.dueDate = { [Op.lt]: new Date() };
      } else {
        whereClause.status = filters.status;
      }
    }
    if (filters.search) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${filters.search}%` } },
        { description: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }

    const { count, rows } = await Assignment.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [[sortBy, sortOrder]],
      include: [
        { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
        { model: Trainer, as: 'trainer', attributes: ['id', 'fullName'] }
      ]
    });

    return {
      total: count,
      assignments: rows,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };
  }

  async findAssignmentById(id, options = {}) {
    return Assignment.findByPk(id, {
      include: [
        { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
        { model: Trainer, as: 'trainer', attributes: ['id', 'fullName'] },
        { model: AssignmentFile, as: 'files' }
      ],
      ...options
    });
  }

  async updateAssignment(id, data, newFiles = [], transaction) {
    await Assignment.update(data, { where: { id }, transaction });
    if (newFiles.length > 0) {
      const fileRecords = newFiles.map(f => ({
        assignmentId: id,
        fileName: f.fileName,
        fileUrl: f.fileUrl,
        fileSize: f.fileSize,
        mimeType: f.mimeType
      }));
      await AssignmentFile.bulkCreate(fileRecords, { transaction });
    }
    return this.findAssignmentById(id, { transaction });
  }

  async deleteAssignment(id, transaction) {
    return Assignment.destroy({ where: { id }, transaction });
  }

  async countSubmissions(assignmentId) {
    const total = await Submission.count({ where: { assignmentId } });
    const graded = await Submission.count({ where: { assignmentId, status: 'Graded' } });
    return {
      total,
      pending: total - graded,
      graded
    };
  }

  // ============================================
  // SUBMISSION CRUD
  // ============================================

  async createSubmission(data, files = [], transaction) {
    const submission = await Submission.create(data, { transaction });
    if (files.length > 0) {
      const fileRecords = files.map(f => ({
        submissionId: submission.id,
        fileName: f.fileName,
        fileUrl: f.fileUrl,
        fileSize: f.fileSize,
        mimeType: f.mimeType
      }));
      await SubmissionFile.bulkCreate(fileRecords, { transaction });
    }
    return this.findSubmissionById(submission.id, { transaction });
  }

  async findSubmissionById(id, options = {}) {
    return Submission.findByPk(id, {
      include: [
        { model: Student, as: 'student', attributes: ['id', 'fullName', 'email'] },
        { model: SubmissionFile, as: 'files' },
        { 
          model: AssignmentEvaluation, 
          as: 'evaluation',
          include: [{ model: Trainer, as: 'trainer', attributes: ['id', 'fullName'] }]
        }
      ],
      ...options
    });
  }

  async findSubmissionByAssignmentAndStudent(assignmentId, studentId) {
    return Submission.findOne({
      where: { assignmentId, studentId },
      include: [
        { model: SubmissionFile, as: 'files' },
        { model: AssignmentEvaluation, as: 'evaluation' }
      ]
    });
  }

  async findSubmissionsByAssignment(assignmentId, pagination) {
    const { page, limit } = pagination;
    const offset = (page - 1) * limit;

    const { count, rows } = await Submission.findAndCountAll({
      where: { assignmentId },
      limit,
      offset,
      order: [['submittedAt', 'DESC']],
      include: [
        { model: Student, as: 'student', attributes: ['id', 'fullName', 'email'] },
        { model: SubmissionFile, as: 'files' },
        { model: AssignmentEvaluation, as: 'evaluation' }
      ]
    });

    return {
      total: count,
      submissions: rows,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };
  }

  async updateSubmission(id, data, newFiles = [], transaction) {
    await Submission.update(data, { where: { id }, transaction });
    if (newFiles.length > 0) {
      const fileRecords = newFiles.map(f => ({
        submissionId: id,
        fileName: f.fileName,
        fileUrl: f.fileUrl,
        fileSize: f.fileSize,
        mimeType: f.mimeType
      }));
      await SubmissionFile.bulkCreate(fileRecords, { transaction });
    }
    return this.findSubmissionById(id, { transaction });
  }

  async deleteSubmission(id, transaction) {
    return Submission.destroy({ where: { id }, transaction });
  }

  // ============================================
  // EVALUATION CRUD
  // ============================================

  async createEvaluation(evaluationData, historyData, transaction) {
    const evaluation = await AssignmentEvaluation.create(evaluationData, { transaction });
    historyData.evaluationId = evaluation.id;
    await EvaluationHistory.create(historyData, { transaction });
    return evaluation;
  }

  async updateEvaluation(evaluationId, evaluationData, historyData, transaction) {
    await AssignmentEvaluation.update(evaluationData, { where: { id: evaluationId }, transaction });
    historyData.evaluationId = evaluationId;
    await EvaluationHistory.create(historyData, { transaction });
    return AssignmentEvaluation.findByPk(evaluationId, { transaction });
  }

  async findEvaluationBySubmission(submissionId) {
    return AssignmentEvaluation.findOne({
      where: { submissionId },
      include: [
        { model: EvaluationHistory, as: 'history', order: [['evaluatedAt', 'DESC']] }
      ]
    });
  }

  // ============================================
  // ANALYTICS & STATS
  // ============================================

  async getAssignmentAnalytics(assignmentId, batchId) {
    // Total students enrolled in batch
    const totalStudents = await Enrollment.count({ where: { batchId, status: 'Active' } });
    
    // Submissions
    const submissions = await Submission.findAll({
      where: { assignmentId }
    });

    const totalSubmitted = submissions.length;
    const totalPending = Math.max(0, totalStudents - totalSubmitted);
    const totalLate = submissions.filter(s => s.status === 'Late').length;

    // Marks math
    const gradedSubmissions = submissions.filter(s => s.marks !== null && s.marks !== undefined);
    const marksList = gradedSubmissions.map(s => s.marks);
    
    let averageMarks = 0;
    let highestMarks = 0;
    let lowestMarks = 0;

    if (marksList.length > 0) {
      averageMarks = marksList.reduce((a, b) => a + b, 0) / marksList.length;
      highestMarks = Math.max(...marksList);
      lowestMarks = Math.min(...marksList);
    }

    const submissionPercentage = totalStudents > 0 ? (totalSubmitted / totalStudents) * 100 : 0;

    return {
      totalStudents,
      submitted: totalSubmitted,
      pending: totalPending,
      late: totalLate,
      averageMarks: parseFloat(averageMarks.toFixed(2)),
      highestMarks,
      lowestMarks,
      submissionPercentage: parseFloat(submissionPercentage.toFixed(2))
    };
  }
}

module.exports = new AssignmentRepository();
