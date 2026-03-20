const mongoose = require('mongoose');

const inventoryItemSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  
  // Item Info
  name: { type: String, required: true, trim: true },
  code: String,
  description: String,
  category: String,
  unit: { 
    type: String, 
    enum: ['PCS', 'KG', 'LTR', 'MTR', 'BOX', 'NOS', 'TON', 'CUM', 'SQM'],
    default: 'PCS'
  },
  
  // Stock
  currentStock: { type: Number, default: 0 },
  minStockLevel: { type: Number, default: 0 },
  maxStockLevel: Number,
  reorderLevel: Number,
  
  // Pricing
  unitPrice: { type: Number, default: 0 },
  
  // Location
  storageLocation: String,
  
  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for total value
inventoryItemSchema.virtual('totalValue').get(function() {
  return this.currentStock * this.unitPrice;
});

// Virtual for stock status
inventoryItemSchema.virtual('stockStatus').get(function() {
  if (this.currentStock <= 0) return 'Out of Stock';
  if (this.currentStock <= this.minStockLevel) return 'Low Stock';
  return 'Adequate';
});

// Index for performance
inventoryItemSchema.index({ projectId: 1 });
inventoryItemSchema.index({ departmentId: 1 });
inventoryItemSchema.index({ category: 1 });
inventoryItemSchema.index({ currentStock: 1 });

const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);

module.exports = InventoryItem;
