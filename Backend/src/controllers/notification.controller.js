const { getPrisma } = require('../config/db');

const getNotifications = async (req, res, next) => {
  try {
    const prisma = getPrisma();
    const userId = req.user.id;

    // Backward compatibility: Sync existing general notifications for this user into recipients table
    const generalNotifications = await prisma.notification.findMany({
      where: { userId }
    });

    for (const n of generalNotifications) {
      const exists = await prisma.notificationRecipient.findFirst({
        where: { notificationId: n.id, userId }
      });
      if (!exists) {
        await prisma.notificationRecipient.create({
          data: {
            notificationId: n.id,
            userId,
            isRead: n.isRead || false,
            readAt: n.isRead ? new Date() : null
          }
        });
      }
    }

    // Query notifications received by the user
    const recipients = await prisma.notificationRecipient.findMany({
      where: { userId },
      include: { notification: true },
      orderBy: [{ createdAt: 'desc' }]
    });

    const formatted = recipients.map(r => ({
      id: r.id,
      notificationId: r.notificationId,
      title: r.notification?.title || 'Notification',
      message: r.notification?.message || '',
      type: r.notification?.type || 'INFO',
      link: r.notification?.link || '',
      isRead: r.isRead,
      createdAt: r.createdAt
    }));

    return res.status(200).json({
      success: true,
      message: 'Notifications retrieved successfully',
      data: formatted
    });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const prisma = getPrisma();
    const { id } = req.params;
    const userId = req.user.id;

    // Check if recipient record exists for this user
    const recipient = await prisma.notificationRecipient.findFirst({
      where: { id, userId }
    });

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    await prisma.notificationRecipient.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markAsRead
};
