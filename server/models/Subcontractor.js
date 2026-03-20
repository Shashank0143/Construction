const mongoose = require('mongoose');

const subcontractorSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  
  // Basic Info
  name: { type: String, required: true, trim: true },
  companyName: String,
  contactPerson: String,
  
  // Contact
  email: { type: String, lowercase: true },
  phone: String,
  alternatePhone: String,
  
  // Address
  address: String,
  city: String,
  state: String,
  pincode: String,
  
  // Documents
  gstNumber: String,
  panNumber: String,
  
  // Work Details
  workType: String,
  specialization: [String],
  
  // Contract
  contractValue: { type: Number, default: 0 },
  contractStartDate: Date,
  contractEndDate: Date,
  
  // Status
  status: { 
    type: String, 
    enum: ['Active', 'Inactive', 'Blacklisted'],
    default: 'Active'
  },
  rating: { type: Number, min: 0, max: 5 },
  
  // Banking
  bankName: String,
  accountNumber: String,
  ifscCode: String,
  
  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for performance
subcontractorSchema.index({ projectId: 1 });
subcontractorSchema.index({ departmentId: 1 });
subcontractorSchema.index({ status: 1 });

const Subcontractor = mongoose.model('Subcontractor', subcontractorSchema);

module.exports = Subcontractor;
