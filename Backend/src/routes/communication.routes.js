const express = require('express');
const router = express.Router();
const communicationController = require('../controllers/communication.controller');
const { authorize } = require('../middleware/auth.middleware');

// All routes require authentication (mounted via secureGateway)

// Messages & Broadcasts
router.post('/send', communicationController.sendMessage);
router.post('/broadcast', authorize('ADMIN', 'HR'), communicationController.sendBroadcast);
router.get('/announcements', communicationController.getAnnouncements);
router.get('/stats', communicationController.getStats);

// Chats
router.get('/conversations', communicationController.getConversations);
router.get('/chat/:otherUserId', communicationController.getChatHistory);
router.get('/search-users', communicationController.searchUsers);

// Notifications
router.get('/notifications', communicationController.getNotifications);
router.patch('/notifications/read/:id', communicationController.markNotificationRead);
router.delete('/notifications/:id', communicationController.deleteNotification);

module.exports = router;
