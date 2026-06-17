const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateBody, validateQuery } = require('../middleware/validate.middleware');
const {
  createStudentSchema,
  updateStudentSchema,
  createStudentProjectSchema,
  paginationSchema,
  getStudentAttendanceSchema,
} = require('../validations/student.validation');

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

// GET /api/v1/students/stats - Get overall statistics
router.get('/stats', studentController.getStudentStats);

// GET /api/v1/students/stats/courses - Get students by course stats
router.get('/stats/courses', studentController.getStudentsByCourseStats);

// GET /api/v1/students/stats/batches - Get students by batch stats
router.get('/stats/batches', studentController.getStudentsByBatchStats);

// GET /api/v1/students/stats/colleges - Get students by college stats
router.get('/stats/colleges', studentController.getStudentsByCollegeStats);

// GET /api/v1/students/stats/enrollment-trend - Get enrollment trend
router.get('/stats/enrollment-trend', studentController.getEnrollmentTrend);

// ============================================
// READ OPERATIONS (All Authenticated Users)
// ============================================

// GET /api/v1/students - Get all students with pagination, search, and filter
router.get('/', validateQuery(paginationSchema), studentController.getAllStudents);

// GET /api/v1/students/search - Advanced search
router.get('/search', studentController.advancedSearch);

// GET /api/v1/students/batch/:batch - Get students by batch
router.get('/batch/:batch', studentController.getStudentsByBatch);

// GET /api/v1/students/course/:course - Get students by course
router.get('/course/:course', studentController.getStudentsByCourse);

// GET /api/v1/students/college/:college - Get students by college
router.get('/college/:college', studentController.getStudentsByCollege);

// GET /api/v1/students/active - Get active students only
router.get('/active', studentController.getActiveStudents);

// GET /api/v1/students/pending-fees - Get students with pending fees
router.get('/pending-fees', studentController.getStudentsWithPendingFees);

// GET /api/v1/students/date-range - Get students by date range
router.get('/date-range', studentController.getStudentsByDateRange);

// GET /api/v1/students/export - Export students data
router.get('/export', authorize('ADMIN'), studentController.exportStudents);

// GET /api/v1/students/next-id - Get next student ID
router.get('/next-id', studentController.getNextStudentId);

// GET /api/v1/students/email/:email - Get student by email
router.get('/email/:email', studentController.getStudentByEmail);

// GET /api/v1/students/student-id/:studentId - Get student by student ID
router.get('/student-id/:studentId', studentController.getStudentByStudentId);

// GET /api/v1/students/:id - Get student by ID (detailed)
router.get('/:id', studentController.getStudentById);

// ============================================
// CREATE OPERATIONS (Admin Only)
// ============================================

// POST /api/v1/students - Create new student
router.post('/', authorize('ADMIN'), validateBody(createStudentSchema), studentController.createStudent);

// POST /api/v1/students/bulk - Bulk create students
router.post('/bulk', authorize('ADMIN'), studentController.bulkCreateStudents);

// POST /api/v1/students/import - Import students from file
router.post('/import', authorize('ADMIN'), studentController.importStudents);

// ============================================
// UPDATE OPERATIONS (Admin Only)
// ============================================

// PUT /api/v1/students/:id - Update student completely
router.put('/:id', authorize('ADMIN'), validateBody(updateStudentSchema), studentController.updateStudent);

// PATCH /api/v1/students/:id - Update student partially
router.patch('/:id', authorize('ADMIN'), validateBody(updateStudentSchema), studentController.updateStudentPartial);

// PATCH /api/v1/students/:id/status - Update student status
router.patch('/:id/status', authorize('ADMIN'), studentController.updateStudentStatus);

// PATCH /api/v1/students/:id/batch - Update student batch
router.patch('/:id/batch', authorize('ADMIN'), studentController.updateStudentBatch);

