const studentService = require('../services/student.service');
const studentRepository = require('../repositories/student.repository');
const AppError = require('../utils/AppError');
const { getPrisma } = require('../config/db');

// Helper function to handle repository methods that don't exist in service
const wrapRepositoryMethod = (methodName) => async (req, res, next) => {
  try {
    const result = await studentRepository[methodName](
      ...Object.values(req.params),
      ...Object.values(req.query),
      req.body
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

class StudentController {
  // ============================================
  // STATISTICS & ANALYTICS CONTROLLERS
  // ============================================

  // GET /api/v1/students/stats - Get overall statistics
  async getStudentStats(req, res, next) {
    try {
      const result = await studentRepository.getStudentStats();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/stats/courses - Get students by course stats
  async getStudentsByCourseStats(req, res, next) {
    try {
      const result = await studentRepository.getStudentsByCourseStats();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/stats/batches - Get students by batch stats
  async getStudentsByBatchStats(req, res, next) {
    try {
      const result = await studentRepository.getStudentsByBatchStats();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/stats/colleges - Get students by college stats
  async getStudentsByCollegeStats(req, res, next) {
    try {
      const result = await studentRepository.getStudentsByCollegeStats();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/stats/enrollment-trend - Get enrollment trend
  async getEnrollmentTrend(req, res, next) {
    try {
      const { months = 12 } = req.query;
      const result = await studentRepository.getEnrollmentTrend(parseInt(months));
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // READ OPERATIONS (All Authenticated Users)
  // ============================================

  // GET /api/v1/students - Get all students
  async getAllStudents(req, res, next) {
    try {
      const { page = 1, limit = 10, search = '', status = '', course = '' } = req.query;
      let { batch = '' } = req.query;
      
      if (req.user && req.user.role === 'TRAINER') {
        const prisma = getPrisma();
        const batches = await prisma.batch.findMany({
          where: { trainerId: req.user.trainerProfileId },
          select: { batchCode: true }
        });
        const trainerBatches = batches.map(b => b.batchCode);
        
        if (trainerBatches.length === 0) {
          return res.status(200).json({
            success: true,
            data: {
              students: [],
              total: 0,
              page: parseInt(page),
              limit: parseInt(limit),
              totalPages: 0
            }
          });
        }
        
        if (batch) {
          if (!trainerBatches.includes(batch)) {
            return res.status(200).json({
              success: true,
              data: {
                students: [],
                total: 0,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: 0
              }
            });
          }
        } else {
          batch = trainerBatches;
        }
      }
      
      const result = await studentRepository.getAllStudents(
        parseInt(page),
        parseInt(limit),
        search,
        status,
        course,
        batch
      );
      
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/search - Advanced search
  async advancedSearch(req, res, next) {
    try {
      const filters = { ...req.query };
      if (req.user && req.user.role === 'TRAINER') {
        const prisma = getPrisma();
        const batches = await prisma.batch.findMany({
          where: { trainerId: req.user.trainerProfileId },
          select: { batchCode: true }
        });
        const trainerBatches = batches.map(b => b.batchCode);
        
        if (trainerBatches.length === 0) {
          return res.status(200).json({ success: true, data: [] });
        }
        
        if (filters.batch) {
          if (!trainerBatches.includes(filters.batch)) {
            return res.status(200).json({ success: true, data: [] });
          }
        } else {
          filters.batch = { in: trainerBatches };
        }
      }
      const result = await studentRepository.advancedSearch(filters);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/active - Get active students only
  async getActiveStudents(req, res, next) {
    try {
      const result = await studentRepository.getActiveStudents();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/pending-fees - Get students with pending fees
  async getStudentsWithPendingFees(req, res, next) {
    try {
      const result = await studentRepository.getStudentsWithPendingFees();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/date-range - Get students by date range
  async getStudentsByDateRange(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      const result = await studentRepository.getStudentsByDateRange(startDate, endDate);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/next-id - Get next student ID
  async getNextStudentId(req, res, next) {
    try {
      const result = await studentRepository.getNextStudentId();
      res.status(200).json({ success: true, data: { nextStudentId: result } });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/email/:email - Get student by email
  async getStudentByEmail(req, res, next) {
    try {
      const { email } = req.params;
      const result = await studentRepository.getStudentByEmail(email);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/student-id/:studentId - Get student by student ID
  async getStudentByStudentId(req, res, next) {
    try {
      const { studentId } = req.params;
      const result = await studentRepository.getStudentByStudentId(studentId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/validate/email/:email - Check if email exists
  async validateEmail(req, res, next) {
    try {
      const { email } = req.params;
      const exists = await studentRepository.existsByEmail(email);
      res.status(200).json({ success: true, data: { email, exists } });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/validate/student-id/:studentId - Check if student ID exists
  async validateStudentId(req, res, next) {
    try {
      const { studentId } = req.params;
      const exists = await studentRepository.existsByStudentId(studentId);
      res.status(200).json({ success: true, data: { studentId, exists } });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // UPDATE OPERATIONS (Admin Only)
  // ============================================

  // PATCH /api/v1/students/:id - Update student partially
  async updateStudentPartial(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      // Remove fields that shouldn't be updated
      delete updateData.id;
      delete updateData.studentId;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      const result = await studentRepository.updateStudent(id, updateData);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/students/:id/batch - Update student batch
  async updateStudentBatch(req, res, next) {
    try {
      const { id } = req.params;
      const { batch } = req.body;
      
      if (!batch) {
        throw new AppError('Batch is required', 400);
      }

      const result = await studentRepository.updateStudentBatch(id, batch);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/students/:id/course - Update student course
  async updateStudentCourse(req, res, next) {
    try {
      const { id } = req.params;
      const { course } = req.body;
      
      if (!course) {
        throw new AppError('Course is required', 400);
      }

      const result = await studentRepository.updateStudentCourse(id, course);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/students/bulk/status - Bulk update status
  async bulkUpdateStatus(req, res, next) {
    try {
      const { ids, status } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        throw new AppError('Array of student IDs is required', 400);
      }
      
      if (!status) {
        throw new AppError('Status is required', 400);
      }

      const result = await studentRepository.bulkUpdateStatus(ids, status);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // DELETE OPERATIONS (Admin Only)
  // ============================================

  // DELETE /api/v1/students/:id/soft - Soft delete student (set Inactive)
  async softDeleteStudent(req, res, next) {
    try {
      const { id } = req.params;
      const result = await studentRepository.softDeleteStudent(id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // EXPORT ROUTES (Admin Only) - Placeholders
  // ============================================

  // GET /api/v1/students/export - Export students data
  async exportStudents(req, res, next) {
    try {
      res.status(200).json({ success: true, message: 'Export endpoint placeholder' });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students/import - Import students from file
  async importStudents(req, res, next) {
    try {
      res.status(200).json({ success: true, message: 'Import endpoint placeholder' });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/export/csv - Export as CSV
  async exportCSV(req, res, next) {
    try {
      res.status(200).json({ success: true, message: 'CSV export endpoint placeholder' });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/export/excel - Export as Excel
  async exportExcel(req, res, next) {
    try {
      res.status(200).json({ success: true, message: 'Excel export endpoint placeholder' });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/export/pdf - Export as PDF
  async exportPDF(req, res, next) {
    try {
      res.status(200).json({ success: true, message: 'PDF export endpoint placeholder' });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/:id - Get student by ID
  async getStudentById(req, res, next) {
    try {
      const { id } = req.params;
      
      // Perform role-based access scoping checks
      if (req.user) {
        if (req.user.role === 'STUDENT') {
          if (req.user.studentProfileId !== id) {
            throw new AppError('Access denied. You can only view your own profile.', 403);
          }
        } else if (req.user.role === 'TRAINER') {
          const student = await studentRepository.getStudentById(id);
          if (!student) {
            throw new AppError('Student not found', 404);
          }
          const prisma = getPrisma();
          const batches = await prisma.batch.findMany({
            where: { trainerId: req.user.trainerProfileId },
            select: { batchCode: true }
          });
          const trainerBatches = batches.map(b => b.batchCode);
          if (!trainerBatches.includes(student.batch)) {
            throw new AppError('Access denied. You can only view details of students assigned to your batches.', 403);
          }
        }
      }
      
      const result = await studentService.getStudentById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students - Create new student
  async createStudent(req, res, next) {
    try {
      const { fullName, email, phone, college, course, batch } = req.body;

      // Validation
      if (!fullName || !email || !phone || !college || !course || !batch) {
        throw new AppError('All fields are required', 400);
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new AppError('Invalid email format', 400);
      }

      // Phone validation
      const phoneRegex = /^[+]?[\d\s-]{10,}$/;
      if (!phoneRegex.test(phone)) {
        throw new AppError('Invalid phone number format', 400);
      }

      const studentData = {
        fullName,
        email,
        phone,
        college,
        course,
        batch,
      };

      const result = await studentService.createStudent(studentData);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/v1/students/:id - Update student
  async updateStudent(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Remove fields that shouldn't be updated
      delete updateData.id;
      delete updateData.studentId;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      const result = await studentService.updateStudent(id, updateData);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/v1/students/:id - Delete student
  async deleteStudent(req, res, next) {
    try {
      const { id } = req.params;
      const result = await studentService.deleteStudent(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/v1/students/bulk - Bulk delete students
  async bulkDeleteStudents(req, res, next) {
    try {
      const { ids } = req.body;

      if (!Array.isArray(ids) || ids.length === 0) {
        throw new AppError('Array of student IDs is required', 400);
      }

      const result = await studentService.bulkDeleteStudents(ids);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/students/:id/status - Update student status
  async updateStudentStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || !['Active', 'Inactive', 'Completed'].includes(status)) {
        throw new AppError('Valid status is required (Active, Inactive, or Completed)', 400);
      }

      const result = await studentService.updateStudentStatus(id, status);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/batch/:batch - Get students by batch
  async getStudentsByBatch(req, res, next) {
    try {
      const { batch } = req.params;
      const result = await studentService.getStudentsByBatch(batch);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/course/:course - Get students by course
  async getStudentsByCourse(req, res, next) {
    try {
      const { course } = req.params;
      const result = await studentService.getStudentsByCourse(course);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/college/:college - Get students by college
  async getStudentsByCollege(req, res, next) {
    try {
      const { college } = req.params;
      const result = await studentRepository.getStudentsByCollege(college);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // STUDENT PORTAL PERSONAL METHODS
  // ============================================

  // GET /api/v1/students/my-fees/:studentId - Get student's personal fees
  async getMyFees(req, res, next) {
    try {
      const { studentId } = req.params;
      const result = await studentService.getMyFees(studentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/my-fees/:studentId/stats - Get student's personal fees stats
  async getMyFeesStats(req, res, next) {
    try {
      const { studentId } = req.params;
      const fees = await studentRepository.getMyFees(studentId);
      const stats = await studentRepository.getMyFeesStats(studentId);
      
      res.status(200).json({
        success: true,
        data: { fees, stats },
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/my-attendance/:studentId - Get student's personal attendance
  async getMyAttendance(req, res, next) {
    try {
      const { studentId } = req.params;
      const { year, month } = req.query;
      const result = await studentService.getMyAttendance(studentId, year, month);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/my-attendance/:studentId/stats - Get student's personal attendance stats
  async getMyAttendanceStats(req, res, next) {
    try {
      const { studentId } = req.params;
      const { year, month } = req.query;
      const stats = await studentRepository.getMyAttendanceStats(studentId, year, month);
      
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/my-certificates/:studentId - Get student's personal certificates
  async getMyCertificates(req, res, next) {
    try {
      const { studentId } = req.params;
      const result = await studentService.getMyCertificates(studentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/my-projects/:studentId - Get student's personal projects
  async getMyProjects(req, res, next) {
    try {
      const { studentId } = req.params;
      const result = await studentService.getMyProjects(studentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students/my-projects/:studentId - Create student's personal project
  async createMyProject(req, res, next) {
    try {
      const { studentId } = req.params;
      const projectData = req.body;
      
      const result = await studentService.createMyProject(studentId, projectData);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // DATA INITIALIZATION CONTROLLERS
  // ============================================

  // POST /api/v1/students/initialize/samples - Initialize sample students
  async initializeSampleStudents(req, res, next) {
    try {
      const { count = 10 } = req.query;
      const parsedCount = Math.max(1, Math.min(100, parseInt(count)));
      
      const result = await studentRepository.initializeSampleStudents(parsedCount);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          count: result.count,
          students: result.students,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/v1/students/clear - Clear all students (admin only)
  async clearAllStudents(req, res, next) {
    try {
      const result = await studentRepository.clearAllStudents();
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: { count: result.count },
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students/initialize/statuses - Initialize default student statuses
  async initializeDefaultStatuses(req, res, next) {
    try {
      const result = await studentRepository.initializeDefaultStatuses();
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: { updatedCount: result.updatedCount },
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students/validate - Validate single student data
  async validateStudent(req, res, next) {
    try {
      const studentData = req.body;
      const result = await studentRepository.validateAndNormalizeStudentData(studentData);
      
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students/batch/validate - Validate multiple students for bulk import
  async batchValidateStudents(req, res, next) {
    try {
      const { students } = req.body;
      
      if (!Array.isArray(students) || students.length === 0) {
        throw new AppError('Array of students is required', 400);
      }
      
      const result = await studentRepository.batchValidateStudents(students);
      
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students/batch/create - Bulk create students with validation
  async bulkCreateStudents(req, res, next) {
    try {
      const { students } = req.body;
      
      if (!Array.isArray(students) || students.length === 0) {
        throw new AppError('Array of students is required', 400);
      }
      
      // First validate all students
      const validationResult = await studentRepository.batchValidateStudents(students);
      
      if (validationResult.invalid > 0) {
        res.status(400).json({
          success: false,
          message: 'Some students are invalid',
          data: validationResult,
        });
        return;
      }
      
      // Create valid students
      const result = await studentRepository.bulkCreateStudents(validationResult.validStudents);
      
      res.status(201).json({
        success: true,
        message: 'Students created successfully',
        data: {
          createdCount: result.count,
          totalValid: validationResult.valid,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students/purchase - Purchase a course and enroll
  async purchaseCourse(req, res, next) {
    try {
      const { courseId } = req.body;
      if (!courseId) {
        throw new AppError('Course ID is required', 400);
      }

      const prisma = getPrisma();
      
      // 1. Verify course exists
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: { batches: true }
      });
      if (!course) {
        throw new AppError('Course not found', 404);
      }

      // 2. Find student profile for the user
      let student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });
      
      // If student profile not found, create one immediately (as safety fallback)
      if (!student) {
        const studentCount = await prisma.student.count();
        const studentId = `STU${String(studentCount + 1).padStart(3, '0')}`;
        student = await prisma.student.create({
          data: {
            studentId,
            fullName: req.user.name || '',
            email: req.user.email,
            phone: req.user.phone || '',
            userId: req.user.id,
            course: course.name, // Link to first purchased course
            batch: course.batches[0]?.batchCode || '',
          }
        });
      }

      // 3. Verify user is not already enrolled
      const existingEnrollment = await prisma.enrollment.findFirst({
        where: {
          studentId: student.id,
          courseId: courseId
        }
      });
      if (existingEnrollment) {
        throw new AppError('You are already enrolled in this course', 400);
      }

      // 4. Create Enrollment Record
      const batch = course.batches[0];
      const enrollment = await prisma.enrollment.create({
        data: {
          studentId: student.id,
          courseId: courseId,
          batchId: batch?.id || null,
          status: 'Active',
          progress: 0.0,
        }
      });

      // 5. Create Fee/Invoice Record
      const feeAmount = course.fees || course.price || 0;
      
      await prisma.studentFee.create({
        data: {
          studentId: student.id,
          courseId: courseId,
          batchId: batch?.id || null,
          totalFee: feeAmount,
          finalFee: feeAmount,
          paidAmount: feeAmount,
          pendingAmount: 0.0,
          status: 'PAID',
        }
      });

      // Update Student's primary course/batch if they are currently null or empty
      if (!student.course || !student.batch) {
        await prisma.student.update({
          where: { id: student.id },
          data: {
            course: course.name,
            batch: batch?.batchCode || '',
          }
        });
      }

      res.status(201).json({
        success: true,
        message: 'Course purchased and enrolled successfully',
        data: {
          enrollment,
          studentId: student.id,
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/my-enrollments - Get logged in student's enrollments
  async getMyEnrollments(req, res, next) {
    try {
      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        return res.status(200).json({
          success: true,
          data: []
        });
      }

      const enrollments = await prisma.enrollment.findMany({
        where: { studentId: student.id },
        include: {
          course: true,
          batch: true
        }
      });

      res.status(200).json({
        success: true,
        data: enrollments
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StudentController();
