const studentRepository = require('../repositories/student.repository');
const AppError = require('../utils/AppError');

class StudentService {
  // Get all students
  async getAllStudents(page = 1, limit = 10, search = '', status = '') {
    try {
      const result = await studentRepository.getAllStudents(
        parseInt(page),
        parseInt(limit),
        search,
        status
      );
      
      return {
        success: true,
        data: result.students,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch students', 500);
    }
  }

  // Get student by ID
  async getStudentById(id) {
    try {
      const student = await studentRepository.getStudentById(id);
      
      if (!student) {
        throw new AppError('Student not found', 404);
      }
      
      return {
        success: true,
        data: student,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch student', 500);
    }
  }

  // Create new student
  async createStudent(studentData) {
    try {
      // Check if email already exists
      const existingStudent = await studentRepository.getAllStudents(1, 1, studentData.email);
      
      if (existingStudent.students.length > 0) {
        throw new AppError('Student with this email already exists', 400);
      }

      // Generate student ID
      const stats = await studentRepository.getStudentStats();
      const studentId = `STU${String(stats.total + 1).padStart(3, '0')}`;

      const student = await studentRepository.createStudent({
        ...studentData,
        studentId,
      });

      return {
        success: true,
        data: student,
        message: 'Student created successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create student', 500);
    }
  }

  // Update student
  async updateStudent(id, updateData) {
    try {
      const student = await studentRepository.getStudentById(id);
      
      if (!student) {
        throw new AppError('Student not found', 404);
      }

      const updatedStudent = await studentRepository.updateStudent(id, updateData);

      return {
        success: true,
        data: updatedStudent,
        message: 'Student updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update student', 500);
    }
  }

  // Delete student
  async deleteStudent(id) {
    try {
      const student = await studentRepository.getStudentById(id);
      
      if (!student) {
        throw new AppError('Student not found', 404);
      }

      await studentRepository.deleteStudent(id);

      return {
        success: true,
        message: 'Student deleted successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete student', 500);
    }
  }

  // Get student statistics
  async getStudentStats() {
    try {
      const stats = await studentRepository.getStudentStats();
      
      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      throw new AppError('Failed to fetch student statistics', 500);
    }
  }

  // Get students by batch
  async getStudentsByBatch(batch) {
    try {
      const students = await studentRepository.getStudentsByBatch(batch);
      
      return {
        success: true,
        data: students,
      };
    } catch (error) {
      throw new AppError('Failed to fetch students by batch', 500);
    }
  }

  // Get students by course
  async getStudentsByCourse(course) {
    try {
      const students = await studentRepository.getStudentsByCourse(course);
      
      return {
        success: true,
        data: students,
      };
    } catch (error) {
      throw new AppError('Failed to fetch students by course', 500);
    }
  }

  // Bulk delete students
  async bulkDeleteStudents(ids) {
    try {
      const result = await studentRepository.bulkDeleteStudents(ids);
      
      return {
        success: true,
        message: `${result.count} students deleted successfully`,
      };
    } catch (error) {
      throw new AppError('Failed to bulk delete students', 500);
    }
  }

  // Update student status
  async updateStudentStatus(id, status) {
    try {
      const student = await studentRepository.getStudentById(id);
      
      if (!student) {
        throw new AppError('Student not found', 404);
      }

      const updatedStudent = await studentRepository.updateStudentStatus(id, status);

      return {
        success: true,
        data: updatedStudent,
        message: 'Student status updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update student status', 500);
    }
  }

  // ============================================
  // STUDENT PORTAL PERSONAL METHODS
  // ============================================

  // Get student's personal fees
  async getMyFees(studentId) {
    try {
      const fees = await studentRepository.getMyFees(studentId);
      const stats = await studentRepository.getMyFeesStats(studentId);
      
      return {
        success: true,
        data: { fees, stats },
      };
    } catch (error) {
      throw new AppError('Failed to fetch fees', 500);
    }
  }

  // Get student's personal attendance
  async getMyAttendance(studentId, year, month) {
    try {
      const attendance = await studentRepository.getMyAttendance(studentId, year, month);
      const stats = await studentRepository.getMyAttendanceStats(studentId, year, month);
      
      return {
        success: true,
        data: { attendance, stats },
      };
    } catch (error) {
      throw new AppError('Failed to fetch attendance', 500);
    }
  }

  // Get student's personal certificates
  async getMyCertificates(studentId) {
    try {
      const certificates = await studentRepository.getMyCertificates(studentId);
      
      return {
        success: true,
        data: certificates,
      };
    } catch (error) {
      throw new AppError('Failed to fetch certificates', 500);
    }
  }

  // Get student's personal projects
  async getMyProjects(studentId) {
    try {
      const projects = await studentRepository.getMyProjects(studentId);
      
      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch projects', 500);
    }
  }

  // Create student's personal project
  async createMyProject(studentId, projectData) {
    try {
      const project = await studentRepository.createMyProject(studentId, projectData);
      
      return {
        success: true,
        data: project,
        message: 'Project submitted successfully',
      };
    } catch (error) {
      throw new AppError('Failed to submit project', 500);
    }
  }
}

module.exports = new StudentService();
