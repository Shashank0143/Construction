const { BOQItem } = require('../models');

// Get BOQ by project
exports.getBOQ = async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const boqItems = await BOQItem.find({ projectId })
      .sort({ category: 1, itemCode: 1 });
    
    res.json(boqItems);
  } catch (error) {
    console.error('Get BOQ error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch BOQ' 
    });
  }
};

// Create BOQ item
exports.createBOQ = async (req, res) => {
  try {
    const boqData = req.body;
    
    const boqItem = await BOQItem.create({
      ...boqData,
      createdBy: req.user?.id
    });
    
    res.status(201).json({
      success: true,
      message: 'BOQ item created successfully',
      data: boqItem
    });
  } catch (error) {
    console.error('Create BOQ error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create BOQ item' 
    });
  }
};

// Update BOQ item
exports.updateBOQ = async (req, res) => {
  try {
    const { boqId } = req.params;
    const updateData = req.body;
    
    const boqItem = await BOQItem.findByIdAndUpdate(
      boqId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!boqItem) {
      return res.status(404).json({ 
        success: false, 
        message: 'BOQ item not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'BOQ item updated successfully',
      data: boqItem
    });
  } catch (error) {
    console.error('Update BOQ error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update BOQ item' 
    });
  }
};

// Delete BOQ item
exports.deleteBOQ = async (req, res) => {
  try {
    const { boqId } = req.params;
    
    const boqItem = await BOQItem.findByIdAndDelete(boqId);
    
    if (!boqItem) {
      return res.status(404).json({ 
        success: false, 
        message: 'BOQ item not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'BOQ item deleted successfully'
    });
  } catch (error) {
    console.error('Delete BOQ error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete BOQ item' 
    });
  }
};
