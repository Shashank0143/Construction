const mongoose = require('mongoose');

const boqItemSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  
  // Item Info
  itemCode: String,
  description: { type: String, required: true },
  unit: { type: String, default: 'NOS' },
  
  // Quantities
  quantity: { type: Number, default: 0 },
  rate: { type: Number, default: 0 },
  
  // Category
  category: String,
  subCategory: String,
  
  // Progress
  completedQuantity: { type: Number, default: 0 },
  
  // Notes
  remarks: String,
  
  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for total amount
boqItemSchema.virtual('amount').get(function() {
  return this.quantity * this.rate;
});

// Virtual for completion percentage
boqItemSchema.virtual('completionPercentage').get(function() {
  if (this.quantity === 0) return 0;
  return Math.round((this.completedQuantity / this.quantity) * 100);
});

// Index for performance
boqItemSchema.index({ projectId: 1 });
boqItemSchema.index({ category: 1 });

const BOQItem = mongoose.model('BOQItem', boqItemSchema);

module.exports = BOQItem;