// PATCH /api/v1/students/:id/course - Update student course
router.patch('/:id/course', authorize('ADMIN'), studentController.updateStudentCourse);

// PATCH /api/v1/students/bulk/status - Bulk update status
router.patch('/bulk/status', authorize('ADMIN'), studentController.bulkUpdateStatus);

// ============================================
// DELETE OPERATIONS (Admin Only)
// ============================================

// DELETE /api/v1/students/:id - Delete student (hard delete)
router.delete('/:id', authorize('ADMIN'), studentController.deleteStudent);

// DELETE /api/v1/students/bulk - Bulk delete students
router.delete('/bulk', authorize('ADMIN'), studentController.bulkDeleteStudents);

// DELETE /api/v1/students/:id/soft - Soft delete student (set Inactive)
router.delete('/:id/soft', authorize('ADMIN'), studentController.softDeleteStudent);

// ============================================
// VALIDATION ROUTES
// ============================================

// GET /api/v1/students/validate/email/:email - Check if email exists
router.get('/validate/email/:email', studentController.validateEmail);

// GET /api/v1/students/validate/student-id/:studentId - Check if student ID exists
router.get('/validate/student-id/:studentId', studentController.validateStudentId);

// POST /api/v1/students/validate - Validate single student data
router.post('/validate', authorize('ADMIN'), studentController.validateStudent);

// POST /api/v1/students/batch/validate - Validate multiple students for bulk import
router.post('/batch/validate', authorize('ADMIN'), studentController.batchValidateStudents);

// ============================================
// DATA INITIALIZATION ROUTES
// ============================================

// POST /api/v1/students/initialize/samples - Initialize sample students
router.post('/initialize/samples', authorize('ADMIN'), studentController.initializeSampleStudents);

// POST /api/v1/students/initialize/statuses - Initialize default student statuses
router.post('/initialize/statuses', authorize('ADMIN'), studentController.initializeDefaultStatuses);

// DELETE /api/v1/students/clear - Clear all students (admin only)
router.delete('/clear', authorize('ADMIN'), studentController.clearAllStudents);

// ============================================
// EXPORT ROUTES (Admin Only)
// ============================================

// GET /api/v1/students/export/csv - Export as CSV
router.get('/export/csv', authorize('ADMIN'), studentController.exportCSV);

// GET /api/v1/students/export/excel - Export as Excel
router.get('/export/excel', authorize('ADMIN'), studentController.exportExcel);

// GET /api/v1/students/export/pdf - Export as PDF
router.get('/export/pdf', authorize('ADMIN'), studentController.exportPDF);

// ============================================
// STUDENT PORTAL PERSONAL ROUTES
// ============================================
// Apply student authorization for these routes
router.use(authorize('STUDENT'));

// GET /api/v1/students/my-fees/:studentId - Get student's personal fees
router.get('/my-fees/:studentId', studentController.getMyFees);

// GET /api/v1/students/my-fees/:studentId/stats - Get student's personal fees stats
router.get('/my-fees/:studentId/stats', studentController.getMyFeesStats);

// GET /api/v1/students/my-attendance/:studentId - Get student's personal attendance
router.get('/my-attendance/:studentId', validateQuery(getStudentAttendanceSchema), studentController.getMyAttendance);

// GET /api/v1/students/my-attendance/:studentId/stats - Get student's personal attendance stats
router.get('/my-attendance/:studentId/stats', validateQuery(getStudentAttendanceSchema), studentController.getMyAttendanceStats);

// GET /api/v1/students/my-certificates/:studentId - Get student's personal certificates
router.get('/my-certificates/:studentId', studentController.getMyCertificates);

// GET /api/v1/students/my-projects/:studentId - Get student's personal projects
router.get('/my-projects/:studentId', studentController.getMyProjects);

// POST /api/v1/students/my-projects/:studentId - Create student's personal project
router.post('/my-projects/:studentId', validateBody(createStudentProjectSchema), studentController.createMyProject);

module.exports = router;
