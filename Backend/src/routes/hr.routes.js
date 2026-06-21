const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hr.controller');

// GET /api/v1/hr/dashboard - Aggregated stats
router.get('/dashboard', hrController.getHRDashboardSummary);

// GET /api/v1/hr/trainers - Filtered trainer logs
router.get('/trainers', hrController.getAllTrainers);

// GET /api/v1/hr/enrollments - Student progress and grades
router.get('/enrollments', hrController.getAllEnrollments);

// GET /api/v1/hr/enrollments/requests - Fetch all enrollment requests
router.get('/enrollments/requests', hrController.getEnrollmentRequests);

// GET /api/v1/hr/enrollments/document-summary - Fetch summary of document statistics
router.get('/enrollments/document-summary', hrController.getDocumentStatsSummary);

// GET /api/v1/hr/enrollments/requests/:id - Fetch detailed request info by ID
router.get('/enrollments/requests/:id', hrController.getEnrollmentRequestById);

// PATCH /api/v1/hr/enrollments/requests/:id/status - Update enrollment request status
router.patch('/enrollments/requests/:id/status', hrController.updateEnrollmentRequestStatus);

// PATCH /api/v1/hr/enrollments/requests/:id/batch - Allocate course batch cohort
router.patch('/enrollments/requests/:id/batch', hrController.assignBatch);

// PATCH /api/v1/hr/documents/:docId/verify - Verify student uploaded document
router.patch('/documents/:docId/verify', hrController.verifyDocument);

// POST /api/v1/hr/enrollments/requests/:id/request-documents - Dispatches alert email
router.post('/enrollments/requests/:id/request-documents', hrController.requestMissingDocuments);

// POST /api/v1/hr/enrollments/requests/:id/send-reminder - Dispatches email reminders
router.post('/enrollments/requests/:id/send-reminder', hrController.sendReminder);

// PATCH /api/v1/hr/enrollments/:id/clearance - Issue/hold clearances and certificates
router.patch('/enrollments/:id/clearance', hrController.updateEnrollmentClearance);

// GET /api/v1/hr/feedback - Student ratings and reviews
router.get('/feedback', hrController.getAllFeedbacks);

// POST /api/v1/hr/feedback/:id/reply - Dispatch manager reply
router.post('/feedback/:id/reply', hrController.replyToFeedback);

// GET /api/v1/hr/audit-logs - Configuration log tracking
router.get('/audit-logs', hrController.getAllAuditLogs);

module.exports = router;
