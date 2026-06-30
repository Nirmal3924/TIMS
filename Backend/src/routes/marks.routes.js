const express = require('express');
const router = express.Router();
const marksController = require('../controllers/marks.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { 
  createAssessmentSchema, 
  updateAssessmentSchema, 
  createMarkSchema, 
  updateMarkSchema, 
  bulkMarksSchema 
} = require('../validations/marks.validation');

// Authenticated boundary
router.use(authenticate);

// ============================================
// TRAINER / ADMIN / HR PATHS
// ============================================

router.post(
  '/assessments',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: createAssessmentSchema }),
  marksController.createAssessment
);

router.get(
  '/assessments',
  authorize('ADMIN', 'HR', 'TRAINER'),
  marksController.listAssessments
);

router.get(
  '/assessments/:id',
  authorize('ADMIN', 'HR', 'TRAINER'),
  marksController.getAssessment
);

router.put(
  '/assessments/:id',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: updateAssessmentSchema }),
  marksController.updateAssessment
);

router.delete(
  '/assessments/:id',
  authorize('ADMIN', 'TRAINER'),
  marksController.deleteAssessment
);

// Marks operations
router.post(
  '/',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: createMarkSchema }),
  marksController.addMark
);

router.post(
  '/bulk-upload',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: bulkMarksSchema }),
  marksController.bulkUpload
);

router.get(
  '/',
  authorize('ADMIN', 'HR', 'TRAINER'),
  marksController.listMarks
);

router.put(
  '/:id',
  authorize('ADMIN', 'TRAINER'),
  validate({ body: updateMarkSchema }),
  marksController.updateMark
);

router.delete(
  '/:id',
  authorize('ADMIN', 'TRAINER'),
  marksController.deleteMark
);

// Result publish triggers
router.patch(
  '/:assessmentId/publish',
  authorize('ADMIN', 'TRAINER'),
  marksController.publishResult
);

router.patch(
  '/:assessmentId/unpublish',
  authorize('ADMIN', 'TRAINER'),
  marksController.unpublishResult
);

// Report & Stats
router.get(
  '/:assessmentId/analytics',
  authorize('ADMIN', 'HR', 'TRAINER'),
  marksController.getAnalytics
);

router.get(
  '/:assessmentId/report',
  authorize('ADMIN', 'HR', 'TRAINER'),
  marksController.getReport
);

// ============================================
// STUDENT PATHS
// ============================================

router.get(
  '/student/my-results',
  authorize('STUDENT'),
  marksController.getStudentResults
);

module.exports = router;
