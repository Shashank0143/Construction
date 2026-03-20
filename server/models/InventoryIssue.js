const mongoose = require('mongoose');

const inventoryIssueSchema = new mongoose.Schema({
  itemId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'InventoryItem', 
    required: true 
  },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  
  // Issue Details
  quantity: { type: Number, required: true, min: 0.01 },
  returnedQuantity: { type: Number, default: 0 },
  issueType: { 
    type: String, 
    enum: ['Internal', 'Subcontractor'],
    default: 'Internal'
  },
  
  // People
  issuedToUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  issuedToName: String,
  issuedToRole: String,
  issuedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  // Status
  status: { 
    type: String, 
    enum: ['Pending', 'Issued', 'Partial Return', 'Returned', 'Consumed'],
    default: 'Issued'
  },
  purpose: String,
  
  // Dates
  issuedAt: { type: Date, default: Date.now },
  expectedReturnDate: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for remaining quantity
inventoryIssueSchema.virtual('remainingQuantity').get(function() {
  return this.quantity - this.returnedQuantity;
});

// Issue inventory item
inventoryIssueSchema.statics.issueItem = async function(issueData) {
  const InventoryItem = mongoose.model('InventoryItem');
  
  const item = await InventoryItem.findById(issueData.itemId);
  if (!item) {
    return { success: false, message: 'Item not found' };
  }
  
  if (item.currentStock < issueData.quantity) {
    return { success: false, message: 'Insufficient stock' };
  }
  
  const issue = await this.create({
    itemId: issueData.itemId,
    projectId: item.projectId,
    quantity: issueData.quantity,
    issueType: issueData.issueType || 'Internal',
    issuedToUserId: issueData.issuedToUserId,
    issuedToName: issueData.issuedToName,
    issuedToRole: issueData.issuedToRole,
    issuedBy: issueData.issuedBy,
    purpose: issueData.purpose,
    expectedReturnDate: issueData.expectedReturnDate
  });
  
  // Update stock
  item.currentStock -= issueData.quantity;
  await item.save();
  
  return {
    success: true,
    message: 'Item issued successfully',
    data: {
      issueId: issue._id,
      newStock: item.currentStock
    }
  };
};

// Index for performance
inventoryIssueSchema.index({ itemId: 1 });
inventoryIssueSchema.index({ projectId: 1 });
inventoryIssueSchema.index({ status: 1 });
inventoryIssueSchema.index({ issuedBy: 1 });

const InventoryIssue = mongoose.model('InventoryIssue', inventoryIssueSchema);

module.exports = InventoryIssue;
