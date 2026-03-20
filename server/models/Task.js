const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  milestoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'Milestone' },
  
  // Task Info
  title: { type: String, required: true, trim: true },
  description: String,
  
  // Assignment
  assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assigneeName: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Status
  status: { 
    type: String, 
    enum: ['Todo', 'In Progress', 'Blocked', 'Done', 'Cancelled'],
    default: 'Todo'
  },
  priority: { 
    type: String, 
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  
  // Timeline
  startDate: Date,
  dueDate: Date,
  completedAt: Date,
  
  // Progress
  progress: { type: Number, default: 0, min: 0, max: 100 },
  
  // Tags and notes
  tags: [String],
  notes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for performance
taskSchema.index({ projectId: 1 });
taskSchema.index({ assigneeId: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ dueDate: 1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
