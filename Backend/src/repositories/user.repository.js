const { User, Student, Trainer, HrProfile } = require('../models');

class UserRepository {
  async create(data) {
    return await User.create(data);
  }

  async findByEmail(email) {
    const user = await User.findOne({
      where: { email },
      include: [
        { model: Student, as: 'student' },
        { model: Trainer, as: 'trainer' },
        { model: HrProfile, as: 'hrProfile' }
      ]
    });
    return user ? user.get({ plain: true }) : null;
  }

  async findById(id) {
    const user = await User.findOne({
      where: { id },
      include: [
        { model: Student, as: 'student' },
        { model: Trainer, as: 'trainer' },
        { model: HrProfile, as: 'hrProfile' }
      ]
    });
    return user ? user.get({ plain: true }) : null;
  }

  async update(id, data) {
    const user = await User.findByPk(id);
    if (!user) return null;
    const updated = await user.update(data);
    return updated.get({ plain: true });
  }

  async updateLastLogin(id) {
    const user = await User.findByPk(id);
    if (!user) return null;
    const updated = await user.update({ lastLogin: new Date() });
    return updated.get({ plain: true });
  }

  // Admin methods
  async findByStatus(status) {
    const users = await User.findAll({
      where: { status },
      order: [['createdAt', 'DESC']]
    });
    return users.map(u => u.get({ plain: true }));
  }

  async findAll() {
    const users = await User.findAll({
      order: [['createdAt', 'DESC']]
    });
    return users.map(u => u.get({ plain: true }));
  }

  async countByStatus() {
    const [pending, approved, rejected] = await Promise.all([
      User.count({ where: { status: 'PENDING' } }),
      User.count({ where: { status: 'APPROVED' } }),
      User.count({ where: { status: 'REJECTED' } }),
    ]);
    return { pending, approved, rejected };
  }
}

module.exports = new UserRepository();
