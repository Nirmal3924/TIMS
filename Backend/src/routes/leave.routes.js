const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leave.controller');
const upload = require('../config/multer.leaves.config');
const { authorize } = require('../middleware/auth.middleware');

// All routes require authentication (mounted via secureGateway)
router.post('/', upload.single('file'), leaveController.applyLeave);
router.get('/stats', leaveController.getStats);
router.get('/:id/download', leaveController.downloadAttachment);
router.get('/:id', leaveController.getLeaveRequestById);
router.get('/', leaveController.getLeaveRequests);

router.patch('/:id/review', authorize('ADMIN', 'HR'), leaveController.reviewLeave);

module.exports = router;
