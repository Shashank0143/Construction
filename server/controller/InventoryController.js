const { InventoryItem, InventoryIssue, InventoryReturn } = require('../models');

// Get inventory items
exports.getInventoryItems = async (req, res) => {
  try {
    const { projectId, departmentId, category } = req.query;
    
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (departmentId) filter.departmentId = departmentId;
    if (category) filter.category = category;
    
    const items = await InventoryItem.find(filter)
      .populate('departmentId', 'name')
      .sort({ name: 1 });
    
    res.json(items);
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch inventory' 
    });
  }
};

// Add inventory item
exports.addInventoryItem = async (req, res) => {
  try {
    const itemData = req.body;
    
    const item = await InventoryItem.create({
      ...itemData,
      createdBy: req.user?.id
    });
    
    res.status(201).json({
      success: true,
      message: 'Item added successfully',
      data: item
    });
  } catch (error) {
    console.error('Add item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to add item' 
    });
  }
};

// Update inventory item
exports.updateInventoryItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const updateData = req.body;
    
    const item = await InventoryItem.findByIdAndUpdate(
      itemId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!item) {
      return res.status(404).json({ 
        success: false, 
        message: 'Item not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Item updated successfully',
      data: item
    });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update item' 
    });
  }
};

// Delete inventory item
exports.deleteInventoryItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const item = await InventoryItem.findByIdAndDelete(itemId);
    
    if (!item) {
      return res.status(404).json({ 
        success: false, 
        message: 'Item not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete item' 
    });
  }
};

// Bulk import inventory items from CSV
exports.bulkImportItems = async (req, res) => {
  try {
    const { items, projectId, departmentId } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No items provided for import'
      });
    }
    
    const createdItems = [];
    const errors = [];
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      try {
        const created = await InventoryItem.create({
          name: item.name,
          unit: item.unit,
          currentStock: Number(item.currentStock) || 0,
          minLevel: Number(item.minLevel) || 0,
          category: item.category || 'Other',
          projectId,
          departmentId,
          createdBy: req.user?.id
        });
        createdItems.push(created);
      } catch (err) {
        errors.push({ row: i + 1, name: item.name, error: err.message });
      }
    }
    
    res.status(201).json({
      success: true,
      message: `Successfully imported ${createdItems.length} items${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
      data: createdItems,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Bulk import error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to import items' 
    });
  }
};

// Issue inventory item
exports.issueInventoryItem = async (req, res) => {
  try {
    const issueData = {
      ...req.body,
      issuedBy: req.user?.id
    };
    
    const result = await InventoryIssue.issueItem(issueData);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    console.error('Issue item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to issue item' 
    });
  }
};

// Bulk issue inventory items
exports.bulkIssueItems = async (req, res) => {
  try {
    const { issues, projectId, departmentId } = req.body;
    
    if (!issues || !Array.isArray(issues) || issues.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No issues provided'
      });
    }
    
    const createdIssues = [];
    const errors = [];
    
    for (let i = 0; i < issues.length; i++) {
      const issue = issues[i];
      try {
        const issueData = {
          ...issue,
          projectId,
          departmentId,
          issuedBy: req.user?.id
        };
        
        const result = await InventoryIssue.issueItem(issueData);
        if (result.success) {
          createdIssues.push(result.data);
        } else {
          errors.push({ row: i + 1, error: result.message });
        }
      } catch (err) {
        errors.push({ row: i + 1, error: err.message });
      }
    }
    
    res.status(201).json({
      success: true,
      message: `Successfully issued ${createdIssues.length} items${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
      data: createdIssues,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Bulk issue error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to issue items' 
    });
  }
};

// Get issued items
exports.getIssuedItems = async (req, res) => {
  try {
    const { projectId, departmentId, status } = req.query;
    
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (status) filter.status = status;
    
    const issues = await InventoryIssue.find(filter)
      .populate('itemId', 'name code unit')
      .populate('issuedToUserId', 'firstName lastName')
      .populate('issuedBy', 'firstName lastName')
      .sort({ issuedAt: -1 });
    
    res.json(issues);
  } catch (error) {
    console.error('Get issues error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch issued items' 
    });
  }
};

