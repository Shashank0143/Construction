const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  
  // Milestone Info
  name: { type: String, required: true, trim: true },
  description: String,
  
  // Status
  status: { 
    type: String, 
    enum: ['Upcoming', 'In Progress', 'Completed', 'Delayed'],
    default: 'Upcoming'
  },
  
  // Timeline
  startDate: Date,
  targetDate: Date,
  completedDate: Date,
  
  // Progress
  progress: { type: Number, default: 0, min: 0, max: 100 },
  
  // Budget
  budget: { type: Number, default: 0 },
  spent: { type: Number, default: 0 },
  
  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for performance
milestoneSchema.index({ projectId: 1 });
milestoneSchema.index({ status: 1 });

const Milestone = mongoose.model('Milestone', milestoneSchema);

module.exports = Milestone;
