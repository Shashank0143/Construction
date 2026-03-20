const { User, Attendance, Leave, Payroll, AdvancePayment } = require('../models');

// Get user's own profile
exports.getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId)
      .select('-password')
      .populate('projectId', 'name code')
      .populate('departmentId', 'name code');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get my profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch profile' 
    });
  }
};

// Get user's monthly attendance
exports.getMyAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const { month, year } = req.query;
    
    // Default to current month
    const targetMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const targetYear = year ? parseInt(year) : new Date().getFullYear();
    
    // Calculate start and end dates
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);
    
    const attendance = await Attendance.find({
      userId,
      attendanceDate: {
        $gte: startDate,
        $lte: endDate
      }
    }).sort({ attendanceDate: 1 });
    
    // Calculate summary
    const totalDays = endDate.getDate();
    const presentDays = attendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const absentDays = attendance.filter(a => a.status === 'Absent').length;
    const halfDays = attendance.filter(a => a.status === 'Half-Day').length;
    const leaveDays = attendance.filter(a => a.status === 'Leave').length;
    const lateDays = attendance.filter(a => a.status === 'Late' || a.isLate).length;
    
    // Generate calendar data
    const calendarData = [];
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(targetYear, targetMonth - 1, day);
      const dateStr = date.toISOString().split('T')[0];
      const dayOfWeek = date.getDay();
      const isSunday = dayOfWeek === 0;
      
      const record = attendance.find(a => {
        const attDate = new Date(a.attendanceDate).toISOString().split('T')[0];
        return attDate === dateStr;
      });
      
      calendarData.push({
        date: dateStr,
        day,
        dayOfWeek,
        isSunday,
        status: record?.status || (isSunday ? 'Holiday' : (date > new Date() ? 'Upcoming' : 'Absent')),
        checkInTime: record?.checkInTime,
        checkOutTime: record?.checkOutTime,
        workDuration: record?.workDurationMinutes,
        isLate: record?.isLate,
        lateMinutes: record?.lateMinutes
      });
    }
    
    res.json({
      month: targetMonth,
      year: targetYear,
      summary: {
        totalDays,
        presentDays,
        absentDays,
        halfDays,
        leaveDays,
        lateDays,
        workingDays: totalDays - calendarData.filter(d => d.isSunday).length
      },
      attendance: calendarData,
      rawRecords: attendance
    });
  } catch (error) {
    console.error('Get my attendance error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch attendance' 
    });
  }
};

// Get user's leaves
exports.getMyLeaves = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year } = req.query;
    
    const filter = { userId };
    
    if (year) {
      const startOfYear = new Date(parseInt(year), 0, 1);
      const endOfYear = new Date(parseInt(year), 11, 31, 23, 59, 59);
      filter.startDate = { $gte: startOfYear, $lte: endOfYear };
    }
    
    const leaves = await Leave.find(filter)
      .populate('approvedBy', 'firstName lastName fullName')
      .sort({ createdAt: -1 });
    
    // Calculate leave balance (assuming 24 days per year)
    const totalLeaveAllowed = 24;
    const approvedLeaves = leaves.filter(l => l.status === 'Approved');
    const usedLeaveDays = approvedLeaves.reduce((sum, l) => sum + (l.days || 0), 0);
    const pendingLeaves = leaves.filter(l => l.status === 'Pending');
    const pendingDays = pendingLeaves.reduce((sum, l) => sum + (l.days || 0), 0);
    
    res.json({
      leaves,
      balance: {
        total: totalLeaveAllowed,
        used: usedLeaveDays,
        pending: pendingDays,
        remaining: totalLeaveAllowed - usedLeaveDays
      }
    });
  } catch (error) {
    console.error('Get my leaves error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch leaves' 
    });
  }
};

