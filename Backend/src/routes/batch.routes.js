const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batch.controller');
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
// STATISTICS & ANALYTICS
// ============================================

// GET /api/v1/batches/stats - Get overall batch statistics
router.get('/stats', batchController.getBatchStats);

// GET /api/v1/batches/stats/courses - Get batches by course stats
router.get('/stats/courses', batchController.getBatchesByCourseStats);

// GET /api/v1/batches/stats/enrollment-trend - Get enrollment trend
router.get('/stats/enrollment-trend', batchController.getEnrollmentTrend);

// GET /api/v1/batches/stats/average-size - Get average students per batch
router.get('/stats/average-size', batchController.getAverageStudentsPerBatch);

// GET /api/v1/batches/stats/capacity - Get capacity utilization
router.get('/stats/capacity', batchController.getCapacityUtilization);

// ============================================
// READ OPERATIONS (All Authenticated Users)
// ============================================

// GET /api/v1/batches - Get all batches with pagination and filters
router.get('/', batchController.getAllBatches);

// GET /api/v1/batches/search - Advanced search
router.get('/search', batchController.advancedSearch);

// GET /api/v1/batches/active - Get active batches
router.get('/active', batchController.getActiveBatches);

// GET /api/v1/batches/upcoming - Get upcoming batches
router.get('/upcoming', batchController.getUpcomingBatches);

// GET /api/v1/batches/ongoing - Get ongoing batches
router.get('/ongoing', batchController.getOngoingBatches);

// GET /api/v1/batches/completed - Get completed batches
router.get('/completed', batchController.getCompletedBatches);

// GET /api/v1/batches/available-seats - Get batches with available seats
router.get('/available-seats', batchController.getBatchesWithAvailableSeats);

// GET /api/v1/batches/course/:courseId - Get batches by course
router.get('/course/:courseId', batchController.getBatchesByCourse);

// GET /api/v1/batches/trainer/:trainerId - Get batches by trainer
router.get('/trainer/:trainerId', batchController.getBatchesByTrainer);

// GET /api/v1/batches/date-range - Get batches by date range
router.get('/date-range', batchController.getBatchesByDateRange);

// GET /api/v1/batches/code/:batchCode - Get batch by code
router.get('/code/:batchCode', batchController.getBatchByCode);

// GET /api/v1/batches/next-code - Get next batch code
router.get('/next-code', batchController.getNextBatchCode);

// GET /api/v1/batches/:id - Get batch by ID (detailed)
router.get('/:id', batchController.getBatchById);

// ============================================
// CREATE OPERATIONS (Admin and HR)
// ============================================

// POST /api/v1/batches - Create new batch
router.post('/', authorize('ADMIN', 'HR'), batchController.createBatch);

// POST /api/v1/batches/bulk - Bulk create batches
router.post('/bulk', authorize('ADMIN', 'HR'), batchController.bulkCreateBatches);

// ============================================
// UPDATE OPERATIONS (Admin and HR)
// ============================================

// PUT /api/v1/batches/:id - Update batch completely
router.put('/:id', authorize('ADMIN', 'HR'), batchController.updateBatch);

// PATCH /api/v1/batches/:id - Update batch partially
router.patch('/:id', authorize('ADMIN', 'HR'), batchController.updateBatchPartial);

// PATCH /api/v1/batches/:id/status - Update batch status
router.patch('/:id/status', authorize('ADMIN', 'HR'), batchController.updateBatchStatus);

// PATCH /api/v1/batches/:id/trainer - Update batch trainer
router.patch('/:id/trainer', authorize('ADMIN', 'HR'), batchController.updateBatchTrainer);

// POST /api/v1/batches/:id/assign-trainer - Assign trainer to batch
router.post('/:id/assign-trainer', authorize('ADMIN', 'HR'), batchController.assignTrainer);

// POST /api/v1/batches/:id/assign-students - Assign students to batch
router.post('/:id/assign-students', authorize('ADMIN', 'HR'), batchController.assignStudents);

// DELETE /api/v1/batches/:id/students/:studentId - Remove student from batch
router.delete('/:id/students/:studentId', authorize('ADMIN', 'HR'), batchController.removeStudent);

// PATCH /api/v1/batches/:id/increment-students - Increment student count
router.patch('/:id/increment-students', authorize('ADMIN', 'HR'), batchController.incrementStudentCount);

// PATCH /api/v1/batches/:id/decrement-students - Decrement student count
router.patch('/:id/decrement-students', authorize('ADMIN', 'HR'), batchController.decrementStudentCount);

// PATCH /api/v1/batches/bulk/status - Bulk update status
router.patch('/bulk/status', authorize('ADMIN', 'HR'), batchController.bulkUpdateStatus);

// ============================================
// DELETE OPERATIONS (Admin and HR)
// ============================================

// DELETE /api/v1/batches/:id - Delete batch (hard delete)
router.delete('/:id', authorize('ADMIN', 'HR'), batchController.deleteBatch);

// DELETE /api/v1/batches/bulk - Bulk delete batches
router.delete('/bulk', authorize('ADMIN', 'HR'), batchController.bulkDeleteBatches);

// DELETE /api/v1/batches/:id/soft - Soft delete batch (set Cancelled)
router.delete('/:id/soft', authorize('ADMIN', 'HR'), batchController.softDeleteBatch);

// ============================================
// VALIDATION ROUTES
// ============================================

// GET /api/v1/batches/validate/code/:batchCode - Check if batch code exists
router.get('/validate/code/:batchCode', batchController.validateBatchCode);

// GET /api/v1/batches/:id/is-full - Check if batch is full
router.get('/:id/is-full', batchController.checkIfBatchIsFull);

// GET /api/v1/batches/:id/available-seats - Get available seats count
router.get('/:id/available-seats', batchController.getAvailableSeatsCount);

// ============================================
// EXPORT ROUTES (Admin Only)
// ============================================

// GET /api/v1/batches/export/csv - Export as CSV
router.get('/export/csv', authorize('ADMIN', 'HR'), batchController.exportCSV);

// GET /api/v1/batches/export/excel - Export as Excel
router.get('/export/excel', authorize('ADMIN', 'HR'), batchController.exportExcel);

// GET /api/v1/batches/export/pdf - Export as PDF
router.get('/export/pdf', authorize('ADMIN', 'HR'), batchController.exportPDF);

module.exports = router;
