const { Op } = require('sequelize');
const communicationRepository = require('../repositories/communication.repository');
const AppError = require('../utils/AppError');
const { Conversation, Message, Student, Trainer, Batch, Enrollment, User } = require('../models');

class CommunicationService {
  async sendMessage(data, sender) {
    const isScheduled = data.scheduledAt && new Date(data.scheduledAt) > new Date();

    const messageData = {
      senderId: sender.id,
      receiverId: data.receiverId || null,
      batchId: data.batchId || null,
      courseId: data.courseId || null,
      type: data.type,
      title: data.title || null,
      content: data.content,
      isBroadcast: data.isBroadcast || false,
      scheduledAt: data.scheduledAt || null,
      status: isScheduled ? 'PENDING' : 'SENT',
      attachmentUrl: data.attachmentUrl || null,
    };

    const message = await communicationRepository.createMessage(messageData);

    // If immediate direct message, find/create conversation and create notification
    if (!isScheduled && data.receiverId) {
      // Find or create conversation
      const participants = [sender.id, data.receiverId].sort();
      let conversation = await communicationRepository.findConversationByParticipants(participants);
      if (!conversation) {
        conversation = await communicationRepository.createConversation(participants);
      }

      const convoRecord = await Conversation.findByPk(conversation.id);
      if (convoRecord) {
        await convoRecord.update({
          lastMessage: data.content,
          updatedAt: new Date(),
        });
      }

      // Create notification for receiver
      await communicationRepository.createNotification({
        userId: data.receiverId,
        title: `New Message from ${sender.name || sender.email}`,
        message: data.content.slice(0, 100),
        type: 'chat',
        link: `/student/messages`, // or trainer/messages depending on role
        metadata: JSON.stringify({ conversationId: conversation.id, senderId: sender.id }),
      });
    }

    return {
      success: true,
      data: message,
      message: isScheduled ? 'Message scheduled successfully' : 'Message sent successfully',
    };
  }

  async sendBroadcast(data, sender) {
    const isScheduled = data.scheduledAt && new Date(data.scheduledAt) > new Date();

    // Determine target user accounts
    let targetUserIds = [];

    if (data.targetType === 'ALL_STUDENTS') {
      const students = await Student.findAll({ attributes: ['userId'] });
      targetUserIds = students.map((s) => s.userId).filter(Boolean);
    } else if (data.targetType === 'ALL_TRAINERS') {
      const trainers = await Trainer.findAll({ attributes: ['userId'] });
      targetUserIds = trainers.map((t) => t.userId).filter(Boolean);
    } else if (data.targetType === 'BATCH' && data.targetId) {
      // Find students in this batch
      const batchRecord = await Batch.findByPk(data.targetId, {
        attributes: ['batchCode']
      });
      if (batchRecord) {
        const students = await Student.findAll({
          where: { batch: batchRecord.batchCode },
          attributes: ['userId']
        });
        targetUserIds = students.map((s) => s.userId).filter(Boolean);
      }
    } else if (data.targetType === 'COURSE' && data.targetId) {
      // Find students in this course
      const enrollments = await Enrollment.findAll({
        where: { courseId: data.targetId },
        include: [{ model: Student, as: 'student', attributes: ['userId'] }]
      });
      targetUserIds = enrollments.map((e) => e.student?.userId).filter(Boolean);
    }

    const messageData = {
      senderId: sender.id,
      type: data.type || 'announcement',
      title: data.title,
      content: data.content,
      isBroadcast: true,
      batchId: data.targetType === 'BATCH' ? data.targetId : null,
      courseId: data.targetType === 'COURSE' ? data.targetId : null,
      scheduledAt: data.scheduledAt || null,
      status: isScheduled ? 'PENDING' : 'SENT',
      attachmentUrl: data.attachmentUrl || null,
    };

    const message = await communicationRepository.createMessage(messageData);

    // Create notifications for all targets if immediate
    if (!isScheduled && targetUserIds.length > 0) {
      await Promise.all(
        targetUserIds.map(async (userId) => {
          try {
            await communicationRepository.createNotification({
              userId,
              title: data.title,
              message: data.content.slice(0, 100),
              type: data.type || 'announcement',
              link: '/notifications',
            });
          } catch (err) {
            console.error(`Failed to trigger broadcast notification for user ${userId}:`, err);
          }
        })
      );
    }

    return {
      success: true,
      data: message,
      message: isScheduled ? 'Broadcast scheduled successfully' : 'Broadcast sent successfully',
    };
  }

