const { Op } = require('sequelize');
const { sequelize, Message, Conversation, Notification } = require('../models');

class CommunicationRepository {
  // ============================================
  // MESSAGE QUERIES
  // ============================================

  async createMessage(data) {
    const msg = await Message.create(data);
    return msg.get({ plain: true });
  }

  async findMessageById(id) {
    const msg = await Message.findByPk(id);
    return msg ? msg.get({ plain: true }) : null;
  }

  async findMessages(filters = {}) {
    const { senderId, receiverId, batchId, courseId, type, isBroadcast, isScheduled, limit = 50, page = 1 } = filters;
    const offset = (page - 1) * limit;
    const where = {};

    if (senderId) where.senderId = senderId;
    if (receiverId) where.receiverId = receiverId;
    if (batchId) where.batchId = batchId;
    if (courseId) where.courseId = courseId;
    if (type) where.type = type;
    if (isBroadcast !== undefined) where.isBroadcast = isBroadcast;

    if (isScheduled === true) {
      where.scheduledAt = { [Op.gte]: new Date() };
    } else if (isScheduled === false) {
      where[Op.or] = [
        { scheduledAt: null },
        { scheduledAt: { [Op.lte]: new Date() } }
      ];
    }

    const { rows: messages, count: total } = await Message.findAndCountAll({
      where,
      limit,
      offset,
      order: [['sentAt', 'DESC']],
    });

    return {
      messages: messages.map(m => m.get({ plain: true })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateMessage(id, data) {
    const msg = await Message.findByPk(id);
    if (!msg) return null;
    const updated = await msg.update(data);
    return updated.get({ plain: true });
  }

  // ============================================
  // CONVERSATION (CHAT) QUERIES
  // ============================================

  async createConversation(participants) {
    const convo = await Conversation.create({ participants });
    return convo.get({ plain: true });
  }

  async findConversationById(id) {
    const convo = await Conversation.findByPk(id);
    return convo ? convo.get({ plain: true }) : null;
  }

  async findConversationByParticipants(participants) {
    const convo = await Conversation.findOne({
      where: {
        participants: { [Op.contains]: participants }
      }
    });
    return convo ? convo.get({ plain: true }) : null;
  }

  async findConversationsForUser(userId) {
    const convos = await Conversation.findAll({
      where: {
        participants: { [Op.contains]: [userId] }
      },
      order: [['updatedAt', 'DESC']]
    });
    return convos.map(c => c.get({ plain: true }));
  }

  async findMessagesInConversation(userId1, userId2, limit = 50) {
    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
        isBroadcast: false,
      },
      order: [['sentAt', 'ASC']],
      limit,
    });
    return messages.map(m => m.get({ plain: true }));
  }

  // ============================================
  // NOTIFICATION QUERIES
  // ============================================

  async createNotification(data) {
    const notif = await Notification.create(data);
    return notif.get({ plain: true });
  }

  async findNotificationsForUser(userId) {
    const notifs = await Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: 50,
    });
    return notifs.map(n => n.get({ plain: true }));
  }

  async markNotificationRead(id) {
    const notif = await Notification.findByPk(id);
    if (!notif) return null;
    const updated = await notif.update({ isRead: true });
    return updated.get({ plain: true });
  }

  async deleteNotification(id) {
    const notif = await Notification.findByPk(id);
    if (!notif) return null;
    const data = notif.get({ plain: true });
    await notif.destroy();
    return data;
  }

  // ============================================
  // STATS
  // ============================================

  async getStats(userId) {
    const [totalSent, totalBroadcasts, activeChats, unreadNotifications] = await Promise.all([
      Message.count({ where: { senderId: userId } }),
      Message.count({ where: { senderId: userId, isBroadcast: true } }),
      Conversation.count({
        where: {
          participants: { [Op.contains]: [userId] }
        }
      }),
      Notification.count({ where: { userId, isRead: false } }),
    ]);

    return {
      totalSent,
      totalBroadcasts,
      activeChats,
      unreadNotifications,
    };
  }
}

module.exports = new CommunicationRepository();
