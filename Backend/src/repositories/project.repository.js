const { Op } = require('sequelize');
const { Project, Student, Course, Evaluation, Trainer, sequelize } = require('../models');

class ProjectRepository {
  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all projects with pagination and filters
  async getAllProjects(page = 1, limit = 10, search = '', status = '', courseId = '', studentId = '') {
    const offset = (page - 1) * limit;
    const where = {};
    const include = [
      {
        model: Student,
        as: 'student',
        attributes: ['id', 'studentId', 'fullName', 'email', 'phone', 'photo']
      },
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code']
      },
      {
        model: Evaluation,
        as: 'evaluations',
        include: [
          {
            model: Trainer,
            as: 'trainer',
            attributes: ['id', 'fullName', 'specialization']
          }
        ]
      }
    ];

    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { title: { [Op.iLike]: searchLike } },
        { description: { [Op.iLike]: searchLike } },
        { technology: { [Op.iLike]: searchLike } }
      ];
    }

    if (status && status !== 'All') {
      where.status = status;
    }

    if (courseId) {
      where.courseId = courseId;
    }

    if (studentId) {
      where.studentId = studentId;
    }

    const { rows: projects, count: total } = await Project.findAndCountAll({
      where,
      limit,
      offset,
      order: [['submissionDate', 'DESC']],
      include,
      distinct: true
    });

    return {
      projects: projects.map(p => p.get({ plain: true })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get project by ID with full details
  async getProjectById(id) {
    const project = await Project.findByPk(id, {
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'studentId', 'fullName', 'email', 'phone', 'photo', 'college', 'course', 'batch']
        },
        { model: Course, as: 'course' },
        {
          model: Evaluation,
          as: 'evaluations',
          include: [
            {
              model: Trainer,
              as: 'trainer',
              attributes: ['id', 'fullName', 'specialization', 'photo']
            }
          ]
        }
      ],
      order: [[{ model: Evaluation, as: 'evaluations' }, 'evaluatedAt', 'DESC']]
    });
    return project ? project.get({ plain: true }) : null;
  }

  // Get projects by student
  async getProjectsByStudent(studentId) {
    const projects = await Project.findAll({
      where: { studentId },
      order: [['submissionDate', 'DESC']],
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['name', 'code']
        },
        {
          model: Evaluation,
          as: 'evaluations',
          include: [
            {
              model: Trainer,
              as: 'trainer',
              attributes: ['fullName']
            }
          ]
        }
      ]
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // Get projects by course
  async getProjectsByCourse(courseId) {
    const projects = await Project.findAll({
      where: { courseId },
      order: [['submissionDate', 'DESC']],
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['fullName', 'studentId', 'photo']
        },
        { model: Evaluation, as: 'evaluations' }
      ]
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // Get projects by status
  async getProjectsByStatus(status) {
    const projects = await Project.findAll({
      where: { status },
      order: [['submissionDate', 'DESC']],
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['fullName', 'studentId']
        },
        {
          model: Course,
          as: 'course',
          attributes: ['name', 'code']
        }
      ]
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // Get pending projects (awaiting evaluation)
  async getPendingProjects() {
    const projects = await Project.findAll({
      where: {
        status: { [Op.in]: ['PENDING', 'IN_PROGRESS'] }
      },
      order: [['submissionDate', 'ASC']],
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['fullName', 'studentId', 'email']
        },
        { model: Course, as: 'course' }
      ]
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // Get evaluated projects
  async getEvaluatedProjects() {
    const projects = await Project.findAll({
      where: { status: 'EVALUATED' },
      order: [['evaluatedAt', 'DESC']],
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['fullName', 'studentId']
        },
        {
          model: Evaluation,
          as: 'evaluations',
          include: [
            {
              model: Trainer,
              as: 'trainer',
              attributes: ['fullName']
            }
          ]
        }
      ]
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // Get projects by date range
  async getProjectsByDateRange(startDate, endDate) {
    const projects = await Project.findAll({
      where: {
        submissionDate: {
          [Op.gte]: new Date(startDate),
          [Op.lte]: new Date(endDate)
        }
      },
      order: [['submissionDate', 'DESC']],
      include: [
        { model: Student, as: 'student' },
        { model: Course, as: 'course' }
      ]
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new project
  async createProject(data) {
    const project = await Project.create({
      ...data,
      submissionDate: data.submissionDate || new Date(),
      status: data.status || 'PENDING',
    });
    return project.get({ plain: true });
  }

  // Bulk create projects
  async bulkCreateProjects(projectsData) {
    const data = projectsData.map(project => ({
      ...project,
      submissionDate: project.submissionDate || new Date(),
      status: project.status || 'PENDING',
    }));
    return await Project.bulkCreate(data, { ignoreDuplicates: true });
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update project
  async updateProject(id, data) {
    const project = await Project.findByPk(id);
    if (!project) return null;
    const updated = await project.update(data);
    return updated.get({ plain: true });
  }

  // Update project status
  async updateProjectStatus(id, status) {
    const project = await Project.findByPk(id);
    if (!project) return null;
    const updated = await project.update({ status });
    return updated.get({ plain: true });
  }

  // Evaluate project (update marks and feedback)
  async evaluateProject(id, marks, feedback, evaluatedBy) {
    const project = await Project.findByPk(id);
    if (!project) return null;
    const updated = await project.update({
      marks,
      feedback,
      evaluatedBy,
      evaluatedAt: new Date(),
      status: 'EVALUATED',
    });
    return updated.get({ plain: true });
  }

  // Update project URLs (GitHub, Live)
  async updateProjectUrls(id, githubUrl, liveUrl) {
    const project = await Project.findByPk(id);
    if (!project) return null;
    const updated = await project.update({ githubUrl, liveUrl });
    return updated.get({ plain: true });
  }

  // Bulk update project status
  async bulkUpdateStatus(ids, status) {
    const [count] = await Project.update(
      { status },
      { where: { id: { [Op.in]: ids } } }
    );
    return { count };
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete project
  async deleteProject(id) {
    const project = await Project.findByPk(id);
    if (!project) return null;
    const data = project.get({ plain: true });
    await project.destroy();
    return data;
  }

  // Bulk delete projects
  async bulkDeleteProjects(ids) {
    const count = await Project.destroy({
      where: { id: { [Op.in]: ids } }
    });
    return { count };
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get project statistics
  async getProjectStats() {
    const [total, pending, inProgress, completed, evaluated] = await Promise.all([
      Project.count(),
      Project.count({ where: { status: 'PENDING' } }),
      Project.count({ where: { status: 'IN_PROGRESS' } }),
      Project.count({ where: { status: 'COMPLETED' } }),
      Project.count({ where: { status: 'EVALUATED' } }),
    ]);

    const averageResult = await Project.findOne({
      attributes: [[sequelize.fn('AVG', sequelize.col('marks')), 'avgMarks']],
      where: { status: 'EVALUATED', marks: { [Op.ne]: null } },
      raw: true
    });
    const averageMarks = averageResult ? parseFloat(averageResult.avgMarks) || 0 : 0;

    return {
      total,
      pending,
      inProgress,
      completed,
      evaluated,
      averageMarks: averageMarks || 0,
    };
  }

  // Get projects count by course
  async getProjectsByCourseStats() {
    const stats = await Project.findAll({
      attributes: [
        'courseId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'projectCount'],
        [sequelize.fn('AVG', sequelize.col('marks')), 'averageMarks'],
      ],
      where: {
        courseId: { [Op.ne]: null }
      },
      group: ['courseId']
    });

    const courseIds = stats.map(s => s.courseId);
    const courses = await Course.findAll({
      where: { id: { [Op.in]: courseIds } },
      attributes: ['id', 'name', 'code']
    });

    return stats.map(stat => {
      const course = courses.find(c => c.id === stat.courseId);
      return {
        courseId: stat.courseId,
        courseName: course?.name || 'N/A',
        courseCode: course?.code || 'N/A',
        projectCount: parseInt(stat.getDataValue('projectCount') || 0, 10),
        averageMarks: parseFloat(stat.getDataValue('averageMarks') || 0)
      };
    });
  }

  // Get submission trend
  async getSubmissionTrend(months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const projects = await Project.findAll({
      where: {
        submissionDate: { [Op.gte]: startDate }
      },
      attributes: ['submissionDate', 'status'],
      order: [['submissionDate', 'ASC']]
    });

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
    const stats = await Project.findAll({
      attributes: [
        'courseId',
        [sequelize.fn('AVG', sequelize.col('marks')), 'averageMarks'],
        [sequelize.fn('COUNT', sequelize.col('marks')), 'evaluatedCount']
      ],
      where: {
        status: 'EVALUATED',
        marks: { [Op.ne]: null }
      },
      group: ['courseId']
    });

    const courseIds = stats.map(s => s.courseId);
    const courses = await Course.findAll({
      where: { id: { [Op.in]: courseIds } },
      attributes: ['id', 'name', 'code']
    });

    return stats.map(stat => {
      const course = courses.find(c => c.id === stat.courseId);
      return {
        courseId: stat.courseId,
        courseName: course?.name || 'N/A',
        averageMarks: parseFloat(stat.getDataValue('averageMarks') || 0),
        evaluatedCount: parseInt(stat.getDataValue('evaluatedCount') || 0, 10),
      };
    });
  }

  // Get total projects count
  async getTotalCount() {
    return await Project.count();
  }

  // Get count by status
  async getCountByStatus(status) {
    return await Project.count({ where: { status } });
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
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { title: { [Op.iLike]: searchLike } },
        { description: { [Op.iLike]: searchLike } },
        { technology: { [Op.iLike]: searchLike } }
      ];
    }

    // Exact filters
    if (status && status !== 'All') where.status = status;
    if (courseId) where.courseId = courseId;
    if (studentId) where.studentId = studentId;
    if (technology) {
      where.technology = { [Op.iLike]: `%${technology}%` };
    }

    // Date range
    if (dateFrom || dateTo) {
      where.submissionDate = {};
      if (dateFrom) where.submissionDate[Op.gte] = new Date(dateFrom);
      if (dateTo) where.submissionDate[Op.lte] = new Date(dateTo);
    }

    // Evaluated filter
    if (evaluated === true) {
      where.status = 'EVALUATED';
    } else if (evaluated === false) {
      where.status = { [Op.in]: ['PENDING', 'IN_PROGRESS', 'COMPLETED'] };
    }

    const projects = await Project.findAll({
      where,
      order: [['submissionDate', 'DESC']],
      include: [
        { model: Student, as: 'student' },
        { model: Course, as: 'course' },
        { model: Evaluation, as: 'evaluations' }
      ]
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // Get student project statistics
  async getStudentProjectStats(studentId) {
    const [total, evaluated, pending] = await Promise.all([
      Project.count({ where: { studentId } }),
      Project.count({ where: { studentId, status: 'EVALUATED' } }),
      Project.count({ where: { studentId, status: { [Op.in]: ['PENDING', 'IN_PROGRESS'] } } }),
    ]);

    const averageResult = await Project.findOne({
      attributes: [[sequelize.fn('AVG', sequelize.col('marks')), 'avgMarks']],
      where: { studentId, status: 'EVALUATED' },
      raw: true
    });
    const averageMarks = averageResult ? parseFloat(averageResult.avgMarks) || 0 : 0;

    return {
      total,
      evaluated,
      pending,
      averageMarks: averageMarks || 0,
    };
  }

  // Get top performing students (by project marks)
  async getTopPerformingStudents(limit = 10) {
    const projects = await Project.findAll({
      where: {
        status: 'EVALUATED',
        marks: { [Op.ne]: null }
      },
      attributes: ['studentId', 'marks']
    });

    const studentMarks = {};
    projects.forEach(project => {
      if (!studentMarks[project.studentId]) {
        studentMarks[project.studentId] = { total: 0, count: 0 };
      }
      studentMarks[project.studentId].total += project.marks;
      studentMarks[project.studentId].count++;
    });

    const leaderboard = Object.entries(studentMarks).map(([studentId, data]) => ({
      studentId,
      averageMarks: data.total / data.count,
      projectCount: data.count,
    }));

    leaderboard.sort((a, b) => b.averageMarks - a.averageMarks);
    const topStudents = leaderboard.slice(0, limit);

    const studentIds = topStudents.map(s => s.studentId);
    const students = await Student.findAll({
      where: { id: { [Op.in]: studentIds } },
      attributes: ['id', 'studentId', 'fullName', 'photo', 'college']
    });

    return topStudents.map(student => {
      const studentDetails = students.find(s => s.id === student.studentId);
      return {
        ...student,
        student: studentDetails ? studentDetails.get({ plain: true }) : null,
      };
    });
  }

  // Get projects requiring evaluation
  async getProjectsRequiringEvaluation() {
    const projects = await Project.findAll({
      where: {
        [Op.or]: [
          { status: 'COMPLETED' },
          {
            [Op.and]: [
              { status: 'IN_PROGRESS' },
              { submissionDate: { [Op.lt]: new Date() } }
            ]
          }
        ]
      },
      order: [['submissionDate', 'ASC']],
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['fullName', 'studentId', 'email']
        },
        {
          model: Course,
          as: 'course',
          attributes: ['name', 'code']
        }
      ]
    });
    return projects.map(p => p.get({ plain: true }));
  }

  // Check if project exists
  async existsByTitle(title, studentId) {
    const count = await Project.count({
      where: { title, studentId }
    });
    return count > 0;
  }
}

module.exports = new ProjectRepository();
