const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const UserDashboardController = require('../controller/UserDashboardController');

// All routes require authentication
router.use(authenticate);

// Dashboard summary
router.get('/dashboard', UserDashboardController.getMyDashboard);

// Profile
router.get('/profile', UserDashboardController.getMyProfile);

// Attendance
router.get('/attendance', UserDashboardController.getMyAttendance);

// Leaves
router.get('/leaves', UserDashboardController.getMyLeaves);
router.post('/leaves/apply', UserDashboardController.applyLeave);

// Salary
router.get('/salary', UserDashboardController.getMySalary);

module.exports = router;
