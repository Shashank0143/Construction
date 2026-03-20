const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  
  // Date
  attendanceDate: { 
    type: Date, 
    required: true, 
    default: () => new Date().toISOString().split('T')[0]
  },
  
  // Check-in Details
  checkInTime: Date,
  checkInLatitude: Number,
  checkInLongitude: Number,
  checkInAddress: String,
  checkInSelfieUrl: String,
  checkInDeviceInfo: mongoose.Schema.Types.Mixed,
  
  // Check-out Details
  checkOutTime: Date,
  checkOutLatitude: Number,
  checkOutLongitude: Number,
  checkOutAddress: String,
  checkOutSelfieUrl: String,
  checkOutDeviceInfo: mongoose.Schema.Types.Mixed,
  
  // Calculated Fields
  workDurationMinutes: { type: Number, default: 0 },
  overtimeMinutes: { type: Number, default: 0 },
  isLate: { type: Boolean, default: false },
  lateMinutes: { type: Number, default: 0 },
  
  // Status
  status: { 
    type: String, 
    enum: ['Present', 'Absent', 'Half-Day', 'Leave', 'Late'],
    default: 'Present'
  },
  remarks: String,
  
  // Manual Entry
  isManualEntry: { type: Boolean, default: false },
  manualEntryBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  manualEntryReason: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound unique index - one attendance per user per day
attendanceSchema.index({ userId: 1, attendanceDate: 1 }, { unique: true });
attendanceSchema.index({ userId: 1 });
attendanceSchema.index({ attendanceDate: 1 });
attendanceSchema.index({ projectId: 1 });
attendanceSchema.index({ status: 1 });

// Method to check-in
attendanceSchema.statics.checkIn = async function(userId, checkInData) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Check if already checked in today
  const existing = await this.findOne({ 
    userId, 
    attendanceDate: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
  });
  
  if (existing && existing.checkInTime) {
    return { 
      success: false, 
      message: 'Already checked in today',
      data: existing
    };
  }
  
  const User = mongoose.model('User');
  const user = await User.findById(userId);
  if (!user) {
    return { success: false, message: 'User not found' };
  }
  
  if (user.status !== 'Active') {
    return { success: false, message: 'User account is not active' };
  }
  
  // Calculate if late
  const now = new Date();
  let isLate = false;
  let lateMinutes = 0;
  
  if (user.expectedCheckInTime) {
    const [hours, minutes] = user.expectedCheckInTime.split(':').map(Number);
    const expectedTime = new Date();
    expectedTime.setHours(hours, minutes, 0, 0);
    
    if (now > expectedTime) {
      isLate = true;
      lateMinutes = Math.floor((now - expectedTime) / (1000 * 60));
    }
  }
  
  const attendance = await this.findOneAndUpdate(
    { userId, attendanceDate: today },
    {
      $set: {
        userId,
        projectId: checkInData.projectId || user.projectId,
        attendanceDate: today,
        checkInTime: now,
        checkInLatitude: checkInData.latitude,
        checkInLongitude: checkInData.longitude,
        checkInAddress: checkInData.address,
        checkInSelfieUrl: checkInData.selfieUrl,
        checkInDeviceInfo: checkInData.deviceInfo,
        isLate,
        lateMinutes,
        status: 'Present'
      }
    },
    { upsert: true, new: true }
  );
  
  return {
    success: true,
    message: 'Checked in successfully',
    data: {
      attendanceId: attendance._id,
      checkInTime: attendance.checkInTime,
      isLate,
      lateMinutes
    }
  };
};

// Method to check-out
attendanceSchema.statics.checkOut = async function(userId, checkOutData) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const attendance = await this.findOne({ 
    userId, 
    attendanceDate: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
  });
  
  if (!attendance || !attendance.checkInTime) {
    return { success: false, message: 'No check-in found for today' };
  }
  
  if (attendance.checkOutTime) {
    return { success: false, message: 'Already checked out today' };
  }
  
  const User = mongoose.model('User');
  const user = await User.findById(userId);
  
  const now = new Date();
  const workDurationMinutes = Math.floor((now - attendance.checkInTime) / (1000 * 60));
  
  let overtimeMinutes = 0;
  if (user && user.workingHoursPerDay) {
    const expectedMinutes = user.workingHoursPerDay * 60;
    overtimeMinutes = Math.max(0, workDurationMinutes - expectedMinutes);
  }
  
  attendance.checkOutTime = now;
  attendance.checkOutLatitude = checkOutData.latitude;
  attendance.checkOutLongitude = checkOutData.longitude;
  attendance.checkOutAddress = checkOutData.address;
  attendance.checkOutSelfieUrl = checkOutData.selfieUrl;
  attendance.checkOutDeviceInfo = checkOutData.deviceInfo;
  attendance.workDurationMinutes = workDurationMinutes;
  attendance.overtimeMinutes = overtimeMinutes;
  
  await attendance.save();
  
  return {
    success: true,
    message: 'Checked out successfully',
    data: {
      attendanceId: attendance._id,
      checkOutTime: attendance.checkOutTime,
      workDurationMinutes,
      overtimeMinutes
    }
  };
};

// Get monthly summary
attendanceSchema.statics.getMonthlySummary = async function(userId, month, year) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);
  
  const records = await this.find({
    userId,
    attendanceDate: { $gte: startDate, $lte: endDate }
  });
  
  const summary = {
    presentDays: 0,
    absentDays: 0,
    halfDays: 0,
    leaveDays: 0,
    lateDays: 0,
    totalWorkHours: 0,
    totalOvertimeHours: 0
  };
  
  records.forEach(record => {
    switch (record.status) {
      case 'Present':
        summary.presentDays++;
        break;
      case 'Absent':
        summary.absentDays++;
        break;
      case 'Half-Day':
        summary.halfDays++;
        break;
      case 'Leave':
        summary.leaveDays++;
        break;
    }
    if (record.isLate) summary.lateDays++;
    summary.totalWorkHours += (record.workDurationMinutes || 0) / 60;
    summary.totalOvertimeHours += (record.overtimeMinutes || 0) / 60;
  });
  
  return {
    success: true,
    data: {
      presentDays: summary.presentDays,
      absentDays: summary.absentDays,
      halfDays: summary.halfDays,
      leaveDays: summary.leaveDays,
      lateDays: summary.lateDays,
      totalWorkHours: Math.round(summary.totalWorkHours * 10) / 10,
      totalOvertimeHours: Math.round(summary.totalOvertimeHours * 10) / 10
    }
  };
};

const Attendance = mongoose.model('Attendance', attendanceSchema);

module.exports = Attendance;
