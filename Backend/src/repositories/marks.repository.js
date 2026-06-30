const { 
  Assessment, 
  Marks, 
  GradeHistory, 
  ResultPublishLog,
  Batch,
  Course,
  Trainer,
  Student,
  Enrollment
} = require('../models');
const { Op } = require('sequelize');

class MarksRepository {
  // Access checking batches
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

  // Assessment Database Queries
  async createAssessment(data) {
    return Assessment.create(data);
  }

  async findAllAssessments(filters, pagination = {}) {
    const whereClause = {};
    if (filters.batchId) {
      if (Array.isArray(filters.batchId)) {
        whereClause.batchId = { [Op.in]: filters.batchId };
      } else {
        whereClause.batchId = filters.batchId;
      }
    }
    if (filters.courseId) whereClause.courseId = filters.courseId;
    if (filters.status) whereClause.status = filters.status;
    if (filters.search) {
      whereClause.title = { [Op.iLike]: `%${filters.search}%` };
    }

    const { page = 1, limit = 10 } = pagination;
    const offset = (page - 1) * limit;

    const { count, rows } = await Assessment.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['examDate', 'DESC']],
      include: [
        { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'code'] }
      ]
    });

    return {
      total: count,
      assessments: rows,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };
  }

  async findAssessmentById(id) {
    return Assessment.findByPk(id, {
      include: [
        { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
        { model: Trainer, as: 'trainer', attributes: ['id', 'fullName'] }
      ]
    });
  }

  async updateAssessment(id, data, transaction) {
    await Assessment.update(data, { where: { id }, transaction });
    return this.findAssessmentById(id);
  }

  async deleteAssessment(id, transaction) {
    return Assessment.destroy({ where: { id }, transaction });
  }

  // Marks Database Queries
  async createOrUpdateMark(data, transaction) {
    const existing = await Marks.findOne({
      where: { assessmentId: data.assessmentId, studentId: data.studentId },
      transaction
    });

    if (existing) {
      await Marks.update(data, { where: { id: existing.id }, transaction });
      return Marks.findByPk(existing.id, { transaction });
    } else {
      return Marks.create(data, { transaction });
    }
  }

  async findMarkById(id, options = {}) {
    return Marks.findByPk(id, {
      include: [
        { model: Assessment, as: 'assessment' },
        { model: Student, as: 'student', attributes: ['id', 'fullName', 'studentId'] },
        { model: GradeHistory, as: 'histories', order: [['changedAt', 'DESC']] }
      ],
      ...options
    });
  }

  async findMarksByAssessment(assessmentId) {
    return Marks.findAll({
      where: { assessmentId },
      include: [
        { model: Student, as: 'student', attributes: ['id', 'fullName', 'studentId'] }
      ],
      order: [[col('student.full_name'), 'ASC']]
    });
  }

  async findStudentMarks(studentProfileId) {
    return Marks.findAll({
      where: { studentId: studentProfileId },
      include: [
        { 
          model: Assessment, 
          as: 'assessment',
          where: { status: 'Published' },
          include: [
            { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
            { model: Course, as: 'course', attributes: ['id', 'name', 'code'] }
          ]
        }
      ],
      order: [[col('assessment.exam_date'), 'DESC']]
    });
  }

  async deleteMark(id, transaction) {
    return Marks.destroy({ where: { id }, transaction });
  }

  // History tracking
  async createGradeHistory(historyData, transaction) {
    return GradeHistory.create(historyData, { transaction });
  }

  // Log Result Publishing
  async createPublishLog(assessmentId, publishedBy, transaction) {
    return ResultPublishLog.create({ assessmentId, publishedBy }, { transaction });
  }

  // Analytics queries
  async getAssessmentAnalytics(assessmentId) {
    const marks = await Marks.findAll({
      where: { assessmentId }
    });

    const totalStudents = marks.length;
    if (totalStudents === 0) {
      return {
        totalStudents: 0,
        appeared: 0,
        absent: 0,
        pass: 0,
        fail: 0,
        highestMarks: 0,
        lowestMarks: 0,
        averageMarks: 0,
        passPercentage: 0,
        gradeDistribution: {}
      };
    }

    const marksList = marks.map(m => m.obtainedMarks);
    const passList = marks.filter(m => m.result === 'Pass');
    const failList = marks.filter(m => m.result === 'Fail');

    const highest = Math.max(...marksList);
    const lowest = Math.min(...marksList);
    const average = marksList.reduce((a, b) => a + b, 0) / totalStudents;
    const passPercentage = (passList.length / totalStudents) * 100;

    // Grade Distribution mapping
    const gradeMap = {};
    marks.forEach(m => {
      gradeMap[m.grade] = (gradeMap[m.grade] || 0) + 1;
    });

    return {
      totalStudents,
      appeared: totalStudents, // appeared
      absent: 0, // mock/extended model support
      pass: passList.length,
      fail: failList.length,
      highestMarks: highest,
      lowestMarks: lowest,
      averageMarks: parseFloat(average.toFixed(2)),
      passPercentage: parseFloat(passPercentage.toFixed(2)),
      gradeDistribution: gradeMap
    };
  }
}

// Helper reference resolver to map col in orderBy
function col(columnName) {
  return columnName;
}

module.exports = new MarksRepository();
