const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateBody, validateQuery } = require('../middleware/validate.middleware');
const uploadProfile = require('../config/multer.profile.config');
const {
  createStudentSchema,
  updateStudentSchema,
  updateStudentProfileSchema,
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
router.get('/stats', authorize('ADMIN', 'HR'), studentController.getStudentStats);

// GET /api/v1/students/stats/courses - Get students by course stats
router.get('/stats/courses', authorize('ADMIN', 'HR'), studentController.getStudentsByCourseStats);

// GET /api/v1/students/stats/batches - Get students by batch stats
router.get('/stats/batches', authorize('ADMIN', 'HR'), studentController.getStudentsByBatchStats);

// GET /api/v1/students/stats/colleges - Get students by college stats
router.get('/stats/colleges', authorize('ADMIN', 'HR'), studentController.getStudentsByCollegeStats);

// GET /api/v1/students/stats/enrollment-trend - Get enrollment trend
router.get('/stats/enrollment-trend', authorize('ADMIN', 'HR'), studentController.getEnrollmentTrend);

// ============================================
// READ OPERATIONS (All Authenticated Users)
// ============================================

// GET /api/v1/students - Get all students with pagination, search, and filter
router.get('/', authorize('ADMIN', 'HR', 'TRAINER'), validateQuery(paginationSchema), studentController.getAllStudents);

// GET /api/v1/students/search - Advanced search
router.get('/search', authorize('ADMIN', 'HR', 'TRAINER'), studentController.advancedSearch);

// GET /api/v1/students/batch/:batch - Get students by batch
router.get('/batch/:batch', authorize('ADMIN', 'HR', 'TRAINER'), studentController.getStudentsByBatch);

// GET /api/v1/students/course/:course - Get students by course
router.get('/course/:course', authorize('ADMIN', 'HR', 'TRAINER'), studentController.getStudentsByCourse);

// GET /api/v1/students/college/:college - Get students by college
router.get('/college/:college', authorize('ADMIN', 'HR'), studentController.getStudentsByCollege);

// GET /api/v1/students/active - Get active students only
router.get('/active', authorize('ADMIN', 'HR'), studentController.getActiveStudents);

// GET /api/v1/students/pending-fees - Get students with pending fees
router.get('/pending-fees', authorize('ADMIN', 'HR'), studentController.getStudentsWithPendingFees);

// GET /api/v1/students/date-range - Get students by date range
router.get('/date-range', authorize('ADMIN', 'HR'), studentController.getStudentsByDateRange);

// GET /api/v1/students/export - Export students data
router.get('/export', authorize('ADMIN', 'HR'), studentController.exportStudents);

// GET /api/v1/students/next-id - Get next student ID
router.get('/next-id', authorize('ADMIN', 'HR'), studentController.getNextStudentId);

// GET /api/v1/students/email/:email - Get student by email
router.get('/email/:email', authorize('ADMIN', 'HR'), studentController.getStudentByEmail);

// GET /api/v1/students/student-id/:studentId - Get student by student ID
router.get('/student-id/:studentId', authorize('ADMIN', 'HR', 'TRAINER'), studentController.getStudentByStudentId);

// POST /api/v1/students/purchase - Purchase a course and enroll (defined before /:id wildcard)
router.post('/purchase', authorize('STUDENT'), studentController.purchaseCourse);

// GET /api/v1/students/my-enrollments - Get logged in student's enrollments (defined before /:id wildcard)
router.get('/my-enrollments', authorize('STUDENT'), studentController.getMyEnrollments);

// GET /api/v1/students/dashboard - Get logged in student's dashboard data
router.get('/dashboard', authorize('STUDENT'), studentController.getStudentDashboard);

// GET /api/v1/students/profile - Get logged in student's profile data
router.get('/profile', authorize('STUDENT'), studentController.getStudentProfile);

// PUT /api/v1/students/profile - Update student profile
router.put('/profile', authorize('STUDENT'), validateBody(updateStudentProfileSchema), studentController.updateStudentProfile);

// POST /api/v1/students/profile/photo - Upload student profile photo
router.post('/profile/photo', authorize('STUDENT'), uploadProfile.single('photo'), studentController.updateStudentProfilePhoto);

// GET /api/v1/students/my-courses - Get logged in student's courses
router.get('/my-courses', authorize('STUDENT'), studentController.getStudentCourses);

// GET /api/v1/students/my-batch - Get logged in student's batch details
router.get('/my-batch', authorize('STUDENT'), studentController.getMyBatch);

// GET /api/v1/students/certificates - Get logged in student's certificates
router.get('/certificates', authorize('STUDENT'), studentController.getStudentCertificates);

// GET /api/v1/students/certificates/download/:courseId - Download certificate PDF by course ID
router.get('/certificates/download/:courseId', authorize('STUDENT'), studentController.downloadCertificate);

// GET /api/v1/students/:id - Get student by ID (detailed)
router.get('/:id', authorize('ADMIN', 'HR', 'TRAINER', 'STUDENT'), studentController.getStudentById);

// ============================================
// CREATE OPERATIONS (Admin & HR)
// ============================================

// POST /api/v1/students - Create new student
router.post('/', authorize('ADMIN', 'HR'), validateBody(createStudentSchema), studentController.createStudent);

// POST /api/v1/students/bulk - Bulk create students
router.post('/bulk', authorize('ADMIN', 'HR'), studentController.bulkCreateStudents);

// POST /api/v1/students/import - Import students from file
router.post('/import', authorize('ADMIN', 'HR'), studentController.importStudents);

// ============================================
// UPDATE OPERATIONS (Admin & HR)
// ============================================

// PUT /api/v1/students/:id - Update student completely
router.put('/:id', authorize('ADMIN', 'HR'), validateBody(updateStudentSchema), studentController.updateStudent);

// PATCH /api/v1/students/:id - Update student partially
router.patch('/:id', authorize('ADMIN', 'HR'), validateBody(updateStudentSchema), studentController.updateStudentPartial);

// PATCH /api/v1/students/:id/status - Update student status
router.patch('/:id/status', authorize('ADMIN', 'HR'), studentController.updateStudentStatus);

// PATCH /api/v1/students/:id/batch - Update student batch
router.patch('/:id/batch', authorize('ADMIN', 'HR'), studentController.updateStudentBatch);

// PATCH /api/v1/students/:id/course - Update student course
router.patch('/:id/course', authorize('ADMIN', 'HR'), studentController.updateStudentCourse);

// PATCH /api/v1/students/bulk/status - Bulk update status
router.patch('/bulk/status', authorize('ADMIN', 'HR'), studentController.bulkUpdateStatus);

// ============================================
// DELETE OPERATIONS (Admin & HR)
// ============================================

// DELETE /api/v1/students/:id - Delete student (hard delete)
router.delete('/:id', authorize('ADMIN', 'HR'), studentController.deleteStudent);

// DELETE /api/v1/students/bulk - Bulk delete students
router.delete('/bulk', authorize('ADMIN', 'HR'), studentController.bulkDeleteStudents);

// DELETE /api/v1/students/:id/soft - Soft delete student (set Inactive)
router.delete('/:id/soft', authorize('ADMIN', 'HR'), studentController.softDeleteStudent);

// ============================================
// VALIDATION ROUTES
// ============================================

// GET /api/v1/students/validate/email/:email - Check if email exists
router.get('/validate/email/:email', authorize('ADMIN', 'HR'), studentController.validateEmail);

// GET /api/v1/students/validate/student-id/:studentId - Check if student ID exists
router.get('/validate/student-id/:studentId', authorize('ADMIN', 'HR'), studentController.validateStudentId);

// POST /api/v1/students/validate - Validate single student data
router.post('/validate', authorize('ADMIN', 'HR'), studentController.validateStudent);

// POST /api/v1/students/batch/validate - Validate multiple students for bulk import
router.post('/batch/validate', authorize('ADMIN', 'HR'), studentController.batchValidateStudents);

// ============================================
// DATA INITIALIZATION ROUTES
// ============================================

// POST /api/v1/students/initialize/samples - Initialize sample students
router.post('/initialize/samples', authorize('ADMIN', 'HR'), studentController.initializeSampleStudents);

// POST /api/v1/students/initialize/statuses - Initialize default student statuses
router.post('/initialize/statuses', authorize('ADMIN', 'HR'), studentController.initializeDefaultStatuses);

// DELETE /api/v1/students/clear - Clear all students (admin only)
router.delete('/clear', authorize('ADMIN'), studentController.clearAllStudents);

// ============================================
// EXPORT ROUTES (Admin & HR)
// ============================================

// GET /api/v1/students/export/csv - Export as CSV
router.get('/export/csv', authorize('ADMIN', 'HR'), studentController.exportCSV);

// GET /api/v1/students/export/excel - Export as Excel
router.get('/export/excel', authorize('ADMIN', 'HR'), studentController.exportExcel);

// GET /api/v1/students/export/pdf - Export as PDF
router.get('/export/pdf', authorize('ADMIN', 'HR'), studentController.exportPDF);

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
