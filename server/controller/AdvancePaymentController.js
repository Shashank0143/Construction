const { AdvancePayment, User } = require('../models');

// Get all advance payments (admin)
exports.getAdvancePayments = async (req, res) => {
  try {
    const { projectId, status, userId } = req.query;
    const organizationId = req.user.organizationId;
    
    const filter = {};
    if (organizationId) filter.organizationId = organizationId;
    if (projectId) filter.projectId = projectId;
    if (status) filter.status = status;
    if (userId) filter.userId = userId;
    
    const advances = await AdvancePayment.find(filter)
      .populate('userId', 'firstName lastName fullName employeeId role')
      .populate('approvedBy', 'firstName lastName fullName')
      .populate('rejectedBy', 'firstName lastName fullName')
      .sort({ requestDate: -1 });
    
    res.json(advances);
  } catch (error) {
    console.error('Get advance payments error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch advance payments' 
    });
  }
};

// Get user's own advance payments
exports.getMyAdvancePayments = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const advances = await AdvancePayment.find({ userId })
      .populate('approvedBy', 'firstName lastName fullName')
      .sort({ requestDate: -1 });
    
    res.json(advances);
  } catch (error) {
    console.error('Get my advance payments error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch advance payments' 
    });
  }
};

// Get advance payment by ID
exports.getAdvancePaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const advance = await AdvancePayment.findById(id)
      .populate('userId', 'firstName lastName fullName employeeId role email phone')
      .populate('approvedBy', 'firstName lastName fullName')
      .populate('rejectedBy', 'firstName lastName fullName')
      .populate('disbursedBy', 'firstName lastName fullName');
    
    if (!advance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Advance payment not found' 
      });
    }
    
    res.json(advance);
  } catch (error) {
    console.error('Get advance payment error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch advance payment' 
    });
  }
};

// Apply for advance payment (user)
exports.applyAdvancePayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, reason, requiredByDate, projectId } = req.body;
    const organizationId = req.user.organizationId;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Valid amount is required' 
      });
    }
    
    if (!reason) {
      return res.status(400).json({ 
        success: false, 
        message: 'Reason is required' 
      });
    }
    
    // Get user's project if not provided
    let userProjectId = projectId;
    if (!userProjectId) {
      const user = await User.findById(userId);
      userProjectId = user?.projectId;
    }
    
    if (!userProjectId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Project ID is required' 
      });
    }
    
    const advance = new AdvancePayment({
      userId,
      projectId: userProjectId,
      organizationId,
      amount,
      reason,
      requiredByDate: requiredByDate || null,
      status: 'Pending'
    });
    
    await advance.save();
    
    const populatedAdvance = await AdvancePayment.findById(advance._id)
      .populate('userId', 'firstName lastName fullName employeeId');
    
    res.status(201).json({
      success: true,
      message: 'Advance payment request submitted successfully',
      data: populatedAdvance
    });
  } catch (error) {
    console.error('Apply advance payment error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to submit advance payment request' 
    });
  }
};

// Approve advance payment (admin)
exports.approveAdvancePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { remarks, deductFromSalary, deductionInstallments } = req.body;
    const approvedBy = req.user.id;
    
    const advance = await AdvancePayment.findById(id);
    
    if (!advance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Advance payment not found' 
      });
    }
    
    if (advance.status !== 'Pending') {
      return res.status(400).json({ 
        success: false, 
        message: 'Only pending requests can be approved' 
      });
    }
    
    advance.status = 'Approved';
    advance.approvedBy = approvedBy;
    advance.approvedAt = new Date();
    advance.approvalRemarks = remarks || '';
    advance.deductFromSalary = deductFromSalary !== false;
    advance.deductionInstallments = deductionInstallments || 1;
    advance.amountPerInstallment = advance.amount / (deductionInstallments || 1);
    advance.remainingAmount = advance.amount;
    
    await advance.save();
    
    const populatedAdvance = await AdvancePayment.findById(advance._id)
      .populate('userId', 'firstName lastName fullName employeeId')
      .populate('approvedBy', 'firstName lastName fullName');
    
    res.json({
      success: true,
      message: 'Advance payment approved',
      data: populatedAdvance
    });
  } catch (error) {
    console.error('Approve advance payment error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to approve advance payment' 
    });
  }
};

// Reject advance payment (admin)
exports.rejectAdvancePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;
    const rejectedBy = req.user.id;
    
    const advance = await AdvancePayment.findById(id);
    
    if (!advance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Advance payment not found' 
      });
    }
    
    if (advance.status !== 'Pending') {
      return res.status(400).json({ 
        success: false, 
        message: 'Only pending requests can be rejected' 
      });
    }
    
    advance.status = 'Rejected';
    advance.rejectedBy = rejectedBy;
    advance.rejectedAt = new Date();
    advance.rejectionReason = rejectionReason || '';
    
    await advance.save();
    
    const populatedAdvance = await AdvancePayment.findById(advance._id)
      .populate('userId', 'firstName lastName fullName employeeId')
      .populate('rejectedBy', 'firstName lastName fullName');
    
    res.json({
      success: true,
      message: 'Advance payment rejected',
      data: populatedAdvance
    });
  } catch (error) {
    console.error('Reject advance payment error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to reject advance payment' 
    });
  }
};

// Disburse advance payment (admin)
exports.disburseAdvancePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentMethod, transactionReference, remarks } = req.body;
    const disbursedBy = req.user.id;
    
    const advance = await AdvancePayment.findById(id);
    
    if (!advance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Advance payment not found' 
      });
    }
    
    if (advance.status !== 'Approved') {
      return res.status(400).json({ 
        success: false, 
        message: 'Only approved requests can be disbursed' 
      });
    }
    
    advance.status = 'Disbursed';
    advance.disbursedBy = disbursedBy;
    advance.disbursedAt = new Date();
    advance.disbursedAmount = advance.amount;
    advance.paymentMethod = paymentMethod || 'Cash';
    advance.transactionReference = transactionReference || '';
    if (remarks) advance.remarks = remarks;
    
    // Set deduction month to next month
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    advance.deductionMonth = nextMonth.getMonth() + 1;
    advance.deductionYear = nextMonth.getFullYear();
    
    await advance.save();
    
    const populatedAdvance = await AdvancePayment.findById(advance._id)
      .populate('userId', 'firstName lastName fullName employeeId')
      .populate('disbursedBy', 'firstName lastName fullName');
    
    res.json({
      success: true,
      message: 'Advance payment disbursed',
      data: populatedAdvance
    });
  } catch (error) {
    console.error('Disburse advance payment error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to disburse advance payment' 
    });
  }
};

// Cancel advance payment (user - only pending)
exports.cancelAdvancePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const advance = await AdvancePayment.findById(id);
    
    if (!advance) {
      return res.status(404).json({ 
        success: false, 
        message: 'Advance payment not found' 
      });
    }
    
    // Check if user owns this request
    if (advance.userId.toString() !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'You can only cancel your own requests' 
      });
    }
    
    if (advance.status !== 'Pending') {
      return res.status(400).json({ 
        success: false, 
        message: 'Only pending requests can be cancelled' 
      });
    }
    
    advance.status = 'Cancelled';
    await advance.save();
    
    res.json({
      success: true,
      message: 'Advance payment request cancelled',
      data: advance
    });
  } catch (error) {
    console.error('Cancel advance payment error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to cancel advance payment' 
    });
  }
};
