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

  // GET /api/v1/students/dashboard - Get consolidated dashboard data
  async getStudentDashboard(req, res, next) {
    try {
      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      // 1. Courses total
      const totalCourses = await prisma.enrollment.count({
        where: { studentId: student.id }
      });

      // 2. Attendance percentage & counts
      const totalAtt = await prisma.attendance.count({
        where: { studentId: student.id }
      });
      const presentAtt = await prisma.attendance.count({
        where: { studentId: student.id, status: { in: ['PRESENT', 'LATE'] } }
      });
      const absentAtt = await prisma.attendance.count({
        where: { studentId: student.id, status: 'ABSENT' }
      });
      const attendancePercentage = totalAtt > 0 ? Number(((presentAtt / totalAtt) * 100).toFixed(1)) : 0;

      // 3. Projects pending & recent projects
      const pendingProjects = await prisma.project.count({
        where: { studentId: student.id, status: 'PENDING' }
      });
      const recentProjects = await prisma.project.findMany({
        where: { studentId: student.id },
        take: 5,
        orderBy: { createdAt: 'desc' }
      });

      // 4. Certificates earned
      const earnedCertificates = await prisma.certificate.count({
        where: { studentId: student.id, status: 'ISSUED' }
      });

      // 5. Fees stats (total, paid, pending)
      const feesSum = await prisma.studentFee.aggregate({
        where: { studentId: student.id },
        _sum: {
          totalFee: true,
          paidAmount: true,
          pendingAmount: true
        }
      });
      const pendingFeesAmount = feesSum._sum.pendingAmount !== null ? feesSum._sum.pendingAmount : 0;
      const totalFeesAmount = feesSum._sum.totalFee !== null ? feesSum._sum.totalFee : 0;
      const paidFeesAmount = feesSum._sum.paidAmount !== null ? feesSum._sum.paidAmount : 0;

      // 6. Current course and enrollment progress
      const activeEnrollment = await prisma.enrollment.findFirst({
        where: { studentId: student.id, status: 'Active' },
        include: {
          course: true,
          batch: {
            include: {
              trainer: true
            }
          }
        },
        orderBy: { enrollmentDate: 'desc' }
      }) || await prisma.enrollment.findFirst({
        where: { studentId: student.id },
        include: {
          course: true,
          batch: {
            include: {
              trainer: true
            }
          }
        },
        orderBy: { enrollmentDate: 'desc' }
      });

      let currentCourseData = null;
      if (activeEnrollment && activeEnrollment.course) {
        let firstModule = "";
        if (activeEnrollment.course.modules) {
          try {
            const parsed = JSON.parse(activeEnrollment.course.modules);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const modIdx = Math.min(
                Math.floor((activeEnrollment.progress / 100) * parsed.length),
                parsed.length - 1
              );
              firstModule = parsed[modIdx]?.title || parsed[modIdx] || "";
            } else if (typeof parsed === 'string') {
              firstModule = parsed;
            }
          } catch (e) {
            firstModule = activeEnrollment.course.modules.split(',')[0] || "";
          }
        }
        currentCourseData = {
          id: activeEnrollment.course.id,
          title: activeEnrollment.course.name,
          currentModule: firstModule,
          progress: activeEnrollment.progress || 0
        };
      }

      // 7. Fetch today's student attendance
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const todayAttendance = await prisma.attendance.findFirst({
        where: {
          studentId: student.id,
          date: {
            gte: todayStart,
            lte: todayEnd,
          },
        },
      });

      res.status(200).json({
        success: true,
        student: {
          id: student.id,
          fullName: student.fullName,
          email: student.email,
          profileImage: student.photo || '',
          batch: activeEnrollment?.batch?.batchCode || student.batch || '',
          batchId: activeEnrollment?.batch?.id || '',
          trainerName: activeEnrollment?.batch?.trainer?.fullName || ''
        },
        courses: {
          total: totalCourses
        },
        attendance: {
          percentage: attendancePercentage,
          total: totalAtt,
          present: presentAtt,
          absent: absentAtt,
          todayStatus: todayAttendance?.status || 'UNMARKED',
          todayCheckIn: todayAttendance?.checkInTime || null,
        },
        projects: {
          pending: pendingProjects,
          list: recentProjects
        },
        certificates: {
          earned: earnedCertificates
        },
        fees: {
          totalAmount: totalFeesAmount,
          paidAmount: paidFeesAmount,
          pendingAmount: pendingFeesAmount
        },
        currentCourse: currentCourseData
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/profile - Get student profile
  async getStudentProfile(req, res, next) {
    try {
      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      const formattedAddress = [student.address, student.city, student.state, student.pincode]
        .map(s => s?.trim())
        .filter(Boolean)
        .join(', ');

      res.status(200).json({
        success: true,
        data: {
          profileImage: student.photo || "",
          photo: student.photo || "",
          fullName: student.fullName || "",
          studentId: student.studentId || "",
          email: student.email || "",
          phone: student.phone || "",
          gender: student.gender || "",
          dateOfBirth: student.dateOfBirth || null,
          address: student.address || "",
          city: student.city || "",
          state: student.state || "",
          country: student.country || "",
          pincode: student.pincode || "",
          emergencyContact: student.emergencyContact || "",
          guardianName: student.guardianName || "",
          bloodGroup: student.bloodGroup || "",
          bio: student.bio || "",
          batchName: student.batch || "",
          batch: student.batch || "",
          admissionDate: student.joiningDate || student.createdAt || "",
          joiningDate: student.joiningDate || student.createdAt || ""
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/my-batch - Get logged in student's batch details
  async getMyBatch(req, res, next) {
    try {
      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      // Fetch student's active enrollment with associated batch, course, and trainer
      const enrollment = await prisma.enrollment.findFirst({
        where: {
          studentId: student.id,
          status: 'Active',
          batchId: { not: null }
        },
        include: {
          batch: {
            include: {
              trainer: true
            }
          },
          course: true,
          trainer: true
        }
      });

      if (!enrollment || !enrollment.batch) {
        return res.status(404).json({
          success: false,
          message: 'No active batch assigned'
        });
      }

      const batch = enrollment.batch;
      const course = enrollment.course;
      // Trainer can be associated directly with enrollment, or via the batch
      const trainer = enrollment.trainer || batch.trainer;

      res.status(200).json({
        success: true,
        data: {
          batch: {
            name: batch.name || "",
            batchCode: batch.batchCode || "",
            status: batch.status || "Active",
            startDate: batch.startDate || null,
            endDate: batch.endDate || null,
            daysOfWeek: batch.daysOfWeek || "",
            timing: batch.timing || "",
            roomNumber: batch.roomNumber || null,
            currentStudents: batch.currentStudents || 0,
            maxStudents: batch.maxStudents || 30
          },
          course: {
            name: course.name || "",
            code: course.code || "",
            duration: course.duration || "",
            description: course.description || "",
            progress: enrollment.progress || 0,
            enrollmentStatus: enrollment.status || "Active"
          },
          trainer: trainer ? {
            fullName: trainer.fullName || "",
            email: trainer.email || "",
            phone: trainer.phone || "",
            specialization: trainer.specialization || "",
            photo: trainer.photo || ""
          } : null
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/my-courses - Get student's enrolled courses list
  async getStudentCourses(req, res, next) {
    try {
      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      const enrollments = await prisma.enrollment.findMany({
        where: { studentId: student.id },
        include: {
          course: true,
          batch: {
            include: {
              trainer: true
            }
          }
        },
        orderBy: { enrollmentDate: 'desc' }
      });

      const formattedCourses = enrollments.map(enrollment => {
        return {
          id: enrollment.course?.id || "",
          courseThumbnail: enrollment.course?.imageUrl || "",
          courseName: enrollment.course?.name || "",
          trainerName: enrollment.batch?.trainer?.fullName || "",
          duration: enrollment.course?.duration || "",
          status: enrollment.status || "",
          progress: enrollment.progress || 0
        };
      });

      res.status(200).json({
        success: true,
        data: formattedCourses
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/certificates - Get logged in student's certificates
  async getStudentCertificates(req, res, next) {
    try {
      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      const enrollments = await prisma.enrollment.findMany({
        where: { studentId: student.id },
        include: {
          course: true
        }
      });

      const certificates = enrollments.map(enrollment => {
        const issued = true; // TEMPORARILY UNLOCKED FOR TESTING BY USER
        return {
          courseId: enrollment.courseId,
          courseName: enrollment.course?.name || "",
          progress: enrollment.progress || 0,
          status: enrollment.status || "",
          issued,
          completionDate: enrollment.completedAt || null
        };
      });

      res.status(200).json({
        success: true,
        certificates
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/students/certificates/download/:courseId - Download certificate PDF by course ID
  async downloadCertificate(req, res, next) {
    try {
      const { courseId } = req.params;
      const prisma = getPrisma();
      
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        throw new AppError('Student profile not found', 404);
      }

      const enrollment = await prisma.enrollment.findFirst({
        where: {
          studentId: student.id,
          courseId: courseId
        },
        include: {
          course: true,
          student: true
        }
      });

      if (!enrollment) {
        throw new AppError('Enrollment / Course details not found', 404);
      }

      // Bypass check temporarily for testing
      // const isCompleted = enrollment.progress === 100 && (enrollment.status === 'Completed' || enrollment.status === 'completed');
      // if (!isCompleted) {
      //   throw new AppError('Access denied. Course must be completed with 100% progress to download certificate.', 403);
      // }

      const pdfBuffer = await studentService.generateCertificatePDF(enrollment);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=certificate-${courseId}.pdf`);
      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/v1/students/profile
  async updateStudentProfile(req, res, next) {
    try {
      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      const updated = await prisma.student.update({
        where: { id: student.id },
        data: {
          phone: req.body.phone !== undefined ? req.body.phone : student.phone,
          dateOfBirth: req.body.dateOfBirth !== undefined ? (req.body.dateOfBirth ? new Date(req.body.dateOfBirth) : null) : student.dateOfBirth,
          gender: req.body.gender !== undefined ? req.body.gender : student.gender,
          address: req.body.address !== undefined ? req.body.address : student.address,
          city: req.body.city !== undefined ? req.body.city : student.city,
          state: req.body.state !== undefined ? req.body.state : student.state,
          country: req.body.country !== undefined ? req.body.country : student.country,
          pincode: req.body.pincode !== undefined ? req.body.pincode : student.pincode,
          emergencyContact: req.body.emergencyContact !== undefined ? req.body.emergencyContact : student.emergencyContact,
          guardianName: req.body.guardianName !== undefined ? req.body.guardianName : student.guardianName,
          bloodGroup: req.body.bloodGroup !== undefined ? req.body.bloodGroup : student.bloodGroup,
          bio: req.body.bio !== undefined ? req.body.bio : student.bio,
        }
      });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/students/profile/photo
  async updateStudentProfilePhoto(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded.'
        });
      }

      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      const relativePath = `/uploads/profile-images/${req.file.filename}`;

      await prisma.student.update({
        where: { id: student.id },
        data: { photo: relativePath }
      });

      res.status(200).json({
        success: true,
        message: 'Profile photo uploaded successfully',
        data: {
          photo: relativePath
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StudentController();
