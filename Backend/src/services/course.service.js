const courseRepository = require('../repositories/course.repository');
const AppError = require('../utils/AppError');

class CourseService {
  // Get all courses with pagination and filters
  async getAllCourses(page, limit, search, status, category, user, enrolledOnly = false) {
    try {
      const result = await courseRepository.getAllCourses(
        parseInt(page),
        parseInt(limit),
        search,
        status,
        category,
        user,
        enrolledOnly
      );
      
      const mappedCourses = result.courses.map(course => ({
        ...course,
        fees: course.price,
        status: course.isActive ? 'Active' : 'Inactive'
      }));
      
      return {
        success: true,
        data: mappedCourses,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch courses', 500);
    }
  }

  // Get course by ID
  async getCourseById(id) {
    try {
      const course = await courseRepository.getCourseById(id);
      
      if (!course) {
        throw new AppError('Course not found', 404);
      }
      
      return {
        success: true,
        data: {
          ...course,
          fees: course.price,
          status: course.isActive ? 'Active' : 'Inactive'
        },
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch course', 500);
    }
  }

  // Create a new course
  async createCourse(courseData) {
    try {
      // Check if course code already exists
      const existsByCode = await courseRepository.existsByCode(courseData.code);
      
      if (existsByCode) {
        throw new AppError('Course with this code already exists', 400);
      }

      const course = await courseRepository.createCourse(courseData);
      
      return {
        success: true,
        data: {
          ...course,
          fees: course.price,
          status: course.isActive ? 'Active' : 'Inactive'
        },
        message: 'Course created successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create course', 500);
    }
  }

  // Update a course
  async updateCourse(id, updateData) {
    try {
      // Check if course exists
      const existingCourse = await courseRepository.getCourseById(id);
      
      if (!existingCourse) {
        throw new AppError('Course not found', 404);
      }

      // Check if course code is unique (if being updated)
      if (updateData.code && updateData.code !== existingCourse.code) {
        const existsByCode = await courseRepository.existsByCode(updateData.code, id);
        
        if (existsByCode) {
          throw new AppError('Course with this code already exists', 400);
        }
      }

      const course = await courseRepository.updateCourse(id, updateData);
      
      return {
        success: true,
        data: {
          ...course,
          fees: course.price,
          status: course.isActive ? 'Active' : 'Inactive'
        },
        message: 'Course updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update course', 500);
    }
  }

  // Delete a course
  async deleteCourse(id) {
    try {
      // Check if course exists
      const existingCourse = await courseRepository.getCourseById(id);
      
      if (!existingCourse) {
        throw new AppError('Course not found', 404);
      }

      await courseRepository.deleteCourse(id);
      
      return {
        success: true,
        message: 'Course deleted successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete course', 500);
    }
  }

  // Soft delete a course
  async softDeleteCourse(id) {
    try {
      // Check if course exists
      const existingCourse = await courseRepository.getCourseById(id);
      
      if (!existingCourse) {
        throw new AppError('Course not found', 404);
      }

      const course = await courseRepository.softDeleteCourse(id);
      
      return {
        success: true,
        data: {
          ...course,
          fees: course.price,
          status: course.isActive ? 'Active' : 'Inactive'
        },
        message: 'Course deactivated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to deactivate course', 500);
    }
  }

  // Get courses for dropdown/select
  async getCoursesForSelect() {
    try {
      const courses = await courseRepository.getCoursesForSelect();
      
      return {
        success: true,
        data: courses,
      };
    } catch (error) {
      throw new AppError('Failed to fetch courses', 500);
    }
  }

  // Get course statistics
  async getCourseStats() {
    try {
      const stats = await courseRepository.getCourseStats();
      
      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      throw new AppError('Failed to fetch course statistics', 500);
    }
  }

  // Get courses by trainer
  async getCoursesByTrainer(trainerId) {
    try {
      const courses = await courseRepository.getCoursesByTrainer(trainerId);
      
      return {
        success: true,
        data: courses,
      };
    } catch (error) {
      throw new AppError('Failed to fetch courses', 500);
    }
  }
}

module.exports = new CourseService();