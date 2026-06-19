const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class CourseRepository {
  // Get all courses with pagination and filters
  async getAllCourses(page = 1, limit = 10, search = '', status = '', category = '', user = null) {
    const skip = (page - 1) * limit;
    
    const where = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    
    if (status && status !== 'All') {
      where.status = status;
    }

    if (category && category !== 'All') {
      where.category = category;
    }

    // Role-based filtering
    if (user) {
      if (user.role === 'TRAINER') {
        where.batches = {
          some: {
            trainerId: user.trainerProfileId,
          },
        };
      } else if (user.role === 'STUDENT') {
        where.enrollments = {
          some: {
            studentId: user.studentProfileId,
          },
        };
      }
    }
    
    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          batches: {
            select: {
              id: true,
              batchCode: true,
              _count: {
                select: {
                  students: true,
                },
              },
            },
          },
        },
      }),
      prisma.course.count({ where }),
    ]);
    
    return {
      courses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get course by ID
  async getCourseById(id) {
    return prisma.course.findUnique({
      where: { id },
      include: {
        batches: {
          include: {
            trainer: true,
            _count: {
              select: {
                students: true,
              },
            },
          },
        },
      },
    });
  }

  // Get course by code
  async getCourseByCode(code) {
    return prisma.course.findUnique({
      where: { code },
    });
  }

  // Create a new course
  async createCourse(data) {
    return prisma.course.create({
      data: {
        ...data,
        status: data.status || 'Active',
      },
    });
  }

  // Update a course
  async updateCourse(id, data) {
    return prisma.course.update({
      where: { id },
      data,
    });
  }

  // Delete a course
  async deleteCourse(id) {
    return prisma.course.delete({
      where: { id },
    });
  }

  // Soft delete a course (set status to Inactive)
  async softDeleteCourse(id) {
    return prisma.course.update({
      where: { id },
      data: { status: 'Inactive', isActive: false },
    });
  }

  // Get courses for dropdown/select
  async getCoursesForSelect() {
    return prisma.course.findMany({
      where: { status: 'Active' },
      select: {
        id: true,
        name: true,
        code: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  // Get course statistics
  async getCourseStats() {
    const [total, active, inactive] = await Promise.all([
      prisma.course.count(),
      prisma.course.count({ where: { status: 'Active' } }),
      prisma.course.count({ where: { status: 'Inactive' } }),
    ]);

    return { total, active, inactive };
  }

  // Check if course exists by code
  async existsByCode(code, excludeId = null) {
    const where = { code };
    
    if (excludeId) {
      where.id = { not: excludeId };
    }
    
    const count = await prisma.course.count({ where });
    return count > 0;
  }

  // Get courses by trainer
  async getCoursesByTrainer(trainerId) {
    return prisma.course.findMany({
      where: {
        batches: {
          some: {
            trainerId: trainerId,
          },
        },
      },
      include: {
        batches: {
          where: {
            trainerId: trainerId,
          },
          select: {
            id: true,
            batchCode: true,
            _count: {
              select: {
                students: true,
              },
            },
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }
}

module.exports = new CourseRepository();