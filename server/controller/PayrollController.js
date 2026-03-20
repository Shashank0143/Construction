const { Payroll, Attendance } = require('../models');

// Get payroll
exports.getPayroll = async (req, res) => {
  try {
    const { projectId, month, year } = req.query;
    
    const filter = {};
    if (projectId) filter.projectId = projectId;
    
    // Support both formats: month=YYYY-MM or month=3&year=2026
    if (month && month.includes('-')) {
      const [y, m] = month.split('-');
      filter.year = parseInt(y);
      filter.month = parseInt(m);
    } else if (month && year) {
      filter.month = parseInt(month);
      filter.year = parseInt(year);
    } else if (month) {
      // Only month provided, use current year
      filter.month = parseInt(month);
      filter.year = new Date().getFullYear();
    }
    
    const payroll = await Payroll.find(filter)
      .populate('userId', 'firstName lastName employeeId role designation')
      .sort({ 'userId.firstName': 1 });
    
    res.json(payroll);
  } catch (error) {
    console.error('Get payroll error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch payroll' 
    });
  }
};

// Get payroll by ID
exports.getPayrollById = async (req, res) => {
  try {
    const { payrollId } = req.params;
    
    const payroll = await Payroll.findById(payrollId)
      .populate('userId', 'firstName lastName employeeId role designation email phone')
      .populate('projectId', 'name code');
    
    if (!payroll) {
      return res.status(404).json({ 
        success: false, 
        message: 'Payroll record not found' 
      });
    }
    
    res.json(payroll);
  } catch (error) {
    console.error('Get payroll error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch payroll' 
    });
  }
};

// Generate payroll
exports.generatePayroll = async (req, res) => {
  try {
    const { projectId, month } = req.body;
    
    if (!projectId || !month) {
      return res.status(400).json({ 
        success: false, 
        message: 'Project ID and month are required' 
      });
    }
    
    const [year, monthNum] = month.split('-').map(Number);
    
    const result = await Payroll.generatePayroll(
      projectId,
      monthNum,
      year,
      req.user?.id
    );
    
    res.json(result);
  } catch (error) {
    console.error('Generate payroll error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate payroll' 
    });
  }
};

// Mark payroll as paid
exports.markPayrollPaid = async (req, res) => {
  try {
    const { payrollId } = req.params;
    const { paymentMode, transactionId } = req.body;
    
    const payroll = await Payroll.findByIdAndUpdate(
      payrollId,
      {
        $set: {
          status: 'Paid',
          paidAt: new Date(),
          paymentMode,
          transactionId
        }
      },
      { new: true }
    );
    
    if (!payroll) {
      return res.status(404).json({ 
        success: false, 
        message: 'Payroll record not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Payroll marked as paid',
      data: payroll
    });
  } catch (error) {
    console.error('Mark paid error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update payroll' 
    });
  }
};

// Update payroll
exports.updatePayroll = async (req, res) => {
  try {
    const { payrollId } = req.params;
    const updateData = req.body;
    
    // Recalculate totals if needed
    if (updateData.allowances !== undefined || updateData.bonus !== undefined || 
        updateData.pfDeduction !== undefined || updateData.esiDeduction !== undefined ||
        updateData.taxDeduction !== undefined || updateData.advanceDeduction !== undefined ||
        updateData.otherDeductions !== undefined) {
      
      const payroll = await Payroll.findById(payrollId);
      if (payroll) {
        const gross = (updateData.earnedSalary || payroll.earnedSalary) +
                      (updateData.overtimeAmount || payroll.overtimeAmount) +
                      (updateData.allowances || payroll.allowances) +
                      (updateData.bonus || payroll.bonus);
        
        const deductions = (updateData.pfDeduction || payroll.pfDeduction) +
                          (updateData.esiDeduction || payroll.esiDeduction) +
                          (updateData.taxDeduction || payroll.taxDeduction) +
                          (updateData.advanceDeduction || payroll.advanceDeduction) +
                          (updateData.otherDeductions || payroll.otherDeductions);
        
        updateData.grossSalary = gross;
        updateData.totalDeductions = deductions;
        updateData.netSalary = gross - deductions;
      }
    }
    
    const payroll = await Payroll.findByIdAndUpdate(
      payrollId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName employeeId');
    
    if (!payroll) {
      return res.status(404).json({ 
        success: false, 
        message: 'Payroll record not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Payroll updated successfully',
      data: payroll
    });
  } catch (error) {
    console.error('Update payroll error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update payroll' 
    });
  }
};

// Get payroll summary
exports.getPayrollSummary = async (req, res) => {
  try {
    const { projectId, month } = req.query;
    
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (month) {
      const [y, m] = month.split('-');
      filter.year = parseInt(y);
      filter.month = parseInt(m);
    }
    
    const payrolls = await Payroll.find(filter);
    
    const summary = {
      totalEmployees: payrolls.length,
      totalNetPay: payrolls.reduce((sum, p) => sum + p.netSalary, 0),
      totalPaid: payrolls.filter(p => p.status === 'Paid').length,
      totalPending: payrolls.filter(p => p.status === 'Pending').length,
      totalGrossSalary: payrolls.reduce((sum, p) => sum + p.grossSalary, 0),
      totalDeductions: payrolls.reduce((sum, p) => sum + p.totalDeductions, 0)
    };
    
    res.json(summary);
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch summary' 
    });
  }
};

// Download salary slip (placeholder - would generate PDF)
exports.downloadSalarySlip = async (req, res) => {
  try {
    const { payrollId } = req.params;
    
    const payroll = await Payroll.findById(payrollId)
      .populate('userId', 'firstName lastName employeeId designation email phone')
      .populate('projectId', 'name code');
    
    if (!payroll) {
      return res.status(404).json({ 
        success: false, 
        message: 'Payroll record not found' 
      });
    }
    
    // In production, generate actual PDF
    // For now, return JSON data
    res.json({
      success: true,
      message: 'Salary slip data',
      data: payroll
    });
  } catch (error) {
    console.error('Download slip error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate salary slip' 
    });
  }
};
