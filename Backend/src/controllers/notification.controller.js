const { Notification } = require('../models');

const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const notifications = await Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]
    });

    const formatted = notifications.map(n => ({
      id: n.id,
      notificationId: n.id,
      title: n.title || 'Notification',
      message: n.message || '',
      type: n.type || 'INFO',
      link: n.link || '',
      isRead: n.isRead,
      createdAt: n.createdAt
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
    const { id } = req.params;
    const userId = req.user.id;

    // Check if notification exists for this user
    const notification = await Notification.findOne({
      where: { id, userId }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    await notification.update({ isRead: true });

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