// Update issue
exports.updateIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    const updateData = req.body;
    
    const issue = await InventoryIssue.findById(issueId);
    if (!issue) {
      return res.status(404).json({ 
        success: false, 
        message: 'Issue not found' 
      });
    }
    
    // If quantity is being changed, update item stock
    if (updateData.quantity && updateData.quantity !== issue.quantity) {
      const item = await InventoryItem.findById(issue.itemId);
      if (item) {
        const diff = updateData.quantity - issue.quantity;
        if (item.currentStock < diff) {
          return res.status(400).json({
            success: false,
            message: 'Insufficient stock for this quantity change'
          });
        }
        item.currentStock -= diff;
        await item.save();
      }
    }
    
    const updatedIssue = await InventoryIssue.findByIdAndUpdate(
      issueId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('itemId', 'name code unit')
     .populate('issuedToUserId', 'firstName lastName')
     .populate('issuedBy', 'firstName lastName');
    
    res.json({
      success: true,
      message: 'Issue updated successfully',
      data: updatedIssue
    });
  } catch (error) {
    console.error('Update issue error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update issue' 
    });
  }
};

// Delete issue
exports.deleteIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    
    const issue = await InventoryIssue.findById(issueId);
    if (!issue) {
      return res.status(404).json({ 
        success: false, 
        message: 'Issue not found' 
      });
    }
    
    // Restore stock to item
    const item = await InventoryItem.findById(issue.itemId);
    if (item) {
      // Only restore the quantity that wasn't returned
      const unreturned = issue.quantity - (issue.returnedQuantity || 0);
      item.currentStock += unreturned;
      await item.save();
    }
    
    await InventoryIssue.findByIdAndDelete(issueId);
    
    res.json({
      success: true,
      message: 'Issue deleted successfully'
    });
  } catch (error) {
    console.error('Delete issue error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete issue' 
    });
  }
};

// Return inventory item
exports.returnInventoryItem = async (req, res) => {
  try {
    const returnData = {
      ...req.body,
      receivedBy: req.user?.id
    };
    
    const result = await InventoryReturn.returnItem(returnData);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    console.error('Return item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to return item' 
    });
  }
};

