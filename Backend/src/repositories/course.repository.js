const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class CourseRepository {
  // Get all courses with pagination and filters
  async getAllCourses(page = 1, limit = 10, search = '', status = '', category = '', user = null, enrolledOnly = false) {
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
      where.isActive = status === 'Active';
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
      } else if (user.role === 'STUDENT' && enrolledOnly) {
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
        projects: true,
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
    const {
      status,
      fees,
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
      ...rest
    } = data;
    
    const createData = { ...rest };
    if (fees !== undefined) {
      createData.price = fees;
    }

    const nestedData = {
      ...createData,
      isActive: status === undefined ? true : status === 'Active',
    };

    if (projects && Array.isArray(projects) && projects.length > 0) {
      nestedData.projects = {
        create: projects.map(p => ({
          title: p.title,
          description: p.description || '',
          technology: p.technology || '',
          status: 'PENDING',
        }))
      };
    } else if (projectTitle) {
      nestedData.projects = {
        create: [
          {
            title: projectTitle,
            description: projectDescription || '',
            technology: projectTechnology || '',
            status: 'PENDING',
          }
        ]
      };
    }

    if (trainerId) {
      nestedData.batches = {
        create: [
          {
            batchCode: `${createData.code || 'CRS'}-01`,
            trainerId: trainerId,
            startDate: batchStartDate ? new Date(batchStartDate) : new Date(),
            endDate: batchEndDate ? new Date(batchEndDate) : new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 months from now
            maxStudents: 30,
            daysOfWeek: batchDaysOfWeek || 'Mon,Wed,Fri',
            timing: batchTiming || '9:00 AM - 12:00 PM',
            roomNumber: batchRoomNumber || 'Sector 62 Noida',
          }
        ]
      };
    }

    return prisma.course.create({
      data: nestedData,
      include: {
        projects: true,
        batches: true,
      }
    });
  }

  // Update a course
  async updateCourse(id, data) {
    const {
      status,
      fees,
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
      ...rest
    } = data;
    
    const updateData = { ...rest };
    if (status !== undefined) {
      updateData.isActive = status === 'Active';
    }
    if (fees !== undefined) {
      updateData.price = fees;
    }

    // If projects are provided, sync them
    if (projects && Array.isArray(projects)) {
      await prisma.project.deleteMany({
        where: { courseId: id }
      });
      if (projects.length > 0) {
        updateData.projects = {
          create: projects.map(p => ({
            title: p.title,
            description: p.description || '',
            technology: p.technology || '',
            status: 'PENDING',
          }))
        };
      }
    }

    return prisma.course.update({
      where: { id },
      data: updateData,
      include: {
        projects: true,
        batches: true,
      }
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
      where: { isActive: true },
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
      prisma.course.count({ where: { isActive: true } }),
      prisma.course.count({ where: { isActive: false } }),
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