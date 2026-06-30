const scheduleService = require('../services/schedule.service');

class ScheduleController {
  async createSchedule(req, res, next) {
    try {
      const result = await scheduleService.createSchedule(req.user, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTrainerSchedules(req, res, next) {
    try {
      const { trainerId, startDate, endDate } = req.query;
      const result = await scheduleService.getTrainerSchedules(req.user, trainerId, startDate, endDate);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getScheduleById(req, res, next) {
    try {
      const result = await scheduleService.getSchedule(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateSchedule(req, res, next) {
    try {
      const result = await scheduleService.updateSchedule(req.user, req.params.id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteSchedule(req, res, next) {
    try {
      const result = await scheduleService.deleteSchedule(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async saveBulkAttendance(req, res, next) {
    try {
      const result = await scheduleService.saveBulkAttendance(req.user, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getAttendanceList(req, res, next) {
    try {
      const result = await scheduleService.getAttendanceList(req.user, req.params.scheduleId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async saveSessionNote(req, res, next) {
    try {
      const result = await scheduleService.saveSessionNote(req.user, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getSessionNote(req, res, next) {
    try {
      const result = await scheduleService.getSessionNote(req.user, req.params.scheduleId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTrainerSummary(req, res, next) {
    try {
      const result = await scheduleService.getTrainerSummary(req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ScheduleController();
