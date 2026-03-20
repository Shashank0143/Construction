const mongoose = require('mongoose');

const advancePaymentSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project',
    required: true
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization'
  },
  
  // Request Details
  amount: { 
    type: Number, 
    required: true,
    min: [1, 'Amount must be greater than 0']
  },
  reason: { 
    type: String, 
    required: true,
    trim: true
  },
  requestDate: { 
    type: Date, 
    default: Date.now 
  },
  requiredByDate: Date,
  
  // Status
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected', 'Disbursed', 'Cancelled'],
    default: 'Pending'
  },
  
  // Approval Details
  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  approvedAt: Date,
  approvalRemarks: String,
  
  // Rejection Details
  rejectedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  rejectedAt: Date,
  rejectionReason: String,
  
  // Disbursement Details
  disbursedAmount: Number,
  disbursedAt: Date,
  disbursedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Bank Transfer', 'Cheque', 'UPI', 'Other'],
    default: 'Cash'
  },
  transactionReference: String,
  
  // Deduction Settings
  deductFromSalary: { type: Boolean, default: true },
  deductionMonth: Number,
  deductionYear: Number,
  deductionInstallments: { type: Number, default: 1 },
  amountPerInstallment: Number,
  
  // Tracking
  isDeducted: { type: Boolean, default: false },
  deductedAmount: { type: Number, default: 0 },
  remainingAmount: Number,
  
  remarks: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
advancePaymentSchema.index({ userId: 1 });
advancePaymentSchema.index({ projectId: 1 });
advancePaymentSchema.index({ organizationId: 1 });
advancePaymentSchema.index({ status: 1 });
advancePaymentSchema.index({ requestDate: -1 });

// Virtual for user's full name
advancePaymentSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true
});

module.exports = mongoose.model('AdvancePayment', advancePaymentSchema);
