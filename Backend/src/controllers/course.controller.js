const courseService = require('../services/course.service');
const AppError = require('../utils/AppError');

class CourseController {
  // GET /api/v1/courses - Get all courses
  async getAllCourses(req, res, next) {
    try {
      const { page = 1, limit = 10, search = '', status = '' } = req.query;
      
      const result = await courseService.getAllCourses(page, limit, search, status);
      
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/courses/stats - Get course statistics
  async getCourseStats(req, res, next) {
    try {
      const result = await courseService.getCourseStats();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/courses/select - Get courses for dropdown/select
  async getCoursesForSelect(req, res, next) {
    try {
      const result = await courseService.getCoursesForSelect();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/courses/trainer/:trainerId - Get courses by trainer
  async getCoursesByTrainer(req, res, next) {
    try {
      const { trainerId } = req.params;
      const result = await courseService.getCoursesByTrainer(trainerId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/courses/:id - Get course by ID
  async getCourseById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await courseService.getCourseById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/courses - Create new course
  async createCourse(req, res, next) {
    try {
      const {
        name,
        code,
        description,
        duration,
        fees,
        price,
        status,
        syllabus,
        prerequisites,
        imageUrl,
        technologies,
        modules,
        learningOutcomes,
        trainerId,
        projectTitle,
        projectDescription,
        projectTechnology,
        projects,
        batchStartDate,
        batchEndDate,
        batchTiming,
        batchDaysOfWeek,
        batchRoomNumber,
      } = req.body;
      
      // Validate required fields
      if (!name || !code) {
        throw new AppError('Name and code are required', 400);
      }

      const courseData = {
        name,
        code,
        description,
        duration,
        fees: fees !== undefined ? fees : price,
        status,
        syllabus,
        prerequisites,
        imageUrl,
        technologies,
        modules,
        learningOutcomes,
        trainerId,
        projectTitle,
        projectDescription,
        projectTechnology,
        projects,
        batchStartDate,
        batchEndDate,
        batchTiming,
        batchDaysOfWeek,
        batchRoomNumber,
      };

      const result = await courseService.createCourse(courseData);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/v1/courses/:id - Update course completely
  async updateCourse(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      // Remove fields that shouldn't be updated directly
      delete updateData.id;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      const result = await courseService.updateCourse(id, updateData);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/courses/:id - Update course partially
  async updateCoursePartial(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      // Remove fields that shouldn't be updated directly
      delete updateData.id;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      const result = await courseService.updateCourse(id, updateData);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/v1/courses/:id - Delete course (hard delete)
  async deleteCourse(req, res, next) {
    try {
      const { id } = req.params;
      const result = await courseService.deleteCourse(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/v1/courses/:id/soft - Soft delete course
  async softDeleteCourse(req, res, next) {
    try {
      const { id } = req.params;
      const result = await courseService.softDeleteCourse(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CourseController();