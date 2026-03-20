const { Unit, Department } = require('../models');

// Get units by project
exports.getUnits = async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const units = await Unit.find({ projectId })
      .populate('managerId', 'firstName lastName')
      .sort({ name: 1 });
    
    res.json(units);
  } catch (error) {
    console.error('Get units error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch units' 
    });
  }
};

// Get unit by ID with departments
exports.getUnitById = async (req, res) => {
  try {
    const { unitId } = req.params;
    
    const unit = await Unit.findById(unitId)
      .populate('managerId', 'firstName lastName email')
      .populate('projectId', 'name');
    
    if (!unit) {
      return res.status(404).json({ 
        success: false, 
        message: 'Unit not found' 
      });
    }
    
    // Get departments for this unit
    const departments = await Department.find({ unitId })
      .populate('headUserId', 'firstName lastName')
      .sort({ name: 1 });
    
    res.json({
      ...unit.toObject(),
      departments
    });
  } catch (error) {
    console.error('Get unit error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch unit' 
    });
  }
};

// Create unit
exports.createUnit = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, code, description, type, status, managerId } = req.body;
    
    // Check if unit name already exists in this project
    const existing = await Unit.findOne({ projectId, name });
    if (existing) {
      return res.status(409).json({ 
        success: false, 
        message: 'Unit name already exists in this project' 
      });
    }
    
    const unit = await Unit.create({
      projectId,
      name,
      code,
      description,
      type,
      status,
      managerId
    });
    
    res.status(201).json({
      success: true,
      message: 'Unit created successfully',
      data: unit
    });
  } catch (error) {
    console.error('Create unit error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ 
        success: false, 
        message: 'Unit name already exists' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create unit' 
    });
  }
};

// Update unit
exports.updateUnit = async (req, res) => {
  try {
    const { unitId } = req.params;
    const updateData = req.body;
    
    const unit = await Unit.findByIdAndUpdate(
      unitId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!unit) {
      return res.status(404).json({ 
        success: false, 
        message: 'Unit not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Unit updated successfully',
      data: unit
    });
  } catch (error) {
    console.error('Update unit error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update unit' 
    });
  }
};

// Delete unit
exports.deleteUnit = async (req, res) => {
  try {
    const { unitId } = req.params;
    
    // Check if unit has departments
    const departmentCount = await Department.countDocuments({ unitId });
    if (departmentCount > 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot delete unit with ${departmentCount} department(s). Delete departments first.` 
      });
    }
    
    const unit = await Unit.findByIdAndDelete(unitId);
    
    if (!unit) {
      return res.status(404).json({ 
        success: false, 
        message: 'Unit not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Unit deleted successfully'
    });
  } catch (error) {
    console.error('Delete unit error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete unit' 
    });
  }
};