// Apply for leave
exports.applyLeave = async (req, res) => {
  try {
    const userId = req.user.id;
    const { leaveType, startDate, endDate, reason, isHalfDay } = req.body;
    
    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }
    
    // Calculate days
    const start = new Date(startDate);
    const end = new Date(endDate);
    let days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (isHalfDay) days = 0.5;
    
    // Get user's project
    const user = await User.findById(userId);
    
    const leave = new Leave({
      userId,
      projectId: user?.projectId,
      leaveType,
      startDate: start,
      endDate: end,
      days,
      reason,
      isHalfDay: isHalfDay || false,
      status: 'Pending'
    });
    
    await leave.save();
    
    res.status(201).json({
      success: true,
      message: 'Leave application submitted successfully',
      data: leave
    });
  } catch (error) {
    console.error('Apply leave error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to submit leave application' 
    });
  }
};

// Get user's salary/payroll
exports.getMySalary = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year } = req.query;
    
    const filter = { userId };
    
    if (year) {
      filter.year = parseInt(year);
    }
    
    const payroll = await Payroll.find(filter)
      .sort({ year: -1, month: -1 });
    
    // Get latest salary structure from user
    const user = await User.findById(userId).select('salary basicSalary');
    
    // Calculate totals for the year
    const currentYear = year || new Date().getFullYear();
    const yearPayroll = payroll.filter(p => p.year === parseInt(currentYear));
    const totalEarnings = yearPayroll.reduce((sum, p) => sum + (p.netPay || 0), 0);
    const totalDeductions = yearPayroll.reduce((sum, p) => sum + (p.totalDeductions || 0), 0);
    
    res.json({
      payroll,
      currentSalary: user?.salary || user?.basicSalary || 0,
      yearSummary: {
        year: currentYear,
        totalEarnings,
        totalDeductions,
        monthsPaid: yearPayroll.filter(p => p.status === 'Paid').length
      }
    });
  } catch (error) {
    console.error('Get my salary error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch salary details' 
    });
  }
};

// Get user's dashboard summary
exports.getMyDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    
    // Get user profile
    const user = await User.findById(userId)
      .select('-password')
      .populate('projectId', 'name code')
      .populate('departmentId', 'name code');
    
    // Get current month attendance
    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59);
    
    const attendance = await Attendance.find({
      userId,
      attendanceDate: { $gte: startOfMonth, $lte: endOfMonth }
    });
    
    const presentDays = attendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const absentDays = attendance.filter(a => a.status === 'Absent').length;
    
    // Get pending leaves
    const pendingLeaves = await Leave.countDocuments({ userId, status: 'Pending' });
    
    // Get approved leaves this year
    const startOfYear = new Date(currentYear, 0, 1);
    const approvedLeaves = await Leave.find({
      userId,
      status: 'Approved',
      startDate: { $gte: startOfYear }
    });
    const usedLeaveDays = approvedLeaves.reduce((sum, l) => sum + (l.days || 0), 0);
    
    // Get pending advance requests
    const pendingAdvances = await AdvancePayment.countDocuments({ userId, status: 'Pending' });
    
    // Get last month salary
    const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const lastMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    const lastSalary = await Payroll.findOne({
      userId,
      month: lastMonth,
      year: lastMonthYear
    });
    
    // Today's attendance
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = await Attendance.findOne({
      userId,
      attendanceDate: {
        $gte: new Date(today),
        $lt: new Date(new Date(today).getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    res.json({
      user,
      attendance: {
        presentDays,
        absentDays,
        totalWorkingDays: endOfMonth.getDate(),
        todayStatus: todayAttendance?.status || 'Not Marked',
        todayCheckIn: todayAttendance?.checkInTime,
        todayCheckOut: todayAttendance?.checkOutTime
      },
      leaves: {
        pending: pendingLeaves,
        used: usedLeaveDays,
        remaining: 24 - usedLeaveDays
      },
      advances: {
        pending: pendingAdvances
      },
      salary: {
        lastMonth: lastSalary?.netPay || 0,
        status: lastSalary?.status || 'N/A'
      }
    });
  } catch (error) {
    console.error('Get my dashboard error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch dashboard data' 
    });
  }
};
