const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  // Organization (for multi-tenancy SaaS)
  organizationId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Organization',
    required: true,
    index: true
  },
  
  // Basic Info
  name: { type: String, required: true, trim: true },
  code: { type: String, unique: true, sparse: true },
  description: String,
  
  // Client Information
  clientName: String,
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Location
  location: String,
  siteAddress: String,
  latitude: Number,
  longitude: Number,
  
  // Timeline
  startDate: Date,
  endDate: Date,
  actualStartDate: Date,
  actualEndDate: Date,
  
  // Financial
  budget: { type: Number, default: 0 },
  spent: { type: Number, default: 0 },
  
  // Status & Progress
  status: { 
    type: String, 
    enum: ['Planning', 'On Track', 'Delayed', 'Critical', 'Completed', 'On Hold', 'Cancelled'],
    default: 'Planning'
  },
  progress: { 
    type: Number, 
    default: 0, 
    min: 0, 
    max: 100 
  },
  
  // Management
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  teamSize: { type: Number, default: 0 },
  
  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for remaining budget
projectSchema.virtual('remainingBudget').get(function() {
  return this.budget - this.spent;
});

// Generate project code
projectSchema.statics.generateCode = async function() {
  const date = new Date();
  const yearMonth = `${date.getFullYear().toString().slice(-2)}${(date.getMonth() + 1).toString().padStart(2, '0')}`;
  const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `PRJ-${yearMonth}-${randomNum}`;
};

// Pre-save middleware to generate code
projectSchema.pre('save', async function() {
  if (!this.code) {
    this.code = await this.constructor.generateCode();
  }
});

// Index for performance
projectSchema.index({ status: 1 });
projectSchema.index({ managerId: 1 });
projectSchema.index({ startDate: 1, endDate: 1 });

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
