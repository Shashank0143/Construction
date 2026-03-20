const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  slug: { 
    type: String, 
    unique: true, 
    lowercase: true,
    trim: true
  },
  email: { 
    type: String, 
    trim: true,
    lowercase: true
  },
  phone: { 
    type: String, 
    trim: true 
  },
  gstNo: { 
    type: String, 
    trim: true 
  },
  logo: String,
  
  // Address
  addressLine1: String,
  addressLine2: String,
  city: String,
  state: String,
  postalCode: String,
  country: { type: String, default: 'India' },
  
  // Subscription / Plan (for SaaS)
  plan: {
    type: String,
    enum: ['FREE', 'BASIC', 'PROFESSIONAL', 'ENTERPRISE'],
    default: 'FREE'
  },
  planExpiresAt: Date,
  maxUsers: { type: Number, default: 5 },
  maxProjects: { type: Number, default: 3 },
  
  // Owner (the admin who created this organization)
  ownerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User'
  },
  
  // Status
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Suspended'],
    default: 'Active'
  },
  
  // Settings
  settings: {
    timezone: { type: String, default: 'Asia/Kolkata' },
    dateFormat: { type: String, default: 'DD/MM/YYYY' },
    currency: { type: String, default: 'INR' }
  }
}, {
  timestamps: true
});

// Generate unique slug from name
organizationSchema.pre('save', async function() {
  if (!this.slug && this.name) {
    let baseSlug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    let slug = baseSlug;
    let counter = 1;
    
    // Ensure unique slug
    while (await mongoose.models.Organization.findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    
    this.slug = slug;
  }
});

// Index for performance
organizationSchema.index({ status: 1 });
organizationSchema.index({ ownerId: 1 });

const Organization = mongoose.model('Organization', organizationSchema);

module.exports = Organization;
