const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/session.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Apply authentication middleware globally to all session routes
router.use(authenticate);

// Start a session for a batch today (Trainer and Admin Only)
router.post('/', authorize('TRAINER', 'ADMIN'), sessionController.startSession);

// Mark trainer attendance & auto-mark students present (Trainer and Admin Only)
router.post('/:sessionId/attendance', authorize('TRAINER', 'ADMIN'), sessionController.markAttendance);

// Get today's active session for a batch (All authenticated users)
router.get('/batch/:batchId/today', sessionController.getTodaySession);

// Get attendance logs for a specific session (All authenticated users)
router.get('/:sessionId/attendance', sessionController.getSessionAttendance);

// Manual override for student attendance in a session (Trainer and Admin Only)
router.patch('/:sessionId/attendance/:attendanceId', authorize('TRAINER', 'ADMIN'), sessionController.overrideAttendance);

module.exports = router;
