const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class BatchRepository {
  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all batches with pagination and filters
  async getAllBatches(page = 1, limit = 10, search = '', status = '', courseId = '', user = null) {
    const skip = (page - 1) * limit;
    
    const where = {};
    
    // Search across multiple fields
    if (search) {
      where.OR = [
        { batchCode: { contains: search, mode: 'insensitive' } },
        { timing: { contains: search, mode: 'insensitive' } },
        { roomNumber: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ];
    }
    
    // Filter by status
    if (status && status !== 'All') {
      where.status = status;
    }

    // Filter by course
    if (courseId) {
      where.courseId = courseId;
    }

    // Role-based filtering
    if (user) {
      if (user.role === 'TRAINER') {
        let trainerId = user.trainerProfileId;
        if (!trainerId) {
          const trainer = await prisma.trainer.findFirst({ where: { userId: user.id } });
          trainerId = trainer?.id || null;
        }
        if (trainerId) {
          const assignedCount = await prisma.batch.count({ where: { trainerId } });
          if (assignedCount > 0) {
            where.trainerId = trainerId;
          }
        }
      } else if (user.role === 'STUDENT') {
        where.enrollments = {
          some: {
            studentId: user.studentProfileId,
          },
        };
      }
    }
    
    const [batches, total] = await Promise.all([
      prisma.batch.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startDate: 'desc' },
        include: {
          course: {
            select: {
              id: true,
              name: true,
              code: true,
              duration: true,
            },
          },
          trainer: {
            select: {
              id: true,
              fullName: true,
              specialization: true,
              photo: true,
            },
          },
          _count: {
            select: {
              attendances: true,
              enrollments: true,
              assignments: true,
            },
          },
        },
      }),
      prisma.batch.count({ where }),
    ]);
    
    return {
      batches,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get batch by ID with full details
  async getBatchById(id) {
    return prisma.batch.findUnique({
      where: { id },
      include: {
        course: true,
        trainer: true,
        attendances: {
          take: 10,
          orderBy: { date: 'desc' },
          include: {
            student: {
              select: {
                id: true,
                fullName: true,
                studentId: true,
                photo: true,
              },
            },
          },
        },
        enrollments: {
          include: {
            student: {
              select: {
                id: true,
                fullName: true,
                studentId: true,
                email: true,
                phone: true,
                photo: true,
              },
            },
          },
        },
        assignments: {
          orderBy: { dueDate: 'desc' },
          include: {
            trainer: {
              select: {
                id: true,
                fullName: true,
              },
            },
            _count: {
              select: {
                submissions: true,
              },
            },
          },
        },
      },
    });
  }

  // Get batch by batch code
  async getBatchByCode(batchCode) {
    return prisma.batch.findUnique({
      where: { batchCode },
      include: {
        course: true,
        trainer: true,
        _count: {
          select: {
            attendances: true,
            enrollments: true,
            assignments: true,
          },
        },
      },
    });
  }

  // Get active batches
  async getActiveBatches() {
    return prisma.batch.findMany({
      where: { status: 'Active' },
      orderBy: { startDate: 'asc' },
      include: {
        course: {
          select: {
            name: true,
            code: true,
          },
        },
        trainer: {
          select: {
            fullName: true,
            specialization: true,
          },
        },
      },
    });
  }

  // Get batches by course
  async getBatchesByCourse(courseId) {
    return prisma.batch.findMany({
      where: { courseId },
      orderBy: { startDate: 'desc' },
      include: {
        trainer: {
          select: {
            fullName: true,
            specialization: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });
  }

  // Get batches by trainer
  async getBatchesByTrainer(trainerId) {
    let resolvedTrainerId = trainerId;
    const trainer = await prisma.trainer.findFirst({
      where: {
        OR: [
          { id: trainerId },
          { userId: trainerId },
        ],
      },
    });
    if (trainer) {
      resolvedTrainerId = trainer.id;
    }

    return prisma.batch.findMany({
      where: { trainerId: resolvedTrainerId },
      orderBy: { startDate: 'desc' },
      include: {
        course: {
          select: {
            name: true,
            code: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });
  }

  // Get batches by date range
  async getBatchesByDateRange(startDate, endDate) {
    return prisma.batch.findMany({
      where: {
        OR: [
          {
            startDate: {
              gte: new Date(startDate),
              lte: new Date(endDate),
            },
          },
          {
            endDate: {
              gte: new Date(startDate),
              lte: new Date(endDate),
            },
          },
        ],
      },
      orderBy: { startDate: 'asc' },
      include: {
        course: true,
        trainer: true,
      },
    });
  }

  // Get batches with available seats
  async getBatchesWithAvailableSeats() {
    return prisma.batch.findMany({
      where: {
        status: 'Active',
        currentStudents: {
          lt: prisma.batch.fields.maxStudents,
        },
      },
      include: {
        course: {
          select: {
            name: true,
            code: true,
          },
        },
        trainer: {
          select: {
            fullName: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  // Get upcoming batches
  async getUpcomingBatches(days = 30) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return prisma.batch.findMany({
      where: {
        startDate: {
          gte: new Date(),
          lte: futureDate,
        },
        status: 'Active',
      },
      include: {
        course: true,
        trainer: true,
      },
      orderBy: { startDate: 'asc' },
    });
  }

  // Get ongoing batches
  async getOngoingBatches() {
    const today = new Date();

    return prisma.batch.findMany({
      where: {
        status: 'Active',
        startDate: {
          lte: today,
        },
        endDate: {
          gte: today,
        },
      },
      include: {
        course: true,
        trainer: true,
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  // Get completed batches
  async getCompletedBatches() {
    return prisma.batch.findMany({
      where: {
        OR: [
          { status: 'Completed' },
          {
            endDate: {
              lt: new Date(),
            },
          },
        ],
      },
      orderBy: { endDate: 'desc' },
      include: {
        course: true,
        trainer: true,
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new batch
  async createBatch(data) {
    return prisma.batch.create({
      data: {
        ...data,
        status: data.status || 'Active',
        currentStudents: data.currentStudents || 0,
      },
    });
  }

  // Bulk create batches
  async bulkCreateBatches(batchesData) {
    return prisma.batch.createMany({
      data: batchesData.map(batch => ({
        ...batch,
        status: batch.status || 'Active',
        currentStudents: batch.currentStudents || 0,
      })),
      skipDuplicates: true,
    });
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update batch
  async updateBatch(id, data) {
    return prisma.batch.update({
      where: { id },
      data,
    });
  }

  // Update batch status
  async updateBatchStatus(id, status) {
    return prisma.batch.update({
      where: { id },
      data: { status },
    });
  }

  // Update batch trainer
  async updateBatchTrainer(id, trainerId) {
    return prisma.batch.update({
      where: { id },
      data: { trainerId },
    });
  }

  // Increment current students count
  async incrementStudentCount(id, count = 1) {
    return prisma.batch.update({
      where: { id },
      data: {
        currentStudents: {
          increment: count,
        },
      },
    });
  }

  // Decrement current students count
  async decrementStudentCount(id, count = 1) {
    return prisma.batch.update({
      where: { id },
      data: {
        currentStudents: {
          decrement: count,
        },
      },
    });
  }

  // Bulk update batch status
  async bulkUpdateStatus(ids, status) {
    return prisma.batch.updateMany({
      where: {
        id: { in: ids },
      },
      data: { status },
    });
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete batch
  async deleteBatch(id) {
    return prisma.batch.delete({
      where: { id },
    });
  }

  // Bulk delete batches
  async bulkDeleteBatches(ids) {
    return prisma.batch.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  }

  // Soft delete batch (set status to Cancelled)
  async softDeleteBatch(id) {
    return prisma.batch.update({
      where: { id },
      data: { status: 'Cancelled' },
    });
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get batch statistics
  async getBatchStats() {
    const [total, active, completed, cancelled] = await Promise.all([
      prisma.batch.count(),
      prisma.batch.count({ where: { status: 'Active' } }),
      prisma.batch.count({ where: { status: 'Completed' } }),
      prisma.batch.count({ where: { status: 'Cancelled' } }),
    ]);

    const totalStudents = await prisma.batch.aggregate({
      _sum: {
        currentStudents: true,
      },
    });

    return {
      total,
      active,
      completed,
      cancelled,
      totalStudents: totalStudents._sum.currentStudents || 0,
    };
  }

  // Get batches count by course
  async getBatchesByCourseStats() {
    const batches = await prisma.batch.groupBy({
      by: ['courseId'],
      _count: {
        id: true,
      },
      _sum: {
        currentStudents: true,
      },
      where: {
        status: 'Active',
      },
    });

    // Fetch course names
    const courseIds = batches.map(b => b.courseId);
    const courses = await prisma.course.findMany({
      where: { id: { in: courseIds } },
      select: { id: true, name: true, code: true },
    });

    return batches.map(batch => {
      const course = courses.find(c => c.id === batch.courseId);
      return {
        courseId: batch.courseId,
        courseName: course?.name || 'Unknown',
        courseCode: course?.code || 'N/A',
        batchCount: batch._count.id,
        totalStudents: batch._sum.currentStudents || 0,
      };
    });
  }

  // Get enrollment trend for batches
  async getEnrollmentTrend(months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const batches = await prisma.batch.findMany({
      where: {
        startDate: {
          gte: startDate,
        },
      },
      select: {
        startDate: true,
        currentStudents: true,
      },
      orderBy: {
        startDate: 'asc',
      },
    });

    // Group by month
    const trend = {};
    batches.forEach(batch => {
      const date = new Date(batch.startDate);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      trend[key] = (trend[key] || 0) + batch.currentStudents;
    });

    return trend;
  }

  // Get average students per batch
  async getAverageStudentsPerBatch() {
    const result = await prisma.batch.aggregate({
      _avg: {
        currentStudents: true,
      },
      where: {
        status: 'Active',
      },
    });

    return result._avg.currentStudents || 0;
  }

  // Get batch capacity utilization
  async getCapacityUtilization() {
    const batches = await prisma.batch.findMany({
      where: { status: 'Active' },
      select: {
        maxStudents: true,
        currentStudents: true,
      },
    });

    if (batches.length === 0) return 0;

    const totalCapacity = batches.reduce((sum, batch) => sum + batch.maxStudents, 0);
    const totalEnrolled = batches.reduce((sum, batch) => sum + batch.currentStudents, 0);

    return (totalEnrolled / totalCapacity) * 100;
  }

  // Get total batches count
  async getTotalCount() {
    return prisma.batch.count();
  }

  // Get count by status
  async getCountByStatus(status) {
    return prisma.batch.count({
      where: { status },
    });
  }

  // ============================================
  // SEARCH & FILTER
  // ============================================

  // Advanced search with multiple criteria
  async advancedSearch(filters) {
    const { search, status, courseId, trainerId, dateFrom, dateTo, hasAvailableSeats } = filters;
    const where = {};

    // Text search
    if (search) {
      where.OR = [
        { batchCode: { contains: search, mode: 'insensitive' } },
        { timing: { contains: search, mode: 'insensitive' } },
        { roomNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Exact filters
    if (status && status !== 'All') where.status = status;
    if (courseId) where.courseId = courseId;
    if (trainerId) where.trainerId = trainerId;

    // Date range
    if (dateFrom || dateTo) {
      where.startDate = {};
      if (dateFrom) where.startDate.gte = new Date(dateFrom);
      if (dateTo) where.startDate.lte = new Date(dateTo);
    }

    // Available seats filter
    if (hasAvailableSeats) {
      where.currentStudents = {
        lt: prisma.batch.fields.maxStudents,
      };
    }

    return prisma.batch.findMany({
      where,
      orderBy: { startDate: 'desc' },
      include: {
        course: true,
        trainer: true,
      },
    });
  }

  // Check if batch code exists
  async existsByCode(batchCode) {
    const count = await prisma.batch.count({
      where: { batchCode },
    });
    return count > 0;
  }

  // Get next batch code
  async getNextBatchCode() {
    const count = await this.getTotalCount();
    const year = new Date().getFullYear();
    return `BATCH-${year}-${String(count + 1).padStart(3, '0')}`;
  }

  // Check if batch is full
  async isBatchFull(id) {
    const batch = await prisma.batch.findUnique({
      where: { id },
      select: {
        maxStudents: true,
        currentStudents: true,
      },
    });

    if (!batch) return true;
    return batch.currentStudents >= batch.maxStudents;
  }

  // Get available seats in batch
  async getAvailableSeats(id) {
    const batch = await prisma.batch.findUnique({
      where: { id },
      select: {
        maxStudents: true,
        currentStudents: true,
      },
    });

    if (!batch) return 0;
    return batch.maxStudents - batch.currentStudents;
  }
}

module.exports = new BatchRepository();
