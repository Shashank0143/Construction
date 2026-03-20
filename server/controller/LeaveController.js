const { Leave, User } = require('../models');

// Create leave request
exports.createLeave = async (req, res) => {
  try {
    const { userId, leaveType, startDate, endDate, reason, isHalfDay, halfDayType, projectId } = req.body;
    
    // Validate required fields
    if (!userId || !leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, leaveType, startDate, endDate, reason'
      });
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Calculate total days
    let totalDays;
    if (isHalfDay) {
      totalDays = 0.5;
    } else {
      totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    }
    
    if (totalDays <= 0) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after or same as start date'
      });
    }
    
    // Check for overlapping leaves
    const hasOverlap = await Leave.hasOverlappingLeave(userId, start, end);
    if (hasOverlap) {
      return res.status(400).json({
        success: false,
        message: 'Leave request overlaps with an existing leave'
      });
    }
    
    const leave = new Leave({
      userId,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      reason,
      isHalfDay: isHalfDay || false,
      halfDayType: isHalfDay ? halfDayType : null,
      projectId,
      createdBy: req.user?.id || userId,
      appliedOn: new Date()
    });
    
    await leave.save();
    
    // Populate user info
    await leave.populate('userId', 'firstName lastName email role');
    
    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: leave
    });
  } catch (error) {
    console.error('Create leave error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create leave request'
    });
  }
};

// Get all leave requests (with filters)
exports.getLeaves = async (req, res) => {
  try {
    const { status, userId, leaveType, startDate, endDate, projectId, limit = 100 } = req.query;
    
    const filter = {};
    
    if (status) filter.status = status;
    if (userId) filter.userId = userId;
    if (leaveType) filter.leaveType = leaveType;
    if (projectId) filter.projectId = projectId;
    
    if (startDate || endDate) {
      filter.$or = [];
      if (startDate) {
        filter.$or.push({ startDate: { $gte: new Date(startDate) } });
        filter.$or.push({ endDate: { $gte: new Date(startDate) } });
      }
      if (endDate) {
        filter.$or.push({ startDate: { $lte: new Date(endDate) } });
        filter.$or.push({ endDate: { $lte: new Date(endDate) } });
      }
      
      // Simplify: get leaves that overlap with the date range
      if (startDate && endDate) {
        filter.$or = [
          { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } }
        ];
      }
    }
    
    const leaves = await Leave.find(filter)
      .populate('userId', 'firstName lastName email role employeeId')
      .populate('approvedBy', 'firstName lastName')
      .sort({ appliedOn: -1 })
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      data: leaves
    });
  } catch (error) {
    console.error('Get leaves error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leave requests'
    });
  }
};

// Get single leave request
exports.getLeaveById = async (req, res) => {
  try {
    const { leaveId } = req.params;
    
    const leave = await Leave.findById(leaveId)
      .populate('userId', 'firstName lastName email role employeeId')
      .populate('approvedBy', 'firstName lastName');
    
    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }
    
    res.json({
      success: true,
      data: leave
    });
  } catch (error) {
    console.error('Get leave by id error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leave request'
    });
  }
};

// Get current user's leave requests
exports.getMyLeaves = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, year, limit = 50 } = req.query;
    
    const filter = { userId };
    if (status) filter.status = status;
    
    if (year) {
      const startOfYear = new Date(parseInt(year), 0, 1);
      const endOfYear = new Date(parseInt(year), 11, 31);
      filter.startDate = { $gte: startOfYear, $lte: endOfYear };
    }
    
    const leaves = await Leave.find(filter)
      .populate('approvedBy', 'firstName lastName')
      .sort({ appliedOn: -1 })
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      data: leaves
    });
  } catch (error) {
    console.error('Get my leaves error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leave requests'
    });
  }
};

// Get leave balance for user
exports.getLeaveBalance = async (req, res) => {
  try {
    const { userId } = req.params;
    const year = parseInt(req.query.year) || new Date().getFullYear();
    
    const balance = await Leave.getLeaveBalance(userId, year);
    
    res.json({
      success: true,
      data: balance
    });
  } catch (error) {
    console.error('Get leave balance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leave balance'
    });
  }
};

