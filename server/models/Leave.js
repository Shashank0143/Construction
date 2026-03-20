const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  // Employee information
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  // Leave details
  leaveType: { 
    type: String, 
    required: true,
    enum: ['Sick Leave', 'Casual Leave', 'Annual Leave', 'Maternity Leave', 'Paternity Leave', 'Unpaid Leave', 'Compensatory Off', 'Emergency Leave'],
    default: 'Casual Leave'
  },
  
  // Date range
  startDate: { 
    type: Date, 
    required: true 
  },
  endDate: { 
    type: Date, 
    required: true 
  },
  totalDays: { 
    type: Number, 
    required: true,
    min: 0.5
  },
  
  // Half day option
  isHalfDay: { 
    type: Boolean, 
    default: false 
  },
  halfDayType: { 
    type: String, 
    enum: ['First Half', 'Second Half', null],
    default: null
  },
  
  // Request details
  reason: { 
    type: String, 
    required: true,
    trim: true
  },
  
  // Status tracking
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
    default: 'Pending'
  },
  
  // Approval workflow
  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  approvedAt: Date,
  rejectionReason: String,
  
  // Project association (optional)
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project' 
  },
  
  // Metadata
  appliedOn: { 
    type: Date, 
    default: Date.now 
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for employee name (populated)
leaveSchema.virtual('employeeName').get(function() {
  if (this.userId && typeof this.userId === 'object') {
    return this.userId.fullName || `${this.userId.firstName} ${this.userId.lastName || ''}`.trim();
  }
  return '';
});

// Index for efficient queries
leaveSchema.index({ userId: 1, startDate: -1 });
leaveSchema.index({ status: 1 });
leaveSchema.index({ startDate: 1, endDate: 1 });

// Static method to get leave balance (can be expanded)
leaveSchema.statics.getLeaveBalance = async function(userId, year) {
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);
  
  const leavesTaken = await this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        status: 'Approved',
        startDate: { $gte: startOfYear, $lte: endOfYear }
      }
    },
    {
      $group: {
        _id: '$leaveType',
        totalDays: { $sum: '$totalDays' }
      }
    }
  ]);
  
  // Default leave allocation per year (can be customized)
  const defaultAllocation = {
    'Sick Leave': 12,
    'Casual Leave': 12,
    'Annual Leave': 15,
    'Maternity Leave': 180,
    'Paternity Leave': 15,
    'Unpaid Leave': 365, // No limit essentially
    'Compensatory Off': 0,
    'Emergency Leave': 5
  };
  
  const balance = {};
  for (const type in defaultAllocation) {
    const taken = leavesTaken.find(l => l._id === type);
    balance[type] = {
      allocated: defaultAllocation[type],
      taken: taken ? taken.totalDays : 0,
      remaining: defaultAllocation[type] - (taken ? taken.totalDays : 0)
    };
  }
  
  return balance;
};

// Static method to check for overlapping leaves
leaveSchema.statics.hasOverlappingLeave = async function(userId, startDate, endDate, excludeId = null) {
  const query = {
    userId,
    status: { $in: ['Pending', 'Approved'] },
    $or: [
      { startDate: { $lte: endDate }, endDate: { $gte: startDate } }
    ]
  };
  
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  
  const count = await this.countDocuments(query);
  return count > 0;
};

module.exports = mongoose.model('Leave', leaveSchema);