// Bulk return inventory items
exports.bulkReturnItems = async (req, res) => {
  try {
    const { returns, projectId, departmentId } = req.body;
    
    if (!returns || !Array.isArray(returns) || returns.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No returns provided'
      });
    }
    
    const createdReturns = [];
    const errors = [];
    
    for (let i = 0; i < returns.length; i++) {
      const returnItem = returns[i];
      try {
        const returnData = {
          issueId: returnItem.issueId,
          itemId: returnItem.itemId,
          quantity: returnItem.quantity,
          condition: returnItem.condition,
          returnedBy: returnItem.returnedBy || {},
          receivedBy: returnItem.receivedBy || {},
          projectId,
          departmentId,
          receivedByUserId: req.user?.id
        };
        
        const result = await InventoryReturn.returnItem(returnData);
        if (result.success) {
          createdReturns.push(result.data);
        } else {
          errors.push({ row: i + 1, error: result.message });
        }
      } catch (err) {
        errors.push({ row: i + 1, error: err.message });
      }
    }
    
    res.status(201).json({
      success: true,
      message: `Successfully returned ${createdReturns.length} items${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
      data: createdReturns,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Bulk return error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to return items' 
    });
  }
};

// Update return
exports.updateReturn = async (req, res) => {
  try {
    const { returnId } = req.params;
    const updateData = req.body;
    
    const returnRecord = await InventoryReturn.findById(returnId);
    if (!returnRecord) {
      return res.status(404).json({ 
        success: false, 
        message: 'Return record not found' 
      });
    }
    
    // If quantity is being changed, update item stock and issue
    if (updateData.quantity && updateData.quantity !== returnRecord.quantity) {
      const diff = updateData.quantity - returnRecord.quantity;
      
      // Update item stock (only if condition is Good)
      if (returnRecord.condition === 'Good') {
        const item = await InventoryItem.findById(returnRecord.itemId);
        if (item) {
          item.currentStock += diff;
          await item.save();
        }
      }
      
      // Update the related issue's returnedQuantity
      const issue = await InventoryIssue.findById(returnRecord.issueId);
      if (issue) {
        issue.returnedQuantity += diff;
        
        // Update issue status
        if (issue.returnedQuantity >= issue.quantity) {
          issue.status = 'Returned';
        } else if (issue.returnedQuantity > 0) {
          issue.status = 'Partial Return';
        } else {
          issue.status = 'Issued';
        }
        await issue.save();
      }
    }
    
    // If condition is being changed, adjust stock accordingly
    if (updateData.condition && updateData.condition !== returnRecord.condition) {
      const item = await InventoryItem.findById(returnRecord.itemId);
      if (item) {
        const qty = updateData.quantity || returnRecord.quantity;
        if (returnRecord.condition === 'Good' && updateData.condition !== 'Good') {
          // Was good, now damaged - remove from stock
          item.currentStock -= qty;
        } else if (returnRecord.condition !== 'Good' && updateData.condition === 'Good') {
          // Was damaged, now good - add to stock
          item.currentStock += qty;
        }
        await item.save();
      }
    }
    
    const updatedReturn = await InventoryReturn.findByIdAndUpdate(
      returnId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('itemId', 'name code unit');
    
    res.json({
      success: true,
      message: 'Return updated successfully',
      data: updatedReturn
    });
  } catch (error) {
    console.error('Update return error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update return' 
    });
  }
};

// Delete return
exports.deleteReturn = async (req, res) => {
  try {
    const { returnId } = req.params;
    
    const returnRecord = await InventoryReturn.findById(returnId);
    if (!returnRecord) {
      return res.status(404).json({ 
        success: false, 
        message: 'Return record not found' 
      });
    }
    
    // Revert stock change (only if condition was Good)
    if (returnRecord.condition === 'Good') {
      const item = await InventoryItem.findById(returnRecord.itemId);
      if (item) {
        item.currentStock -= returnRecord.quantity;
        await item.save();
      }
    }
    
    // Update the related issue's returnedQuantity
    const issue = await InventoryIssue.findById(returnRecord.issueId);
    if (issue) {
      issue.returnedQuantity -= returnRecord.quantity;
      
      // Update issue status
      if (issue.returnedQuantity <= 0) {
        issue.returnedQuantity = 0;
        issue.status = 'Issued';
      } else if (issue.returnedQuantity < issue.quantity) {
        issue.status = 'Partial Return';
      }
      await issue.save();
    }
    
    await InventoryReturn.findByIdAndDelete(returnId);
    
    res.json({
      success: true,
      message: 'Return deleted successfully'
    });
  } catch (error) {
    console.error('Delete return error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete return' 
    });
  }
};

// Get issue history
exports.getIssueHistory = async (req, res) => {
  try {
    const { projectId, departmentId } = req.query;
    
    const filter = {};
    if (projectId) filter.projectId = projectId;
    
    const [issues, returns] = await Promise.all([
      InventoryIssue.find(filter)
        .populate('itemId', 'name code')
        .populate('issuedToUserId', 'firstName lastName')
        .sort({ issuedAt: -1 })
        .limit(100),
      InventoryReturn.find()
        .populate('itemId', 'name code')
        .populate('returnedByUserId', 'firstName lastName')
        .sort({ returnedAt: -1 })
        .limit(100)
    ]);
    
    res.json({ issues, returns });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch history' 
    });
  }
};

// Low stock items
exports.getLowStockItems = async (req, res) => {
  try {
    const { projectId } = req.query;
    
    const filter = {
      $expr: { $lte: ['$currentStock', '$minStockLevel'] }
    };
    if (projectId) filter.projectId = projectId;
    
    const items = await InventoryItem.find(filter)
      .populate('projectId', 'name')
      .sort({ currentStock: 1 });
    
    res.json(items);
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch low stock items' 
    });
  }
};

// Subcontractor deposit (placeholder)
exports.subcontractorDeposit = async (req, res) => {
  try {
    const { itemId, subcontractorId, quantity } = req.body;
    
    // Update stock
    await InventoryItem.findByIdAndUpdate(itemId, {
      $inc: { currentStock: quantity }
    });
    
    res.json({
      success: true,
      message: 'Stock deposited successfully'
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to deposit stock' 
    });
  }
};

// Bulk subcontractor deposit
exports.bulkSubcontractorDeposit = async (req, res) => {
  try {
    const { deposits, projectId, departmentId } = req.body;
    
    if (!deposits || !Array.isArray(deposits) || deposits.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No deposits provided'
      });
    }
    
    const createdDeposits = [];
    const errors = [];
    
    for (let i = 0; i < deposits.length; i++) {
      const deposit = deposits[i];
      try {
        // Update stock
        await InventoryItem.findByIdAndUpdate(deposit.itemId, {
          $inc: { currentStock: deposit.quantity }
        });
        
        createdDeposits.push({
          itemId: deposit.itemId,
          quantity: deposit.quantity,
          subcontractorId: deposit.subcontractorId
        });
      } catch (err) {
        errors.push({ row: i + 1, error: err.message });
      }
    }
    
    res.status(201).json({
      success: true,
      message: `Successfully recorded ${createdDeposits.length} deposits${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
      data: createdDeposits,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Bulk deposit error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to record deposits' 
    });
  }
};

// Get subcontractor stock
exports.getSubcontractorStock = async (req, res) => {
  try {
    const { projectId, departmentId } = req.query;
    
    // Return inventory items for now
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (departmentId) filter.departmentId = departmentId;
    
    const items = await InventoryItem.find(filter);
    
    res.json(items);
  } catch (error) {
    console.error('Get stock error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch stock' 
    });
  }
};
