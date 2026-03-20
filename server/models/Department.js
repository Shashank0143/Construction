const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  
  // Unit (Tower, Building, etc.)
  unitId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Unit',
    index: true
  },
  
  // Department Info
  name: { type: String, required: true, trim: true },
  code: String,
  description: String,
  
  // Management
  headUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound unique index - department name must be unique within a unit (or project if no unit)
departmentSchema.index({ projectId: 1, unitId: 1, name: 1 }, { unique: true });

const Department = mongoose.model('Department', departmentSchema);

module.exports = Department;
