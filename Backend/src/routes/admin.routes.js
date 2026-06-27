const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// All admin routes require authentication and ADMIN role
router.use(authenticate, authorize(['ADMIN', 'HR']));

// GET /api/v1/admin/stats - Get user statistics
router.get('/stats', adminController.getStats);

// GET /api/v1/admin/users - Get all users
router.get('/users', adminController.getAllUsers);

// GET /api/v1/admin/users/status/:status - Get users by status
router.get('/users/status/:status', adminController.getUsersByStatus);

// PUT /api/v1/admin/users/:userId/approve - Approve a user
router.put('/users/:userId/approve', adminController.approveUser);

// PUT /api/v1/admin/users/:userId/reject - Reject a user
router.put('/users/:userId/reject', adminController.rejectUser);

module.exports = router;