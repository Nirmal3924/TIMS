const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class StudentRepository {
  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all students with pagination, search, and filters
  async getAllStudents(page = 1, limit = 10, search = '', status = '', course = '', batch = '') {
    const skip = (page - 1) * limit;
    
    const where = {};
    
    // Search across multiple fields
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { studentId: { contains: search, mode: 'insensitive' } },
        { course: { contains: search, mode: 'insensitive' } },
        { college: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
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

    // Filter by batch (supports string, array, or object)
    if (batch) {
      if (Array.isArray(batch)) {
        where.batch = { in: batch };
      } else if (typeof batch === 'object') {
        where.batch = batch;
      } else {
        where.batch = batch;
      }
    }
    
    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              isActive: true,
            },
          },
        },
      }),
      prisma.student.count({ where }),
    ]);
    
    return {
      students,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get student by ID with relations
  async getStudentById(id) {
    return prisma.student.findUnique({
      where: { id },
      include: {
        user: true,
        attendances: {
          take: 10,
          orderBy: { date: 'desc' },
        },
        fees: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
        projects: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
        certificates: true,
      },
    });
  }

  // Get student by studentId
  async getStudentByStudentId(studentId) {
    return prisma.student.findUnique({
      where: { studentId },
      include: {
        user: true,
        attendances: true,
        fees: true,
        projects: true,
        certificates: true,
      },
    });
  }

  // Get student by email
  async getStudentByEmail(email) {
    return prisma.student.findUnique({
      where: { email },
    });
  }

  // Get students by batch
  async getStudentsByBatch(batch) {
    return prisma.student.findMany({
      where: { batch },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get students by course
  async getStudentsByCourse(course) {
    return prisma.student.findMany({
      where: { course },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get students by college
  async getStudentsByCollege(college) {
    return prisma.student.findMany({
      where: { college },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get active students
  async getActiveStudents() {
    return prisma.student.findMany({
      where: { status: 'Active' },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get students with pending fees
  async getStudentsWithPendingFees() {
    return prisma.student.findMany({
      where: {
        fees: {
          some: {
            status: 'PENDING',
          },
        },
      },
      include: {
        fees: {
          where: { status: 'PENDING' },
        },
      },
    });
  }

  // Get students by date range
  async getStudentsByDateRange(startDate, endDate) {
    return prisma.student.findMany({
      where: {
        joiningDate: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      },
      orderBy: { joiningDate: 'desc' },
    });
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new student
  async createStudent(data) {
    return prisma.student.create({
      data: {
        ...data,
        joiningDate: data.joiningDate || new Date(),
        status: data.status || 'Active',
      },
    });
  }

  // Bulk create students
  async bulkCreateStudents(studentsData) {
    return prisma.student.createMany({
      data: studentsData.map(student => ({
        ...student,
        joiningDate: student.joiningDate || new Date(),
        status: student.status || 'Active',
      })),
      skipDuplicates: true, // Skip if email already exists
    });
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update student
  async updateStudent(id, data) {
    return prisma.student.update({
      where: { id },
      data,
    });
  }

  // Update student status
  async updateStudentStatus(id, status) {
    return prisma.student.update({
      where: { id },
      data: { status },
    });
  }

  // Update student batch
  async updateStudentBatch(id, batch) {
    return prisma.student.update({
      where: { id },
      data: { batch },
    });
  }

  // Update student course
  async updateStudentCourse(id, course) {
    return prisma.student.update({
      where: { id },
      data: { course },
    });
  }

  // Bulk update student status
  async bulkUpdateStatus(ids, status) {
    return prisma.student.updateMany({
      where: {
        id: { in: ids },
      },
      data: { status },
    });
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete student
  async deleteStudent(id) {
    return prisma.student.delete({
      where: { id },
    });
  }

  // Bulk delete students
  async bulkDeleteStudents(ids) {
    return prisma.student.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  }

  // Soft delete student (set status to Inactive)
  async softDeleteStudent(id) {
    return prisma.student.update({
      where: { id },
      data: { status: 'Inactive' },
    });
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get student statistics
  async getStudentStats() {
    const [total, active, inactive, completed] = await Promise.all([
      prisma.student.count(),
      prisma.student.count({ where: { status: 'Active' } }),
      prisma.student.count({ where: { status: 'Inactive' } }),
      prisma.student.count({ where: { status: 'Completed' } }),
    ]);

    return { total, active, inactive, completed };
  }

  // Get students count by course
  async getStudentsByCourseStats() {
    const courses = await prisma.student.groupBy({
      by: ['course'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    });

    return courses.map(course => ({
      course: course.course,
      count: course._count.id,
    }));
  }

  // Get students count by batch
  async getStudentsByBatchStats() {
    const batches = await prisma.student.groupBy({
      by: ['batch'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    });

    return batches.map(batch => ({
      batch: batch.batch,
      count: batch._count.id,
    }));
  }

  // Get students count by college
  async getStudentsByCollegeStats() {
    const colleges = await prisma.student.groupBy({
      by: ['college'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 10, // Top 10 colleges
    });

    return colleges.map(college => ({
      college: college.college,
      count: college._count.id,
    }));
  }

  // Get enrollment trend (students per month)
  async getEnrollmentTrend(months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const students = await prisma.student.findMany({
      where: {
        joiningDate: {
          gte: startDate,
        },
      },
      select: {
        joiningDate: true,
      },
      orderBy: {
        joiningDate: 'asc',
      },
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
    return prisma.student.count();
  }

  // Get count by status
  async getCountByStatus(status) {
    return prisma.student.count({
      where: { status },
    });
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
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { studentId: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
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
      if (dateFrom) where.joiningDate.gte = new Date(dateFrom);
      if (dateTo) where.joiningDate.lte = new Date(dateTo);
    }

    return prisma.student.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  // Check if student exists by email
  async existsByEmail(email) {
    const count = await prisma.student.count({
      where: { email },
    });
    return count > 0;
  }

  // Check if student exists by studentId
  async existsByStudentId(studentId) {
    const count = await prisma.student.count({
      where: { studentId },
    });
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
    return prisma.fee.findMany({
      where: { studentId },
      orderBy: { dueDate: 'asc' },
    });
  }

  // Get student's personal fees stats
  async getMyFeesStats(studentId) {
    const [total, paid, pending] = await Promise.all([
      prisma.fee.aggregate({
        where: { studentId },
        _sum: { amount: true },
      }),
      prisma.fee.aggregate({
        where: { studentId, status: 'PAID' },
        _sum: { amount: true },
      }),
      prisma.fee.aggregate({
        where: { studentId, status: 'PENDING' },
        _sum: { amount: true },
      }),
    ]);

    return {
      total: total._sum.amount || 0,
      paid: paid._sum.amount || 0,
      pending: pending._sum.amount || 0,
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

    return prisma.attendance.findMany({
      where: {
        studentId,
        date: { gte: startDate, lte: endDate },
      },
      include: { batch: { include: { course: true } } },
      orderBy: { date: 'desc' },
    });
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

    const total = await prisma.attendance.count({
      where: { studentId, date: { gte: startDate, lte: endDate } },
    });
    const present = await prisma.attendance.count({
      where: { studentId, date: { gte: startDate, lte: endDate }, status: 'PRESENT' },
    });
    const absent = await prisma.attendance.count({
      where: { studentId, date: { gte: startDate, lte: endDate }, status: 'ABSENT' },
    });
    const late = await prisma.attendance.count({
      where: { studentId, date: { gte: startDate, lte: endDate }, status: 'LATE' },
    });
    const excused = await prisma.attendance.count({
      where: { studentId, date: { gte: startDate, lte: endDate }, status: 'EXCUSED' },
    });
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return { total, present, absent, late, excused, percentage };
  }

  // Get student's personal certificates
  async getMyCertificates(studentId) {
    return prisma.certificate.findMany({
      where: { studentId },
      orderBy: { issuedAt: 'desc' },
    });
  }

  // Get student's personal projects
  async getMyProjects(studentId) {
    return prisma.project.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Create student's personal project
  async createMyProject(studentId, data) {
    return prisma.project.create({
      data: { ...data, studentId, status: 'PENDING' },
    });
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

    const result = await prisma.student.createMany({
      data: sampleStudents,
      skipDuplicates: true,
    });

    return {
      success: true,
      message: 'Sample students initialized',
      count: result.count,
      students: sampleStudents,
    };
  }

  // Clear all students (for testing purposes only)
  async clearAllStudents() {
    // Warning: This deletes all students!
    const result = await prisma.student.deleteMany();
    return {
      success: true,
      message: 'All students cleared',
      count: result.count,
    };
  }

  // Initialize default student statuses
  async initializeDefaultStatuses() {
    // Ensure all students have valid status
    const updated = await prisma.student.updateMany({
      where: {
        OR: [
          { status: null },
          { status: '' },
          { status: { notIn: ['Active', 'Inactive', 'Suspended', 'Completed'] } },
        ],
      },
      data: { status: 'Active' },
    });

    return {
      success: true,
      message: 'Default statuses initialized',
      updatedCount: updated.count,
    };
  }

  // Validate and normalize student data
  async validateAndNormalizeStudentData(studentData) {
    const errors = [];
    const normalizedData = { ...studentData };

    // Validate required fields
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

    // Normalize data
    normalizedData.fullName = normalizedData.fullName?.trim() || '';
    normalizedData.email = normalizedData.email?.trim().toLowerCase() || '';
    normalizedData.phone = normalizedData.phone?.trim() || '';
    normalizedData.college = normalizedData.college?.trim() || '';
    normalizedData.course = normalizedData.course?.trim() || '';
    normalizedData.batch = normalizedData.batch?.trim() || '';

    // Set defaults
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
