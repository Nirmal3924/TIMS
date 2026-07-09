const express = require('express');
const router = express.Router();
const documentController = require('../controllers/document.controller');
const upload = require('../config/multer/documents');
const { authorize } = require('../middleware/auth.middleware');

// All routes are already authenticated by secureGateway.middleware
// Verify, Reject, and Request Re-upload are ADMIN/HR only
router.post('/upload', upload.single('file'), documentController.uploadDocument);
router.post('/reupload/:id', upload.single('file'), documentController.reuploadDocument);

router.patch('/:id/verify', authorize('ADMIN', 'HR'), documentController.verifyDocument);
router.patch('/:id/reject', authorize('ADMIN', 'HR'), documentController.rejectDocument);
router.patch('/:id/request-reupload', authorize('ADMIN', 'HR'), documentController.requestReupload);

router.get('/stats', documentController.getStats);
router.get('/:id/history', documentController.getDocumentHistory);
router.get('/:id/download', documentController.downloadDocument);
router.get('/:id', documentController.getDocumentById);
router.get('/', documentController.getAllDocuments);

module.exports = router;
