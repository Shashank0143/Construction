const router = require('express').Router();
const { AttendanceController } = require('../controller');
const { authenticate, validateObjectId } = require('../middleware');

// User check-in/check-out (requires auth)
router.post('/check-in', authenticate, AttendanceController.checkIn);
router.post('/check-out', authenticate, AttendanceController.checkOut);

// Get today's attendance for current user
router.get('/today', authenticate, AttendanceController.getTodayAttendance);

// Get current user's attendance history
router.get('/history', authenticate, AttendanceController.getAttendanceHistory);

// Get current user's monthly summary
router.get('/monthly-summary', authenticate, AttendanceController.getMonthlySummary);

// Admin routes for attendance management
router.get('/', authenticate, AttendanceController.getAttendance);
router.get('/range', authenticate, AttendanceController.getAttendanceByRange);
router.post('/manual', authenticate, AttendanceController.addManualAttendance);

// Get specific user's attendance summary
router.get('/user/:userId/summary', authenticate, validateObjectId('userId'), AttendanceController.getUserAttendanceSummary);

// Update/delete attendance record
router.put('/:attendanceId', authenticate, validateObjectId('attendanceId'), AttendanceController.updateAttendance);
router.delete('/:attendanceId', authenticate, validateObjectId('attendanceId'), AttendanceController.deleteAttendance);

module.exports = router;