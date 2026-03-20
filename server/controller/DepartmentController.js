const { Department } = require('../models');

// Get departments by project (optionally filter by unit)
exports.getDepartments = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { unitId } = req.query;
    
    const filter = { projectId };
    if (unitId) {
      filter.unitId = unitId;
    }
    
    const departments = await Department.find(filter)
      .populate('headUserId', 'firstName lastName')
      .populate('unitId', 'name type')
      .sort({ name: 1 });
    
    res.json(departments);
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch departments' 
    });
  }
};

// Get department by ID
exports.getDepartmentById = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    const department = await Department.findById(departmentId)
      .populate('headUserId', 'firstName lastName email')
      .populate('projectId', 'name');
    
    if (!department) {
      return res.status(404).json({ 
        success: false, 
        message: 'Department not found' 
      });
    }
    
    res.json(department);
  } catch (error) {
    console.error('Get department error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch department' 
    });
  }
};

// Create department
exports.createDepartment = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, code, description, headUserId, unitId } = req.body;
    
    // Check if department name already exists in this project/unit
    const existingFilter = { projectId, name };
    if (unitId) {
      existingFilter.unitId = unitId;
    }
    const existing = await Department.findOne(existingFilter);
    if (existing) {
      return res.status(409).json({ 
        success: false, 
        message: 'Department name already exists in this project/unit' 
      });
    }
    
    const department = await Department.create({
      projectId,
      unitId,
      name,
      code,
      description,
      headUserId
    });
    
    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    });
  } catch (error) {
    console.error('Create department error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ 
        success: false, 
        message: 'Department name already exists' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create department' 
    });
  }
};

// Update department
exports.updateDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const updateData = req.body;
    
    const department = await Department.findByIdAndUpdate(
      departmentId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!department) {
      return res.status(404).json({ 
        success: false, 
        message: 'Department not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Department updated successfully',
      data: department
    });
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update department' 
    });
  }
};

// Delete department
exports.deleteDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    const department = await Department.findByIdAndDelete(departmentId);
    
    if (!department) {
      return res.status(404).json({ 
        success: false, 
        message: 'Department not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete department' 
    });
  }
};
