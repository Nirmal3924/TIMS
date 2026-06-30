const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignment.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateBody, validateQuery, validate } = require('../middleware/validate.middleware');
const { 
  createAssignmentSchema, 
  updateAssignmentSchema, 
  listAssignmentsQuerySchema,
  createSubmissionSchema,
  updateSubmissionSchema,
  evaluateSubmissionSchema,
  uuidParamSchema
} = require('../validations/assignment.validation');

const assignmentUpload = require('../config/multer.assignment.config');
const submissionUpload = require('../config/multer.submission.config');

// Authenticate all assignment routes
router.use(authenticate);

// ============================================
// ASSIGNMENT MANAGEMENT (Trainer / Admin)
// ============================================

router.post(
  '/', 
  authorize('ADMIN', 'TRAINER'), 
  assignmentUpload.array('files', 10),
  validate({ body: createAssignmentSchema }),
  assignmentController.createAssignment
);

router.get(
  '/', 
  validate({ query: listAssignmentsQuerySchema }),
  assignmentController.listAssignments
);

router.get(
  '/:id', 
  validate({ params: uuidParamSchema }),
  assignmentController.getAssignment
);

router.put(
  '/:id', 
  authorize('ADMIN', 'TRAINER'), 
  assignmentUpload.array('files', 10),
  validate({ params: uuidParamSchema, body: updateAssignmentSchema }),
  assignmentController.updateAssignment
);

router.delete(
  '/:id', 
  authorize('ADMIN', 'TRAINER'), 
  validate({ params: uuidParamSchema }),
  assignmentController.deleteAssignment
);

router.patch(
  '/:id/publish',
  authorize('ADMIN', 'TRAINER'),
  validate({ params: uuidParamSchema }),
  assignmentController.publishAssignment
);

router.patch(
  '/:id/unpublish',
  authorize('ADMIN', 'TRAINER'),
  validate({ params: uuidParamSchema }),
  assignmentController.unpublishAssignment
);

router.get(
  '/:id/submissions',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate({ params: uuidParamSchema }),
  assignmentController.getSubmissions
);

router.get(
  '/:id/analytics',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate({ params: uuidParamSchema }),
  assignmentController.getAnalytics
);

// ============================================
// SUBMISSION EVALUATION (Trainer / Admin)
// ============================================

router.get(
  '/submissions/:id',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate({ params: uuidParamSchema }),
  assignmentController.getSubmissionDetail
);

router.patch(
  '/submissions/:id/evaluate',
  authorize('ADMIN', 'TRAINER'),
  validate({ params: uuidParamSchema, body: evaluateSubmissionSchema }),
  assignmentController.evaluateSubmission
);

router.patch(
  '/submissions/:id/re-evaluate',
  authorize('ADMIN', 'TRAINER'),
  validate({ params: uuidParamSchema, body: evaluateSubmissionSchema }),
  assignmentController.reEvaluateSubmission
);

// ============================================
// STUDENT SUBMISSION ENDPOINTS
// ============================================

router.get(
  '/student/my-assignments',
  authorize('STUDENT'),
  assignmentController.getStudentAssignments
);

router.get(
  '/student/:id',
  authorize('STUDENT'),
  validate({ params: uuidParamSchema }),
  assignmentController.getStudentAssignment
);

router.post(
  '/student/:id/submit',
  authorize('STUDENT'),
  submissionUpload.array('files', 10),
  validate({ params: uuidParamSchema, body: createSubmissionSchema }),
  assignmentController.submitAssignment
);

router.put(
  '/student/submissions/:id',
  authorize('STUDENT'),
  submissionUpload.array('files', 10),
  validate({ params: uuidParamSchema, body: updateSubmissionSchema }),
  assignmentController.updateSubmission
);

router.delete(
  '/student/submissions/:id',
  authorize('STUDENT'),
  validate({ params: uuidParamSchema }),
  assignmentController.deleteSubmission
);

// ============================================
// FILE DOWNLOADS
// ============================================

router.get(
  '/files/:fileId/download',
  assignmentController.downloadFile
);

module.exports = router;
