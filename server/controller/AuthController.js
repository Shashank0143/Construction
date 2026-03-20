const jwt = require('jsonwebtoken');
const { User, Organization } = require('../models');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
      projectId: user.projectId
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const result = await User.login(email, password);

    if (!result.success) {
      return res.status(401).json({
        success: false,
        message: result.message
      });
    }

    const token = generateToken(result.user);

    // Remove sensitive data
    const userResponse = {
      id: result.user._id,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      fullName: result.user.fullName,
      email: result.user.email,
      phone: result.user.phone,
      role: result.user.role,
      permissions: result.user.permissions,
      organizationId: result.user.organizationId,
      projectId: result.user.projectId,
      departmentId: result.user.departmentId,
      profilePictureUrl: result.user.profilePictureUrl
    };

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Admin Login (same as login but checks for admin role)
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const result = await User.login(email, password);

    if (!result.success) {
      return res.status(401).json({
        success: false,
        message: result.message
      });
    }

    // Check if user has admin privileges
    const adminRoles = ['ADMIN', 'SUPERADMIN', 'MANAGER'];
    if (!adminRoles.includes(result.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    const token = generateToken(result.user);

    const userResponse = {
      id: result.user._id,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      fullName: result.user.fullName,
      email: result.user.email,
      role: result.user.role,
      permissions: result.user.permissions,
      organizationId: result.user.organizationId,
      projectId: result.user.projectId,
      departmentId: result.user.departmentId,
      profilePictureUrl: result.user.profilePictureUrl
    };

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Signup
exports.signup = async (req, res) => {
  try {
    const { name, firstName, lastName, email, password, phone, companyName, gstNo, role } = req.body;

    // Parse name into firstName and lastName if name is provided
    let parsedFirstName = firstName;
    let parsedLastName = lastName;

    if (name && !firstName && !lastName) {
      const nameParts = name.trim().split(' ');
      parsedFirstName = nameParts[0];
      parsedLastName = nameParts.slice(1).join(' ') || nameParts[0];
    }

    if (!parsedFirstName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required'
      });
    }

    // Check if email exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Generate employee ID
    const employeeId = await User.generateEmployeeId();
    
    // For ADMIN/SUPERADMIN signup, create a new organization (multi-tenancy for SaaS)
    const userRole = role || 'ADMIN';
    let organizationId = null;
    
    if (['ADMIN', 'SUPERADMIN'].includes(userRole)) {
      // Create organization for the new admin
      const orgName = companyName || `${parsedFirstName}'s Organization`;
      const organization = await Organization.create({
        name: orgName,
        email: email.toLowerCase(),
        phone,
        gstNo
      });
      organizationId = organization._id;
    }
    
    // Create user
    const user = await User.create({
      firstName: parsedFirstName,
      lastName: parsedLastName,
      email: email.toLowerCase(),
      passwordHash: password,
      phone,
      companyName,
      gstNo,
      role: userRole,
      employeeId,
      organizationId
    });
    
    // Update organization with owner
    if (organizationId) {
      await Organization.findByIdAndUpdate(organizationId, { ownerId: user._id });
    }
    
    const token = generateToken(user);

    const userResponse = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      companyName: user.companyName,
      gstNo: user.gstNo,
      role: user.role,
      employeeId: user.employeeId,
      organizationId: user.organizationId
    };

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Signup error:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-passwordHash')
      .populate('projectId', 'name code')
      .populate('departmentId', 'name');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Logout (optional - mainly for tracking)
exports.logout = async (req, res) => {
  try {
    // In a JWT-based system, logout is typically handled client-side
    // But we can invalidate sessions if needed
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