  async getConversations(userId) {
    const conversations = await communicationRepository.findConversationsForUser(userId);

    const detailedConversations = await Promise.all(
      conversations.map(async (c) => {
        // Find other participant's profile details
        const otherUserId = c.participants.find((id) => id !== userId);
        let userDetails = { name: 'Unknown User', avatar: null, role: 'USER', email: '' };

        if (otherUserId) {
          const user = await User.findByPk(otherUserId, {
            attributes: ['name', 'avatar', 'role', 'email']
          });
          if (user) {
            userDetails = user.get({ plain: true });
          }
        }

        return {
          id: c.id,
          lastMessage: c.lastMessage,
          updatedAt: c.updatedAt,
          otherUser: {
            id: otherUserId,
            ...userDetails,
          },
        };
      })
    );

    return {
      success: true,
      data: detailedConversations,
    };
  }

  async getChatHistory(userId, otherUserId) {
    const messages = await communicationRepository.findMessagesInConversation(userId, otherUserId);

    // Mark incoming messages as read
    await Message.update(
      {
        status: 'READ',
        readAt: new Date(),
      },
      {
        where: {
          senderId: otherUserId,
          receiverId: userId,
          status: 'SENT',
        }
      }
    );

    return {
      success: true,
      data: messages,
    };
  }

  async getNotifications(userId) {
    const notifications = await communicationRepository.findNotificationsForUser(userId);
    return {
      success: true,
      data: notifications,
    };
  }

  async markNotificationRead(id) {
    const notification = await communicationRepository.markNotificationRead(id);
    return {
      success: true,
      data: notification,
    };
  }

  async deleteNotification(id) {
    await communicationRepository.deleteNotification(id);
    return {
      success: true,
      message: 'Notification removed successfully',
    };
  }

  async getStats(userId) {
    const stats = await communicationRepository.getStats(userId);
    return {
      success: true,
      data: stats,
    };
  }

  async processScheduledMessages() {
    const now = new Date();

    const pendingMessages = await Message.findAll({
      where: {
        status: 'PENDING',
        scheduledAt: { [Op.lte]: now },
      },
    });

    if (pendingMessages.length === 0) return;

    await Promise.all(
      pendingMessages.map(async (msg) => {
        try {
          await msg.update({ status: 'SENT', sentAt: now });

          // Deliver notifications if direct message
          if (msg.receiverId && !msg.isBroadcast) {
            const participants = [msg.senderId, msg.receiverId].sort();
            let conversation = await communicationRepository.findConversationByParticipants(participants);
            if (!conversation) {
              conversation = await communicationRepository.createConversation(participants);
            }

            const convoRecord = await Conversation.findByPk(conversation.id);
            if (convoRecord) {
              await convoRecord.update({
                lastMessage: msg.content,
                updatedAt: now,
              });
            }

            await communicationRepository.createNotification({
              userId: msg.receiverId,
              title: 'Scheduled Message Delivered',
              message: msg.content.slice(0, 100),
              type: msg.type,
              link: `/notifications`,
            });
          }
        } catch (err) {
          console.error(`Failed to process scheduled message ${msg.id}:`, err);
        }
      })
    );
  }

