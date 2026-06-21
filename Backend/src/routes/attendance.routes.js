const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendance.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// ============================================
// PUBLIC ROUTES (No Authentication Required)
// ============================================
// Add public routes here if needed

// ============================================
// AUTHENTICATED ROUTES
// ============================================
// Apply authentication middleware to all routes below
router.use(authenticate);

// ============================================
// BULK OPERATIONS (Trainer & Admin Only)
// ============================================

// POST /api/v1/attendance/bulk/mark - Bulk mark attendance
router.post('/bulk/mark', authorize('TRAINER', 'ADMIN'), attendanceController.bulkMarkAttendance);

// POST /api/v1/attendance/bulk/create - Bulk create attendance
router.post('/bulk/create', authorize('TRAINER', 'ADMIN'), attendanceController.bulkCreateAttendance);

// PATCH /api/v1/attendance/bulk/status - Bulk update status
router.patch('/bulk/status', authorize('TRAINER', 'ADMIN'), attendanceController.bulkUpdateStatus);

// DELETE /api/v1/attendance/bulk - Bulk delete attendance
router.delete('/bulk', authorize('TRAINER', 'ADMIN'), attendanceController.bulkDeleteAttendance);

// ============================================
// READ OPERATIONS (All Authenticated Users)
// ============================================

// GET /api/v1/attendance - Get all attendance with filters
router.get('/', attendanceController.getAllAttendance);

// GET /api/v1/attendance/batch/:batchId/date/:date - Get attendance by batch and date
router.get('/batch/:batchId/date/:date', attendanceController.getAttendanceByDateAndBatch);

// GET /api/v1/attendance/batch/:batchId/today - Get today's attendance for batch
router.get('/batch/:batchId/today', attendanceController.getTodayAttendance);

// GET /api/v1/attendance/student/:studentId - Get attendance by student
router.get('/student/:studentId', attendanceController.getAttendanceByStudent);

// GET /api/v1/attendance/batch/:batchId - Get attendance by batch
router.get('/batch/:batchId', attendanceController.getAttendanceByBatch);

// GET /api/v1/attendance/:id - Get attendance by ID
router.get('/:id', attendanceController.getAttendanceById);

// GET /api/v1/attendance/check/:studentId/date/:date - Check if attendance exists
router.get('/check/:studentId/date/:date', attendanceController.checkAttendanceExists);

// ============================================
// CREATE OPERATIONS (Trainer & Admin Only)
// ============================================

// POST /api/v1/attendance - Create single attendance record
router.post('/', authorize('TRAINER', 'ADMIN'), attendanceController.createAttendance);

// ============================================
// UPDATE OPERATIONS (Trainer & Admin Only)
// ============================================

// PUT /api/v1/attendance/:id - Update attendance completely
router.put('/:id', authorize('TRAINER', 'ADMIN'), attendanceController.updateAttendance);

// PATCH /api/v1/attendance/:id - Update attendance partially
router.patch('/:id', authorize('TRAINER', 'ADMIN'), attendanceController.updateAttendancePartial);

// PATCH /api/v1/attendance/:id/checkout - Update check-out time
router.patch('/:id/checkout', authorize('TRAINER', 'ADMIN'), attendanceController.updateCheckOutTime);

// ============================================
// DELETE OPERATIONS (Trainer & Admin Only)
// ============================================

// DELETE /api/v1/attendance/:id - Delete attendance record
router.delete('/:id', authorize('TRAINER', 'ADMIN'), attendanceController.deleteAttendance);

// DELETE /api/v1/attendance/batch/:batchId/date/:date - Delete attendance by date and batch
router.delete('/batch/:batchId/date/:date', authorize('TRAINER', 'ADMIN'), attendanceController.deleteAttendanceByDateAndBatch);

// ============================================
// STATISTICS & ANALYTICS
// ============================================

// GET /api/v1/attendance/stats/student/:studentId - Get student attendance stats
router.get('/stats/student/:studentId', attendanceController.getStudentAttendanceStats);

// GET /api/v1/attendance/stats/batch/:batchId - Get batch attendance stats
router.get('/stats/batch/:batchId', attendanceController.getBatchAttendanceStats);

// GET /api/v1/attendance/stats/batch/:batchId/daily - Get daily attendance summary
router.get('/stats/batch/:batchId/daily', attendanceController.getDailyAttendanceSummary);

// GET /api/v1/attendance/stats/batch/:batchId/trend - Get attendance trend
router.get('/stats/batch/:batchId/trend', attendanceController.getAttendanceTrend);

// GET /api/v1/attendance/stats/batch/:batchId/low-attendance - Get students with low attendance
router.get('/stats/batch/:batchId/low-attendance', attendanceController.getStudentsWithLowAttendance);

// GET /api/v1/attendance/stats/batch/:batchId/leaderboard - Get attendance leaderboard
router.get('/stats/batch/:batchId/leaderboard', attendanceController.getAttendanceLeaderboard);

// ============================================
// EXPORT ROUTES (Trainer & Admin Only)
// ============================================

// GET /api/v1/attendance/export/csv - Export as CSV
router.get('/export/csv', authorize('TRAINER', 'ADMIN'), attendanceController.exportCSV);

// GET /api/v1/attendance/export/excel - Export as Excel
router.get('/export/excel', authorize('TRAINER', 'ADMIN'), attendanceController.exportExcel);

// GET /api/v1/attendance/export/pdf - Export as PDF
router.get('/export/pdf', authorize('TRAINER', 'ADMIN'), attendanceController.exportPDF);

// ============================================
// CORE ROLL CALL MATRIX OVERRIDE ROUTES (Trainer & Admin Only)
// ============================================

// POST /api/v1/attendance/rollcall/override - Override roll call matrix
router.post('/rollcall/override', authorize('TRAINER', 'ADMIN'), attendanceController.overrideRollCallMatrix);

// PATCH /api/v1/attendance/rollcall/reset - Reset roll call overrides
router.patch('/rollcall/reset', authorize('TRAINER', 'ADMIN'), attendanceController.resetRollCallOverrides);

// GET /api/v1/attendance/rollcall/batch/:batchId/date/:date/history - Get override history
router.get('/rollcall/batch/:batchId/date/:date/history', authorize('TRAINER', 'ADMIN'), attendanceController.getRollCallOverrideHistory);

// GET /api/v1/attendance/rollcall/batch/:batchId/date/:date - Get roll call matrix
router.get('/rollcall/batch/:batchId/date/:date', authorize('TRAINER', 'ADMIN'), attendanceController.getRollCallMatrix);

// POST /api/v1/attendance/rollcall/mark-all-present - Mark entire batch present
router.post('/rollcall/mark-all-present', authorize('TRAINER', 'ADMIN'), attendanceController.markEntireBatchPresent);

// ============================================
// ATTENDANCE SESSION MANAGEMENT (Trainer & Admin Only)
// ============================================

// POST /api/v1/attendance/session/start - Start attendance session
router.post('/session/start', authorize('TRAINER', 'ADMIN'), attendanceController.startSession);

// POST /api/v1/attendance/session/end - End/Lock attendance session
router.post('/session/end', authorize('TRAINER', 'ADMIN'), attendanceController.endSession);

// GET /api/v1/attendance/session/:batchId/date/:date - Get session status
router.get('/session/:batchId/date/:date', authorize('TRAINER', 'ADMIN'), attendanceController.getSessionStatus);

module.exports = router;
