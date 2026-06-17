const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class ProjectRepository {
  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all projects with pagination and filters
  async getAllProjects(page = 1, limit = 10, search = '', status = '', courseId = '', studentId = '') {
    const skip = (page - 1) * limit;
    
    const where = {};
    
    // Search across multiple fields
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { technology: { contains: search, mode: 'insensitive' } },
        { student: {
          fullName: { contains: search, mode: 'insensitive' }
        }},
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

    // Filter by student
    if (studentId) {
      where.studentId = studentId;
    }
    
    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { submissionDate: 'desc' },
        include: {
          student: {
            select: {
              id: true,
              studentId: true,
              fullName: true,
              email: true,
              phone: true,
              photo: true,
            },
          },
          course: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          evaluations: {
            include: {
              trainer: {
                select: {
                  id: true,
                  fullName: true,
                  specialization: true,
                },
              },
            },
          },
        },
      }),
      prisma.project.count({ where }),
    ]);
    
    return {
      projects,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get project by ID with full details
  async getProjectById(id) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            fullName: true,
            email: true,
            phone: true,
            photo: true,
            college: true,
            course: true,
            batch: true,
          },
        },
        course: true,
        evaluations: {
          include: {
            trainer: {
              select: {
                id: true,
                fullName: true,
                specialization: true,
                photo: true,
              },
            },
          },
          orderBy: { evaluatedAt: 'desc' },
        },
      },
    });
  }

  // Get projects by student
  async getProjectsByStudent(studentId) {
    return prisma.project.findMany({
      where: { studentId },
      orderBy: { submissionDate: 'desc' },
      include: {
        course: {
          select: {
            name: true,
            code: true,
          },
        },
        evaluations: {
          include: {
            trainer: {
              select: {
                fullName: true,
              },
            },
          },
        },
      },
    });
  }

  // Get projects by course
  async getProjectsByCourse(courseId) {
    return prisma.project.findMany({
      where: { courseId },
      orderBy: { submissionDate: 'desc' },
      include: {
        student: {
          select: {
            fullName: true,
            studentId: true,
            photo: true,
          },
        },
        evaluations: true,
      },
    });
  }

  // Get projects by status
  async getProjectsByStatus(status) {
    return prisma.project.findMany({
      where: { status },
      orderBy: { submissionDate: 'desc' },
      include: {
        student: {
          select: {
            fullName: true,
            studentId: true,
          },
        },
        course: {
          select: {
            name: true,
            code: true,
          },
        },
      },
    });
  }

  // Get pending projects (awaiting evaluation)
  async getPendingProjects() {
    return prisma.project.findMany({
      where: {
        OR: [
          { status: 'PENDING' },
          { status: 'IN_PROGRESS' },
        ],
      },
      orderBy: { submissionDate: 'asc' },
      include: {
        student: {
          select: {
            fullName: true,
            studentId: true,
            email: true,
          },
        },
        course: true,
      },
    });
  }

  // Get evaluated projects
  async getEvaluatedProjects() {
    return prisma.project.findMany({
      where: { status: 'EVALUATED' },
      orderBy: { evaluatedAt: 'desc' },
      include: {
        student: {
          select: {
            fullName: true,
            studentId: true,
          },
        },
        evaluations: {
          include: {
            trainer: {
              select: {
                fullName: true,
              },
            },
          },
        },
      },
    });
  }

  // Get projects by date range
  async getProjectsByDateRange(startDate, endDate) {
    return prisma.project.findMany({
      where: {
        submissionDate: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      },
      orderBy: { submissionDate: 'desc' },
      include: {
        student: true,
        course: true,
      },
    });
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new project
  async createProject(data) {
    return prisma.project.create({
      data: {
        ...data,
        submissionDate: data.submissionDate || new Date(),
        status: data.status || 'PENDING',
      },
    });
  }

  // Bulk create projects
  async bulkCreateProjects(projectsData) {
    return prisma.project.createMany({
      data: projectsData.map(project => ({
        ...project,
        submissionDate: project.submissionDate || new Date(),
        status: project.status || 'PENDING',
      })),
      skipDuplicates: true,
    });
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update project
  async updateProject(id, data) {
    return prisma.project.update({
      where: { id },
      data,
    });
  }

  // Update project status
  async updateProjectStatus(id, status) {
    return prisma.project.update({
      where: { id },
      data: { status },
    });
  }

  // Evaluate project (update marks and feedback)
  async evaluateProject(id, marks, feedback, evaluatedBy) {
    return prisma.project.update({
      where: { id },
      data: {
        marks,
        feedback,
        evaluatedBy,
        evaluatedAt: new Date(),
        status: 'EVALUATED',
      },
    });
  }

  // Update project URLs (GitHub, Live)
  async updateProjectUrls(id, githubUrl, liveUrl) {
    return prisma.project.update({
      where: { id },
      data: {
        githubUrl,
        liveUrl,
      },
    });
  }

  // Bulk update project status
  async bulkUpdateStatus(ids, status) {
    return prisma.project.updateMany({
      where: {
        id: { in: ids },
      },
      data: { status },
    });
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete project
  async deleteProject(id) {
    return prisma.project.delete({
      where: { id },
    });
  }

  // Bulk delete projects
  async bulkDeleteProjects(ids) {
    return prisma.project.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get project statistics
  async getProjectStats() {
    const [total, pending, inProgress, completed, evaluated] = await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { status: 'PENDING' } }),
      prisma.project.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.project.count({ where: { status: 'COMPLETED' } }),
      prisma.project.count({ where: { status: 'EVALUATED' } }),
    ]);

    const averageMarks = await prisma.project.aggregate({
      _avg: {
        marks: true,
      },
      where: {
        status: 'EVALUATED',
      },
    });

    return {
      total,
      pending,
      inProgress,
      completed,
      evaluated,
      averageMarks: averageMarks._avg.marks || 0,
    };
  }

  // Get projects count by course
  async getProjectsByCourseStats() {
    const projects = await prisma.project.groupBy({
      by: ['courseId'],
      _count: {
        id: true,
      },
      _avg: {
        marks: true,
      },
      where: {
        courseId: { not: null },
      },
    });

    // Fetch course names
    const courseIds = projects.filter(p => p.courseId).map(p => p.courseId);
    const courses = await prisma.course.findMany({
      where: { id: { in: courseIds } },
      select: { id: true, name: true, code: true },
    });

    return projects.map(project => {
      const course = courses.find(c => c.id === project.courseId);
      return {
        courseId: project.courseId,
        courseName: course?.name || 'N/A',
        courseCode: course?.code || 'N/A',
        projectCount: project._count.id,
        averageMarks: project._avg.marks || 0,
      };
    });
  }

  // Get submission trend
  async getSubmissionTrend(months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const projects = await prisma.project.findMany({
      where: {
        submissionDate: {
          gte: startDate,
        },
      },
      select: {
        submissionDate: true,
        status: true,
      },
      orderBy: {
        submissionDate: 'asc',
      },
    });

    // Group by month
    const trend = {};
    projects.forEach(project => {
      const date = new Date(project.submissionDate);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!trend[key]) {
        trend[key] = { total: 0, pending: 0, evaluated: 0 };
      }
      trend[key].total++;
      if (project.status === 'PENDING' || project.status === 'IN_PROGRESS') {
        trend[key].pending++;
      }
      if (project.status === 'EVALUATED') {
        trend[key].evaluated++;
      }
    });

    return trend;
  }

  // Get average project marks by course
  async getAverageMarksByCourse() {
    const projects = await prisma.project.groupBy({
      by: ['courseId'],
      _avg: {
        marks: true,
      },
      _count: {
        marks: true,
      },
      where: {
        status: 'EVALUATED',
        marks: { not: null },
      },
    });

    const courseIds = projects.filter(p => p.courseId).map(p => p.courseId);
    const courses = await prisma.course.findMany({
      where: { id: { in: courseIds } },
      select: { id: true, name: true, code: true },
    });

    return projects.map(project => {
      const course = courses.find(c => c.id === project.courseId);
      return {
        courseId: project.courseId,
        courseName: course?.name || 'N/A',
        averageMarks: project._avg.marks || 0,
        evaluatedCount: project._count.marks,
      };
    });
  }

  // Get total projects count
  async getTotalCount() {
    return prisma.project.count();
  }

  // Get count by status
  async getCountByStatus(status) {
    return prisma.project.count({
      where: { status },
    });
  }

  // ============================================
  // SEARCH & FILTER
  // ============================================

  // Advanced search with multiple criteria
  async advancedSearch(filters) {
    const { search, status, courseId, studentId, technology, dateFrom, dateTo, evaluated } = filters;
    const where = {};

    // Text search
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { technology: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Exact filters
    if (status && status !== 'All') where.status = status;
    if (courseId) where.courseId = courseId;
    if (studentId) where.studentId = studentId;
    if (technology) {
      where.technology = { contains: technology, mode: 'insensitive' };
    }

    // Date range
    if (dateFrom || dateTo) {
      where.submissionDate = {};
      if (dateFrom) where.submissionDate.gte = new Date(dateFrom);
      if (dateTo) where.submissionDate.lte = new Date(dateTo);
    }

    // Evaluated filter
    if (evaluated === true) {
      where.status = 'EVALUATED';
    } else if (evaluated === false) {
      where.status = { in: ['PENDING', 'IN_PROGRESS', 'COMPLETED'] };
    }

    return prisma.project.findMany({
      where,
      orderBy: { submissionDate: 'desc' },
      include: {
        student: true,
        course: true,
        evaluations: true,
      },
    });
  }

  // Get student project statistics
  async getStudentProjectStats(studentId) {
    const [total, evaluated, pending] = await Promise.all([
      prisma.project.count({ where: { studentId } }),
      prisma.project.count({ where: { studentId, status: 'EVALUATED' } }),
      prisma.project.count({ where: { studentId, status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
    ]);

    const averageMarks = await prisma.project.aggregate({
      _avg: {
        marks: true,
      },
      where: {
        studentId,
        status: 'EVALUATED',
      },
    });

    return {
      total,
      evaluated,
      pending,
      averageMarks: averageMarks._avg.marks || 0,
    };
  }

  // Get top performing students (by project marks)
  async getTopPerformingStudents(limit = 10) {
    const projects = await prisma.project.findMany({
      where: {
        status: 'EVALUATED',
        marks: { not: null },
      },
      select: {
        studentId: true,
        marks: true,
      },
    });

    // Group by student
    const studentMarks = {};
    projects.forEach(project => {
      if (!studentMarks[project.studentId]) {
        studentMarks[project.studentId] = { total: 0, count: 0 };
      }
      studentMarks[project.studentId].total += project.marks;
      studentMarks[project.studentId].count++;
    });

    // Calculate averages
    const leaderboard = Object.entries(studentMarks).map(([studentId, data]) => ({
      studentId,
      averageMarks: data.total / data.count,
      projectCount: data.count,
    }));

    // Sort by average marks
    leaderboard.sort((a, b) => b.averageMarks - a.averageMarks);
    const topStudents = leaderboard.slice(0, limit);

    // Fetch student details
    const studentIds = topStudents.map(s => s.studentId);
    const students = await prisma.student.findMany({
      where: { id: { in: studentIds } },
      select: {
        id: true,
        studentId: true,
        fullName: true,
        photo: true,
        college: true,
      },
    });

    // Merge data
    return topStudents.map(student => {
      const studentDetails = students.find(s => s.id === student.studentId);
      return {
        ...student,
        student: studentDetails,
      };
    });
  }

  // Get projects requiring evaluation
  async getProjectsRequiringEvaluation() {
    return prisma.project.findMany({
      where: {
        OR: [
          { status: 'COMPLETED' },
          {
            AND: [
              { status: 'IN_PROGRESS' },
              { submissionDate: { lt: new Date() } },
            ],
          },
        ],
      },
      orderBy: { submissionDate: 'asc' },
      include: {
        student: {
          select: {
            fullName: true,
            studentId: true,
            email: true,
          },
        },
        course: {
          select: {
            name: true,
            code: true,
          },
        },
      },
    });
  }

  // Check if project exists
  async existsByTitle(title, studentId) {
    const count = await prisma.project.count({
      where: {
        title,
        studentId,
      },
    });
    return count > 0;
  }
}

module.exports = new ProjectRepository();
