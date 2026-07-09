const { Op } = require('sequelize');
const { sequelize, Course, Batch, Trainer, Project, Enrollment } = require('../models');

class CourseRepository {
  // Get all courses with pagination and filters
  async getAllCourses(page = 1, limit = 10, search = '', status = '', category = '', user = null, enrolledOnly = false) {
    const offset = (page - 1) * limit;
    
    const where = {};
    const batchWhere = {};
    const enrollmentWhere = {};
    let requireBatchJoin = false;
    let requireEnrollmentJoin = false;
    
    if (search) {
      const searchLike = `%${search}%`;
      where[Op.or] = [
        { name: { [Op.iLike]: searchLike } },
        { code: { [Op.iLike]: searchLike } },
        { description: { [Op.iLike]: searchLike } },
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
        batchWhere.trainerId = user.trainerProfileId;
        requireBatchJoin = true;
      } else if (user.role === 'STUDENT' && enrolledOnly) {
        enrollmentWhere.studentId = user.studentProfileId;
        requireEnrollmentJoin = true;
      }
    }
    
    const include = [
      {
        model: Batch,
        as: 'batches',
        where: requireBatchJoin ? batchWhere : undefined,
        required: requireBatchJoin,
        include: [
          { model: Trainer, as: 'trainer' }
        ],
        attributes: {
          include: [
            [
              sequelize.literal(`(
                SELECT COUNT(*)
                FROM enrollments AS e
                WHERE e.batch_id = "batches".id
              )`),
              'studentsCount'
            ]
          ]
        }
      }
    ];

    if (requireEnrollmentJoin) {
      include.push({
        model: Enrollment,
        as: 'enrollments',
        where: enrollmentWhere,
        required: true,
        attributes: []
      });
    }
    
    const { rows: courses, count: total } = await Course.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include,
      distinct: true
    });
    
    const formattedCourses = courses.map(c => {
      const plain = c.get({ plain: true });
      if (plain.batches) {
        plain.batches = plain.batches.map(b => {
          b._count = { students: parseInt(b.studentsCount || 0, 10) };
          delete b.studentsCount;
          return b;
        });
      }
      return plain;
    });

    return {
      courses: formattedCourses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get course by ID
  async getCourseById(id) {
    const course = await Course.findByPk(id, {
      include: [
        { model: Project, as: 'projects' },
        {
          model: Batch,
          as: 'batches',
          include: [
            { model: Trainer, as: 'trainer' }
          ],
          attributes: {
            include: [
              [
                sequelize.literal(`(
                  SELECT COUNT(*)
                  FROM enrollments AS e
                  WHERE e.batch_id = "batches".id
                )`),
                'studentsCount'
              ]
            ]
          }
        },
      ],
    });

    if (!course) return null;
    const plain = course.get({ plain: true });
    if (plain.batches) {
      plain.batches = plain.batches.map(b => {
        b._count = { students: parseInt(b.studentsCount || 0, 10) };
        delete b.studentsCount;
        return b;
      });
    }
    return plain;
  }

  // Get course by code
  async getCourseByCode(code) {
    const course = await Course.findOne({ where: { code } });
    return course ? course.get({ plain: true }) : null;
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
      nestedData.projects = projects.map(p => ({
        title: p.title,
        description: p.description || '',
        technology: p.technology || '',
        status: 'PENDING',
      }));
    } else if (projectTitle) {
      nestedData.projects = [
        {
          title: projectTitle,
          description: projectDescription || '',
          technology: projectTechnology || '',
          status: 'PENDING',
        }
      ];
    }

    if (trainerId) {
      nestedData.batches = [
        {
          batchCode: `${createData.code || 'CRS'}-01`,
          trainerId: trainerId,
          startDate: batchStartDate ? new Date(batchStartDate) : new Date(),
          endDate: batchEndDate ? new Date(batchEndDate) : new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
          maxStudents: 30,
          daysOfWeek: batchDaysOfWeek || 'Mon,Wed,Fri',
          timing: batchTiming || '9:00 AM - 12:00 PM',
          roomNumber: batchRoomNumber || 'Sector 62 Noida',
        }
      ];
    }

    const course = await Course.create(nestedData, {
      include: [
        { model: Project, as: 'projects' },
        { model: Batch, as: 'batches' }
      ]
    });

    return course.get({ plain: true });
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

    const course = await Course.findByPk(id);
    if (!course) return null;

    // Use transaction for multiple operations
    await sequelize.transaction(async (t) => {
      await course.update(updateData, { transaction: t });

      if (projects && Array.isArray(projects)) {
        await Project.destroy({
          where: { courseId: id },
          transaction: t
        });
        if (projects.length > 0) {
          const newProjects = projects.map(p => ({
            courseId: id,
            title: p.title,
            description: p.description || '',
            technology: p.technology || '',
            status: 'PENDING',
          }));
          await Project.bulkCreate(newProjects, { transaction: t });
        }
      }
    });

    const refreshed = await Course.findByPk(id, {
      include: [
        { model: Project, as: 'projects' },
        { model: Batch, as: 'batches' }
      ]
    });
    return refreshed ? refreshed.get({ plain: true }) : null;
  }

  // Delete a course
  async deleteCourse(id) {
    const course = await Course.findByPk(id);
    if (!course) return null;
    const data = course.get({ plain: true });
    await course.destroy();
    return data;
  }

  // Soft delete a course (set status to Inactive)
  async softDeleteCourse(id) {
    const course = await Course.findByPk(id);
    if (!course) return null;
    const updated = await course.update({ status: 'Inactive', isActive: false });
    return updated.get({ plain: true });
  }

  // Get courses for dropdown/select
  async getCoursesForSelect() {
    const courses = await Course.findAll({
      where: { isActive: true },
      attributes: ['id', 'name', 'code'],
      order: [['name', 'ASC']],
    });
    return courses.map(c => c.get({ plain: true }));
  }

  // Get course statistics
  async getCourseStats() {
    const [total, active, inactive] = await Promise.all([
      Course.count(),
      Course.count({ where: { isActive: true } }),
      Course.count({ where: { isActive: false } }),
    ]);

    return { total, active, inactive };
  }

  // Check if course exists by code
  async existsByCode(code, excludeId = null) {
    const where = { code };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const count = await Course.count({ where });
    return count > 0;
  }

  // Get courses by trainer
  async getCoursesByTrainer(trainerId) {
    const courses = await Course.findAll({
      include: [
        {
          model: Batch,
          as: 'batches',
          where: { trainerId },
          required: true,
          attributes: ['id', 'batchCode'],
          include: [
            {
              model: Enrollment,
              as: 'enrollments',
              attributes: []
            }
          ]
        }
      ],
      order: [['name', 'ASC']],
    });

    // Populate _count structure manually to keep frontend compatibility
    return await Promise.all(courses.map(async (c) => {
      const plain = c.get({ plain: true });
      if (plain.batches) {
        for (let i = 0; i < plain.batches.length; i++) {
          const count = await Enrollment.count({ where: { batchId: plain.batches[i].id } });
          plain.batches[i]._count = { students: count };
        }
      }
      return plain;
    }));
  }
}

module.exports = new CourseRepository();