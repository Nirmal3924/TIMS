const courseService = require('../services/course.service');
const AppError = require('../utils/AppError');
const { getPrisma } = require('../config/db');
const { createCourseSchema, updateCourseSchema, courseQuerySchema } = require('../validations/course.validation');

class CourseController {
  // GET /api/v1/courses - Get all courses
  async getAllCourses(req, res, next) {
    try {
      const parsedQuery = courseQuerySchema.parse(req.query);
      const { page, limit, search, status, category } = parsedQuery;
      
      const result = await courseService.getAllCourses(page, limit, search, status, category, req.user);
      
      res.status(200).json(result);
    } catch (error) {
      if (error.name === 'ZodError') {
        const firstError = error.errors[0]?.message || 'Invalid request query parameters';
        return next(new AppError(firstError, 400));
      }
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
      
      // Role protection enforcement
      if (req.user && result?.data) {
        if (req.user.role === 'TRAINER') {
          const isAssigned = result.data.batches?.some(batch => batch.trainerId === req.user.trainerProfileId);
          if (!isAssigned) {
            throw new AppError('You do not have permission to view this course.', 403);
          }
        } else if (req.user.role === 'STUDENT') {
          const prisma = getPrisma();
          const enrollment = await prisma.enrollment.findFirst({
            where: {
              studentId: req.user.studentProfileId,
              courseId: id
            }
          });
          if (!enrollment) {
            throw new AppError('You do not have permission to view this course.', 403);
          }
        }
      }

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/courses - Create new course
  async createCourse(req, res, next) {
    try {
      const parsedBody = createCourseSchema.parse(req.body);
      
      const courseData = {
        name: parsedBody.name,
        code: parsedBody.code,
        description: parsedBody.description,
        duration: parsedBody.duration,
        fees: parsedBody.fees,
        category: parsedBody.category,
        status: parsedBody.status,
        syllabus: parsedBody.syllabus,
        prerequisites: parsedBody.prerequisites,
        imageUrl: parsedBody.imageUrl,
        technologies: parsedBody.technologies,
        modules: parsedBody.modules,
        learningOutcomes: parsedBody.learningOutcomes,
        trainerId: parsedBody.trainerId,
        projectTitle: parsedBody.projectTitle,
        projectDescription: parsedBody.projectDescription,
        projectTechnology: parsedBody.projectTechnology,
        projects: parsedBody.projects,
        batchStartDate: parsedBody.batchStartDate,
        batchEndDate: parsedBody.batchEndDate,
        batchTiming: parsedBody.batchTiming,
        batchDaysOfWeek: parsedBody.batchDaysOfWeek,
        batchRoomNumber: parsedBody.batchRoomNumber,
      };

      const result = await courseService.createCourse(courseData);
      res.status(201).json(result);
    } catch (error) {
      if (error.name === 'ZodError') {
        const firstError = error.errors[0]?.message || 'Validation failed';
        return next(new AppError(firstError, 400));
      }
      next(error);
    }
  }

  // PUT /api/v1/courses/:id - Update course completely
  async updateCourse(req, res, next) {
    try {
      const { id } = req.params;
      const parsedBody = updateCourseSchema.parse(req.body);
      
      const updateData = {
        name: parsedBody.name,
        code: parsedBody.code,
        description: parsedBody.description,
        duration: parsedBody.duration,
        fees: parsedBody.fees,
        price: parsedBody.fees, // Keep price aligned in DB
        category: parsedBody.category,
        status: parsedBody.status,
      };
      
      // Clean undefined fields
      Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

      const result = await courseService.updateCourse(id, updateData);
      res.status(200).json(result);
    } catch (error) {
      if (error.name === 'ZodError') {
        const firstError = error.errors[0]?.message || 'Validation failed';
        return next(new AppError(firstError, 400));
      }
      next(error);
    }
  }

  // PATCH /api/v1/courses/:id - Update course partially
  async updateCoursePartial(req, res, next) {
    try {
      const { id } = req.params;
      const parsedBody = updateCourseSchema.parse(req.body);
      
      const updateData = {
        name: parsedBody.name,
        code: parsedBody.code,
        description: parsedBody.description,
        duration: parsedBody.duration,
        fees: parsedBody.fees,
        price: parsedBody.fees, // Keep price aligned in DB
        category: parsedBody.category,
        status: parsedBody.status,
      };

      // Clean undefined fields
      Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

      const result = await courseService.updateCourse(id, updateData);
      res.status(200).json(result);
    } catch (error) {
      if (error.name === 'ZodError') {
        const firstError = error.errors[0]?.message || 'Validation failed';
        return next(new AppError(firstError, 400));
      }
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