const router = require('express').Router();
const { LeaveController } = require('../controller');
const { authenticate, validateObjectId } = require('../middleware');

// All routes require authentication
router.use(authenticate);

// User routes
router.get('/my', LeaveController.getMyLeaves);
router.post('/', LeaveController.createLeave);

// Get all leave requests (admin/hr)
router.get('/', LeaveController.getLeaves);

// Get leave summary/statistics
router.get('/summary', LeaveController.getLeaveSummary);

// Get leave balance for a user
router.get('/balance/:userId', validateObjectId('userId'), LeaveController.getLeaveBalance);

// Single leave operations
router.get('/:leaveId', validateObjectId('leaveId'), LeaveController.getLeaveById);
router.put('/:leaveId', validateObjectId('leaveId'), LeaveController.updateLeave);
router.delete('/:leaveId', validateObjectId('leaveId'), LeaveController.deleteLeave);

// Approval workflow
router.post('/:leaveId/approve', validateObjectId('leaveId'), LeaveController.approveLeave);
router.post('/:leaveId/reject', validateObjectId('leaveId'), LeaveController.rejectLeave);
router.post('/:leaveId/cancel', validateObjectId('leaveId'), LeaveController.cancelLeave);

module.exports = router;
