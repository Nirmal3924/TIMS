const express = require('express');
const router = express.Router();
const feeController = require('../controllers/fee.controller');
const { authorize } = require('../middleware/auth.middleware');

// Note: gateway security middleware handles authenticate.
// We configure role-based access rules.

// Stats & Reports
router.get('/stats', feeController.getFeeStats);
router.get('/reports/download', authorize('ADMIN', 'HR'), feeController.downloadReport);

// Fee Structures
router.get('/structures', feeController.getAllStructures);
router.get('/structures/:courseId', feeController.getStructureByCourseId);
router.post('/structures', authorize('ADMIN', 'HR'), feeController.createStructure);
router.put('/structures/:id', authorize('ADMIN', 'HR'), feeController.updateStructure);
router.delete('/structures/:id', authorize('ADMIN', 'HR'), feeController.deleteStructure);

// Student Fees
router.get('/', feeController.getStudentFees);
router.get('/:id', feeController.getStudentFeeById);
router.post('/', authorize('ADMIN', 'HR'), feeController.createStudentFee);
router.patch('/:id/discount', authorize('ADMIN', 'HR'), feeController.applyDiscount);

// Payments & Receipts
router.get('/payments', feeController.getPayments);
router.get('/payments/student/:studentId', feeController.getPaymentsByStudentId);
router.get('/payments/:id', feeController.getPaymentById);
router.post('/payments', authorize('ADMIN', 'HR'), feeController.recordPayment);

router.get('/payments/:id/receipt', feeController.downloadReceipt);
router.get('/payments/:id/download-receipt', feeController.downloadReceipt);

// Refunds
router.get('/refunds', feeController.getRefundRequests);
router.post('/refunds', authorize('ADMIN', 'HR'), feeController.createRefundRequest);
router.patch('/refunds/:id/approve', authorize('ADMIN', 'HR'), feeController.approveRefund);
router.patch('/refunds/:id/reject', authorize('ADMIN', 'HR'), feeController.rejectRefund);

module.exports = router;