// Update leave request
exports.updateLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const updateData = req.body;
    
    const leave = await Leave.findById(leaveId);
    
    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }
    
    // Can only update pending leaves
    if (leave.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only update pending leave requests'
      });
    }
    
    // Recalculate total days if dates changed
    if (updateData.startDate || updateData.endDate) {
      const start = new Date(updateData.startDate || leave.startDate);
      const end = new Date(updateData.endDate || leave.endDate);
      
      if (updateData.isHalfDay) {
        updateData.totalDays = 0.5;
      } else {
        updateData.totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      }
      
      // Check for overlapping leaves (excluding current)
      const hasOverlap = await Leave.hasOverlappingLeave(leave.userId, start, end, leaveId);
      if (hasOverlap) {
        return res.status(400).json({
          success: false,
          message: 'Leave request overlaps with an existing leave'
        });
      }
    }
    
    const updatedLeave = await Leave.findByIdAndUpdate(
      leaveId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName email role');
    
    res.json({
      success: true,
      message: 'Leave request updated successfully',
      data: updatedLeave
    });
  } catch (error) {
    console.error('Update leave error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update leave request'
    });
  }
};

// Approve leave request
exports.approveLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    
    const leave = await Leave.findById(leaveId);
    
    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }
    
    if (leave.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Leave request is not pending'
      });
    }
    
    leave.status = 'Approved';
    leave.approvedBy = req.user?.id;
    leave.approvedAt = new Date();
    
    await leave.save();
    await leave.populate('userId', 'firstName lastName email role');
    await leave.populate('approvedBy', 'firstName lastName');
    
    res.json({
      success: true,
      message: 'Leave request approved successfully',
      data: leave
    });
  } catch (error) {
    console.error('Approve leave error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve leave request'
    });
  }
};

// Reject leave request
exports.rejectLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { rejectionReason } = req.body;
    
    const leave = await Leave.findById(leaveId);
    
    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }
    
    if (leave.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Leave request is not pending'
      });
    }
    
    leave.status = 'Rejected';
    leave.approvedBy = req.user?.id;
    leave.approvedAt = new Date();
    leave.rejectionReason = rejectionReason || '';
    
    await leave.save();
    await leave.populate('userId', 'firstName lastName email role');
    await leave.populate('approvedBy', 'firstName lastName');
    
    res.json({
      success: true,
      message: 'Leave request rejected',
      data: leave
    });
  } catch (error) {
    console.error('Reject leave error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject leave request'
    });
  }
};

// Cancel leave request (by employee)
exports.cancelLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    
    const leave = await Leave.findById(leaveId);
    
    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }
    
    // Check ownership
    if (leave.userId.toString() !== req.user?.id && req.user?.role !== 'ADMIN' && req.user?.role !== 'HR') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this leave request'
      });
    }
    
    // Can cancel pending or approved (if not started)
    if (leave.status === 'Rejected' || leave.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Leave request cannot be cancelled'
      });
    }
    
    // Check if leave has already started
    if (leave.status === 'Approved' && new Date() > leave.startDate) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel leave that has already started'
      });
    }
    
    leave.status = 'Cancelled';
    await leave.save();
    await leave.populate('userId', 'firstName lastName email role');
    
    res.json({
      success: true,
      message: 'Leave request cancelled',
      data: leave
    });
  } catch (error) {
    console.error('Cancel leave error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel leave request'
    });
  }
};

// Delete leave request
exports.deleteLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    
    const leave = await Leave.findById(leaveId);
    
    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }
    
    // Only allow deletion of pending/cancelled/rejected leaves
    if (leave.status === 'Approved' && new Date() <= leave.endDate) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete an active approved leave'
      });
    }
    
    await Leave.findByIdAndDelete(leaveId);
    
    res.json({
      success: true,
      message: 'Leave request deleted successfully'
    });
  } catch (error) {
    console.error('Delete leave error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete leave request'
    });
  }
};

// Get leave statistics/summary
exports.getLeaveSummary = async (req, res) => {
  try {
    const { startDate, endDate, projectId } = req.query;
    
    const matchStage = {};
    if (projectId) matchStage.projectId = projectId;
    if (startDate || endDate) {
      matchStage.startDate = {};
      if (startDate) matchStage.startDate.$gte = new Date(startDate);
      if (endDate) matchStage.startDate.$lte = new Date(endDate);
    }
    
    const summary = await Leave.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalDays: { $sum: '$totalDays' }
        }
      }
    ]);
    
    const byType = await Leave.aggregate([
      { $match: { ...matchStage, status: 'Approved' } },
      {
        $group: {
          _id: '$leaveType',
          count: { $sum: 1 },
          totalDays: { $sum: '$totalDays' }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: {
        byStatus: summary,
        byType
      }
    });
  } catch (error) {
    console.error('Get leave summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leave summary'
    });
  }
};