  async getAnnouncements(filters) {
    const { batchId, page, limit, user } = filters;
    const searchFilters = {
      type: 'announcement',
      page,
      limit
    };

    // If user is a trainer, show announcements they sent
    if (user.role === 'TRAINER') {
      searchFilters.senderId = user.id;
    }
    
    // If user is a student, filter announcements for their batch
    if (user.role === 'STUDENT') {
      const studentProfile = await Student.findOne({ where: { userId: user.id } });
      if (studentProfile && studentProfile.batch) {
        const studentBatch = await Batch.findOne({
          where: {
            [Op.or]: [
              { batchCode: studentProfile.batch },
              { id: studentProfile.batch }
            ]
          }
        });
        if (studentBatch) {
          searchFilters.batchId = studentBatch.id;
        }
      }
    }

    // Explicit batchId override (e.g. trainer filtering by batch)
    if (batchId) {
      searchFilters.batchId = batchId;
    }

    const result = await communicationRepository.findMessages(searchFilters);
    return {
      success: true,
      data: result.messages,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages
      }
    };
  }

  async searchUsers(query, user) {
    const role = user.role;
    const cleanQuery = String(query || '').trim();

    if (!cleanQuery) {
      return { success: true, data: [] };
    }

    const searchLike = `%${cleanQuery}%`;
    let users = [];

    if (role === 'ADMIN' || role === 'HR') {
      users = await User.findAll({
        where: {
          [Op.or]: [
            { name: { [Op.iLike]: searchLike } },
            { email: { [Op.iLike]: searchLike } },
          ],
        },
        attributes: ['id', 'name', 'email', 'role', 'avatar'],
        limit: 30,
      });
    } else if (role === 'TRAINER') {
      const trainer = await Trainer.findOne({
        where: { userId: user.id }
      });
      let studentUserIds = [];
      if (trainer) {
        const trainerBatches = await Batch.findAll({
          where: { trainerId: trainer.id }
        });
        const batchCodes = trainerBatches.map(b => b.batchCode);
        const batchStudents = await Student.findAll({
          where: {
            batch: { [Op.in]: batchCodes }
          }
        });
        studentUserIds = batchStudents.map(s => s.userId).filter(Boolean);
      }

      users = await User.findAll({
        where: {
          [Op.and]: [
            {
              [Op.or]: [
                { name: { [Op.iLike]: searchLike } },
                { email: { [Op.iLike]: searchLike } },
              ]
            },
            {
              [Op.or]: [
                { role: { [Op.in]: ['HR', 'ADMIN'] } },
                { id: { [Op.in]: studentUserIds } }
              ]
            }
          ]
        },
        attributes: ['id', 'name', 'email', 'role', 'avatar'],
        limit: 30,
      });
    } else if (role === 'STUDENT') {
      const student = await Student.findOne({
        where: { userId: user.id }
      });
      const batchCode = student ? student.batch : null;

      let trainerUserIds = [];
      if (batchCode) {
        const batchRecord = await Batch.findOne({
          where: {
            [Op.or]: [
              { batchCode },
              { name: batchCode }
            ]
          }
        });
        if (batchRecord && batchRecord.trainerId) {
          const trainerRecord = await Trainer.findByPk(batchRecord.trainerId);
          if (trainerRecord && trainerRecord.userId) {
            trainerUserIds.push(trainerRecord.userId);
          }
        }
      }

      users = await User.findAll({
        where: {
          [Op.and]: [
            {
              [Op.or]: [
                { name: { [Op.iLike]: searchLike } },
                { email: { [Op.iLike]: searchLike } },
              ]
            },
            {
              [Op.or]: [
                { role: { [Op.in]: ['HR', 'ADMIN'] } },
                { id: { [Op.in]: trainerUserIds } }
              ]
            }
          ]
        },
        attributes: ['id', 'name', 'email', 'role', 'avatar'],
        limit: 30,
      });
    }

    const formatted = users.map(u => ({
      id: u.id,
      fullName: u.name || u.email,
      email: u.email,
      role: u.role,
      avatar: u.avatar
    }));

    return {
      success: true,
      data: formatted
    };
  }
}

module.exports = new CommunicationService();
