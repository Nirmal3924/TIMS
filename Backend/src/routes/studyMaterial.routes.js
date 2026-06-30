const express = require('express');
const router = express.Router();
const studyMaterialController = require('../controllers/studyMaterial.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateBody, validateQuery, validate } = require('../middleware/validate.middleware');
const { 
  createStudyMaterialSchema, 
  updateStudyMaterialSchema, 
  listStudyMaterialsQuerySchema 
} = require('../validations/studyMaterial.validation');

const studyMaterialUpload = require('../config/multer.study.config');

// Authenticated boundary
router.use(authenticate);

// ============================================
// TRAINER / ADMIN / HR PATHS
// ============================================

router.post(
  '/',
  authorize('ADMIN', 'TRAINER'),
  studyMaterialUpload.array('files', 10),
  validate({ body: createStudyMaterialSchema }),
  studyMaterialController.createMaterial
);

router.get(
  '/',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate({ query: listStudyMaterialsQuerySchema }),
  studyMaterialController.listMaterials
);

router.get(
  '/trainer/stats',
  authorize('TRAINER'),
  studyMaterialController.getTrainerOverview
);

router.get(
  '/:id',
  authorize('ADMIN', 'HR', 'TRAINER'),
  studyMaterialController.getMaterial
);

router.put(
  '/:id',
  authorize('ADMIN', 'TRAINER'),
  studyMaterialUpload.array('files', 10),
  validate({ body: updateStudyMaterialSchema }),
  studyMaterialController.updateMaterial
);

router.delete(
  '/:id',
  authorize('ADMIN', 'TRAINER'),
  studyMaterialController.deleteMaterial
);

router.patch(
  '/:id/publish',
  authorize('ADMIN', 'TRAINER'),
  studyMaterialController.publishMaterial
);

router.patch(
  '/:id/unpublish',
  authorize('ADMIN', 'TRAINER'),
  studyMaterialController.unpublishMaterial
);

router.get(
  '/:id/analytics',
  authorize('ADMIN', 'HR', 'TRAINER'),
  studyMaterialController.getAnalytics
);

// ============================================
// STUDENT PATHS
// ============================================

router.get(
  '/student/my-materials',
  authorize('STUDENT'),
  validate({ query: listStudyMaterialsQuerySchema }),
  studyMaterialController.listMaterials
);

router.get(
  '/student/:id',
  authorize('STUDENT'),
  studyMaterialController.getMaterial
);

router.post(
  '/:id/view',
  authorize('STUDENT'),
  studyMaterialController.trackView
);

router.post(
  '/:id/download',
  authorize('STUDENT'),
  studyMaterialController.trackDownload
);

// ============================================
// DOWNLOAD ACTION
// ============================================

router.get(
  '/files/:fileId/download',
  studyMaterialController.downloadFile
);

module.exports = router;
