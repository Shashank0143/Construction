const { Subcontractor } = require('../models');

// Get subcontractors by department
exports.getSubcontractors = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    const subcontractors = await Subcontractor.find({ departmentId, status: 'Active' })
      .sort({ name: 1 });
    
    res.json(subcontractors);
  } catch (error) {
    console.error('Get subcontractors error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch subcontractors' 
    });
  }
};

// Get subcontractor by ID
exports.getSubcontractorById = async (req, res) => {
  try {
    const { subcontractorId } = req.params;
    
    const subcontractor = await Subcontractor.findById(subcontractorId)
      .populate('projectId', 'name')
      .populate('departmentId', 'name');
    
    if (!subcontractor) {
      return res.status(404).json({ 
        success: false, 
        message: 'Subcontractor not found' 
      });
    }
    
    res.json(subcontractor);
  } catch (error) {
    console.error('Get subcontractor error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch subcontractor' 
    });
  }
};

// Create subcontractor
exports.createSubcontractor = async (req, res) => {
  try {
    const { projectId, departmentId } = req.params;
    const subcontractorData = req.body;
    
    const subcontractor = await Subcontractor.create({
      ...subcontractorData,
      projectId,
      departmentId,
      createdBy: req.user?.id
    });
    
    res.status(201).json({
      success: true,
      message: 'Subcontractor created successfully',
      data: subcontractor
    });
  } catch (error) {
    console.error('Create subcontractor error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create subcontractor' 
    });
  }
};

// Update subcontractor
exports.updateSubcontractor = async (req, res) => {
  try {
    const { subcontractorId } = req.params;
    const updateData = req.body;
    
    const subcontractor = await Subcontractor.findByIdAndUpdate(
      subcontractorId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!subcontractor) {
      return res.status(404).json({ 
        success: false, 
        message: 'Subcontractor not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Subcontractor updated successfully',
      data: subcontractor
    });
  } catch (error) {
    console.error('Update subcontractor error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update subcontractor' 
    });
  }
};

// Delete subcontractor
exports.deleteSubcontractor = async (req, res) => {
  try {
    const { subcontractorId } = req.params;
    
    const subcontractor = await Subcontractor.findByIdAndDelete(subcontractorId);
    
    if (!subcontractor) {
      return res.status(404).json({ 
        success: false, 
        message: 'Subcontractor not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Subcontractor deleted successfully'
    });
  } catch (error) {
    console.error('Delete subcontractor error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete subcontractor' 
    });
  }
};
