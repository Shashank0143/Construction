const router = require('express').Router();
const { PayrollController } = require('../controller');
const { authenticate, authorize, validateObjectId } = require('../middleware');

// Get payroll
router.get('/', authenticate, PayrollController.getPayroll);

// Get payroll summary
router.get('/summary', authenticate, PayrollController.getPayrollSummary);

// Generate payroll
router.post('/generate', authenticate, authorize('ADMIN', 'SUPERADMIN', 'HR', 'MANAGER'), PayrollController.generatePayroll);

// Get payroll by ID
router.get('/:payrollId', authenticate, validateObjectId('payrollId'), PayrollController.getPayrollById);

// Update payroll
router.put('/:payrollId', authenticate, validateObjectId('payrollId'), PayrollController.updatePayroll);

// Mark as paid
router.patch('/:payrollId/pay', authenticate, authorize('ADMIN', 'SUPERADMIN', 'HR'), validateObjectId('payrollId'), PayrollController.markPayrollPaid);

// Download salary slip
router.get('/:payrollId/slip', authenticate, validateObjectId('payrollId'), PayrollController.downloadSalarySlip);

module.exports = router;