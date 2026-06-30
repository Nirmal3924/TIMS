const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/schedule.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { 
  createScheduleSchema, 
  updateScheduleSchema, 
  bulkAttendanceSchema, 
  createNoteSchema 
} = require('../validations/schedule.validation');

// Authenticated boundary
router.use(authenticate);

// ============================================
// TIMETABLE ENDPOINTS
// ============================================

router.post(
  '/',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: createScheduleSchema }),
  scheduleController.createSchedule
);

router.get(
  '/',
  authorize('ADMIN', 'HR', 'TRAINER'),
  scheduleController.getTrainerSchedules
);

router.get(
  '/trainer/summary',
  authorize('TRAINER'),
  scheduleController.getTrainerSummary
);

router.get(
  '/:id',
  authorize('ADMIN', 'HR', 'TRAINER'),
  scheduleController.getScheduleById
);

router.put(
  '/:id',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: updateScheduleSchema }),
  scheduleController.updateSchedule
);

router.delete(
  '/:id',
  authorize('ADMIN', 'TRAINER'),
  scheduleController.deleteSchedule
);

// ============================================
// ATTENDANCE ENDPOINTS
// ============================================

router.post(
  '/attendance/bulk',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: bulkAttendanceSchema }),
  scheduleController.saveBulkAttendance
);

router.get(
  '/attendance/:scheduleId',
  authorize('ADMIN', 'HR', 'TRAINER'),
  scheduleController.getAttendanceList
);

// ============================================
// SESSION NOTES ENDPOINTS
// ============================================

router.post(
  '/notes',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: createNoteSchema }),
  scheduleController.saveSessionNote
);

router.get(
  '/notes/:scheduleId',
  authorize('ADMIN', 'HR', 'TRAINER'),
  scheduleController.getSessionNote
);

module.exports = router;
