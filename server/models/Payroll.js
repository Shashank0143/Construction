const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  
  // Period
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  
  // Attendance Summary
  presentDays: { type: Number, default: 0 },
  absentDays: { type: Number, default: 0 },
  halfDays: { type: Number, default: 0 },
  leaveDays: { type: Number, default: 0 },
  overtimeHours: { type: Number, default: 0 },
  
  // Earnings
  basicSalary: { type: Number, default: 0 },
  earnedSalary: { type: Number, default: 0 },
  overtimeAmount: { type: Number, default: 0 },
  allowances: { type: Number, default: 0 },
  bonus: { type: Number, default: 0 },
  grossSalary: { type: Number, default: 0 },
  
  // Deductions
  pfDeduction: { type: Number, default: 0 },
  esiDeduction: { type: Number, default: 0 },
  taxDeduction: { type: Number, default: 0 },
  advanceDeduction: { type: Number, default: 0 },
  otherDeductions: { type: Number, default: 0 },
  totalDeductions: { type: Number, default: 0 },
  
  // Net
  netSalary: { type: Number, default: 0 },
  
  // Payment
  status: { 
    type: String, 
    enum: ['Pending', 'Processed', 'Paid', 'Cancelled'],
    default: 'Pending'
  },
  paidAt: Date,
  paymentMode: { 
    type: String, 
    enum: ['Cash', 'Bank Transfer', 'Cheque', 'UPI', 'Credit Card', 'Debit Card']
  },
  transactionId: String,
  
  // Metadata
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound unique index - one payroll per user per month
payrollSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });
payrollSchema.index({ userId: 1 });
payrollSchema.index({ projectId: 1 });
payrollSchema.index({ status: 1 });

// Generate payroll for a project
payrollSchema.statics.generatePayroll = async function(projectId, month, year, generatedBy) {
  const User = mongoose.model('User');
  const Attendance = mongoose.model('Attendance');
  
  const users = await User.find({ projectId, status: 'Active' });
  let count = 0;
  
  for (const user of users) {
    const summary = await Attendance.getMonthlySummary(user._id, month, year);
    const data = summary.data;
    
    const earnedSalary = (user.monthlySalary || 0) * 
      (data.presentDays + data.halfDays * 0.5) / 30;
    const overtimeAmount = data.totalOvertimeHours * (user.overtimeRate || 0);
    const grossSalary = earnedSalary + overtimeAmount;
    
    await this.findOneAndUpdate(
      { userId: user._id, month, year },
      {
        $set: {
          userId: user._id,
          projectId,
          month,
          year,
          presentDays: data.presentDays,
          absentDays: data.absentDays,
          halfDays: data.halfDays,
          leaveDays: data.leaveDays,
          overtimeHours: data.totalOvertimeHours,
          basicSalary: user.monthlySalary || 0,
          earnedSalary,
          overtimeAmount,
          grossSalary,
          netSalary: grossSalary,
          status: 'Pending',
          generatedBy
        }
      },
      { upsert: true, new: true }
    );
    count++;
  }
  
  return {
    success: true,
    message: `Payroll generated for ${count} employees`,
    data: { count }
  };
};

const Payroll = mongoose.model('Payroll', payrollSchema);

module.exports = Payroll;
