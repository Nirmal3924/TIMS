const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Apply JWT authentication middleware to all payment routes
router.use(authenticate);

// Student role checks for order creation and verification
router.post('/create-order', authorize('STUDENT'), paymentController.createOrder);
router.post('/verify', authorize('STUDENT'), paymentController.verifyPayment);

module.exports = router;
