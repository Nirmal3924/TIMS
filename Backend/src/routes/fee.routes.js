const express = require('express');
const router = express.Router();

const feeController = require('../controllers/fee.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// ============================================
// PUBLIC ROUTES (No Authentication Required)
// ============================================
// Add public routes here if needed

// ============================================
// AUTHENTICATED ROUTES
// ============================================
router.use(authenticate);

// ============================================
// STATISTICS & ANALYTICS
// ============================================

// GET /api/v1/fees/stats - Get overall fee statistics
router.get('/stats', feeController.getFeeStats);

// GET /api/v1/fees/overdue - Get overdue fees
router.get('/overdue', authorize('ADMIN'), feeController.getOverdueFees);

// ============================================
// READ OPERATIONS
// ============================================

// GET /api/v1/fees - Get all fees with pagination and filters
router.get('/', feeController.getAllFees);

// GET /api/v1/fees/student/:studentId - Get fees by student ID
router.get('/student/:studentId', feeController.getFeesByStudentId);

// GET /api/v1/fees/student/:studentId/pending - Get pending fees for a student
router.get('/student/:studentId/pending', feeController.getPendingFeesByStudentId);

// GET /api/v1/fees/receipt/:receiptNumber - Get fee by receipt number
router.get('/receipt/:receiptNumber', feeController.getFeeByReceiptNumber);

// GET /api/v1/fees/:id - Get fee by ID
router.get('/:id', feeController.getFeeById);

// ============================================
// CREATE OPERATIONS (Admin Only)
// ============================================

// POST /api/v1/fees - Create new fee record
router.post('/', authorize('ADMIN'), feeController.createFee);

// POST /api/v1/fees/:id/payment - Record a payment against a fee
router.post('/:id/payment', authorize('ADMIN'), feeController.recordPayment);

// ============================================
// UPDATE OPERATIONS (Admin Only)
// ============================================

// PUT /api/v1/fees/:id - Update fee record
router.put('/:id', authorize('ADMIN'), feeController.updateFee);

// PATCH /api/v1/fees/:id/amount - Adjust fee amount
router.patch('/:id/amount', authorize('ADMIN'), feeController.adjustFeeAmount);

// ============================================
// DELETE OPERATIONS (Admin Only)
// ============================================

// DELETE /api/v1/fees/:id - Delete fee record
router.delete('/:id', authorize('ADMIN'), feeController.deleteFee);

module.exports = router;