const { getPrisma } = require('../config/db');
const prisma = getPrisma();

class CommunicationRepository {
  // ============================================
  // MESSAGE QUERIES
  // ============================================

  async createMessage(data) {
    return prisma.message.create({
      data,
    });
  }

  async findMessageById(id) {
    return prisma.message.findUnique({
      where: { id },
    });
  }

  async findMessages(filters = {}) {
    const { senderId, receiverId, batchId, courseId, type, isBroadcast, isScheduled, limit = 50, page = 1 } = filters;
    const where = {};

    if (senderId) where.senderId = senderId;
    if (receiverId) where.receiverId = receiverId;
    if (batchId) where.batchId = batchId;
    if (courseId) where.courseId = courseId;
    if (type) where.type = type;
    if (isBroadcast !== undefined) where.isBroadcast = isBroadcast;

    if (isScheduled === true) {
      where.scheduledAt = { gte: new Date() };
    } else if (isScheduled === false) {
      where.OR = [
        { scheduledAt: null },
        { scheduledAt: { lte: new Date() } }
      ];
    }

    const total = await prisma.message.count({ where });
    const messages = await prisma.message.findMany({
      where,
      orderBy: { sentAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      messages,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateMessage(id, data) {
    return prisma.message.update({
      where: { id },
      data,
    });
  }

  // ============================================
  // CONVERSATION (CHAT) QUERIES
  // ============================================

  async createConversation(participants) {
    return prisma.conversation.create({
      data: {
        participants,
      },
    });
  }

  async findConversationById(id) {
    return prisma.conversation.findUnique({
      where: { id },
    });
  }

  async findConversationByParticipants(participants) {
    // Looks for a conversation containing precisely these participants
    return prisma.conversation.findFirst({
      where: {
        participants: {
          hasEvery: participants,
        },
      },
    });
  }

  async findConversationsForUser(userId) {
    return prisma.conversation.findMany({
      where: {
        participants: {
          has: userId,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findMessagesInConversation(userId1, userId2, limit = 50) {
    return prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
        isBroadcast: false,
      },
      orderBy: { sentAt: 'asc' },
      take: limit,
    });
  }

  // ============================================
  // NOTIFICATION QUERIES
  // ============================================

  async createNotification(data) {
    return prisma.notification.create({
      data,
    });
  }

  async findNotificationsForUser(userId) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markNotificationRead(id) {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async deleteNotification(id) {
    return prisma.notification.delete({
      where: { id },
    });
  }

  // ============================================
  // STATS
  // ============================================

  async getStats(userId) {
    const [totalSent, totalBroadcasts, activeChats, unreadNotifications] = await Promise.all([
      prisma.message.count({ where: { senderId: userId } }),
      prisma.message.count({ where: { senderId: userId, isBroadcast: true } }),
      prisma.conversation.count({ where: { participants: { has: userId } } }),
      prisma.notification.count({ where: { userId, isRead: false } }),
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
