const marksRepository = require('../repositories/marks.repository');
const notificationService = require('./notification.service');
const AppError = require('../utils/AppError');
const { sequelize, Batch, Trainer, Student, Enrollment, Marks, Assessment } = require('../models');

class MarksService {
  // Helpers to resolve IDs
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
  // GRADE CALCULATION MATRIX
  // ============================================
  _calculateGradeAndResult(obtainedMarks, totalMarks) {
    const percentage = (obtainedMarks / totalMarks) * 100;
    let grade = 'F';
    let result = 'Fail';

    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else if (percentage >= 50) grade = 'D';

    if (percentage >= 50) {
      result = 'Pass';
    }

    return {
      percentage: parseFloat(percentage.toFixed(2)),
      grade,
      result
    };
  }

  // ============================================
  // ASSESSMENT SERVICES
  // ============================================

  async createAssessment(user, body) {
    let trainerProfileId = null;
    let courseId = body.courseId;

    if (user.role === 'TRAINER') {
      trainerProfileId = await this._resolveTrainerProfileId(user.id);
      const batch = await this._verifyTrainerBatchAccess(trainerProfileId, body.batchId);
      courseId = batch.courseId; // Always match associated course
    } else if (user.role === 'ADMIN') {
      const batch = await Batch.findByPk(body.batchId);
      if (!batch) throw new AppError('Batch not found', 404);
      trainerProfileId = batch.trainerId;
      courseId = batch.courseId;
      if (!trainerProfileId) {
        throw new AppError('A trainer must be assigned to this batch first', 400);
      }
    } else {
      throw new AppError('Permission denied', 403);
    }

    const assessmentData = {
      title: body.title,
      type: body.type,
      batchId: body.batchId,
      courseId,
      trainerId: trainerProfileId,
      totalMarks: Number(body.totalMarks) || 100,
      examDate: body.examDate ? new Date(body.examDate) : new Date(),
      status: 'Draft'
    };

    const assessment = await marksRepository.createAssessment(assessmentData);
    return { success: true, message: 'Assessment created successfully', data: assessment };
  }

  async listAssessments(user, query) {
    const filters = {};
    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      const batchIds = await marksRepository.findTrainerBatchIds(trainerProfileId);
      filters.batchId = batchIds;
    } else if (user.role === 'STUDENT') {
      const studentProfileId = await this._resolveStudentProfileId(user.id);
      const batchIds = await marksRepository.findStudentEnrolledBatchIds(studentProfileId);
      filters.batchId = batchIds;
      filters.status = 'Published'; // Only published results viewable
    } else if (user.role === 'HR' || user.role === 'ADMIN') {
      if (query.batchId) filters.batchId = query.batchId;
      if (query.courseId) filters.courseId = query.courseId;
      if (query.status) filters.status = query.status;
    }

    if (query.search) filters.search = query.search;

