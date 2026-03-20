const express = require('express');
const router = express.Router();
const { authenticate, isAdmin } = require('../middleware/auth');
const AdvancePaymentController = require('../controller/AdvancePaymentController');

// User routes (must be authenticated)
router.get('/my', authenticate, AdvancePaymentController.getMyAdvancePayments);
router.post('/apply', authenticate, AdvancePaymentController.applyAdvancePayment);
router.patch('/:id/cancel', authenticate, AdvancePaymentController.cancelAdvancePayment);

// Admin routes
router.get('/', authenticate, isAdmin, AdvancePaymentController.getAdvancePayments);
router.get('/:id', authenticate, AdvancePaymentController.getAdvancePaymentById);
router.patch('/:id/approve', authenticate, isAdmin, AdvancePaymentController.approveAdvancePayment);
router.patch('/:id/reject', authenticate, isAdmin, AdvancePaymentController.rejectAdvancePayment);
router.patch('/:id/disburse', authenticate, isAdmin, AdvancePaymentController.disburseAdvancePayment);

module.exports = router;
