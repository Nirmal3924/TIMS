const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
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

// GET /api/v1/projects/stats - Get overall project statistics
router.get('/stats', projectController.getProjectStats);

// GET /api/v1/projects/stats/courses - Get projects by course stats
router.get('/stats/courses', projectController.getProjectsByCourseStats);

// GET /api/v1/projects/stats/submission-trend - Get submission trend
router.get('/stats/submission-trend', projectController.getSubmissionTrend);

// GET /api/v1/projects/stats/average-marks - Get average marks by course
router.get('/stats/average-marks', projectController.getAverageMarksByCourse);

// GET /api/v1/projects/stats/top-students - Get top performing students
router.get('/stats/top-students', projectController.getTopPerformingStudents);

// GET /api/v1/projects/stats/student/:studentId - Get student project stats
router.get('/stats/student/:studentId', projectController.getStudentProjectStats);

// GET /api/v1/projects/pending-evaluation - Get projects requiring evaluation
router.get('/pending-evaluation', projectController.getProjectsRequiringEvaluation);

// ============================================
// READ OPERATIONS (All Authenticated Users)
// ============================================

// GET /api/v1/projects - Get all projects with pagination and filters
router.get('/', projectController.getAllProjects);

// GET /api/v1/projects/search - Advanced search
router.get('/search', projectController.advancedSearch);

// GET /api/v1/projects/pending - Get pending projects
router.get('/pending', projectController.getPendingProjects);

// GET /api/v1/projects/evaluated - Get evaluated projects
router.get('/evaluated', projectController.getEvaluatedProjects);

// GET /api/v1/projects/student/:studentId - Get projects by student
router.get('/student/:studentId', projectController.getProjectsByStudent);

// GET /api/v1/projects/course/:courseId - Get projects by course
router.get('/course/:courseId', projectController.getProjectsByCourse);

// GET /api/v1/projects/status/:status - Get projects by status
router.get('/status/:status', projectController.getProjectsByStatus);

// GET /api/v1/projects/date-range - Get projects by date range
router.get('/date-range', projectController.getProjectsByDateRange);

// GET /api/v1/projects/:id - Get project by ID (detailed)
router.get('/:id', projectController.getProjectById);

// ============================================
// CREATE OPERATIONS (Student & Admin Only)
// ============================================

// POST /api/v1/projects - Create new project
router.post('/', authorize('STUDENT', 'ADMIN', 'HR'), projectController.createProject);

// POST /api/v1/projects/bulk - Bulk create projects
router.post('/bulk', authorize('ADMIN', 'HR'), projectController.bulkCreateProjects);

// ============================================
// UPDATE OPERATIONS (Student, Trainer & Admin)
// ============================================

// PUT /api/v1/projects/:id - Update project completely
router.put('/:id', authorize('STUDENT', 'TRAINER', 'ADMIN', 'HR'), projectController.updateProject);

// PATCH /api/v1/projects/:id - Update project partially
router.patch('/:id', authorize('STUDENT', 'TRAINER', 'ADMIN', 'HR'), projectController.updateProjectPartial);

// PATCH /api/v1/projects/:id/status - Update project status
router.patch('/:id/status', authorize('TRAINER', 'ADMIN', 'HR'), projectController.updateProjectStatus);

// PATCH /api/v1/projects/:id/evaluate - Evaluate project (marks & feedback)
router.patch('/:id/evaluate', authorize('TRAINER', 'ADMIN', 'HR'), projectController.evaluateProject);

// PATCH /api/v1/projects/:id/urls - Update project URLs (GitHub, Live)
router.patch('/:id/urls', authorize('STUDENT', 'TRAINER', 'ADMIN', 'HR'), projectController.updateProjectUrls);

// PATCH /api/v1/projects/bulk/status - Bulk update status
router.patch('/bulk/status', authorize('TRAINER', 'ADMIN', 'HR'), projectController.bulkUpdateStatus);

// ============================================
// DELETE OPERATIONS (Trainer & Admin Only)
// ============================================

// DELETE /api/v1/projects/:id - Delete project
router.delete('/:id', authorize('TRAINER', 'ADMIN', 'HR'), projectController.deleteProject);

// DELETE /api/v1/projects/bulk - Bulk delete projects
router.delete('/bulk', authorize('TRAINER', 'ADMIN', 'HR'), projectController.bulkDeleteProjects);

// ============================================
// VALIDATION ROUTES
// ============================================

// GET /api/v1/projects/validate/title/:title - Check if project title exists for student
router.get('/validate/title/:title', projectController.validateProjectTitle);

// ============================================
// EXPORT ROUTES (Trainer & Admin Only)
// ============================================

// GET /api/v1/projects/export/csv - Export as CSV
router.get('/export/csv', authorize('TRAINER', 'ADMIN', 'HR'), projectController.exportCSV);

// GET /api/v1/projects/export/excel - Export as Excel
router.get('/export/excel', authorize('TRAINER', 'ADMIN', 'HR'), projectController.exportExcel);

// GET /api/v1/projects/export/pdf - Export as PDF
router.get('/export/pdf', authorize('TRAINER', 'ADMIN', 'HR'), projectController.exportPDF);

module.exports = router;