    const pagination = { page: Number(query.page) || 1, limit: Number(query.limit) || 10 };
    const result = await marksRepository.findAllAssessments(filters, pagination);
    return { success: true, ...result };
  }

  async getAssessment(user, id) {
    const assessment = await marksRepository.findAssessmentById(id);
    if (!assessment) throw new AppError('Assessment not found', 404);

    // Access check
    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    } else if (user.role === 'STUDENT') {
      const studentProfileId = await this._resolveStudentProfileId(user.id);
      const enrolledBatches = await marksRepository.findStudentEnrolledBatchIds(studentProfileId);
      if (!enrolledBatches.includes(assessment.batchId)) {
        throw new AppError('Access denied', 403);
      }
      if (assessment.status !== 'Published') {
        throw new AppError('Results are not published yet', 403);
      }
    }

    return { success: true, data: assessment };
  }

  async updateAssessment(user, id, body) {
    const assessment = await marksRepository.findAssessmentById(id);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const updateData = {};
    if (body.title) updateData.title = body.title;
    if (body.type) updateData.type = body.type;
    if (body.totalMarks) updateData.totalMarks = Number(body.totalMarks);
    if (body.examDate) updateData.examDate = new Date(body.examDate);
    if (body.status) updateData.status = body.status;

    const updated = await marksRepository.updateAssessment(id, updateData);
    return { success: true, message: 'Assessment updated successfully', data: updated };
  }

  async deleteAssessment(user, id) {
    const assessment = await marksRepository.findAssessmentById(id);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    // Check if marks exist
    const marksCount = await Marks.count({ where: { assessmentId: id } });
    if (marksCount > 0 && user.role !== 'ADMIN') {
      throw new AppError('Cannot delete assessment with graded marks. Admin override required.', 400);
    }

    await marksRepository.deleteAssessment(id);
    return { success: true, message: 'Assessment deleted successfully' };
  }

  // ============================================
  // MARKS SERVICES
  // ============================================

  async addStudentMark(user, body) {
    const assessment = await marksRepository.findAssessmentById(body.assessmentId);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    if (Number(body.obtainedMarks) > assessment.totalMarks) {
      throw new AppError(`Obtained marks cannot exceed total exam marks (${assessment.totalMarks})`, 400);
    }

    const { percentage, grade, result } = this._calculateGradeAndResult(Number(body.obtainedMarks), assessment.totalMarks);

    const markData = {
      assessmentId: body.assessmentId,
      studentId: body.studentId,
      obtainedMarks: Number(body.obtainedMarks),
      percentage,
      grade,
      result,
      remarks: body.remarks,
      createdBy: user.name || user.email
    };

    const mark = await marksRepository.createOrUpdateMark(markData);
    return { success: true, message: 'Marks saved successfully', data: mark };
  }

  async bulkUploadMarks(user, body) {
    const { assessmentId, marks } = body;
    const assessment = await marksRepository.findAssessmentById(assessmentId);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const transaction = await sequelize.transaction();
    try {
      const results = [];
      for (const item of marks) {
        if (Number(item.obtainedMarks) > assessment.totalMarks) {
          throw new AppError(`Obtained marks for student ${item.studentId} exceeds maximum marks (${assessment.totalMarks})`, 400);
        }

        const { percentage, grade, result } = this._calculateGradeAndResult(Number(item.obtainedMarks), assessment.totalMarks);
        
        const markData = {
          assessmentId,
          studentId: item.studentId,
          obtainedMarks: Number(item.obtainedMarks),
          percentage,
          grade,
          result,
          remarks: item.remarks,
          createdBy: user.name || user.email
        };

        const mark = await marksRepository.createOrUpdateMark(markData, transaction);
        results.push(mark);
      }
      await transaction.commit();
      return { success: true, message: `Successfully imported ${results.length} marks records.` };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async listMarks(user, query) {
    const { assessmentId } = query;
    if (!assessmentId) throw new AppError('Assessment ID is required', 400);

    const assessment = await marksRepository.findAssessmentById(assessmentId);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const marks = await marksRepository.findMarksByAssessment(assessmentId);
    return { success: true, data: marks };
  }

  async updateMark(user, markId, body) {
    const mark = await marksRepository.findMarkById(markId);
    if (!mark) throw new AppError('Marks record not found', 404);

    const assessment = await marksRepository.findAssessmentById(mark.assessmentId);
    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const newObtainedMarks = Number(body.obtainedMarks);
    if (newObtainedMarks > assessment.totalMarks) {
      throw new AppError(`Obtained marks cannot exceed total exam marks (${assessment.totalMarks})`, 400);
    }

    const { percentage, grade, result } = this._calculateGradeAndResult(newObtainedMarks, assessment.totalMarks);

    const transaction = await sequelize.transaction();
    try {
      const historyData = {
        markId: mark.id,
        oldMarks: mark.obtainedMarks,
        newMarks: newObtainedMarks,
        oldGrade: mark.grade,
        newGrade: grade,
        reason: body.reason,
        changedBy: user.name || user.email
      };

      await marksRepository.createGradeHistory(historyData, transaction);

      const updateData = {
        obtainedMarks: newObtainedMarks,
        percentage,
        grade,
        result,
        remarks: body.remarks || mark.remarks,
        updatedBy: user.name || user.email
      };

      await Marks.update(updateData, { where: { id: markId }, transaction });
      await transaction.commit();

      const updatedMark = await marksRepository.findMarkById(markId);

      // Notify Student
      this._notifyStudent(mark.studentId, 'Marks Re-evaluated', `Your grade for assessment "${assessment.title}" has been updated to ${grade}.`);

      return { success: true, message: 'Marks updated successfully and history logged.', data: updatedMark };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteMark(user, id) {
    const mark = await marksRepository.findMarkById(id);
    if (!mark) throw new AppError('Mark record not found', 404);

    const assessment = await marksRepository.findAssessmentById(mark.assessmentId);
    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    await marksRepository.deleteMark(id);
    return { success: true, message: 'Marks record deleted successfully' };
  }

  // ============================================
  // PUBLISHING SERVICES
  // ============================================

  async publishResult(user, assessmentId) {
    const assessment = await marksRepository.findAssessmentById(assessmentId);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const transaction = await sequelize.transaction();
    try {
      await Assessment.update({ status: 'Published' }, { where: { id: assessmentId }, transaction });
      await marksRepository.createPublishLog(assessmentId, user.name || user.email, transaction);
      await transaction.commit();

      // Trigger notification for all batch students
      this._notifyBatchStudents(assessment.batchId, 'Results Published', `Exam results for "${assessment.title}" are now available.`);

      return { success: true, message: 'Results published successfully!' };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async unpublishResult(user, assessmentId) {
    const assessment = await marksRepository.findAssessmentById(assessmentId);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    await Assessment.update({ status: 'Draft' }, { where: { id: assessmentId } });
    return { success: true, message: 'Results hidden from student portal.' };
  }

  // ============================================
  // STUDENT ENDPOINTS
  // ============================================

  async getStudentResults(user) {
    const studentProfileId = await this._resolveStudentProfileId(user.id);
    const results = await marksRepository.findStudentMarks(studentProfileId);
    return { success: true, data: results };
  }

  // ============================================
  // ANALYTICS & REPORTS
  // ============================================

  async getAnalytics(user, assessmentId) {
    const assessment = await marksRepository.findAssessmentById(assessmentId);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const analytics = await marksRepository.getAssessmentAnalytics(assessmentId);
    return { success: true, data: analytics };
  }

  async getReport(user, assessmentId) {
    const assessment = await marksRepository.findAssessmentById(assessmentId);
    if (!assessment) throw new AppError('Assessment not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (assessment.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const marks = await marksRepository.findMarksByAssessment(assessmentId);
    const analytics = await marksRepository.getAssessmentAnalytics(assessmentId);

    return {
      success: true,
      data: {
        assessment,
        marks,
        analytics
      }
    };
  }

  // ============================================
  // NOTIFICATION UTILITIES
  // ============================================
  async _notifyStudent(studentId, title, message) {
    try {
      const student = await Student.findByPk(studentId);
      if (student && student.userId) {
        await notificationService.createNotification(student.userId, title, message, 'MARKS_UPDATED', '/student/grades');
      }
    } catch (e) {
      console.error('Notification failed:', e.message);
    }
  }

  async _notifyBatchStudents(batchId, title, message) {
    try {
      const enrollments = await Enrollment.findAll({
        where: { batchId, status: 'Active' },
        include: [{ model: Student, as: 'student', attributes: ['userId'] }]
      });

      for (const e of enrollments) {
        if (e.student && e.student.userId) {
          await notificationService.createNotification(e.student.userId, title, message, 'RESULTS_PUBLISHED', '/student/grades');
        }
      }
    } catch (e) {
      console.error('Batch notification failed:', e.message);
    }
  }
}

module.exports = new MarksService();
