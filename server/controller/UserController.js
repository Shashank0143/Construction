const { User } = require('../models');

// Get users by project (filtered by organization)
exports.getUsers = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { departmentId, status, role } = req.query;
    const organizationId = req.user?.organizationId;
    
    const filter = { projectId };
    
    // Filter by organization for multi-tenancy
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    
    if (departmentId) filter.departmentId = departmentId;
    if (status) filter.status = status;
    if (role) filter.role = role;

    const users = await User.find(filter)
      .select('-passwordHash')
      .populate('departmentId', 'name')
      .populate('projectId', 'name')
      .populate('reportingTo', 'firstName lastName')
      .sort({ firstName: 1 });



    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

// Get user by ID (with organization check)
exports.getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    const organizationId = req.user?.organizationId;
    
    const filter = { _id: userId };
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    
    const user = await User.findOne(filter)
      .select('-passwordHash')
      .populate('projectId', 'name code')
      .populate('departmentId', 'name')
      .populate('reportingTo', 'firstName lastName');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user'
    });
  }
};

// Create user
exports.createUser = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userData = req.body;
    const organizationId = req.user?.organizationId;
    
    // Generate employee ID
    const employeeId = await User.generateEmployeeId();

    const user = await User.create({
      ...userData,
      projectId,
      employeeId,
      passwordHash: userData.password || 'Password@123',
      createdBy: req.user?.id,
      organizationId // Assign to same organization for multi-tenancy
    });

    const userResponse = await User.findById(user._id)
      .select('-passwordHash')
      .populate('departmentId', 'name');

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userResponse
    });
  } catch (error) {
    console.error('Create user error:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create user'
    });
  }
};

// Update user (with organization check)
exports.updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const updateData = req.body;
    const organizationId = req.user?.organizationId;
    
    // Don't allow password update through this endpoint
    delete updateData.passwordHash;
    delete updateData.password;
    // Don't allow changing organizationId
    delete updateData.organizationId;
    
    const filter = { _id: userId };
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    
    const user = await User.findOneAndUpdate(
      filter,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
};

// Delete user (with organization check)
exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const organizationId = req.user?.organizationId;
    
    const filter = { _id: userId };
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    
    const user = await User.findOneAndDelete(filter);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const { userId } = req.params;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.passwordHash = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
};
