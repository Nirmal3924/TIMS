const { Op } = require('sequelize');
const { Student, Trainer, Batch, Enrollment, Course } = require('../models');

const globalSearch = async (req, res, next) => {
  try {
    const query = String(req.query.q || '').trim();
    const role = req.user.role;

    if (!query) {
      return res.status(200).json({
        success: true,
        message: 'Empty search query',
        data: { students: [], trainers: [], batches: [], enrollments: [] }
      });
    }

    const searchLike = `%${query}%`;
    let students = [];
    let trainers = [];
    let batches = [];
    let enrollments = [];

    // RBAC logic
    if (role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'HR') {
      // Admin and HR can search across everything
      const [studentsRaw, trainersRaw, batchesRaw, enrollmentsRaw] = await Promise.all([
        Student.findAll({
          where: {
            [Op.or]: [
              { fullName: { [Op.iLike]: searchLike } },
              { email: { [Op.iLike]: searchLike } },
              { course: { [Op.iLike]: searchLike } }
            ]
          },
          limit: 10
        }),
        Trainer.findAll({
          where: {
            [Op.or]: [
              { fullName: { [Op.iLike]: searchLike } },
              { email: { [Op.iLike]: searchLike } },
              { specialization: { [Op.iLike]: searchLike } }
            ]
          },
          limit: 10
        }),
        Batch.findAll({
          where: {
            [Op.or]: [
              { name: { [Op.iLike]: searchLike } },
              { batchCode: { [Op.iLike]: searchLike } }
            ]
          },
          limit: 10
        }),
        Enrollment.findAll({
          where: {
            status: { [Op.iLike]: searchLike }
          },
          include: [
            { model: Student, as: 'student', required: false },
            { model: Course, as: 'course', required: false }
          ],
          limit: 10
        })
      ]);

      students = studentsRaw.map(s => s.get({ plain: true }));
      trainers = trainersRaw.map(t => t.get({ plain: true }));
      batches = batchesRaw.map(b => b.get({ plain: true }));
      enrollments = enrollmentsRaw.map(e => e.get({ plain: true }));
    } else if (role === 'TRAINER') {
      // Trainers can only search batches they teach and students in their batches
      const trainerProfileId = req.user.trainerProfileId;

      const batchesRaw = await Batch.findAll({
        where: {
          trainerId: trainerProfileId,
          [Op.or]: [
            { name: { [Op.iLike]: searchLike } },
            { batchCode: { [Op.iLike]: searchLike } }
          ]
        },
        limit: 10
      });

      batches = batchesRaw.map(b => b.get({ plain: true }));

      const studentsRaw = await Student.findAll({
        where: {
          batch: { [Op.in]: batches.map(b => b.name) }, // Match student batches
          [Op.or]: [
            { fullName: { [Op.iLike]: searchLike } },
            { email: { [Op.iLike]: searchLike } }
          ]
        },
        limit: 10
      });

      students = studentsRaw.map(s => s.get({ plain: true }));
    } else if (role === 'STUDENT') {
      // Students can only see their own profile
      const studentProfileId = req.user.studentProfileId;
      const self = await Student.findByPk(studentProfileId);

      if (self && (self.fullName.toLowerCase().includes(query.toLowerCase()) || self.email.toLowerCase().includes(query.toLowerCase()))) {
        students = [self.get({ plain: true })];
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Global search completed successfully',
      data: {
        students,
        trainers,
        batches,
        enrollments
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  globalSearch
};
