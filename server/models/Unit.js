const mongoose = require('mongoose');

const unitSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true,
    index: true
  },
  
  // Unit Info
  name: { type: String, required: true, trim: true },
  code: String,
  description: String,
  
  // Unit Type (e.g., Tower, Building, Wing, Block, Phase)
  type: {
    type: String,
    enum: ['TOWER', 'BUILDING', 'WING', 'BLOCK', 'PHASE', 'ZONE', 'OTHER'],
    default: 'TOWER'
  },
  
  // Status
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Completed'],
    default: 'Active'
  },
  
  // Management
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual to get departments under this unit
unitSchema.virtual('departments', {
  ref: 'Department',
  localField: '_id',
  foreignField: 'unitId'
});

// Compound unique index - unit name must be unique within a project
unitSchema.index({ projectId: 1, name: 1 }, { unique: true });

const Unit = mongoose.model('Unit', unitSchema);

module.exports = Unit;
