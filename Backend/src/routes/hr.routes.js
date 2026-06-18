const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hr.controller');

// GET /api/v1/hr/dashboard - Aggregated stats
router.get('/dashboard', hrController.getHRDashboardSummary);

// GET /api/v1/hr/trainers - Filtered trainer logs
router.get('/trainers', hrController.getAllTrainers);

// GET /api/v1/hr/enrollments - Student progress and grades
router.get('/enrollments', hrController.getAllEnrollments);

// PATCH /api/v1/hr/enrollments/:id/clearance - Issue/hold clearances and certificates
router.patch('/enrollments/:id/clearance', hrController.updateEnrollmentClearance);

// GET /api/v1/hr/feedback - Student ratings and reviews
router.get('/feedback', hrController.getAllFeedbacks);

// POST /api/v1/hr/feedback/:id/reply - Dispatch manager reply
router.post('/feedback/:id/reply', hrController.replyToFeedback);

// GET /api/v1/hr/audit-logs - Configuration log tracking
router.get('/audit-logs', hrController.getAllAuditLogs);

module.exports = router;
