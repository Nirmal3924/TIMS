const communicationService = require('../services/communication.service');
const { sendMessageSchema, broadcastMessageSchema } = require('../validations/communication.validation');
const AppError = require('../utils/AppError');

class CommunicationController {
  // POST /api/v1/messages/send
  async sendMessage(req, res, next) {
    try {
      const parsed = sendMessageSchema.parse(req.body);
      const result = await communicationService.sendMessage(parsed, req.user);
      res.status(201).json(result);
    } catch (error) {
      if (error.name === 'ZodError') {
        const issues = error.errors || error.issues || [];
        const firstError = issues[0]?.message || 'Validation failed';
        return next(new AppError(firstError, 400));
      }
      next(error);
    }
  }

  // POST /api/v1/messages/broadcast
  async sendBroadcast(req, res, next) {
    try {
      const parsed = broadcastMessageSchema.parse(req.body);
      const result = await communicationService.sendBroadcast(parsed, req.user);
      res.status(201).json(result);
    } catch (error) {
      if (error.name === 'ZodError') {
        const issues = error.errors || error.issues || [];
        const firstError = issues[0]?.message || 'Validation failed';
        return next(new AppError(firstError, 400));
      }
      next(error);
    }
  }

  // GET /api/v1/chat/conversations
  async getConversations(req, res, next) {
    try {
      const result = await communicationService.getConversations(req.user.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/chat/:otherUserId
  async getChatHistory(req, res, next) {
    try {
      const { otherUserId } = req.params;
      const result = await communicationService.getChatHistory(req.user.id, otherUserId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/notifications
  async getNotifications(req, res, next) {
    try {
      const result = await communicationService.getNotifications(req.user.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/notifications/read/:id
  async markNotificationRead(req, res, next) {
    try {
      const { id } = req.params;
      const result = await communicationService.markNotificationRead(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/v1/notifications/:id
  async deleteNotification(req, res, next) {
    try {
      const { id } = req.params;
      const result = await communicationService.deleteNotification(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/messages/stats
  async getStats(req, res, next) {
    try {
      const result = await communicationService.getStats(req.user.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/communication/announcements
  async getAnnouncements(req, res, next) {
    try {
      const { batchId, page = 1, limit = 50 } = req.query;
      const result = await communicationService.getAnnouncements({
        batchId,
        page: parseInt(page),
        limit: parseInt(limit),
        user: req.user
      });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/communication/search-users
  async searchUsers(req, res, next) {
    try {
      const { q = "" } = req.query;
      const result = await communicationService.searchUsers(q, req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CommunicationController();
