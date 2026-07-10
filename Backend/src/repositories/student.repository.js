const { Op } = require('sequelize');
const { sequelize, Student, User, Attendance, Fee, Project, Certificate, Batch, Course, Enrollment, Submission, Assignment } = require('../models');

class StudentRepository {
  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all students with pagination, search, and filters
  async getAllStudents(page = 1, limit = 10, search = '', status = '', course = '', batch = '') {
    const offset = (page - 1) * limit;
    
    const where = {};
    
    // Search across multiple fields
    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { fullName: { [Op.iLike]: searchLike } },
        { email: { [Op.iLike]: searchLike } },
        { studentId: { [Op.iLike]: searchLike } },
        { course: { [Op.iLike]: searchLike } },
        { college: { [Op.iLike]: searchLike } },
        { phone: { [Op.iLike]: searchLike } },
      ];
    }
    
    // Filter by status
    if (status && status !== 'All') {
      where.status = status;
    }

    // Filter by course
    if (course) {
      where.course = course;
    }

    // Filter by batch
    if (batch) {
      if (Array.isArray(batch)) {
        where.batch = { [Op.in]: batch };
      } else {
        where.batch = batch;
      }
    }
    
    const { rows: students, count: total } = await Student.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'isActive'],
        },
      ],
    });
    
    return {
      students: students.map(s => s.get({ plain: true })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get student by ID with relations
  async getStudentById(id) {
    const student = await Student.findByPk(id, {
      include: [
        { model: User, as: 'user' },
        {
          model: Attendance,
          as: 'attendances',
          limit: 100,
          order: [['date', 'DESC']],
        },
        {
          model: Fee,
          as: 'fees',
          limit: 10,
          order: [['createdAt', 'DESC']],
        },
        {
          model: Project,
          as: 'projects',
          limit: 100,
          order: [['createdAt', 'DESC']],
        },
        { model: Certificate, as: 'certificates' },
        {
          model: Submission,
          as: 'submissions',
          include: [
            {
              model: Assignment,
              as: 'assignment'
            }
          ]
        },
        {
          model: Enrollment,
          as: 'enrollments',
          include: [
            {
              model: Batch,
              as: 'batch'
            }
          ]
        }
      ],
    });
    return student ? student.get({ plain: true }) : null;
  }

  // Get student by studentId
  async getStudentByStudentId(studentId) {
    const student = await Student.findOne({
      where: { studentId },
      include: [
        { model: User, as: 'user' },
        { model: Attendance, as: 'attendances', limit: 100 },
        { model: Fee, as: 'fees', limit: 10 },
        { model: Project, as: 'projects', limit: 100 },
        { model: Certificate, as: 'certificates' },
        {
          model: Submission,
          as: 'submissions',
          include: [
            {
              model: Assignment,
              as: 'assignment'
            }
          ]
        },
        {
          model: Enrollment,
          as: 'enrollments',
          include: [
            {
              model: Batch,
              as: 'batch'
            }
          ]
        }
      ],
    });
    return student ? student.get({ plain: true }) : null;
  }

  // Get student by email
  async getStudentByEmail(email) {
    const student = await Student.findOne({ where: { email } });
    return student ? student.get({ plain: true }) : null;
  }

  // Get students by batch
  async getStudentsByBatch(batch) {
    const students = await Student.findAll({
      where: { batch },
      order: [['createdAt', 'DESC']],
    });
    return students.map(s => s.get({ plain: true }));
  }

  // Get students by course
  async getStudentsByCourse(course) {
    const students = await Student.findAll({
      where: { course },
      order: [['createdAt', 'DESC']],
    });
    return students.map(s => s.get({ plain: true }));
  }

  // Get students by college
  async getStudentsByCollege(college) {
    const students = await Student.findAll({
      where: { college },
      order: [['createdAt', 'DESC']],
    });
    return students.map(s => s.get({ plain: true }));
  }

  // Get active students
  async getActiveStudents() {
    const students = await Student.findAll({
      where: { status: 'Active' },
      order: [['createdAt', 'DESC']],
    });
    return students.map(s => s.get({ plain: true }));
  }

  // Get students with pending fees
  async getStudentsWithPendingFees() {
    const students = await Student.findAll({
      include: [
        {
          model: Fee,
          as: 'fees',
          where: { status: 'PENDING' },
          required: true,
        },
      ],
    });
    return students.map(s => s.get({ plain: true }));
  }

  // Get students by date range
  async getStudentsByDateRange(startDate, endDate) {
    const students = await Student.findAll({
      where: {
        joiningDate: {
          [Op.gte]: new Date(startDate),
          [Op.lte]: new Date(endDate),
        },
      },
      order: [['joiningDate', 'DESC']],
    });
    return students.map(s => s.get({ plain: true }));
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new student
  async createStudent(data) {
    const student = await Student.create({
      ...data,
      joiningDate: data.joiningDate || new Date(),
      status: data.status || 'Active',
    });
    return student.get({ plain: true });
  }

  // Bulk create students
  async bulkCreateStudents(studentsData) {
    const data = studentsData.map(student => ({
      ...student,
      joiningDate: student.joiningDate || new Date(),
      status: student.status || 'Active',
    }));
    // skipDuplicates in Sequelize is done using ignoreDuplicates: true in options
    return await Student.bulkCreate(data, { ignoreDuplicates: true });
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update student
  async updateStudent(id, data) {
    const student = await Student.findByPk(id);
    if (!student) return null;
    const updated = await student.update(data);
    return updated.get({ plain: true });
  }

  // Update student status
  async updateStudentStatus(id, status) {
    const student = await Student.findByPk(id);
    if (!student) return null;
    const updated = await student.update({ status });
    return updated.get({ plain: true });
  }

  // Update student batch
  async updateStudentBatch(id, batch) {
    const student = await Student.findByPk(id);
    if (!student) return null;
    const updated = await student.update({ batch });
    return updated.get({ plain: true });
  }

  // Update student course
  async updateStudentCourse(id, course) {
    const student = await Student.findByPk(id);
    if (!student) return null;
    const updated = await student.update({ course });
    return updated.get({ plain: true });
  }

  // Bulk update student status
  async bulkUpdateStatus(ids, status) {
    const [count] = await Student.update(
      { status },
      { where: { id: { [Op.in]: ids } } }
    );
    return { count };
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete student
  async deleteStudent(id) {
    const student = await Student.findByPk(id);
    if (!student) return null;
    const data = student.get({ plain: true });
    await student.destroy();
    return data;
  }

  // Bulk delete students
  async bulkDeleteStudents(ids) {
    const count = await Student.destroy({
      where: { id: { [Op.in]: ids } },
    });
    return { count };
  }

  // Soft delete student (set status to Inactive)
  async softDeleteStudent(id) {
    const student = await Student.findByPk(id);
    if (!student) return null;
    const updated = await student.update({ status: 'Inactive' });
    return updated.get({ plain: true });
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get student statistics
  async getStudentStats() {
    const [total, active, inactive, completed] = await Promise.all([
      Student.count(),
      Student.count({ where: { status: 'Active' } }),
      Student.count({ where: { status: 'Inactive' } }),
      Student.count({ where: { status: 'Completed' } }),
    ]);

    return { total, active, inactive, completed };
  }

  // Get students count by course
  async getStudentsByCourseStats() {
    const results = await Student.findAll({
      attributes: [
        'course',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['course'],
      order: [[sequelize.literal('count'), 'DESC']],
    });

    return results.map(r => ({
      course: r.getDataValue('course'),
      count: parseInt(r.getDataValue('count') || 0, 10),
    }));
  }

  // Get students count by batch
  async getStudentsByBatchStats() {
    const results = await Student.findAll({
      attributes: [
        'batch',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['batch'],
      order: [[sequelize.literal('count'), 'DESC']],
    });

    return results.map(r => ({
      batch: r.getDataValue('batch'),
      count: parseInt(r.getDataValue('count') || 0, 10),
    }));
  }

  // Get students count by college
  async getStudentsByCollegeStats() {
    const results = await Student.findAll({
      attributes: [
        'college',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['college'],
      order: [[sequelize.literal('count'), 'DESC']],
      limit: 10,
    });

    return results.map(r => ({
      college: r.getDataValue('college'),
      count: parseInt(r.getDataValue('count') || 0, 10),
    }));
  }

  // Get enrollment trend (students per month)
  async getEnrollmentTrend(months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const students = await Student.findAll({
      attributes: ['joiningDate'],
      where: {
        joiningDate: {
          [Op.gte]: startDate,
        },
      },
      order: [['joiningDate', 'ASC']],
    });

    // Group by month
    const trend = {};
    students.forEach(student => {
      const date = new Date(student.joiningDate);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      trend[key] = (trend[key] || 0) + 1;
    });

    return trend;
  }

  // Get total students count
  async getTotalCount() {
    return await Student.count();
  }

  // Get count by status
  async getCountByStatus(status) {
    return await Student.count({ where: { status } });
  }

  // ============================================
  // SEARCH & FILTER
  // ============================================

  // Advanced search with multiple criteria
  async advancedSearch(filters) {
    const { search, status, course, batch, college, dateFrom, dateTo } = filters;
    const where = {};

    // Text search
    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { fullName: { [Op.iLike]: searchLike } },
        { email: { [Op.iLike]: searchLike } },
        { studentId: { [Op.iLike]: searchLike } },
        { phone: { [Op.iLike]: searchLike } },
      ];
    }

    // Exact filters
    if (status && status !== 'All') where.status = status;
    if (course) where.course = course;
    if (batch) where.batch = batch;
    if (college) where.college = college;

    // Date range
    if (dateFrom || dateTo) {
      where.joiningDate = {};
      if (dateFrom) where.joiningDate[Op.gte] = new Date(dateFrom);
      if (dateTo) where.joiningDate[Op.lte] = new Date(dateTo);
    }

    const students = await Student.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });
    return students.map(s => s.get({ plain: true }));
  }

  // Check if student exists by email
  async existsByEmail(email) {
    const count = await Student.count({ where: { email } });
    return count > 0;
  }

  // Check if student exists by studentId
  async existsByStudentId(studentId) {
    const count = await Student.count({ where: { studentId } });
    return count > 0;
  }

  // Get next student ID
  async getNextStudentId() {
    const count = await this.getTotalCount();
    return `STU${String(count + 1).padStart(3, '0')}`;
  }

  // ============================================
  // STUDENT PORTAL PERSONAL METHODS
  // ============================================

  // Get student's personal fees
  async getMyFees(studentId) {
    const fees = await Fee.findAll({
      where: { studentId },
      order: [['dueDate', 'ASC']],
    });
    return fees.map(f => f.get({ plain: true }));
  }

  // Get student's personal fees stats
  async getMyFeesStats(studentId) {
    const [total, paid, pending] = await Promise.all([
      Fee.sum('amount', { where: { studentId } }),
      Fee.sum('amount', { where: { studentId, status: 'PAID' } }),
      Fee.sum('amount', { where: { studentId, status: 'PENDING' } }),
    ]);

    return {
      total: total || 0,
      paid: paid || 0,
      pending: pending || 0,
    };
  }

  // Get student's personal attendance
  async getMyAttendance(studentId, year, month) {
    let startDate, endDate;
    if (year && month) {
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0, 23, 59, 59, 999);
    } else {
      startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      endDate = new Date();
    }

    const attendances = await Attendance.findAll({
      where: {
        studentId,
        date: { [Op.gte]: startDate, [Op.lte]: endDate },
      },
      include: [
        {
          model: Batch,
          as: 'batch',
          include: [{ model: Course, as: 'course' }],
        },
      ],
      order: [['date', 'DESC']],
    });
    return attendances.map(a => a.get({ plain: true }));
  }

  // Get student's personal attendance stats
  async getMyAttendanceStats(studentId, year, month) {
    let startDate, endDate;
    if (year && month) {
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0, 23, 59, 59, 999);
    } else {
      startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      endDate = new Date();
    }

    const whereRange = {
      studentId,
      date: { [Op.gte]: startDate, [Op.lte]: endDate },
    };

    const [total, present, absent, late, excused] = await Promise.all([
      Attendance.count({ where: whereRange }),
      Attendance.count({ where: { ...whereRange, status: 'PRESENT' } }),
      Attendance.count({ where: { ...whereRange, status: 'ABSENT' } }),
      Attendance.count({ where: { ...whereRange, status: 'LATE' } }),
      Attendance.count({ where: { ...whereRange, status: 'EXCUSED' } }),
    ]);
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return { total, present, absent, late, excused, percentage };
  }

  // Get student's personal certificates
  async getMyCertificates(studentId) {
    const certificates = await Certificate.findAll({
      where: { studentId },
      order: [['issueDate', 'DESC']], // Column is issueDate in model
    });
    return certificates.map(c => c.get({ plain: true }));
  }

  // Get student's personal projects
  async getMyProjects(studentId) {
    const projects = await Project.findAll({
      where: { studentId },
      order: [['createdAt', 'DESC']],
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // Create student's personal project
  async createMyProject(studentId, data) {
    const project = await Project.create({
      ...data,
      studentId,
      status: 'PENDING',
    });
    return project.get({ plain: true });
  }

  // ============================================
  // DATA INITIALIZATION CONTROLS
  // ============================================

  // Initialize sample students for development/testing
  async initializeSampleStudents(sampleCount = 10) {
    const sampleStudents = [];
    const courses = ['Full Stack Development', 'Data Science', 'UI/UX Design', 'Mobile App Development'];
    const batches = ['BATCH-2025-01', 'BATCH-2025-02', 'BATCH-2025-03'];
    const colleges = ['XYZ University', 'ABC College', 'DEF Institute'];
    const statuses = ['Active', 'Active', 'Active', 'Inactive'];

    for (let i = 1; i <= sampleCount; i++) {
      const course = courses[Math.floor(Math.random() * courses.length)];
      const batch = batches[Math.floor(Math.random() * batches.length)];
      const college = colleges[Math.floor(Math.random() * colleges.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      sampleStudents.push({
        studentId: `STU${String(i + 1000).padStart(4, '0')}`,
        fullName: `Student ${i}`,
        email: `student${i}@example.com`,
        phone: `+9198765432${String(i).padStart(2, '0')}`,
        college,
        course,
        batch,
        status,
        joiningDate: new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)),
      });
    }

    await Student.bulkCreate(sampleStudents, { ignoreDuplicates: true });

    return {
      success: true,
      message: 'Sample students initialized',
      count: sampleCount,
      students: sampleStudents,
    };
  }

  // Clear all students (for testing purposes only)
  async clearAllStudents() {
    const count = await Student.destroy({ where: {} });
    return {
      success: true,
      message: 'All students cleared',
      count,
    };
  }

  // Initialize default student statuses
  async initializeDefaultStatuses() {
    const [count] = await Student.update(
      { status: 'Active' },
      {
        where: {
          [Op.or]: [
            { status: null },
            { status: '' },
            { status: { [Op.notIn]: ['Active', 'Inactive', 'Suspended', 'Completed'] } },
          ],
        },
      }
    );

    return {
      success: true,
      message: 'Default statuses initialized',
      updatedCount: count,
    };
  }

  // Validate and normalize student data
  async validateAndNormalizeStudentData(studentData) {
    const errors = [];
    const normalizedData = { ...studentData };

    if (!normalizedData.fullName?.trim()) {
      errors.push('Full name is required');
    }
    if (!normalizedData.email?.trim()) {
      errors.push('Email is required');
    }
    if (!normalizedData.phone?.trim()) {
      errors.push('Phone is required');
    }
    if (!normalizedData.college?.trim()) {
      errors.push('College is required');
    }
    if (!normalizedData.course?.trim()) {
      errors.push('Course is required');
    }
    if (!normalizedData.batch?.trim()) {
      errors.push('Batch is required');
    }

    normalizedData.fullName = normalizedData.fullName?.trim() || '';
    normalizedData.email = normalizedData.email?.trim().toLowerCase() || '';
    normalizedData.phone = normalizedData.phone?.trim() || '';
    normalizedData.college = normalizedData.college?.trim() || '';
    normalizedData.course = normalizedData.course?.trim() || '';
    normalizedData.batch = normalizedData.batch?.trim() || '';
    normalizedData.status = normalizedData.status || 'Active';
    normalizedData.joiningDate = normalizedData.joiningDate || new Date();

    return {
      isValid: errors.length === 0,
      errors,
      normalizedData,
    };
  }

  // Batch validate students for bulk import
  async batchValidateStudents(studentsData) {
    const results = [];
    const validStudents = [];
    const invalidStudents = [];

    for (let i = 0; i < studentsData.length; i++) {
      const validationResult = await this.validateAndNormalizeStudentData(studentsData[i]);
      results.push({
        index: i,
        ...validationResult,
      });

      if (validationResult.isValid) {
        validStudents.push(validationResult.normalizedData);
      } else {
        invalidStudents.push({
          index: i,
          data: studentsData[i],
          errors: validationResult.errors,
        });
      }
    }

    return {
      total: studentsData.length,
      valid: validStudents.length,
      invalid: invalidStudents.length,
      validStudents,
      invalidStudents,
      results,
    };
  }
}

module.exports = new StudentRepository();
