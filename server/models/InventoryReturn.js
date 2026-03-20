const mongoose = require('mongoose');

const inventoryReturnSchema = new mongoose.Schema({
  issueId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'InventoryIssue', 
    required: true 
  },
  itemId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'InventoryItem', 
    required: true 
  },
  
  // Return Details
  quantity: { type: Number, required: true, min: 0.01 },
  condition: { 
    type: String, 
    enum: ['Good', 'Damaged', 'Expired', 'Lost'],
    default: 'Good'
  },
  
  // People
  returnedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  returnedByName: String,
  returnedBy: {
    name: String,
    role: String
  },
  receivedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  receivedBy: {
    name: String,
    role: String
  },
  
  // Notes
  remarks: String,
  
  // Date
  returnedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Return inventory item
inventoryReturnSchema.statics.returnItem = async function(returnData) {
  const InventoryIssue = mongoose.model('InventoryIssue');
  const InventoryItem = mongoose.model('InventoryItem');
  
  const issue = await InventoryIssue.findById(returnData.issueId);
  if (!issue) {
    return { success: false, message: 'Issue record not found' };
  }
  
  const remaining = issue.quantity - issue.returnedQuantity;
  if (returnData.quantity > remaining) {
    return { success: false, message: 'Return quantity exceeds issued quantity' };
  }
  
  const returnRecord = await this.create({
    issueId: returnData.issueId,
    itemId: issue.itemId,
    quantity: returnData.quantity,
    condition: returnData.condition || 'Good',
    returnedByUserId: returnData.returnedByUserId,
    returnedByName: returnData.returnedByName,
    returnedBy: returnData.returnedBy || {},
    receivedByUserId: returnData.receivedByUserId,
    receivedBy: returnData.receivedBy || {},
    remarks: returnData.remarks
  });
  
  // Update issue record
  issue.returnedQuantity += returnData.quantity;
  if (issue.returnedQuantity >= issue.quantity) {
    issue.status = 'Returned';
  } else {
    issue.status = 'Partial Return';
  }
  await issue.save();
  
  // Update stock only if condition is Good
  if (returnData.condition === 'Good') {
    await InventoryItem.findByIdAndUpdate(issue.itemId, {
      $inc: { currentStock: returnData.quantity }
    });
  }
  
  return {
    success: true,
    message: 'Item returned successfully',
    data: { returnId: returnRecord._id }
  };
};

const InventoryReturn = mongoose.model('InventoryReturn', inventoryReturnSchema);

module.exports = InventoryReturn;
