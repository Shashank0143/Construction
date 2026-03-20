const { Attendance } = require('../models');

// Check-in
exports.checkIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const { latitude, longitude, address, selfieUrl, deviceInfo, projectId } = req.body;
    
    const result = await Attendance.checkIn(userId, {
      latitude,
      longitude,
      address,
      selfieUrl,
      deviceInfo,
      projectId
    });
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to check in' 
    });
  }
};

// Check-out
exports.checkOut = async (req, res) => {
  try {
    const userId = req.user.id;
    const { latitude, longitude, address, selfieUrl, deviceInfo } = req.body;
    
    const result = await Attendance.checkOut(userId, {
      latitude,
      longitude,
      address,
      selfieUrl,
      deviceInfo
    });
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to check out' 
    });
  }
};

// Get today's attendance
exports.getTodayAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const attendance = await Attendance.findOne({
      userId,
      attendanceDate: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
    });
    
    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get today attendance error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch attendance' 
    });
  }
};

// Get attendance history
exports.getAttendanceHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate, limit = 30 } = req.query;
    
    const filter = { userId };
    if (startDate || endDate) {
      filter.attendanceDate = {};
      if (startDate) filter.attendanceDate.$gte = new Date(startDate);
      if (endDate) filter.attendanceDate.$lte = new Date(endDate);
    }
    
    const attendance = await Attendance.find(filter)
      .sort({ attendanceDate: -1 })
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance history error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch attendance history' 
    });
  }
};

// Get monthly summary
exports.getMonthlySummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const { month, year } = req.query;
    
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = parseInt(year) || new Date().getFullYear();
    
    const result = await Attendance.getMonthlySummary(userId, m, y);
    res.json(result);
  } catch (error) {
    console.error('Get monthly summary error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch monthly summary' 
    });
  }
};

// Get attendance by project (admin)
exports.getAttendance = async (req, res) => {
  try {
    const { projectId, date } = req.query;
    
    const queryDate = date ? new Date(date) : new Date();
    queryDate.setHours(0, 0, 0, 0);
    
    const filter = {
      attendanceDate: { 
        $gte: queryDate, 
        $lt: new Date(queryDate.getTime() + 24 * 60 * 60 * 1000) 
      }
    };
    if (projectId) filter.projectId = projectId;
    
    const attendance = await Attendance.find(filter)
      .populate('userId', 'firstName lastName employeeId designation')
      .sort({ 'userId.firstName': 1 });
    
    res.json(attendance);
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch attendance' 
    });
  }
};

// Get attendance by date range
exports.getAttendanceByRange = async (req, res) => {
  try {
    const { projectId, startDate, endDate } = req.query;
    
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (startDate || endDate) {
      filter.attendanceDate = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        filter.attendanceDate.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.attendanceDate.$lte = end;
      }
    }
    
    const attendance = await Attendance.find(filter)
      .populate('userId', 'firstName lastName fullName employeeId designation role status')
      .sort({ attendanceDate: -1 });
    
    res.json(attendance);
  } catch (error) {
    console.error('Get attendance by range error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch attendance' 
    });
  }
};

// Add manual attendance
exports.addManualAttendance = async (req, res) => {
  try {
    const { userId, attendanceDate, status, checkInTime, checkOutTime, remarks } = req.body;
    
    const date = new Date(attendanceDate);
    date.setHours(0, 0, 0, 0);
    
    const attendance = await Attendance.findOneAndUpdate(
      { userId, attendanceDate: date },
      {
        $set: {
          userId,
          attendanceDate: date,
          status: status || 'Present',
          checkInTime: checkInTime ? new Date(checkInTime) : undefined,
          checkOutTime: checkOutTime ? new Date(checkOutTime) : undefined,
          remarks,
          isManualEntry: true,
          manualEntryBy: req.user.id,
          manualEntryReason: remarks
        }
      },
      { upsert: true, new: true }
    );
    
    res.json({
      success: true,
      message: 'Attendance recorded successfully',
      data: attendance
    });
  } catch (error) {
    console.error('Add manual attendance error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to add attendance' 
    });
  }
};

// Update attendance
exports.updateAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const updateData = req.body;
    
    const attendance = await Attendance.findByIdAndUpdate(
      attendanceId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!attendance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Attendance record not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Attendance updated successfully',
      data: attendance
    });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update attendance' 
    });
  }
};

// Delete attendance
exports.deleteAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    
    const attendance = await Attendance.findByIdAndDelete(attendanceId);
    
    if (!attendance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Attendance record not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Attendance deleted successfully'
    });
  } catch (error) {
    console.error('Delete attendance error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete attendance' 
    });
  }
};

// Get user attendance summary
exports.getUserAttendanceSummary = async (req, res) => {
  try {
    const { userId } = req.params;
    const { month } = req.query;
    
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = new Date().getFullYear();
    
    const result = await Attendance.getMonthlySummary(userId, m, y);
    res.json(result);
  } catch (error) {
    console.error('Get user summary error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch summary' 
    });
  }
};
