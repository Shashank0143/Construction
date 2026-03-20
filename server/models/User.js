const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  // Organization (for multi-tenancy SaaS)
  organizationId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Organization',
    index: true
  },
  
  // Personal Information
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true,
    match: [/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/, 'Invalid email format']
  },
  phone: { type: String, trim: true },
  passwordHash: { type: String, required: true },
  profilePictureUrl: String,
  
  // Company Information
  companyName: { type: String, trim: true },
  gstNo: { type: String, trim: true },
  
  // Employment Information
  employeeId: { type: String, unique: true, sparse: true },
  role: { 
    type: String, 
    enum: ['WORKER', 'SUPERVISOR', 'ENGINEER', 'MANAGER', 'HR', 'ADMIN', 'SUPERADMIN'],
    default: 'WORKER'
  },
  status: { 
    type: String, 
    enum: ['Active', 'Inactive', 'Suspended'],
    default: 'Active'
  },
  companyType: { 
    type: String, 
    enum: ['COMPANY', 'SUB_CONTRACTOR', 'VENDOR', 'CLIENT'],
    default: 'COMPANY'
  },
  designation: String,
  
  // Organizational
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  reportingTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Work Schedule
  expectedCheckInTime: { type: String, default: '09:00' },
  expectedCheckOutTime: { type: String, default: '18:00' },
  workingHoursPerDay: { type: Number, default: 8.00 },
  
  // Compensation
  dailyRate: { type: Number, default: 0 },
  monthlySalary: { type: Number, default: 0 },
  overtimeRate: { type: Number, default: 0 },
  
  // Address
  addressLine1: String,
  addressLine2: String,
  city: String,
  state: String,
  postalCode: String,
  country: { type: String, default: 'India' },
  
  // Permissions
  permissions: { 
    type: [String], 
    default: ['DASHBOARD'],
    enum: ['DASHBOARD', 'PROJECT MANAGEMENT', 'USER MANAGEMENT', 'INVENTORY', 'REPORTS', 'SETTINGS', 'HR', 'FINANCE', 'QUALITY', 'SAFETY']
  },
  
  // Metadata
  joinDate: Date,
  lastLoginAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function() {
  if (!this.isModified('passwordHash')) return;
  
  // Only hash if not already hashed (raw password)
  if (this.passwordHash && !this.passwordHash.startsWith('$2')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 10);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Generate employee ID
userSchema.statics.generateEmployeeId = async function() {
  const randomNum = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `USR-${randomNum}`;
};

// Static method for login
userSchema.statics.login = async function(email, password) {
  const user = await this.findOne({ email: email.toLowerCase() });
  
  if (!user) {
    return { success: false, message: 'User not found' };
  }
  
  if (user.status !== 'Active') {
    return { success: false, message: 'Account is not active' };
  }
  
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return { success: false, message: 'Invalid password' };
  }
  
  // Update last login
  user.lastLoginAt = new Date();
  await user.save();
  
  return { success: true, user };
};

// Index for performance (email and employeeId already have unique:true in schema)
userSchema.index({ projectId: 1 });
userSchema.index({ departmentId: 1 });
userSchema.index({ status: 1 });
userSchema.index({ role: 1 });

const User = mongoose.model('User', userSchema);

module.exports = User;
