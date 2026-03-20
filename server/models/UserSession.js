const mongoose = require('mongoose');

const userSessionSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  tokenHash: { type: String, required: true },
  refreshTokenHash: String,
  deviceInfo: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
  expiresAt: { type: Date, required: true },
  lastActivityAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

// Index for performance
userSessionSchema.index({ userId: 1 });
userSessionSchema.index({ tokenHash: 1 });
userSessionSchema.index({ expiresAt: 1 });

const UserSession = mongoose.model('UserSession', userSessionSchema);

module.exports = UserSession;
